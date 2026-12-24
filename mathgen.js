/* Maths Lab question generators. Pure functions: no page state. Loaded before the app script.
   Each generator returns {q, type:"num"|"mc", a (number) or opts+a (index), dp?, hint, steps[]}.
   q, opts and steps are built here from numbers only, so they may hold simple <sup> markup. */
(function () {
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const P = (arr) => arr[R(0, arr.length - 1)];
  const nz = (a, b) => { let v = 0; while (v === 0) v = R(a, b); return v; };
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const N = (n) => { const v = Math.round(n * 1e6) / 1e6; return (v < 0 ? "−" : "") + Math.abs(v).toLocaleString("en-AU", { maximumFractionDigits: 6 }); };
  const r1 = (n) => Math.round(n * 10) / 10;
  const sup = (e) => `<sup>${e < 0 ? "−" + Math.abs(e) : e}</sup>`;
  const sgn = (n) => (n < 0 ? "− " + N(-n) : "+ " + N(n));
  function mc(correct, wrong) {
    const seen = new Set([correct]), opts = [correct];
    for (const w of wrong) if (!seen.has(w)) { seen.add(w); opts.push(w); }
    const s = shuffle(opts);
    return { opts: s, a: s.indexOf(correct) };
  }
  // ax² + bx + c, with clean signs
  function poly(c2, c1, c0) {
    const t = [];
    if (c2) t.push((c2 === 1 ? "" : c2 === -1 ? "−" : N(c2)) + "x²");
    if (c1) t.push((c1 === 1 ? "" : c1 === -1 ? "−" : N(c1)) + "x");
    if (c0) t.push(N(c0));
    if (!t.length) return "0";
    return t.reduce((s, x, i) => (i === 0 ? x : s + (x[0] === "−" ? " − " + x.slice(1) : " + " + x)), "");
  }
  const lin = (m, c) => "y = " + poly(0, m, c);
  const fac = (k) => (k > 0 ? `(x + ${k})` : `(x − ${-k})`);

  function ctx(goal) {
    if (goal === "vet") return { who: "dog", whos: "dogs", wt: [6, 40], med: "antibiotic", hr: [70, 120] };
    return { who: "patient", whos: "patients", wt: [50, 90], med: "medicine", hr: [60, 96] };
  }

  const G = {
    pct(l, c) {
      if (l === 1) {
        const p = P([5, 10, 15, 20, 25, 30, 50, 75]), n = P([40, 60, 80, 120, 200, 240, 360, 400]), a = (p * n) / 100;
        return { type: "num", a, unit: "mL", q: `A bottle of ${c.med} holds ${n} mL. A nurse uses ${p}% of it. How many mL is that?`,
          hint: `${p}% means ${p} out of every 100. Turn it into a decimal first.`, steps: [`${p}% = ${p} ÷ 100 = ${N(p / 100)}`, `${N(p / 100)} × ${n} = ${N(a)} mL`] };
      }
      if (l === 2) {
        const base = P([60, 70, 80, 50]), p = P([10, 20, 30, 40, 50]), up = Math.random() < 0.6, nw = up ? base + (base * p) / 100 : base - (base * p) / 100;
        return { type: "num", a: p, unit: "%", q: `A ${c.who}’s heart rate went from ${base} to ${N(nw)} beats per minute. What is the percentage ${up ? "increase" : "decrease"}?`,
          hint: "Percentage change = change ÷ starting value × 100.", steps: [`Change = ${N(Math.abs(nw - base))}`, `${N(Math.abs(nw - base))} ÷ ${base} = ${N(p / 100)}`, `${N(p / 100)} × 100 = ${p}%`] };
      }
      const p = P([10, 20, 25, 50]), orig = P([40, 80, 120, 160, 200, 240]), nw = orig * (1 + p / 100), k = 1 + p / 100;
      return { type: "num", a: orig, unit: "mg", q: `After a ${p}% increase, a dose is ${N(nw)} mg. What was the original dose?`,
        hint: `A ${p}% increase means the new dose is ${N(k)} times the original.`, steps: [`New = original × ${N(k)}`, `Original = ${N(nw)} ÷ ${N(k)} = ${N(orig)} mg`, "Careful: taking 20% off the new number does not work, because the 20% was of the original."] };
    },
    rate(l, c) {
      if (l === 1) {
        const bpm = P([60, 66, 72, 78, 84, 90, 96].filter((b) => b >= c.hr[0] || c.who === "patient")), secs = P([10, 15, 20, 30].filter((s) => (bpm * s) % 60 === 0)), beats = (bpm * secs) / 60;
        return { type: "num", a: bpm, unit: "bpm", q: `You count ${beats} heartbeats in ${secs} seconds. What is the heart rate in beats per minute?`,
          hint: `How many lots of ${secs} seconds fit into 60 seconds?`, steps: [`60 ÷ ${secs} = ${60 / secs}`, `${beats} × ${60 / secs} = ${bpm} beats per minute`] };
      }
      if (l === 2) {
        const d = P([2, 5, 10, 15]), w = 2 * R(c.wt[0] / 2, c.wt[1] / 2), a = d * w;
        return { type: "num", a, unit: "mg", q: `A ${c.med} dose is ${d} mg per kg of body weight. A ${c.who} weighs ${w} kg. What dose is needed, in mg?`,
          hint: "“Per kg” means multiply by the weight.", steps: [`${d} mg × ${w} kg = ${N(a)} mg`] };
      }
      if (Math.random() < 0.5) {
        const V = P([250, 500, 1000]), h = P([2, 4, 5, 8]), a = V / h;
        return { type: "num", a, unit: "mL/h", q: `${V} mL of fluid must be given through a drip over ${h} hours. What rate is that in mL per hour?`,
          hint: "Rate = amount ÷ time.", steps: [`${V} ÷ ${h} = ${N(a)} mL per hour`] };
      }
      const tab = P([250, 500]), m = P([0.5, 1.5, 2, 3]), order = tab * m;
      return { type: "num", a: m, unit: "tablets", q: `The order is ${N(order)} mg. Tablets are ${tab} mg each. How many tablets should be given?`,
        hint: "How many lots of one tablet fit into the order?", steps: [`${N(order)} ÷ ${tab} = ${N(m)} tablets`] };
    },
    index(l) {
      if (l === 1) {
        const m = R(2, 9), n = R(2, 9);
        return { type: "num", a: m + n, q: `Simplify a${sup(m)} × a${sup(n)}. Your answer is a to the power of…?`,
          hint: "When you multiply powers of the same base, add the powers.", steps: [`a${sup(m)} × a${sup(n)} = a${sup(m + n)}`] };
      }
      if (l === 2) {
        if (Math.random() < 0.5) { const m = R(6, 12), n = R(2, m - 1);
          return { type: "num", a: m - n, q: `Simplify a${sup(m)} ÷ a${sup(n)}. Your answer is a to the power of…?`, hint: "When you divide powers of the same base, subtract the powers.", steps: [`a${sup(m)} ÷ a${sup(n)} = a${sup(m - n)}`] }; }
        const m = R(2, 6), n = R(2, 5);
        return { type: "num", a: m * n, q: `Simplify (a${sup(m)})${sup(n)}. Your answer is a to the power of…?`, hint: "A power of a power: multiply the powers.", steps: [`(a${sup(m)})${sup(n)} = a${sup(m * n)}`] };
      }
      const mant = P([1.2, 2.5, 3.6, 4, 6.5, 8]), e = P([-7, -6, -5, -4, 4, 5, 6, 7]);
      const plain = e < 0 ? (mant * Math.pow(10, e)).toFixed(-e + 1).replace(/0+$/, "") : Math.round(mant * Math.pow(10, e)).toLocaleString("en-AU");
      const s = (x) => `${mant} × 10${sup(x)}`, o = mc(s(e), [s(-e), s(e + 1), s(e - 1)]);
      return { type: "mc", ...o, q: e < 0 ? `A cell is about ${plain} m wide. How is that written in scientific notation?` : `A sample has about ${plain} bacteria. How is that written in scientific notation?`,
        hint: e < 0 ? "Small numbers have a negative power of 10. Count how many places the decimal point moves right to get " + mant + "." : "Count how many places the decimal point moves left to get " + mant + ".",
        steps: [`Move the decimal point ${Math.abs(e)} places to get ${mant}`, `So it’s ${s(e)}`] };
    },
    alg(l) {
      if (l === 1) {
        const a = R(2, 9), b = nz(-9, 9), o = mc(poly(0, a, a * b), [poly(0, a, b), poly(0, 1, a * b), poly(0, a, -a * b), poly(0, a + b, 0)]);
        return { type: "mc", ...o, q: `Expand ${a}(x ${sgn(b)})`, hint: "Multiply the number outside by each term inside the brackets.", steps: [`${a} × x = ${a}x`, `${a} × ${N(b)} = ${N(a * b)}`, `So ${poly(0, a, a * b)}`] };
      }
      if (l === 2) {
        const a = nz(-9, 9), b = nz(-9, 9), right = poly(1, a + b, a * b);
        const o = mc(right, [poly(1, a * b, a + b), poly(1, 0, a * b), poly(1, a + b, a + b), poly(1, a - b, a * b), poly(1, a + b + 1, a * b)].filter((x) => x !== right).slice(0, 3));
        return { type: "mc", ...o, q: `Expand (x ${sgn(a)})(x ${sgn(b)})`, hint: "Multiply every term in the first bracket by every term in the second (FOIL).",
          steps: [`x × x = x²`, `x × ${N(b)} + ${N(a)} × x = ${N(a + b)}x`, `${N(a)} × ${N(b)} = ${N(a * b)}`, `So ${right}`] };
      }
      let p, q; do { p = nz(-9, 9); q = nz(-9, 9); } while (p === q || p === -q);
      const o = mc(fac(p) + fac(q), [fac(-p) + fac(-q), fac(p) + fac(-q), fac(-p) + fac(q)]);
      return { type: "mc", ...o, q: `Factorise ${poly(1, p + q, p * q)}`, hint: `Find two numbers that multiply to ${N(p * q)} and add to ${N(p + q)}.`,
        steps: [`${N(p)} × ${N(q)} = ${N(p * q)} and ${N(p)} + ${N(q)} = ${N(p + q)}`, `So ${fac(p)}${fac(q)}`] };
    },
    eq(l) {
      if (l === 1) {
        const x = R(-9, 12), a = R(2, 9), b = nz(-15, 15), c = a * x + b;
        return { type: "num", a: x, q: `Solve ${a}x ${sgn(b)} = ${N(c)}`, hint: "Undo the + or − first, then undo the ×.", steps: [`${a}x = ${N(c)} ${sgn(-b)} = ${N(c - b)}`, `x = ${N(c - b)} ÷ ${a} = ${N(x)}`] };
      }
      if (l === 2) {
        const x = R(-8, 10), a = R(3, 9), c = R(1, a - 1), b = nz(-12, 12), d = a * x + b - c * x;
        return { type: "num", a: x, q: `Solve ${a}x ${sgn(b)} = ${c === 1 ? "" : c}x ${d ? sgn(d) : ""}`.trim(), hint: "Get all the x terms on one side and the numbers on the other.",
          steps: [`${a}x − ${c === 1 ? "" : c}x = ${N(d)} ${sgn(-b)}`, ...(a - c === 1 ? [`x = ${N(d - b)}`] : [`${a - c}x = ${N(d - b)}`, `x = ${N(d - b)} ÷ ${a - c} = ${N(x)}`])] };
      }
      const k = P([2, 3, 4, 5]), m = P([10, 20, 30, 50]), w = R(8, 40), D = k * w + m;
      return { type: "num", a: w, unit: "kg", q: `A dose formula is D = ${k}w + ${m}, where D is the dose in mg and w is weight in kg. If D = ${D}, what is w?`,
        hint: "Put D in, then solve like any equation.", steps: [`${D} = ${k}w + ${m}`, `${k}w = ${D - m}`, `w = ${D - m} ÷ ${k} = ${w} kg`] };
    },
    grad(l) {
      if (l === 1) {
        const m = nz(-5, 5), x1 = R(-5, 5), dx = R(1, 5), y1 = R(-10, 10), x2 = x1 + dx, y2 = y1 + m * dx;
        return { type: "num", a: m, q: `Find the gradient of the line through (${N(x1)}, ${N(y1)}) and (${N(x2)}, ${N(y2)}).`, hint: "Gradient = rise ÷ run = (y₂ − y₁) ÷ (x₂ − x₁).",
          steps: [`Rise = ${N(y2)} − ${N(y1)} = ${N(y2 - y1)}`, `Run = ${N(x2)} − ${N(x1)} = ${dx}`, `Gradient = ${N(y2 - y1)} ÷ ${dx} = ${N(m)}`] };
      }
      if (l === 2) {
        const V = P([500, 1000]), r = P([25, 50, 100, 125]);
        if (Math.random() < 0.5) { const t = R(1, 4), a = V - r * t;
          return { type: "num", a, unit: "mL", q: `A drip bag starts with ${V} mL and drips at ${r} mL per hour. The volume is V = ${V} − ${r}t. How much is left after ${t} hours?`, hint: "Put t into the formula.", steps: [`V = ${V} − ${r} × ${t}`, `V = ${V} − ${r * t} = ${a} mL`] }; }
        const a = V / r;
        return { type: "num", a, unit: "hours", q: `A drip bag starts with ${V} mL and drips at ${r} mL per hour (V = ${V} − ${r}t). After how many hours is it empty?`, hint: "Empty means V = 0. Solve for t.", steps: [`0 = ${V} − ${r}t`, `${r}t = ${V}`, `t = ${V} ÷ ${r} = ${N(a)} hours`] };
      }
      const m = nz(-4, 4), x1 = R(-4, 4), dx = R(1, 4), y1 = R(-8, 8), x2 = x1 + dx, y2 = y1 + m * dx, c = y1 - m * x1, right = lin(m, c);
      const o = mc(right, [lin(-m, c), lin(m, -c), lin(c || m + 2, m), lin(m, y1), lin(m + 1, c)].filter((x) => x !== right).slice(0, 3));
      return { type: "mc", ...o, q: `Which is the equation of the line through (${N(x1)}, ${N(y1)}) and (${N(x2)}, ${N(y2)})?`, hint: "Find the gradient m first, then put one point into y = mx + c to find c.",
        steps: [`m = ${N(y2 - y1)} ÷ ${dx} = ${N(m)}`, `${N(y1)} = ${N(m)} × ${N(x1)} + c, so c = ${N(c)}`, `So ${right}`] };
    },
    trig(l) {
      const T = P([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10]]), k = T[2] > 13 ? 1 : R(1, 3), [a, b, h] = T.map((x) => x * k);
      if (l === 1) return { type: "num", a: h, unit: "cm", q: `A right-angled triangle has shorter sides ${a} cm and ${b} cm. How long is the hypotenuse?`, hint: "Pythagoras: c² = a² + b².",
        steps: [`c² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${h * h}`, `c = √${h * h} = ${h} cm`] };
      if (l === 2) return { type: "num", a: b, unit: "cm", q: `A right-angled triangle has a hypotenuse of ${h} cm and one side of ${a} cm. How long is the other side?`, hint: "Rearrange Pythagoras: b² = c² − a².",
        steps: [`b² = ${h}² − ${a}² = ${h * h} − ${a * a} = ${b * b}`, `b = √${b * b} = ${b} cm`] };
      const th = P([20, 25, 30, 35, 40, 50, 55, 60]), L = R(4, 20), rad = (th * Math.PI) / 180, useSin = Math.random() < 0.5, ans = r1(L * (useSin ? Math.sin(rad) : Math.cos(rad)));
      return { type: "num", a: ans, dp: 1, unit: "m", q: useSin ? `A wheelchair ramp is ${L} m long and rises at ${th}° to the ground. How high does it rise? Round to 1 decimal place.` : `A wheelchair ramp is ${L} m long and rises at ${th}° to the ground. How far along the ground does it reach? Round to 1 decimal place.`,
        hint: useSin ? "SOH: opposite = hypotenuse × sin θ." : "CAH: adjacent = hypotenuse × cos θ.",
        steps: [useSin ? `height = ${L} × sin ${th}°` : `ground = ${L} × cos ${th}°`, `= ${L} × ${(useSin ? Math.sin(rad) : Math.cos(rad)).toFixed(4)} ≈ ${ans} m`, "Check your calculator is in degrees mode."] };
    },
    quad(l) {
      if (l === 1) { const x = R(2, 12); return { type: "num", a: x, q: `Solve x² = ${x * x}, where x is positive.`, hint: "What number times itself gives this?", steps: [`x = √${x * x} = ${x}`, `(−${x} also works, but the question asks for the positive one.)`] }; }
      if (l === 2) {
        let p, q; do { p = nz(-9, 9); q = nz(-9, 9); } while (p === q);
        const b = -(p + q), c = p * q;
        return { type: "num", a: Math.max(p, q), q: `Solve ${poly(1, b, c)} = 0. Type the larger solution.`, hint: `Factorise first: two numbers that multiply to ${N(c)} and add to ${N(b)}.`,
          steps: [`${poly(1, b, c)} = ${fac(-p)}${fac(-q)}`, `So x = ${N(p)} or x = ${N(q)}`, `The larger is ${N(Math.max(p, q))}`] };
      }
      const h = nz(-6, 6), k = nz(-9, 9), f = (x, y) => `(${N(x)}, ${N(y)})`, eq = `y = ${fac(-h)}² ${sgn(k)}`;
      const o = mc(f(h, k), [f(-h, k), f(h, -k), f(-h, -k)]);
      return { type: "mc", ...o, q: `What is the turning point of ${eq}?`, hint: "In y = (x − h)² + k, the turning point is (h, k). Watch the sign inside the brackets.", steps: [`It’s in the form (x − h)² + k with h = ${N(h)}, k = ${N(k)}`, `Turning point ${f(h, k)}`] };
    },
    exp(l, c) {
      if (l === 1) {
        const s = P([50, 100, 200, 500]), per = P([10, 15, 20, 30]), n = R(2, 5), t = n * per, a = s * Math.pow(2, n);
        return { type: "num", a, unit: "bacteria", q: `Bacteria double every ${per} minutes. A sample starts with ${s}. How many after ${t} minutes?`, hint: `How many doubling periods fit in ${t} minutes?`,
          steps: [`${t} ÷ ${per} = ${n} doublings`, `${s} × 2${sup(n)} = ${s} × ${Math.pow(2, n)} = ${N(a)}`] };
      }
      if (l === 2) {
        const d = P([80, 160, 200, 320, 400, 800]), hl = P([2, 3, 4, 6, 8]), n = R(1, 4), a = d / Math.pow(2, n);
        return { type: "num", a, unit: "mg", q: `A ${c.med} has a half-life of ${hl} hours. A ${c.who} is given ${d} mg. How much is left in the body after ${hl * n} hours?`, hint: "Half-life = the time for the amount to halve. Count the half-lives.",
          steps: [`${hl * n} ÷ ${hl} = ${n} half-lives`, `${d} × (½)${sup(n)} = ${d} ÷ ${Math.pow(2, n)} = ${N(a)} mg`] };
      }
      const C0 = P([50, 80, 100, 120, 200]), p = P([10, 20, 25]), n = R(2, 4), f = 1 - p / 100, a = r1(C0 * Math.pow(f, n));
      return { type: "num", a, dp: 1, unit: "mg/L", q: `The level of a ${c.med} in the blood starts at ${C0} mg/L and falls by ${p}% every hour. What is it after ${n} hours? Round to 1 decimal place.`,
        hint: `Falling by ${p}% means multiplying by ${N(f)} each hour.`, steps: [`Each hour × ${N(f)}`, `${C0} × ${N(f)}${sup(n)} = ${C0} × ${N(Math.pow(f, n))} ≈ ${a} mg/L`, "This is exponential decay — you’ll meet it again in Maths Methods."] };
    },
    stats(l, c) {
      if (l === 1) {
        const m = R(c.hr[0] + 5, c.hr[1] - 10), d1 = R(1, 8), d2 = R(1, 8), v = shuffle([m + d1, m - d1, m + d2, m - d2, m]);
        return { type: "num", a: m, unit: "bpm", q: `Resting heart rates of 5 ${c.whos}: ${v.join(", ")} beats per minute. What is the mean?`, hint: "Add them all up, then divide by how many there are.",
          steps: [`Total = ${v.join(" + ")} = ${5 * m}`, `Mean = ${5 * m} ÷ 5 = ${m}`] };
      }
      if (l === 2) {
        const v = Array.from({ length: 7 }, () => R(c.hr[0], c.hr[1])), s = v.slice().sort((a, b) => a - b), med = Math.random() < 0.6;
        return { type: "num", a: med ? s[3] : s[6] - s[0], q: `Heart rates of 7 ${c.whos}: ${v.join(", ")}. What is the ${med ? "median" : "range"}?`, hint: med ? "Put them in order. The median is the middle one." : "Range = highest − lowest.",
          steps: [`In order: ${s.join(", ")}`, med ? `The middle (4th) value is ${s[3]}` : `${s[6]} − ${s[0]} = ${s[6] - s[0]}`] };
      }
      if (Math.random() < 0.5) {
        const n = P([20, 40, 80, 100, 120, 200]), pc = P([5, 10, 15, 20, 25, 30, 40]), k = (n * pc) / 100;
        return { type: "num", a: pc, unit: "%", q: `In a medicine trial, ${k} out of ${n} ${c.whos} had a side effect. As a percentage, what is the chance of a side effect?`, hint: "Chance = number with the side effect ÷ total, then × 100.",
          steps: [`${k} ÷ ${n} = ${N(k / n)}`, `${N(k / n)} × 100 = ${pc}%`] };
      }
      const p = P([0.1, 0.2, 0.3, 0.4, 0.5]), a = Math.round(p * p * 100) / 100;
      return { type: "num", a, q: `The chance a ${c.who} needs a follow-up visit is ${p}. Two ${c.whos} are picked at random, independently. What is the chance both need one? (as a decimal)`, hint: "For independent events, multiply the chances.",
        steps: [`${p} × ${p} = ${N(a)}`] };
    },
  };

  /* ---------- Level 4 (Challenge) and Level 5 (Elite): Year 10–12 standard ---------- */
  const r2 = (n) => Math.round(n * 100) / 100;
  const deg = (r) => (r * 180) / Math.PI;
  const EXT = {
    pct: [
      (c) => { const p = P([10, 15, 20, 25, 30]), q = P([10, 15, 20, 25]); const ch = r1(((1 + p / 100) * (1 - q / 100) - 1) * 100);
        return { type: "num", a: ch, dp: 1, unit: "%", q: `The price of a ${c.med} rises by ${p}%, then the new price falls by ${q}%. What is the overall percentage change? (1 decimal place; use − for a decrease)`,
          hint: "Use multipliers: an increase of p% is × (1 + p/100); a decrease of q% is × (1 − q/100). Multiply them.", steps: [`Multipliers: ${N(1 + p / 100)} × ${N(1 - q / 100)} = ${N((1 + p / 100) * (1 - q / 100))}`, `Overall change = (${N((1 + p / 100) * (1 - q / 100))} − 1) × 100 = ${N(ch)}%`, "The two percentages don’t simply add, because the second one is taken from the new price."] }; },
      (c) => { const o = P([200, 400, 500, 800, 1000, 1200]), p = P([10, 20, 25, 50]), q = P([10, 20, 40]); const now = r2(o * (1 + p / 100) * (1 - q / 100));
        return { type: "num", a: o, unit: "mg", q: `A ${c.who}’s dose was increased by ${p}%, and later the new dose was reduced by ${q}%. The dose is now ${N(now)} mg. What was the original dose?`,
          hint: "Write the whole change as one multiplier, then divide.", steps: [`Overall multiplier = ${N(1 + p / 100)} × ${N(1 - q / 100)} = ${N((1 + p / 100) * (1 - q / 100))}`, `Original = ${N(now)} ÷ ${N((1 + p / 100) * (1 - q / 100))} = ${N(o)} mg`] }; },
    ],
    rate: [
      () => { let V, T, D, a; do { V = P([500, 1000, 250, 750]); T = P([2, 4, 5, 6, 8]); D = P([10, 15, 20, 60]); a = (V * D) / (T * 60); } while (!Number.isInteger(a));
        return { type: "num", a, unit: "drops/min", q: `An IV bag of ${V} mL must run over ${T} hours. The giving set has a drop factor of ${D} drops per mL. What drip rate is needed, in drops per minute?`,
          hint: "Drops per minute = total drops ÷ total minutes.", steps: [`Total drops = ${V} × ${D} = ${V * D}`, `Total minutes = ${T} × 60 = ${T * 60}`, `${V * D} ÷ ${T * 60} = ${a} drops per minute`] }; },
      () => { let C1, C2, V2, a; do { C1 = P([10, 20, 25, 50, 100]); C2 = P([1, 2, 4, 5, 8]); V2 = P([50, 100, 200, 250, 500]); a = (C2 * V2) / C1; } while (C2 >= C1 || !Number.isInteger(a * 10));
        return { type: "num", a, unit: "mL", q: `A stock solution is ${C1} mg/mL. You need ${V2} mL of a ${C2} mg/mL solution. How many mL of stock do you need? (Then top up with water.)`,
          hint: "The amount of drug stays the same: C₁ × V₁ = C₂ × V₂.", steps: [`Drug needed = ${C2} × ${V2} = ${C2 * V2} mg`, `Stock volume = ${C2 * V2} ÷ ${C1} = ${N(a)} mL`] }; },
    ],
    index: [
      () => { const r = P([2, 3, 4, 5]), qd = P([2, 3]), p = P([1, 2, 3]), neg = Math.random() < 0.45, base = r ** qd; if (base > 125 && qd === 3) return EXT.index[0]();
        const val = r ** p, a = neg ? 1 / val : val;
        return { type: "num", a, q: `Evaluate ${base}${sup((neg ? "−" : "") + p + "/" + qd)}.${neg ? " (A fraction like 1/8 is fine.)" : ""}`,
          hint: `The bottom of the fraction is a root, the top is a power${neg ? ", and a negative index means ‘one over’" : ""}.`, steps: [`${qd === 2 ? "√" : "∛"}${base} = ${r}`, `${r}${sup(p)} = ${val}`].concat(neg ? [`Negative index: 1/${val}`] : []) }; },
      () => { const b = P([2, 3, 5]); let x, m, k, n; do { x = R(1, 5); m = P([1, 2, 3]); k = R(-3, 3); n = m * x + k; } while (n < 1 || b ** n > 1e6);
        const lhs = m === 1 ? `x ${k ? sgn(k) : ""}`.trim() : `${m}x ${k ? sgn(k) : ""}`.trim();
        return { type: "num", a: x, q: `Solve ${b}<sup>${lhs}</sup> = ${N(b ** n)}.`, hint: `Write ${N(b ** n)} as a power of ${b}, then make the indices equal.`,
          steps: [`${N(b ** n)} = ${b}${sup(n)}`, `So ${lhs} = ${n}`, `x = ${x}`] }; },
    ],
    alg: [
      () => { const g = (a, b) => (b ? g(b, a % b) : Math.abs(a)); let p, q, r, s; do { p = P([2, 3]); r = P([1, 2, 3]); q = nz(-6, 6); s = nz(-6, 6); } while (p * s + q * r === 0 || g(p, q) !== 1 || g(r, s) !== 1);
        const e = poly(p * r, p * s + q * r, q * s), f = (a1, b1) => `(${a1 === 1 ? "" : a1}x ${b1 < 0 ? "− " + -b1 : "+ " + b1})`, right = f(p, q) + f(r, s);
        const same = (a1, b1, a2, b2) => a1 * a2 === p * r && a1 * b2 + b1 * a2 === p * s + q * r && b1 * b2 === q * s; // a distractor must not expand to the same thing
        const wrong = [[p, -q, r, -s], [p, s, r, q], [p * r, q, 1, s], [p, q, r, -s], [r, q, p, s], [p, -s, r, -q]].filter((w) => !same(...w)).map((w) => f(w[0], w[1]) + f(w[2], w[3]));
        return { type: "mc", ...mc(right, wrong), q: `Factorise ${e}.`, hint: "Find two numbers that multiply to a × c and add to b, then split the middle term.",
          steps: [`Check by expanding ${right}: ${poly(p * r, p * s + q * r, q * s)} ✓`] }; },
      () => { const a = P([2, 3, 4]), b = nz(-5, 5), cc = P([1, 2, 3]), d = R(1, 6);
        const res = poly(a * a - cc * cc, 2 * a * b, b * b + d * d), sq = `(${a}x ${b < 0 ? "− " + -b : "+ " + b})²`, df = `(${cc === 1 ? "" : cc}x + ${d})(${cc === 1 ? "" : cc}x − ${d})`;
        const wrong = [poly(a * a - cc * cc, 2 * a * b, b * b - d * d), poly(a * a + cc * cc, 2 * a * b, b * b + d * d), poly(a * a - cc * cc, a * b, b * b + d * d), poly(a * a - cc * cc, 2 * a * b, b * b)];
        return { type: "mc", ...mc(res, wrong), q: `Expand and simplify ${sq} − ${df}.`, hint: "Expand the square fully; the second bracket pair is a difference of two squares. Watch the minus sign.",
          steps: [`${sq} = ${poly(a * a, 2 * a * b, b * b)}`, `${df} = ${poly(cc * cc, 0, -d * d)}`, `Subtract: ${res}`] }; },
    ],
    eq: [
      () => { let a, b, c2, d, x, y, det; do { a = R(1, 5); b = nz(-4, 4); c2 = R(1, 5); d = nz(-4, 4); x = nz(-6, 6); y = nz(-6, 6); det = a * d - b * c2; } while (det === 0);
        const e1 = `${poly(0, a, 0).replace("x", "x")} ${b < 0 ? "− " + (b === -1 ? "" : -b) + "y" : "+ " + (b === 1 ? "" : b) + "y"} = ${N(a * x + b * y)}`, e2 = `${poly(0, c2, 0)} ${d < 0 ? "− " + (d === -1 ? "" : -d) + "y" : "+ " + (d === 1 ? "" : d) + "y"} = ${N(c2 * x + d * y)}`;
        return { type: "num", a: x, q: `Solve the simultaneous equations and give x:<br>${e1}<br>${e2}`, hint: "Multiply one equation so the y terms match, then add or subtract to eliminate y.",
          steps: [`Eliminating y gives (${a}×${d} − ${b}×${c2})x = ${N(a * x * d - c2 * x * b)}`, `x = ${x} (and y = ${y})`, `Check in both equations ✓`] }; },
      () => { const B = P([18.5, 20, 22, 24, 25, 27.5, 30]), h = P([1.5, 1.55, 1.6, 1.65, 1.7, 1.75, 1.8]), m = r1(B * h * h), a = r2(Math.sqrt(m / B));
        return { type: "num", a, dp: 2, unit: "m", q: `BMI = mass ÷ height², with mass in kg and height in metres. A person has a BMI of ${N(B)} and a mass of ${N(m)} kg. How tall are they? (2 decimal places)`,
          hint: "Rearrange: height² = mass ÷ BMI, then square-root.", steps: [`height² = ${N(m)} ÷ ${N(B)} = ${N(r2(m / B * 100) / 100)}`, `height = √${N(r2(m / B * 100) / 100)} ≈ ${N(a)} m`] }; },
    ],
    grad: [
      () => { const m = P([2, -2, 4, -4]), x0 = m * R(-2, 2) || m, y0 = R(-5, 5), pm = -1 / m, c0 = y0 - pm * x0;
        const right = lin(pm, c0), wrong = [lin(m, y0 - m * x0), lin(-pm, y0 + pm * x0), lin(pm, y0), lin(-m, y0 + m * x0)];
        return { type: "mc", ...mc(right, wrong), q: `Which line is perpendicular to y = ${N(m)}x + 1 and passes through (${N(x0)}, ${N(y0)})?`,
          hint: "Perpendicular gradients multiply to −1. Then use the point to find c.", steps: [`Perpendicular gradient = −1 ÷ ${N(m)} = ${N(pm)}`, `${N(y0)} = ${N(pm)} × ${N(x0)} + c, so c = ${N(c0)}`, `${right}`] }; },
      () => { let a, b, c2, d, x; do { a = nz(-4, 4); c2 = nz(-4, 4); x = nz(-6, 6); b = R(-8, 8); } while (a === c2); d = (a - c2) * x + b; const y = a * x + b;
        const ask = Math.random() < 0.5;
        return { type: "num", a: ask ? x : y, q: `The lines ${lin(a, b)} and ${lin(c2, d)} cross at one point. What is the ${ask ? "x" : "y"}-coordinate of that point?`,
          hint: "At the crossing point the y values are equal: set the right-hand sides equal and solve for x.", steps: [`${poly(0, a, b)} = ${poly(0, c2, d)}`, `x = ${x}`, `y = ${N(a)} × ${x} ${sgn(b)} = ${y}`] }; },
    ],
    trig: [
      () => { const h = P([10, 12, 15, 20, 25]), o = R(3, h - 2), a = Math.round(deg(Math.asin(o / h)));
        if (Math.abs(deg(Math.asin(o / h)) % 1 - 0.5) < 0.02) return EXT.trig[0]();
        return { type: "num", a, unit: "°", q: `A ramp is ${h} m long and rises ${o} m. What angle does it make with the ground, to the nearest degree?`,
          hint: "You know the opposite side and the hypotenuse: use sin.", steps: [`sin θ = ${o} ÷ ${h} = ${N(Math.round((o / h) * 10000) / 10000)}`, `θ = sin⁻¹(${N(Math.round((o / h) * 10000) / 10000)}) ≈ ${a}°`] }; },
      () => { const d = P([20, 25, 30, 40, 50]), th = P([25, 30, 35, 40, 50, 55, 60]), e = P([1.5, 1.6, 1.7]), hgt = d * Math.tan((th * Math.PI) / 180) + e, a = r1(hgt);
        if (Math.abs(hgt * 10 % 1 - 0.5) < 0.02) return EXT.trig[1]();
        return { type: "num", a, dp: 1, unit: "m", q: `You stand ${d} m from the base of a hospital. Your eyes are ${N(e)} m above the ground, and the angle of elevation to the roof is ${th}°. How tall is the building? (1 decimal place)`,
          hint: "Find the height above your eyes with tan, then add your eye height.", steps: [`Height above eyes = ${d} × tan ${th}° ≈ ${N(r2(d * Math.tan((th * Math.PI) / 180)))} m`, `Add ${N(e)} m: ≈ ${N(a)} m`] }; },
    ],
    quad: [
      () => { let a, b, cc, D; do { a = P([1, 2, 3]); b = nz(-7, 7); cc = nz(-9, 9); D = b * b - 4 * a * cc; } while (D <= 0 || Number.isInteger(Math.sqrt(D))); const x = (-b + Math.sqrt(D)) / (2 * a), ar = r2(x);
        if (Math.abs(x * 100 % 1 - 0.5) < 0.02) return EXT.quad[0]();
        return { type: "num", a: ar, dp: 2, q: `Solve ${poly(a, b, cc)} = 0. Give the larger solution to 2 decimal places.`, hint: "Use the quadratic formula: x = (−b ± √(b² − 4ac)) ÷ 2a.",
          steps: [`b² − 4ac = ${N(b * b)} − ${N(4 * a * cc)} = ${D}`, `x = (${N(-b)} + √${D}) ÷ ${2 * a}`, `≈ ${N(ar)}`] }; },
      () => { const n = R(2, 9), a = P([1, 1, 4, 9]), k = 2 * Math.sqrt(a) * n;
        return { type: "num", a: k, q: `For what positive value of k does ${a === 1 ? "" : a}x² + kx + ${n * n} = 0 have exactly one solution?`, hint: "Exactly one solution means the discriminant b² − 4ac is zero.",
          steps: [`k² − 4 × ${a} × ${n * n} = 0`, `k² = ${4 * a * n * n}`, `k = ${k}`] }; },
    ],
    exp: [
      () => { const N0 = P([100, 200, 500, 1000]), p = P([5, 8, 10, 12, 15, 20]), T = N0 * P([3, 4, 5, 8, 10]); const t = Math.log(T / N0) / Math.log(1 + p / 100), a = Math.ceil(t - 1e-9);
        if (Math.abs(t - Math.round(t)) < 1e-6) return EXT.exp[0]();
        return { type: "num", a, unit: "hours", q: `A bacterial culture starts with ${N0} cells and grows by ${p}% every hour. After how many whole hours does it first go over ${N(T)} cells?`,
          hint: `Solve ${N0} × ${N(1 + p / 100)}ᵗ > ${N(T)} using logarithms, then round up.`, steps: [`${N(1 + p / 100)}ᵗ > ${N(T / N0)}`, `t > log(${N(T / N0)}) ÷ log(${N(1 + p / 100)}) ≈ ${N(r2(t))}`, `First whole hour: ${a}`] }; },
      () => { const A = P([2, 3, 5, 10]), k = P([1.05, 1.06, 1.08, 1.1, 1.12, 1.15]), B = A * P([2, 3, 4, 5]); const t = Math.log(B / A) / Math.log(k), a = r2(t);
        if (Math.abs(t * 100 % 1 - 0.5) < 0.02) return EXT.exp[1]();
        return { type: "num", a, dp: 2, q: `Solve ${A} × ${N(k)}ᵗ = ${B}. Give t to 2 decimal places.`, hint: "Divide both sides first, then take logs of both sides.",
          steps: [`${N(k)}ᵗ = ${N(B / A)}`, `t = log(${N(B / A)}) ÷ log(${N(k)})`, `t ≈ ${N(a)}`] }; },
    ],
    stats: [
      () => { const T = P([120, 150, 200, 240]), s = Math.round(T * P([0.4, 0.5, 0.6])), both = R(10, Math.min(60, s - 5)), other = R(10, Math.min(60, T - s - 5)), a = r2(both / (both + other));
        if (Math.abs((both / (both + other)) * 100 % 1 - 0.5) < 0.02) return EXT.stats[0]();
        return { type: "num", a, dp: 2, q: `Of ${T} students, ${s} play sport. ${both} of the sport players also play music, and ${other} students who don’t play sport play music. A student is picked who plays music. What is the probability they also play sport? (2 decimal places, or a fraction)`,
          hint: "‘Given they play music’ means the music players are now the whole group.", steps: [`Music players = ${both} + ${other} = ${both + other}`, `P(sport | music) = ${both} ÷ ${both + other} ≈ ${N(a)}`] }; },
      () => { const p = P([0.6, 0.7, 0.75, 0.8, 0.85, 0.9]), n = P([2, 3, 4]), v = (1 - (1 - p) ** n) * 100, a = r1(v);
        if (Math.abs(v * 10 % 1 - 0.5) < 0.02) return EXT.stats[1]();
        return { type: "num", a, dp: 1, unit: "%", q: `A rapid test picks up an infection ${N(p * 100)}% of the time. If a person with the infection takes ${n} independent tests, what is the chance at least one is positive? (as a %, 1 decimal place)`,
          hint: "‘At least one’ = 1 − P(none). Multiply the chances of each test missing it.", steps: [`P(one test misses) = ${N(r2(1 - p))}`, `P(all ${n} miss) = ${N(r2(1 - p))}${sup(n)} = ${N(Math.round((1 - p) ** n * 1e6) / 1e6)}`, `At least one = 1 − that ≈ ${N(a)}%`] }; },
    ],
  };
  Object.keys(EXT).forEach((k) => { const base = G[k]; G[k] = (l, c) => (l >= 4 ? EXT[k][Math.min(l, 5) - 4](c) : base(l, c)); });

  function check(q, input) {
    if (q.type === "mc") return input === q.a;
    const s = String(input || "").replace(/[−–]/g, "-").replace(/[^0-9.\-\/]/g, "");
    let v;
    if (/^-?\d+(\.\d+)?\/-?\d+(\.\d+)?$/.test(s)) { const [x, y] = s.split("/").map(Number); v = y ? x / y : NaN; }
    else if (/^-?(\d+\.?\d*|\.\d+)$/.test(s)) v = Number(s);
    else return false;
    if (q.dp === 1) return Math.abs(v - q.a) <= 0.051;
    if (q.dp === 2) return Math.abs(v - q.a) <= 0.0051;
    return Math.abs(v - q.a) <= 1e-6 * Math.max(1, Math.abs(q.a));
  }

  window.MathGen = { G, ctx, check, N };
})();
