const crypto = require("node:crypto");

function redirect(siteUrl, status) {
  return {
    statusCode: 302,
    headers: {
      Location: `${siteUrl}/?discord=${encodeURIComponent(status)}#account`,
      "Set-Cookie": "rx_discord_state=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0",
      "Cache-Control": "no-store"
    },
    body: ""
  };
}

function getCookie(event, name) {
  const raw = event.headers.cookie || event.headers.Cookie || "";
  const entry = raw.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${name}=`));
  return entry ? decodeURIComponent(entry.slice(name.length + 1)) : "";
}

exports.handler = async function (event) {
  const siteUrl = (process.env.SITE_URL || "").replace(/\/+$/, "");
  if (!siteUrl) return { statusCode: 500, body: "SITE_URL is not configured." };
  if (event.httpMethod !== "GET") return { statusCode: 405, headers: { Allow: "GET" }, body: "Method not allowed." };

  const { DISCORD_APP_ID, DISCORD_CLIENT_SECRET, DISCORD_BOT_TOKEN, DISCORD_GUILD_ID, DISCORD_MEMBER_ROLE_ID } = process.env;
  const missing = Object.entries({ DISCORD_APP_ID, DISCORD_CLIENT_SECRET, DISCORD_BOT_TOKEN, DISCORD_GUILD_ID, DISCORD_MEMBER_ROLE_ID })
    .filter(([, value]) => !value).map(([key]) => key);
  if (missing.length) return { statusCode: 500, body: `Missing environment variables: ${missing.join(", ")}` };

  const params = new URLSearchParams(event.rawQuery || "");
  const code = params.get("code");
  const returnedState = params.get("state");
  const savedState = getCookie(event, "rx_discord_state");
  if (params.get("error")) return redirect(siteUrl, "cancelled");
  if (!code || !returnedState || !savedState || returnedState.length !== savedState.length ||
      !crypto.timingSafeEqual(Buffer.from(returnedState), Buffer.from(savedState))) {
    return redirect(siteUrl, "invalid_state");
  }

  const redirectUri = `${siteUrl}/.netlify/functions/discord-callback`;

  try {
    const tokenResponse = await fetch("https://discord.com/api/v10/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: DISCORD_APP_ID,
        client_secret: DISCORD_CLIENT_SECRET,
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri
      })
    });
    const tokenData = await tokenResponse.json();
    if (!tokenResponse.ok || !tokenData.access_token) {
      console.error("Discord OAuth token exchange failed:", tokenData.error || tokenResponse.status);
      return redirect(siteUrl, "oauth_failed");
    }

    const userResponse = await fetch("https://discord.com/api/v10/users/@me", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` }
    });
    const user = await userResponse.json();
    if (!userResponse.ok || !user.id) {
      console.error("Discord identity lookup failed:", userResponse.status);
      return redirect(siteUrl, "identity_failed");
    }

    const memberResponse = await fetch(
      `https://discord.com/api/v10/guilds/${encodeURIComponent(DISCORD_GUILD_ID)}/members/${encodeURIComponent(user.id)}`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bot ${DISCORD_BOT_TOKEN}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          access_token: tokenData.access_token,
          roles: [DISCORD_MEMBER_ROLE_ID]
        })
      }
    );

    if (![201, 204].includes(memberResponse.status)) {
      const details = await memberResponse.text();
      console.error("Discord guild membership/role assignment failed:", memberResponse.status, details.slice(0, 500));
      return redirect(siteUrl, memberResponse.status === 403 ? "bot_permissions" : "guild_failed");
    }

    return redirect(siteUrl, "verified");
  } catch (error) {
    console.error("Discord verification error:", error.message);
    return redirect(siteUrl, "server_error");
  }
};
