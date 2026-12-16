# WebChat setup

## 1. Build the jar (GitHub does it for you)
1. Create a new GitHub repo and upload this whole folder (keep `.github/` and `plugin/`).
2. Open the **Actions** tab -> "Build plugin" -> wait ~1 min.
3. Open the finished run, download the **WebChat-jar** artifact, unzip -> `WebChat.jar`.
4. Drop it in your server's `plugins/` folder.

(Or locally: install JDK 21 + Maven, run `mvn -f plugin/pom.xml package`.)

## 2. Deploy the Worker
    cd worker
    npm i -g wrangler
    wrangler login
    wrangler secret put API_KEY      # paste a long random string
    # edit wrangler.toml: ALLOWED_ORIGIN = your website's origin
    wrangler deploy
Then add a custom domain/route (e.g. chat.yourdomain.com) in Cloudflare, or use the *.workers.dev URL.

## 3. Configure the plugin
Start the server once, edit `plugins/WebChat/config.yml`:
- `url: https://<your-worker>/ingest`
- `api-key:` same string as the Worker secret
Restart.

## 4. Website
Put `web/chat.html` in your GitHub Pages repo and set `WS_URL` to `wss://<your-worker>/ws`.
