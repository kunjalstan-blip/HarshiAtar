/* Teaching notes for explanations: the idea behind each skill, the usual trap, a tip for next time,
   topic notes matched to the question's wording, a diagnosis of typed answers, and Punnett squares.
   Pure data and helpers; loaded before the app script. */
(function () {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* [the idea, the usual trap, next time] */
  const SK = {
    pct: ["A percentage is a fraction out of 100. To find p% of something, multiply by p ÷ 100. A change of p% means multiplying by (1 + p/100) for an increase or (1 − p/100) for a decrease.", "Working out the percentage of the new number instead of the starting number, or adding percentages from successive changes.", "Write the multiplier first (e.g. 15% off → × 0.85), then multiply once. For percentage change, always divide by the original value."],
    rate: ["A rate compares two different units, like mL per hour or mg per kg. Rate × time gives an amount; amount ÷ time gives a rate. Converting units: big unit → small unit, multiply.", "Mixing units (mg with g, minutes with hours) or dividing the wrong way round.", "Write the units beside every number and check they cancel to the unit you want. 1 g = 1000 mg, 1 mg = 1000 micrograms, 1 h = 60 min."],
    index: ["A power tells you how many times to multiply a number by itself. Multiplying the same base: add powers. Dividing: subtract. A power of a power: multiply. A negative power means ‘1 over’ it.", "Multiplying the powers when you should add them, or moving the decimal point the wrong way in scientific notation.", "Say the rule out loud: ‘same base, multiply → add the powers’. For scientific notation, small numbers (less than 1) have negative powers."],
    alg: ["Letters stand for numbers. Expanding multiplies every term inside the brackets; factorising is the reverse. You can only add or subtract ‘like terms’ (same letter, same power).", "Forgetting to multiply the second term in a bracket, or losing a negative sign.", "After expanding, check by putting x = 2 into the original and your answer — they should give the same number."],
    eq: ["An equation is a balance: whatever you do to one side, do to the other. Undo operations in reverse order to get x on its own.", "Moving a term across without changing its sign, or dividing only one term by the number.", "When you finish, put your answer back into the original equation. If both sides match, you're right."],
    grad: ["Gradient = rise ÷ run = (change in y) ÷ (change in x). In y = mx + c, m is the gradient and c is where the line crosses the y-axis.", "Putting the x-change on top, or mixing up the order of the points (subtract in the same order top and bottom).", "Sketch the two points quickly. If the line goes up left-to-right, the gradient must be positive."],
    trig: ["In a right-angled triangle: Pythagoras (a² + b² = c²) links the three sides. SOH CAH TOA links a side to an angle: sin = opposite ÷ hypotenuse, cos = adjacent ÷ hypotenuse, tan = opposite ÷ adjacent.", "Choosing the wrong ratio, or forgetting that the hypotenuse is the longest side, opposite the right angle.", "Label the sides O, A, H from the angle you're using, tick the two you know or want, then pick the ratio that uses those two."],
    quad: ["A quadratic has an x² term and makes a U-shaped graph (a parabola). Solutions are where it crosses the x-axis; the turning point sits halfway between them on the axis of symmetry, x = −b ÷ 2a.", "Forgetting that x² = 25 has two solutions (5 and −5), or getting the sign wrong in (x − 3)(x + 2) = 0.", "If (x − a)(x − b) = 0, the solutions are x = a and x = b — the signs flip. Check by substituting back in."],
    exp: ["Exponential change multiplies by the same factor each time period: doubling is × 2, halving (half-life) is × ½, growing p% is × (1 + p/100). After n periods, multiply by the factor n times.", "Adding the same amount each time instead of multiplying, or counting the number of periods wrongly.", "First work out how many periods (e.g. 18 hours ÷ 6-hour half-life = 3 halvings), then apply the factor that many times."],
    stats: ["Mean = total ÷ how many. Median = middle value when sorted. Probability = favourable outcomes ÷ total outcomes, always between 0 and 1.", "Forgetting to sort before finding the median, or using the whole table's total when the question asks about one group.", "For probability from a table, underline the group the question picks from — that row or column total is your denominator."],
    sci_cell: ["Cells are the building blocks of life. Their structure fits their job (e.g. red blood cells have no nucleus to fit more haemoglobin). Substances move in and out by diffusion, osmosis and active transport.", "Mixing up diffusion (any particles, high → low, no energy), osmosis (water only, across a membrane) and active transport (low → high, needs energy).", "Ask: which way is it moving compared with the concentration, and is energy used? That tells you the process."],
    sci_nerve: ["The nervous system sends fast electrical signals along neurons; chemicals cross the gaps (synapses). Hormones are slower chemical messages in the blood. Both help keep the body's conditions steady (homeostasis).", "Confusing nerves (fast, electrical, short-lived) with hormones (slower, in the blood, longer-lasting).", "Trace the path: stimulus → receptor → sensory neuron → (spinal cord/brain) → motor neuron → effector → response."],
    sci_gene: ["Genes are sections of DNA. You inherit one allele of each gene from each parent. A dominant allele (capital letter) shows if at least one copy is present; a recessive trait only shows with two recessive alleles (lower case, e.g. bb).", "Thinking ‘recessive’ means ‘rare’, or forgetting to count all four boxes of the Punnett square.", "Draw the Punnett square every time: one parent's alleles across the top, the other's down the side, fill the four boxes, then count."],
    sci_atom: ["Atoms have protons and neutrons in the nucleus and electrons in shells around it. The number of outer electrons decides how an element reacts: atoms lose, gain or share electrons to get a full outer shell.", "Mixing up atomic number (protons) and mass number (protons + neutrons), or the charge on an ion.", "Write the electron arrangement (2, 8, 8…). The number in the last shell tells you the group and whether it loses or gains electrons."],
    sci_react: ["In a chemical reaction atoms rearrange into new substances, but no atoms are created or lost, so mass is conserved. Reactions go faster with higher temperature, concentration or surface area, or a catalyst — because particles collide more often or with more energy.", "Thinking a catalyst gets used up, or that mass disappears when a gas escapes an open container.", "For ‘why is it faster?’ answers, always mention collisions: more frequent collisions, or more energetic ones."],
    sci_method: ["A fair test changes one thing (independent variable), measures one thing (dependent variable) and keeps everything else the same (controlled variables). Repeats make results reliable; controls give something to compare with.", "Mixing up accurate (close to the true value) with precise (close to each other), or correlation with causation.", "Ask three questions: what was changed, what was measured, and what was kept the same?"],
    en_infer: ["Inference means working out what the writer suggests but doesn't say outright, using clues in the text — actions, word choices, details that are repeated.", "Picking an answer that sounds reasonable in real life but isn't supported by the passage, or one that goes too far.", "Find the exact words that support your answer. If you can't point to them, it's probably not the best answer."],
    en_vocab: ["Context clues help you work out a word's meaning: what's happening in the sentence, words nearby, and whether the tone is positive or negative.", "Choosing a word that's linked to the topic rather than one that means the same thing.", "Swap each option into the sentence in place of the word. The right one keeps the sentence's meaning exactly."],
    en_arg: ["An argument is a claim plus reasons. A strong argument has relevant, reliable evidence; a flawed one hides an assumption or uses a trick like attacking the person, a false choice or popularity.", "Choosing evidence that's on the same topic but doesn't actually test the claim.", "Ask: if this were true, would it make the claim more (or less) likely? Pick the option with the most direct link."],
    ucat_vr: ["True = the passage says it or it must follow from what's said. False = the passage says the opposite. Can't tell = the passage doesn't give enough information either way. Use only the passage, not what you know.", "Answering False when the passage is simply silent (that's Can't tell), or using outside knowledge.", "Find the exact sentence. Watch for strong words — ‘all’, ‘never’, ‘only’, ‘definitely’ — that the passage may not support."],
    ucat_dm: ["A conclusion follows only if it must be true in every possible case where the statements are true. ‘Some’ means at least one; ‘all’ and ‘no’ are absolute.", "Saying yes because the conclusion is likely or true in real life, rather than certain from the statements.", "Try to build one example where the statements are all true but the conclusion is false. If you can, the answer is No."],
    ucat_qr: ["Quantitative Reasoning is about picking the right numbers from a table quickly and doing one or two steps of arithmetic: percentages, rates, averages and unit changes.", "Using the wrong row or column, or missing a unit change (e.g. a week vs a day, g vs mg).", "Underline what's being asked, find just those numbers, and estimate the answer before calculating so you can spot a silly result."],
    ucat_sjt: ["Situational judgement asks what a good healthcare student would do: act safely and honestly, respect patients and colleagues, and get the right person involved — without overstepping their role.", "Choosing the response that solves the problem fastest instead of the one that's safest and most appropriate for a student.", "Rank by: patient safety first, honesty second, then teamwork and respect. Responses that hide problems or go beyond a student's role are usually poor."],
  };

  /* Topic notes matched to the question's own words. */
  const TOPIC = [
    [/punnett|recessive|dominant|allele|genotype|offspring|carrier|parents? have|\b(Bb|Tt|Ff|bb|tt)\b/i, "A Punnett square shows every way the parents' alleles can combine. Each box is equally likely, so 2 boxes out of 4 = ½, 1 out of 4 = ¼. Capital letters are dominant; a recessive trait only shows with two lower-case letters."],
    [/x chromosome|colour-blind|sex chromosome|\bXY\b/i, "Males are XY and females XX. A gene on the X chromosome is inherited differently: a male has only one X, so a single recessive allele there will show."],
    [/meiosis|mitosis/i, "Mitosis makes two identical cells for growth and repair. Meiosis makes four sex cells, each with half the chromosomes, so fertilisation restores the full number."],
    [/\bdna\b|bases?\b|thymine|adenine|mrna/i, "DNA is two strands joined by base pairs: A always pairs with T, and C with G. A gene's base sequence is the code for a protein, read via messenger RNA at a ribosome."],
    [/mutation/i, "A mutation is a change in the DNA base sequence. Most have no effect; some change a protein, which can be harmful or occasionally helpful."],
    [/osmosis|pure water|salt solution|swell|shrink/i, "Osmosis is water moving across a membrane from a dilute solution (more water) to a concentrated one (less water). Cells swell in pure water and shrink in very salty water."],
    [/diffusion/i, "Diffusion is particles spreading from high to low concentration. It needs no energy and is faster over a short distance and a large surface area."],
    [/active transport/i, "Active transport moves substances against the concentration gradient (low → high) and needs energy from respiration, via protein carriers in the membrane."],
    [/enzyme|denatur|active site/i, "Enzymes are proteins that speed up reactions. Their active site fits one substrate. Too much heat or the wrong pH changes the active site's shape (denaturing), so it stops working."],
    [/mitochondri|respiration/i, "Mitochondria carry out aerobic respiration, releasing energy from glucose. Cells that use lots of energy, like muscle cells, have many of them."],
    [/surface area|villi|alveol/i, "Exchange surfaces (alveoli in the lungs, villi in the gut) have a huge surface area, a thin wall and a good blood supply, so diffusion is fast."],
    [/stem cell|specialis|differentiat/i, "Stem cells haven't specialised yet, so they can become many cell types. That's why they could repair damaged tissue."],
    [/white blood|immune|infection|vaccin/i, "White blood cells defend the body: some engulf germs, others make antibodies. Vaccines train them with a harmless version so they respond faster next time."],
    [/heart|ventricle|blood vessel|artery|vein/i, "The heart's right side pumps blood to the lungs; the left side pumps it around the whole body, so its wall is thicker. Arteries carry blood away from the heart, veins carry it back."],
    [/synapse|neurotransmitter|caffeine/i, "Neurons don't touch: at a synapse the signal crosses the gap as chemicals (neurotransmitters) that bind to receptors on the next neuron. Drugs can block or copy these chemicals."],
    [/reflex|sensory|motor neuron|relay/i, "A reflex is fast and automatic: receptor → sensory neuron → relay neuron in the spinal cord → motor neuron → effector (muscle or gland). The brain isn't needed to start it."],
    [/myelin/i, "The myelin sheath insulates the axon, so the electrical impulse jumps along it and travels much faster."],
    [/insulin|glucagon|glucose|diabetes|pancreas/i, "Blood glucose is controlled by the pancreas: insulin lowers it (cells take glucose in), glucagon raises it. In type 1 diabetes the pancreas doesn't make enough insulin."],
    [/feedback|homeostasis|too hot|sweat|vasodilat/i, "Negative feedback keeps conditions steady: when a value moves away from normal, the body responds to bring it back (e.g. too hot → sweat and widen skin blood vessels)."],
    [/adrenaline|hormone|pituitary|gland/i, "Hormones are chemical messengers carried in the blood. They act more slowly than nerves but last longer. The pituitary gland controls many other glands."],
    [/cerebellum|cerebrum|brain/i, "Different brain areas have different jobs: the cerebrum handles thinking and senses, the cerebellum balance and coordination, and the brainstem automatic things like breathing."],
    [/lens|retina|eye|iris/i, "Light enters through the cornea and pupil; the lens focuses it onto the retina, which has receptor cells. Muscles change the lens shape to focus near or far."],
    [/isotope|neutron|mass number/i, "Isotopes are atoms of the same element (same protons) with different numbers of neutrons. Mass number = protons + neutrons."],
    [/\bion\b|ions|electron|shell|group|noble gas/i, "Atoms want a full outer shell. Metals (left side) lose their few outer electrons and become positive ions; non-metals gain electrons and become negative ions. The group number tells you how many outer electrons."],
    [/covalent|ionic|lattice|bond/i, "Ionic bonds form when electrons transfer from a metal to a non-metal, making oppositely charged ions held in a lattice. Covalent bonds form when non-metals share electrons."],
    [/formula|MgCl|C₆H₁₂O₆|H₂O|formula mass/i, "In a chemical formula the small numbers count the atoms just before them. In ionic compounds the charges must balance to zero."],
    [/catalyst/i, "A catalyst speeds up a reaction by lowering the energy needed, and it isn't used up — it's still there at the end."],
    [/rate|faster|surface area|powder|concentrat|temperature/i, "Reactions happen when particles collide with enough energy. Heating, higher concentration, more surface area or a catalyst all mean more successful collisions per second."],
    [/\bpH\b|acid|alkali|base|neutralis|antacid|indicator/i, "Acids have pH below 7, alkalis above 7, neutral is 7. Acid + base → salt + water (neutralisation). Each pH step is 10 times more or less acidic."],
    [/balance|conservation|mass of the products|atoms are on/i, "Atoms are never created or destroyed in a reaction, so the number of each type of atom (and the total mass) is the same on both sides of a balanced equation."],
    [/endothermic|exothermic/i, "Exothermic reactions give out heat (surroundings warm up, like burning). Endothermic reactions take heat in (surroundings cool down, like an instant ice pack)."],
    [/rust|physical change|melting/i, "A chemical change makes a new substance (burning, rusting). A physical change doesn't (melting, dissolving) and is usually easy to reverse."],
    [/placebo|blind|control group/i, "A control or placebo group shows what happens without the real treatment. In a double-blind trial nobody knows who got what, so expectations can't bias the results."],
    [/variable|fair test|kept the same|must stay/i, "In a fair test you change one thing (independent variable), measure one thing (dependent variable) and keep everything else the same."],
    [/accura|precis|systematic|random error/i, "Accurate = close to the true value. Precise = results close to each other. A systematic error shifts every result the same way (e.g. a thermometer that always reads high)."],
    [/outlier|anomal|repeat/i, "An outlier doesn't fit the pattern. Repeating measurements helps you spot outliers and makes the mean more reliable."],
    [/correlat|cause|causation|link/i, "Two things rising together (correlation) doesn't prove one causes the other: a third factor could explain both. Only a controlled experiment can show cause."],
    [/sample|survey|representative/i, "A good sample is large and representative of the whole group. A small or biased sample (like only gym members) can give misleading results."],
    [/sensitivity|specificity/i, "Sensitivity = how many people who have the disease the test correctly finds. Specificity = how many people who don't have it it correctly clears."],
    [/hypothesis|pre-register/i, "A hypothesis is a testable prediction made before collecting data, so the results can genuinely support or challenge it."],
    [/half-life|halves/i, "A half-life is the time for the amount to halve. After n half-lives the amount is divided by 2ⁿ: one half-life leaves ½, two leave ¼, three leave ⅛."],
    [/doubles|doubling/i, "Doubling means multiplying by 2 each period. After n doublings, multiply by 2ⁿ (2, 4, 8, 16, 32…)."],
    [/w\/v|concentration|dissolve/i, "% w/v means grams per 100 mL. A 0.9% w/v solution has 0.9 g in every 100 mL, so 1000 mL has 9 g."],
    [/mg\/kg|per kg/i, "Weight-based doses: multiply the dose per kg by the weight to get the total, then divide by the number of doses if it's split up."],
    [/BMI/i, "BMI = mass (kg) ÷ height² (m²). To find a missing value, rearrange the formula before substituting."],
  ];

  function topics(sk, q) {
    const text = String((q.passage || "") + " " + q.q + " " + (q.opts || []).join(" ")).replace(/<[^>]+>/g, " ");
    if (!/^sci_|^exp|^pct|^rate|^alg|^eq/.test(sk)) return [];
    return TOPIC.filter(([re]) => re.test(text)).map((t) => t[1]).slice(0, 2);
  }

  function parse(v) { return Number(String(v).trim().replace(/[−–]/g, "-").replace(/\s+/g, "").replace(/,/g, "").replace(/[^0-9.\-]/g, "")); }
  /* What probably went wrong with a typed answer. */
  function diagnose(q, v) {
    const a = q.a, x = parse(v);
    if (String(v).trim() === "" || !Number.isFinite(x)) return "The app couldn't read that as a number. Type digits only, and use the ± key for a negative answer.";
    if (a !== 0 && x === -a) return a < 0 ? "Your number is right, but the answer is negative. Watch the signs in each step — and use the ± key to type a minus." : "Your number is right, but the answer is positive. Check where a minus sign crept in.";
    if (a !== 0 && x !== 0) {
      const r = x / a;
      for (const [f, w] of [[10, "10"], [100, "100"], [1000, "1000"], [0.1, "10"], [0.01, "100"], [0.001, "1000"]])
        if (Math.abs(r - f) < 1e-6 * Math.max(1, f)) return `You're out by a factor of ${w} — the digits are right but the decimal point is in the wrong place. Check unit conversions (1 g = 1000 mg) and remember % means ÷ 100.`;
      if (Math.abs(r - 2) < 1e-9 || Math.abs(r - 0.5) < 1e-9) return "You're out by a factor of 2. Check whether something should be halved or doubled — or whether there are two of something.";
      if (Math.abs(x - 1 / a) < 1e-9 * Math.abs(1 / a) + 1e-9) return "You've divided the wrong way round. Ask which number is being shared out (that's the one on top).";
      if (Math.abs(r - 1) < 0.03) return "Very close! It's probably rounding: keep full accuracy until the last step, then round to the number of decimal places the question asks for.";
    }
    return "Go through the working above and find the first line where yours is different — that's exactly the step to practise.";
  }

  const VRN = ["True", "False", "Can't tell"];
  function mcNote(sk, q, v) {
    const pick = q.opts[v], right = q.opts[q.a], clean = (s) => String(s).replace(/<[^>]+>/g, "");
    if (sk === "ucat_vr" || (q.keep && q.opts.length === 3 && /True/.test(q.opts[0]))) {
      const P = clean(pick), Rt = clean(right);
      if (/Can.t tell/.test(Rt)) return `You chose ${P}, but the passage doesn't actually say either way. When the passage is silent, the answer is Can't tell — even if it seems likely in real life.`;
      if (/False/.test(Rt)) return `You chose ${P}, but the passage directly contradicts the statement. If the passage says the opposite, it's False — not Can't tell.`;
      return `You chose ${P}, but the passage does state this (or it must follow from what's stated). Look again for the sentence that matches.`;
    }
    if (sk === "ucat_dm" && /^(Yes|No)/.test(clean(right))) return clean(right).startsWith("No") ? "It might be true, but it isn't certain from the statements alone. Try to picture a case where every statement is true but the conclusion is false — if one exists, the answer is No." : "Every case where the statements are true also makes the conclusion true, so it does follow. Draw circles (a quick Venn diagram) to check.";
    if (sk === "ucat_sjt") return `You rated it “${clean(pick)}”. Think about patient safety and honesty first, then whether it's within a student's role. That moves the rating towards “${clean(right)}”.`;
    return `You chose “${clean(pick)}”. ${SK[sk] ? "A common trap here: " + SK[sk][1].charAt(0).toLowerCase() + SK[sk][1].slice(1) : ""}`;
  }

  /* Draws a Punnett square when the question names a cross like Bb × bb or ‘two Bb parents’. */
  function punnett(q) {
    const text = String((q.passage || "") + " " + q.q).replace(/<[^>]+>/g, " ");
    const g = [...text.matchAll(/\b([A-Za-z])([A-Za-z])\b/g)].map((m) => m[0]).filter((t) => t[0].toLowerCase() === t[1].toLowerCase() && /^([A-Z][a-z]|[A-Z]{2}|[a-z]{2})$/.test(t) && !/^X/i.test(t));
    if (!g.length || !/allele|offspring|child|cross|parent|recessive|dominant|plant|genotype|Punnett/i.test(text)) return "";
    const two = text.match(/\b(?:two|both)\s+([A-Z][a-z]|[A-Z]{2}|([a-z])\2)\b(?=\s+(?:parents|plants|animals|people|dogs|cats|mice|individuals))/i);
    const p1 = two ? two[1] : g[0], p2 = two ? two[1] : g[1]; if (!p2) return "";
    const sortA = (a, b) => (a === a.toUpperCase() || b !== b.toUpperCase() ? a + b : b + a);
    const cells = [p2[0], p2[1]].map((r) => [p1[0], p1[1]].map((c) => sortA(c, r)));
    const flat = cells.flat(), rec = flat.filter((x) => x === x.toLowerCase()).length, dom = 4 - rec;
    const L = p1[0].toUpperCase(), cnt = {}; flat.forEach((x) => (cnt[x] = (cnt[x] || 0) + 1));
    const frac = (n) => ["0", "¼", "½", "¾", "all"][n];
    return `<div class="pun"><p class="punh">Punnett square for ${esc(p1)} × ${esc(p2)}</p><table><tr><th></th><th>${esc(p1[0])}</th><th>${esc(p1[1])}</th></tr>${cells.map((row, i) => `<tr><th>${esc(p2[i])}</th>${row.map((c) => `<td class="${c === c.toLowerCase() ? "rec" : ""}">${esc(c)}</td>`).join("")}</tr>`).join("")}</table>
      <p class="punk">${Object.entries(cnt).map(([k, n]) => `${esc(k)}: ${n} of 4`).join(" · ")}<br>Shows the dominant trait: ${dom} of 4 (${frac(dom)}) · Shows the recessive trait (${esc(L.toLowerCase() + L.toLowerCase())}): ${rec} of 4 (${frac(rec)})</p></div>`;
  }

  window.Teach = { SK, TOPIC, topics, diagnose, mcNote, punnett };
})();
