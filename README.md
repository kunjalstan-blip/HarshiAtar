# Harshi's ATAR coach

A game-like study coach for a Year 9 student in Queensland aiming for the highest ATAR, with an interest in health and medicine. It's one static page (`index.html`) served by GitHub Pages, with an optional AI coach that runs through a small Cloudflare Worker using an OpenAI API key.

- **Without the AI coach:** seven grill rounds, quizzes, weekly check-ins and a game plan, all adapting with built-in rules.
- **With the AI coach:** written answers get personal feedback, each finished round gets 3 follow-up questions written from her answers, and each check-in gets a coach's note with 3 goals for the next week.

Progress is saved in the browser on her phone. The **Save code** button makes a backup she can paste into Notes. A backup code from the claude.ai version of the app also restores here.

## 1. Turn on GitHub Pages

Repo **Settings → Pages → Build and deployment**: Source "Deploy from a branch", Branch `main`, folder `/ (root)`. After a minute or two the app is at:

https://kunjalstan-blip.github.io/HarshiAtar/

(On a free GitHub plan, Pages only works if the repo is public. Her answers are never in the repo; they stay on her phone.)

## 2. Switch on the AI coach from your phone (easiest)

1. At platform.openai.com, create a project for the coach, set a monthly budget, and make an API key for that project (restricted to models and responses if your dashboard offers it).
2. On Harshi's phone, open the app → **Parent view** → set your PIN → **AI coach**. Paste the key, check the model name, and tap **Save and test**.

The key stays in that phone's browser only. It isn't in this repo, the save code or the parent report. The app calls OpenAI directly, at most 60 times a day. If the phone is lost or you're worried about the key, delete it in the OpenAI dashboard and make a new one.

## Alternative: a Cloudflare Worker (key off the phone)

Use this if you'd rather the key never sits on her phone.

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

### Connect the app to the Worker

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

## Live sync to Dad's dashboard (free Supabase project, set up from a phone)

1. Create a free account and a new project at supabase.com.
2. In Harshi's app: Parent view → Live sync → **Copy setup script**. In Supabase: SQL Editor → New query → paste → Run.
3. Supabase → Project Settings → API keys: copy the **Project URL** and **publishable key** into Parent view → Live sync, then tap **Save and test**.
4. Tap **Copy dashboard link** and open it on your phone (add it to your Home Screen). It refreshes every minute.

Her phone syncs a few seconds after every change and when the app is closed. The database table is closed to the public; only two locked-down functions can save or read a row, and only with the private family code in your dashboard link. At most 5 rows can ever be created. Free projects pause after a week with no activity; her daily use keeps it awake, and a paused project can be resumed from the Supabase dashboard.

## Install it like an app

Open https://kunjalstan-blip.github.io/HarshiAtar/ in Safari → Share → **Add to Home Screen**. It opens full-screen and works offline (AI and sync need internet).


## What's inside (v2)

- **Today**: greeting, up next, and three tappable daily quests (two brain games plus one learning task; +30 XP for all three).
- **Train**: five brain games, each with three levels and personal bests — Pulse grid (memory), Quick-fire (mental maths speed), Colour clash (focus), Next in line (number patterns) and Word doctor (medical word roots). A radar chart turns her bests into a brain score out of 100.
- **Learn**: course catalogue — Maths for her goal, Science starter (cells, nerves and hormones, atoms, reactions) and ATAR know-how.
- **Road map** and **Me** as before; the floating Coach button opens the AI coach from anywhere.
- Dad's dashboard now shows brain-game scores, science progress and game activity.
