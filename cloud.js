/* Accounts and cloud sync (Supabase Auth + tables from supabase/schema.sql).
   Offline-first: everything is saved on the device first; this sends it up in the background and retries.
   Needs vendor/supabase.js. The Project URL and publishable key are public by design; no secret keys here. */
(function () {
  const LS = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} } };
  const J = (k, d) => { try { return JSON.parse(LS.get(k)) ?? d; } catch (e) { return d; } };
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16)));
  // Same answer every time for the same text: used so re-sent backfill rows don't duplicate.
  async function uuidFrom(text) { const h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text))).slice(0, 16); h[6] = (h[6] & 15) | 0x40; h[8] = (h[8] & 63) | 0x80; const x = [...h].map((b) => b.toString(16).padStart(2, "0")).join(""); return `${x.slice(0, 8)}-${x.slice(8, 12)}-${x.slice(12, 16)}-${x.slice(16, 20)}-${x.slice(20)}`; }

  function cfg() {
    // The family's project built into config.js wins, so every device and browser uses the same one.
    const c = window.SYNC_CFG || {};
    let url = c.url || LS.get("cloudUrl"), key = c.url ? c.key : LS.get("cloudKey");
    if (!url && LS.get("syncUrl")) { url = LS.get("syncUrl"); key = LS.get("syncKey"); }
    if (!url) { const l = J("harshiLive", null); if (l && l.u) { url = l.u; key = l.k; } }
    return { url: (url || "").replace(/\/+$/, ""), key: key || "" };
  }
  function setCfg(url, key) { LS.set("cloudUrl", url.trim().replace(/\/+$/, "")); LS.set("cloudKey", key.trim()); sb = null; }
  let sb = null;
  function client() {
    const c = cfg(); if (!c.url || !c.key || !window.supabase) return null;
    if (!sb) sb = window.supabase.createClient(c.url, c.key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: "harshi-auth", flowType: "implicit" } });
    return sb;
  }
  const errText = (e) => { const m = (e && (e.message || e.msg || e.error_description)) || String(e || "Something went wrong"); if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return "Can’t reach the server. Check the internet connection."; if (/expired|invalid/i.test(m) && /token|otp/i.test(m)) return "That code didn’t work. Codes expire after a while — ask for a new one."; if (/rate limit|too many/i.test(m)) return "Too many emails in a short time. Wait a few minutes, then try again."; if (/function .* does not exist|schema cache|relation .* does not exist|Could not find the/i.test(m)) return "The database isn’t set up yet. Run supabase/schema.sql in the Supabase SQL editor (see the README)."; return m; };

  /* ---------- auth ---------- */
  let me = null; // {user, profile, family}
  async function refreshMe() {
    const c = client(); if (!c) return (me = null);
    const { data } = await c.auth.getSession(); const user = data && data.session && data.session.user;
    if (!user) return (me = null);
    const p = await c.from("profiles").select("*").eq("id", user.id).maybeSingle();
    if (p.error) throw p.error;
    let fam = null;
    if (p.data && p.data.family_id) { const f = await c.from("families").select("*").eq("id", p.data.family_id).maybeSingle(); fam = f.data || null; if (fam) LS.set("legacyOff", fam.legacy_retired ? "1" : null); }
    me = { user, profile: p.data || null, family: fam }; LS.set("cloudRole", me.profile ? me.profile.role : null); emit();
    return me;
  }
  async function sendCode(email) { const c = client(); if (!c) throw new Error("Not connected"); const { error } = await c.auth.signInWithOtp({ email: email.trim().toLowerCase(), options: { shouldCreateUser: true, emailRedirectTo: location.origin + location.pathname } }); if (error) throw error; }
  async function verify(email, code) { const c = client(); const { error } = await c.auth.verifyOtp({ email: email.trim().toLowerCase(), token: code.replace(/\s/g, ""), type: "email" }); if (error) throw error; return refreshMe(); }
  async function signOut() { const c = client(); if (c) await c.auth.signOut().catch(() => {}); me = null; ["cloudRole", "cloudSent", "cloudChecked", "cloudBackfilled", "cloudBase", "cloudStateAt"].forEach((k) => LS.set(k, null)); emit(); }
  function markChecked() { if (me) LS.set("cloudChecked", me.user.id); }
  async function createFamily(name, display) { const { data, error } = await client().rpc("create_family", { p_name: name, p_display: display }); if (error) throw error; await refreshMe(); return data; }
  async function joinFamily(code, display, role = "student") { const { error } = await client().rpc("join_family", { p_code: code, p_display: display, p_role: role }); if (error) throw error; return refreshMe(); }
  async function rpc(fn, args) { const { data, error } = await client().rpc(fn, args || {}); if (error) throw error; return data; }

  /* ---------- status ---------- */
  let status = "local", lastErr = "", subs = [];
  const emit = () => subs.forEach((f) => { try { f(status, lastErr); } catch (e) {} });
  const setStatus = (s, e = "") => { status = s; lastErr = e; emit(); };
  const onStatus = (f) => { subs.push(f); f(status, lastErr); };

  /* ---------- outbox ---------- */
  function session() { const s = J("cloudSess", null), now = Date.now(); if (s && now - s.t < 30 * 60000) { s.t = now; LS.set("cloudSess", JSON.stringify(s)); return s.id; } const n = { id: uuid(), t: now, start: now }; LS.set("cloudSess", JSON.stringify(n)); return n.id; }
  function event(e) {
    const box = J("cloudOutbox", []);
    box.push({ id: uuid(), session_id: session(), at: new Date().toISOString(), kind: e.kind, course: e.course || null, skill: e.skill || null, correct: e.correct ?? null, level: e.level ?? null, ms: e.ms != null ? Math.max(0, Math.min(86399999, Math.round(e.ms))) : null, tags: e.tags || [], detail: e.detail || {} });
    while (box.length > 3000) box.shift();
    LS.set("cloudOutbox", JSON.stringify(box)); kick();
  }
  function chat(role, content) { const box = J("cloudChat", []); box.push({ id: uuid(), role: role === "u" ? "user" : "assistant", content: String(content).slice(0, 19000), at: new Date().toISOString() }); while (box.length > 400) box.shift(); LS.set("cloudChat", JSON.stringify(box)); kick(); }

  /* ---------- sync ---------- */
  let provider = null, merger = null, timer = null, busy = false, backoff = 0;
  // provider(): rows to send. merger(remoteState, baseState): fold another device's changes into this one.
  function attach(fn, mergeFn) { provider = fn; merger = mergeFn || null; }
  function setBase(state, at) { try { LS.set("cloudBase", JSON.stringify(state)); } catch (e) { LS.set("cloudBase", null); } LS.set("cloudStateAt", at || null); }
  function kick(ms = 3000) { clearTimeout(timer); timer = setTimeout(syncNow, ms); }
  const sig = (x) => { const s = JSON.stringify(x); let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h + ":" + s.length; };
  async function upsertIfChanged(c, table, rows, conflict, sigOf) {
    if (!rows || (Array.isArray(rows) && !rows.length)) return false;
    const sent = J("cloudSent", {}), s = sig(sigOf === undefined ? rows : sigOf); if (sent[table] === s) return false;
    const { error } = await c.from(table).upsert(rows, { onConflict: conflict }); if (error) throw error;
    sent[table] = s; LS.set("cloudSent", JSON.stringify(sent)); return true;
  }
  // Another device saved since we last looked? Pull its copy and merge it in before sending ours.
  async function reconcile(c) {
    const head = await c.from("student_state").select("updated_at").eq("student_id", me.user.id).maybeSingle(); if (head.error) throw head.error;
    if (!head.data) return false;
    const at = LS.get("cloudStateAt");
    if (at && Date.parse(head.data.updated_at) === Date.parse(at)) return false;
    const full = await c.from("student_state").select("state,updated_at").eq("student_id", me.user.id).maybeSingle(); if (full.error) throw full.error;
    if (!full.data) return false;
    if (merger) merger(full.data.state, J("cloudBase", null));
    LS.set("cloudStateAt", full.data.updated_at);
    const sent = J("cloudSent", {}); delete sent.student_state; LS.set("cloudSent", JSON.stringify(sent));
    return true;
  }
  async function sendBox(c, key, table) {
    let box = J(key, []);
    while (box.length) {
      const part = box.slice(0, 200), { error } = await c.from(table).upsert(part, { onConflict: "id", ignoreDuplicates: true }); if (error) throw error;
      const ids = new Set(part.map((x) => x.id)); box = J(key, []).filter((x) => !ids.has(x.id)); LS.set(key, JSON.stringify(box));
    }
  }
  async function syncNow() {
    clearTimeout(timer);
    const c = client(); if (!c || !provider) return setStatus("local");
    if (busy) return kick(2000);
    if (!navigator.onLine) return setStatus("offline");
    busy = true;
    try {
      if (!me) await refreshMe();
      if (!me || !me.profile || me.profile.role !== "student") { busy = false; return setStatus(me ? "setup" : "local"); }
      // Never upload until this device has compared itself with the cloud copy for this account (protects a fresh phone from overwriting progress).
      if (LS.get("cloudChecked") !== me.user.id) { busy = false; return; }
      setStatus("syncing");
      const merged = await reconcile(c);
      const d = await provider();
      if (d.backfill && !LS.get("cloudBackfilled")) { for (const e of d.backfill) e.id = await uuidFrom(me.user.id + ":" + e.kind + ":" + e.at); const { error } = await c.from("progress_events").upsert(d.backfill, { onConflict: "id", ignoreDuplicates: true }); if (error) throw error; LS.set("cloudBackfilled", "1"); }
      const now = new Date().toISOString();
      if (await upsertIfChanged(c, "student_state", { state: d.state, app_version: 2, updated_at: now }, "student_id", d.state)) setBase(d.state, now);
      else if (merged) setBase(d.state, LS.get("cloudStateAt"));
      await upsertIfChanged(c, "skill_mastery", d.mastery, "student_id,skill");
      await upsertIfChanged(c, "course_progress", d.courses, "student_id,course");
      await upsertIfChanged(c, "game_scores", d.games, "student_id,game");
      await upsertIfChanged(c, "milestones", d.milestones, "student_id,milestone");
      await sendBox(c, "cloudOutbox", "progress_events");
      await sendBox(c, "cloudChat", "coach_messages");
      LS.set("cloudAt", new Date().toISOString()); backoff = 0; setStatus("saved");
    } catch (e) {
      lastErr = errText(e); backoff = Math.min(backoff ? backoff * 2 : 5000, 120000);
      setStatus(navigator.onLine ? "error" : "offline", lastErr); kick(backoff);
    }
    busy = false;
  }
  async function pullState() { const c = client(); if (!c || !me) return null; const r = await c.from("student_state").select("state,updated_at").eq("student_id", me.user.id).maybeSingle(); if (r.error) throw r.error; return r.data; }
  addEventListener("online", () => kick(500));
  addEventListener("offline", () => setStatus("offline"));
  // Send on leaving the app; check for the other device's changes on coming back.
  document.addEventListener("visibilitychange", () => { if (me && me.profile && me.profile.role === "student") syncNow(); });
  addEventListener("focus", () => { if (me && me.profile && me.profile.role === "student") kick(300); });

  /* ---------- parent reads ---------- */
  async function familyStudents() { const { data, error } = await client().from("profiles").select("*").eq("role", "student"); if (error) throw error; return data; }
  async function studentData(id, sinceDays = 180) {
    const c = client(), since = new Date(Date.now() - sinceDays * 864e5).toISOString();
    const q = (t, f) => f(c.from(t).select("*").eq("student_id", id));
    const [st, sk, co, ga, ms, ev, ch] = await Promise.all([
      q("student_state", (x) => x.maybeSingle()), q("skill_mastery", (x) => x), q("course_progress", (x) => x), q("game_scores", (x) => x), q("milestones", (x) => x),
      q("progress_events", (x) => x.gte("at", since).order("at", { ascending: false }).limit(5000)), q("coach_messages", (x) => x.order("at", { ascending: false }).limit(300))]);
    for (const r of [st, sk, co, ga, ms, ev, ch]) if (r.error) throw r.error;
    return { state: st.data, mastery: sk.data, courses: co.data, games: ga.data, milestones: ms.data, events: ev.data, chat: ch.data };
  }
  function subscribe(id, cb) {
    const c = client(); if (!c || !c.channel) return () => {};
    try { const ch = c.channel("kid-" + id).on("postgres_changes", { event: "*", schema: "public", table: "progress_events", filter: "student_id=eq." + id }, cb).on("postgres_changes", { event: "*", schema: "public", table: "student_state", filter: "student_id=eq." + id }, cb).subscribe(); return () => c.removeChannel(ch); } catch (e) { return () => {}; }
  }

  window.Cloud = { cfg, setCfg, client, refreshMe, me: () => me, sendCode, verify, signOut, createFamily, joinFamily, rpc, event, chat, attach, syncNow, kick, onStatus, status: () => status, pullState, markChecked, setBase, familyStudents, studentData, subscribe, errText, uuid };
})();
