# Harshi's ATAR coach

A game-like study coach for a Year 9 student in Queensland aiming for the highest ATAR, with an interest in health and medicine. It's one static page (`index.html`) served by GitHub Pages, with an optional AI coach that runs through a small Cloudflare Worker using an OpenAI API key.

- **Without the AI coach:** seven grill rounds, quizzes, weekly check-ins and a game plan, all adapting with built-in rules.
- **With the AI coach:** written answers get personal feedback, each finished round gets 3 follow-up questions written from her answers, and each check-in gets a coach's note with 3 goals for the next week.

Progress is saved in the browser on her phone. The **Save code** button makes a backup she can paste into Notes. A backup code from the claude.ai version of the app also restores here.

## 1. Turn on GitHub Pages

Repo **Settings → Pages → Build and deployment**: Source "Deploy from a branch", Branch `main`, folder `/ (root)`. After a minute or two the app is at:

https://kunjalstan-blip.github.io/HarshiAtar/

(On a free GitHub plan, Pages only works if the repo is public. Her answers are never in the repo; they stay on her phone.)

## 2. Deploy the Worker (one time, about 10 minutes)

You need a free Cloudflare account and an OpenAI API key with a monthly spending limit set in the OpenAI dashboard.

```bash
cd worker
npx wrangler login
npx wrangler secret put OPENAI_API_KEY   # paste the key when asked
npx wrangler secret put ACCESS_CODE      # make up a code, e.g. 6+ random characters
npx wrangler deploy
```

`deploy` prints an address like `https://harshi-coach.<your-subdomain>.workers.dev`.

Check `OPENAI_MODEL` in `wrangler.toml` is a small model your OpenAI account can use, then deploy again if you change it.

## 3. Connect the app

Either put the Worker address in `config.js` (`window.COACH_API = "https://…workers.dev";`) and push, or enter it on her phone in **Parent view → AI coach**. On her phone, also enter the access code there once and tap **Save and test**.

## How it stays safe

- The OpenAI key lives only in the Worker as a secret. It's never in this repo or on her phone.
- The Worker only answers requests from `ALLOWED_ORIGINS` that carry the access code, and only runs three fixed tasks; the app can't send its own prompts.
- Every string and list is trimmed before it goes to OpenAI, outputs are capped, and requests ask OpenAI not to store them (`store: false`). An optional KV binding adds a daily request cap.
- Her name and school aren't sent; her answers, grades and check-ins are.
- If she writes something that suggests distress, the coach answers kindly, points her to a parent, a teacher or Kids Helpline (1800 55 1800), and flags it in the PIN-locked parent view.

## Files

- `index.html` — the app
- `config.js` — public setting: the Worker address
- `worker/` — Cloudflare Worker (`src/index.js`, `wrangler.toml`)
