# nyx-portfolio

Kirtan Kunwar's personal site. It's a single page laid out as a set of catalogue records: every project, role and paper gets a call number (G.1, P.1, W.2…) that you can link to directly. It ends with the **Reference desk**, a small LLM that answers as Kirtan and runs entirely in the visitor's browser.

Next.js (App Router, static export), React and Tailwind (reset only). Content lives in `content/`. The chat's system prompt is built from that same content (`content/bot.ts`) and also served at `/facts.txt`.

## Run it locally

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # static site in out/
npm run preview      # serve out/
```

## Host it for free: GitHub Pages + Hugging Face

The site is plain files and the model runs on the visitor's GPU, so there is no server to pay for.

1. Push this repo to GitHub, then go to **Settings → Pages → Source: GitHub Actions**. Every push to `main` deploys (`.github/workflows/pages.yml`). The workflow sets the base path itself.
2. Domain **kirtankunwar.com.np** (DNS on Cloudflare): in Cloudflare DNS, add `CNAME @ → kiyotone.github.io` and `CNAME www → kiyotone.github.io`, both **DNS only** (grey cloud). In GitHub → Settings → Pages → Custom domain, enter `kirtankunwar.com.np`, wait for the DNS check, then tick **Enforce HTTPS**.
3. The chat works right away, using the stock Qwen2.5-1.5B model, which loads from WebLLM's CDN and Hugging Face.
4. To use your own fine-tuned model, see `bot/README.md`. You train it on free Colab (no GPU of your own), upload it to Hugging Face for free, and set the `BOT_MODEL_URL` repo variable.

Link previews default to `https://kirtankunwar.com.np`; set the repo variable `SITE_URL` only if the domain changes.

Vercel and Cloudflare Pages also work with no settings: both detect Next.js and serve `out/`.

### Self-hosted alternative (Docker + Caddy)

`./deploy.sh` pulls, builds the static site into a Caddy image, and serves it on port 80 (`HTTP_PORT=8080 ./deploy.sh` to change it). For HTTPS, point DNS at the server, uncomment `443:443` in `docker-compose.yml`, and run `SITE_ADDRESS=your-domain ./deploy.sh` once.

## Never ships

- No phone number. Email, LinkedIn and GitHub only. The same goes for the bot's training data.
- No infrastructure addresses, admin URLs or private repository links.
- No claimed security credentials (CTFs, certifications, CVEs, pentests) until they are real.
- No unverified benchmark numbers. The engine figures stay off until they are re-run.
- The paper's results are the paper's. They are never shown as personal stats.
- Naming: **nyxty** is the runtime, **Nyxel** is the application on it, and **NyxVoxLab** is the benchmark repository. **Tribhuvan**, not Tribhuwan. The Medisha work is on a vendor-maintained openIMIS fork, not upstream.
