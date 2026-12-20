const crypto = require("node:crypto");

exports.handler = async function () {
  const required = ["DISCORD_APP_ID", "DISCORD_CLIENT_SECRET", "SITE_URL"];
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length) {
    return { statusCode: 500, body: `Missing environment variables: ${missing.join(", ")}` };
  }

  const state = crypto.randomBytes(32).toString("hex");
  const siteUrl = process.env.SITE_URL.replace(/\/+$/, "");
  const redirectUri = `${siteUrl}/.netlify/functions/discord-callback`;
  const params = new URLSearchParams({
    client_id: process.env.DISCORD_APP_ID,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "identify guilds.join"
  });

  return {
    statusCode: 302,
    headers: {
      Location: `https://discord.com/oauth2/authorize?${params.toString()}&state=${state}`,
      "Set-Cookie": `rx_discord_state=${state}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=600`,
      "Cache-Control": "no-store"
    },
    body: ""
  };
};
