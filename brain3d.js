/* Brain3D — a living, rotatable 3D brain for the learning map (canvas 2D, no libraries).
   Surface: point cloud of two folded hemispheres, cerebellum and brainstem.
   Neurons: one per skill, floating on a soft physics layout (Obsidian-style), joined by pathways that fire signals.
   Brain3D.mount(canvas, {nodes:[{id,cl,label}], edges:[{a,b,kind}], levels:[0..4], colors:{cl:hex}, anchors:{cl:[x,y,z,r]}, mini, onSelect, labelOf})
   → {setLevels(levels), select(i), destroy()} */
(function () {
  const TAU = Math.PI * 2;
  let seed = 1;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

  /* ---------- the brain surface (generated once, shared) ---------- */
  let CLOUD = null;
  function folds(x, y, z) { // gyri and sulci: ridged bands that wind over the cortex
    const a = Math.sin(z * 15.5 + 2.4 * Math.sin(y * 5.7 + x * 3.1) + 1.3 * Math.sin(x * 8.3));
    const b = Math.sin(y * 13.7 + 2.1 * Math.sin(z * 4.9) + 1.7 * Math.cos(x * 6.1 + z * 2.3));
    return Math.abs(a * 0.62 + b * 0.55);
  }
  function cloud(n) {
    if (CLOUD && CLOUD.n === n) return CLOUD;
    seed = 7; const P = [];
    const hemi = Math.round(n * 0.84), cer = Math.round(n * 0.12), stem = n - hemi - cer;
    for (let i = 0, tries = 0; i < hemi && tries < hemi * 12; tries++) {
      const s = i % 2 ? 1 : -1, u = rnd() * 2 - 1, th = rnd() * TAU, r0 = Math.sqrt(1 - u * u);
      let dx = r0 * Math.cos(th), dy = u, dz = r0 * Math.sin(th);
      // inner (medial) face is flatter and meets the other hemisphere at the fissure
      let x = s * 0.3 + dx * (dx * s > 0 ? 0.37 : 0.27 * (0.6 + 0.4 * Math.abs(dx))), y = 0.06 + dy * 0.53, z = dz * 0.82;
      const zf = z / 0.82;
      y *= 1 - 0.17 * zf * zf;                       // rounder front and back
      if (y < -0.08) y = -0.08 + (y + 0.08) * 0.62;  // flatter underside
      if (dy < 0.1 && zf > -0.25 && zf < 0.62 && dx * s > 0) { x += s * 0.05 * (1 - Math.abs(zf - 0.2)); y -= 0.07 * (0.1 - dy); } // temporal lobe
      if (zf < -0.55) { y += 0.04; }                 // occipital lift over the cerebellum
      const f = folds(x, y, z);
      if (rnd() > 0.12 + 0.88 * Math.pow(Math.min(1, f), 1.6)) continue; // points gather on the ridges (gyri); grooves (sulci) stay dark
      const k = 1 + 0.055 * f, cx = s * 0.3, cy = 0.06;
      x = cx + (x - cx) * k; y = cy + (y - cy) * k; z = z * k;
      const light = 0.5 + 0.5 * Math.max(0, dy * 0.75 + dz * 0.35 + dx * s * 0.2); // lit from above and in front
      P.push([x, y, z, (0.3 + 0.7 * f) * light, 0]); i++;
    }
    for (let i = 0; i < cer; i++) {
      const u = rnd() * 2 - 1, th = rnd() * TAU, r0 = Math.sqrt(1 - u * u);
      let x = r0 * Math.cos(th) * 0.44, y = -0.36 + u * 0.19, z = -0.6 + r0 * Math.sin(th) * 0.27;
      const band = Math.abs(Math.sin(y * 70 + Math.sin(x * 9) * 1.2));
      P.push([x, y, z, (0.2 + 0.8 * band) * (0.55 + 0.45 * Math.max(0, u)), 1]);
    }
    for (let i = 0; i < stem; i++) {
      const th = rnd() * TAU, h = rnd();
      P.push([Math.cos(th) * 0.085 * (1 - h * 0.25), -0.18 - h * 0.62, -0.22 - h * 0.12 + Math.sin(th) * 0.085, 0.45 + 0.3 * rnd(), 2]);
    }
    return (CLOUD = { n, P });
  }

  /* ---------- glow sprites ---------- */
  const sprites = {};
  function sprite(col) {
    if (sprites[col]) return sprites[col];
    const c = document.createElement("canvas"); c.width = c.height = 96; const g = c.getContext("2d"), [r, gg, b] = hex(col);
    const gr = g.createRadialGradient(48, 48, 0, 48, 48, 48);
    gr.addColorStop(0, `rgba(255,255,255,1)`); gr.addColorStop(0.12, `rgba(${r},${gg},${b},0.95)`); gr.addColorStop(0.35, `rgba(${r},${gg},${b},0.35)`); gr.addColorStop(1, `rgba(${r},${gg},${b},0)`);
    g.fillStyle = gr; g.fillRect(0, 0, 96, 96); return (sprites[col] = c);
  }

  function mount(cv, o) {
    const mini = !!o.mini, ctx = cv.getContext("2d"), reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const C = cloud(mini ? 2600 : 9000);
    const COL = Object.fromEntries(Object.entries(o.colors).map(([k, v]) => [k, hex(v)]));
    const colHex = (i) => o.nodes[i].col || o.colors[o.nodes[i].cl], NRGB = o.nodes.map((n, i) => hex(colHex(i)));
    // neurons: anchored in their region, free to drift
    seed = 11;
    const byCl = {}; o.nodes.forEach((n, i) => (byCl[n.cl] = byCl[n.cl] || []).push(i));
    const N = o.nodes.map(() => ({}));
    o.nodes.forEach((n, i) => { if (n.pos) Object.assign(N[i], { home: n.pos.slice(), p: n.pos.slice(), v: [0, 0, 0], ph: rnd() * TAU, lv: o.levels[i] || 0, tl: o.levels[i] || 0 }); });
    Object.entries(byCl).forEach(([cl, ids]) => {
      ids = ids.filter((i) => !o.nodes[i].pos); if (!ids.length || !o.anchors || !o.anchors[cl]) return;
      const [ax, ay, az, ar] = o.anchors[cl];
      ids.forEach((i, k) => { // Fibonacci sphere inside the region
        const t = (k + 0.5) / ids.length, inc = Math.acos(1 - 2 * t), az2 = k * 2.39996, rr = ar * (0.55 + 0.45 * Math.cbrt(t));
        const p = [ax + rr * Math.sin(inc) * Math.cos(az2) * 0.9, ay + rr * Math.cos(inc) * 0.8, az + rr * Math.sin(inc) * Math.sin(az2)];
        Object.assign(N[i], { home: p.slice(), p: p.slice(), v: [0, 0, 0], ph: rnd() * TAU, lv: o.levels[i] || 0, tl: o.levels[i] || 0 });
      });
    });
    const E = o.edges.map((e) => ({ ...e, sig: [], formedAt: 0 }));
    const adj = N.map(() => new Set()); E.forEach((e) => { adj[e.a].add(e.b); adj[e.b].add(e.a); });
    // tiny background neurons: the brain's untapped potential, lighting up as she learns
    seed = 23; const M = [];
    for (let i = 0; i < (mini ? 60 : 150); i++) { const q = C.P[Math.floor(rnd() * C.P.length * 0.84)]; const s = 0.62 + rnd() * 0.3; M.push({ p: [q[0] * s + (q[0] > 0 ? 0.37 : -0.37) * (1 - s), 0.06 + (q[1] - 0.06) * s, q[2] * s], ph: rnd() * TAU, k: rnd() }); }
    const ML = []; M.forEach((m, i) => { const d = M.map((n, j) => [j, (m.p[0] - n.p[0]) ** 2 + (m.p[1] - n.p[1]) ** 2 + (m.p[2] - n.p[2]) ** 2]).filter((x) => x[0] !== i).sort((a, b) => a[1] - b[1]); d.slice(0, 2).forEach(([j, dd]) => { if (dd < 0.09 && i < j) ML.push([i, j]); }); });

    let W = 0, H = 0, dpr = 1, yaw = o.yaw ?? (mini ? -0.95 : -0.95), pitch = o.pitch ?? 0.2, zoom = 1, auto = !reduce, hover = -1, sel = -1, drag = null, last = performance.now(), raf = 0, visible = true, idleT = 0, dead = false;
    const progress = () => { const lv = N.map((n) => n.tl); return lv.reduce((a, b) => a + b, 0) / (lv.length * 4); };
    function resize() { const r = cv.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1); W = Math.max(50, r.width); H = Math.max(50, r.height); cv.width = W * dpr; cv.height = H * dpr; }
    function rot(p) { const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch); const x = p[0] * cy + p[2] * sy, z1 = -p[0] * sy + p[2] * cy, y = p[1] * cp - z1 * sp, z = p[1] * sp + z1 * cp; return [x, y, z]; }
    function proj(p) { const r = rot(p), d = 3.1, f = (Math.min(W, H * 1.3) * 1.32 * zoom) / (d - r[2]); return [W / 2 + r[0] * f, H * 0.53 - r[1] * f, r[2], f]; }
    function unproj(sx, sy, z) { const d = 3.1, f = (Math.min(W, H * 1.3) * 1.32 * zoom) / (d - z); const x = (sx - W / 2) / f, y = -(sy - H * 0.53) / f; const cy = Math.cos(yaw), sy2 = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch); const y1 = y * cp + z * sp, z1 = -y * sp + z * cp; return [x * cy - z1 * sy2, y1, x * sy2 + z1 * cy]; }

    function physics(dt) {
      const k = Math.min(dt, 0.05) * 60;
      N.forEach((n, i) => {
        if (drag && drag.node === i) return;
        const f = [0, 0, 0];
        for (let a = 0; a < 3; a++) f[a] += (n.home[a] - n.p[a]) * 0.012;           // home spring
        N.forEach((m, j) => { if (i === j) return; const d = [n.p[0] - m.p[0], n.p[1] - m.p[1], n.p[2] - m.p[2]], dd = d[0] * d[0] + d[1] * d[1] + d[2] * d[2] + 1e-4; if (dd < 0.03) { const s = 0.00035 / dd; for (let a = 0; a < 3; a++) f[a] += d[a] * s; } });
        adj[i].forEach((j) => { const m = N[j]; if (!(n.lv > 0.5 && m.lv > 0.5)) return; const st = Math.min(n.lv, m.lv) / 4; for (let a = 0; a < 3; a++) f[a] += (m.p[a] - n.p[a]) * 0.0016 * st; }); // formed pathways pull skills together
        if (!reduce) { const t = performance.now() / 1000 + n.ph; f[0] += Math.sin(t * 0.7) * 0.00018; f[1] += Math.cos(t * 0.53) * 0.00018; f[2] += Math.sin(t * 0.61 + 1) * 0.00018; }
        for (let a = 0; a < 3; a++) { n.v[a] = (n.v[a] + f[a] * k) * Math.pow(0.86, k); n.p[a] += n.v[a] * k; }
      });
      N.forEach((n) => { n.lv += (n.tl - n.lv) * Math.min(1, dt * 3.2); });
    }

    function curve(A, B) { // a pathway bows outward from the brain's core, like a fibre tract
      const m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2], c = [m[0] * 0.25, 0.08 + (m[1] - 0.08) * 0.25, m[2] * 0.25];
      return [m[0] + (m[0] - c[0]) * 0.35, m[1] + (m[1] - c[1]) * 0.35 + 0.04, m[2] + (m[2] - c[2]) * 0.35];
    }
    const qpt = (a, c, b, t) => { const u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]; };

    function draw(now) {
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      if (auto && !drag) yaw += dt * (mini ? 0.16 : 0.09);
      physics(dt);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const bg = ctx.createRadialGradient(W / 2, H * 0.48, 10, W / 2, H * 0.5, Math.max(W, H) * 0.75);
      bg.addColorStop(0, "#151b4a"); bg.addColorStop(0.55, "#0b0f2e"); bg.addColorStop(1, "#05071a");
      ctx.globalCompositeOperation = "source-over"; ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      const prog = progress(), focus = hover >= 0 ? hover : sel;
      // 1. cortex point cloud, depth-shaded in alpha buckets, over a faint inner glow
      ctx.globalCompositeOperation = "lighter";
      { const c0 = proj([0, 0.08, 0]), rr = c0[3] * 0.95, gl = ctx.createRadialGradient(c0[0], c0[1], 0, c0[0], c0[1], rr); gl.addColorStop(0, `rgba(90,105,255,${0.10 + 0.12 * prog})`); gl.addColorStop(1, "rgba(90,105,255,0)"); ctx.fillStyle = gl; ctx.fillRect(c0[0] - rr, c0[1] - rr, rr * 2, rr * 2); }
      const B = [[], [], [], [], [], []], pz = 1.1 * (mini ? 0.9 : 1);
      for (const q of C.P) { const s = proj(q), depth = (s[2] + 0.9) / 1.8, a = q[3] * (0.12 + 0.88 * depth * depth); const bi = Math.min(5, Math.max(0, Math.floor(a * 6))); B[bi].push(s); }
      for (let bi = 0; bi < 6; bi++) { ctx.fillStyle = `rgba(146,164,255,${0.12 + bi * 0.17})`; ctx.beginPath(); const sz = pz * (0.75 + bi * 0.18) * Math.max(1, (B[bi][0] ? B[bi][0][3] : 360) / 380); for (const s of B[bi]) ctx.rect(s[0] - sz / 2, s[1] - sz / 2, sz, sz); ctx.fill(); }
      // 2. background micro-neurons and their faint links
      const lit = Math.floor(M.length * Math.min(1, prog * 1.15));
      ctx.lineWidth = 0.6;
      ML.forEach(([i, j]) => { if (i >= lit || j >= lit) return; const a = proj(M[i].p), b = proj(M[j].p); ctx.strokeStyle = `rgba(150,170,255,${0.07 + 0.08 * (a[2] + 1) / 2})`; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); });
      M.forEach((m, i) => { const s = proj(m.p), on = i < lit, tw = reduce ? 1 : 0.6 + 0.4 * Math.sin(now / 900 + m.ph); const r = (on ? 1.6 : 0.9) * (s[3] / 330); ctx.fillStyle = on ? `rgba(190,205,255,${0.35 * tw})` : "rgba(110,120,200,0.18)"; ctx.beginPath(); ctx.arc(s[0], s[1], Math.max(0.6, r), 0, TAU); ctx.fill(); });
      // 3. pathways between skills
      const S = N.map((n) => proj(n.p));
      E.forEach((e, ei) => {
        const A = N[e.a], Bn = N[e.b], la = A.lv, lb = Bn.lv, formed = la > 0.5 && lb > 0.5;
        const ctl = curve(A.p, Bn.p), pa = S[e.a], pb = S[e.b], pc = proj(ctl), dep = (pa[2] + pb[2] + 2) / 4;
        const dim = focus >= 0 && !(e.a === focus || e.b === focus) ? 0.18 : 1, hl = focus >= 0 && (e.a === focus || e.b === focus);
        if (!formed) { if (mini) return; ctx.setLineDash([2, 5]); ctx.lineWidth = 0.8; ctx.strokeStyle = `rgba(110,120,200,${0.16 * dim})`; ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.quadraticCurveTo(pc[0], pc[1], pb[0], pb[1]); ctx.stroke(); ctx.setLineDash([]); return; }
        if (!e.formedAt) e.formedAt = now;
        const st = Math.min(la, lb) / 4, ca = NRGB[e.a], cb = NRGB[e.b], g = ctx.createLinearGradient(pa[0], pa[1], pb[0], pb[1]);
        const al = (0.18 + 0.5 * st) * (0.45 + 0.55 * dep) * dim * (hl ? 1.6 : 1);
        g.addColorStop(0, rgba(ca, Math.min(1, al))); g.addColorStop(1, rgba(cb, Math.min(1, al)));
        ctx.strokeStyle = g; ctx.lineWidth = (0.8 + st * 2.6) * (pa[3] / 360) * (hl ? 1.5 : 1) * (e.kind === "hub" ? 1.5 : e.kind === "ev" ? 0.6 : 1); ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.quadraticCurveTo(pc[0], pc[1], pb[0], pb[1]); ctx.stroke();
        const born = (now - e.formedAt) / 900; if (born < 1 && !reduce) { const p = qpt(pa, pc, pb, born); ctx.drawImage(sprite("#ffffff"), p[0] - 14, p[1] - 14, 28, 28); }
        // signals fire along strong pathways
        if (st >= 0.74 && !reduce && dim > 0.5) {
          if (e.sig.length < (hl ? 3 : 1) && Math.random() < dt * (hl ? 2.2 : 0.55)) e.sig.push({ t: 0, sp: 0.35 + Math.random() * 0.4, dir: Math.random() < 0.5 });
          e.sig = e.sig.filter((s) => (s.t += dt * s.sp) < 1);
          e.sig.forEach((s) => { const t = s.dir ? s.t : 1 - s.t, p = qpt(pa, pc, pb, t), r = 9 * (pa[3] / 360) * (hl ? 1.4 : 1); ctx.drawImage(sprite("#cfe0ff"), p[0] - r, p[1] - r, r * 2, r * 2); });
        }
      });
      // 4. neurons, back to front
      const order = N.map((_, i) => i).sort((a, b) => S[a][2] - S[b][2]);
      order.forEach((i) => {
        const n = N[i], s = S[i], lv = n.lv, col = colHex(i), c = NRGB[i], dep = 0.4 + 0.6 * (s[2] + 1) / 2, big = o.nodes[i].hub ? 1.75 : o.hubLabels ? 0.62 : 1;
        const dim = focus >= 0 && i !== focus && !adj[focus].has(i) ? 0.25 : 1, sc = s[3] / 360, pulse = reduce ? 1 : 1 + 0.08 * Math.sin(now / 600 + n.ph) * (lv / 4);
        if (lv < 0.5) { ctx.globalCompositeOperation = "source-over"; ctx.strokeStyle = `rgba(120,130,210,${0.55 * dim * dep})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(s[0], s[1], 3.4 * sc * (mini ? 0.8 : 1) * Math.sqrt(big), 0, TAU); ctx.stroke(); ctx.globalCompositeOperation = "lighter"; return; }
        const r = (10 + lv * 9) * sc * pulse * (mini ? 0.75 : 1) * (i === focus ? 1.35 : 1) * big;
        ctx.globalAlpha = Math.min(1, (0.35 + lv * 0.17) * dep * dim); ctx.drawImage(sprite(col), s[0] - r, s[1] - r, r * 2, r * 2);
        ctx.globalAlpha = dim; ctx.fillStyle = lv >= 3.5 ? "#ffffff" : rgba(c.map((v) => Math.round(v + (255 - v) * (lv / 4) * 0.7)), 0.95 * dep);
        ctx.beginPath(); ctx.arc(s[0], s[1], (1.6 + lv * 0.9) * sc * (mini ? 0.8 : 1) * Math.sqrt(big), 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
      });
      ctx.globalCompositeOperation = "source-over";
      // 5. labels: regions always, skills on hover/selection or when zoomed in
      if (!mini) {
        const regions = {}; o.nodes.forEach((n, i) => { const r = regions[n.cl] = regions[n.cl] || [0, 0, 0, 0]; r[0] += S[i][0]; r[1] += S[i][1]; r[2] += S[i][2]; r[3]++; });
        ctx.textAlign = "center"; ctx.font = o.hubLabels ? "800 12.5px Outfit, system-ui, sans-serif" : "800 13px Outfit, system-ui, sans-serif";
        const L = o.hubLabels
          ? o.nodes.map((n, i) => [n, i]).filter(([n]) => n.hub).map(([n, i]) => { const t = n.label; return { i, rgb: NRGB[i], t, x: S[i][0], y: S[i][1] - (14 + N[i].lv * 6) * (S[i][3] / 360) - 8, z: S[i][2], w: ctx.measureText(t).width }; }).sort((a, b) => a.y - b.y)
          : Object.entries(regions).map(([cl, r]) => { const t = o.regionName[cl].toUpperCase(); return { cl, rgb: COL[cl], t, x: r[0] / r[3], y: r[1] / r[3] - 46 * (S[0][3] / 360), z: r[2] / r[3], w: ctx.measureText(t).width }; }).sort((a, b) => a.y - b.y);
        // place each label above, below, right or left of its neuron — nearest neurons first — and skip any that can't fit
        L.sort((p, q) => (p.i === focus ? -1 : q.i === focus ? 1 : q.z - p.z));
        const box = []; const hit = (x, y, w) => box.some((q) => x - w / 2 - 4 < q[0] + q[2] / 2 && q[0] - q[2] / 2 < x + w / 2 + 4 && Math.abs(y - q[1]) < 15);
        L.forEach((l) => { const cy = o.hubLabels ? S[l.i][1] : l.y + 14, off = o.hubLabels ? (14 + N[l.i].lv * 6) * (S[l.i][3] / 360) + 6 : 14;
          const tries = [[l.x, cy - off], [l.x, cy + off + 10], [l.x + l.w / 2 + off, cy + 4], [l.x - l.w / 2 - off, cy + 4]];
          const ok = tries.find(([x, y]) => !hit(x, y, l.w)); if (!ok) { l.skip = true; return; } l.x = ok[0]; l.y = ok[1]; box.push([l.x, l.y, l.w]); });
        L.forEach((l) => { if (l.skip) return; const a = 0.5 + 0.5 * (l.z + 1) / 2, on = focus >= 0 && (l.i === focus || (l.i != null && adj[focus].has(l.i))); ctx.fillStyle = rgba(l.rgb, a * (focus >= 0 && !on ? 0.4 : 1)); ctx.fillText(l.t, l.x, l.y); });
        ctx.font = "700 12px 'Nunito Sans', system-ui, sans-serif";
        // skill labels: the focused one first, then the nearest, skipping any that would overlap
        const want = N.map((_, i) => i).filter((i) => !(o.hubLabels && o.nodes[i].hub)).filter((i) => i === focus || (focus >= 0 && adj[focus].has(i)) || (zoom > 1.45 && N[i].lv > 0.5)).sort((a, b) => (a === focus ? -1 : b === focus ? 1 : S[b][2] - S[a][2]));
        const placed = [];
        want.forEach((i) => { const s = S[i], t = o.nodes[i].label, w = ctx.measureText(t).width + 12, rc = [s[0] - w / 2, s[1] + 12, w, 20];
          if (placed.some((q) => rc[0] < q[0] + q[2] + 4 && q[0] < rc[0] + rc[2] + 4 && rc[1] < q[1] + q[3] + 2 && q[1] < rc[1] + rc[3] + 2)) return; placed.push(rc);
          ctx.globalAlpha = i === focus ? 1 : 0.85; ctx.fillStyle = "rgba(8,10,34,0.8)"; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(rc[0], rc[1], w, 20, 6) : ctx.rect(rc[0], rc[1], w, 20); ctx.fill(); ctx.fillStyle = i === focus ? "#ffffff" : "#c9cff5"; ctx.fillText(t, s[0], s[1] + 26); ctx.globalAlpha = 1; });
      }
      if (!reduce && visible && !dead) raf = requestAnimationFrame(draw);
    }
    function start() { cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(draw); }

    /* ---------- interaction: rotate, zoom, hover, drag neurons, select ---------- */
    const pick = (x, y) => { let best = -1, bd = Infinity; N.forEach((n, i) => { const s = proj(n.p), d = (s[0] - x) ** 2 + (s[1] - y) ** 2, lim = (o.nodes[i].hub ? 30 : 20) ** 2; if (d < lim && d < bd) { bd = d; best = i; } }); return best; };
    const pt = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const ptrs = new Map(); let pinch0 = 0, zoom0 = 1, moved = 0;
    if (!mini) {
      cv.style.touchAction = "none"; cv.style.cursor = "grab";
      cv.addEventListener("pointerdown", (e) => { cv.setPointerCapture(e.pointerId); const [x, y] = pt(e); ptrs.set(e.pointerId, [x, y]); moved = 0; auto = false; clearTimeout(idleT);
        if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); zoom0 = zoom; drag = { pinch: true }; return; }
        const i = pick(x, y); drag = i >= 0 ? { node: i, z: rot(N[i].p)[2] } : { rot: true, x, y, yaw, pitch }; cv.style.cursor = "grabbing"; if (reduce) start(); });
      cv.addEventListener("pointermove", (e) => { const [x, y] = pt(e);
        if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, [x, y]);
        if (drag && drag.pinch && ptrs.size === 2) { const [a, b] = [...ptrs.values()]; zoom = Math.max(0.7, Math.min(2.6, zoom0 * Math.hypot(a[0] - b[0], a[1] - b[1]) / (pinch0 || 1))); if (reduce) start(); return; }
        if (drag && drag.rot) { moved += Math.abs(e.movementX || 0) + Math.abs(e.movementY || 0); yaw = drag.yaw + (x - drag.x) * 0.008; pitch = Math.max(-1.1, Math.min(1.1, drag.pitch + (y - drag.y) * 0.006)); if (reduce) start(); return; }
        if (drag && drag.node != null) { moved += 3; const w = unproj(x, y, drag.z), n = N[drag.node]; n.p = w; n.v = [0, 0, 0]; if (reduce) start(); return; }
        const h = pick(x, y); if (h !== hover) { hover = h; cv.style.cursor = h >= 0 ? "pointer" : "grab"; if (reduce) start(); } });
      const up = (e) => { const [x, y] = pt(e); ptrs.delete(e.pointerId); const d = drag; drag = null; cv.style.cursor = "grab";
        if (d && d.node != null && moved < 6) { sel = d.node === sel ? -1 : d.node; o.onSelect && o.onSelect(sel); }
        else if (d && d.rot && moved < 4) { const i = pick(x, y); if (i < 0 && sel >= 0) { sel = -1; o.onSelect && o.onSelect(-1); } }
        idleT = setTimeout(() => { if (!reduce) auto = true; }, 6000); if (reduce) start(); };
      cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
      cv.addEventListener("pointerleave", () => { if (!drag) { hover = -1; if (reduce) start(); } });
      cv.addEventListener("wheel", (e) => { e.preventDefault(); zoom = Math.max(0.7, Math.min(2.6, zoom * Math.exp(-e.deltaY * 0.0015))); if (reduce) start(); }, { passive: false });
      cv.addEventListener("dblclick", () => { zoom = 1; yaw = -0.95; pitch = 0.2; if (reduce) start(); });
    }
    const ro = new ResizeObserver(() => { resize(); if (reduce) start(); }); ro.observe(cv);
    const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible && !reduce) start(); }); io.observe(cv);
    const vis = () => { if (document.visibilityState === "visible" && !reduce) start(); else cancelAnimationFrame(raf); }; document.addEventListener("visibilitychange", vis);
    resize(); start();
    Object.defineProperty(cv, "__nodes", { value: () => N.map((n) => proj(n.p).slice(0, 2)), configurable: true }); // used by tests
    return {
      setLevels(lv) { lv.forEach((v, i) => { if (N[i]) N[i].tl = v; }); E.forEach((e) => { if (!(lv[e.a] > 0 && lv[e.b] > 0)) e.formedAt = 0; }); if (reduce) { N.forEach((n) => (n.lv = n.tl)); start(); } },
      select(i) { sel = i; if (reduce) start(); },
      zoomBy(f) { zoom = Math.max(0.7, Math.min(2.6, zoom * f)); if (reduce) start(); },
      reset() { zoom = 1; yaw = -0.95; pitch = 0.2; sel = -1; if (reduce) start(); },
      destroy() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", vis); },
    };
  }
  window.Brain3D = { mount };
})();
