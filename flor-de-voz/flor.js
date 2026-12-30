// Transforma um áudio de voz numa flor: cada sílaba vira uma pétala.
// Força da voz = comprimento; duração = largura; tom = cor; pausas = folhas no caule.
function analisar(x, sr) {
  const h = Math.round(sr * .02), n = Math.floor(x.length / h), e = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0; for (let k = i * h; k < (i + 1) * h; k++) s += x[k] * x[k]; e[i] = Math.sqrt(s / h); }
  const v = e.map((_, i) => ((e[i - 1] ?? 0) + e[i] * 2 + (e[i + 1] ?? 0)) / 4), mx = v.reduce((a, b) => Math.max(a, b), 1e-6);
  for (let i = 0; i < n; i++) v[i] /= mx;
  const tom = i => {
    const a = Math.max(0, i * h - Math.round(sr * .02)), L = Math.round(sr * .04); let bm = 0, bl = 0;
    for (let l = Math.round(sr / 420); l < sr / 75; l += 1) {
      let s = 0, p = 0, q = 0;
      for (let k = a; k < a + L && k + l < x.length; k += 2) { s += x[k] * x[k + l]; p += x[k] * x[k]; q += x[k + l] * x[k + l]; }
      const c = s / Math.sqrt(p * q + 1e-9); if (c > bm + .02) { bm = c; bl = l; }
    }
    return bm > .4 ? sr / bl : 0;
  };
  const sil = [], pausas = []; let vale = 0, ult = -99;
  for (let i = 1; i < n - 1; i++) {
    vale = Math.min(vale, v[i]);
    if (v[i] > .13 && v[i] >= v[i - 1] && v[i] > v[i + 1] && i - ult > 5 && v[i] - vale > .06) {
      let a = i, b = i; while (a > 0 && v[a] > v[i] * .5) a--; while (b < n - 1 && v[b] > v[i] * .5) b++;
      if (ult > 0 && (i - ult) * .02 > .42) pausas.push(ult * .02 + .1);
      sil.push({ t: a * .02, f: v[i], d: (b - a) * .02, p: tom(i) }); ult = i; vale = v[i];
    }
  }
  const ps = sil.map(s => s.p).filter(Boolean).sort((a, b) => a - b), lo = ps[ps.length * .08 | 0] || 100, hi = ps[ps.length * .92 | 0] || 250;
  for (const s of sil) s.c = s.p ? Math.min(1, Math.max(0, (s.p - lo) / (hi - lo + 1))) : .5;
  return { dur: x.length / sr, sil, pausas, onda: v };
}
const suave = u => { u = Math.min(1, Math.max(0, u)); return 1 - (1 - u) ** 3; };
const CORES = [[122, 14, 74], [206, 24, 86], [245, 78, 62], [255, 158, 44]];
function cor(c, a) { const k = c * 3, i = Math.min(2, k | 0), f = k - i; return `rgba(${CORES[i].map((v, j) => Math.round(v + (CORES[i + 1][j] - v) * f)).join()},${a})`; }
function petala(g, ang, L, W, c, u) {
  if (u <= 0) return;
  const l = L * suave(u), w = W * suave(u * .9);
  g.save(); g.rotate(ang);
  const gr = g.createLinearGradient(0, 0, 0, -l); gr.addColorStop(0, cor(Math.max(0, c - .35), .92)); gr.addColorStop(.55, cor(c, .8)); gr.addColorStop(1, cor(Math.min(1, c + .25), .62));
  g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0);
  g.bezierCurveTo(-w * .5, -l * .22, -w * .95, -l * .78, -w * .16, -l * .97); g.quadraticCurveTo(0, -l * 1.03, w * .16, -l * .97);
  g.bezierCurveTo(w * .95, -l * .78, w * .5, -l * .22, 0, 0); g.fill();
  g.strokeStyle = cor(Math.max(0, c - .5), .3); g.lineWidth = L * .006;
  for (const k of [-.42, -.2, 0, .2, .42]) { g.beginPath(); g.moveTo(0, -l * .08); g.quadraticCurveTo(w * k * 1.1, -l * .5, w * k * .55, -l * .86); g.stroke(); }
  g.restore();
}
// t em segundos desde o começo do áudio
function desenhar(g, W, H, d, t, txt) {
  const R = Math.min(W * .43, H * .245), cx = W / 2, cy = H * .47, pe = H * .845;
  g.globalCompositeOperation = 'source-over'; g.fillStyle = '#ffd9cf'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#ffc4b5'; g.beginPath(); g.ellipse(cx, H * .97, W * .95, H * .15, 0, 0, 7); g.fill();
  const prog = Math.min(1, Math.max(0, t / d.dur)), cres = suave(Math.min(1, (t + .7) / 1.3));
  const curva = u => cx + Math.sin(u * 3.1) * W * .035;
  g.lineCap = 'round'; g.strokeStyle = '#1f5b45'; g.lineWidth = W * .012; g.beginPath();
  for (let i = 0; i <= 40 * cres; i++) { const u = i / 40, y = pe + (cy - pe) * u; i ? g.lineTo(curva(1 - u) - (curva(0) - cx) * u, y) : g.moveTo(curva(1), y); } g.stroke();
  d.pausas.slice(0, 7).forEach((p, i, a) => {
    const s = suave((t - p) / .8); if (s <= 0) return; const u = .12 + .3 * i / Math.max(1, a.length), y = pe + (cy - pe) * u, l = W * .2 * s, z = i % 2 ? 1 : -1;
    g.save(); g.translate(curva(1 - u), y); g.rotate(z * 1.02); g.fillStyle = i % 2 ? '#2d7a5b' : '#246a4e'; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-l * .32, -l * .3, -l * .2, -l * .8, 0, -l); g.bezierCurveTo(l * .2, -l * .8, l * .32, -l * .3, 0, 0); g.fill();
    g.strokeStyle = '#174534'; g.lineWidth = W * .003; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -l * .9); g.stroke(); g.restore();
  });
  g.save(); g.translate(cx, cy); g.rotate(Math.sin(t * .9) * .012); g.globalCompositeOperation = 'multiply';
  const n = d.sil.length, rep = n < 9 ? 3 : n < 16 ? 2 : 1;
  d.sil.forEach((s, i) => {
    const u = (t - s.t) / .7, capa = 1 - .52 * i / Math.max(1, n - 1), L = R * capa * (.62 + .38 * s.f), w = R * (.2 + Math.min(.3, s.d) * .75) * (.6 + .4 * capa) * (n > 40 ? .75 : 1);
    for (let k = 0; k < rep; k++) petala(g, i * 2.39996 + k * 6.28319 / rep, L, w, s.c, u);
  });
  g.globalCompositeOperation = 'source-over';
  const fim = suave((t - d.dur) / .9), m = 90;
  g.fillStyle = '#5b0f3a'; g.beginPath(); g.arc(0, 0, R * .075 * cres, 0, 7); g.fill();
  for (let i = 0; i < m; i++) { const q = d.onda[i / m * d.onda.length | 0], a = i * 2.39996, r = R * (.03 + .16 * Math.sqrt(i / m)) * fim * (.8 + .5 * q); g.fillStyle = i % 3 ? '#ffd23f' : '#ff9e2c'; g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, R * (.006 + .012 * q) * fim, 0, 7); g.fill(); }
  g.restore();
  // balão do áudio
  const bw = W * .8, bh = W * .15, bx = (W - bw) / 2, by = H * .085, f = (p, s) => `${p} ${W * s}px "Hanken Grotesk", system-ui, sans-serif`;
  g.fillStyle = '#fff'; g.beginPath(); g.roundRect(bx, by, bw, bh, bh * .32); g.fill();
  g.fillStyle = '#5b0f3a'; g.beginPath(); g.arc(bx + bh * .5, by + bh * .5, bh * .29, 0, 7); g.fill();
  g.fillStyle = '#fff'; const px = bx + bh * .5, py = by + bh * .5, q = bh * .12; g.beginPath();
  if (prog > 0 && prog < 1) { g.rect(px - q * .9, py - q, q * .6, q * 2); g.rect(px + q * .3, py - q, q * .6, q * 2); } else { g.moveTo(px - q * .7, py - q); g.lineTo(px + q, py); g.lineTo(px - q * .7, py + q); } g.fill();
  const nb = 44, x0 = bx + bh, xw = bw - bh * 1.35;
  for (let i = 0; i < nb; i++) { const a = d.onda[i / nb * d.onda.length | 0], hh = bh * (.08 + .5 * a); g.fillStyle = i / nb < prog ? '#ce1856' : '#e3c9c9'; g.beginPath(); g.roundRect(x0 + i * xw / nb, py - hh / 2, xw / nb * .55, hh, 9); g.fill(); }
  g.fillStyle = '#5b0f3a'; g.textAlign = 'center'; g.font = f(600, .043); g.fillText(txt.de, cx, by - W * .035);
  if (fim > 0) { g.globalAlpha = fim; g.font = f(800, .066); let s = .066; while (g.measureText(txt.frase).width > W * .9 && s > .03) g.font = f(800, s -= .003); g.fillText(txt.frase, cx, H * .905); g.font = f(600, .031); g.fillText(txt.rodape, cx, H * .94); g.globalAlpha = 1; }
}
if (typeof module !== 'undefined') module.exports = { analisar, desenhar };
