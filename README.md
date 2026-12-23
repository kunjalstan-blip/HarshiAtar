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


## v3: accounts, Dad's dashboard and the learning platform

### What's new
- **Logins with an email code.** No passwords. Harshi stays signed in on her phone. Progress saves on the phone first, then syncs in the background with retries. The top bar shows Saved / Syncing / Offline.
- **Dad's dashboard** (`parent.html`): a clean white dashboard with Overview, Courses, Exam readiness, Skills, Activity, Coach chats, Road map and Settings. It updates live while it's open, and has print and "Copy summary for Claude" buttons.
- **Six courses** (Maths, Science, English & Reasoning, UCAT skills, ATAR know-how, Brain training), organised as course → unit → lesson → exercise. Mastery runs Not started → Attempted → Familiar → Proficient → Mastered and fades if a skill isn't practised for 3+ weeks. Each unit has a unit test, each course has a course challenge, and a certificate comes with finishing a course.
- **Adaptive practice.** Three right in a row steps up the level; two wrong in a row steps down and shows the lesson again.
- **"Where this shows up" tags** on every question (UCAT section, QCAA senior unit, QCE external exam, NAPLAN Year 9, health prerequisites). Tap a tag to see why it matters. The Exam readiness page turns mastery into practice readiness for each exam; it is not a predicted score.
- **UCAT-style practice** (original questions): passages with True/False/Can't tell, logic, Venn diagrams and probability, data tables with an on-screen calculator, and situational judgement. Timed mode uses the real UCAT ANZ pace.

### One-time setup (about 10 minutes, all from your phone)
1. **Create the tables.** In Supabase open **SQL Editor → New query**. In GitHub open `supabase/schema.sql`, tap **Raw**, select all and copy. Paste it into Supabase and tap **Run**. You should see "Success". It is safe to run again later.
2. **Turn on email codes.** In Supabase open **Authentication → Emails**. Edit the **Magic link** template and the **Confirm sign up** template so each includes this line: `Your code: {{ .Token }}`. Save both.
3. **Set the site address.** Open **Authentication → URL Configuration**. Set **Site URL** to `https://kunjalstan-blip.github.io/HarshiAtar/`.
4. **Your dashboard.** On your phone open `https://kunjalstan-blip.github.io/HarshiAtar/parent.html`. If you used the old dashboard link on this phone, the project connects automatically. If not, paste the **Project URL** and **publishable key** (Project Settings → API keys). Never paste the secret key. Then enter your email, type the code from the email, and tap **Create family**.
5. **Harshi's phone.** In the dashboard go to **Settings → Share setup link** and open it on her phone. In the app go to **Me → Account and sync**, enter her email and the code, then type the **family code** shown in your Settings. Her existing progress uploads automatically.
6. **When you're happy:** Settings → **Turn off the old link**. The old family-code dashboard stays readable until you do this.

Notes:
- Codes expire after an hour, and a new one can be requested once a minute. Supabase's built-in email sender only allows a small number of emails per hour. That's fine here because you both stay signed in, but you can add your own email provider under Authentication → Emails if you ever need more.
- If the email doesn't arrive, check the junk folder.
- Harshi needs her own email address (any address she can read).
- Security: every table uses row-level security. Harshi can only write her own rows. Only parents in her family can read them. Logged-out visitors and other families see nothing. Tested with `supabase/schema.sql` on real Postgres.
- A second parent can join from the dashboard sign-in: **Joining as a second parent?** → family code.

### Files
- `supabase/schema.sql`: tables, security rules and functions
- `cloud.js`: sign-in and background sync (offline-first, with retry)
- `content.js`: courses, exam tags and the English, UCAT and Science question banks
- `parent.html`: Dad's dashboard
- `vendor/supabase.js`: Supabase client library (bundled, so the app works offline)
- `dashboard.html`: the old family-code dashboard (kept until you turn it off)


### Using more than one device
Harshi can switch between her phone and laptop (or the Home Screen app and Safari) freely. Each device saves on its own, and on every sync it first pulls in the other device's changes and merges them. XP, answer counts and today's activity add up. Mastery levels and best scores keep the higher value. Coach chats and finished rounds from both are kept. A half-finished practice set stays on the device she started it on. If the same setting was changed on both, the device she's using right now wins. It also works if she used both offline.

The family's project is built into `config.js`, so on any new device or browser she just opens the app and signs in (Me → Account and sync). No setup link is needed. Dad's dashboard works the same way from any browser.


### v4: harder questions and the cognitive brain map
- **Five difficulty levels:** Foundation, Core, Advanced, Challenge, Elite. Challenge and Elite reach Year 11–12 Maths Methods, Chemistry and Biology and UCAT standard, across every course.
- **Adaptive rating:** each skill has a rating, like a chess rating, that moves after every answer. It moves more for fast correct answers, less with a hint, and a run of correct answers climbs faster. Each next question is picked at the level her rating points to, with occasional "stretch" questions one level higher. Two misses in a row bring the lesson back.
- **Cognitive brain map (Dad's dashboard):** 14 thinking abilities (working memory, focus, processing speed, logic, pattern recognition, quantitative, spatial, verbal comprehension, vocabulary, scientific thinking, judgement, metacognition, learning speed, persistence). Each is scored from her answers: accuracy at each difficulty, speed against the real pace, recovery after mistakes, hint use, consistency within sessions, and how fast her ratings climb. There's also a radar profile, automatic insights and the evidence behind every score. These are indicators from app activity, not an IQ or psychological test.

### v5: the daily feed and much more variety
- **Feed tab:** one endless stream of short cards, swiped up one at a time. It mixes questions from every course, 60-second lessons (before anything new and after two misses), brain-game breaks, myth-or-fact, medical words, number patterns and 20-second maths sprints. Each card's colour matches its subject.
- **Difficulty:** every question is picked at the level her rating points to. While she's on a run, stretch questions one level up come more often, and every 9th card is a "boss" one level higher for triple XP. Misses ease that skill back.
- **Momentum:** combo counter (double XP from 5 in a row, triple from 10), bonus drops every 5 in a row, level-up notes on the card, and an "Up next" preview.
- **Time:** active minutes only (pauses when she switches away or is idle for over a minute). Goal 30 minutes a day; the feed wraps up with a summary at 45 minutes and starts fresh the next day. Dad's dashboard shows a "Daily feed" panel with the last 14 days. The limits are `FEED_GOAL` and `FEED_CAP` in index.html.
- **More variety (more.js):** about 50 new maths question types across all 10 maths skills, about 100 new science questions, 30 vocabulary items, 14 arguments, 14 logic items, 5 inference and 2 Verbal Reasoning passages, 6 new SJT scenarios with 18 responses, and 46 myth-or-fact cards. The app remembers which questions it has shown on each device and picks the least recently seen, avoiding the last few question types for each skill.
