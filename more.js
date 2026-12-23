/* More questions, so practice doesn't feel like the same few questions on repeat.
   Extra maths templates (levels 1–5) for every Maths skill, plus extra items pushed into the English, UCAT and Science banks.
   Pure data and generators: no page state. Loaded after mathgen.js and content.js, before the app script. */
(function () {
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const P = (a) => a[R(0, a.length - 1)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const N = (n) => { const v = Math.round(n * 1e6) / 1e6; return (v < 0 ? "−" : "") + Math.abs(v).toLocaleString("en-AU", { maximumFractionDigits: 6 }); };
  const r1 = (n) => Math.round(n * 10) / 10, r2 = (n) => Math.round(n * 100) / 100;
  const sup = (e) => `<sup>${e < 0 ? "−" + Math.abs(e) : e}</sup>`;
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const mc = (right, wrong) => { const o = shuffle([right, ...[...new Set(wrong.map(String))].filter((w) => w !== String(right)).slice(0, 3)]); return { type: "mc", opts: o, a: o.indexOf(right) }; };
  const sg = (n) => (n < 0 ? "− " + N(-n) : "+ " + N(n));
  const lin = (a, b) => `${a === 1 ? "" : a === -1 ? "−" : N(a)}x ${sg(b)}`;
  const NAMES = ["Ari", "Bea", "Cal", "Dev", "Eli", "Fay", "Gus", "Hana", "Isla", "Jai", "Kim", "Leo", "Maya", "Nina", "Omar", "Priya", "Quinn", "Rosa"];
  const TRIP = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [20, 21, 29], [9, 40, 41]];
  const rad = (d) => (d * Math.PI) / 180, deg = (r) => (r * 180) / Math.PI;

  /* Each entry: [lowest level, highest level, generator(ctx)] */
  const MATH = {
    pct: [
      [1, 2, (c) => { const n = P([20, 40, 50, 60, 80]), p = P([10, 20, 25, 50, 75].filter((x) => (n * x) % 100 === 0)), a = (n * p) / 100;
        return { type: "num", a, q: `A ward has ${n} beds and ${p}% of them are occupied. How many beds are occupied?`, hint: `Find ${p}% of ${n}: divide by 100, then multiply by ${p}.`, steps: [`${p}% = ${N(p / 100)}`, `${N(p / 100)} × ${n} = ${a} beds`] }; }],
      [1, 3, (c) => { const n = P([20, 25, 40, 50]), x = R(1, n - 1), a = (x / n) * 100; if (!Number.isInteger(a)) return null;
        return { type: "num", a, unit: "%", q: `${x} out of ${n} ${c.whos} in a trial felt better after a week. What percentage is that?`, hint: "Fraction → percentage: divide, then multiply by 100.", steps: [`${x} ÷ ${n} = ${N(x / n)}`, `${N(x / n)} × 100 = ${a}%`] }; }],
      [2, 3, () => { const pr = P([40, 60, 80, 120, 160, 200, 240]), p = P([10, 15, 20, 25, 30]), a = pr * (1 - p / 100); if (!Number.isInteger(a)) return null;
        return { type: "num", a, unit: "$", q: `A blood pressure monitor costs $${pr}. It's on sale for ${p}% off. What is the sale price, in dollars?`, hint: `${p}% off means you pay ${100 - p}%.`, steps: [`You pay ${100 - p}% = ${N(1 - p / 100)}`, `${N(1 - p / 100)} × ${pr} = $${a}`] }; }],
      [3, 4, () => { const a0 = R(4, 9) * 20, up = R(1, 9) * 5 + R(1, 4), b = a0 + up, a = Math.round((up * 1000) / a0) / 10;
        return { type: "num", a, dp: 1, unit: "%", q: `A clinic saw ${a0} patients in May and ${b} in June. What is the percentage increase? Round to 1 decimal place.`, hint: "Increase ÷ starting value × 100.", steps: [`Increase = ${b} − ${a0} = ${up}`, `${up} ÷ ${a0} × 100 = ${N(r2((up / a0) * 100))}…`, `≈ ${N(a)}%`] }; }],
      [4, 5, () => { const v = P([100, 250, 500, 1000]), p = P([0.9, 5, 10, 20]), a = (p * v) / 100, what = p === 0.9 ? "saline (sodium chloride)" : "glucose";
        return { type: "num", a, unit: "g", q: `How many grams of ${what === "glucose" ? "glucose" : "salt"} are in ${v} mL of ${N(p)}% w/v ${what} solution?`, hint: "w/v means grams per 100 mL.", steps: [`${N(p)}% w/v = ${N(p)} g in every 100 mL`, `${v} mL is ${N(v / 100)} lots of 100 mL`, `${N(p)} × ${N(v / 100)} = ${N(a)} g`] }; }],
      [5, 5, () => { const g = P([5, 10, 20, 25, 50]), v = P([200, 250, 500, 1000]), a = (g / v) * 100;
        return { type: "num", a, unit: "%", q: `A pharmacist dissolves ${g} g of glucose and makes the solution up to ${v} mL. What is its concentration as a % w/v?`, hint: "% w/v = grams in 100 mL.", steps: [`${g} g in ${v} mL`, `In 100 mL: ${g} × 100 ÷ ${v} = ${N(a)} g`, `So ${N(a)}% w/v`] }; }],
    ],
    rate: [
      [1, 2, () => { const r = P([25, 40, 50, 60, 75, 80, 100, 125]), h = R(2, 8), a = r * h;
        return { type: "num", a, unit: "mL", q: `A drip runs at ${r} mL per hour. How much fluid goes in over ${h} hours?`, hint: "Rate × time.", steps: [`${r} × ${h} = ${a} mL`] }; }],
      [2, 3, () => { const per = P([2, 3]), times = P([2, 3]), d = per * times, days = R(5, 14), n = d * days;
        return { type: "num", a: days, unit: "days", q: `A prescription says ${per} tablets, ${times} times a day. A pack holds ${n} tablets. How many days will it last?`, hint: "Tablets per day first.", steps: [`${per} × ${times} = ${d} tablets a day`, `${n} ÷ ${d} = ${days} days`] }; }],
      [2, 4, () => { const k = P([["mg", "micrograms", 1000], ["g", "mg", 1000], ["L", "mL", 1000]]), v = P([0.25, 0.5, 0.125, 1.5, 2.4, 0.05, 0.075]), a = v * k[2];
        return { type: "num", a, unit: k[1], q: `Convert ${N(v)} ${k[0]} to ${k[1]}.`, hint: `1 ${k[0]} = 1000 ${k[1]}. Bigger unit → smaller unit: multiply.`, steps: [`${N(v)} × 1000 = ${N(a)} ${k[1]}`] }; }],
      [3, 4, () => { const h = P([4, 5, 6, 8, 10, 12]), a = R(5, 25) * 5, v = a * h;
        return { type: "num", a, unit: "mL/h", q: `${v} mL of fluid must go in over ${h} hours. What pump rate should be set, in mL per hour?`, hint: "Volume ÷ time.", steps: [`${v} ÷ ${h} = ${a} mL/h`] }; }],
      [4, 5, (c) => { const w = R(Math.ceil(c.wt[0] / 5), Math.floor(c.wt[1] / 5)) * 2, per = P([15, 20, 30, 45]), doses = 3, a = (w * per) / doses; if (!Number.isInteger(a)) return null;
        return { type: "num", a, unit: "mg", q: `A ${c.who} weighing ${w} kg needs ${per} mg/kg/day of ${c.med}, split into ${doses} equal doses. How many mg is each dose?`, hint: "Daily total first, then share it out.", steps: [`Daily: ${w} × ${per} = ${w * per} mg`, `Each dose: ${w * per} ÷ ${doses} = ${N(a)} mg`] }; }],
      [5, 5, () => { const have = P([125, 250]), per = P([5]), want = P([100, 150, 200, 300, 375, 400, 500]), a = (want / have) * per;
        return { type: "num", a, unit: "mL", q: `A liquid medicine contains ${have} mg in every ${per} mL. The dose is ${want} mg. How many mL should be given?`, hint: "Volume = (dose wanted ÷ strength you have) × volume it comes in.", steps: [`${want} ÷ ${have} = ${N(want / have)}`, `${N(want / have)} × ${per} mL = ${N(a)} mL`] }; }],
    ],
    index: [
      [1, 2, () => { const b = R(2, 5), e = R(2, b === 2 ? 6 : 4), a = b ** e;
        return { type: "num", a, q: `What is ${b}${sup(e)} as a number?`, hint: `${b}${sup(e)} means ${b} multiplied by itself ${e} times.`, steps: [`${Array(e).fill(b).join(" × ")} = ${a}`] }; }],
      [2, 3, () => { const m = R(2, 9), n = R(2, 9), div = Math.random() < 0.5; if (div && m <= n) return null; const a = div ? m - n : m + n;
        return { type: "num", a, q: `x${sup(m)} ${div ? "÷" : "×"} x${sup(n)} = x<sup>?</sup>`, hint: div ? "Dividing: subtract the powers." : "Multiplying: add the powers.", steps: [`${m} ${div ? "−" : "+"} ${n} = ${a}`, `So x${sup(a)}`] }; }],
      [3, 4, () => { const it = P([["A red blood cell is about", 8, -6, "m wide"], ["A bacterium is about", 2, -6, "m long"], ["A virus is about", 1, -7, "m across"], ["The body has about", 3, 13, "cells"], ["A drop of blood holds about", 5, 6, "red blood cells per microlitre"], ["A human hair is about", 7, -5, "m thick"]]);
        const v = it[2] < 0 ? "0." + "0".repeat(-it[2] - 1) + it[1] : String(it[1]) + "0".repeat(it[2]);
        return { type: "num", a: it[2], q: `${it[0]} ${Number(v) >= 10000 ? v.replace(/\B(?=(\d{3})+(?!\d))/g, ",") : v} ${it[3]}. Written in scientific notation that's ${it[1]} × 10<sup>?</sup>. What is the power?`, hint: "Count how many places the decimal point moves to sit just after the first non-zero digit. Moving right → negative power.", steps: [`The point moves ${Math.abs(it[2])} places ${it[2] < 0 ? "right" : "left"}`, `So ${it[1]} × 10${sup(it[2])}`] }; }],
      [4, 5, () => { const m = R(2, 5), n = R(2, 4), k = R(1, 6), a = m * n + k;
        return { type: "num", a, q: `Simplify (x${sup(m)})${sup(n)} × x${sup(k)} = x<sup>?</sup>`, hint: "Power of a power: multiply. Then multiplying: add.", steps: [`(x${sup(m)})${sup(n)} = x${sup(m * n)}`, `x${sup(m * n)} × x${sup(k)} = x${sup(a)}`] }; }],
      [5, 5, () => { const a1 = P([2, 3, 4, 5, 6, 8]), e1 = R(3, 8), a2 = P([2, 3, 4, 5]), e2 = -R(1, 5); let m = a1 * a2, e = e1 + e2; if (m >= 10) { m = m / 10; e += 1; }
        return { type: "num", a: e, q: `(${a1} × 10${sup(e1)}) × (${a2} × 10${sup(e2)}) = ${N(m)} × 10<sup>?</sup> in scientific notation. What is the power?`, hint: "Multiply the numbers, add the powers, then fix it so the front number is between 1 and 10.", steps: [`${a1} × ${a2} = ${a1 * a2}`, `10${sup(e1)} × 10${sup(e2)} = 10${sup(e1 + e2)}`, a1 * a2 >= 10 ? `${a1 * a2} = ${N(m)} × 10, so add 1 to the power: 10${sup(e)}` : `Already between 1 and 10, so 10${sup(e)}`] }; }],
    ],
    alg: [
      [1, 2, () => { const a = R(2, 9), b = R(1, 20), x = R(2, 9), v = a * x + b;
        return { type: "num", a: v, q: `If x = ${x}, what is ${a}x + ${b}?`, hint: `Replace x with ${x}: ${a} × ${x} first.`, steps: [`${a} × ${x} = ${a * x}`, `${a * x} + ${b} = ${v}`] }; }],
      [1, 3, () => { const a = R(2, 9), b = R(1, 8), c = R(1, a - 1), d = R(1, 8), x = a - c, y = b + d;
        return { ...mc(`${x === 1 ? "" : x}x + ${y}y`, [`${a + c}x + ${y}y`, `${x}x + ${b - d < 0 ? d - b : b - d}y`, `${x + y}xy`, `${a + c}x + ${b + d + 1}y`]), q: `Simplify ${a}x + ${b}y − ${c}x + ${d}y`, hint: "Collect the x terms together and the y terms together.", steps: [`x terms: ${a}x − ${c}x = ${x}x`, `y terms: ${b}y + ${d}y = ${y}y`] }; }],
      [2, 3, () => { const k = R(2, 6), p = R(2, 9), q = R(1, 9);
        return { ...mc(`${k * p}x − ${k * q}`, [`${k * p}x − ${q}`, `${p + k}x − ${k * q}`, `${k * p}x + ${k * q}`, `${p}x − ${k * q}`]), q: `Expand ${k}(${p}x − ${q})`, hint: "Multiply the outside number by both terms inside the brackets.", steps: [`${k} × ${p}x = ${k * p}x`, `${k} × −${q} = −${k * q}`] }; }],
      [3, 4, () => { const a = R(-7, 9) || 2, b = R(-7, 9) || -3; if (a === -b) return null; const s = a + b, p = a * b, f = (k) => (k > 0 ? `(x + ${k})` : `(x − ${-k})`);
        const ex = (S, Pd) => `x² ${sg(S).replace("+ 1x", "+ x")}x ${sg(Pd)}`.replace(/ \+ 0x| − 0x/, "").replace("+ 1x", "+ x").replace("− 1x", "− x");
        return { ...mc(ex(s, p), [ex(s, -p), ex(-s, p), ex(a * b, s), ex(s + 1, p)]), q: `Expand ${f(a)}${f(b)}`, hint: "Multiply every term in the first bracket by every term in the second (FOIL).", steps: [`x × x = x²`, `x × ${N(b)} + ${N(a)} × x = ${N(s)}x`, `${N(a)} × ${N(b)} = ${N(p)}`] }; }],
      [4, 5, () => { const T = P([["v = u + at", "t", "t = (v − u) ÷ a", ["t = v − u − a", "t = (v + u) ÷ a", "t = a(v − u)"]], ["P = 2l + 2w", "w", "w = (P − 2l) ÷ 2", ["w = P − 2l", "w = (P + 2l) ÷ 2", "w = 2(P − l)"]], ["BMI = m ÷ h²", "m", "m = BMI × h²", ["m = BMI ÷ h²", "m = h² ÷ BMI", "m = BMI − h²"]], ["C = (5 ÷ 9)(F − 32)", "F", "F = (9 ÷ 5)C + 32", ["F = (5 ÷ 9)C + 32", "F = (9 ÷ 5)(C + 32)", "F = (9 ÷ 5)C − 32"]], ["y = mx + c", "x", "x = (y − c) ÷ m", ["x = y − c ÷ m", "x = (y + c) ÷ m", "x = m(y − c)"]], ["A = πr²", "r", "r = √(A ÷ π)", ["r = A ÷ π", "r = √A ÷ π²", "r = (A ÷ π)²"]]]);
        return { ...mc(T[2], T[3]), q: `Make ${T[1]} the subject of ${T[0]}`, hint: "Undo operations in reverse order, doing the same to both sides.", steps: [`Answer: ${T[2]}`, "Check by putting simple numbers in both versions."] }; }],
      [5, 5, () => { const k = R(2, 9), t = P([["(x² − K) ÷ (x − k)", "x + k", ["x − k", "x² + k", "x"], (k) => k * k, "x² − k² is a difference of squares: (x − k)(x + k)."], ["(x² + 2kx + K) ÷ (x + k)", "x + k", ["x − k", "x + 2k", "2x + k"], (k) => k * k, "x² + 2kx + k² = (x + k)²."], ["(x² − kx) ÷ x", "x − k", ["x + k", "x² − k", "−k"], () => 0, "Take x out as a common factor: x(x − k)."]]);
        const K = t[3](k), sub = (s) => s.replace(/2k/g, String(2 * k)).replace(/K/g, String(K)).replace(/k/g, String(k));
        return { ...mc(sub(t[1]), t[2].map(sub)), q: `Simplify ${sub(t[0])}`, hint: "Factorise the top first, then cancel the common bracket.", steps: [sub(t[4]), `Cancel to get ${sub(t[1])}`] }; }],
    ],
    eq: [
      [1, 2, () => { const x = R(2, 15), a = R(2, 9), b = a * x, kind = R(0, 1);
        return kind ? { type: "num", a: x, q: `Solve ${a}x = ${b}`, hint: `Divide both sides by ${a}.`, steps: [`x = ${b} ÷ ${a} = ${x}`] } : { type: "num", a: x, q: `Solve x + ${a * 3} = ${x + a * 3}`, hint: `Subtract ${a * 3} from both sides.`, steps: [`x = ${x + a * 3} − ${a * 3} = ${x}`] }; }],
      [2, 3, () => { const base = P([20, 25, 30, 40, 50]), per = P([15, 20, 25, 35, 40]), n = R(2, 9), T = base + per * n;
        return { type: "num", a: n, q: `A physio charges a $${base} booking fee plus $${per} per session. A family paid $${T} in total. How many sessions was that?`, hint: `Write it as ${base} + ${per}n = ${T}.`, steps: [`${per}n = ${T} − ${base} = ${T - base}`, `n = ${T - base} ÷ ${per} = ${n}`] }; }],
      [3, 4, () => { const x = R(2, 12), a = R(3, 7), b = R(1, a - 1), p = R(1, 6), q = a * (x - p) - b * x; if (q === 0) return null;
        return { type: "num", a: x, q: `Solve ${a}(x − ${p}) = ${b === 1 ? "" : b}x ${sg(q)}`, hint: "Expand the bracket, then get the x terms on one side.", steps: [`${a}x − ${a * p} = ${b}x ${sg(q)}`, `${a - b}x = ${q + a * p}`, `x = ${x}`] }; }],
      [4, 5, () => { const [m, n] = P([[2, 3], [3, 4], [2, 5], [4, 6], [3, 5], [5, 10]]), L = (m * n) / gcd(m, n), x = L * R(1, 4), k = x / m + x / n;
        return { type: "num", a: x, q: `Solve x/${m} + x/${n} = ${N(k)}`, hint: `Multiply everything by ${L} to clear the fractions.`, steps: [`× ${L}: ${L / m}x + ${L / n}x = ${N(k * L)}`, `${L / m + L / n}x = ${N(k * L)}`, `x = ${x}`] }; }],
      [5, 5, () => { const a = R(2, 5), x0 = P([-4, -3, -2, -1, 1, 2, 3, 4, 5, 6]), c = R(1, 15), d = c - a * x0, lt = Math.random() < 0.5;
        const right = `x ${lt ? ">" : "<"} ${N(x0)}`;
        return { ...mc(right, [`x ${lt ? "<" : ">"} ${N(x0)}`, `x ${lt ? ">" : "<"} ${N(-x0)}`, `x ${lt ? "<" : ">"} ${N(-x0)}`]), q: `Solve ${c} − ${a}x ${lt ? "<" : ">"} ${N(d)}`, hint: "When you divide by a negative number, flip the inequality sign.", steps: [`−${a}x ${lt ? "<" : ">"} ${N(d)} − ${c} = ${N(d - c)}`, `Divide by −${a} and flip: x ${lt ? ">" : "<"} ${N(x0)}`] }; }],
    ],
    grad: [
      [1, 2, () => { const m = R(-4, 5) || 2, c = R(-6, 9), x = R(1, 6), y = m * x + c;
        return { type: "num", a: y, q: `On the line y = ${lin(m, c)}, what is y when x = ${x}?`, hint: `Substitute x = ${x}.`, steps: [`y = ${N(m)} × ${x} ${sg(c)} = ${N(y)}`] }; }],
      [2, 3, () => { const x1 = R(-6, 6), x2 = x1 + 2 * R(1, 5), y1 = R(-6, 6), y2 = R(-6, 6), a = (x1 + x2) / 2, b = (y1 + y2) / 2, ask = Math.random() < 0.5 ? "x" : "y";
        return { type: "num", a: ask === "x" ? a : b, q: `What is the ${ask}-coordinate of the midpoint of (${N(x1)}, ${N(y1)}) and (${N(x2)}, ${N(y2)})?`, hint: "Midpoint = the average of the coordinates.", steps: [`(${N(ask === "x" ? x1 : y1)} + ${N(ask === "x" ? x2 : y2)}) ÷ 2 = ${N(ask === "x" ? a : b)}`] }; }],
      [3, 5, () => { const [p, q, h] = P(TRIP), k = P([1, 1, 2]), x1 = R(-5, 5), y1 = R(-5, 5), sx = P([1, -1]), sy = P([1, -1]), x2 = x1 + sx * p * k, y2 = y1 + sy * q * k;
        return { type: "num", a: h * k, q: `How far apart are the points (${N(x1)}, ${N(y1)}) and (${N(x2)}, ${N(y2)})?`, hint: "Distance = √(change in x² + change in y²).", steps: [`Change in x = ${p * k}, change in y = ${q * k}`, `√(${p * k}² + ${q * k}²) = √${(p * k) ** 2 + (q * k) ** 2} = ${h * k}`] }; }],
      [4, 5, () => { const m = R(-4, 4) || 3, c = R(-5, 5), a = R(-4, 4), b = R(-6, 8), ci = b - m * a;
        return { type: "num", a: ci, q: `A line is parallel to y = ${lin(m, c)} and passes through (${N(a)}, ${N(b)}). What is its y-intercept?`, hint: "Parallel lines have the same gradient. Put the point into y = mx + c.", steps: [`Gradient = ${N(m)}`, `${N(b)} = ${N(m)} × ${N(a)} + c`, `c = ${N(ci)}`] }; }],
    ],
    trig: [
      [1, 2, () => { const [a, b, h] = P(TRIP);
        return { type: "num", a: h, unit: "cm", q: `A right-angled triangle has shorter sides ${a} cm and ${b} cm. How long is the hypotenuse?`, hint: "c² = a² + b²", steps: [`${a}² + ${b}² = ${a * a} + ${b * b} = ${h * h}`, `√${h * h} = ${h} cm`] }; }],
      [2, 3, () => { const [a, b, h] = P(TRIP), give = R(0, 1), known = give ? a : b, ans = give ? b : a;
        return { type: "num", a: ans, unit: "m", q: `A ${h} m ladder leans against a wall. Its foot is ${known} m from the wall. How high up the wall does it reach?`, hint: "The ladder is the hypotenuse. a² = c² − b²", steps: [`${h}² − ${known}² = ${h * h} − ${known * known} = ${ans * ans}`, `√${ans * ans} = ${ans} m`] }; }],
      [3, 4, () => { const H = R(5, 20), t = P([20, 25, 30, 35, 40, 50, 55, 65]), f = P(["sin", "cos"]), a = r1(H * (f === "sin" ? Math.sin(rad(t)) : Math.cos(rad(t))));
        return { type: "num", a, dp: 1, unit: "cm", calc: true, q: `In a right-angled triangle the hypotenuse is ${H} cm and one angle is ${t}°. How long is the side ${f === "sin" ? "opposite" : "next to (adjacent to)"} that angle? Round to 1 decimal place.`, hint: f === "sin" ? "SOH: opposite = hypotenuse × sin θ" : "CAH: adjacent = hypotenuse × cos θ", steps: [`${f === "sin" ? "opposite" : "adjacent"} = ${H} × ${f} ${t}°`, `= ${N(r2(H * (f === "sin" ? Math.sin(rad(t)) : Math.cos(rad(t)))))}… ≈ ${N(a)} cm`] }; }],
      [4, 5, () => { const rise = P([1, 1.2, 1.5, 0.8, 2]), run = P([6, 8, 10, 12, 14]), a = r1(deg(Math.atan(rise / run)));
        return { type: "num", a, dp: 1, unit: "°", calc: true, q: `A wheelchair ramp rises ${N(rise)} m over a horizontal distance of ${run} m. What angle does it make with the ground? Round to 1 decimal place.`, hint: "TOA: tan θ = opposite ÷ adjacent, so θ = tan⁻¹(rise ÷ run).", steps: [`tan θ = ${N(rise)} ÷ ${run} = ${N(r2(rise / run * 1000) / 1000)}`, `θ = tan⁻¹(…) ≈ ${N(a)}°`] }; }],
      [5, 5, () => { const a = R(5, 15), b = R(5, 15), C = P([30, 40, 50, 60, 70, 110, 120]), ar = r1(0.5 * a * b * Math.sin(rad(C)));
        return { type: "num", a: ar, dp: 1, unit: "cm²", calc: true, q: `Two sides of a triangle are ${a} cm and ${b} cm, with an angle of ${C}° between them. What is its area? Round to 1 decimal place.`, hint: "Area = ½ab sin C", steps: [`½ × ${a} × ${b} × sin ${C}°`, `= ${a * b / 2} × ${N(r2(Math.sin(rad(C)) * 1000) / 1000)} ≈ ${N(ar)} cm²`] }; }],
    ],
    quad: [
      [1, 2, () => { const b = R(-6, 6), c = R(-9, 9), x = R(-4, 5), v = x * x + b * x + c;
        return { type: "num", a: v, q: `What is x² ${sg(b)}x ${sg(c)} when x = ${N(x)}?`.replace(" + 0x", "").replace(" − 0x", ""), hint: "Square x first (a negative squared is positive), then the rest.", steps: [`(${N(x)})² = ${x * x}`, `${N(b)} × ${N(x)} = ${N(b * x)}`, `${x * x} ${sg(b * x)} ${sg(c)} = ${N(v)}`] }; }],
      [2, 3, () => { const r = R(2, 15), k = r * r, m = P([1, 2, 3]);
        return { type: "num", a: r, q: m === 1 ? `Solve x² = ${k}. Give the positive solution.` : `Solve ${m}x² = ${m * k}. Give the positive solution.`, hint: "Get x² on its own, then square-root. (There's also a negative solution.)", steps: [m === 1 ? `x² = ${k}` : `x² = ${m * k} ÷ ${m} = ${k}`, `x = ±${r}; positive: ${r}`] }; }],
      [3, 4, () => { const a = R(-8, 8) || 1, b = R(-8, 8) || -2; if (a === b) return null; const f = (k) => (k > 0 ? `(x − ${k})` : `(x + ${-k})`), pair = (p, q) => `x = ${N(Math.min(p, q))} or x = ${N(Math.max(p, q))}`;
        return { ...mc(pair(a, b), [pair(-a, -b), pair(a, -b), pair(-a, b)]), q: `Solve ${f(a)}${f(b)} = 0`, hint: "If two things multiply to 0, one of them must be 0.", steps: [`${f(a).slice(1, -1)} = 0 → x = ${N(a)}`, `${f(b).slice(1, -1)} = 0 → x = ${N(b)}`] }; }],
      [4, 5, () => { const a = P([1, 2, -1, 3]), h = R(-5, 5), b = -2 * a * h, c = R(-9, 9), A = a === 1 ? "" : a === -1 ? "−" : a;
        return { type: "num", a: h, q: `What is the axis of symmetry of y = ${A}x² ${sg(b)}x ${sg(c)}? Give x = ?`.replace(" + 0x", "").replace(" − 0x", ""), hint: "x = −b ÷ 2a", steps: [`a = ${a}, b = ${N(b)}`, `x = −(${N(b)}) ÷ (2 × ${a}) = ${N(h)}`] }; }],
      [5, 5, () => { const h = R(-5, 5), b = -2 * h, c = R(-10, 12), k = c - h * h;
        return { type: "num", a: k, q: `What is the minimum value (the y-value of the turning point) of y = x² ${sg(b)}x ${sg(c)}?`.replace(" + 0x", "").replace(" − 0x", ""), hint: "Find the turning point's x with x = −b ÷ 2a, then substitute it in.", steps: [`x = −(${N(b)}) ÷ 2 = ${N(h)}`, `y = (${N(h)})² ${sg(b)} × ${N(h)} ${sg(c)} = ${N(k)}`] }; }],
    ],
    exp: [
      [1, 2, () => { const a = P([3, 5, 10, 20, 50, 100]), n = R(2, 4), v = a * 2 ** n;
        return { type: "num", a: v, q: `A culture starts with ${a} bacteria and doubles every hour. How many are there after ${n} hours?`, hint: "Double it once for each hour.", steps: [`${a} × 2${sup(n)} = ${a} × ${2 ** n} = ${v}`] }; }],
      [2, 3, () => { const hl = P([4, 6, 8, 12]), n = R(2, 4), d = 2 ** n * R(5, 25), v = d / 2 ** n;
        return { type: "num", a: v, unit: "mg", q: `A medicine has a half-life of ${hl} hours. A patient has ${d} mg in their blood. How much is left after ${hl * n} hours?`, hint: `${hl * n} hours is ${n} half-lives. Halve it ${n} times.`, steps: [`${hl * n} ÷ ${hl} = ${n} half-lives`, `${d} ÷ 2${sup(n)} = ${d} ÷ ${2 ** n} = ${N(v)} mg`] }; }],
      [3, 4, () => { const a = P([1000, 2000, 5000, 1200, 800]), p = P([5, 8, 10, 12, 20]), n = R(2, 4), v = Math.round(a * (1 + p / 100) ** n);
        return { type: "num", a: v, calc: true, q: `A town of ${a.toLocaleString("en-AU")} people grows by ${p}% a year. What is its population after ${n} years, to the nearest whole person?`, hint: `Each year multiply by ${N(1 + p / 100)}.`, steps: [`${a} × ${N(1 + p / 100)}${sup(n)}`, `= ${N(r2(a * (1 + p / 100) ** n))} ≈ ${v.toLocaleString("en-AU")}`] }; }],
      [4, 5, () => { const t = P([10, 15, 20, 30]), k = R(5, 12), M = 2 ** k, a = (k * t) / 60; if ((k * t) % 30) return null;
        return { type: "num", a, unit: "hours", q: `One bacterium doubles every ${t} minutes. How many hours until there are ${M.toLocaleString("en-AU")} of them?`, hint: `${M.toLocaleString("en-AU")} = 2${sup(k)}. Count the doublings.`, steps: [`${M} = 2${sup(k)}, so ${k} doublings`, `${k} × ${t} min = ${k * t} min = ${N(a)} hours`] }; }],
      [5, 5, () => { const hl = P([2, 3, 5, 6, 8]), start = 100, pct = P([25, 12.5, 6.25]), n = Math.round(Math.log2(start / pct)), a = n * hl;
        return { type: "num", a, unit: "hours", q: `A tracer used in a scan has a half-life of ${hl} hours. How long until only ${N(pct)}% of it is left?`, hint: "100% → 50% → 25% → … count the halvings.", steps: [`${N(pct)}% = 100% ÷ 2${sup(n)}, so ${n} half-lives`, `${n} × ${hl} = ${a} hours`] }; }],
    ],
    stats: [
      [1, 2, () => { const xs = Array.from({ length: 5 }, () => R(50, 100)), s = xs.reduce((a, b) => a + b, 0); if (s % 5) xs[4] += 5 - (s % 5); const m = xs.reduce((a, b) => a + b, 0) / 5;
        return { type: "num", a: m, unit: "bpm", q: `Five resting heart rates: ${xs.join(", ")} bpm. What is the mean?`, hint: "Add them up, divide by how many there are.", steps: [`Total = ${xs.reduce((a, b) => a + b, 0)}`, `÷ 5 = ${N(m)} bpm`] }; }],
      [2, 3, () => { const xs = Array.from({ length: 6 }, () => R(3, 12) * 5), s = xs.slice().sort((a, b) => a - b), md = (s[2] + s[3]) / 2;
        return { type: "num", a: md, unit: "min", q: `Minutes of exercise over six days: ${xs.join(", ")}. What is the median?`, hint: "Sort them. With an even count, the median is halfway between the middle two.", steps: [`Sorted: ${s.join(", ")}`, `(${s[2]} + ${s[3]}) ÷ 2 = ${N(md)}`] }; }],
      [3, 4, () => { const n = R(4, 7), m = R(60, 85), xs = Array.from({ length: n - 1 }, () => m + R(-12, 12)), miss = m * n - xs.reduce((a, b) => a + b, 0); if (miss < 0 || miss > 100) return null;
        return { type: "num", a: miss, q: `Harshi's mean score on ${n} quizzes is ${m}. The first ${n - 1} were ${xs.join(", ")}. What was the last one?`, hint: "Mean × count = total. Subtract the ones you know.", steps: [`Total = ${m} × ${n} = ${m * n}`, `Known = ${xs.reduce((a, b) => a + b, 0)}`, `Last = ${miss}`] }; }],
      [4, 5, () => { const a = R(8, 30), b = R(8, 30), c = R(8, 30), d = R(8, 30), ask = P(["givenV", "givenNot"]);
        const table = { cap: "Survey of students", head: ["", "Got the flu", "Didn't", "Total"], rows: [["Vaccinated", a, b, a + b], ["Not vaccinated", c, d, c + d], ["Total", a + c, b + d, a + b + c + d]] };
        const num = ask === "givenV" ? a : c, den = ask === "givenV" ? a + b : c + d, v = r2(num / den);
        return { type: "num", a: v, dp: 2, table, q: `A student is picked at random from the ${ask === "givenV" ? "vaccinated" : "unvaccinated"} group. What is the probability they got the flu? Give a decimal to 2 places.`, hint: "Only look at that one row: flu ÷ row total.", steps: [`${num} ÷ ${den} = ${N(r2(num / den * 1000) / 1000)}…`, `≈ ${N(v)}`] }; }],
      [5, 5, () => { const n = R(5, 14), k = P([2, 2, 3]), v = k === 2 ? (n * (n - 1)) / 2 : (n * (n - 1) * (n - 2)) / 6;
        return { type: "num", a: v, q: `A team of ${k} is chosen from ${n} volunteers for a health study. How many different teams are possible? (Order doesn't matter.)`, hint: k === 2 ? "Pairs: n × (n − 1) ÷ 2" : "Trios: n × (n − 1) × (n − 2) ÷ 6", steps: [k === 2 ? `${n} × ${n - 1} ÷ 2 = ${v}` : `${n} × ${n - 1} × ${n - 2} ÷ 6 = ${v}`, "Divide because the same people in a different order is the same team."] }; }],
    ],
  };
  function math(sk, l, c) {
    const list = (MATH[sk] || []).filter(([a, b]) => l >= a && l <= b);
    for (let i = 0; i < 12 && list.length; i++) { const q = P(list)[2](c); if (q) { q.steps = q.steps || []; q.hint = q.hint || "Work step by step."; return q; } }
    return null;
  }
  const mathCount = (sk, l) => (MATH[sk] || []).filter(([a, b]) => l >= a && l <= b).length;

  /* ---------- extra bank items (first option is the right one) ---------- */
  const B = (window.Content && window.Content._banks) || {};
  const push = (arr, items) => { if (arr) arr.push(...items); };

  push(B.VOCAB, [
    ["The doctor said the rash was <b>benign</b> and would clear up by itself.", ["Harmless", "Dangerous", "Spreading", "Painful"], 2],
    ["Regular exercise can <b>mitigate</b> the effects of stress.", ["Reduce", "Increase", "Hide", "Explain"], 3],
    ["The scientist was <b>sceptical</b> of the claim until she saw the data.", ["Doubtful", "Excited", "Certain", "Angry"], 2],
    ["The symptoms were <b>intermittent</b>, coming and going over the week.", ["Stopping and starting", "Constant", "Severe", "Getting worse"], 3],
    ["Her explanation was so <b>lucid</b> that everyone understood straight away.", ["Clear", "Long", "Funny", "Confusing"], 3],
    ["The new law was <b>contentious</b>, and people argued about it for weeks.", ["Causing disagreement", "Popular", "Easy to understand", "Old-fashioned"], 3],
    ["The patient's condition began to <b>deteriorate</b> overnight.", ["Get worse", "Improve", "Stay the same", "Be measured"], 2],
    ["The evidence <b>corroborated</b> the witness's story.", ["Supported", "Contradicted", "Ignored", "Replaced"], 4],
    ["The team took a <b>pragmatic</b> approach and fixed the biggest problem first.", ["Practical", "Emotional", "Careless", "Theoretical"], 4],
    ["He gave an <b>ambiguous</b> answer, so nobody knew what he meant.", ["Open to more than one meaning", "Very short", "Rude", "Clearly wrong"], 3],
    ["The infection was <b>acute</b>: it came on suddenly and was severe.", ["Sudden and severe", "Long-lasting and mild", "Not real", "Spread by touch"], 4],
    ["The disease is <b>endemic</b> to the region, always present at a steady level.", ["Regularly found in a particular place", "Brand new", "Spreading worldwide", "Cured"], 5],
    ["The essay's argument was <b>cogent</b> and hard to disagree with.", ["Clear and convincing", "Weak", "Emotional", "Very long"], 5],
    ["The study's findings were <b>tentative</b> until more trials were done.", ["Not yet certain", "Final", "Wrong", "Secret"], 4],
    ["She was <b>meticulous</b> about labelling every sample.", ["Very careful and precise", "Careless", "Quick", "Unwilling"], 3],
    ["The side effects were <b>negligible</b>, so the doctor wasn't worried.", ["So small they don't matter", "Serious", "Unexpected", "Common"], 4],
    ["The author used an <b>anecdote</b> about her grandmother to open the speech.", ["A short personal story", "A statistic", "A quotation", "A joke"], 2],
    ["The two results were <b>disparate</b>, with almost nothing in common.", ["Very different", "Identical", "Connected", "Accurate"], 5],
    ["The coach's feedback was <b>constructive</b>, showing her exactly how to improve.", ["Helpful and aimed at improving", "Harsh", "Vague", "Unfair"], 2],
    ["Antibiotics are <b>ineffective</b> against viruses.", ["Don't work", "Dangerous", "Expensive", "Fast-acting"], 1],
    ["The fever <b>subsided</b> after a good night's sleep.", ["Went down", "Rose", "Started", "Spread"], 2],
    ["The two studies reached <b>contradictory</b> conclusions.", ["Opposite", "Similar", "Exciting", "Unfinished"], 2],
    ["The rule is <b>arbitrary</b>; nobody can explain why it exists.", ["Based on chance rather than reason", "Fair", "Ancient", "Strict"], 4],
    ["The surgeon's hands were <b>steady</b> throughout the operation.", ["Not shaking", "Cold", "Quick", "Gloved"], 1],
    ["Researchers must <b>adhere</b> to strict ethical guidelines.", ["Follow", "Write", "Question", "Ignore"], 3],
    ["The medicine has a <b>cumulative</b> effect, building up over several weeks.", ["Increasing as it adds up", "Immediate", "Temporary", "Harmful"], 4],
    ["The interviewer asked a <b>rhetorical</b> question and didn't expect an answer.", ["Asked for effect, not for an answer", "Very difficult", "Personal", "Unfair"], 3],
    ["The policy had <b>unprecedented</b> support from both sides.", ["Never seen before", "Expected", "Weak", "Secret"], 4],
    ["The <b>prognosis</b> was good: doctors expected a full recovery.", ["Likely outcome", "Treatment", "Cause", "Test result"], 5],
    ["Her argument relied on a <b>fallacy</b>, so it fell apart under questioning.", ["A mistake in reasoning", "A true fact", "A strong example", "A quotation"], 5],
  ]);

  push(B.ARG, [
    ["‘Our school's canteen should sell only healthy food, because students eat lunch there five days a week.’ Which assumption does this rely on?", ["What students eat at the canteen affects their health", "Students dislike healthy food", "The canteen makes a profit", "Students bring lunch from home"], "The reason only supports the claim if canteen food actually matters for health.", 2],
    ["Which piece of evidence would most STRENGTHEN the claim that reading before bed improves sleep?", ["A study where people who read before bed fell asleep faster than those who used phones", "A survey saying people enjoy reading", "A list of best-selling books", "A doctor who reads every night"], "It directly compares reading with an alternative and measures sleep.", 3],
    ["‘Everyone in my class uses this study app, so it must be the best one.’ What's wrong with this reasoning?", ["Being popular doesn't prove something is the best", "The class is too large", "Study apps don't work", "Nothing is wrong with it"], "This is an appeal to popularity (bandwagon).", 2],
    ["‘Students who eat breakfast get better grades, so breakfast makes you smarter.’ What is the main weakness?", ["Something else, like better sleep or routines, could explain both", "Breakfast is unhealthy", "Grades can't be measured", "Not every student eats breakfast"], "A link (correlation) doesn't prove one causes the other.", 4],
    ["‘We either ban phones completely or accept that students will never concentrate.’ What kind of flaw is this?", ["A false choice — there are options in between", "An appeal to authority", "A personal attack", "Using a fair comparison"], "It pretends there are only two options when there are more (e.g. phones in bags during class).", 4],
    ["‘Dr Lee says the new diet works, and she's a famous TV doctor.’ What should a careful reader check?", ["Whether there's good evidence, not just who said it", "How many TV shows she has made", "Whether she's friendly", "Whether the diet is popular"], "Fame isn't evidence. Look for studies and data.", 3],
    ["Which would most WEAKEN the claim ‘The new hand gel stations reduced infections at the hospital’?", ["Infections also fell by the same amount at hospitals without the stations", "Staff liked the new stations", "The stations were expensive", "The gel smelled nice"], "If infections fell everywhere, something other than the stations probably caused it.", 4],
    ["‘If we let students redo one test, soon they'll want to redo every test, and exams will mean nothing.’ What flaw is this?", ["A slippery slope — it assumes one step leads to an extreme without evidence", "An appeal to emotion", "A valid prediction", "Circular reasoning"], "Nothing shows the first step must lead to the last.", 5],
    ["‘This medicine is safe because it's natural.’ Which assumption is hidden here?", ["Natural things are always safe", "Medicines are always dangerous", "The medicine is cheap", "Doctors recommend it"], "Many natural substances are harmful, so the assumption is false.", 3],
    ["‘The survey of 12 gym members shows most Australians exercise daily.’ What is the biggest problem?", ["The sample is small and not representative of all Australians", "Surveys are always wrong", "Exercise can't be measured", "12 is an even number"], "Gym members exercise more than average, and 12 people is far too few.", 4],
    ["Which statement is an opinion?", ["Remote learning is worse than learning at school.", "Many schools moved online in 2020.", "Some students used laptops at home.", "Classes were held on video calls."], "‘Worse’ is a judgement that can't simply be checked.", 1],
    ["The writer says, ‘Uniforms save families money.’ Which evidence would best support this?", ["A comparison of yearly clothing costs for families at uniform and non-uniform schools", "A photo of a uniform", "A student who likes uniforms", "The colour of the uniform"], "It measures the money directly.", 3],
    ["‘My cousin smoked and lived to 95, so smoking can't be that bad.’ What is wrong with this argument?", ["One example can't outweigh large studies of many people", "Cousins aren't relevant", "95 isn't very old", "Nothing — it's convincing"], "An anecdote isn't representative evidence.", 2],
    ["‘We should trust this website because it says it's trustworthy.’ What flaw is this?", ["Circular reasoning — it uses the claim to prove itself", "An appeal to popularity", "A false choice", "A slippery slope"], "The conclusion is assumed in the reason.", 5],
  ]);

  push(B.SYL, [
    ["Some students in the choir play the piano. Everyone who plays the piano can read music.", "Some students in the choir can read music.", true, 2],
    ["No reptiles are mammals. Some pets are reptiles.", "Some pets are not mammals.", true, 3],
    ["All doctors studied science. Some people who studied science are teachers.", "Some doctors are teachers.", false, 3],
    ["Every patient on Ward B has a wristband. Sam has a wristband.", "Sam is a patient on Ward B.", false, 2],
    ["If it rains, the match is cancelled. The match was not cancelled.", "It did not rain.", true, 4],
    ["If it rains, the match is cancelled. The match was cancelled.", "It rained.", false, 4],
    ["All the runners wore red. Nobody wearing red was over 16.", "None of the runners was over 16.", true, 3],
    ["Most of the class passed the test. Jo is in the class.", "Jo passed the test.", false, 2],
    ["Only nurses can enter the medicine room. Kai entered the medicine room.", "Kai is a nurse.", true, 4],
    ["Some vaccines need two doses. All vaccines given at the clinic are free.", "Some free vaccines at the clinic need two doses.", false, 5],
    ["No one who skipped training was picked. Everyone who was picked trained on Monday.", "Everyone who trained on Monday was picked.", false, 5],
    ["Either the test was hard or Mia didn't study. Mia studied.", "The test was hard.", true, 4],
    ["All squares are rectangles. Some rectangles are not squares.", "Some squares are not rectangles.", false, 3],
    ["Every student who finished early got a sticker. Ravi didn't get a sticker.", "Ravi didn't finish early.", true, 3],
  ]);

  push(B.INFER, [
    { p: "Dr Okafor glanced at the clock for the third time, then back at the empty chair. She tidied the same stack of notes again and asked the receptionist, for the second time, whether anyone had called.",
      Q: [["What is Dr Okafor most likely feeling?", ["Worried or impatient about someone who hasn't arrived", "Bored with her job", "Angry with the receptionist", "Relaxed and unhurried"], "Repeated clock-checking, tidying and asking about calls all show she's waiting anxiously.", 1],
        ["Why does the writer mention that she tidied ‘the same stack of notes again’?", ["To show she is restless and filling time", "To show she is very organised", "To show the notes were messy", "To show she is about to leave"], "Doing a pointless task twice suggests nervous waiting, not organising.", 3]] },
    { p: "The trial was meant to run for twelve months. After six, the researchers stopped it early: the group taking the new medicine had so many fewer heart attacks than the placebo group that continuing to give some people a placebo no longer seemed fair.",
      Q: [["Why was the trial stopped?", ["The new medicine was clearly working, so withholding it seemed unfair", "The medicine was dangerous", "The researchers ran out of money", "Too many people dropped out"], "It worked so well that keeping people on placebo felt wrong.", 3],
        ["What does the passage suggest about how researchers think about trials?", ["Fairness to participants can matter more than finishing the planned schedule", "Trials should always run for twelve months", "Placebos are never used", "Results are only checked at the end"], "They changed the plan for ethical reasons.", 5]] },
    { p: "Ella had read the instructions twice, laid out every piece in order and labelled each bag. Her brother tipped the whole box onto the floor and started clicking pieces together, glancing at the picture on the lid.",
      Q: [["How do Ella and her brother differ?", ["Ella is methodical; her brother prefers to dive in", "Ella is faster than her brother", "Her brother is more careful", "They both follow the instructions"], "Labelling and ordering versus tipping the box out and using the picture.", 2]] },
    { p: "‘Of course you can borrow my notes,’ said Jas, sliding them across without looking up. ‘Just like last week. And the week before.’",
      Q: [["What is Jas suggesting?", ["She is a little annoyed at being asked again", "She is happy to share every week", "She lost her notes last week", "She wants to borrow notes too"], "Listing the previous weeks in short, flat sentences hints at irritation.", 3]] },
    { p: "The town's only pharmacy closes at 6 pm. Since the bus from the hospital arrives at 6:20, patients discharged in the afternoon often wait until the next morning to collect their medicines.",
      Q: [["What problem does the passage point to?", ["Some patients go a night without their new medicines", "The hospital discharges patients too early", "The pharmacy is too expensive", "The bus is often late"], "They can't reach the pharmacy before it shuts.", 2],
        ["Which change would most directly fix the problem?", ["The pharmacy staying open until 7 pm", "A faster hospital lift", "More buses in the morning", "A bigger hospital car park"], "It removes the gap between the bus arriving and closing time.", 4]] },
  ]);

  push(B.VR, [
    { p: "Sleep is not just rest. During deep sleep the brain clears waste products that build up while we are awake, and during REM sleep it appears to strengthen memories formed that day. Teenagers' body clocks naturally shift later at puberty, which is why many find it hard to fall asleep before 11 pm. Several schools that moved their start time later reported better attendance, although it is not certain that the later start was the only cause.",
      S: [["Teenagers' body clocks shift later around puberty.", 0, "Stated directly.", 1],
        ["REM sleep definitely strengthens every memory made during the day.", 2, "The passage only says it ‘appears to’ strengthen memories. It doesn’t confirm this, so you can’t tell.", 4],
        ["Later school start times were proven to be the only cause of better attendance.", 1, "The passage says this is not certain.", 2],
        ["Most teenagers sleep fewer than eight hours a night.", 2, "The passage doesn't give this figure.", 2],
        ["The brain removes waste products during deep sleep.", 0, "Stated in the second sentence.", 1]] },
    { p: "Antibiotic resistance happens when bacteria change so that the medicines designed to kill them no longer work. Antibiotics have no effect on viruses, so using them when they are not needed — for example, for viral infections like colds — gives resistant bacteria a chance to survive and multiply. Some countries have reduced antibiotic prescribing by up to a fifth through public campaigns, but resistant infections remain a growing global problem.",
      S: [["Antibiotics are effective against colds.", 1, "The passage says antibiotics have no effect on viruses, and colds are viral.", 2],
        ["Using antibiotics for colds can help resistant bacteria survive.", 0, "The passage says unnecessary use gives resistant bacteria a chance to survive and multiply.", 3],
        ["Public campaigns have helped lower prescribing in some places.", 0, "Stated in the last sentence.", 2],
        ["Resistant infections are decreasing worldwide.", 1, "The passage says they remain a growing problem.", 4],
        ["Resistance is mainly caused by farm animals being given antibiotics.", 2, "Farming isn't mentioned.", 4]] },
  ]);

  const SC2 = {
    group: "Noah is in a group assignment. One member, Priya, hasn't done her part and the deadline is in two days. She has been quiet and seems stressed.",
    exam: "During an exam, Ella notices the student next to her looking at notes hidden in a pencil case.",
    pat: "Kai, a medical student, is asked by a patient whether her test results are back. Kai has seen the results, but the doctor hasn't discussed them with her yet.",
    sick: "Lucy is meant to present at a school health expo tomorrow, but she has woken up with a fever.",
    social: "A classmate posts a joke online about a student's appearance. Several people have liked it.",
    mistake: "Jordan, a pharmacy student on placement, realises he gave a customer the wrong leaflet with their medicine ten minutes ago. The customer has just left the shop.",
  };
  if (B.SC) Object.assign(B.SC, SC2);
  push(B.SJT, [
    ["group", "AP", "Noah privately checks in with Priya, asks if she's okay and whether she needs help with her part.", 0, "Kind, direct and gives the group the best chance of finishing on time.", 2],
    ["group", "AP", "Noah quietly does Priya's part himself and says nothing.", 2, "The work gets done, but it hides the problem and Priya gets no support.", 3],
    ["group", "AP", "Noah complains about Priya to the rest of the class.", 3, "Unkind and doesn't solve anything.", 1],
    ["group", "IM", "Priya may be struggling with something outside school.", 0, "Her wellbeing matters and may explain the missing work.", 3],
    ["exam", "AP", "Ella keeps her eyes on her own paper and tells the teacher after the exam.", 0, "Doesn't disrupt the exam and still reports the cheating.", 3],
    ["exam", "AP", "Ella copies some answers too, since it's unfair otherwise.", 3, "Dishonest and makes the problem worse.", 1],
    ["exam", "AP", "Ella shouts out during the exam that someone is cheating.", 2, "Honest, but disrupts everyone; telling the teacher quietly is better.", 4],
    ["pat", "AP", "Kai tells the patient the doctor will explain the results and offers to let the doctor know she's asking.", 0, "Respects that the doctor should explain, and acts on her concern.", 4],
    ["pat", "AP", "Kai reads the results out to the patient himself.", 3, "Results should be explained by the doctor, who can answer questions and support her.", 4],
    ["pat", "IM", "That the patient is anxious and wants to know.", 1, "It matters — act on it promptly — but it doesn't override proper communication.", 5],
    ["sick", "AP", "Lucy tells the organiser straight away and offers to send her slides so someone else can present.", 0, "Protects others from illness and helps the event go ahead.", 2],
    ["sick", "AP", "Lucy goes anyway without telling anyone she's sick.", 3, "Risks spreading illness to many people.", 2],
    ["social", "AP", "The classmate reports the post and checks in privately with the student it's about.", 0, "Stops the harm and supports the person targeted.", 2],
    ["social", "AP", "Likes the post so as not to seem unfriendly.", 3, "Adds to the bullying.", 1],
    ["mistake", "AP", "Jordan tells his supervising pharmacist straight away so they can contact the customer.", 0, "Honest, fast and gets the right person involved.", 4],
    ["mistake", "AP", "Jordan says nothing, since it was only a leaflet.", 3, "The leaflet may hold key safety information; hiding mistakes is unsafe.", 4],
    ["mistake", "IM", "The customer may take the medicine wrongly without the right information.", 0, "Patient safety comes first.", 5],
    ["mistake", "IM", "Whether Jordan's supervisor will be cross with him.", 3, "His own discomfort shouldn't affect reporting a safety issue.", 5],
  ]);

  /* Science, levels 1–5, for all six science lessons. */
  const SCI = {
    sci_cell: [
      ["What is the job of white blood cells?", ["Fight infection", "Carry oxygen", "Help blood clot", "Carry nutrients"], "White blood cells find and destroy germs.", 1],
      ["Which organ pumps blood around the body?", ["Heart", "Lungs", "Liver", "Kidneys"], "The heart is a muscular pump.", 1],
      ["Which organ filters waste from the blood to make urine?", ["Kidneys", "Liver", "Stomach", "Pancreas"], "The kidneys filter blood and make urine.", 1],
      ["What does a microscope's objective lens do?", ["Magnifies the specimen", "Holds the slide", "Gives light", "Focuses your eye"], "The objective lens sits close to the specimen and magnifies it.", 2],
      ["Which system includes the stomach, intestines and liver?", ["Digestive system", "Circulatory system", "Respiratory system", "Nervous system"], "These organs break down food and absorb nutrients.", 2],
      ["Why are red blood cells shaped like a disc with a dip in the middle?", ["Large surface area for picking up oxygen", "To store DNA", "To fight germs", "To help them stick together"], "The biconcave shape gives more surface for gas exchange.", 3],
      ["What happens to a red blood cell placed in pure water?", ["It swells and may burst", "It shrinks", "Nothing", "It divides"], "Water moves in by osmosis because the cell has more solutes inside.", 3],
      ["Which process moves substances from high to low concentration without energy?", ["Diffusion", "Active transport", "Respiration", "Mitosis"], "Diffusion is passive.", 2],
      ["Root hair cells take in minerals that are at a lower concentration in the soil than in the cell. How?", ["Active transport, using energy", "Diffusion", "Osmosis", "Filtration"], "Moving against a concentration gradient needs energy.", 4],
      ["The small intestine is lined with villi. Why does that help?", ["Huge surface area for absorbing digested food", "It stores bile", "It makes enzymes for the stomach", "It slows the heart"], "Villi massively increase surface area, with a rich blood supply.", 3],
      ["Mitosis produces…", ["Two genetically identical cells", "Four different cells", "One larger cell", "Sex cells only"], "Mitosis is for growth and repair.", 3],
      ["Stem cells are useful in medicine because they…", ["Can become many different cell types", "Never divide", "Are only found in plants", "Destroy cancer cells"], "Undifferentiated cells can specialise.", 3],
      ["A cell has a high demand for energy. Which organelle will it have lots of?", ["Mitochondria", "Ribosomes", "Vacuoles", "Chloroplasts"], "Mitochondria carry out aerobic respiration.", 2],
      ["Why does a large animal need a circulatory system, but a single-celled organism doesn't?", ["Its surface area to volume ratio is too small for diffusion alone", "It has no cells", "It is cold-blooded", "Diffusion doesn't happen in animals"], "As size increases, surface area ÷ volume falls, so diffusion can't supply the inner cells.", 4],
      ["An enzyme stops working after being heated to 70 °C. Why?", ["Its active site changes shape (it's denatured)", "It is used up", "It becomes a different enzyme", "It speeds up too much"], "High temperatures change the protein's shape so the substrate no longer fits.", 4],
      ["In the lungs, which feature does NOT help gas exchange?", ["Thick alveolar walls", "Large surface area", "Moist lining", "Rich blood supply"], "Walls are one cell thick to keep the diffusion distance short.", 4],
      ["Cancer is best described as…", ["Cells dividing uncontrollably", "An infection by bacteria", "A lack of white blood cells", "A virus that only infects the skin"], "Mutations disrupt normal control of the cell cycle.", 3],
      ["A cell in a 10% salt solution shrinks. What does this tell you about the inside of the cell?", ["It has a lower solute concentration than 10%", "It has a higher solute concentration", "It has the same concentration", "It has no water"], "Water moved out, from the more dilute inside to the more concentrated outside.", 5],
      ["Why does the heart's left ventricle have a thicker wall than the right?", ["It pumps blood all around the body, not just to the lungs", "It holds more blood", "It pumps blood to the lungs", "It receives blood from the body"], "It needs to generate higher pressure.", 4],
      ["A drug blocks protein channels in cell membranes. Which process would be most directly affected?", ["Facilitated diffusion and active transport", "Diffusion of oxygen across the membrane", "Photosynthesis", "DNA replication"], "Small gases like oxygen pass straight through the membrane; other molecules need protein channels.", 5],
    ],
    sci_nerve: [
      ["Which sense organ detects light?", ["Eye", "Ear", "Skin", "Tongue"], "Light receptors are in the retina.", 1],
      ["What part of the brain is mainly involved in balance and coordination?", ["Cerebellum", "Cerebrum", "Spinal cord", "Pituitary gland"], "The cerebellum sits at the back, below the cerebrum.", 2],
      ["What is a stimulus?", ["A change in the environment that the body detects", "A type of hormone", "A muscle", "A nerve cell's nucleus"], "Receptors detect stimuli.", 1],
      ["What is the gap between two neurons called?", ["Synapse", "Axon", "Dendrite", "Receptor"], "Chemical messengers cross the synapse.", 2],
      ["What carries the signal across a synapse?", ["Chemicals called neurotransmitters", "Electrical sparks", "Blood", "Hormones from the pancreas"], "Neurotransmitters diffuse across the gap.", 3],
      ["What is the correct order in a reflex arc?", ["Receptor → sensory neuron → relay neuron → motor neuron → effector", "Effector → motor neuron → brain → receptor", "Receptor → motor neuron → sensory neuron → effector", "Brain → receptor → effector"], "The relay neuron is in the spinal cord.", 3],
      ["Which gland is often called the ‘master gland’?", ["Pituitary gland", "Thyroid", "Adrenal gland", "Pancreas"], "It releases hormones that control other glands.", 3],
      ["What does the myelin sheath around a neuron do?", ["Speeds up the electrical signal", "Makes neurotransmitters", "Stores memories", "Connects to muscles"], "Myelin insulates the axon so the impulse jumps along it.", 3],
      ["After a meal, blood glucose rises. What happens next?", ["The pancreas releases insulin, and glucose is taken into cells", "The pancreas releases glucagon", "The liver releases more glucose", "The kidneys stop working"], "Negative feedback brings glucose back down.", 3],
      ["When you are too hot, blood vessels near the skin…", ["Widen, so more heat is lost", "Narrow, to keep heat in", "Stop carrying blood", "Make sweat"], "Vasodilation brings blood to the surface.", 4],
      ["Type 1 diabetes happens when…", ["The pancreas doesn't make enough insulin", "The body makes too much insulin", "Cells take up too much glucose", "The liver stops storing fat"], "It's usually managed with insulin injections.", 4],
      ["Why is a negative feedback loop useful in the body?", ["It reverses a change to keep conditions stable", "It makes changes bigger", "It stops all hormones", "It only works when you sleep"], "It brings a value back towards its set point.", 4],
      ["A person's sensory neurons in one hand are damaged. What would happen if they touched something hot?", ["They wouldn't feel it, and the reflex wouldn't start", "They'd pull away faster", "They'd feel it but couldn't move", "Nothing would change"], "No sensory signal means no reflex and no sensation.", 5],
      ["Caffeine blocks a chemical that makes you feel sleepy from binding at synapses. What type of effect is this?", ["It stops a neurotransmitter binding to its receptor", "It destroys neurons", "It's a hormone from the pancreas", "It speeds up the myelin sheath"], "Blocking receptors changes how signals cross synapses.", 5],
      ["Adrenaline increases heart rate and breathing rate. Why is this useful in danger?", ["More oxygen and glucose reach the muscles", "It helps you fall asleep", "It lowers blood pressure", "It slows digestion of oxygen"], "Muscles get ready for fight or flight.", 3],
      ["Which part of the eye changes shape to focus on near and far objects?", ["Lens", "Iris", "Retina", "Cornea only"], "Ciliary muscles change the lens shape.", 4],
    ],
    sci_gene: [
      ["What is a gene?", ["A section of DNA that codes for a characteristic", "A whole chromosome", "A type of cell", "A protein in the blood"], "Genes are instructions in DNA.", 1],
      ["Where are chromosomes found?", ["In the nucleus", "In the cell membrane", "In the ribosomes", "In the blood plasma"], "Chromosomes are made of DNA, kept in the nucleus.", 1],
      ["Brown eyes (B) are dominant over blue (b). What eye colour does a Bb person have?", ["Brown", "Blue", "Green", "One of each"], "One dominant allele is enough.", 2],
      ["Two Bb parents have a child. What is the chance the child is bb?", ["1 in 4", "1 in 2", "3 in 4", "0"], "Punnett square: BB, Bb, Bb, bb.", 3],
      ["What is a mutation?", ["A change in the DNA sequence", "A new organ", "A type of cell division", "A hormone"], "Most mutations have no effect; some are harmful or helpful.", 2],
      ["Which sex chromosomes does a typical male have?", ["XY", "XX", "YY", "X only"], "Females are usually XX.", 2],
      ["What are the four bases of DNA?", ["A, T, C and G", "A, B, C and D", "A, U, C and G only", "X, Y, Z and W"], "Adenine, thymine, cytosine and guanine.", 3],
      ["In DNA, adenine always pairs with…", ["Thymine", "Cytosine", "Guanine", "Adenine"], "A–T and C–G.", 3],
      ["Cystic fibrosis is recessive. Two parents without CF have a child with CF. What must the parents' genotypes be?", ["Both carriers (Ff)", "Both FF", "One FF and one ff", "Both ff"], "Each parent must pass on one recessive allele.", 4],
      ["Why do identical twins have the same DNA?", ["They come from one fertilised egg that split", "They share a bedroom", "They have the same blood type", "They were born on the same day"], "Non-identical twins come from two eggs.", 2],
      ["A colour-blindness allele is on the X chromosome. Why are boys more often colour-blind?", ["They have only one X, so one recessive allele is enough", "They have two X chromosomes", "The Y chromosome causes it", "Girls can't inherit it"], "Girls usually need two copies to be affected.", 5],
      ["Meiosis produces cells with…", ["Half the number of chromosomes", "Double the chromosomes", "The same number", "No chromosomes"], "Eggs and sperm have 23 chromosomes so fertilisation restores 46.", 3],
      ["What is the role of messenger RNA?", ["Carries the gene's code from the nucleus to the ribosome", "Stores DNA permanently", "Breaks down proteins", "Carries oxygen"], "mRNA is the copy that ribosomes read.", 5],
      ["A Tt plant (tall dominant) is crossed with a tt plant. What fraction of offspring will be short?", ["1/2", "1/4", "3/4", "0"], "Tt × tt gives Tt, Tt, tt, tt.", 4],
    ],
    sci_atom: [
      ["What is the smallest unit of an element?", ["An atom", "A molecule", "A cell", "A compound"], "Elements are made of one type of atom.", 1],
      ["What is the chemical symbol for oxygen?", ["O", "Ox", "Og", "Om"], "Many symbols are one or two letters.", 1],
      ["Which of these is a metal?", ["Iron", "Oxygen", "Sulfur", "Chlorine"], "Metals are mostly on the left of the periodic table.", 1],
      ["How many electrons fit in the first shell?", ["2", "8", "18", "4"], "The first shell holds up to 2.", 2],
      ["An atom has 3 shells holding 2, 8 and 1 electrons. Which group is it in?", ["Group 1", "Group 3", "Group 8", "Group 2"], "The group matches the number of outer electrons.", 3],
      ["Why are noble gases (group 18) so unreactive?", ["Their outer shells are full", "They have no electrons", "They are metals", "They are very heavy"], "A full outer shell is stable.", 3],
      ["When a sodium atom forms an ion, it…", ["Loses one electron to become Na⁺", "Gains one electron to become Na⁻", "Loses a proton", "Gains a neutron"], "Losing its single outer electron gives a full shell.", 3],
      ["What kind of bond forms when atoms share electrons?", ["Covalent bond", "Ionic bond", "Metallic bond", "Hydrogen bond only"], "Non-metals usually share electrons.", 3],
      ["What is the formula of the ionic compound made from Mg²⁺ and Cl⁻?", ["MgCl₂", "MgCl", "Mg₂Cl", "Mg₂Cl₃"], "Two Cl⁻ balance one Mg²⁺.", 4],
      ["Chlorine-35 and chlorine-37 are isotopes. How many more neutrons does chlorine-37 have?", ["2", "37", "1", "0"], "Same protons; mass number differs by 2, so 2 more neutrons.", 3],
      ["Going down group 1, the metals become…", ["More reactive", "Less reactive", "Non-metals", "Gases"], "The outer electron is further from the nucleus, so it's lost more easily.", 4],
      ["How many atoms are in one molecule of glucose, C₆H₁₂O₆?", ["24", "3", "12", "18"], "6 + 12 + 6 = 24.", 2],
      ["Calcium has atomic number 20. What is the charge on a calcium ion?", ["2+", "1+", "2−", "3+"], "Electron arrangement 2, 8, 8, 2 — it loses 2 outer electrons.", 4],
      ["Why does sodium chloride have a high melting point?", ["Strong attraction between oppositely charged ions in a lattice", "Its molecules are very small", "It contains covalent bonds only", "It is a metal"], "Lots of energy is needed to break the ionic lattice.", 5],
      ["What is the relative formula mass of water, H₂O? (H = 1, O = 16)", ["18", "17", "16", "34"], "2 × 1 + 16 = 18.", 3],
      ["Element X forms X³⁻ ions. How many electrons does a neutral X atom have in its outer shell?", ["5", "3", "8", "2"], "Gaining 3 electrons to fill the shell means it started with 5.", 5],
    ],
    sci_react: [
      ["Rust forms when iron reacts with…", ["Oxygen and water", "Nitrogen", "Salt only", "Carbon dioxide only"], "Iron + oxygen + water → hydrated iron oxide.", 1],
      ["Which is a physical change?", ["Ice melting", "Wood burning", "Iron rusting", "Bread baking"], "Melting can be reversed and makes no new substance.", 1],
      ["What does a catalyst do?", ["Speeds up a reaction without being used up", "Slows a reaction down", "Is a product of every reaction", "Makes the reaction exothermic"], "Catalysts lower the energy needed to react.", 2],
      ["What does an indicator do?", ["Changes colour to show if something is acidic or basic", "Speeds up reactions", "Neutralises acids", "Measures temperature"], "Universal indicator shows the pH.", 1],
      ["Which change would speed up a reaction between marble chips and acid?", ["Crushing the marble into powder", "Using bigger chips", "Cooling the acid", "Using more dilute acid"], "More surface area means more collisions.", 2],
      ["What gas is produced when you breathe out onto limewater and it turns milky?", ["Carbon dioxide", "Oxygen", "Hydrogen", "Nitrogen"], "Limewater tests for CO₂.", 2],
      ["Balance: __H₂ + O₂ → 2H₂O. What number goes in the gap?", ["2", "1", "3", "4"], "2H₂ + O₂ → 2H₂O: 4 H and 2 O on each side.", 3],
      ["Why does increasing temperature speed up a reaction?", ["Particles move faster and collide more often and with more energy", "The particles get bigger", "More product is made in total", "The catalyst is used up"], "Collision theory.", 3],
      ["Hydrochloric acid + sodium hydroxide → ?", ["Sodium chloride + water", "Sodium + chlorine", "Hydrogen + sodium oxide", "Sodium chloride + hydrogen"], "Acid + base → salt + water.", 3],
      ["Antacid tablets help with indigestion because they…", ["Neutralise excess stomach acid", "Add acid to the stomach", "Kill all bacteria", "Speed up digestion"], "They are weak bases.", 2],
      ["In a closed flask, 10 g of reactants react completely. What is the mass of the products?", ["10 g", "Less than 10 g", "More than 10 g", "It can't be predicted"], "Conservation of mass.", 2],
      ["Burning methane: CH₄ + 2O₂ → CO₂ + 2H₂O. How many oxygen atoms are on the right?", ["4", "2", "3", "6"], "CO₂ has 2 and 2H₂O has 2 — total 4.", 4],
      ["Which describes an endothermic reaction?", ["It takes in energy, so the surroundings cool down", "It gives out heat", "It needs no energy", "It always produces a gas"], "Instant ice packs are endothermic.", 3],
      ["The pH of a solution changes from 3 to 5. What happened to the hydrogen ion concentration?", ["It became 100 times smaller", "It doubled", "It halved", "It became 100 times bigger"], "Each pH unit is a factor of 10, so 2 units = 100.", 5],
      ["Why are enzymes in the body sensitive to pH?", ["pH changes the shape of the active site", "pH changes their mass", "Enzymes are acids", "pH changes their colour"], "Each enzyme has an optimum pH.", 4],
      ["Magnesium reacts with acid faster than iron does. What does this tell you?", ["Magnesium is more reactive than iron", "Iron is a non-metal", "Magnesium is heavier", "The acid prefers iron"], "The reactivity series.", 3],
      ["In a reaction, 2 g of hydrogen reacts with 16 g of oxygen. How much water forms?", ["18 g", "14 g", "8 g", "32 g"], "Conservation of mass: 2 + 16 = 18 g.", 3],
      ["A reaction's rate halves when an acid is diluted to half concentration. Why?", ["There are half as many acid particles to collide in the same volume", "The acid becomes a base", "The temperature doubles", "The particles get bigger"], "Fewer particles per volume means fewer collisions.", 5],
    ],
    sci_method: [
      ["What is a hypothesis?", ["A testable prediction", "The final result", "A list of equipment", "A graph"], "It's what you expect to happen and why.", 1],
      ["Why do scientists repeat experiments?", ["To check the results are reliable", "To use up equipment", "To change the hypothesis", "Because the first try always fails"], "Repeats show whether results are consistent.", 1],
      ["Which type of graph is best for showing how heart rate changes over time?", ["Line graph", "Pie chart", "Bar graph of colours", "A table only"], "Line graphs show continuous change.", 2],
      ["What is the control group in a medicine trial?", ["The group that doesn't get the real medicine", "The group that gets double the dose", "The scientists running it", "The first group tested"], "It gives a baseline for comparison.", 2],
      ["Why is a ‘double-blind’ trial used?", ["Neither patients nor researchers know who gets the real treatment, so expectations don't bias results", "Both groups get the medicine", "Patients wear blindfolds", "It is faster"], "It removes bias from both sides.", 4],
      ["Five students measured the same pendulum: 2.1, 2.0, 2.2, 2.1, 3.5 s. What is 3.5 most likely to be?", ["An outlier (anomalous result)", "The most accurate result", "The mean", "The control"], "It's far from the others — check or repeat it.", 3],
      ["A thermometer always reads 2 °C too high. This is a…", ["Systematic error", "Random error", "Fair test", "Hypothesis"], "The same error every time affects accuracy.", 4],
      ["What does ‘precise’ results mean?", ["The results are close to each other", "The results are close to the true value", "There are many results", "The results are surprising"], "Accurate = close to true value; precise = close together.", 4],
      ["Why is a large sample size better in a study?", ["Results are less affected by chance", "It costs less", "It always gives the hypothesis", "It removes the need for a control"], "Random variation evens out.", 3],
      ["A study finds people who drink more water have clearer skin. Why can't it prove water causes clearer skin?", ["Other factors, like diet or age, may explain both", "Water isn't measurable", "The sample is too large", "Skin can't be studied"], "Correlation isn't causation.", 4],
      ["A student tests whether temperature affects how fast sugar dissolves. Which must stay the same?", ["The amount of sugar and water, and the stirring", "The temperature", "The time taken", "Nothing"], "Only the independent variable should change.", 2],
      ["What is the purpose of a placebo?", ["To see if improvement is due to the medicine or to expectation", "To make patients feel worse", "To replace all medicines", "To speed up the trial"], "The placebo effect is real.", 3],
      ["Results: 0 °C → 120 s, 20 °C → 60 s, 40 °C → 30 s. What pattern is shown?", ["Each 20 °C rise halves the time", "Time doubles every 20 °C", "Temperature has no effect", "Time falls by 30 s each time"], "120 → 60 → 30.", 4],
      ["Why might a researcher pre-register their hypothesis before collecting data?", ["So they can't change it to fit the results afterwards", "To make the study shorter", "To choose participants", "To publish faster"], "It guards against cherry-picking.", 5],
      ["A new test catches 95 out of 100 people who have a disease. This 95% is the test's…", ["Sensitivity", "Specificity", "Control", "Placebo"], "Sensitivity = how well it detects people who have it.", 5],
    ],
  };
  const atLevel = (list, l) => { const fit = list.filter((x) => x[3] === l); return fit.length ? fit : list.filter((x) => Math.abs(x[3] - l) <= 1); };
  function sci(id, l) {
    const list = SCI[id]; if (!list) return null; const pool = atLevel(list, l); if (!pool.length) return null;
    const [q, o, why, d] = P(pool), s = shuffle(o);
    return { type: "mc", q, opts: s, a: s.indexOf(o[0]), hint: "Think about what is actually happening to the cells, particles or signals.", steps: [why], d };
  }

  /* Quick myth-or-fact cards for the feed. [statement, true?, why] */
  const FACTS = [
    ["Your heart beats about 100,000 times a day.", true, "At around 70 beats a minute: 70 × 60 × 24 ≈ 100,000."],
    ["You only use 10% of your brain.", false, "Brain scans show activity across almost all of it, just not all at once."],
    ["Antibiotics can cure the common cold.", false, "Colds are caused by viruses; antibiotics only work on bacteria."],
    ["The small intestine is longer than the large intestine.", true, "It's about 6 m long; the large intestine is about 1.5 m. ‘Small’ refers to its width."],
    ["Humans have more bacterial cells than human cells in their body.", true, "Current estimates put them at roughly equal numbers, with slightly more bacteria."],
    ["Cracking your knuckles causes arthritis.", false, "Studies haven't found a link. The pop is a gas bubble in the joint fluid."],
    ["Blood is blue inside your veins.", false, "Blood is always red; it's darker when it carries less oxygen. Veins look blue through skin."],
    ["Bones are living tissue that can repair themselves.", true, "Bone cells constantly break down and rebuild bone."],
    ["Sugar makes children hyperactive.", false, "Controlled trials found no difference — expectations change how adults see behaviour."],
    ["Your stomach lining replaces itself every few days.", true, "It renews quickly to protect itself from stomach acid."],
    ["Teenagers need more sleep than adults.", true, "Guidelines suggest 8–10 hours for 13–18-year-olds."],
    ["Vitamin C stops you catching colds.", false, "For most people it doesn't prevent colds; it may slightly shorten them."],
    ["The liver can regrow if part of it is removed.", true, "It can regrow to near full size, which makes living-donor transplants possible."],
    ["Shaving makes hair grow back thicker.", false, "Cut hair has a blunt tip that feels coarser, but it isn't thicker."],
    ["Neurons can form new connections throughout your life.", true, "This is neuroplasticity — practice strengthens pathways."],
    ["Goldfish have a three-second memory.", false, "They can remember things for months."],
    ["Lightning never strikes the same place twice.", false, "Tall buildings are struck many times a year."],
    ["Sound travels faster in water than in air.", true, "About four times faster, because the particles are closer together."],
    ["Humans and bananas share some DNA.", true, "Many basic genes for running cells are shared across living things."],
    ["You lose most of your body heat through your head.", false, "Heat is lost from any uncovered skin; the head isn't special."],
    ["Your fingernails keep growing after you die.", false, "Skin dries and shrinks back, making nails look longer."],
    ["Red blood cells have no nucleus.", true, "This leaves more room for haemoglobin to carry oxygen."],
    ["Spaced practice beats cramming for long-term memory.", true, "Spreading revision over days makes memories last much longer."],
    ["Reading in dim light permanently damages your eyes.", false, "It can tire your eyes, but there's no lasting damage."],
    ["The cornea has no blood vessels.", true, "It gets oxygen directly from the air and nutrients from the fluid behind it."],
    ["Your brain uses about 20% of your body's energy.", true, "Despite being only about 2% of body weight."],
    ["Diamonds are made of carbon.", true, "The same element as graphite in pencils, arranged differently."],
    ["Water boils at 100 °C everywhere on Earth.", false, "At high altitude, lower air pressure means it boils at a lower temperature."],
    ["Testing yourself is one of the best ways to study.", true, "Retrieval practice strengthens memory more than rereading."],
    ["Muscles turn into fat if you stop exercising.", false, "They're different tissues; muscle can shrink and fat can grow, but one doesn't become the other."],
    ["An adult human has 206 bones.", true, "Babies have closer to 300; some fuse together as they grow."],
    ["Multitasking makes you more productive.", false, "Switching between tasks costs time and increases mistakes."],
    ["Some vaccines use a weakened or inactive part of a germ.", true, "This trains the immune system without causing the disease."],
    ["Stomach acid is strong enough to dissolve some metals.", true, "Its pH is about 1.5–3.5 — acidic enough to react with metals such as zinc."],
    ["You can catch a cold by being cold.", false, "Colds are caused by viruses, though people do catch them more in winter."],
    ["Sleep helps you remember what you learned that day.", true, "Memories are strengthened and organised during sleep."],
    ["Eating carrots gives you night vision.", false, "Vitamin A keeps eyes healthy, but extra won't give super-vision. The myth came from WW2 propaganda."],
    ["The femur (thigh bone) is the longest bone in the body.", true, "It's roughly a quarter of your height."],
    ["Your tongue has separate zones for each taste.", false, "All taste types can be detected across the tongue."],
    ["Glass is a liquid that flows very slowly.", false, "Old windows are thicker at the bottom because of how they were made, not flowing."],
    ["The heart has its own electrical system that makes it beat.", true, "The sinoatrial node is its natural pacemaker."],
    ["Humans have five senses only.", false, "There are more, such as balance, temperature, pain and knowing where your limbs are."],
    ["Bananas are slightly radioactive.", true, "They contain potassium-40, but the dose is tiny and harmless."],
    ["Hand sanitiser works as well as soap on visibly dirty hands.", false, "Dirt and grease shield germs; washing with soap is better then."],
    ["The pancreas makes both hormones and digestive enzymes.", true, "Insulin and glucagon, plus enzymes that go into the small intestine."],
    ["Sunscreen is only needed on sunny days.", false, "UV passes through cloud; in Queensland the UV index is often high even when it's overcast."],
  ];

  window.More = { math, mathCount, sci, FACTS, MATH, SCI };
})();
