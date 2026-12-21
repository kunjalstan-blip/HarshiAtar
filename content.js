/* Course catalogue, exam tags and the new question banks (English & Reasoning, UCAT skills, extra Science).
   Pure data and generators: no page state. Loaded after games.js and before the app script.
   Every question: {type:"mc", q, opts, a, hint, steps[], passage?, table?, calc?, d?}. First-listed option in a bank is the right one. */
(function () {
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const P = (a) => a[R(0, a.length - 1)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const frac = (n, d) => { const g = gcd(n, d) || 1; return d / g === 1 ? String(n / g) : `${n / g}/${d / g}`; };
  const fmtN = (n, dp = 2) => { const v = Math.round(n * 10 ** dp) / 10 ** dp; return v.toLocaleString("en-AU", { maximumFractionDigits: dp }); };
  const mcFrom = (right, wrong, extra = {}) => { const o = shuffle([right, ...[...new Set(wrong.map(String))].filter((w) => w !== String(right)).slice(0, extra.n ? extra.n - 1 : 3)]); return { type: "mc", opts: o, a: o.indexOf(right), ...extra }; };

  /* ---------------- exam tags ---------------- */
  const TAGS = {
    ucat_vr: { g: "UCAT", t: "UCAT · Verbal Reasoning", why: "UCAT ANZ Verbal Reasoning: 44 questions in 22 minutes, deciding what a passage does and doesn’t say. Most QLD medicine and dentistry degrees use the UCAT." },
    ucat_dm: { g: "UCAT", t: "UCAT · Decision Making", why: "UCAT ANZ Decision Making: 35 questions in 37 minutes of logic, Venn diagrams, probability and arguments." },
    ucat_qr: { g: "UCAT", t: "UCAT · Quant Reasoning", why: "UCAT ANZ Quantitative Reasoning: 36 questions in 26 minutes of tables, percentages and rates, with an on-screen calculator." },
    ucat_sjt: { g: "UCAT", t: "UCAT · Situational Judgement", why: "UCAT ANZ Situational Judgement: 69 questions in 26 minutes about honesty, teamwork and patient safety in health settings." },
    mm1: { g: "Senior", t: "Maths Methods · Unit 1", why: "Year 11 Maths Methods Unit 1 is ‘Surds, algebra, functions and probability’. Many health degrees want Methods, and it scales well for the ATAR." },
    mm2: { g: "Senior", t: "Maths Methods · Unit 2", why: "Year 11 Maths Methods Unit 2 is ‘Calculus and further functions’, which includes exponential functions — the maths of growth, decay and drug half-lives." },
    mm3: { g: "Senior", t: "Maths Methods · Unit 3", why: "Year 12 Maths Methods Unit 3 is ‘Further calculus and introduction to statistics’. Units 3 and 4 count for the ATAR." },
    gm: { g: "Senior", t: "General Maths", why: "General Mathematics in Years 11–12 is built on percentages, rates and data. It’s the backup if Methods isn’t right for her goal." },
    bio1: { g: "Senior", t: "Biology · Unit 1", why: "Year 11 Biology Unit 1 is ‘Cells and multicellular organisms’ — the foundation of every health degree." },
    bio2: { g: "Senior", t: "Biology · Unit 2", why: "Year 11 Biology Unit 2 is ‘Maintaining the internal environment’: homeostasis, nerves, hormones and infectious disease." },
    bio4: { g: "Senior", t: "Biology · Unit 4", why: "Year 12 Biology Unit 4 is ‘Heredity and continuity of life’: DNA, genes and inheritance. Units 3 and 4 count for the ATAR." },
    chem1: { g: "Senior", t: "Chemistry · Unit 1", why: "Year 11 Chemistry Unit 1 is ‘Chemical fundamentals — structure, properties and reactions’." },
    chem2: { g: "Senior", t: "Chemistry · Unit 2", why: "Year 11 Chemistry Unit 2 is ‘Molecular interactions and reactions’, including acids and rates of reaction." },
    chem3: { g: "Senior", t: "Chemistry · Unit 3", why: "Year 12 Chemistry Unit 3 is ‘Equilibrium, acids and redox reactions’. Units 3 and 4 count for the ATAR." },
    sia: { g: "Senior", t: "Science assessments", why: "Every senior science has a data test and a student experiment in Units 3–4. Variables, reliability and reading data are marked in both." },
    eng: { g: "Senior", t: "English", why: "Every QLD student needs English: a C in an English subject is required for an ATAR, and it’s a prerequisite for health degrees." },
    ext: { g: "Exam", t: "QCE external exam", why: "In Year 12 each subject has an external exam on Units 3 and 4. It’s worth 50% in maths and science subjects and 25% in most others." },
    nap_num: { g: "NAPLAN", t: "NAPLAN Y9 · Numeracy", why: "Harshi sits NAPLAN in Year 9 (March 2027). Numeracy covers percentages, rates, algebra and data." },
    nap_read: { g: "NAPLAN", t: "NAPLAN Y9 · Reading", why: "Harshi sits NAPLAN in Year 9 (March 2027). Reading tests inference, vocabulary and the writer’s purpose." },
    pre_chem: { g: "Prereq", t: "Health prerequisite", why: "Chemistry is a prerequisite for medicine at JCU and many other health degrees. Strong Year 9–10 science makes it easier." },
    pre_meth: { g: "Prereq", t: "Health prerequisite", why: "Maths Methods is a prerequisite for medicine at JCU and for several other health degrees." },
  };
  const SKILL_TAGS = {
    pct: ["nap_num", "ucat_qr", "gm"], rate: ["ucat_qr", "nap_num", "gm"], index: ["mm1", "nap_num", "chem1"], alg: ["mm1", "pre_meth", "nap_num"],
    eq: ["mm1", "nap_num"], grad: ["mm1", "nap_num"], trig: ["mm1"], quad: ["mm1", "pre_meth"], exp: ["mm2", "ext"], stats: ["mm1", "mm3", "ucat_dm", "nap_num"],
    sci_cell: ["bio1"], sci_nerve: ["bio2"], sci_gene: ["bio4", "ext"], sci_atom: ["chem1", "pre_chem"], sci_react: ["chem2", "chem3", "pre_chem"], sci_method: ["sia", "ext"],
    en_infer: ["nap_read", "ucat_vr", "eng"], en_vocab: ["nap_read", "ucat_vr", "eng"], en_arg: ["ucat_dm", "ucat_vr", "eng"],
    ucat_vr: ["ucat_vr", "nap_read"], ucat_dm: ["ucat_dm", "mm1"], ucat_qr: ["ucat_qr", "gm", "nap_num"], ucat_sjt: ["ucat_sjt"],
  };
  // Real UCAT ANZ timing (ucat.edu.au): seconds per question.
  const PACE = { ucat_vr: 30, ucat_dm: 63, ucat_qr: 43, ucat_sjt: 23 };
  const TARGETS = [
    { id: "ucat", t: "UCAT ANZ", parts: [["ucat_vr", "Verbal Reasoning"], ["ucat_dm", "Decision Making"], ["ucat_qr", "Quantitative Reasoning"], ["ucat_sjt", "Situational Judgement"]] },
    { id: "senior", t: "Senior subjects", parts: [["mm1,mm2,mm3,pre_meth", "Maths Methods"], ["gm", "General Maths"], ["chem1,chem2,chem3,pre_chem", "Chemistry"], ["bio1,bio2,bio4", "Biology"], ["eng", "English"], ["sia", "Science assessments"]] },
    { id: "naplan", t: "NAPLAN Year 9", parts: [["nap_num", "Numeracy"], ["nap_read", "Reading"]] },
  ];

  /* ---------------- course catalogue ---------------- */
  const COURSES = [
    { id: "maths", t: "Maths for health", col: "#2337ff", icon: "calc", blurb: "Year 9 maths to a Maths Methods preview, with examples from health jobs.",
      units: [{ id: "m_num", t: "Number and dosage", l: ["pct", "rate", "index"] }, { id: "m_alg", t: "Algebra", l: ["alg", "eq", "quad"] }, { id: "m_geo", t: "Graphs and geometry", l: ["grad", "trig"] }, { id: "m_chg", t: "Change and chance", l: ["exp", "stats"] }] },
    { id: "science", t: "Science", col: "#0fa38a", icon: "flask", blurb: "The Biology and Chemistry that health degrees build on, plus how to run a good experiment.",
      units: [{ id: "s_bio", t: "Biology", l: ["sci_cell", "sci_nerve", "sci_gene"] }, { id: "s_chem", t: "Chemistry", l: ["sci_atom", "sci_react"] }, { id: "s_ws", t: "Working scientifically", l: ["sci_method"] }] },
    { id: "english", t: "English & Reasoning", col: "#ff7a29", icon: "word", blurb: "Read closely, know your words and pull arguments apart — for English, NAPLAN and the UCAT.",
      units: [{ id: "e_read", t: "Reading closely", l: ["en_infer", "en_vocab"] }, { id: "e_arg", t: "Arguments and evidence", l: ["en_arg"] }] },
    { id: "ucat", t: "UCAT skills", col: "#7b5cff", icon: "puzzle", blurb: "Junior versions of the four UCAT ANZ sections, with a timed mode at the real pace.",
      units: [{ id: "u_vr", t: "Verbal Reasoning", l: ["ucat_vr"] }, { id: "u_dm", t: "Decision Making", l: ["ucat_dm"] }, { id: "u_qr", t: "Quantitative Reasoning", l: ["ucat_qr"] }, { id: "u_sjt", t: "Situational Judgement", l: ["ucat_sjt"] }] },
    { id: "know", t: "ATAR know-how", col: "#e3a400", icon: "star", kind: "rounds", blurb: "How the ATAR works and how to study so it sticks.", units: [{ id: "k_1", t: "Know the system", l: ["r4", "r5"] }] },
    { id: "brain", t: "Brain training", col: "#ff5d8f", icon: "grid", kind: "games", blurb: "Five quick games for memory, speed, focus, logic and medical words.", units: [{ id: "b_1", t: "Daily games", l: ["memory", "speed", "focus", "logic", "words"] }] },
  ];
  const MIN = { ucat_vr: 10, ucat_dm: 12, ucat_qr: 12, ucat_sjt: 8, en_infer: 8, en_vocab: 6, en_arg: 8 };

  /* ---------------- lessons for the new skills ---------------- */
  const SKILLS = {
    sci_gene: { t: "DNA, genes and inheritance", why: "Genetics is Year 12 Biology Unit 4 and the basis of genetic medicine and counselling.",
      L: ["DNA is the molecule that carries genetic instructions. In animal cells it is mostly in the nucleus, packed into chromosomes. Most human body cells have 46 chromosomes in 23 pairs.", "A gene is a section of DNA with the instructions for one characteristic, usually by coding for a protein. Different versions of a gene are called alleles.", "You get one allele of each gene from each parent. A dominant allele (B) shows even if there is only one copy. A recessive allele (b) only shows with two copies (bb). Your alleles are your genotype; what you look like is your phenotype.", "A Punnett square predicts offspring: Bb × Bb gives BB, Bb, Bb, bb — so a 1 in 4 chance of bb."],
      ex: { q: "In a simple model, B (brown eyes) is dominant over b (blue eyes). Two Bb parents have a child. What is the chance the child has blue eyes?", a: "1 in 4 (25%)", steps: ["Draw a Punnett square: the parents each give B or b.", "The four boxes are BB, Bb, bB and bb.", "Only bb shows the recessive blue eyes: 1 box out of 4 = 25%."] } },
    sci_method: { t: "Variables, fair tests and data", why: "Every senior science is marked on experiments and data tests, and medicine runs on clinical trials.",
      L: ["The independent variable is the one you change. The dependent variable is the one you measure. Controlled variables are kept the same so the test is fair.", "A hypothesis is a testable prediction, like ‘If the water is warmer, the sugar will dissolve faster’.", "Repeat trials make results more reliable: if repeats agree, you can trust them more. A reading far from the others is an outlier — check it and say how you dealt with it.", "Medical trials compare a treatment group with a control group that doesn’t get the treatment, so any difference can be linked to the treatment."],
      ex: { q: "A student tests whether the length of a pendulum changes how long one swing takes. Name the independent and dependent variables.", a: "Independent: length of the pendulum. Dependent: time for one swing.", steps: ["What is the student changing on purpose? The length — that’s the independent variable.", "What is being measured each time? The time for a swing — the dependent variable.", "Things like the mass of the bob and the starting angle should stay the same: controlled variables."] } },
    en_infer: { t: "Inference and main idea", why: "Reading between the lines is tested in NAPLAN Reading, English assessments and UCAT Verbal Reasoning.",
      L: ["An inference is a sensible conclusion from clues in the text — not a wild guess, and not something the text says word for word.", "Ask: what does the writer show, and what does that suggest? Point to the exact words that support your answer.", "The main idea is what the whole passage is mostly about. A detail is true but too small; a choice that goes beyond the passage is too big."],
      ex: { q: "‘Jay checked the oven for the fourth time and wiped the bench again, even though it was already spotless. The guests were due in ten minutes.’ How is Jay most likely feeling?", a: "Nervous about the guests arriving", steps: ["Clues: checking the oven four times, re-wiping a spotless bench.", "Repeated checking usually shows worry.", "‘Guests due in ten minutes’ tells you what he’s worried about."] } },
    en_vocab: { t: "Vocabulary in context", why: "Precise words matter in English, NAPLAN and health — ‘chronic’ and ‘acute’ mean very different things to a doctor.",
      L: ["Use the sentence around a word to work out its meaning: look for examples, opposites or explanations nearby.", "Test your answer: swap it into the sentence. If the sentence still makes sense and means the same thing, you’re right.", "Word parts help: ‘in-’ often means not (inconclusive), ‘-ous’ means full of (cautious)."],
      ex: { q: "‘The rash was transient, gone within an hour.’ What does transient mean?", a: "Lasting only a short time", steps: ["Clue in the sentence: ‘gone within an hour’.", "So the rash didn’t last long.", "Swap test: ‘The rash was short-lived, gone within an hour.’ ✓"] } },
    en_arg: { t: "Arguments, evidence and flaws", why: "Weighing evidence is the core of UCAT Decision Making, persuasive writing — and evidence-based medicine.",
      L: ["An argument has a claim (what the writer wants you to accept) and reasons or evidence.", "Facts can be checked; opinions are judgements. Strong evidence is relevant, from a reliable source, and large enough to matter.", "An assumption is an unstated idea the argument needs. To weaken an argument, look for another explanation; to strengthen it, add evidence that rules other explanations out.", "Two things happening together (correlation) doesn’t prove one causes the other."],
      ex: { q: "‘Students who eat breakfast get better marks, so breakfast makes you smarter.’ What’s the flaw?", a: "It assumes cause from a link — something else (like more sleep or routine) could explain both.", steps: ["The evidence shows a link: breakfast and marks go together.", "The claim says breakfast causes better marks.", "Other explanations: students with steady routines might eat breakfast and study more. Correlation isn’t causation."] } },
    ucat_vr: { t: "True, False or Can’t tell", why: "This is the main question type in UCAT Verbal Reasoning, which most QLD medicine schools use.",
      L: ["Use only the passage, never what you already know. A statement is True if the passage says it or it must follow; False if the passage contradicts it; Can’t tell if the passage doesn’t give enough to decide.", "Watch small words: all, some, most, only, always, may. ‘Most’ doesn’t mean ‘all’, and ‘a link’ doesn’t mean ‘a cause’.", "Find the key word from the statement in the passage first, then read just that sentence and the ones around it. The real test gives about 30 seconds a question."],
      ex: { q: "Passage: ‘The clinic opens at 8 am on weekdays.’ Statement: ‘The clinic is closed on Saturdays.’", a: "Can’t tell", steps: ["The passage only tells us about weekdays.", "It says nothing about Saturdays — open or closed.", "So there isn’t enough information: Can’t tell."] } },
    ucat_dm: { t: "Logic, Venn diagrams and probability", why: "UCAT Decision Making tests exactly these: does a conclusion follow, how many are in each group, and how likely is it?",
      L: ["Conclusion questions: a conclusion follows only if it must be true from the facts given. ‘All nurses wear blue’ does not mean everyone in blue is a nurse.", "Venn diagrams: fill the overlap first. Only A = A − both. Neither = total − (A + B − both).", "Probability = favourable outcomes ÷ total outcomes. For two events in a row, multiply. Without replacement, the second draw has one fewer item.", "Ordering puzzles: write the people in a line and place each clue."],
      ex: { q: "30 students: 18 do Biology, 12 do Chemistry, 5 do both. How many do neither?", a: "5", steps: ["Students doing at least one = 18 + 12 − 5 = 25 (the 5 were counted twice).", "Neither = 30 − 25 = 5."] } },
    ucat_qr: { t: "Tables, percentages and rates", why: "UCAT Quantitative Reasoning is everyday maths under time pressure, with a basic on-screen calculator.",
      L: ["Read the table headings and units before the numbers. Find exactly the row and column you need.", "Percentage change = (new − old) ÷ old × 100. Average = total ÷ how many.", "Use the calculator for big numbers, but estimate first so you can spot a typo. The real test gives about 43 seconds a question — skip and come back if one is slow."],
      ex: { q: "A clinic saw 40 patients on Monday and 50 on Tuesday. What is the percentage increase?", a: "25%", steps: ["Change = 50 − 40 = 10.", "Divide by the old value: 10 ÷ 40 = 0.25.", "× 100 = 25%."] } },
    ucat_sjt: { t: "Situational judgement", why: "The UCAT checks the qualities a good health worker needs: honesty, safety, respect and teamwork.",
      L: ["Rate each response by how well it handles the situation, not by what’s easiest. Patient safety comes first, then honesty, then respect, confidentiality and teamwork.", "Very appropriate: handles it well and directly. Appropriate, but not ideal: helpful, but there’s a better way. Inappropriate, but not awful: not good, but no serious harm. Very inappropriate: could cause harm or is dishonest.", "Importance questions: how much should this point matter when deciding? Safety and honesty are very important; embarrassment or whether you’d be caught are not."],
      ex: { q: "A student on work experience sees a friend’s medical file on a desk. Response: she reads it to check her friend is OK. How appropriate?", a: "Very inappropriate", steps: ["Medical records are confidential — only people caring for the patient may read them.", "Good intentions don’t change that it breaks the friend’s privacy.", "So: very inappropriate."] } },
  };

  /* ---------------- banks ---------------- */
  const SCI_EXTRA = {
    sci_gene: [
      ["How many chromosomes are in most human body cells?", ["46", "23", "92", "48"], "Most body cells have 23 pairs = 46. Egg and sperm cells have 23.", 1],
      ["What is a gene?", ["A section of DNA with the instructions for a characteristic", "A type of cell found in the blood", "The whole set of chromosomes in a cell", "A protein that digests food"], "Genes are sections of DNA, usually coding for a protein.", 1],
      ["Different versions of the same gene are called…", ["Alleles", "Chromosomes", "Nuclei", "Enzymes"], "For example, the gene for a trait may have a B allele and a b allele.", 1],
      ["Where is most of the DNA in an animal cell?", ["In the nucleus", "In the cell membrane", "In the vacuole", "In the cell wall"], "DNA is packed into chromosomes inside the nucleus.", 1],
      ["In a simple model, B (brown eyes) is dominant over b (blue). What eye colour does a Bb person have?", ["Brown", "Blue", "Half brown, half blue", "It can’t be predicted at all"], "A dominant allele shows even with one copy.", 2],
      ["What we can see or measure about an organism, like eye colour, is its…", ["Phenotype", "Genotype", "Allele", "Chromosome"], "Genotype = the alleles; phenotype = the characteristics you see.", 2],
      ["A person with two identical alleles (BB or bb) is…", ["Homozygous", "Heterozygous", "Always recessive", "A carrier"], "Homo = same. Heterozygous means two different alleles (Bb).", 2],
      ["Two Bb parents have a child. What is the chance the child is bb?", ["1 in 4", "1 in 2", "3 in 4", "No chance"], "Punnett square: BB, Bb, Bb, bb — one of four.", 3],
      ["Bb × bb. What fraction of the offspring are expected to show the recessive trait?", ["1/2", "1/4", "3/4", "All of them"], "Square: Bb, Bb, bb, bb — two of four are bb.", 3],
    ],
    sci_method: [
      ["Testing whether temperature changes how fast sugar dissolves: what is the independent variable?", ["The temperature of the water", "The time for the sugar to dissolve", "The type of cup", "The amount of stirring"], "The independent variable is the one you change on purpose.", 1],
      ["Same experiment: what is the dependent variable?", ["The time for the sugar to dissolve", "The temperature of the water", "The amount of sugar", "The size of the beaker"], "The dependent variable is what you measure.", 1],
      ["Which should be kept the same to make it a fair test?", ["The amount of sugar and water", "The temperature of the water", "Nothing — change everything", "Only the colour of the cup"], "Controlled variables stay the same so only the independent variable changes.", 1],
      ["A hypothesis is…", ["A testable prediction", "The final result", "A list of equipment", "A graph of the data"], "e.g. ‘If the water is warmer, the sugar will dissolve faster.’", 1],
      ["Why repeat an experiment several times?", ["To check the results are consistent and more reliable", "To make the experiment take longer", "To change the independent variable", "So you can skip the measurements"], "If repeats agree, you can trust the results more.", 2],
      ["Readings: 12.1, 12.2, 12.1, 15.0, 12.2 cm. The 15.0 reading is best described as…", ["An outlier", "The mean", "A controlled variable", "The hypothesis"], "It is far from the others — check it and explain how you treated it.", 2],
      ["What is the mean of 4, 6, 8 and 10?", ["7", "6", "8", "28"], "Total 28 ÷ 4 readings = 7.", 2],
      ["A graph shows heart rate going up as exercise time goes up. This is a…", ["Positive relationship", "Negative relationship", "No relationship", "Controlled variable"], "Both increase together: a positive trend.", 2],
      ["Why do medicine trials include a control group?", ["To compare with people who don’t get the treatment", "To give everyone a bigger dose", "To make the trial cheaper", "So the results come out faster"], "Without a comparison you can’t tell whether the treatment made the difference.", 3],
    ],
  };
  const SCI_EX = {
    sci_cell: { q: "A cell is releasing lots of energy. Which organelle is doing most of the work?", a: "Mitochondria", steps: ["Energy is released from glucose by aerobic respiration.", "Aerobic respiration happens mainly in the mitochondria.", "Very active cells, like muscle cells, have lots of mitochondria."] },
    sci_nerve: { q: "You touch a hot pan and pull away before you feel the pain. Why?", a: "It’s a reflex that goes through the spinal cord", steps: ["Receptors in your skin detect the heat.", "A sensory neuron carries the signal to the spinal cord, which sends it straight to a motor neuron.", "The muscle moves before the message reaches the part of the brain that feels pain."] },
    sci_atom: { q: "Oxygen has atomic number 8 and mass number 16. How many protons, neutrons and electrons does a neutral atom have?", a: "8 protons, 8 neutrons, 8 electrons", steps: ["Atomic number = protons = 8.", "Neutrons = mass number − atomic number = 16 − 8 = 8.", "Neutral atom: electrons = protons = 8."] },
    sci_react: { q: "Vinegar (an acid) is added to baking soda (a carbonate) and it fizzes. What gas is made?", a: "Carbon dioxide", steps: ["Acid + carbonate → salt + water + carbon dioxide.", "The fizzing is bubbles of carbon dioxide gas.", "This is a chemical change: a new substance (a gas) forms."] },
  };

  const INFER = [
    { p: "When Mei started volunteering at the aged-care home, she planned to stay for one term to finish her community-service hours. Two years later she still visits every Saturday, now bringing her violin. The residents have started requesting songs a week in advance.",
      Q: [["What can you infer about Mei?", ["She enjoys volunteering more than she expected to", "She is paid to visit the home", "She has stopped playing the violin", "She finds the residents difficult"], "She planned one term but has stayed two years, and now brings her violin.", 1],
        ["What does ‘requesting songs a week in advance’ suggest about the residents?", ["They look forward to her visits", "They find her music too loud", "They cannot remember any songs", "The home has strict rules about music"], "Planning requests ahead shows they are excited about the next visit.", 2]] },
    { p: "The new canteen menu replaced fried chips with baked wedges. In the first month, wedge sales were half of what chip sales had been, but sales of fruit cups doubled. The principal called the change ‘a success for student health’, while the canteen manager pointed out that total canteen income had fallen.",
      Q: [["Why might the principal and the canteen manager see the change differently?", ["They are judging it by different goals", "One of them has the sales figures wrong", "They both think it failed", "The principal doesn’t know about the wedges"], "The principal focuses on health; the manager focuses on income.", 2],
        ["Which statement is best supported by the passage?", ["Some students who used to buy chips may now buy fruit cups", "Students like wedges more than they liked chips", "The canteen will bring chips back next term", "Fruit cups cost more than wedges"], "Wedges sold less and fruit cups doubled — a likely switch. The others go beyond the passage.", 3]] },
    { p: "Dr Okafor’s email to the ward team was short: ‘Thank you for staying late on Friday. Because of you, every patient was seen before midnight. Pizza is on me next week.’",
      Q: [["What is the tone of the email?", ["Grateful", "Annoyed", "Worried", "Cold and formal"], "‘Thank you’, ‘because of you’ and the pizza offer show appreciation.", 1],
        ["Why does Dr Okafor mention midnight?", ["To show what the team’s extra effort achieved", "To complain that the shift ran late", "To set a new rule for Fridays", "To explain why the email is short"], "It names the result of the team staying late.", 2]] },
    { p: "Cramming the night before a test can work for the next morning, but most of what you learn fades within days. Spreading the same study time across several short sessions — and testing yourself in each one — builds memories that last for weeks or months. That is why many top students start revising early, even if each session is short.",
      Q: [["What is the main idea of the passage?", ["Spacing out study and testing yourself helps you remember for longer", "Cramming is the best way to pass a test", "Top students study for longer each night", "Tests should be held in the morning"], "Every sentence builds towards spacing and self-testing.", 1],
        ["According to the passage, why do many top students start revising early?", ["So they can spread study across several short sessions", "Because they have more free time", "Because cramming doesn’t work at all", "So they can study for longer each day"], "Starting early lets them space out short sessions. The passage says cramming works briefly, so ‘doesn’t work at all’ is too strong.", 3]] },
  ];
  const VOCAB = [
    ["The nurse spoke in a <b>reassuring</b> voice to the nervous child.", ["Comforting", "Loud", "Confusing", "Impatient"], 1],
    ["The results were <b>consistent</b> across all three trials.", ["The same each time", "Very different", "Wrong", "Missing"], 1],
    ["Please <b>verify</b> the patient’s name before giving any medicine.", ["Check that it is correct", "Change it", "Forget it", "Say it loudly"], 1],
    ["The coach <b>emphasised</b> the importance of warming up.", ["Gave it special importance", "Ignored it", "Joked about it", "Questioned it"], 1],
    ["The doctor’s explanation was <b>concise</b>, so the family understood it quickly.", ["Brief and clear", "Long and detailed", "Rude", "Hard to follow"], 2],
    ["Some side effects are <b>temporary</b> and fade within a day.", ["Lasting only a short time", "Very serious", "Permanent", "Painful"], 2],
    ["The evidence for the new treatment is still <b>inconclusive</b>.", ["Not able to give a clear answer yet", "Proven beyond doubt", "Completely false", "Very old"], 2],
    ["She was <b>meticulous</b> about labelling every sample.", ["Very careful and precise", "Careless", "Slow and lazy", "Unsure"], 2],
    ["The two studies reached <b>contradictory</b> findings.", ["Findings that disagree", "Identical findings", "Surprising but matching findings", "Findings that were never published"], 3],
    ["The policy had an <b>unintended</b> consequence: longer waiting times.", ["Not planned", "Deliberate", "Welcome", "Temporary"], 3],
    ["His symptoms were <b>intermittent</b>, coming and going over several weeks.", ["Stopping and starting", "Constant", "Getting steadily worse", "Imagined"], 3],
    ["The scientist was <b>sceptical</b> of the dramatic claim until she saw the data.", ["Doubtful", "Excited", "Certain", "Angry"], 3],
  ];
  const ARG = [
    ["Which of these is a fact rather than an opinion?", ["The school day starts at 8:30 am.", "School starts far too early.", "Maths is the most interesting subject.", "Blue uniforms look best."], "A fact can be checked. The others are judgements.", 1],
    ["‘Sport should be compulsory because it improves fitness.’ What is the main claim?", ["Sport should be compulsory", "Sport improves fitness", "Fitness is important", "Some students dislike sport"], "The claim is what the writer wants you to accept; ‘because…’ gives the reason.", 1],
    ["Which is an opinion?", ["Biology is more fun than Chemistry.", "Water boils at 100 °C at sea level.", "The heart has four chambers.", "Brisbane is in Queensland."], "‘More fun’ is a personal judgement.", 1],
    ["‘Our town should build a skate park. 300 teenagers signed a petition asking for one.’ Which statement most strengthens the argument?", ["Skate parks in nearby towns are used by hundreds of teenagers every week", "Skateboarding was invented in the 1950s", "Some adults find skateboards noisy", "The petition was printed on blue paper"], "It shows a skate park would actually be used. ‘Noisy’ weakens it; the others are irrelevant.", 2],
    ["‘Ella got an A on her test, so she must have studied all weekend.’ What does this assume?", ["That getting an A requires studying all weekend", "That Ella likes the subject", "That the test was easy", "That Ella studies every weekend"], "The conclusion only works if an A can’t happen any other way.", 2],
    ["‘Phones should be banned in class because students who use them most get lower marks.’ Which most weakens this?", ["The heaviest phone users also slept the least, which could explain the lower marks", "Most students own a phone", "Phones can be used as calculators", "Some teachers use phones too"], "Another explanation (less sleep) weakens the idea that phones cause the lower marks.", 2],
    ["Which is the strongest evidence that a new medicine works?", ["A large trial comparing it with a dummy pill, where neither patients nor doctors knew who got which", "A celebrity says it helped her", "The company’s website says it works", "One patient felt better after taking it"], "A large, blinded, controlled trial rules out chance and expectation.", 2],
    ["‘Cities with more hospitals have more deaths each year, so hospitals must be dangerous.’ What is the main flaw?", ["Bigger cities have more people, so they have both more hospitals and more deaths", "Hospitals are expensive to build", "Some deaths happen at home", "The writer doesn’t name a city"], "A third factor (population) explains the link. Correlation isn’t causation.", 3],
    ["‘Every Year 9 student at the camp did the night hike. Lena didn’t do the night hike.’ What must be true?", ["Lena was not a Year 9 student at the camp", "Lena was sick", "Lena is in Year 10", "Nobody else missed the hike"], "If she had been a Year 9 student at the camp, she would have done the hike.", 3],
    ["An advert says ‘9 out of 10 athletes prefer our sports drink.’ Which question best tests this claim?", ["How many athletes were asked, and how were they chosen?", "What colour is the drink?", "Is the drink cold?", "Which sport is the most popular?"], "Ten hand-picked athletes would tell you very little.", 3],
  ];
  const VR = [
    { p: "Teenagers’ body clocks shift later during puberty, so many do not feel sleepy until around 11 pm. Health guidelines recommend that 14- to 17-year-olds sleep for eight to ten hours a night. In a study of 500 students at one school, those who slept fewer than seven hours on school nights reported lower average marks than those who slept eight hours or more. The researchers noted that the study showed a link but could not prove that short sleep caused the lower marks.",
      S: [["The study proved that sleeping less than seven hours lowers marks.", 1, "The researchers said it showed a link but could not prove cause.", 1], ["According to the passage, a 15-year-old is advised to sleep at least eight hours.", 0, "Guidelines say 8–10 hours for 14–17-year-olds.", 1], ["Most students at the school slept fewer than seven hours.", 2, "The passage gives no numbers for each group.", 2], ["Students who slept eight hours or more reported higher average marks than those who slept fewer than seven.", 0, "This is the same finding, said the other way round.", 3]] },
    { p: "Antibiotics treat infections caused by bacteria. They do not work against viruses, which cause colds and the flu. When antibiotics are used more often than needed, bacteria that happen to survive can multiply, and over time some strains become resistant. Australian guidelines ask doctors to prescribe antibiotics only when they are likely to help, and ask patients to take them exactly as prescribed.",
      S: [["Antibiotics are an effective treatment for the common cold.", 1, "Colds are caused by viruses, and antibiotics don’t work against viruses.", 1], ["Overusing antibiotics can lead to resistant bacteria.", 0, "Stated directly in the third sentence.", 1], ["Australia has the highest rate of antibiotic resistance in the world.", 2, "The passage doesn’t compare countries.", 2], ["Doctors in Australia are advised never to prescribe antibiotics.", 1, "They are advised to prescribe them when likely to help — not never.", 2]] },
    { p: "The ward’s night shift runs from 9 pm to 7 am. Each night at least two registered nurses must be on duty, and at least one of them must have completed advanced life support training. Priya, Tom and Sam are all registered nurses. Priya and Tom have completed the training; Sam has not. On Tuesday night, only Sam and Tom are rostered on.",
      S: [["Tuesday’s roster meets the ward’s rules.", 0, "Two registered nurses (Sam and Tom), and Tom has the training.", 2], ["A night shift on this ward lasts ten hours.", 0, "9 pm to 7 am is 10 hours.", 1], ["Sam will complete advanced life support training next month.", 2, "Nothing is said about Sam’s future training.", 1], ["If Tom calls in sick and Priya replaces him, the roster still meets the rules.", 0, "Sam and Priya are two registered nurses, and Priya has the training.", 3]] },
    { p: "Honeybees are not native to Australia; they were brought here by European settlers in the 1800s. Australia has around 2,000 native bee species. Some, such as the blue-banded bee, can ‘buzz pollinate’ tomato flowers by vibrating them — something honeybees cannot do. Tomato growers in greenhouses often pollinate their flowers with hand-held vibrating tools.",
      S: [["The blue-banded bee is native to Australia.", 0, "It is given as an example of Australia’s native bees.", 1], ["Honeybees cannot pollinate tomato flowers by vibrating them.", 0, "The passage says buzz pollination is something honeybees cannot do.", 2], ["Most Australian tomatoes are grown in greenhouses.", 2, "The passage mentions greenhouse growers but not what share of tomatoes they grow.", 2], ["Honeybees were in Australia before European settlers arrived.", 1, "They were brought by European settlers.", 3]] },
  ];
  const TFC = ["True", "False", "Can’t tell"];
  const SYL = [
    ["All nurses at the clinic wear blue scrubs. Ana is a nurse at the clinic.", "Ana wears blue scrubs.", true, 1],
    ["All nurses at the clinic wear blue scrubs. Ben wears blue scrubs.", "Ben is a nurse at the clinic.", false, 1],
    ["If it rains, the match is cancelled. It rained on Saturday.", "Saturday’s match was cancelled.", true, 1],
    ["If it rains, the match is cancelled. Sunday’s match was cancelled.", "It rained on Sunday.", false, 2],
    ["Some students in the choir play piano. All students in the choir are in Year 9.", "Some Year 9 students play piano.", true, 2],
    ["No reptiles have fur. Some pets are reptiles.", "Some pets do not have fur.", true, 2],
    ["No reptiles have fur. Some pets are reptiles.", "No pets have fur.", false, 2],
    ["All doctors at the hospital have done first-aid training. Some people who have done first-aid training are teachers.", "Some doctors at the hospital are teachers.", false, 3],
    ["Everyone who passed the test studied. Mia did not study.", "Mia did not pass the test.", true, 3],
    ["Everyone who passed the test studied. Jai studied.", "Jai passed the test.", false, 3],
    ["More than half the students at camp went kayaking. More than half the students at camp went hiking.", "At least one student went both kayaking and hiking.", true, 3],
  ];
  const AP = ["Very appropriate", "Appropriate, but not ideal", "Inappropriate, but not awful", "Very inappropriate"];
  const IM = ["Very important", "Important", "Of minor importance", "Not important at all"];
  const SC = {
    lab: "In a group science prac, Lily notices her lab partner Tom has recorded a measurement wrongly. If it isn’t fixed, the group’s results will be inaccurate.",
    clinic: "Asha, a Year 10 student on work experience at a medical clinic, recognises a classmate’s mother in the waiting room.",
    late: "Raj, a medical student, will be 15 minutes late for a ward round because his bus has broken down.",
    photo: "Zoe, a medical student, sees another student photograph a patient’s X-ray with the patient’s name visible, saying he’ll post it online.",
    bp: "During a busy shift, a nurse asks Ben, a medical student, to take a patient’s blood pressure. Ben has learned how in class but has never done it on a real patient.",
    ref: "Mia realises that part of the assignment she handed in yesterday was copied from a website and she forgot to reference it.",
  };
  const SJT = [
    ["lab", "AP", "Lily quietly points out the mistake to Tom and suggests they measure it again together.", 0, "Fixes the results straight away and respects Tom as a teammate.", 1],
    ["lab", "AP", "Lily changes the number in the table herself without telling Tom.", 2, "The results end up right, but doing it behind Tom’s back hurts trust and he won’t learn from it.", 2],
    ["lab", "AP", "Lily waits until the end of the lesson, then tells the teacher the group’s results might be wrong.", 1, "Honest, but fixing it with Tom straight away would be better.", 3],
    ["clinic", "AP", "Asha tells her friends at school who she saw at the clinic.", 3, "Who visits a clinic is private health information. Sharing it breaks confidentiality.", 1],
    ["clinic", "AP", "Asha says hello politely if the mother greets her, and doesn’t mention the visit to anyone.", 0, "Friendly and keeps the visit confidential.", 1],
    ["late", "AP", "Raj messages the team straight away to say he will be 15 minutes late and why.", 0, "Clear, early communication lets the team plan.", 1],
    ["late", "AP", "Raj doesn’t contact anyone, but apologises and explains when he arrives.", 1, "He is honest and still attends, but the team was left waiting without knowing.", 2],
    ["photo", "AP", "Zoe asks him to delete the photo and explains that posting it would breach the patient’s confidentiality.", 0, "Acts quickly to protect the patient and explains why.", 2],
    ["photo", "AP", "Zoe likes the post when it appears online.", 3, "It encourages a serious breach of patient privacy.", 1],
    ["bp", "AP", "Ben tells the nurse he hasn’t done it on a real patient yet and asks if someone can supervise him.", 0, "Honest about his limits and still gets the job done safely.", 1],
    ["bp", "AP", "Ben does it without saying anything, guessing the steps he can’t remember.", 3, "Guessing risks a wrong reading and the patient’s safety.", 1],
    ["ref", "IM", "Being honest about her work.", 0, "Honesty is central to academic and medical integrity.", 1],
    ["ref", "IM", "Whether the teacher is likely to notice.", 3, "Doing the right thing shouldn’t depend on being caught.", 2],
    ["late", "IM", "That the team may be waiting for him before they start.", 0, "His lateness affects other people’s time and the patients.", 2],
    ["bp", "IM", "The patient’s safety.", 0, "Patient safety always comes first.", 1],
  ];

  /* ---------------- generators ---------------- */
  const atLevel = (list, l, dOf) => { const fit = list.filter((x) => dOf(x) === l); return fit.length ? fit : list.filter((x) => Math.abs(dOf(x) - l) <= 1); };
  const fromBank = ([q, o, why, d]) => ({ ...mcFrom(o[0], o.slice(1)), q, hint: "Read every option before you choose.", steps: [why], d });
  function gInfer(l) { const items = INFER.flatMap((p) => p.Q.map((x) => ({ p: p.p, x }))); const it = P(atLevel(items, l, (y) => y.x[3])); return { ...fromBank(it.x), passage: it.p, hint: "Find the words in the passage that support your choice." }; }
  function gVocab(l) { const [s, o, d] = P(atLevel(VOCAB, l, (x) => x[2])); return { ...mcFrom(o[0], o.slice(1)), q: `What does the word in bold mean here?<span class="qsent">${s}</span>`, hint: "Swap each option into the sentence. Which keeps the meaning?", steps: [`Swap test: put “${o[0].toLowerCase()}” in place of the bold word. The sentence still makes sense and keeps its meaning.`], d }; }
  function gArg(l) { return { ...fromBank(P(atLevel(ARG, l, (x) => x[3]))), hint: "Name the claim first, then ask what it needs to be true." }; }
  function gSci(id, l) { return { ...fromBank(P(atLevel(SCI_EXTRA[id], l, (x) => x[3]))), hint: "Think back to the lesson card." }; }
  function gVR(l) {
    const items = VR.flatMap((p) => p.S.map((s) => ({ p: p.p, s }))), it = P(atLevel(items, l, (y) => y.s[3]));
    return { type: "mc", q: `<span class="qlabel">Statement</span>${it.s[0]}`, passage: it.p, opts: TFC.slice(), a: it.s[1], hint: "Use only the passage. Find the sentence that talks about this.", steps: [it.s[2]], d: it.s[3], keep: true };
  }
  function gSJT(l) {
    const it = P(atLevel(SJT, l, (x) => x[5])), [sc, kind, resp, ans, why, d] = it;
    return { type: "mc", q: kind === "AP" ? `<span class="qlabel">How appropriate is this response?</span>${resp}` : `<span class="qlabel">How important is this when deciding what to do?</span>${resp}`,
      passage: SC[sc], opts: (kind === "AP" ? AP : IM).slice(), a: ans, hint: "Patient safety first, then honesty, then respect and teamwork.", steps: [why], d, keep: true };
  }
  const NAMES = ["Ari", "Bea", "Cal", "Dev", "Eli", "Fay", "Gus", "Hana", "Isla", "Jai", "Kim", "Leo"];
  function gDM(l) {
    const k = P(l === 1 ? ["syl", "venn", "prob"] : l === 2 ? ["syl", "venn", "prob", "order"] : ["syl", "venn3", "prob", "order"]);
    if (k === "syl") { const [pr, c, yes] = P(atLevel(SYL, l, (x) => x[3])); return { type: "mc", passage: pr, q: `<span class="qlabel">Does this conclusion follow?</span>${c}`, opts: ["Yes", "No"], a: yes ? 0 : 1, hint: "It only follows if it MUST be true from the facts given.", steps: [yes ? "Yes — given the facts, it has to be true." : "No — it could be true, but the facts don’t force it."], d: l, keep: true }; }
    if (k === "venn" || k === "venn3") {
      const N = R(24, 40), both = R(2, 8), a = R(both + 3, Math.floor(N / 2) + 2), b = R(both + 2, N - a + both - 2), neither = N - (a + b - both);
      const ask = k === "venn" ? P(["neither", "onlyA"]) : "both";
      if (ask === "both") { const right = both, onlyA = a - both, onlyB = b - both; return { ...mcFrom(String(right), [a + b - N + neither + 1, right + 2, Math.abs(right - 1) || 3, N - a].map(String)), q: `${N} students were surveyed. ${onlyA} study only Biology, ${onlyB} study only Chemistry and ${neither} study neither. How many study both?`, hint: "Everyone is in exactly one region of the Venn diagram.", steps: [`Only Biology + only Chemistry + neither = ${onlyA} + ${onlyB} + ${neither} = ${onlyA + onlyB + neither}.`, `Both = ${N} − ${onlyA + onlyB + neither} = ${right}.`], d: 3 }; }
      if (ask === "neither") return { ...mcFrom(String(neither), [neither + both, N - a, neither + 2, neither - 1 > 0 ? neither - 1 : neither + 3, N - a - b].filter((x) => x > 0).map(String)), q: `In a class of ${N}, ${a} students study Biology, ${b} study Chemistry and ${both} study both. How many study neither?`, hint: "Don’t count the ‘both’ students twice.", steps: [`At least one subject = ${a} + ${b} − ${both} = ${a + b - both}.`, `Neither = ${N} − ${a + b - both} = ${neither}.`], d: l };
      return { ...mcFrom(String(a - both), [a, a + both, b - both, a - both + 1].map(String)), q: `In a class of ${N}, ${a} students study Biology, ${b} study Chemistry and ${both} study both. How many study only Biology?`, hint: "Take the overlap out of the Biology circle.", steps: [`Only Biology = ${a} − ${both} = ${a - both}.`], d: l };
    }
    if (k === "prob") {
      const r = R(2, 6), bl = R(2, 6), g = R(1, 4), T = r + bl + g;
      if (l === 1) { const right = frac(r, T); return { ...mcFrom(right, [frac(r, T - r), frac(T - r, T), frac(r + 1, T), frac(g, T), frac(r, T + 1), frac(1, r)]), q: `A bag holds ${r} red, ${bl} blue and ${g} green counters. One is taken at random. What is the probability it is red?`, hint: "Favourable ÷ total.", steps: [`Total = ${T}. Red = ${r}.`, `P(red) = ${r}/${T} = ${right}.`], d: 1 }; }
      if (l === 2) { const right = frac(r * r, T * T); return { ...mcFrom(right, [frac(2 * r, T * 2 + 1), frac(r * (r - 1), T * (T - 1)), frac(r, T), frac(r * r, T * T + 1), frac(r, T * T), frac(r + r, T * T)]), q: `A bag holds ${r} red, ${bl} blue and ${g} green counters. One is taken, put back, then another is taken. What is the probability both are red?`, hint: "Put back means the second draw is the same as the first. Multiply.", steps: [`P(red) = ${r}/${T} each time.`, `Both = ${r}/${T} × ${r}/${T} = ${right}.`], d: 2 }; }
      const right = frac(r * (r - 1), T * (T - 1)); return { ...mcFrom(right, [frac(r * r, T * T), frac(r * (r - 1), T * T), frac(r - 1, T - 1), frac(r, T), frac(r - 1, T * (T - 1)), frac(r * r, T * (T - 1))]), q: `A bag holds ${r} red, ${bl} blue and ${g} green counters. Two are taken without putting the first back. What is the probability both are red?`, hint: "After the first red, there is one less red and one less counter.", steps: [`First red: ${r}/${T}. Second red: ${r - 1}/${T - 1}.`, `Both = ${r}/${T} × ${r - 1}/${T - 1} = ${right}.`], d: 3 };
    }
    const n = l >= 3 ? 5 : 4, ppl = shuffle(NAMES).slice(0, n), clues = [];
    for (let i = 0; i < n - 1; i++) clues.push(Math.random() < 0.5 ? `${ppl[i]} is taller than ${ppl[i + 1]}.` : `${ppl[i + 1]} is shorter than ${ppl[i]}.`);
    const pos = R(1, n - 2), word = ["", "second tallest", "third tallest", "fourth tallest"][pos];
    const opts = shuffle(ppl);
    return { type: "mc", passage: shuffle(clues).join(" "), q: `Who is the ${word}?`, opts, a: opts.indexOf(ppl[pos]), hint: "Write the names in a line from tallest to shortest and place each clue.", steps: [`Tallest to shortest: ${ppl.join(" → ")}.`, `The ${word} is ${ppl[pos]}.`], d: l, keep: true };
  }
  const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  function gQR(l) {
    const th = P(["clinic", "pharm"]);
    if (th === "clinic") {
      const A = DAYS.map(() => R(30, 90)), B = DAYS.map(() => R(25, 80));
      const i = R(0, 3), j = i + 1;
      // Avoid changes that land exactly half-way between two 1-decimal answers (e.g. 12.25%), which have no clear rounding.
      while (Math.abs(Math.abs(((A[j] - A[i]) / A[i]) * 1000) % 1 - 0.5) < 1e-6) A[j]++;
      const table = { cap: "Patients seen at two clinics in one week", head: ["", ...DAYS], rows: [["Northside", ...A], ["Riverside", ...B]] };
      const opts = [];
      if (l === 1) { const tot = A.reduce((x, y) => x + y, 0); return { ...mcFrom(String(tot), [tot + 10, tot - A[0], tot + B[0], tot - 5].map(String), { n: 5 }), q: "How many patients did Northside see in the whole week?", table, calc: true, hint: "Add the five Northside numbers.", steps: [`${A.join(" + ")} = ${tot}.`], d: 1 }; }
      if (l === 2) { const ch = ((A[j] - A[i]) / A[i]) * 100, right = fmtN(ch, 1) + "%"; return { ...mcFrom(right, [fmtN(((A[j] - A[i]) / A[j]) * 100, 1) + "%", fmtN(Math.abs(ch) + 5, 1) + "%", fmtN(-ch, 1) + "%", fmtN(A[j] - A[i], 1) + "%"], { n: 5 }), q: `What was the percentage change in Northside patients from ${DAYS[i]} to ${DAYS[j]}? (1 decimal place)`, table, calc: true, hint: "(new − old) ÷ old × 100.", steps: [`(${A[j]} − ${A[i]}) ÷ ${A[i]} × 100 = ${right}.`], d: 2 }; }
      const tA = A.reduce((x, y) => x + y, 0), tB = B.reduce((x, y) => x + y, 0), avg = (tA + tB) / 10, right = fmtN(avg, 1);
      return { ...mcFrom(right, [fmtN((tA + tB) / 5, 1), fmtN(tA / 5, 1), fmtN(avg + 2.5, 1), fmtN((tA + tB) / 2, 1)], { n: 5 }), q: "What was the average number of patients per clinic per day this week? (1 decimal place)", table, calc: true, hint: "Total for both clinics ÷ 10 clinic-days.", steps: [`Total = ${tA} + ${tB} = ${tA + tB}.`, `÷ 10 = ${right}.`], d: 3 };
    }
    const meds = [["Paracetamol 500 mg", R(4, 9) * 2 + 0.5, 20], ["Ibuprofen 200 mg", R(3, 8) * 2 + 0.95, 24], ["Antihistamine", R(6, 12) + 0.5, 10]];
    const table = { cap: "Pharmacy price list", head: ["Item", "Price per pack ($)", "Tablets per pack"], rows: meds.map((m) => [m[0], m[1].toFixed(2), m[2]]) };
    const m = P(meds);
    if (l === 1) { const k = R(2, 4), right = "$" + (m[1] * k).toFixed(2); return { ...mcFrom(right, ["$" + (m[1] * (k + 1)).toFixed(2), "$" + (m[1] + k).toFixed(2), "$" + (m[1] * k + 1).toFixed(2), "$" + (m[1] * (k - 1)).toFixed(2)], { n: 5 }), q: `How much do ${k} packs of ${m[0]} cost?`, table, calc: true, hint: "Price per pack × number of packs.", steps: [`$${m[1].toFixed(2)} × ${k} = ${right}.`], d: 1 }; }
    if (l === 2) { const right = "$" + (m[1] / m[2]).toFixed(2); return { ...mcFrom(right, ["$" + (m[2] / m[1]).toFixed(2), "$" + (m[1] / m[2] + 0.05).toFixed(2), "$" + (m[1] / (m[2] / 2)).toFixed(2), "$" + (m[1] / m[2] - 0.03).toFixed(2)], { n: 5 }), q: `What is the cost per tablet of ${m[0]}, to the nearest cent?`, table, calc: true, hint: "Price ÷ number of tablets.", steps: [`$${m[1].toFixed(2)} ÷ ${m[2]} = ${right}.`], d: 2 }; }
    const disc = P([10, 15, 20, 25]), k = R(2, 5), right = "$" + (m[1] * k * (1 - disc / 100)).toFixed(2);
    return { ...mcFrom(right, ["$" + (m[1] * k - disc).toFixed(2), "$" + (m[1] * k * (disc / 100)).toFixed(2), "$" + (m[1] * (1 - disc / 100)).toFixed(2), "$" + (m[1] * k).toFixed(2)], { n: 5 }), q: `A customer buys ${k} packs of ${m[0]} with a ${disc}% discount. What does she pay?`, table, calc: true, hint: "Total first, then multiply by (1 − discount).", steps: [`Total = $${m[1].toFixed(2)} × ${k} = $${(m[1] * k).toFixed(2)}.`, `After ${disc}% off: × ${(1 - disc / 100).toFixed(2)} = ${right}.`], d: 3 };
  }
  const GEN = { en_infer: gInfer, en_vocab: gVocab, en_arg: gArg, ucat_vr: gVR, ucat_dm: gDM, ucat_qr: gQR, ucat_sjt: gSJT, sci_gene: (l) => gSci("sci_gene", l), sci_method: (l) => gSci("sci_method", l) };
  function gen(id, l) { return GEN[id](Math.max(1, Math.min(3, l || 1))); }

  /* Banks of how many distinct items each skill has (for tests). */
  const SIZE = { en_infer: INFER.reduce((a, p) => a + p.Q.length, 0), en_vocab: VOCAB.length, en_arg: ARG.length, ucat_vr: VR.reduce((a, p) => a + p.S.length, 0), ucat_sjt: SJT.length, sci_gene: SCI_EXTRA.sci_gene.length, sci_method: SCI_EXTRA.sci_method.length };
  window.Content = { TAGS, SKILL_TAGS, PACE, TARGETS, COURSES, SKILLS, SCI_EX, MIN, gen, has: (id) => !!GEN[id], SIZE, _banks: { INFER, VOCAB, ARG, VR, SYL, SJT, SCI_EXTRA } };
})();
