// Diğer kıssaların sahneleri.
(function () {
  const R = window.RESSAM; const { W, H, rng, mix, f1, uid } = R;
  const S = window.SAHNE = window.SAHNE || {};
  const PAL = {
    safak: { gok: [[0, '#4e6fa6'], [0.28, '#8f97c0'], [0.44, '#d9aebd'], [0.52, '#ffd0a6'], [0.57, '#ffe0bc']], bg: '#9a7fa4', bi: '#ffe1cf', gun: '#ffd9a8', uz: ['#7c7aa6', '#9d8ead'], sis: '#f3c7b2', rim: '#ffd9b0' },
    sabah: { gok: [[0, '#7fa8d4'], [0.32, '#bcd0e0'], [0.5, '#f6dcc0'], [0.6, '#ffe8c8']], bg: '#b8a6b4', bi: '#fff4e4', gun: '#fff0c8', uz: ['#8a9ec2', '#a9b6cc'], sis: '#f4e2cf', rim: '#fff0d0' },
    ikindi: { gok: [[0, '#5f86b6'], [0.3, '#a9b3c4'], [0.5, '#f0c99c'], [0.58, '#ffd8a0'], [0.64, '#ffe2b0']], bg: '#c48a72', bi: '#ffe3bd', gun: '#ffd690', uz: ['#a89bb8', '#c4a9ac'], sis: '#ffd9aa', rim: '#ffe2b0' },
    batim: { gok: [[0, '#2d3d74'], [0.28, '#6f5a8c'], [0.45, '#d9826a'], [0.53, '#ffa865'], [0.6, '#ffcf8a']], bg: '#7a4256', bi: '#ffc48a', gun: '#ffd28a', uz: ['#6a4a72', '#9a5a6a'], sis: '#ffb48a', rim: '#ffc890' },
    bahar: { gok: [[0, '#6fa4dc'], [0.4, '#b9d6ee'], [0.58, '#f4ecdc'], [0.64, '#fbf0de']], bg: '#a9b8cc', bi: '#ffffff', gun: '#fff6dc', uz: ['#8fa6c8', '#b3c3d6'], sis: '#f2efe6', rim: '#fff8e8' },
  };
  function manzara(p, { gx = 680, gy = 640, ufuk = 650, seed = 1, tepe = [], gunesYok, bulutOp = 0.85, isin = true }) {
    const P = PAL[p];
    let s = R.gok(P.gok);
    s += R.bulut({ y0: 100, y1: ufuk - 40, golge: P.bg, isik: P.bi, seed: seed + 3, fx: 0.0018, fy: 0.007, yog: 1.6, esik: 0.62, op: bulutOp });
    if (!gunesYok) { s += R.gunes(gx, gy, 22, P.gun); if (isin) s += R.isinlar(gx, gy, { n: 9, op: 0.1, aci0: gx > 450 ? 100 : -20, aci1: gx > 450 ? 200 : 80, seed, renk: P.gun }); }
    const d1 = R.sirt({ y: ufuk, amp: 28, frek: 1.3, seed: seed + 40, tepe });
    s += R.dag(d1, { ust: P.uz[0], alt: P.uz[1], rim: P.rim, rimOp: 0.45, doku: 0.18, sis: P.sis, sisOp: 0.72 });
    return { s, d1, P };
  }
  function zemin(z, ust, alt, rim, op = 0.5) { const g = uid('zm'); return `<defs><linearGradient id="${g}" x1="0" y1="${Math.min(...z.pts.map((q) => q[1]))}" x2="0" y2="1200" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${ust}"/><stop offset="1" stop-color="${alt}"/></linearGradient></defs><path d="${z.d}" fill="url(#${g})" filter="url(#kenar)"/>${rim ? `<path d="${z.ust}" stroke="${rim}" stroke-width="2.2" fill="none" opacity="${op}" filter="url(#b1)"/>` : ''}`; }
  const sil = (d, x, y, s, yon, renk, rim) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${(s * yon).toFixed(3)} ${s.toFixed(3)})">${rim ? `<path d="${d}" fill="${rim}" filter="url(#b05)"/>` : ''}<path d="${d}" fill="${renk}" transform="translate(${rim ? -0.8 * yon : 0} 0.3)"/></g>`;
  const DEVE = 'M-38 -50 Q-42 -66 -28 -70 Q-18 -92 -4 -86 Q6 -80 12 -66 Q22 -64 28 -72 Q34 -84 40 -92 Q44 -98 52 -96 Q58 -94 56 -90 Q50 -90 48 -86 Q42 -70 36 -58 Q32 -50 24 -48 L24 -2 L20 -2 L17 -44 L12 -44 L13 -2 L9 -2 L6 -44 Q-10 -42 -22 -44 L-24 -2 L-28 -2 L-28 -44 L-32 -46 L-34 -2 L-38 -2 Z M-38 -52 Q-46 -46 -44 -32 L-42 -32 Q-42 -44 -36 -48Z';
  const BINICI = 'M-12 -86 Q-14 -104 -8 -112 L2 -112 Q6 -104 4 -86Z M-8 -116 Q-8 -123 -3 -124 Q3 -123 2 -116 Q1 -112 -3 -112 Q-7 -112 -8 -116Z M-10 -119 Q-10 -128 -3 -129 Q5 -128 4 -119 Q-3 -122 -10 -119Z';
  const FIL = 'M-44 -54 Q-46 -82 -14 -88 Q16 -92 32 -80 Q44 -92 58 -84 Q70 -74 66 -56 Q64 -44 62 -30 Q60 -14 66 -8 Q68 -4 64 -4 Q56 -6 56 -20 Q55 -34 54 -44 Q48 -42 42 -46 L40 -2 L28 -2 L27 -34 L14 -34 L14 -2 L2 -2 L0 -34 Q-14 -32 -26 -36 L-26 -2 L-38 -2 L-38 -40 Q-44 -46 -44 -54Z M-44 -58 Q-52 -50 -50 -36 L-48 -36 Q-48 -48 -42 -54Z';
  const KULAK = 'M36 -80 Q26 -82 24 -68 Q24 -54 34 -50 Q42 -56 42 -66 Q42 -78 36 -80Z';
  const KARTAL = 'M0 -6 Q-30 -22 -64 -16 Q-90 -12 -110 -2 Q-96 -2 -86 2 Q-96 4 -100 10 Q-84 8 -72 10 Q-80 16 -80 20 Q-60 12 -40 10 Q-20 8 -8 6 L-6 22 Q-10 30 -4 34 L0 28 L4 34 Q10 30 6 22 L8 6 Q20 8 40 10 Q60 12 80 20 Q80 16 72 10 Q84 8 100 10 Q96 4 86 2 Q96 -2 110 -2 Q90 -12 64 -16 Q30 -22 0 -6Z M-4 -6 Q0 -16 4 -6Z';
  const KUS = 'M-14 0 Q-12 -10 -2 -12 Q6 -18 12 -14 Q16 -12 18 -10 L24 -10 L18 -7 Q16 0 8 4 L-2 6 L-12 12 L-10 6 Q-16 4 -14 0Z';
  const AKASYA = (x, y, h, renk, isik) => { let s = `<path d="M${x - 6} ${y} Q${x - 4} ${y - h * 0.5} ${x - 20} ${y - h * 0.8} M${x + 6} ${y} Q${x + 4} ${y - h * 0.4} ${x + 30} ${y - h * 0.78} M${x} ${y - h * 0.5} Q${x + 2} ${y - h * 0.7} ${x + 4} ${y - h * 0.85}" stroke="${renk}" stroke-width="8" fill="none" stroke-linecap="round"/>`; s += `<g filter="url(#yaprak)"><ellipse cx="${x + 4}" cy="${y - h * 0.86}" rx="${h * 0.62}" ry="${h * 0.1}" fill="${renk}"/><ellipse cx="${x - 40}" cy="${y - h * 0.82}" rx="${h * 0.3}" ry="${h * 0.07}" fill="${renk}"/></g><g filter="url(#yaprak)" opacity="0.5"><ellipse cx="${x + 20}" cy="${y - h * 0.9}" rx="${h * 0.4}" ry="${h * 0.04}" fill="${isik}"/></g>`; return s; };
  const PALMIYE = (x, y, h, renk) => { let s = `<path d="M${x - 5} ${y} Q${x - 10} ${y - h * 0.5} ${x + 6} ${y - h}" stroke="${renk}" stroke-width="7" fill="none"/>`; for (let i = 0; i < 8; i += 1) { const a = -Math.PI + (i / 7) * Math.PI, L = h * 0.42; s += `<path d="M${x + 6} ${y - h} Q${f1(x + 6 + Math.cos(a) * L * 0.6)} ${f1(y - h - 30 + Math.abs(Math.cos(a)) * 6)} ${f1(x + 6 + Math.cos(a) * L)} ${f1(y - h + Math.sin(a) * -L * 0.25 + L * 0.3)}" stroke="${renk}" stroke-width="5" fill="none" stroke-linecap="round"/>`; } return s; };

  // 🕳️ KUYUDAKİ YOLCU — şafakta çöl, eski taş kuyu, sarmaşık ve bal peteği.
  S.kuyu = () => {
    const { s } = manzara('safak', { gx: 600, gy: 600, ufuk: 640, seed: 2, tepe: [[150, 30, 160]] });
    let a = s;
    a += PALMIYE(760, 700, 90, '#4a3c4a') + PALMIYE(800, 706, 70, '#4a3c4a') + PALMIYE(120, 700, 80, '#4a3c4a');
    const d2 = R.sirt({ y: 760, amp: 30, frek: 0.5, seed: 9, tepe: [[300, 50, 200]] });
    a += R.dag(d2, { ust: '#e7b884', alt: '#c48c5a', rim: '#ffe4c0', rimOp: 0.7, doku: 0.2, kenar: false, golgeYon: 1, sis: '#ffd6b0', sisOp: 0.4 });
    const d3 = R.sirt({ y: 850, amp: 34, frek: 0.45, seed: 21, tepe: [[760, 60, 200]] });
    a += R.dag(d3, { ust: '#d9a26a', alt: '#a8703f', rim: '#ffe0b0', rimOp: 0.7, doku: 0.25, kenar: false, golgeYon: -1 });
    let o = '';
    const z = R.sirt({ y: 1010, amp: 16, frek: 0.5, seed: 33 });
    o += zemin(z, '#c99560', '#6e4626', '#ffe0b0', 0.6);
    const r = rng(5); let kum = ''; for (let i = 0; i < 14; i += 1) { const yy = 1020 + i * 12; kum += `<path d="M-20 ${yy} Q${300 + r() * 200} ${yy - 10} 920 ${yy + 6}" stroke="#f3cf9a" stroke-width="1.2" fill="none" opacity="0.25"/>`; } o += kum;
    // kuyu
    const kx = 450, ky = 1040, kw = 230, kh = 150; const kg = uid('ku');
    o += R.golgeYer(kx - 60, ky + 6, 200, 18, 0.45);
    o += `<defs><linearGradient id="${kg}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6d5640"/><stop offset="0.6" stop-color="#b8946a"/><stop offset="1" stop-color="#e5c490"/></linearGradient></defs>`;
    o += `<path d="M${kx - kw / 2} ${ky - kh} V${ky} Q${kx} ${ky + 26} ${kx + kw / 2} ${ky} V${ky - kh}Z" fill="url(#${kg})"/>`;
    let tas = ''; for (let row = 0; row < 6; row += 1) { const yy = ky - kh + row * 25 + 6; for (let c = 0; c < 6; c += 1) { const xx = kx - kw / 2 + c * 40 + (row % 2) * 20 - 10; tas += `<rect x="${xx}" y="${yy}" width="36" height="21" rx="6" fill="none" stroke="#4a3826" stroke-width="2" opacity="0.5"/>`; } }
    o += `<g clip-path="url(#${kg}c)">${tas}</g><defs><clipPath id="${kg}c"><path d="M${kx - kw / 2} ${ky - kh} V${ky} Q${kx} ${ky + 26} ${kx + kw / 2} ${ky} V${ky - kh}Z"/></clipPath></defs>`;
    o += `<ellipse cx="${kx}" cy="${ky - kh}" rx="${kw / 2}" ry="22" fill="#c9a274"/><ellipse cx="${kx}" cy="${ky - kh + 3}" rx="${kw / 2 - 16}" ry="14" fill="#1c120b"/>`;
    o += `<path d="M${kx - 100} ${ky - kh} L${kx - 92} ${ky - kh - 190} M${kx + 100} ${ky - kh} L${kx + 92} ${ky - kh - 190}" stroke="#4a3420" stroke-width="11" stroke-linecap="round"/><path d="M${kx - 112} ${ky - kh - 182} H${kx + 112}" stroke="#5a3e24" stroke-width="12" stroke-linecap="round"/><path d="M${kx - 112} ${ky - kh - 186} H${kx + 112}" stroke="#d9a868" stroke-width="2" opacity="0.6"/>`;
    o += `<path d="M${kx + 10} ${ky - kh - 176} V${ky - kh - 60}" stroke="#a88a5a" stroke-width="2.5"/><path d="M${kx - 4} ${ky - kh - 60} H${kx + 24} L${kx + 20} ${ky - kh - 34} H${kx}Z" fill="#6a4a2a"/>`;
    // sarmaşık ve petek
    const vr = rng(9); let sar = `<path d="M${kx - 96} ${ky - kh - 150} Q${kx - 60} ${ky - kh - 120} ${kx - 80} ${ky - kh - 60} Q${kx - 100} ${ky - kh - 20} ${kx - 70} ${ky - kh + 30}" stroke="#4a6a2a" stroke-width="3" fill="none"/>`;
    for (let i = 0; i < 26; i += 1) { const t = vr(); const yy = ky - kh - 150 + t * 180, xx = kx - 92 + Math.sin(t * 6) * 18; sar += `<ellipse cx="${f1(xx + (vr() - 0.5) * 20)}" cy="${f1(yy)}" rx="7" ry="4" fill="${vr() < 0.5 ? '#6f9a3a' : '#9cc25a'}" transform="rotate(${f1(vr() * 180)} ${f1(xx)} ${f1(yy)})"/>`; }
    o += sar;
    let pet = ''; for (let i = 0; i < 9; i += 1) { const hx = kx + 70 + (i % 3) * 13 + (Math.floor(i / 3) % 2) * 6.5, hy = ky - kh - 160 + Math.floor(i / 3) * 11; pet += `<path d="M${hx} ${hy - 7} l6 3.5 v7 l-6 3.5 l-6 -3.5 v-7Z" fill="#e8a623" stroke="#8a5a10" stroke-width="1"/>`; }
    o += pet + `<path d="M${kx + 84} ${ky - kh - 124} q2 8 0 14" stroke="#f5c04a" stroke-width="3" stroke-linecap="round"/>` + R.parilti(kx + 84, ky - kh - 140, 50, '#ffcf5a', 0.5);
    // yolcunun asası ve bohçası
    o += `<path d="M${kx + 150} ${ky + 4} L${kx + 124} ${ky - 200}" stroke="#4a3018" stroke-width="5" stroke-linecap="round"/><ellipse cx="${kx + 160}" cy="${ky - 8}" rx="30" ry="18" fill="#8a5a3a"/><path d="M${kx + 140} ${ky - 18} Q${kx + 160} ${ky - 34} ${kx + 182} ${ky - 16}" stroke="#5a3a22" stroke-width="3" fill="none"/>`;
    return { arka: a, on: o, isik: [[600 / W, 600 / H, '#ffd9a8', 0.4], [(kx + 84) / W, (ky - kh - 140) / H, '#ffcf5a', 0.3]], parca: 'toz', odak: [0.5, 0.7] };
  };

  // ⏰ ÜÇ SORU — gün batımında bir bahçe, kulübe, toprağı kazan ihtiyar ve yanında bekleyen.
  S['uc-soru'] = () => {
    const { s } = manzara('batim', { gx: 260, gy: 650, ufuk: 660, seed: 5, tepe: [[700, 60, 140]] });
    let a = s;
    const d2 = R.sirt({ y: 780, amp: 24, frek: 0.8, seed: 14, tepe: [[150, 40, 160]] });
    a += R.dag(d2, { ust: '#6a5a4a', alt: '#3f3a2e', rim: '#ffbf80', rimOp: 0.6, doku: 0.3, sis: '#ff9a7a', sisOp: 0.35 });
    // kulübe
    const hx = 640, hy = 850;
    a += `<rect x="${hx}" y="${hy - 110}" width="170" height="110" fill="#5a3e2c"/><path d="M${hx - 26} ${hy - 104} L${hx + 85} ${hy - 190} L${hx + 196} ${hy - 104}Z" fill="#8a6a3a"/><path d="M${hx - 26} ${hy - 104} L${hx + 85} ${hy - 190}" stroke="#ffc890" stroke-width="3" opacity="0.6"/><path d="M${hx + 60} ${hy} V${hy - 60} H${hx + 100} V${hy}Z" fill="#2a1a12"/><path d="M${hx + 120} ${hy - 80} h30 v26 h-30z" fill="#ffc46a"/>` + R.parilti(hx + 135, hy - 67, 70, '#ffc46a', 0.5);
    a += R.agac({ x: 860, y: 860, h: 300, gen: 240, koyu: '#2f3324', acik: '#c08a4a', gunesX: -1, seed: 8, govde: '#2a1c14' });
    let o = '';
    const z = R.sirt({ y: 900, amp: 10, frek: 0.5, seed: 4 });
    o += zemin(z, '#6a4a30', '#2a1a10', '#ffb880', 0.55);
    let tar = ''; for (let i = 0; i < 6; i += 1) { const yy = 940 + i * i * 6 + i * 22; tar += `<path d="M-20 ${yy} Q450 ${yy - 14} 920 ${yy}" stroke="#3a2614" stroke-width="${10 + i * 4}" fill="none" opacity="0.55"/>`; const r = rng(i + 3); for (let k = 0; k < 11; k += 1) { const x = r() * 900, y = yy - 6 - i; const L = 4 + i * 2.2; tar += `<ellipse cx="${f1(x - L * 0.5)}" cy="${f1(y - L * 0.4)}" rx="${f1(L)}" ry="${f1(L * 0.42)}" fill="#6a9a3a" opacity="0.85" transform="rotate(-25 ${f1(x)} ${f1(y)})"/><ellipse cx="${f1(x + L * 0.5)}" cy="${f1(y - L * 0.5)}" rx="${f1(L)}" ry="${f1(L * 0.42)}" fill="#8ab84a" opacity="0.85" transform="rotate(25 ${f1(x)} ${f1(y)})"/>`; } }
    o += tar;
    const kurek = '<path d="M14 -60 L30 4" stroke-width="2.4"/><path d="M26 -2 L36 -4 L38 8 L30 10Z"/><path d="M8 -74 Q16 -66 18 -56 L14 -55 Q12 -64 4 -70Z"/>';
    o += R.golgeYer(360, 1052, 60, 9, 0.4) + R.insan({ x: 360, y: 1050, h: 240, poz: 'ayakta', yon: 1, renk: '#1d1410', rim: '#ffc08a', rimX: -0.8, ek: kurek });
    o += R.golgeYer(520, 1012, 46, 8, 0.35) + R.insan({ x: 520, y: 1010, h: 210, poz: 'ayakta', yon: -1, renk: '#22161a', rim: '#ffc08a', rimX: -0.8 });
    return { arka: a, on: o, isik: [[260 / W, 650 / H, '#ffd28a', 0.4], [(hx + 135) / W, (hy - 67) / H, '#ffc46a', 0.3]], parca: 'toz', odak: [0.45, 0.75] };
  };

  // 🪧 KÖR ÇOCUK — bahar sabahı, çiçek açmış ağaç, ağacın dibinde tabelalı küçük çocuk.
  S['kor-cocuk'] = () => {
    const { s } = manzara('bahar', { gx: 720, gy: 420, ufuk: 700, seed: 7, isin: false });
    let a = s;
    const d2 = R.sirt({ y: 790, amp: 16, frek: 0.7, seed: 18 });
    a += R.dag(d2, { ust: '#9cc070', alt: '#6f9a4a', rim: '#fff8e0', doku: 0.25, sis: '#f2efe6', sisOp: 0.35 });
    for (const [x, h] of [[90, 200], [700, 230], [820, 190]]) a += R.agac({ x, y: 820, h, gen: h * 0.85, koyu: '#c86a8a', acik: '#ffd6e4', orta: '#f09ab8', gunesX: 1, seed: x, govde: '#4a3226' });
    a += R.sisBandi(820, 80, '#fff4f8', 0.35, 2);
    let o = '';
    const z = R.sirt({ y: 960, amp: 10, frek: 0.6, seed: 8 });
    o += zemin(z, '#86b25a', '#2f5a24', '#fffbe8', 0.4);
    o += `<path d="M560 950 Q600 1040 720 1220 L960 1220 L960 1100 Q760 1010 640 950Z" fill="#e6d6b8" opacity="0.9" filter="url(#kenar)"/>`;
    o += R.agac({ x: 300, y: 1000, h: 640, gen: 560, koyu: '#c45a80', acik: '#ffe0ec', orta: '#f094b4', gunesX: 1, seed: 77, govde: '#3f2a20', cicek: ['#ffffff', '#ffe8f0', '#ffc2d6'] });
    o += R.cimen(-20, 920, (x) => z.yAt(x) + 4, { n: 220, renk: '#3f6a2a', ucr: '#f4ffd0', boy: 22, seed: 3 });
    o += R.cicekler(0, 900, (x) => z.yAt(x) + 60, ['#ffffff', '#ffd84a', '#ff9ab8'], { n: 90, seed: 4 });
    o += R.golgeYer(410, 1046, 60, 9, 0.35);
    o += R.insan({ x: 400, y: 1044, h: 140, poz: 'otur', yon: 1, renk: '#3a3a5a', kumas: '#4a4a6a', rim: '#fff4dc', rimX: 0.8, cocuk: true });
    o += `<g transform="translate(470 1046) rotate(-6)"><rect x="0" y="-74" width="92" height="64" rx="3" fill="#d9b98a"/><rect x="0" y="-74" width="92" height="64" rx="3" fill="none" stroke="#8a6a3a" stroke-width="2"/><path d="M12 -58 q10 -4 20 0 t22 0 t24 -2 M12 -44 q12 -4 22 0 t20 0 M12 -30 q12 -3 24 0 t18 1" stroke="#3a2a1a" stroke-width="2.2" fill="none"/><path d="M40 -10 L44 6" stroke="#6a4a2a" stroke-width="4"/></g>`;
    o += R.golgeYer(760, 1000, 34, 6, 0.3) + R.insan({ x: 760, y: 998, h: 200, poz: 'yuru', yon: -1, renk: '#4a3a3a', kumas: '#5a4a4a', rim: '#fff4dc', rimX: 0.8, sarik: false });
    return { arka: a, on: o, isik: [[720 / W, 420 / H, '#fff6dc', 0.3]], parca: 'yaprak', odak: [0.45, 0.8] };
  };

  // 🔨 MARANGOZ — gün batımında yarım kalmış ahşap ev iskeleti.
  S.marangoz = () => {
    const { s } = manzara('batim', { gx: 640, gy: 660, ufuk: 690, seed: 9, tepe: [[200, 50, 160]] });
    let a = s;
    const d2 = R.sirt({ y: 820, amp: 20, frek: 0.6, seed: 31, tepe: [[460, 40, 220]] });
    a += R.dag(d2, { ust: '#7a5a40', alt: '#4a3420', rim: '#ffc890', rimOp: 0.6, doku: 0.3 });
    let o = '';
    const z = R.sirt({ y: 980, amp: 12, frek: 0.5, seed: 6 });
    o += zemin(z, '#7a5634', '#2c1c10', '#ffc080', 0.55);
    // ahşap iskelet
    const bx = 220, by = 990, ah = '#4a2e18', isik = '#ffbe7a';
    const kiris = (x1, y1, x2, y2, w = 12) => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${ah}" stroke-width="${w}" stroke-linecap="square"/><path d="M${x1 + 3} ${y1} L${x2 + 3} ${y2}" stroke="${isik}" stroke-width="2" opacity="0.6"/>`;
    let isk = '';
    for (const x of [0, 130, 260, 390]) isk += kiris(bx + x, by, bx + x, by - 300, 14);
    isk += kiris(bx - 10, by - 300, bx + 400, by - 300, 14) + kiris(bx - 10, by - 150, bx + 400, by - 150, 10);
    isk += kiris(bx - 30, by - 296, bx + 195, by - 470, 12) + kiris(bx + 195, by - 470, bx + 420, by - 296, 12) + kiris(bx + 195, by - 470, bx + 195, by - 300, 10);
    isk += kiris(bx, by - 150, bx + 130, by - 300, 7) + kiris(bx + 260, by - 300, bx + 390, by - 150, 7);
    for (let i = 0; i < 5; i += 1) isk += `<rect x="${bx + 262}" y="${by - 140 + i * 26}" width="126" height="22" fill="#8a5a30"/><rect x="${bx + 262}" y="${by - 140 + i * 26}" width="126" height="3" fill="${isik}" opacity="0.4"/>`;
    o += R.golgeYer(bx + 200, by + 6, 260, 16, 0.4) + isk;
    for (let i = 0; i < 6; i += 1) o += `<rect x="${640 + i * 3}" y="${1000 - i * 12}" width="200" height="11" rx="2" fill="${i % 2 ? '#9a6a3a' : '#8a5a2e'}"/><rect x="${640 + i * 3}" y="${1000 - i * 12}" width="200" height="2" fill="${isik}" opacity="0.5"/>`;
    const tahta = '<path d="M-30 -86 L46 -96 L46 -90 L-30 -80Z"/><path d="M6 -80 Q10 -88 14 -92 L18 -90 Q14 -84 10 -76Z"/>';
    o += R.golgeYer(600, 1052, 50, 8, 0.4) + R.insan({ x: 600, y: 1050, h: 230, poz: 'yuru', yon: -1, renk: '#1d140e', rim: '#ffc890', rimX: 0.8, ek: tahta });
    return { arka: a, on: o, isik: [[640 / W, 660 / H, '#ffd28a', 0.45]], parca: 'toz', odak: [0.45, 0.7] };
  };

  // 🌱 TOHUM — saray avlusu; çiçekli saksılar arasında tek boş saksı ve ona düşen ışık.
  S.tohum = () => {
    let a = R.gok([[0, '#f2e2c6'], [1, '#d8b98a']]);
    // revak kemerleri
    let rev = `<rect x="-20" y="260" width="940" height="700" fill="#e9d4ac"/>`;
    for (let i = 0; i < 5; i += 1) { const x = -40 + i * 200; rev += `<path d="M${x + 30} 900 V520 Q${x + 100} 380 ${x + 170} 520 V900Z" fill="#7a5a3a"/><path d="M${x + 46} 900 V530 Q${x + 100} 410 ${x + 154} 530 V900Z" fill="url(#bahce)"/><rect x="${x + 170}" y="380" width="30" height="520" fill="#d9bf92"/>`; }
    a += `<defs><linearGradient id="bahce" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe6f2"/><stop offset="0.6" stop-color="#9cc07a"/><stop offset="1" stop-color="#6a9a4a"/></linearGradient></defs>${rev}`;
    a += `<rect x="-20" y="240" width="940" height="40" fill="#c9aa78"/>` + R.isinlar(120, 120, { n: 6, op: 0.18, aci0: 40, aci1: 75, renk: '#fff1cc', uzun: 1400 });
    a += `<rect x="-20" y="900" width="940" height="320" fill="#c9a878"/>`;
    let o = '';
    const r = rng(6); let saks = '';
    const saksi = (x, y, s, dolu) => { let t = `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-30 -40 H30 L22 0 H-22Z" fill="#b8643a"/><path d="M-33 -46 H33 V-38 H-33Z" fill="#a0532e"/><path d="M-22 -40 H-12 L-15 0 H-20Z" fill="#e08a5a" opacity="0.5"/><ellipse cx="0" cy="-44" rx="28" ry="4" fill="#3a2614"/>`; if (dolu) { for (let k = 0; k < 7; k += 1) { const lx = (r() - 0.5) * 40, lh = 30 + r() * 40; t += `<path d="M${f1(lx * 0.4)} -44 Q${f1(lx * 0.7)} ${f1(-44 - lh * 0.6)} ${f1(lx)} ${f1(-44 - lh)}" stroke="#4a7a2a" stroke-width="2.5" fill="none"/><circle cx="${f1(lx)}" cy="${f1(-44 - lh)}" r="${f1(6 + r() * 4)}" fill="${['#f2557a', '#ffcf3a', '#b06cf0', '#ff8a3a', '#ffffff'][k % 5]}"/>`; } } return t + '</g>'; };
    for (let i = 0; i < 9; i += 1) saks += saksi(40 + i * 104, 960, 0.9, true);
    o += `<g filter="url(#b3)" opacity="0.92">${saks}</g>`;
    o += R.parilti(450, 1030, 260, '#fff1c8', 0.55);
    o += R.golgeYer(450, 1106, 80, 10, 0.4) + saksi(450, 1100, 2.1, false);
    return { arka: a, on: o, isik: [[450 / W, 1020 / H, '#fff1c8', 0.4]], parca: 'toz', odak: [0.5, 0.82] };
  };

  // 🌊 İKİ DENİZ — biri akarak yeşerten, öbürü tutup tuzlanan iki göl.
  S['iki-deniz'] = () => {
    const { s } = manzara('sabah', { gx: 450, gy: 520, ufuk: 560, seed: 11, tepe: [[180, 60, 140], [700, 50, 160]] });
    let a = s;
    const d2 = R.sirt({ y: 660, amp: 20, frek: 0.9, seed: 5, tepe: [[450, 70, 90]] });
    a += R.dag(d2, { ust: '#9aa86a', alt: '#6a7a40', rim: '#fff0c8', doku: 0.3, sis: '#f4e2cf', sisOp: 0.4 });
    // sol: canlı göl, sağ: tuzlu deniz
    a += `<path d="M-20 720 Q150 690 360 720 Q420 760 380 820 Q220 860 -20 830Z" fill="#3a8ab0"/><path d="M-20 720 Q150 690 360 720" stroke="#cfeaf5" stroke-width="3" fill="none" opacity="0.6"/>`;
    a += `<path d="M520 720 Q700 690 920 716 L920 830 Q720 860 540 820 Q480 770 520 720Z" fill="#a8d6d0"/>`;
    const r = rng(2); let tuz = ''; for (let i = 0; i < 40; i += 1) tuz += `<ellipse cx="${f1(540 + r() * 360)}" cy="${f1(730 + r() * 90)}" rx="${f1(8 + r() * 26)}" ry="${f1(2 + r() * 4)}" fill="#ffffff" opacity="${(0.5 + r() * 0.4).toFixed(2)}"/>`;
    a += tuz;
    let o = '';
    const zs = R.sirt({ y: 900, amp: 20, frek: 0.7, seed: 23 });
    o += zemin(zs, '#5e8a3a', '#24401a', '#fff0c8', 0.4);
    o += `<path d="M600 880 Q760 860 920 880 L920 1220 L560 1220 Q620 1000 600 880Z" fill="#cdb88e" filter="url(#kenar)"/><path d="M600 880 Q760 860 920 880" stroke="#fff6e0" stroke-width="2" fill="none" opacity="0.5"/>`;
    const nehir = `<path d="M240 1220 Q300 1080 220 980 Q160 900 240 830" stroke="#4aa0c8" stroke-width="46" fill="none" stroke-linecap="round" filter="url(#kenar)"/><path d="M240 1220 Q300 1080 220 980 Q160 900 240 830" stroke="#cdeefa" stroke-width="6" fill="none" opacity="0.6" stroke-dasharray="40 30"/>`;
    o += nehir;
    for (const [x, h] of [[90, 260], [370, 230], [60, 180]]) o += R.agac({ x, y: zs.yAt(x) + 60, h, gen: h * 0.8, koyu: '#2f5a24', acik: '#a8d070', gunesX: 1, seed: x + 4, govde: '#3a2a1a' });
    o += R.cicekler(0, 520, (x) => zs.yAt(x) + 90, ['#ffd84a', '#ffffff', '#ff8aa8'], { n: 80, seed: 3 });
    return { arka: a, on: o, isik: [[450 / W, 520 / H, '#fff0c8', 0.35]], parca: 'parilti', parilti: [0.3, 0.64], odak: [0.5, 0.65] };
  };

  // 🪵 ÇİVİ — tahta çit; çakılı çiviler ve çekilmiş çivilerin bıraktığı izler.
  S.civi = () => {
    const { s } = manzara('ikindi', { gx: 720, gy: 600, ufuk: 640, seed: 13 });
    let a = s;
    const d2 = R.sirt({ y: 760, amp: 22, frek: 0.7, seed: 41 });
    a += R.dag(d2, { ust: '#a7a05a', alt: '#6b6f33', rim: '#ffd890', doku: 0.3, sis: '#ffd9a0', sisOp: 0.4 });
    a += R.agac({ x: 760, y: 790, h: 200, gen: 180, koyu: '#3a4422', acik: '#c8b05a', gunesX: 1, seed: 3, govde: '#33241a' });
    let o = '';
    const z = R.sirt({ y: 980, amp: 12, frek: 0.6, seed: 2 });
    o += zemin(z, '#8a8a3a', '#2f3a18', '#ffd690', 0.5);
    const tg = uid('tg');
    o += `<defs><linearGradient id="${tg}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6a4a2e"/><stop offset="0.5" stop-color="#9a7048"/><stop offset="1" stop-color="#6a4a2e"/></linearGradient></defs>`;
    let cit = '';
    for (const x of [60, 330, 600, 870]) cit += `<rect x="${x - 22}" y="740" width="44" height="380" fill="url(#${tg})"/><rect x="${x + 16}" y="740" width="6" height="380" fill="#ffd690" opacity="0.35"/><path d="M${x - 22} 740 L${x} 718 L${x + 22} 740Z" fill="#7a5636"/>`;
    for (const y of [800, 930]) cit += `<rect x="-20" y="${y}" width="940" height="70" fill="url(#${tg})"/><rect x="-20" y="${y}" width="940" height="70" fill="#000" opacity="0.08" filter="url(#doku)"/><rect x="-20" y="${y}" width="940" height="4" fill="#ffd690" opacity="0.45"/><rect x="-20" y="${y + 66}" width="940" height="4" fill="#2a1a0e" opacity="0.5"/>`;
    const r = rng(4);
    for (let i = 0; i < 22; i += 1) { const x = 30 + r() * 840, y = (r() < 0.5 ? 812 : 942) + r() * 46; if (r() < 0.55) cit += `<circle cx="${f1(x)}" cy="${f1(y)}" r="5" fill="#2a1a10"/><circle cx="${f1(x + 1)}" cy="${f1(y + 1)}" r="3" fill="#120a06"/>`; else cit += `<circle cx="${f1(x)}" cy="${f1(y)}" r="6" fill="#8a8a8a"/><circle cx="${f1(x - 2)}" cy="${f1(y - 2)}" r="2.5" fill="#f0f0f0" opacity="0.8"/>`; }
    o += cit;
    o += `<g transform="translate(640 1110) rotate(-18)"><rect x="-6" y="-120" width="12" height="130" rx="4" fill="#7a4a24"/><rect x="-30" y="-138" width="60" height="22" rx="4" fill="#5a5a5e"/><rect x="-30" y="-138" width="60" height="5" fill="#d8d8dc" opacity="0.6"/></g>`;
    o += R.cimen(-20, 920, (x) => z.yAt(x) + 80, { n: 200, renk: '#3a4a1e', ucr: '#ffe09a', boy: 30, seed: 7 });
    return { arka: a, on: o, isik: [[720 / W, 600 / H, '#ffd690', 0.4]], parca: 'toz', odak: [0.5, 0.75] };
  };

  // 🦋 KELEBEK — yakın çekim: dal, kabuktan yeni çıkmış kelebek, arkada ışık benekleri.
  S.kelebek = () => {
    let a = R.gok([[0, '#2a4a2a'], [0.5, '#6a8a3a'], [1, '#2a3a1a']]);
    const r = rng(5); let bok = '';
    for (let i = 0; i < 46; i += 1) { const x = r() * W, y = r() * H, rr = 20 + r() * 70; bok += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr)}" fill="${['#e8f0a0', '#ffe8a0', '#b0d870', '#fff6d0'][i % 4]}" opacity="${(0.12 + r() * 0.3).toFixed(2)}" filter="url(#b8)"/>`; }
    a += bok + R.parilti(700, 260, 520, '#fff2c0', 0.5);
    let o = '';
    o += `<path d="M-40 520 Q300 470 560 560 Q760 630 960 600" stroke="#3a2a1a" stroke-width="34" fill="none" stroke-linecap="round"/><path d="M-40 510 Q300 460 560 550 Q760 620 960 590" stroke="#a88a5a" stroke-width="5" fill="none" opacity="0.6"/>`;
    o += `<path d="M300 500 Q330 420 400 400" stroke="#3a2a1a" stroke-width="12" fill="none"/>`;
    for (const [lx, ly, rt] of [[420, 396, -20], [250, 480, 200], [640, 600, 20]]) o += `<ellipse cx="${lx}" cy="${ly}" rx="60" ry="22" fill="#4a7a2a" transform="rotate(${rt} ${lx} ${ly})"/><path d="M${lx - 55} ${ly} L${lx + 55} ${ly}" stroke="#a8d070" stroke-width="2" transform="rotate(${rt} ${lx} ${ly})"/>`;
    // kabuk
    const kg = uid('kb');
    o += `<defs><radialGradient id="${kg}" cx="0.4" cy="0.35"><stop offset="0" stop-color="#d8c08a"/><stop offset="1" stop-color="#6a5030"/></radialGradient></defs><path d="M560 556 Q600 560 606 620 Q608 700 584 740 Q570 760 556 740 Q534 700 536 620 Q540 562 560 556Z" fill="url(#${kg})" opacity="0.9"/><path d="M552 700 Q570 690 590 704" stroke="#3a2a1a" stroke-width="2" fill="none"/>`;
    // kelebek
    const kanat = (sx) => `<g transform="translate(470 560) scale(${sx} 1)"><path d="M0 0 Q40 -150 170 -170 Q220 -150 190 -80 Q160 -20 0 0Z" fill="url(#kn1)"/><path d="M0 0 Q30 80 130 140 Q170 120 150 60 Q120 10 0 0Z" fill="url(#kn2)"/><path d="M0 0 Q80 -90 170 -150 M0 0 Q90 -60 180 -100 M0 0 Q70 50 140 110" stroke="#2a1408" stroke-width="2.5" fill="none" opacity="0.7"/><path d="M190 -80 Q170 -60 160 -110 Q170 -150 190 -150" stroke="#1a0a04" stroke-width="10" fill="none"/><circle cx="170" cy="-140" r="5" fill="#fff"/><circle cx="182" cy="-112" r="4" fill="#fff"/><circle cx="140" cy="120" r="4" fill="#fff"/></g>`;
    o += `<defs><linearGradient id="kn1" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#c2410c"/><stop offset="0.6" stop-color="#fb923c"/><stop offset="1" stop-color="#fdba74"/></linearGradient><linearGradient id="kn2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c2410c"/><stop offset="1" stop-color="#fcd34d"/></linearGradient></defs>`;
    o += `<g opacity="0.95">${kanat(-0.8)}</g>${kanat(1)}<ellipse cx="470" cy="560" rx="9" ry="56" fill="#1a0e08"/><path d="M466 506 Q450 460 430 450 M474 506 Q490 460 510 452" stroke="#1a0e08" stroke-width="2.5" fill="none"/>`;
    o += R.parilti(640, 360, 120, '#fff6d0', 0.3);
    return { arka: a, on: o, isik: [[700 / W, 260 / H, '#fff2c0', 0.35]], parca: 'toz', odak: [0.52, 0.46] };
  };

  // 🎣 BALIKÇI — günbatımında sakin koy, küçük kayık, kıyıda köy.
  S.balikci = () => {
    const { s, P } = manzara('batim', { gx: 560, gy: 620, ufuk: 640, seed: 17, tepe: [[120, 80, 120]] });
    let a = s;
    const gg = uid('dn');
    a += `<defs><linearGradient id="${gg}" x1="0" y1="660" x2="0" y2="1200" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#f2a070"/><stop offset="0.3" stop-color="#9a5a72"/><stop offset="1" stop-color="#2a2a52"/></linearGradient></defs><rect x="0" y="650" width="${W}" height="${H - 650}" fill="url(#${gg})"/>`;
    const r = rng(9); let dl = '';
    for (let i = 0; i < 120; i += 1) { const y = 656 + Math.pow(r(), 1.4) * 540, w = 10 + (y - 650) * 0.4 * r(); dl += `<rect x="${f1(r() * W)}" y="${f1(y)}" width="${f1(w)}" height="${f1(1 + (y - 650) / 240)}" fill="#fff" opacity="${(0.05 + r() * 0.12).toFixed(2)}"/>`; }
    for (let i = 0; i < 80; i += 1) { const y = 654 + Math.pow(r(), 1.3) * 500, w = 6 + (y - 650) * 0.14 * r(); dl += `<rect x="${f1(560 - w / 2 + (r() - 0.5) * (14 + (y - 650) * 0.3))}" y="${f1(y)}" width="${f1(w)}" height="${f1(1.2 + (y - 650) / 260)}" fill="#ffd8a0" opacity="${(0.35 + r() * 0.5).toFixed(2)}"/>`; }
    a += dl;
    // kıyıdaki köy (sol)
    let koy = `<path d="M-20 700 Q120 670 300 690 L320 720 Q160 730 -20 740Z" fill="#3a2a3a"/>`;
    for (let i = 0; i < 6; i += 1) koy += R.ev({ x: 10 + i * 44, y: 700 - (i % 2) * 6, w: 38, h: 30 + (i % 3) * 8, renk: '#4a3444', cati: 'kirma', pencere: [[0.35, 0.4, 7, 9, i % 2 === 0]], isik: '#ffc46a' });
    koy += PALMIYE(260, 700, 90, '#2a1e2a');
    a += koy;
    let o = '';
    // kayık
    const bx = 470, by = 900;
    o += `<ellipse cx="${bx}" cy="${by + 18}" rx="170" ry="10" fill="#1a1630" opacity="0.5" filter="url(#b3)"/>`;
    o += `<path d="M${bx - 160} ${by - 26} Q${bx} ${by + 4} ${bx + 160} ${by - 36} L${bx + 130} ${by + 10} Q${bx} ${by + 26} ${bx - 140} ${by + 6}Z" fill="#3a2418"/><path d="M${bx - 160} ${by - 26} Q${bx} ${by + 4} ${bx + 160} ${by - 36}" stroke="#ffb878" stroke-width="3" fill="none" opacity="0.8"/>`;
    o += R.insan({ x: bx + 20, y: by - 10, h: 150, poz: 'otur', yon: -1, renk: '#1a1220', rim: '#ffc890', rimX: 0.8 });
    o += `<path d="M${bx - 20} ${by - 70} Q${bx - 140} ${by - 200} ${bx - 260} ${by - 220}" stroke="#2a1a14" stroke-width="3" fill="none"/><path d="M${bx - 260} ${by - 220} Q${bx - 270} ${by - 80} ${bx - 262} ${by + 10}" stroke="#fff" stroke-width="0.8" fill="none" opacity="0.6"/>`;
    // yansıma
    o += `<g transform="translate(0 ${2 * by + 10}) scale(1 -1)" opacity="0.22" filter="url(#b3)"><path d="M${bx - 160} ${by - 26} Q${bx} ${by + 4} ${bx + 160} ${by - 36} L${bx + 130} ${by + 10} Q${bx} ${by + 26} ${bx - 140} ${by + 6}Z" fill="#1a1020"/></g>`;
    return { arka: a, on: o, isik: [[560 / W, 620 / H, P.gun, 0.45]], parca: 'parilti', parilti: [0.62, 0.66], odak: [0.5, 0.72] };
  };

  // 🐪 BİN DEVE — ikindi güneşinde kum tepesinin sırtında kervan.
  S['bin-deve'] = () => {
    const { s } = manzara('batim', { gx: 300, gy: 600, ufuk: 640, seed: 21, bulutOp: 0.7 });
    let a = s;
    const d2 = R.sirt({ y: 760, amp: 22, frek: 0.45, seed: 3, tepe: [[640, 70, 240]] });
    a += R.dag(d2, { ust: '#e2a06a', alt: '#b06a44', rim: '#ffd8a0', rimOp: 0.8, doku: 0.2, kenar: false, golgeYon: 1, sis: '#ffb48a', sisOp: 0.35 });
    let o = '';
    const z = R.sirt({ y: 900, amp: 50, frek: 0.35, seed: 15, tepe: [[400, 60, 260]] });
    o += zemin(z, '#d08a54', '#6a3a1e', '#ffe0b0', 0.8);
    const r = rng(3); let ripple = ''; for (let i = 0; i < 18; i += 1) { const yy = 980 + i * 13; ripple += `<path d="M-20 ${yy} Q${200 + r() * 300} ${yy - 14} 920 ${yy + 8}" stroke="#ffd8a8" stroke-width="1.5" fill="none" opacity="0.22"/>`; } o += ripple;
    // kervan sırtta
    for (let i = 0; i < 6; i += 1) {
      const x = 180 + i * 108, y = z.yAt(x) + 4, h = 1.45 - i * 0.05;
      o += `<ellipse cx="${x + 90}" cy="${y + 6}" rx="80" ry="6" fill="#3a1a0e" opacity="0.35" filter="url(#b3)"/>`;
      o += sil(DEVE + (i % 2 === 0 ? ' ' + BINICI : ''), x, y, h, 1, '#2a160e', '#ffcf90');
    }
    return { arka: a, on: o, isik: [[300 / W, 600 / H, '#ffd28a', 0.45]], parca: 'toz', odak: [0.5, 0.7] };
  };

  // 🦅 KARTAL — şafakta sivri dağlar, sisli vadi, süzülen kartal.
  S.kartal = () => {
    const { s } = manzara('safak', { gx: 220, gy: 560, ufuk: 600, seed: 25, tepe: [[620, 160, 90], [780, 110, 70]] });
    let a = s;
    const d2 = R.sirt({ y: 700, amp: 40, frek: 1.4, seed: 44, keskin: 0.6, tepe: [[140, 120, 80], [480, 90, 70]] });
    a += R.dag(d2, { ust: '#5a5a80', alt: '#3a3c5a', rim: '#ffd0a6', rimOp: 0.6, doku: 0.35, golgeYon: 1, sis: '#d9b0b8', sisOp: 0.7 });
    a += R.sisBandi(760, 140, '#f6d8d0', 0.6, 8);
    const d3 = R.sirt({ y: 850, amp: 24, frek: 0.8, seed: 9 });
    a += R.dag(d3, { ust: '#4a6040', alt: '#2a3a26', rim: '#ffd0a6', rimOp: 0.4, doku: 0.3 });
    a += R.ev({ x: 600, y: d3.yAt(620) + 8, w: 50, h: 34, renk: '#5a4434', cati: 'kirma', pencere: [[0.3, 0.4, 7, 9, true]] }) + `<path d="M520 ${d3.yAt(560) + 14} H700" stroke="#3a2a1a" stroke-width="2" stroke-dasharray="6 5"/>`;
    let o = '';
    const z = R.sirt({ y: 1060, amp: 40, frek: 0.6, seed: 61, tepe: [[820, 120, 120]] });
    o += zemin(z, '#3a3a40', '#141418', '#ffcfa6', 0.6);
    o += sil(KARTAL, 430, 400, 2.6, 1, '#2a1c14', '#ffcf9a');
    o += `<g transform="translate(430 400) scale(2.6)"><path d="M-4 -6 Q0 -16 4 -6Z" fill="#f2efe6"/></g>`;
    o += sil(KARTAL, 760, 260, 0.6, 1, '#3a2c2a', '#ffcf9a');
    return { arka: a, on: o, isik: [[220 / W, 560 / H, '#ffd9a8', 0.4]], parca: 'toz', odak: [0.48, 0.4] };
  };

  // 🌾 İKİ TOHUM — toprağın kesiti: biri filizlenmiş, öbürü hâlâ bekliyor.
  S['iki-tohum'] = () => {
    const { s } = manzara('sabah', { gx: 680, gy: 420, ufuk: 560, seed: 29, isin: true });
    let a = s;
    const d2 = R.sirt({ y: 600, amp: 14, frek: 0.6, seed: 7 });
    a += R.dag(d2, { ust: '#c9b05a', alt: '#a08a3a', rim: '#fff0c0', doku: 0.25, sis: '#fff0d0', sisOp: 0.4 });
    let tarla = ''; const r = rng(4); for (let i = 0; i < 240; i += 1) { const x = r() * W, y = 600 + Math.pow(r(), 0.8) * 70; tarla += `<path d="M${f1(x)} ${f1(y)} q-1 -${f1(10 + r() * 16)} 2 -${f1(18 + r() * 18)}" stroke="#e0c46a" stroke-width="2" fill="none" opacity="0.7"/>`; }
    a += `<g filter="url(#b1)">${tarla}</g>`;
    let o = '';
    const zg = uid('tp');
    o += `<defs><linearGradient id="${zg}" x1="0" y1="680" x2="0" y2="1200" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#6a4a2a"/><stop offset="0.15" stop-color="#4a3018"/><stop offset="1" stop-color="#1e120a"/></linearGradient></defs><path d="M-20 690 Q300 670 920 690 V1220 H-20Z" fill="url(#${zg})" filter="url(#kenar)"/>`;
    o += `<rect x="-20" y="690" width="940" height="530" fill="#000" opacity="0.18" filter="url(#doku)"/>`;
    for (let i = 0; i < 40; i += 1) o += `<ellipse cx="${f1(r() * W)}" cy="${f1(720 + r() * 480)}" rx="${f1(3 + r() * 8)}" ry="${f1(2 + r() * 5)}" fill="#8a6a4a" opacity="0.5"/>`;
    // filizlenen tohum (sol)
    o += `<ellipse cx="300" cy="900" rx="22" ry="14" fill="#c9a26a"/><path d="M300 888 Q296 800 306 690 Q310 640 300 590" stroke="#7ab04a" stroke-width="7" fill="none"/>`;
    o += `<path d="M300 900 q-30 30 -60 40 M300 902 q10 40 -6 80 M302 900 q30 20 52 50" stroke="#e8d8b0" stroke-width="2.5" fill="none" opacity="0.8"/>`;
    o += `<path d="M300 600 Q240 560 210 590 Q250 610 300 600Z M302 610 Q370 560 400 590 Q360 620 302 610Z" fill="#8ac05a"/><path d="M300 600 Q250 585 215 590 M302 610 Q360 592 396 590" stroke="#d8f0a0" stroke-width="1.6" fill="none"/>`;
    o += `<ellipse cx="392" cy="598" rx="4" ry="5" fill="#e8f8ff" opacity="0.9"/>` + R.parilti(300, 590, 140, '#fff6c8', 0.5);
    // bekleyen tohum (sağ)
    o += `<ellipse cx="620" cy="960" rx="22" ry="14" fill="#c9a26a"/><path d="M620 948 q2 -14 -2 -24" stroke="#a8c07a" stroke-width="3" fill="none"/>` + R.parilti(620, 960, 50, '#ffe6a0', 0.35);
    return { arka: a, on: o, isik: [[300 / W, 590 / H, '#fff6c8', 0.35]], parca: 'toz', odak: [0.42, 0.55] };
  };

  // 🐘 FİL — günbatımında savan; ince bir iple küçük kazığa bağlı koca fil.
  S.fil = () => {
    const { s } = manzara('batim', { gx: 620, gy: 640, ufuk: 660, seed: 33, bulutOp: 0.75 });
    let a = s;
    const d2 = R.sirt({ y: 780, amp: 14, frek: 0.5, seed: 3 });
    a += R.dag(d2, { ust: '#a86a44', alt: '#6a3a24', rim: '#ffc890', rimOp: 0.6, doku: 0.25, sis: '#ffb07a', sisOp: 0.4 });
    a += AKASYA(180, 790, 210, '#2a1612', '#ffb878') + AKASYA(780, 784, 140, '#2a1612', '#ffb878');
    let o = '';
    const z = R.sirt({ y: 960, amp: 12, frek: 0.5, seed: 9 });
    o += zemin(z, '#b07040', '#3a1e10', '#ffc890', 0.6);
    o += R.cimen(-20, 920, (x) => z.yAt(x) + 10, { n: 260, renk: '#4a2a14', ucr: '#ffc890', boy: 34, seed: 6 });
    o += `<ellipse cx="450" cy="1066" rx="200" ry="14" fill="#2a1408" opacity="0.45" filter="url(#b8)"/>`;
    o += sil(FIL, 430, 1064, 3.6, 1, '#3a2a26', '#ffc890');
    o += `<g transform="translate(430 1064) scale(3.6)"><path d="${KULAK}" fill="#4a3632"/><path d="M36 -80 Q42 -78 42 -66" stroke="#ffc890" stroke-width="0.8" fill="none" opacity="0.7"/></g>`;
    o += `<path d="M${430 - 32 * 3.6} 1060 Q${290} 1090 220 1094" stroke="#c9a070" stroke-width="2.4" fill="none"/><path d="M216 1080 L222 1104" stroke="#5a3a1a" stroke-width="7" stroke-linecap="round"/>`;
    return { arka: a, on: o, isik: [[620 / W, 640 / H, '#ffd28a', 0.45]], parca: 'toz', odak: [0.5, 0.75] };
  };

  // 💧 BİR YUDUM SU — kemerli pencereden çöl; masada su dolu bakır kâse.
  S['bir-yudum-su'] = () => {
    let a = R.gok([[0, '#3a2418'], [1, '#2a1a12']]);
    const pg = uid('pc');
    a += `<defs><clipPath id="${pg}"><path d="M240 900 V420 Q450 170 660 420 V900Z"/></clipPath></defs>`;
    a += `<g clip-path="url(#${pg})">${R.gok(PAL.batim.gok)}${R.gunes(470, 640, 20, '#ffd28a')}`;
    const d = R.sirt({ y: 700, amp: 22, frek: 0.6, seed: 4, tepe: [[350, 40, 100]] });
    a += R.dag(d, { ust: '#d08a54', alt: '#8a4a2a', rim: '#ffd8a0', kenar: false, doku: 0.2, golgeYon: 1 }) + PALMIYE(560, 720, 100, '#3a1e14') + `</g>`;
    a += `<path d="M240 900 V420 Q450 170 660 420 V900" stroke="#6a4a30" stroke-width="22" fill="none"/><path d="M226 900 V416 Q450 150 674 416 V900" stroke="#c9a070" stroke-width="3" fill="none" opacity="0.6"/>`;
    let gez = ''; for (let i = 0; i < 9; i += 1) gez += `<circle cx="${270 + i * 45}" cy="${460 - Math.sin((i / 8) * Math.PI) * 120}" r="6" fill="#c9a070" opacity="0.5"/>`;
    a += gez + R.isinlar(450, 400, { n: 8, op: 0.18, aci0: 60, aci1: 120, renk: '#ffd8a0', uzun: 1000 });
    let o = '';
    o += `<path d="M-20 900 H920 V1220 H-20Z" fill="#4a2a1a"/><path d="M-20 900 H920 V912 H-20Z" fill="#8a5a3a"/>`;
    let hali = ''; for (let i = 0; i < 12; i += 1) hali += `<path d="M${i * 80 - 20} 1000 l40 -20 l40 20 l-40 20Z" fill="none" stroke="#c9884a" stroke-width="2" opacity="0.5"/>`;
    o += `<rect x="-20" y="960" width="940" height="80" fill="#7a2a22"/>${hali}<rect x="-20" y="960" width="940" height="4" fill="#e0a860" opacity="0.6"/>`;
    o += R.parilti(450, 1000, 300, '#ffc878', 0.4);
    const kg = uid('ks');
    o += `<defs><linearGradient id="${kg}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6a3a1a"/><stop offset="0.35" stop-color="#e8a060"/><stop offset="0.5" stop-color="#ffe0b0"/><stop offset="0.7" stop-color="#c07a3a"/><stop offset="1" stop-color="#5a2e14"/></linearGradient></defs>`;
    o += `<ellipse cx="450" cy="1016" rx="110" ry="14" fill="#1a0a04" opacity="0.5" filter="url(#b3)"/><path d="M360 930 Q366 1000 420 1010 H480 Q534 1000 540 930Z" fill="url(#${kg})"/><ellipse cx="450" cy="930" rx="90" ry="16" fill="#8a5a2a"/><ellipse cx="450" cy="932" rx="82" ry="12" fill="#9ad0e0"/><ellipse cx="430" cy="928" rx="34" ry="4" fill="#fff" opacity="0.7"/>`;
    return { arka: a, on: o, isik: [[470 / W, 640 / H, '#ffd28a', 0.4], [450 / W, 930 / H, '#bfe8f8', 0.3]], parca: 'toz', odak: [0.5, 0.7] };
  };

  // 🐦 İKİ KUŞ — sabah ormanı, ışık hüzmeleri; dalda kanadı kırık kuşa yiyecek getiren kuş.
  S['iki-kus'] = () => {
    let a = R.gok([[0, '#cfe0d0'], [0.5, '#a8c49a'], [1, '#4a6a3a']]);
    for (const [x, w, o2] of [[80, 50, 0.5], [230, 70, 0.6], [420, 40, 0.45], [600, 80, 0.55], [800, 60, 0.5]]) a += `<rect x="${x}" y="-20" width="${w}" height="1240" fill="#3a4a30" opacity="${o2}" filter="url(#b8)"/>`;
    a += R.isinlar(700, -80, { n: 10, op: 0.3, aci0: 95, aci1: 140, renk: '#fff8d8', uzun: 1500 });
    a += R.sisBandi(800, 300, '#eaf2d8', 0.5, 4);
    let o = '';
    o += `<path d="M-40 760 Q300 700 600 740 Q760 760 960 720" stroke="#2a1e14" stroke-width="30" fill="none" stroke-linecap="round"/><path d="M-40 748 Q300 688 600 728 Q760 748 960 708" stroke="#a8946a" stroke-width="4" fill="none" opacity="0.6"/>`;
    o += `<path d="M560 734 Q640 640 720 610" stroke="#2a1e14" stroke-width="12" fill="none"/>`;
    const r = rng(7); for (let i = 0; i < 18; i += 1) { const x = 100 + r() * 760, y = 700 + (r() - 0.5) * 60; o += `<ellipse cx="${f1(x)}" cy="${f1(y - 20)}" rx="26" ry="10" fill="${r() < 0.5 ? '#4a7a2a' : '#7aa84a'}" transform="rotate(${f1(-40 + r() * 80)} ${f1(x)} ${f1(y - 20)})"/>`; }
    o += sil(KUS, 360, 712, 3.4, 1, '#4a3a2a', '#fff4d0');
    o += `<g transform="translate(360 712) scale(3.4)"><path d="M-6 -2 L-20 8 L-14 0Z" fill="#3a2a1e"/><circle cx="10" cy="-11" r="1.2" fill="#fff"/></g>`;
    o += sil(KUS, 520, 610, 3.2, -1, '#6a4a2a', '#fff4d0');
    o += `<g transform="translate(520 610) scale(-3.2 3.2)"><path d="M-4 -4 Q-20 -40 -40 -30 Q-24 -20 -10 -2Z" fill="#5a3a22"/><path d="M-4 -4 Q-20 -40 -40 -30" stroke="#fff4d0" stroke-width="0.8" fill="none" opacity="0.6"/><circle cx="10" cy="-11" r="1.2" fill="#fff"/><path d="M24 -10 l6 1 l-5 2Z" fill="#c9a050"/></g>`;
    return { arka: a, on: o, isik: [[700 / W, 120 / H, '#fff8d8', 0.35]], parca: 'toz', odak: [0.5, 0.55] };
  };
})();
