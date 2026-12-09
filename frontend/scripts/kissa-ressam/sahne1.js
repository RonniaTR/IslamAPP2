// Sesli 4 kıssanın sahneleri (ayrıntılı).
(function () {
  const R = window.RESSAM; const { W, H, rng, mix, f1 } = R;
  const S = window.SAHNE = window.SAHNE || {};
  const AT = 'M-40 -58 Q-42 -70 -30 -72 L20 -72 Q28 -74 34 -84 L42 -100 Q46 -104 50 -100 L56 -92 Q58 -88 54 -86 L46 -86 Q42 -76 40 -66 Q38 -56 30 -52 L31 -2 L27 -2 L24 -46 L18 -48 L20 -2 L16 -2 L12 -48 L-22 -48 L-20 -2 L-24 -2 L-28 -46 L-32 -48 L-30 -2 L-34 -2 L-38 -50 Q-46 -46 -50 -30 Q-48 -50 -40 -58Z M-10 -70 Q-12 -90 -6 -100 L6 -100 Q10 -90 8 -70Z M-5 -104 Q-5 -112 0 -113 Q6 -112 5 -104 Q4 -100 0 -100 Q-4 -100 -5 -104Z M-7 -108 Q-7 -118 0 -119 Q8 -118 7 -108 Q0 -111 -7 -108Z';
  const atli = (x, y, h, yon, renk, rim) => { const s = h / 120; return `<g transform="translate(${x} ${y}) scale(${(s * yon).toFixed(3)} ${s.toFixed(3)})"><path d="${AT}" fill="${rim}" filter="url(#b1)"/><path d="${AT}" fill="${renk}" transform="translate(${-1.5 * yon} 0.5)"/></g>`; };
  S.atli = atli;

  // 🏮 KÖR ADAMIN KANDİLİ — sıcak bir gece, taş meydan, elinde kandille yürüyen adam.
  S.kandil = () => {
    let a = R.gok([[0, '#0a1230'], [0.32, '#16224f'], [0.55, '#2c2f63'], [0.68, '#5a4366'], [0.75, '#7a5160']]);
    a += R.yildizlar(14, 260, 620);
    a += R.hilal(700, 200, 34, '#fff1c8');
    a += R.bulut({ y0: 120, y1: 520, golge: '#1a2350', isik: '#5a6aa0', seed: 6, fx: 0.0018, fy: 0.007, yog: 1.5, esik: 0.66, op: 0.75, kay: 5 });
    // uzak siluet: kubbeler ve minareler
    const uz = '#1e1f45';
    let sil = `<rect x="-20" y="690" width="940" height="200" fill="${uz}"/>`;
    sil += `<path d="M300 690 Q380 560 460 690Z" fill="${uz}"/><path d="M250 690 Q290 630 330 690Z M430 690 Q470 630 510 690Z" fill="${uz}"/>`;
    sil += `<rect x="372" y="540" width="16" height="10" fill="${uz}"/><path d="M380 520 L384 545 H376Z" fill="${uz}"/>`;
    for (const [mx, mh] of [[230, 330], [530, 300], [120, 200], [780, 230]]) sil += `<rect x="${mx - 7}" y="${690 - mh}" width="14" height="${mh}" fill="${uz}"/><rect x="${mx - 11}" y="${690 - mh * 0.72}" width="22" height="6" fill="${uz}"/><path d="M${mx - 8} ${690 - mh} L${mx} ${690 - mh - 46} L${mx + 8} ${690 - mh}Z" fill="${uz}"/>`;
    for (const [px, py] of [[352, 655], [372, 655], [392, 655], [412, 655], [226, 600], [526, 630]]) sil += `<rect x="${px}" y="${py}" width="5" height="9" rx="2.5" fill="#ffcf7a" opacity="0.8"/>`;
    a += `<g opacity="0.95">${sil}</g>` + R.sisBandi(700, 120, '#6b5680', 0.45, 3);
    // evler sırası
    const r = rng(41); let x = -30; let evler = '';
    const renkler = ['#3a2a3c', '#43303a', '#342637', '#4a3438', '#3d2c33'];
    while (x < W + 20) {
      const w = 150 + r() * 90, h = 250 + r() * 140, rk = renkler[Math.floor(r() * renkler.length)];
      const pen = []; const sut = w > 190 ? 3 : 2;
      for (let i = 0; i < sut; i += 1) { pen.push([0.14 + i * (0.72 / sut) + 0.02, 0.16, 20, 38, r() < 0.55]); pen.push([0.14 + i * (0.72 / sut) + 0.02, 0.56, 20, 38, r() < 0.4]); }
      evler += R.ev({ x, y: 880, w, h, renk: rk, cati: r() < 0.5 ? 'cikma' : 'kirma', pencere: pen, isik: '#ffbe5c' });
      evler += `<rect x="${x}" y="${880 - h}" width="${w}" height="3" fill="#8e86c0" opacity="0.35"/>`;
      if (r() < 0.5) evler += `<path d="M${x + w * 0.4} 880 V${880 - 70} Q${x + w * 0.5} ${880 - 92} ${x + w * 0.6} ${880 - 70} V880Z" fill="#1d1420"/>`;
      x += w + 6;
    }
    a += evler;
    a += R.fener(150, 760, 1.4) + R.fener(760, 770, 1.3);
    // ön katman: taş meydan + yürüyen adam + yaklaşan yolcu
    let o = '';
    const zg = R.uid('zg');
    o += `<defs><linearGradient id="${zg}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2b33"/><stop offset="1" stop-color="#140e14"/></linearGradient></defs><rect x="-20" y="872" width="940" height="340" fill="url(#${zg})"/>`;
    const tr = rng(7); let tas = '';
    for (let row = 0; row < 14; row += 1) { const yy = 884 + row * row * 1.8 + row * 6; const hh = 5 + row * 1.6, ww = 22 + row * 6; for (let cx = -20 + (row % 2) * ww * 0.5; cx < W + 20; cx += ww + 3) tas += `<rect x="${f1(cx + tr() * 3)}" y="${f1(yy)}" width="${f1(ww)}" height="${f1(hh)}" rx="${f1(hh * 0.45)}" fill="${mix('#4a3a40', '#2a1f26', tr())}" opacity="0.85"/>`; }
    o += `<g>${tas}</g>`;
    o += R.parilti(560, 1010, 330, '#ffb44d', 0.55) + R.parilti(560, 1000, 120, '#ffd690', 0.6);
    o += R.golgeYer(470, 1016, 80, 12, 0.5);
    const sopa = '<path d="M-8 -60 L-30 -1" stroke-width="2.2" fill="none"/><path d="M-9 -76 Q-14 -66 -10 -58 L-6 -60 Q-9 -66 -5 -74Z"/>';
    const elFener = '<path d="M6 -78 Q16 -68 24 -60 Q26 -58 24 -56 Q14 -62 4 -72Z"/>';
    o += R.insan({ x: 470, y: 1012, h: 300, poz: 'yuru', yon: 1, renk: '#1a1014', rim: '#ffb860', rimX: 0.8, ek: sopa + elFener });
    o += R.fener(548, 860, 2.3);
    o += R.golgeYer(780, 948, 40, 7, 0.4);
    o += R.insan({ x: 780, y: 946, h: 190, poz: 'ayakta', yon: -1, renk: '#22161c', rim: '#ffbd70', rimX: 0.8 });
    return { arka: a, on: o, isik: [[548 / W, 868 / H, '#ffcf7a', 0.5], [150 / W, 765 / H, '#ffc46a', 0.25], [760 / W, 775 / H, '#ffc46a', 0.22]], parca: 'kor', odak: [0.55, 0.72] };
  };

  // 🌳 EKTİLER, YEDİK — ikindi altını, yaşlı adam fidan dikiyor, uzakta hükümdarın atlıları.
  S['yasli-fidan'] = () => {
    let a = R.gok([[0, '#5f86b6'], [0.3, '#a9b3c4'], [0.5, '#f0c99c'], [0.58, '#ffd8a0'], [0.64, '#ffe2b0']]);
    a += R.bulut({ y0: 140, y1: 600, golge: '#c48a72', isik: '#ffe3bd', seed: 12, fx: 0.0016, fy: 0.006, yog: 1.6, esik: 0.6, op: 0.9 });
    a += R.gunes(690, 650, 24, '#ffd690');
    a += R.isinlar(690, 650, { n: 10, op: 0.12, aci0: 100, aci1: 200, seed: 5 });
    const d1 = R.sirt({ y: 660, amp: 26, frek: 1.4, seed: 3, tepe: [[200, 40, 90], [520, 22, 70]] });
    a += R.dag(d1, { ust: '#a89bb8', alt: '#c4a9ac', rim: '#ffe2b0', rimOp: 0.4, doku: 0.15, sis: '#ffd9aa', sisOp: 0.7 });
    const d2 = R.sirt({ y: 760, amp: 30, frek: 0.9, seed: 8, tepe: [[700, 30, 160]] });
    a += R.dag(d2, { ust: '#a7a05a', alt: '#6b6f33', rim: '#ffd890', rimOp: 0.6, doku: 0.35, sis: '#ffd9a0', sisOp: 0.4 });
    a += R.sisBandi(770, 90, '#ffe0b0', 0.35, 9);
    // yol ve atlılar
    a += `<path d="M900 820 Q700 812 600 800 Q520 792 470 776" stroke="#d9b47a" stroke-width="16" fill="none" opacity="0.65" filter="url(#b3)"/>`;
    a += atli(640, 806, 62, -1, '#3a2a1c', '#ffd790') + atli(700, 810, 58, -1, '#3a2a1c', '#ffd790') + atli(752, 812, 56, -1, '#3a2a1c', '#ffd790');
    // ataların diktiği koca ceviz
    a += R.agac({ x: 190, y: 860, h: 560, gen: 470, koyu: '#2f4122', acik: '#a8a04f', gunesX: 1, seed: 31, govde: '#33241a' });
    a += R.golgeYer(260, 868, 240, 22, 0.35);
    // ön: tarla, yaşlı adam, fidan
    let o = '';
    const zg = R.uid('tz');
    const z = R.sirt({ y: 960, amp: 14, frek: 0.6, seed: 17 });
    o += `<defs><linearGradient id="${zg}" x1="0" y1="900" x2="0" y2="1200" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#8a6a3a"/><stop offset="1" stop-color="#3e2c18"/></linearGradient></defs><path d="${z.d}" fill="url(#${zg})" filter="url(#kenar)"/>`;
    o += `<path d="${z.ust}" stroke="#ffd690" stroke-width="2" fill="none" opacity="0.5" filter="url(#b1)"/>`;
    const r = rng(5); let karik = '';
    for (let i = 0; i < 9; i += 1) { const yy = 990 + i * i * 2.6 + i * 10; karik += `<path d="M-20 ${yy} Q450 ${yy - 8 - i} 920 ${yy + 4}" stroke="#2c1d0e" stroke-width="${2 + i * 0.6}" fill="none" opacity="0.45"/><path d="M-20 ${yy - 3} Q450 ${yy - 11 - i} 920 ${yy + 1}" stroke="#c9995a" stroke-width="${1 + i * 0.3}" fill="none" opacity="0.35"/>`; }
    o += karik;
    o += R.cimen(-20, 920, (x) => z.yAt(x), { n: 160, renk: '#4a4a1e', ucr: '#ffe09a', boy: 20, seed: 4, op: 0.8 });
    o += R.golgeYer(400, 1078, 110, 14, 0.4);
    o += R.insan({ x: 420, y: 1076, h: 250, poz: 'diz', yon: 1, renk: '#2a1c12', rim: '#ffd48a', rimX: 0.9 });
    // fidan
    o += `<path d="M482 1074 Q480 1030 486 990 Q490 960 488 930" stroke="#4b3a1f" stroke-width="3.4" fill="none"/>`;
    for (const [lx, ly, rt] of [[488, 935, -30], [478, 955, 210], [494, 968, -20], [476, 990, 200], [492, 1004, -35]]) o += `<ellipse cx="${lx}" cy="${ly}" rx="11" ry="5" fill="#7fa23a" transform="rotate(${rt} ${lx} ${ly})"/><ellipse cx="${lx + 1}" cy="${ly - 1}" rx="6" ry="2.4" fill="#d7e48a" opacity="0.6" transform="rotate(${rt} ${lx} ${ly})"/>`;
    o += `<ellipse cx="484" cy="1078" rx="30" ry="7" fill="#2b1c0e"/>`;
    o += `<path d="M560 1095 L640 1060" stroke="#5a3d1f" stroke-width="5" stroke-linecap="round"/><path d="M640 1060 L660 1046 L668 1060 L650 1068Z" fill="#6f6a62"/>`;
    return { arka: a, on: o, isik: [[690 / W, 650 / H, '#ffd690', 0.45]], parca: 'toz', odak: [0.48, 0.78] };
  };

  // 🏺 ÇATLAK TESTİ — sabah yolu; bir yanı çiçekli, öbür yanı çıplak.
  S['catlak-testi'] = () => {
    let a = R.gok([[0, '#7fa8d4'], [0.32, '#bcd0e0'], [0.5, '#f6dcc0'], [0.6, '#ffe8c8']]);
    a += R.bulut({ y0: 120, y1: 560, golge: '#b8a6b4', isik: '#fff4e4', seed: 22, fx: 0.0019, fy: 0.0075, yog: 1.6, esik: 0.62, op: 0.9 });
    a += R.gunes(170, 600, 22, '#fff0c8');
    a += R.isinlar(170, 600, { n: 9, op: 0.1, aci0: -20, aci1: 80, seed: 9, renk: '#fff1cc' });
    const d1 = R.sirt({ y: 640, amp: 34, frek: 1.2, seed: 41, tepe: [[640, 70, 120], [820, 40, 90]] });
    a += R.dag(d1, { ust: '#8a9ec2', alt: '#a9b6cc', rim: '#fff0d0', rimOp: 0.5, doku: 0.15, sis: '#f4e2cf', sisOp: 0.7 });
    const d2 = R.sirt({ y: 770, amp: 26, frek: 0.8, seed: 7, tepe: [[700, 70, 170]] });
    a += R.dag(d2, { ust: '#8fa860', alt: '#5d7a3a', rim: '#fff0c0', doku: 0.3, sis: '#f2e8cf', sisOp: 0.35 });
    // köy (efendinin evi) tepede
    const r = rng(19); let koy = '';
    for (let i = 0; i < 7; i += 1) { const w = 34 + r() * 26, x = 600 + i * 40 + r() * 10, yb = d2.yAt(x + w / 2) + 10; koy += R.ev({ x, y: yb, w, h: 30 + r() * 26, renk: mix('#efe2cc', '#d8c3a2', r()), cati: 'kirma', pencere: [[0.3, 0.35, 6, 9, false]] }); }
    a += koy;
    a += R.agac({ x: 560, y: 780, h: 150, gen: 120, koyu: '#3f5a2a', acik: '#a8c070', gunesX: -1, seed: 4, govde: '#3a2a1a' });
    a += R.agac({ x: 850, y: 790, h: 120, gen: 100, koyu: '#3f5a2a', acik: '#a8c070', gunesX: -1, seed: 9, govde: '#3a2a1a' });
    // dere (sol)
    const dg = R.uid('dr');
    a += `<defs><linearGradient id="${dg}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#cfe4f0"/><stop offset="1" stop-color="#9cc0d8"/></linearGradient></defs><path d="M-20 860 Q120 830 260 842 Q340 850 380 822 L386 830 Q340 862 262 858 Q120 852 -20 900Z" fill="url(#${dg})" opacity="0.9"/>`;
    // ön: yol, çiçekli kenar, sucu
    let o = '';
    const zg = R.uid('cz');
    const z = R.sirt({ y: 880, amp: 10, frek: 0.5, seed: 3 });
    o += `<defs><linearGradient id="${zg}" x1="0" y1="860" x2="0" y2="1200" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#7d9a48"/><stop offset="1" stop-color="#2f4a1c"/></linearGradient></defs><path d="${z.d}" fill="url(#${zg})" filter="url(#kenar)"/>`;
    const yg = R.uid('yl');
    o += `<defs><linearGradient id="${yg}" x1="0" y1="880" x2="0" y2="1200" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#e2c79a"/><stop offset="1" stop-color="#9a7a50"/></linearGradient></defs><path d="M560 878 Q520 900 470 960 Q400 1060 330 1220 L760 1220 Q660 1060 640 960 Q630 900 600 878Z" fill="url(#${yg})" filter="url(#kenar)"/>`;
    // sol kenar: rengârenk çiçekler; sağ kenar çıplak kuru ot
    const yolSol = (x) => 900 + (560 - x) * 0.0 + Math.max(0, (560 - x)) * 0.9;
    o += R.cimen(-20, 520, (x) => Math.min(1200, 905 + (520 - x) * 0.55), { n: 220, renk: '#2f4a1c', ucr: '#e0f0a0', boy: 22, seed: 5 });
    o += R.cicekler(-10, 500, (x) => Math.min(1190, 930 + (500 - x) * 0.55), ['#f2557a', '#ffcf3a', '#ffffff', '#b06cf0', '#ff8a3a', '#ff6aa8'], { n: 150, seed: 7, boy: 1.2 });
    o += R.cicekler(0, 460, (x) => Math.min(1200, 1050 + (460 - x) * 0.4), ['#f2557a', '#ffcf3a', '#ffffff', '#b06cf0', '#ff8a3a'], { n: 70, seed: 9, boy: 2.1 });
    o += R.cimen(640, 920, (x) => 905 + (x - 640) * 0.5, { n: 120, renk: '#6b6a3a', ucr: '#d8c890', boy: 16, seed: 15, op: 0.8 });
    // sucu + sırık + testiler
    const fx = 520, fy = 1040, fh = 250, s = fh / 100;
    const kollar = '<path d="M-7 -78 Q-16 -86 -24 -82 L-22 -79 Q-15 -82 -8 -74Z M7 -78 Q16 -86 24 -82 L22 -79 Q15 -82 8 -74Z"/>';
    o += R.golgeYer(fx, fy + 4, 70, 10, 0.35);
    o += R.insan({ x: fx, y: fy, h: fh, poz: 'yuru', yon: 1, renk: '#2a2016', kumas: '#3a2c1e', rim: '#fff0c8', rimX: -0.9, ek: kollar });
    const sy = fy - 82 * s;
    o += `<path d="M${fx - 44 * s} ${sy + 2} Q${fx} ${sy - 6} ${fx + 44 * s} ${sy + 2}" stroke="#5a3d20" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    const tsol = [fx - 40 * s, fy - 30 * s], tsag = [fx + 40 * s, fy - 30 * s];
    o += `<path d="M${fx - 40 * s} ${sy} L${tsol[0]} ${tsol[1] - 30 * 1.7}" stroke="#3a2a18" stroke-width="1.6"/><path d="M${fx + 40 * s} ${sy} L${tsag[0]} ${tsag[1] - 30 * 1.7}" stroke="#3a2a18" stroke-width="1.6"/>`;
    o += R.testi(tsol[0], tsol[1], 1.7, { catlak: true, ip: false }) + R.testi(tsag[0], tsag[1], 1.7, { ip: false });
    // sızan su damlaları
    for (const [dx, dy, rr] of [[8, 6, 3], [9, 26, 2.4], [7, 52, 2], [10, 80, 1.6]]) o += `<ellipse cx="${tsol[0] + dx}" cy="${tsol[1] + dy}" rx="${rr * 0.7}" ry="${rr}" fill="#d8f0ff" opacity="0.85"/>`;
    return { arka: a, on: o, isik: [[170 / W, 600 / H, '#fff0c8', 0.4]], parca: 'damla', damla: [tsol[0] / W, (tsol[1] + 12) / H], odak: [0.5, 0.75] };
  };

  // 🧂 BİR AVUÇ TUZ — şafakta göl; usta ile genç kıyıda oturuyor.
  S.tuz = () => {
    let a = R.gok([[0, '#4e6fa6'], [0.28, '#8f97c0'], [0.44, '#d9aebd'], [0.52, '#ffd0a6'], [0.56, '#ffe0bc']]);
    a += R.bulut({ y0: 100, y1: 520, golge: '#9a7fa4', isik: '#ffe1cf', seed: 31, fx: 0.0017, fy: 0.0068, yog: 1.55, esik: 0.62, op: 0.85 });
    a += R.gunes(450, 640, 22, '#ffd9a8');
    const d1 = R.sirt({ y: 640, amp: 30, frek: 1.3, seed: 52, tepe: [[110, 90, 120], [330, 40, 80], [760, 110, 130]] });
    a += R.dag(d1, { ust: '#7c7aa6', alt: '#9d8ead', rim: '#ffd9b0', rimOp: 0.45, doku: 0.2, sis: '#f3c7b2', sisOp: 0.75 });
    const d2 = R.sirt({ y: 668, amp: 16, frek: 1.1, seed: 13, tepe: [[40, 40, 90], [880, 60, 100]] });
    a += R.dag(d2, { ust: '#4f5a7c', alt: '#3c4766', rim: '#ffcfa0', rimOp: 0.35, doku: 0.25, sis: '#d8a6a6', sisOp: 0.5 });
    // göl: gök yansıması + dağ yansıması + parıltı yolu
    const gg = R.uid('gl');
    a += `<defs><linearGradient id="${gg}" x1="0" y1="672" x2="0" y2="1200" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#f3c9ae"/><stop offset="0.25" stop-color="#c4a2b8"/><stop offset="1" stop-color="#4e6390"/></linearGradient></defs><rect x="0" y="672" width="${W}" height="${H - 672}" fill="url(#${gg})"/>`;
    const yan = (s) => `<g transform="translate(0 ${672 * 2}) scale(1 -1)" opacity="0.35" filter="url(#b3)"><path d="${s.d.replace(/M-20 1220/, 'M-20 672').replace(/L920 1220 Z/, 'L920 672 Z')}" fill="#3c4766"/></g>`;
    a += yan(d2);
    const r = rng(3); let dl = '';
    for (let i = 0; i < 90; i += 1) { const y = 680 + Math.pow(r(), 1.5) * 500, w = 20 + (y - 672) * 0.35 * r(), x = r() * W; dl += `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(0.8 + (y - 672) / 260)}" fill="#fff" opacity="${(0.08 + r() * 0.14).toFixed(2)}"/>`; }
    for (let i = 0; i < 60; i += 1) { const y = 676 + Math.pow(r(), 1.3) * 420, w = 6 + (y - 672) * 0.12 * r(); dl += `<rect x="${f1(450 - w / 2 + (r() - 0.5) * (12 + (y - 672) * 0.25))}" y="${f1(y)}" width="${f1(w)}" height="${f1(1 + (y - 672) / 300)}" fill="#ffe6c4" opacity="${(0.35 + r() * 0.5).toFixed(2)}"/>`; }
    a += dl + R.sisBandi(690, 60, '#ffe0cc', 0.4, 4);
    // ön: kıyı, taşlar, iki oturan
    let o = '';
    const z = R.sirt({ y: 1000, amp: 26, frek: 0.7, seed: 61, tepe: [[200, 60, 220]] });
    const zg = R.uid('kz');
    o += `<defs><linearGradient id="${zg}" x1="0" y1="900" x2="0" y2="1200" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#5a4a52"/><stop offset="1" stop-color="#1f1a22"/></linearGradient></defs><path d="${z.d}" fill="url(#${zg})" filter="url(#kenar)"/>`;
    o += `<path d="${z.ust}" stroke="#ffcfa6" stroke-width="2.4" fill="none" opacity="0.55" filter="url(#b1)"/>`;
    for (const [tx, ty, tr2] of [[640, 1030, 60], [720, 1050, 38], [80, 1000, 50], [820, 1080, 70]]) o += `<ellipse cx="${tx}" cy="${ty}" rx="${tr2}" ry="${tr2 * 0.55}" fill="#3a3038"/><ellipse cx="${tx - tr2 * 0.2}" cy="${ty - tr2 * 0.3}" rx="${tr2 * 0.6}" ry="${tr2 * 0.22}" fill="#ffcfa6" opacity="0.22" filter="url(#b3)"/>`;
    o += R.cimen(-20, 920, (x) => z.yAt(x) + 6, { n: 140, renk: '#2a2a26', ucr: '#ffcfa6', boy: 18, seed: 22, op: 0.8 });
    o += R.insan({ x: 250, y: z.yAt(250) + 4, h: 190, poz: 'otur', yon: 1, renk: '#1d1820', rim: '#ffcf9c', rimX: 0.8 });
    o += R.insan({ x: 352, y: z.yAt(352) + 6, h: 170, poz: 'otur', yon: 1, renk: '#1d1820', rim: '#ffcf9c', rimX: 0.8, sarik: false });
    // kıyıdaki bardak
    const by = z.yAt(420) + 4;
    o += `<path d="M412 ${by - 16} L428 ${by - 16} L426 ${by} L414 ${by}Z" fill="#cfe2ec" opacity="0.75"/><path d="M413 ${by - 11} L427 ${by - 11}" stroke="#fff" stroke-width="1" opacity="0.8"/>`;
    return { arka: a, on: o, isik: [[450 / W, 640 / H, '#ffd9a8', 0.4]], parca: 'parilti', parilti: [0.5, 0.62], odak: [0.42, 0.8] };
  };
})();
