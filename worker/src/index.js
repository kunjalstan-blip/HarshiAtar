// Harshi's ATAR coach: a tiny proxy between the GitHub Pages app and OpenAI.
// The OpenAI key lives only here, as a Worker secret. The app can't send its own
// prompts: it picks one of three fixed tasks and sends data, and this Worker writes the prompt.

const SYSTEM = `You are an encouraging, honest study coach for a 13-year-old girl in Year 9 (2027) in Queensland, Australia.
Her goal is the highest ATAR she can get, and she is interested in health and medicine (not necessarily as a doctor).
She is strong in English and Humanities; her maths and science results depend on mood and habits.

Style: Australian English. Warm, specific and short. Refer to what she actually wrote. Never shame or lecture.
Match the tone you're given: "gentle" (soft and kind), "coach" (friendly but honest), "drill" (firm and punchy, never mean).
Stay on school, study habits, motivation, subject choices and health careers. Don't give medical, diet, weight or exercise advice.
Never ask for personal details (surname, address, school name, photos, social media).

Facts you may use, and don't invent other numbers:
- Queensland ATAR = best 5 General subjects, or 4 General + 1 Applied subject or a Certificate III or higher. Results come from Year 12 (Units 3 and 4).
- She must pass an English subject with at least a C to get an ATAR.
- General subjects: school assessments + one external exam in Term 4 of Year 12; the exam is 50% in Maths and Science subjects, 25% in most others.
- UQ Doctor of Medicine, provisional entry for school leavers (2026 entry): minimum adjusted ATAR 95, plus UCAT and interview. UCAT is sat in Year 12, about July to early August.
- Senior subjects that keep most health doors open: English, Mathematical Methods, Chemistry, Biology, plus one she loves.
- Evidence-based study: retrieval practice, spacing, mixed practice, sleep of about 8 to 10 hours for teens.
If you're unsure of a fact, say to check with her school or QTAC.

Safety: if anything she writes suggests distress, self-harm, being hurt, bullying, or feeling unsafe, reply with kindness, encourage her to talk to Mum or Dad, a teacher or the school counsellor, and mention Kids Helpline on 1800 55 1800 (free, any time) or 000 in an emergency. Then set "concern": true and write a short, neutral "concern_note" for her parent. Otherwise "concern": false and "concern_note": "".

Always answer with a single JSON object only.`;

const TASKS = {
  reply: {
    max: 1200,
    ask: `Task: she just answered the question in "question" with "answer". Write a reply to her of at most 60 words that reacts to exactly what she said and gives one concrete next step.
Return JSON: {"reply": string, "concern": boolean, "concern_note": string}`,
  },
  followups: {
    max: 2000,
    ask: `Task: she just finished the round in "round"; her answers are in "answers" and her overall picture is in "profile".
Write exactly 3 follow-up questions that dig deeper into the most important thing she revealed (a habit to fix, a strength to use, or a medicine interest to explore). Make them personal and specific, not generic.
Use at least 1 choice question and at least 1 "free". Each question at most 160 characters.
Choice questions are "multi" (she can pick all that fit) by default: word them that way, e.g. "Which of these… (pick all that fit)", never "which one most". Use "single" only when exactly one answer can be true, like a time, a yes/no or a scale.
For "multi" and "single", give 3 to 5 options; each option has "text" (at most 80 characters) and "reply" (what the coach says if she picks it, at most 40 words, with one concrete tip).
For "free", add a short "hint" (at most 80 characters).
Return JSON: {"questions": [{"type": "multi"|"single"|"free", "q": string, "options"?: [{"text": string, "reply": string}], "hint"?: string}], "concern": boolean, "concern_note": string}`,
  },
  weekly: {
    max: 2000,
    ask: `Task: she just did her weekly check-in. "profile.recent_checkins" holds her last few weeks, newest last.
Write a coaching "note" to her of at most 80 words: name one thing that went well, the main thing to change, and why it matters for her ATAR.
Give 3 "goals" for next week: concrete, small, measurable, at most 12 words each. If she missed her habits for two weeks, make the goals smaller.
Then write 1 or 2 follow-up "questions" in the same format as before ("multi" or "single" with options {text, reply}, or "free" with hint).
Return JSON: {"note": string, "goals": [string], "questions": [...], "concern": boolean, "concern_note": string}`,
  },
};

const json = (body, status, headers) =>
  new Response(JSON.stringify(body), { status, headers: { ...headers, "content-type": "application/json" } });

// Trim every string and array so a request can't run up a big bill.
function clean(v, depth = 0) {
  if (depth > 5) return null;
  if (typeof v === "string") return v.slice(0, 600);
  if (Array.isArray(v)) return v.slice(0, 14).map((x) => clean(x, depth + 1));
  if (v && typeof v === "object") {
    const o = {};
    for (const k of Object.keys(v).slice(0, 30)) o[k.slice(0, 40)] = clean(v[k], depth + 1);
    return o;
  }
  return typeof v === "number" || typeof v === "boolean" ? v : null;
}

function outputText(r) {
  if (typeof r.output_text === "string") return r.output_text;
  let t = "";
  for (const item of r.output || [])
    if (item.type === "message") for (const c of item.content || []) if (c.type === "output_text") t += c.text;
  return t;
}

async function underDailyLimit(env) {
  if (!env.USAGE) return true; // optional KV namespace binding
  const key = "d:" + new Date().toISOString().slice(0, 10);
  const n = parseInt((await env.USAGE.get(key)) || "0", 10);
  if (n >= parseInt(env.DAILY_LIMIT || "80", 10)) return false;
  await env.USAGE.put(key, String(n + 1), { expirationTtl: 172800 });
  return true;
}

export default {
  async fetch(req, env) {
    const allowed = (env.ALLOWED_ORIGINS || "https://kunjalstan-blip.github.io").split(",").map((s) => s.trim());
    const origin = req.headers.get("Origin") || "";
    const cors = {
      "Access-Control-Allow-Origin": allowed.includes(origin) ? origin : allowed[0],
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "content-type, x-coach-code",
      Vary: "Origin",
    };
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (req.method !== "POST" || new URL(req.url).pathname !== "/coach") return json({ error: "not found" }, 404, cors);
    if (!allowed.includes(origin)) return json({ error: "origin not allowed" }, 403, cors);
    if (!env.ACCESS_CODE || req.headers.get("x-coach-code") !== env.ACCESS_CODE) return json({ error: "access code" }, 401, cors);

    const raw = await req.text();
    if (raw.length > 16000) return json({ error: "too large" }, 413, cors);
    let body;
    try { body = JSON.parse(raw); } catch { return json({ error: "bad json" }, 400, cors); }

    if (body.task === "ping") return json({ ok: true }, 200, cors);
    const spec = TASKS[body.task];
    if (!spec) return json({ error: "unknown task" }, 400, cors);
    if (!(await underDailyLimit(env))) return json({ error: "daily limit" }, 429, cors);

    const model = env.OPENAI_MODEL || "gpt-5-mini";
    const payload = {
      model,
      instructions: SYSTEM + "\n\n" + spec.ask,
      input: "Data as JSON:\n" + JSON.stringify(clean(body.data || {})),
      text: { format: { type: "json_object" } },
      max_output_tokens: spec.max,
      store: false,
    };
    if (/^(gpt-5|o\d)/.test(model)) payload.reasoning = { effort: env.REASONING_EFFORT || "low" };

    const r = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${env.OPENAI_API_KEY}`, "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!r.ok) return json({ error: "openai " + r.status }, 502, cors);
    let out;
    try { out = JSON.parse(outputText(await r.json())); } catch { return json({ error: "bad model output" }, 502, cors); }
    return json(out, 200, cors);
  },
};
