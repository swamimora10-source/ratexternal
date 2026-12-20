RATEXTERNAL website

Upload the complete ratexternal-site folder to Netlify (or deploy it from your Git repository).
The public/ folder contains index.html, style.css, script.js, supabase-config.js and assets.

Logo: assets/ratexternal-rat-original.webp — the exact original mascot image supplied by the site owner. The favicon is assets/favicon.png.

The site uses Supabase JS v2 via CDN. Configure the Supabase project URL and publishable/anon key in supabase-config.js.
In Supabase Authentication > URL Configuration, set Site URL to https://ratexternal.lol and add https://ratexternal.lol/** to Redirect URLs. Also add your Netlify preview URL if you test previews.

Winter effects: snowfall, ambient red lighting, orbit animations, logo shimmer/float, moving ticker and hover transitions. Users with reduced-motion enabled receive a reduced-motion experience.

Do not put service-role keys, administrator passwords or other secrets in frontend files. Use Supabase Auth and server-side authorization for private admin functionality.


PREMIUM VISUAL UPDATE
- Original mascot image kept; CSS backgrounds removed from logo treatments.
- Rounded pill buttons, softer cards, glass effects and hover transitions added.
- Old public personal-email payment instructions removed.
- Payment checkout and server-side verification are intentionally not enabled.
- Keep Supabase service-role keys and payment secrets server-side only.


DISCORD VERIFICATION (Netlify Functions)
- Netlify Functions are in netlify/functions/discord-start.js and discord-callback.js.
- Set these environment variables in Netlify: DISCORD_APP_ID, DISCORD_CLIENT_SECRET,
  DISCORD_BOT_TOKEN, DISCORD_GUILD_ID, DISCORD_MEMBER_ROLE_ID, SITE_URL.
- Set SITE_URL to https://ratexternal.lol.
- In Discord Developer Portal > OAuth2 > Redirects, add exactly:
  https://ratexternal.lol/.netlify/functions/discord-callback
- Invite the bot to the target server. Give it Manage Roles permission and move its
  highest role above the member role it assigns.
- OAuth scopes used: identify and guilds.join.
- Deploy the site after setting variables. Test with a Discord account that is not
  already in the server and one that is already in the server.
- DISCORD_PUBLIC_KEY is not used by this OAuth verification flow; it is only needed
  for Discord interaction/webhook signature verification if slash commands are added.
- Regenerate any bot token or client secret that was ever pasted into chat, then
  update the Netlify environment variables. Never put secrets in frontend files or Git.

The frontend is published from public/ so the server-side Netlify function source is not exposed as static files.
