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
          steps: [`${a}x − ${c === 1 ? "" : c}x = ${N(d)} ${sgn(-b)}`, `${a - c}x = ${N(d - b)}`, `x = ${N(d - b)} ÷ ${a - c} = ${N(x)}`] };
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

  function check(q, input) {
    if (q.type === "mc") return input === q.a;
    const s = String(input || "").replace(/[−–]/g, "-").replace(/[^0-9.\-\/]/g, "");
    let v;
    if (/^-?\d+(\.\d+)?\/-?\d+(\.\d+)?$/.test(s)) { const [x, y] = s.split("/").map(Number); v = y ? x / y : NaN; }
    else if (/^-?(\d+\.?\d*|\.\d+)$/.test(s)) v = Number(s);
    else return false;
    if (q.dp === 1) return Math.abs(v - q.a) <= 0.051;
    return Math.abs(v - q.a) <= 1e-6 * Math.max(1, Math.abs(q.a));
  }

  window.MathGen = { G, ctx, check, N };
})();
