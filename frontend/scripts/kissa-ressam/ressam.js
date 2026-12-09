// Ressam: koddan, telifsiz, "mat boyama" tarzı sahneler (SVG → WebP).
// Her sahne { arka, on } döndürür; kapak = arka + on (+ gren, vinyet).
const W = 900, H = 1200;
let _u = 0; const uid = (p = 'g') => `${p}${++_u}`;
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function noise1(seed) { const r = rng(seed); const g = Array.from({ length: 1024 }, () => r()); return (x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return g[i & 1023] * (1 - u) + g[(i + 1) & 1023] * u; }; }
function fbm(seed, oct = 6) { const ns = Array.from({ length: oct }, (_, k) => noise1(seed * 31 + k * 97)); return (x) => { let s = 0, a = 1, f = 1, n = 0; for (const N of ns) { s += a * N(x * f); n += a; a *= 0.5; f *= 2.03; } return s / n; }; }
const f1 = (n) => Math.round(n * 10) / 10;
const mix = (a, b, t) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

// ── Ortak filtreler ──
function defs() {
  return `
  <filter id="gren" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope="0.5"/></feComponentTransfer></filter>
  <filter id="kenar" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="yaprak" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="3" seed="11" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="16" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="doku" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.05" numOctaves="4" seed="9" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.05" result="a"/><feComposite in="a" in2="SourceGraphic" operator="in"/></filter>
  <filter id="b1"><feGaussianBlur stdDeviation="1.2"/></filter><filter id="b05" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="0.45"/></filter>
  <filter id="b3" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter>
  <filter id="b8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>
  <filter id="b20" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="20"/></filter>
  <filter id="b40" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="40"/></filter>`;
}

// ── Gökyüzü ──
function gok(stops) {
  const id = uid('gok');
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})"/>`;
}
function parilti(x, y, r, renk, op = 1) {
  const id = uid('pr');
  return `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${renk}" stop-opacity="${op}"/><stop offset="0.35" stop-color="${renk}" stop-opacity="${op * 0.35}"/><stop offset="1" stop-color="${renk}" stop-opacity="0"/></radialGradient></defs><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="url(#${id})" style="mix-blend-mode:screen"/>`;
}
function gunes(x, y, r, renk = '#FFE7B0', cekirdek = '#FFF9EA') {
  return parilti(x, y, r * 16, renk, 0.45) + parilti(x, y, r * 5, renk, 0.75) + `<circle cx="${x}" cy="${y}" r="${r}" fill="${cekirdek}" filter="url(#b1)"/>` + parilti(x, y, r * 2.2, '#FFFFFF', 0.7);
}
function hilal(x, y, r, renk = '#FFF3CF', gece = '#0b1a3a') {
  const m = uid('hm');
  return parilti(x, y, r * 9, '#cfe0ff', 0.25) + `<defs><mask id="${m}"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + r * 0.42}" cy="${y - r * 0.18}" r="${r * 0.86}" fill="#000"/></mask></defs><circle cx="${x}" cy="${y}" r="${r}" fill="${renk}" mask="url(#${m})"/>` + `<circle cx="${x}" cy="${y}" r="${r}" fill="${renk}" mask="url(#${m})" filter="url(#b3)" opacity="0.7"/>`;
}
function yildizlar(seed, n, y1, renk = '#FFF6DD') {
  const r = rng(seed); let s = '';
  for (let i = 0; i < n; i += 1) { const x = r() * W, y = Math.pow(r(), 1.6) * y1, rr = r() < 0.06 ? 1.8 + r() : 0.5 + r() * 0.9, o = 0.25 + r() * 0.7; s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr)}" fill="${renk}" opacity="${o.toFixed(2)}"/>`; if (rr > 1.8) s += parilti(x, y, 14, '#fff3d0', 0.5); }
  return s;
}
// Bulut: fraktal gürültü → alfa; gölge + ışık iki geçiş.
function bulut({ y0, y1, golge, isik, seed = 3, fx = 0.0022, fy = 0.008, yog = 1.7, esik = 0.62, op = 1, kay = 8 }) {
  const f = uid('bf'), m = uid('bm'), g = uid('bg');
  const cm = (c, t) => { const p = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255); return `0 0 0 0 ${p[0].toFixed(3)}  0 0 0 0 ${p[1].toFixed(3)}  0 0 0 0 ${p[2].toFixed(3)}  ${yog} 0 0 0 ${-(esik + t)}`; };
  return `<defs>
   <filter id="${f}a" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${fx} ${fy}" numOctaves="6" seed="${seed}"/><feColorMatrix type="matrix" values="${cm(golge, 0)}"/><feGaussianBlur stdDeviation="1.5"/></filter>
   <filter id="${f}b" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${fx} ${fy}" numOctaves="6" seed="${seed}"/><feColorMatrix type="matrix" values="${cm(isik, 0.12)}"/><feGaussianBlur stdDeviation="1"/><feOffset dy="${-kay}"/></filter>
   <linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.25" stop-color="#fff"/><stop offset="0.7" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
   <mask id="${m}"><rect x="0" y="${y0}" width="${W}" height="${y1 - y0}" fill="url(#${g})"/></mask></defs>
   <g mask="url(#${m})" opacity="${op}"><rect x="0" y="${y0}" width="${W}" height="${y1 - y0}" filter="url(#${f}a)"/><rect x="0" y="${y0}" width="${W}" height="${y1 - y0}" filter="url(#${f}b)"/></g>`;
}
function isinlar(x, y, { n = 9, renk = '#FFE3A0', op = 0.13, uzun = 1400, aci0 = 40, aci1 = 140, seed = 2 } = {}) {
  const r = rng(seed); const g = uid('ig'); let s = `<defs><radialGradient id="${g}" cx="${x}" cy="${y}" r="${uzun}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${renk}" stop-opacity="1"/><stop offset="1" stop-color="${renk}" stop-opacity="0"/></radialGradient></defs><g filter="url(#b8)" style="mix-blend-mode:screen" opacity="${op}">`;
  for (let i = 0; i < n; i += 1) { const a = ((aci0 + (aci1 - aci0) * (i + r() * 0.6) / n) * Math.PI) / 180, w = 0.012 + r() * 0.03; const p = (aa) => `${f1(x + Math.cos(aa) * uzun)} ${f1(y + Math.sin(aa) * uzun)}`; s += `<path d="M${x} ${y} L${p(a - w)} L${p(a + w)} Z" fill="url(#${g})"/>`; }
  return s + '</g>';
}
// ── Arazi ──
function sirt({ y, amp, frek = 1, seed = 1, tepe = [], adim = 5, keskin = 0, x0 = -20, x1 = W + 20, alt = H + 20 }) {
  const F = fbm(seed, 7); const pts = [];
  for (let x = x0; x <= x1; x += adim) {
    let v = F((x / 100) * frek + seed * 3.7); if (keskin) v = v * (1 - keskin) + (1 - Math.abs(2 * v - 1)) * keskin;
    let yy = y - (v - 0.5) * 2 * amp; for (const [tx, th, tw] of tepe) yy -= th * Math.exp(-((x - tx) ** 2) / (2 * tw * tw));
    pts.push([x, yy]);
  }
  const ust = pts.map((p) => `${f1(p[0])} ${f1(p[1])}`).join(' L');
  const yAt = (x) => { const i = Math.max(0, Math.min(pts.length - 1, Math.round((x - x0) / adim))); return pts[i][1]; };
  return { d: `M${x0} ${alt} L${ust} L${x1} ${alt} Z`, ust: `M${ust}`, yAt, pts };
}
function dag(s, { ust, alt, rim, rimOp = 0.55, doku = 0.35, kenar = true, sis, sisOp = 0.5, golgeYon = 0 }) {
  const g = uid('dg'), c = uid('dc');
  const top = Math.min(...s.pts.map((p) => p[1]));
  let o = `<defs><linearGradient id="${g}" x1="0" y1="${top}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${ust}"/><stop offset="0.5" stop-color="${alt}"/></linearGradient><clipPath id="${c}"><path d="${s.d}"/></clipPath></defs>`;
  o += `<path d="${s.d}" fill="url(#${g})" ${kenar ? 'filter="url(#kenar)"' : ''}/>`;
  if (doku) o += `<g clip-path="url(#${c})" opacity="${doku}"><rect x="0" y="${top}" width="${W}" height="${H - top}" fill="${mix(alt, '#000000', 0.35)}" filter="url(#doku)"/></g>`;
  if (golgeYon) { const gg = uid('gy'); o += `<defs><linearGradient id="${gg}" x1="${golgeYon > 0 ? 0 : 1}" y1="0" x2="${golgeYon > 0 ? 1 : 0}" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.28"/></linearGradient></defs><rect x="0" y="${top}" width="${W}" height="${H - top}" fill="url(#${gg})" clip-path="url(#${c})"/>`; }
  if (rim) o += `<path d="${s.ust}" fill="none" stroke="${rim}" stroke-width="2.2" opacity="${rimOp}" filter="url(#b1)"/>`;
  if (sis) { const sg = uid('sg'); o += `<defs><linearGradient id="${sg}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sis}" stop-opacity="0"/><stop offset="1" stop-color="${sis}" stop-opacity="${sisOp}"/></linearGradient></defs><rect x="0" y="${top}" width="${W}" height="${Math.max(10, (s.yAt(W / 2) - top) + 160)}" fill="url(#${sg})" clip-path="url(#${c})"/>`; }
  return o;
}
function sisBandi(y, h, renk, op = 0.5, seed = 5) {
  const r = rng(seed); let s = `<g filter="url(#b40)" opacity="${op}">`;
  for (let i = 0; i < 7; i += 1) s += `<ellipse cx="${f1(r() * W)}" cy="${f1(y + (r() - 0.5) * h * 0.5)}" rx="${f1(180 + r() * 260)}" ry="${f1(h * (0.25 + r() * 0.3))}" fill="${renk}"/>`;
  return s + '</g>';
}
function cimen(x0, x1, yf, { n = 260, renk = '#1d2a14', ucr = '#c9b36a', boy = 26, seed = 8, op = 1 }) {
  const r = rng(seed); let a = '', b = '';
  for (let i = 0; i < n; i += 1) { const x = x0 + r() * (x1 - x0), y = yf(x) + r() * 18, h = boy * (0.5 + r()), e = (r() - 0.5) * 16; const d = `M${f1(x)} ${f1(y)} Q${f1(x + e * 0.3)} ${f1(y - h * 0.6)} ${f1(x + e)} ${f1(y - h)}`; a += `<path d="${d}"/>`; if (r() < 0.35) b += `<path d="${d}"/>`; }
  return `<g fill="none" stroke="${renk}" stroke-width="1.6" stroke-linecap="round" opacity="${op}">${a}</g><g fill="none" stroke="${ucr}" stroke-width="0.9" opacity="${0.45 * op}">${b}</g>`;
}
function cicekler(x0, x1, yf, renkler, { n = 120, seed = 12, boy = 1 }) {
  const r = rng(seed); let s = '';
  for (let i = 0; i < n; i += 1) { const x = x0 + r() * (x1 - x0), y = yf(x) - r() * 30 * boy, k = renkler[Math.floor(r() * renkler.length)], rr = (2.2 + r() * 3.2) * boy; s += `<path d="M${f1(x)} ${f1(y + rr)} q${f1(-2)} ${f1(10 * boy)} ${f1(1)} ${f1(18 * boy)}" stroke="#2f4a1e" stroke-width="1.2" fill="none"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr)}" fill="${k}"/><circle cx="${f1(x - rr * 0.3)}" cy="${f1(y - rr * 0.3)}" r="${f1(rr * 0.45)}" fill="#fff" opacity="0.35"/>`; }
  return s;
}
// ── Ağaç (yaprak kümeleri + gövde) ──
function agac({ x, y, h, gen, koyu, acik, orta, gunesX = 1, seed = 21, govde = '#2b1d12', cicek, seyrek = 1, tac = 0.62 }) {
  const r = rng(seed); const c = uid('ac');
  orta = orta || mix(koyu, acik, 0.45);
  const tw = h * 0.045;
  let g = `<path d="M${f1(x - tw * 1.6)} ${y} Q${f1(x - tw * 0.6)} ${f1(y - h * 0.08)} ${f1(x - tw)} ${f1(y - h * 0.3)} Q${f1(x - tw * 0.8)} ${f1(y - h * 0.48)} ${f1(x - tw * 0.3)} ${f1(y - h * 0.6)} L${f1(x + tw * 0.35)} ${f1(y - h * 0.6)} Q${f1(x + tw * 0.9)} ${f1(y - h * 0.45)} ${f1(x + tw)} ${f1(y - h * 0.3)} Q${f1(x + tw * 0.7)} ${f1(y - h * 0.08)} ${f1(x + tw * 1.8)} ${y} Z" fill="${govde}"/>`;
  g += `<path d="M${f1(x + gunesX * tw * 0.5)} ${y} Q${f1(x + gunesX * tw * 0.7)} ${f1(y - h * 0.3)} ${f1(x + gunesX * tw * 0.2)} ${f1(y - h * 0.58)}" stroke="${acik}" stroke-width="${f1(tw * 0.35)}" fill="none" opacity="0.35" filter="url(#b1)"/>`;
  for (let i = 0; i < 7; i += 1) { const a = -Math.PI / 2 + (i / 6 - 0.5) * 2.6 + (r() - 0.5) * 0.3, L = h * (0.2 + r() * 0.16), sx = x + (r() - 0.5) * tw, sy = y - h * (0.4 + r() * 0.18); g += `<path d="M${f1(sx)} ${f1(sy)} Q${f1(sx + Math.cos(a) * L * 0.45)} ${f1(sy + Math.sin(a) * L * 0.7)} ${f1(sx + Math.cos(a) * L)} ${f1(sy + Math.sin(a) * L)}" stroke="${govde}" stroke-width="${f1(tw * (0.35 + r() * 0.25))}" fill="none" stroke-linecap="round"/>`; }
  const cy = y - h * tac; const kume = [];
  const lob = 9;
  for (let l = 0; l < lob; l += 1) {
    const la = -Math.PI + (l / (lob - 1)) * Math.PI + (r() - 0.5) * 0.3, ld = 0.55 + r() * 0.35;
    const lx = x + Math.cos(la) * gen * 0.42 * ld, ly = cy + Math.sin(la) * h * 0.26 * ld + h * 0.06, lr = h * (0.13 + r() * 0.07);
    for (let i = 0; i < 22 * seyrek; i += 1) { const a = r() * Math.PI * 2, d = Math.sqrt(r()); kume.push([lx + Math.cos(a) * d * lr, ly + Math.sin(a) * d * lr * 0.8, h * (0.025 + r() * 0.04)]); }
  }
  for (let i = 0; i < 40 * seyrek; i += 1) { const a = r() * Math.PI * 2, d = Math.sqrt(r()); kume.push([x + Math.cos(a) * d * gen * 0.34, cy + Math.sin(a) * d * h * 0.2 + h * 0.04, h * (0.03 + r() * 0.04)]); }
  g += `<defs><clipPath id="${c}">${kume.map(([a, b, rr]) => `<circle cx="${f1(a)}" cy="${f1(b)}" r="${f1(rr * 1.1)}"/>`).join('')}</clipPath></defs>`;
  g += `<g filter="url(#yaprak)">${kume.map(([a, b, rr]) => `<circle cx="${f1(a)}" cy="${f1(b)}" r="${f1(rr * 1.1)}" fill="${koyu}"/>`).join('')}</g>`;
  g += `<g filter="url(#yaprak)" clip-path="url(#${c})">${kume.map(([a, b, rr]) => `<circle cx="${f1(a + gunesX * rr * 0.35)}" cy="${f1(b - rr * 0.45)}" r="${f1(rr * 0.8)}" fill="${orta}"/>`).join('')}</g>`;
  g += `<g filter="url(#yaprak)" clip-path="url(#${c})">${kume.filter(([a, b]) => (a - x) * gunesX > -gen * 0.15 && b < cy + h * 0.1).map(([a, b, rr]) => `<circle cx="${f1(a + gunesX * rr * 0.55)}" cy="${f1(b - rr * 0.6)}" r="${f1(rr * 0.5)}" fill="${acik}"/>`).join('')}</g>`;
  if (cicek) { for (let i = 0; i < 260; i += 1) { const [a, b, rr] = kume[Math.floor(r() * kume.length)]; g += `<circle cx="${f1(a + (r() - 0.5) * rr * 1.6)}" cy="${f1(b + (r() - 0.5) * rr * 1.6)}" r="${f1(1.5 + r() * 2.8)}" fill="${cicek[Math.floor(r() * cicek.length)]}" opacity="0.92"/>`; } }
  return g;
}
// ── İnsan siluetleri (yüzsüz, arkadan/yandan ışık) ──
const KAFA = 'M-5.6 -84.5 Q-6.4 -94 0.5 -95.4 Q7.6 -94.6 7.2 -86 Q6.6 -80.5 1 -79.6 Q-4.6 -80 -5.6 -84.5Z';
const SARIK = 'M-7 -90 Q-8 -100.5 0.8 -102 Q9.6 -101 8.6 -90.5 Q5 -93.2 0.6 -93 Q-3.8 -93.2 -7 -90Z';
const POZ = {
  ayakta: 'M-8.5 -80 Q0 -82.5 8.5 -80 Q12.5 -69 12 -54 Q13 -30 15.5 -2 Q0 1 -14 -2 Q-12 -30 -11.5 -54 Q-11.8 -69 -8.5 -80Z M7 -78 Q12.5 -64 11.5 -46 Q10 -43 8 -45 Q8.5 -60 4 -74Z M-9 -1 L-1 -1 L-1 1 L-10 1Z M3 -1 L12 -1 L13 1 L3 1Z',
  yuru: 'M-8.5 -80 Q0 -82.5 8.5 -80 Q12.5 -69 12.5 -54 Q15 -30 21 -3 L15 0 Q2 -1 -8 -2 Q-12 -30 -11.5 -54 Q-11.8 -69 -8.5 -80Z M-9 -4 L-17 -1 L-16 1 L-7 0Z M14 -2 L24 -1 L24 1 L13 1Z',
  diz: 'M-17 0 Q-19 -14 -11 -22 Q0 -28 11 -24 Q17 -12 19 0Z M-11 -21 Q-13 -40 -3 -54 Q5 -61 12 -57 Q17 -45 13 -26Z M8 -51 Q18 -36 24 -10 Q25 -6 22 -6 Q14 -30 4 -44Z',
  otur: 'M-15 0 Q-17 -10 -9 -16 L14 -17 Q21 -13 21 -4 Q21 0 15 0Z M-9 -14 Q-11 -40 -6 -52 Q0 -56 7 -52 Q11 -40 10 -15Z M5 -48 Q12 -36 14 -20 Q12 -18 10 -20 Q8 -34 2 -44Z',
};
const KAFA_DIZ = 'M8 -60 Q8 -69 14.5 -70 Q21 -69 20.5 -61 Q20 -55.5 14.5 -55 Q9 -55.5 8 -60Z';
const SARIK_DIZ = 'M6.6 -64 Q6 -73.5 14.2 -75 Q22.4 -74 21.6 -64.5 Q18 -67 14 -67 Q9.8 -67 6.6 -64Z';
const KAFA_OTUR = 'M-5.4 -59 Q-6 -68 1 -69 Q7.8 -68 7.2 -60 Q6.6 -54.5 1 -54 Q-4.6 -54.5 -5.4 -59Z';
const SARIK_OTUR = 'M-6.8 -63.5 Q-7.6 -73.5 1 -75 Q9.6 -74 8.6 -64 Q5 -66.5 0.8 -66.3 Q-3.6 -66.5 -6.8 -63.5Z';
function insan({ x, y, h, poz = 'ayakta', yon = 1, renk = '#120d0a', rim = '#ffcf8a', rimX = 0.9, sarik = true, ek = '', cocuk = false, kumas, parlak = 0.9 }) {
  const s = h / 100;
  const kafa = poz === 'diz' ? KAFA_DIZ : poz === 'otur' ? KAFA_OTUR : KAFA;
  const sk = poz === 'diz' ? SARIK_DIZ : poz === 'otur' ? SARIK_OTUR : SARIK;
  const govde = `<path d="${POZ[poz]}"/><path d="${kafa}"/>${sarik && !cocuk ? `<path d="${sk}"/>` : ''}${ek}`;
  const tr = `translate(${f1(x)} ${f1(y)}) scale(${(s * yon).toFixed(3)} ${s.toFixed(3)})`;
  const k = rimX > 0 ? 1 : -1, ax = Math.abs(rimX);
  // Işık kenarı: rim renginde çiz, üstüne koyu gövdeyi ışığın tersine hafifçe kaydır; gövdeye yandan yumuşak ışık geçişi.
  const gid = uid('ig');
  return `<g transform="${tr}"><defs><linearGradient id="${gid}" x1="${k > 0 ? 1 : 0}" y1="0" x2="${k > 0 ? 0 : 1}" y2="0"><stop offset="0" stop-color="${rim}" stop-opacity="0.22"/><stop offset="0.45" stop-color="${rim}" stop-opacity="0"/></linearGradient></defs>
  <g fill="${rim}" stroke="${rim}" stroke-width="0.3" filter="url(#b05)" opacity="${parlak}">${govde}</g>
  <g fill="${kumas || renk}" stroke="${kumas || renk}" stroke-width="0.25" transform="translate(${f1(-ax * k * yon)} 0.3)">${govde}</g>
  <g fill="url(#${gid})" transform="translate(${f1(-ax * k * yon)} 0.3)">${govde}</g></g>`;
}
function golgeYer(x, y, rx, ry, op = 0.35, renk = '#000') { return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${renk}" opacity="${op}" filter="url(#b8)"/>`; }
// ── Nesneler ──
function testi(x, y, s, { renk = '#a55a2c', isik = '#f2b27a', catlak = false, ip = true } = {}) {
  const g = uid('ts');
  return `<g transform="translate(${x} ${y}) scale(${s})"><defs><radialGradient id="${g}" cx="0.35" cy="0.4" r="0.8"><stop offset="0" stop-color="${isik}"/><stop offset="0.55" stop-color="${renk}"/><stop offset="1" stop-color="${mix(renk, '#000000', 0.55)}"/></radialGradient></defs>
  ${ip ? `<path d="M-6 -30 L0 -46 L6 -30" stroke="#3a2a1a" stroke-width="1" fill="none"/>` : ''}
  <path d="M-6 -30 Q-7 -26 -5 -24 Q-16 -18 -15 -4 Q-13 10 0 13 Q13 10 15 -4 Q16 -18 5 -24 Q7 -26 6 -30Z" fill="url(#${g})"/>
  <path d="M-7 -30 H7 V-27.5 H-7Z" fill="${mix(renk, '#000000', 0.3)}"/>
  <path d="M-12 -6 Q0 -3 12 -6" stroke="${mix(renk, '#000000', 0.35)}" stroke-width="0.8" fill="none" opacity="0.7"/>
  ${catlak ? `<path d="M4 -16 L6 -11 L4 -7 L7 -2 L5 3" stroke="#2a150a" stroke-width="1" fill="none"/>` : ''}</g>`;
}
function fener(x, y, s, renk = '#ffcf6a') {
  return parilti(x, y + 6 * s, 160 * s, '#ffb54a', 0.55) + parilti(x, y + 6 * s, 46 * s, '#ffe3a1', 0.9) + `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -14 V-6" stroke="#2a1a0c" stroke-width="1.4"/><path d="M-6 -6 H6 L5 -3 H-5Z" fill="#3a240f"/><path d="M-5 -3 Q-7 6 -4 14 H4 Q7 6 5 -3Z" fill="${renk}" opacity="0.95"/><path d="M-5 14 H5 L6 17 H-6Z" fill="#3a240f"/><path d="M-1.5 3 Q0 -2 1.5 3 Q1.5 7 0 7 Q-1.5 7 -1.5 3Z" fill="#fff8e0"/></g>`;
}
function ev({ x, y, w, h, renk, cati = 'duz', pencere = [], isik = '#ffc766', kenar = '#000' }) {
  let s = `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${renk}"/>`;
  if (cati === 'kubbe') s += `<path d="M${x + w * 0.15} ${y - h} Q${x + w / 2} ${y - h - w * 0.55} ${x + w * 0.85} ${y - h}Z" fill="${renk}"/>`;
  if (cati === 'kirma') s += `<path d="M${x - 6} ${y - h} L${x + w / 2} ${y - h - w * 0.32} L${x + w + 6} ${y - h}Z" fill="${mix(renk, '#000000', 0.2)}"/>`;
  if (cati === 'cikma') s += `<rect x="${x - 8}" y="${y - h - 4}" width="${w + 16}" height="8" fill="${mix(renk, '#000000', 0.25)}"/><rect x="${x + w * 0.1}" y="${y - h * 0.62}" width="${w * 0.8}" height="${h * 0.22}" fill="${mix(renk, '#ffffff', 0.06)}"/>`;
  for (const [px, py, pw, ph, yan] of pencere) { const X = x + px * w, Y = y - h + py * h; s += `<path d="M${X} ${Y + ph} V${Y + pw / 2} Q${X + pw / 2} ${Y - pw * 0.1} ${X + pw} ${Y + pw / 2} V${Y + ph}Z" fill="${yan ? isik : mix(renk, '#000000', 0.45)}"/>`; if (yan) s += parilti(X + pw / 2, Y + ph / 2, pw * 3.5, isik, 0.5); }
  return s;
}
function vinyet(op = 0.55, renk = '#000') { const id = uid('vn'); return `<defs><radialGradient id="${id}" cx="0.5" cy="0.48" r="0.75"><stop offset="0.55" stop-color="${renk}" stop-opacity="0"/><stop offset="1" stop-color="${renk}" stop-opacity="${op}"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})"/>`; }
function gren(op = 0.07) { return `<rect width="${W}" height="${H}" filter="url(#gren)" opacity="${op}" style="mix-blend-mode:overlay"/>`; }
function svg(ic, arkaRenk) { return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${defs()}</defs>${arkaRenk ? `<rect width="${W}" height="${H}" fill="${arkaRenk}"/>` : ''}${ic}</svg>`; }

window.RESSAM = { W, H, uid, rng, fbm, mix, f1, gok, parilti, gunes, hilal, yildizlar, bulut, isinlar, sirt, dag, sisBandi, cimen, cicekler, agac, insan, golgeYer, testi, fener, ev, vinyet, gren, svg };
