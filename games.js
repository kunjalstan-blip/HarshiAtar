/* Brain games, icons, and the Science starter bank.
   Loaded before the app script. The app passes an `api` object into Games.play(). */
(function () {
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const P = (a) => a[R(0, a.length - 1)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- icons (24×24, stroke) ---------- */
  const I = {
    flame: '<path d="M12 3c1 3.5 5 5.2 5 10a5 5 0 0 1-10 0c0-2.4 1.2-3.7 2.3-4.8.3 1.6 1.2 2.6 2.2 2.8C11 9 11 6 12 3z"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M10 14h4v3h-4zM8 20h8"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    grid: '<rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/>',
    bolt: '<path d="M13 3L5 13h6l-1 8 8-10h-6z"/>',
    eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    puzzle: '<path d="M10 4a2 2 0 0 1 4 0v2h4v4h-2a2 2 0 0 0 0 4h2v4h-4v-2a2 2 0 0 0-4 0v2H6v-4h2a2 2 0 0 0 0-4H6V6h4z"/>',
    word: '<path d="M4 19V6a2 2 0 0 1 2-2h12v15H6a2 2 0 0 0-2 2"/><path d="M8 8h6M8 11h4"/>',
    flask: '<path d="M9 3h6M10 3v6L4.5 18.5A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-2.5L14 9V3"/><path d="M7.5 15h9"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    check: '<path d="M5 12l5 5 9-10"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    play: '<path d="M8 5l11 7-11 7z"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    calc: '<rect x="5" y="3" width="14" height="18" rx="2.5"/><rect x="8" y="6" width="8" height="3.5" rx="1"/><path d="M8.5 14h2M9.5 13v2M13.5 14h2M8.5 18h2M13.5 17.3h2M13.5 18.7h2"/>',
    map: '<path d="M9 4l6 2 5-2v15l-5 2-6-2-5 2V6z"/><path d="M9 4v15M15 6v15"/>',
  };
  const icon = (n, cls = "ic") => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n] || ""}</svg>`;

  /* ---------- game list ---------- */
  const LIST = [
    { id: "memory", t: "Pulse grid", skill: "Memory", col: "#ff5d8f", icon: "grid", desc: "Watch the tiles light up, then tap them back in order." },
    { id: "speed", t: "Quick-fire", skill: "Speed", col: "#f5a400", icon: "bolt", desc: "Mental maths against the clock. 60 seconds." },
    { id: "focus", t: "Colour clash", skill: "Focus", col: "#14b3c7", icon: "eye", desc: "Tap the colour of the ink, not the word. 45 seconds." },
    { id: "logic", t: "Next in line", skill: "Logic", col: "#7b5cff", icon: "puzzle", desc: "Crack the pattern and pick the next number. 10 points each, 14 if you’re fast." },
    { id: "words", t: "Word doctor", skill: "Words", col: "#ff7a29", icon: "word", desc: "Decode medical words from their Greek and Latin roots." },
  ];
  // Normalise a personal best into a 0–100 brain stat.
  const NORM = { memory: (b) => (b - 2) / 8, speed: (b) => b / 30, focus: (b) => b / 35, logic: (b) => b / 130, words: (b) => b / 10 };
  function stats(G) { const o = {}; for (const g of LIST) { const b = (G[g.id] || {}).best || 0; o[g.id] = Math.round(100 * Math.max(0, Math.min(1, b ? NORM[g.id](b) : 0))); } return o; }

  /* ---------- word roots (all standard medical terminology) ---------- */
  const ROOTS = [["cardi(o)", "heart"], ["neur(o)", "nerve"], ["gastr(o)", "stomach"], ["derm(at)", "skin"], ["hepat(o)", "liver"], ["nephr(o)", "kidney"], ["oste(o)", "bone"], ["my(o)", "muscle"], ["pneum(o) / pulmon(o)", "lung"], ["haem(at)", "blood"], ["arthr(o)", "joint"], ["cyt(o)", "cell"], ["ophthalm(o)", "eye"], ["ot(o)", "ear"], ["rhin(o)", "nose"], ["paed(i)", "child"], ["onc(o)", "tumour"], ["path(o)", "disease"],
    ["-itis", "inflammation"], ["-ology", "study of"], ["-ectomy", "surgical removal"], ["-scope", "instrument for looking inside"], ["-algia", "pain"], ["brady-", "slow"], ["tachy-", "fast"], ["hyper-", "above normal"], ["hypo-", "below normal"]];
  const TERMS = [["cardiology", "the study of the heart", "cardi = heart + -ology = study of"], ["dermatitis", "inflammation of the skin", "dermat = skin + -itis = inflammation"], ["gastritis", "inflammation of the stomach", "gastr = stomach + -itis = inflammation"], ["hepatitis", "inflammation of the liver", "hepat = liver + -itis = inflammation"], ["nephrology", "the study of the kidneys", "nephr = kidney + -ology = study of"], ["neurology", "the study of the nervous system", "neur = nerve + -ology = study of"], ["arthritis", "inflammation of the joints", "arthr = joint + -itis = inflammation"], ["bradycardia", "a slow heart rate", "brady = slow + cardia = heart"], ["tachycardia", "a fast heart rate", "tachy = fast + cardia = heart"], ["hypothermia", "body temperature below normal", "hypo = below + therm = heat"], ["hyperglycaemia", "blood sugar above normal", "hyper = above + glyc = sugar + -aemia = blood"], ["appendectomy", "surgical removal of the appendix", "append(ix) + -ectomy = surgical removal"], ["tonsillectomy", "surgical removal of the tonsils", "tonsil + -ectomy = surgical removal"], ["endoscope", "an instrument for looking inside the body", "endo = inside + -scope = instrument for looking"], ["ophthalmology", "the study of the eyes", "ophthalm = eye + -ology = study of"], ["paediatrics", "medicine for children", "paed = child + iatr = medical treatment"], ["oncology", "the study and treatment of cancer", "onc = tumour + -ology = study of"], ["haematology", "the study of blood", "haemat = blood + -ology = study of"], ["cytology", "the study of cells", "cyt = cell + -ology = study of"], ["myalgia", "muscle pain", "my = muscle + -algia = pain"], ["neuralgia", "nerve pain", "neur = nerve + -algia = pain"], ["rhinitis", "inflammation of the nose", "rhin = nose + -itis = inflammation"], ["otitis", "inflammation of the ear", "ot = ear + -itis = inflammation"], ["osteology", "the study of bones", "oste = bone + -ology = study of"], ["pathology", "the study of disease", "path = disease + -ology = study of"]];
  function wordQ() {
    if (Math.random() < 0.45) {
      const [r, m] = P(ROOTS), wrong = shuffle(ROOTS.filter((x) => x[1] !== m)).slice(0, 3).map((x) => x[1]), o = shuffle([m, ...wrong]);
      return { q: `What does <b>${r}</b> mean?`, opts: o, a: o.indexOf(m), why: `${r} means “${m}”.` };
    }
    const [t, m, why] = P(TERMS), wrong = shuffle(TERMS.filter((x) => x[0] !== t)).slice(0, 3).map((x) => x[1]), o = shuffle([m, ...wrong]);
    return { q: `What does <b>${t}</b> mean?`, opts: o, a: o.indexOf(m), why };
  }

  /* ---------- number patterns ---------- */
  function seqQ(level) {
    const kinds = level <= 1 ? ["add", "sub", "mul2"] : level === 2 ? ["add", "mul", "alt", "sq", "sub"] : ["mul", "alt", "sq", "fib", "inter", "cube", "addgrow"];
    const k = P(kinds); let s = [], why = "";
    if (k === "add") { const a = R(1, 20), d = R(2, level * 6 + 3); s = [0, 1, 2, 3, 4, 5].map((i) => a + i * d); why = `Add ${d} each time.`; }
    if (k === "sub") { const d = R(2, 9), a = d * 6 + R(5, 40); s = [0, 1, 2, 3, 4, 5].map((i) => a - i * d); why = `Subtract ${d} each time.`; }
    if (k === "mul2") { const a = R(1, 6); s = [0, 1, 2, 3, 4, 5].map((i) => a * 2 ** i); why = "Double each time."; }
    if (k === "mul") { const r = P([2, 3]), a = R(1, 4); s = [0, 1, 2, 3, 4, 5].map((i) => a * r ** i); why = `Multiply by ${r} each time.`; }
    if (k === "alt") { const a = R(1, 20), x = R(2, 9), y = R(1, 5); s = [a]; for (let i = 1; i < 6; i++) s.push(s[i - 1] + (i % 2 ? x : -y)); why = `Add ${x}, then subtract ${y}, and repeat.`; }
    if (k === "sq") { const o = R(1, 4); s = [0, 1, 2, 3, 4, 5].map((i) => (i + o) ** 2); why = "Square numbers: " + s.slice(0, 3).map((v, i) => `${i + o}²`).join(", ") + "…"; }
    if (k === "cube") { s = [1, 2, 3, 4, 5, 6].map((i) => i ** 3); why = "Cube numbers: 1³, 2³, 3³…"; }
    if (k === "fib") { s = [R(1, 4), R(2, 6)]; while (s.length < 6) s.push(s.at(-1) + s.at(-2)); why = "Each number is the sum of the two before it."; }
    if (k === "inter") { const a = R(1, 9), b = R(20, 40), d = R(2, 5); s = [a, b, a + d, b - d, a + 2 * d, b - 2 * d]; why = `Two patterns take turns: one goes up by ${d}, the other goes down by ${d}.`; }
    if (k === "addgrow") { const a = R(1, 10), d = R(1, 3); s = [a]; for (let i = 1; i < 6; i++) s.push(s[i - 1] + d * i); why = `The gap grows: +${d}, +${2 * d}, +${3 * d}…`; }
    const ans = s[5], shown = s.slice(0, 5), opts = new Set([ans]);
    const cands = shuffle([ans + 1, ans - 1, ans + 2, ans - 2, s[4] + (s[4] - s[3]) + (ans === s[4] + (s[4] - s[3]) ? 3 : 0), ans * 2, ans + (s[1] - s[0]), Math.round(ans * 1.5)]);
    for (const c of cands) { if (opts.size >= 4) break; if (c !== ans && c >= 0 && !opts.has(c)) opts.add(c); }
    let extra = 3; while (opts.size < 4) opts.add(ans + extra++);
    const o = shuffle([...opts]);
    return { shown, ans, opts: o, a: o.indexOf(ans), why };
  }

  /* ---------- quick-fire maths ---------- */
  function mathQ(level) {
    const ops = level <= 1 ? ["+", "−"] : level === 2 ? ["+", "−", "×"] : ["+", "−", "×", "÷"], op = P(ops);
    const top = level <= 1 ? 20 : level === 2 ? 60 : 120;
    let a, b, ans;
    if (op === "+") { a = R(2, top); b = R(2, top); ans = a + b; }
    if (op === "−") { a = R(5, top + 10); b = R(1, a); ans = a - b; }
    if (op === "×") { a = R(2, level === 2 ? 10 : 12); b = R(2, level === 2 ? 10 : 15); ans = a * b; }
    if (op === "÷") { b = R(2, 12); ans = R(2, 12); a = b * ans; }
    return { q: `${a} ${op} ${b}`, ans };
  }

  /* ---------- colour clash ---------- */
  const COLS = [["red", "#e8392d"], ["blue", "#2337ff"], ["green", "#1f9d55"], ["yellow", "#e3b400"], ["purple", "#8a4dff"]];

  /* ---------- Science starter bank (Year 9). First option is correct; shuffled at use. ---------- */
  const SCI = [
    { id: "sci_cell", t: "Cells and body systems", why: "Every health career starts here: what cells are made of and how organs work together.",
      L: ["Cells are the building blocks of life. The nucleus holds DNA, mitochondria release energy through respiration, ribosomes make proteins, and the cell membrane controls what enters and leaves.", "Plant cells also have a cell wall, chloroplasts and a large vacuole.", "Cells form tissues, tissues form organs, and organs form organ systems — like the circulatory and respiratory systems."],
      Q: [["Which part of the cell contains its DNA?", ["Nucleus", "Mitochondrion", "Cell membrane", "Ribosome"], "The nucleus holds DNA, which controls the cell’s activities."],
        ["Where does aerobic respiration mainly happen?", ["Mitochondria", "Nucleus", "Vacuole", "Cell wall"], "Mitochondria release energy from glucose using oxygen."],
        ["Which structure is found in plant cells but not animal cells?", ["Cell wall", "Cell membrane", "Nucleus", "Mitochondria"], "Plant cells have a rigid cell wall; animal cells don’t."],
        ["What does the cell membrane do?", ["Controls what enters and leaves the cell", "Makes proteins", "Stores the cell’s DNA", "Gives the cell a rigid shape"], "The membrane is selectively permeable — it lets some substances in and out."],
        ["Which part of the cell makes proteins?", ["Ribosomes", "Vacuole", "Cell wall", "Cell membrane"], "Ribosomes build proteins from amino acids."],
        ["What is the correct order of organisation in the body?", ["Cells → tissues → organs → organ systems", "Tissues → cells → organs → organ systems", "Organs → cells → tissues → organ systems", "Cells → organs → tissues → organ systems"], "Similar cells make tissues, tissues make organs, organs work together in systems."],
        ["Which blood vessels carry blood away from the heart?", ["Arteries", "Veins", "Capillaries", "Valves"], "Arteries carry blood away from the heart; veins carry it back."],
        ["Where does gas exchange happen in the lungs?", ["Alveoli", "Trachea", "Bronchi", "Diaphragm"], "Oxygen and carbon dioxide swap across the thin walls of the alveoli."],
        ["Which part of the blood carries oxygen?", ["Red blood cells", "White blood cells", "Platelets", "Plasma"], "Red blood cells contain haemoglobin, which carries oxygen."]] },
    { id: "sci_nerve", t: "Nerves and hormones", why: "How your body senses, decides and responds — the heart of neurology and endocrinology.",
      L: ["The nervous system sends fast electrical signals along neurons. The central nervous system is the brain and spinal cord.", "Reflexes are automatic: the signal is relayed through the spinal cord, so you react before the brain consciously decides.", "The endocrine system uses hormones carried in the blood. Responses are slower but last longer. Together they keep conditions inside the body stable — homeostasis."],
      Q: [["What is a nerve cell called?", ["Neuron", "Nephron", "Alveolus", "Platelet"], "Neurons carry electrical signals around the body."],
        ["What makes up the central nervous system?", ["The brain and spinal cord", "The brain and the nerves in the arms", "The heart and blood vessels", "The spinal cord and muscles"], "The central nervous system is the brain plus the spinal cord."],
        ["Why is a reflex (like pulling your hand off a hot pan) so fast?", ["The signal is relayed through the spinal cord without a conscious decision", "Hormones travel very fast in the blood", "Muscles decide for themselves", "The signal skips the nerves completely"], "The reflex arc goes sensory neuron → spinal cord → motor neuron."],
        ["How are hormones carried around the body?", ["In the blood", "Along nerves", "Through the air in the lungs", "Through the bones"], "Glands release hormones into the bloodstream."],
        ["Which hormone lowers blood glucose?", ["Insulin", "Adrenaline", "Glucagon", "Thyroxine"], "Insulin, made by the pancreas, helps cells take up glucose."],
        ["Compared with nerve signals, hormone responses are usually…", ["Slower and longer-lasting", "Faster and shorter", "Exactly the same", "Only electrical"], "Hormones travel in the blood, so they act more slowly but for longer."],
        ["What does homeostasis mean?", ["Keeping conditions inside the body stable", "Growing new cells", "Digesting food", "Fighting an infection"], "Body temperature and blood glucose are kept within safe ranges."],
        ["Which glands release adrenaline in a ‘fight or flight’ response?", ["Adrenal glands", "Pancreas", "Thyroid", "Salivary glands"], "The adrenal glands sit on top of the kidneys."]] },
    { id: "sci_atom", t: "Atoms and elements", why: "Chemistry is required for medicine, dentistry, pharmacy and vet science.",
      L: ["Atoms have a nucleus of protons (positive) and neutrons (no charge), with electrons (negative) around it.", "The atomic number is the number of protons. A neutral atom has the same number of electrons as protons. Mass number = protons + neutrons.", "Isotopes are atoms of the same element with different numbers of neutrons. Elements in the same group of the periodic table have similar chemical properties."],
      Q: [["Which particles are found in the nucleus?", ["Protons and neutrons", "Protons and electrons", "Electrons and neutrons", "Only electrons"], "The nucleus contains protons and neutrons; electrons are outside it."],
        ["What is the charge on an electron?", ["Negative", "Positive", "No charge", "It depends on the atom"], "Electrons are negative, protons positive, neutrons neutral."],
        ["The atomic number tells you the number of…", ["Protons", "Neutrons", "Protons plus neutrons", "Electron shells"], "Each element has its own atomic number — its number of protons."],
        ["Carbon has atomic number 6. How many electrons does a neutral carbon atom have?", ["6", "12", "3", "14"], "Neutral atoms have equal numbers of protons and electrons."],
        ["Sodium has atomic number 11 and mass number 23. How many neutrons does it have?", ["12", "11", "23", "34"], "Neutrons = mass number − atomic number = 23 − 11 = 12."],
        ["Isotopes of an element have different numbers of…", ["Neutrons", "Protons", "Electrons in a neutral atom", "Atomic numbers"], "Same protons (same element), different neutrons."],
        ["Elements in the same group (column) of the periodic table have similar…", ["Chemical properties", "Masses", "Numbers of neutrons", "Colours"], "They have the same number of outer electrons, so they react similarly."],
        ["Which of these is a compound?", ["Water (H₂O)", "Oxygen gas (O₂)", "Iron (Fe)", "Helium (He)"], "A compound has two or more different elements chemically joined."]] },
    { id: "sci_react", t: "Chemical reactions", why: "Medicines, digestion and metabolism are all chemical reactions.",
      L: ["In a reaction, reactants turn into new substances called products. In a closed system, the total mass stays the same (conservation of mass).", "Signs of a chemical change include a gas forming, a colour change, a new solid (precipitate) or a temperature change.", "Acids have a pH below 7, bases above 7, and 7 is neutral. Acid + base → salt + water (neutralisation). Acid + metal → salt + hydrogen. Acid + carbonate → salt + water + carbon dioxide."],
      Q: [["What are the starting substances in a chemical reaction called?", ["Reactants", "Products", "Catalysts", "Solutions"], "Reactants → products."],
        ["What does conservation of mass mean?", ["Products have the same total mass as the reactants in a closed system", "Mass is always lost as gas", "Products are always heavier", "Mass doubles in a reaction"], "Atoms are rearranged, not created or destroyed."],
        ["Which of these is a sign of a chemical reaction?", ["A gas is produced and the colour changes", "Ice melting", "Sugar dissolving in water", "Water boiling"], "Melting, dissolving and boiling are physical changes."],
        ["A solution has a pH of 2. It is…", ["Strongly acidic", "Neutral", "Weakly basic", "Strongly basic"], "The lower the pH below 7, the more acidic."],
        ["What is a pH of 7?", ["Neutral", "Acidic", "Basic", "Always toxic"], "Pure water has a pH of 7."],
        ["What is the reaction between an acid and a base called?", ["Neutralisation", "Combustion", "Decomposition", "Corrosion"], "Acid + base → salt + water."],
        ["Acid + metal carbonate gives a salt, water and…", ["Carbon dioxide", "Hydrogen", "Oxygen", "Nitrogen"], "The carbonate releases carbon dioxide — that’s the fizzing."],
        ["Acid + a metal like magnesium gives a salt and…", ["Hydrogen gas", "Carbon dioxide", "Oxygen gas", "Only water"], "Hydrogen gas makes a squeaky pop with a lit splint."],
        ["An exothermic reaction…", ["Releases energy, so the surroundings get warmer", "Absorbs energy, so the surroundings get colder", "Has no energy change", "Only happens in plants"], "Combustion and neutralisation are exothermic."]] },
  ];
  function sciQ(id) {
    const t = SCI.find((x) => x.id === id), [q, o, why] = P(t.Q), s = shuffle(o);
    return { type: "mc", q, opts: s, a: s.indexOf(o[0]), hint: "Think back to the lesson card.", steps: [why] };
  }

  /* ---------- game runner ---------- */
  let timers = [];
  const clear = () => { timers.forEach((t) => { clearInterval(t); clearTimeout(t); }); timers = []; };
  function shell(root, g, api, inner) {
    root.innerHTML = `<section class="game" style="--gc:${g.col}"><div class="ghead"><button class="gx" id="gX" aria-label="Exit game">${icon("x")}</button><span class="gt">${icon(g.icon, "ic gi")} ${g.t}</span><span class="gs" id="gS"></span></div><div class="gbody" id="gB">${inner}</div></section>`;
    root.querySelector("#gX").onclick = () => { clear(); api.exit(); };
  }
  function intro(root, g, api, level, start) {
    const best = api.best(g.id);
    shell(root, g, api, `<div class="gintro"><div class="gbadge">${icon(g.icon, "ic big")}</div><h2>${g.t}</h2><p>${g.desc}</p>
      <p class="muted small">${g.skill} · level ${level}${best ? " · your best: " + best : ""}</p><button class="btn gbtn" id="gGo">${icon("play", "ic")} Start</button></div>`);
    root.querySelector("#gGo").onclick = () => { api.sound(2); start(); };
  }
  function result(root, g, api, score, level, extra) {
    const prev = api.best(g.id), isBest = score > prev;
    const r = api.done(g.id, { score, level });
    shell(root, g, api, `<div class="gres"><div class="gbadge">${icon(isBest ? "trophy" : g.icon, "ic big")}</div>
      <p class="muted">${isBest && prev ? "New personal best!" : isBest ? "First score set!" : "Your score"}</p><p class="gscore" id="gCount">0</p>
      <p>${extra || ""}</p><p class="muted small">+${r.xp} XP${r.levelUp ? " · level up to " + r.level + "!" : ""}${prev && !isBest ? " · best " + prev : ""}</p>
      <div class="row center"><button class="btn gbtn" id="gAgain">Play again</button><button class="btn alt" id="gDone">Done</button></div></div>`);
    const el = root.querySelector("#gCount"), t0 = performance.now(), reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) el.textContent = score; else (function f(t) { const k = Math.min(1, (t - t0) / 700); el.textContent = Math.round(score * k * (2 - k)); if (k < 1) requestAnimationFrame(f); })(t0);
    if (isBest || r.levelUp) { api.confetti(); api.sound(3); }
    root.querySelector("#gAgain").onclick = () => play(g.id, root, api);
    root.querySelector("#gDone").onclick = () => api.exit();
  }

  const GAMES = {
    memory(root, g, api, level) {
      let span = 3, lives = 2, best = 0, seq = [], input = [], size = level >= 3 ? 5 : 4, busy = true;
      intro(root, g, api, level, round);
      function board() { shell(root, g, api, `<p class="gmsg" id="gM">Watch…</p><div class="pgrid" style="--n:${size}">${Array.from({ length: size * size }, (_, i) => `<button class="pt" data-i="${i}" aria-label="Tile ${i + 1}"></button>`).join("")}</div>`); status(); root.querySelectorAll(".pt").forEach((b) => (b.onclick = () => tap(+b.dataset.i, b))); }
      function status() { root.querySelector("#gS").textContent = `Span ${span} · ${"♥".repeat(lives)}`; }
      function round() {
        board(); seq = []; while (seq.length < span) { const v = R(0, size * size - 1); if (seq.at(-1) !== v) seq.push(v); } input = []; busy = true;
        const tiles = root.querySelectorAll(".pt"), on = Math.max(330, 620 - span * 30);
        seq.forEach((v, i) => { timers.push(setTimeout(() => { tiles[v].classList.add("lit"); api.sound(1); timers.push(setTimeout(() => tiles[v].classList.remove("lit"), on - 120)); }, 600 + i * on)); });
        timers.push(setTimeout(() => { busy = false; root.querySelector("#gM").textContent = "Your turn — tap them in order"; }, 600 + span * on));
      }
      function tap(i, b) {
        if (busy) return; b.classList.remove("tapped"); void b.offsetWidth; b.classList.add("tapped");
        if (seq[input.length] !== i) { busy = true; b.classList.add("bad"); lives--; api.sound(0); status(); root.querySelector("#gM").textContent = lives ? "Not quite — same length again" : "Out of lives"; timers.push(setTimeout(() => (lives ? round() : result(root, g, api, best, level, `Longest sequence: ${best}`)), 900)); return; }
        input.push(i);
        if (input.length === seq.length) { busy = true; best = span; span++; api.sound(2); root.querySelector("#gM").textContent = "Perfect!"; root.querySelector(".pgrid").classList.add("win"); timers.push(setTimeout(round, 800)); }
      }
    },
    speed(root, g, api, level) {
      let score = 0, wrong = 0, q, left = 60, typed = "";
      intro(root, g, api, level, start);
      function start() {
        shell(root, g, api, `<div class="timer"><i id="gT"></i></div><p class="mq2" id="gQ"></p><p class="typed" id="gA">&nbsp;</p>
         <div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, "⌫", 0, "Skip"].map((k) => `<button data-k="${k}">${k}</button>`).join("")}</div>`);
        root.querySelectorAll(".pad button").forEach((b) => (b.onclick = () => key(b.dataset.k)));
        next(); const t0 = Date.now();
        timers.push(setInterval(() => { left = 60 - (Date.now() - t0) / 1000; root.querySelector("#gT").style.width = Math.max(0, left / 60 * 100) + "%"; root.querySelector("#gS").textContent = `${score} correct · ${Math.ceil(Math.max(0, left))}s`; if (left <= 0) { clear(); result(root, g, api, score, level, `${score} correct, ${wrong} skipped`); } }, 100));
      }
      function next() { q = mathQ(level); typed = ""; root.querySelector("#gQ").textContent = q.q; root.querySelector("#gA").innerHTML = "&nbsp;"; }
      function key(k) {
        if (k === "Skip") { wrong++; api.sound(0); return next(); }
        if (k === "⌫") typed = typed.slice(0, -1); else if (typed.length < 5) typed += k;
        root.querySelector("#gA").textContent = typed || " ";
        if (+typed === q.ans) { score++; api.sound(1); const e = root.querySelector("#gQ"); e.classList.remove("pop"); void e.offsetWidth; e.classList.add("pop"); next(); }
      }
    },
    focus(root, g, api, level) {
      let score = 0, hits = 0, miss = 0, cur, left = 45;
      intro(root, g, api, level, start);
      function start() {
        shell(root, g, api, `<div class="timer"><i id="gT"></i></div><p class="muted center small">Tap the colour of the <b>ink</b></p><p class="stroop" id="gW"></p>
         <div class="swatches">${COLS.slice(0, level >= 2 ? 5 : 4).map((c) => `<button data-c="${c[0]}"><i style="background:${c[1]}"></i>${c[0]}</button>`).join("")}</div>`);
        root.querySelectorAll(".swatches button").forEach((b) => (b.onclick = () => pick(b.dataset.c, b)));
        next(); const t0 = Date.now();
        timers.push(setInterval(() => { left = 45 - (Date.now() - t0) / 1000; root.querySelector("#gT").style.width = Math.max(0, left / 45 * 100) + "%"; root.querySelector("#gS").textContent = `${score} points · ${Math.ceil(Math.max(0, left))}s`; if (left <= 0) { clear(); result(root, g, api, Math.max(0, score), level, `${hits} right, ${miss} wrong`); } }, 100));
      }
      function next() {
        const pool = COLS.slice(0, level >= 2 ? 5 : 4), word = P(pool); let ink = P(pool);
        if (Math.random() < (level >= 3 ? 0.9 : 0.75)) while (ink === word) ink = P(pool);
        cur = ink[0]; const w = root.querySelector("#gW"); w.textContent = word[0]; w.style.color = ink[1]; w.classList.remove("pop"); void w.offsetWidth; w.classList.add("pop");
      }
      function pick(c, b) { if (c === cur) { score++; hits++; api.sound(1); } else { score--; miss++; api.sound(0); b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); } next(); }
    },
    logic(root, g, api, level) {
      let i = 0, score = 0, right = 0, q, t0;
      intro(root, g, api, level, ask);
      function ask() {
        if (i >= 10) return result(root, g, api, score, level, `${right} of 10 patterns cracked`);
        q = seqQ(level); t0 = Date.now();
        shell(root, g, api, `<div class="timer"><i id="gT"></i></div><p class="muted small center">Pattern ${i + 1} of 10 · answer fast for a bonus</p>
         <div class="seq">${q.shown.map((n) => `<span>${n}</span>`).join("")}<span class="qm">?</span></div>
         <div class="opts">${q.opts.map((o, k) => `<button class="op" data-k="${k}">${o}</button>`).join("")}</div><div id="gF"></div>`);
        root.querySelector("#gS").textContent = `${score} points`;
        const tick = setInterval(() => { const l = Math.max(0, 1 - (Date.now() - t0) / 20000); const t = root.querySelector("#gT"); if (t) t.style.width = l * 100 + "%"; }, 100); timers.push(tick);
        root.querySelectorAll(".op").forEach((b) => (b.onclick = () => answer(+b.dataset.k, tick)));
      }
      function answer(k, tick) {
        clearInterval(tick); const ok = k === q.a, fast = Date.now() - t0 < 8000;
        if (ok) { right++; score += fast ? 14 : 10; }
        api.sound(ok ? 1 : 0);
        root.querySelectorAll(".op").forEach((b, j) => { b.disabled = true; if (j === q.a) b.classList.add("right"); else if (j === k) b.classList.add("wrong"); });
        root.querySelector(".qm").textContent = q.ans;
        root.querySelector("#gF").innerHTML = `<div class="fb"><b>${ok ? (fast ? "Fast and right!" : "Right!") : "Not this time."}</b> ${q.why}<div class="row"><button class="btn gbtn" id="gN">${i < 9 ? "Next" : "See score"}</button></div></div>`;
        root.querySelector("#gN").onclick = () => { i++; ask(); };
      }
    },
    words(root, g, api, level) {
      let i = 0, score = 0, q;
      intro(root, g, api, level, ask);
      function ask() {
        if (i >= 10) return result(root, g, api, score, level, `${score} of 10 words decoded`);
        q = wordQ();
        shell(root, g, api, `<p class="muted small center">Word ${i + 1} of 10</p><h2 class="wq">${q.q}</h2><div class="opts">${q.opts.map((o, k) => `<button class="op" data-k="${k}">${o}</button>`).join("")}</div><div id="gF"></div>`);
        root.querySelector("#gS").textContent = `${score} correct`;
        root.querySelectorAll(".op").forEach((b) => (b.onclick = () => {
          const k = +b.dataset.k, ok = k === q.a; if (ok) score++; api.sound(ok ? 1 : 0);
          root.querySelectorAll(".op").forEach((x, j) => { x.disabled = true; if (j === q.a) x.classList.add("right"); else if (j === k) x.classList.add("wrong"); });
          root.querySelector("#gF").innerHTML = `<div class="fb"><b>${ok ? "Correct!" : "Not quite."}</b> ${q.why}<div class="row"><button class="btn gbtn" id="gN">${i < 9 ? "Next" : "See score"}</button></div></div>`;
          root.querySelector("#gN").onclick = () => { i++; ask(); };
        }));
      }
    },
  };
  function play(id, root, api) { clear(); const g = LIST.find((x) => x.id === id); GAMES[id](root, g, api, api.level(id)); }

  window.Games = { LIST, play, stats, icon, SCI, sciQ, seqQ, mathQ, wordQ, ROOTS, TERMS, clear };
})();
