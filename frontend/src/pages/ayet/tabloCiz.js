// 🖼️ AYET TABLOSU — tuvale çizim. Dört özgün stil: Çini, Gece, Bahar, Kemer
// + erişim puanıyla açılan üç paket çerçevesi: Tezhip, Şemse, Mihrap (services/paketler.js).
// Meal metni DEĞİŞTİRİLMEZ, kısaltılmaz: uzun metinde yalnız yazı küçülür. Altta sure·âyet ve meal kaynağı yazılır.
// Hiçbir çizim başka bir hesaptan/uygulamadan alınmadı; hepsi buradaki geometriyle üretilir.

export const STILLER = [
  { id: 'cini', ad: 'Çini' },
  { id: 'gece', ad: 'Gece' },
  { id: 'bahar', ad: 'Bahar' },
  { id: 'kemer', ad: 'Kemer' },
  { id: 'tezhip', ad: 'Tezhip', paket: true },
  { id: 'semse', ad: 'Şemse', paket: true },
  { id: 'mihrap', ad: 'Mihrap', paket: true },
];
export const BOYUTLAR = [
  { id: 'gonderi', ad: 'Gönderi 4:5', w: 1080, h: 1350 },
  { id: 'hikaye', ad: 'Hikâye 9:16', w: 1080, h: 1920 },
  { id: 'kare', ad: 'Kare', w: 1080, h: 1080 },
];

const BASLIK_FONT = '"Fraunces", "Playfair Display", Georgia, serif';
const GOVDE_FONT = '"Literata", Georgia, serif';

/** Basit tohumlu rastgele (her çizimde aynı yıldız ve leke düzeni). */
function tohum(s) { let x = s; return () => { x = (x * 16807) % 2147483647; return (x - 1) / 2147483646; }; }

function sekizYildiz(ctx, x, y, r, dolgu, cizgi, kalinlik = 2) {
  for (const aci of [0, Math.PI / 4]) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(aci);
    ctx.beginPath(); ctx.rect(-r, -r, 2 * r, 2 * r);
    if (dolgu) { ctx.fillStyle = dolgu; ctx.fill(); }
    if (cizgi) { ctx.strokeStyle = cizgi; ctx.lineWidth = kalinlik; ctx.stroke(); }
    ctx.restore();
  }
}

function kemerYolu(ctx, x, y, w, h) {
  // Sivri kemer: alt köşelerden yukarı, tepede sivri birleşir.
  const omuz = y + w * 0.55;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, omuz);
  ctx.quadraticCurveTo(x, y + w * 0.12, x + w / 2, y);
  ctx.quadraticCurveTo(x + w, y + w * 0.12, x + w, omuz);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
}

/** Metni verilen genişliğe sar. */
function sar(ctx, metin, genislik) {
  const kelimeler = metin.split(/\s+/); const satirlar = []; let s = '';
  for (const k of kelimeler) {
    const deneme = s ? `${s} ${k}` : k;
    if (ctx.measureText(deneme).width > genislik && s) { satirlar.push(s); s = k; } else s = deneme;
  }
  if (s) satirlar.push(s);
  return satirlar;
}

/** Kutunun içine sığan en büyük punto ile paragrafları yerleştirir. */
function metinYerlestir(ctx, paragraflar, kutu, { font, renk, maks = 72, min = 28, hiza = 'center' }) {
  let boyut = maks; let duzen = null;
  for (; boyut >= min; boyut -= 2) {
    ctx.font = `500 ${boyut}px ${font}`;
    const satirAraligi = boyut * 1.38; const paragrafAraligi = boyut * 0.6;
    const bloklar = paragraflar.map((p) => sar(ctx, p, kutu.w));
    const yukseklik = bloklar.reduce((t, b) => t + b.length * satirAraligi, 0) + (bloklar.length - 1) * paragrafAraligi;
    duzen = { bloklar, satirAraligi, paragrafAraligi, yukseklik };
    if (yukseklik <= kutu.h) break;
  }
  ctx.font = `500 ${Math.max(boyut, min)}px ${font}`;
  ctx.fillStyle = renk; ctx.textAlign = hiza; ctx.textBaseline = 'alphabetic';
  let y = kutu.y + (kutu.h - duzen.yukseklik) / 2 + duzen.satirAraligi * 0.78;
  const x = hiza === 'center' ? kutu.x + kutu.w / 2 : kutu.x;
  duzen.bloklar.forEach((b, i) => {
    b.forEach((satir) => { ctx.fillText(satir, x, y); y += duzen.satirAraligi; });
    if (i < duzen.bloklar.length - 1) y += duzen.paragrafAraligi;
  });
  return { boyut, sigdi: duzen.yukseklik <= kutu.h };
}

function altBilgi(ctx, { w, h, ref, etiket, renk, ikincil, y, isimY, isimRenk }) {
  ctx.textAlign = 'center';
  ctx.fillStyle = renk; ctx.font = `700 38px ${BASLIK_FONT}`;
  ctx.fillText(ref, w / 2, y);
  ctx.fillStyle = ikincil; ctx.font = `400 22px ${GOVDE_FONT}`;
  ctx.fillText(etiket, w / 2, y + 40);
  ctx.font = `700 22px ${BASLIK_FONT}`; ctx.globalAlpha = 0.75; if (isimRenk) ctx.fillStyle = isimRenk;
  ctx.fillText('İslamiApp', w / 2, isimY || h - 46);
  ctx.globalAlpha = 1;
}

// ---------- Stiller ----------
function cini(ctx, w, h) {
  ctx.fillStyle = '#F6F0E2'; ctx.fillRect(0, 0, w, h);
  const bant = 84; const kare = 84;
  const KOBALT = '#1F4E9C'; const FIRUZE = '#2E9AA3';
  const cerceve = (x, y) => {
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x, y, kare, kare);
    sekizYildiz(ctx, x + kare / 2, y + kare / 2, kare * 0.27, KOBALT, null);
    ctx.beginPath(); ctx.arc(x + kare / 2, y + kare / 2, kare * 0.12, 0, Math.PI * 2); ctx.fillStyle = '#FFFFFF'; ctx.fill();
    ctx.beginPath(); ctx.arc(x + kare / 2, y + kare / 2, kare * 0.06, 0, Math.PI * 2); ctx.fillStyle = FIRUZE; ctx.fill();
    for (const [cx, cy] of [[x, y], [x + kare, y], [x, y + kare], [x + kare, y + kare]]) {
      ctx.beginPath(); ctx.arc(cx, cy, kare * 0.14, 0, Math.PI * 2); ctx.fillStyle = FIRUZE; ctx.fill();
    }
  };
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, bant); ctx.rect(0, h - bant, w, bant); ctx.rect(0, 0, bant, h); ctx.rect(w - bant, 0, bant, h); ctx.clip();
  for (let x = 0; x < w; x += kare) for (let y = 0; y < h; y += kare) cerceve(x, y);
  ctx.restore();
  ctx.strokeStyle = '#B8913F'; ctx.lineWidth = 4; ctx.strokeRect(bant + 14, bant + 14, w - 2 * bant - 28, h - 2 * bant - 28);
  ctx.lineWidth = 1.5; ctx.strokeRect(bant + 24, bant + 24, w - 2 * bant - 48, h - 2 * bant - 48);
  sekizYildiz(ctx, w / 2, bant + 110, 22, null, '#B8913F', 3);
  return { metin: '#1B2A4A', ref: KOBALT, ikincil: '#5B6478', kutu: { x: bant + 90, y: bant + 170, w: w - 2 * bant - 180, h: h - 2 * bant - 400 }, altY: h - bant - 170, isimY: h - bant - 52 };
}

function gece(ctx, w, h) {
  const g = ctx.createRadialGradient(w / 2, h * 0.2, 50, w / 2, h * 0.45, h);
  g.addColorStop(0, '#14523F'); g.addColorStop(0.5, '#08241B'); g.addColorStop(1, '#030E0A');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  const r = tohum(7);
  for (let i = 0; i < 160; i++) {
    const x = r() * w; const y = r() * h * 0.75; const s = r() * 2.4 + 0.4;
    ctx.globalAlpha = 0.25 + r() * 0.6; ctx.fillStyle = '#FFF4CF'; ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // hilal
  // hilal: ayrı küçük tuvalde kesilip yapıştırılır (ana tuvalin zemini delinmesin)
  const ay = document.createElement('canvas'); ay.width = 100; ay.height = 100;
  const a = ay.getContext('2d');
  a.beginPath(); a.arc(50, 50, 46, 0, Math.PI * 2); a.fillStyle = '#E9C77E'; a.fill();
  a.globalCompositeOperation = 'destination-out'; a.beginPath(); a.arc(68, 40, 42, 0, Math.PI * 2); a.fill();
  ctx.drawImage(ay, w / 2 - 50, 140);
  sekizYildiz(ctx, w / 2 + 52, 170, 9, '#E9C77E', null);
  ctx.strokeStyle = 'rgba(216,183,106,0.75)'; ctx.lineWidth = 2.5; ctx.strokeRect(46, 46, w - 92, h - 92);
  ctx.lineWidth = 1; ctx.strokeRect(58, 58, w - 116, h - 116);
  // ufukta kubbe silueti
  ctx.fillStyle = '#020A07';
  ctx.beginPath(); ctx.moveTo(58, h - 58); ctx.lineTo(58, h - 150);
  ctx.lineTo(w / 2 - 210, h - 150); ctx.quadraticCurveTo(w / 2, h - 360, w / 2 + 210, h - 150);
  ctx.lineTo(w - 58, h - 150); ctx.lineTo(w - 58, h - 58); ctx.closePath(); ctx.fill();
  for (const mx of [w / 2 - 300, w / 2 + 300]) { ctx.fillRect(mx - 9, h - 330, 18, 180); ctx.beginPath(); ctx.moveTo(mx - 11, h - 330); ctx.lineTo(mx, h - 380); ctx.lineTo(mx + 11, h - 330); ctx.fill(); }
  return { metin: '#F4EFE3', ref: '#E9C77E', ikincil: 'rgba(244,239,227,0.7)', kutu: { x: 130, y: 300, w: w - 260, h: h - 830 }, altY: h - 470, isim: '#F4EFE3' };
}

function bahar(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#FBEFE9'); g.addColorStop(1, '#EEF3E6');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  const r = tohum(21);
  for (let i = 0; i < 14; i++) {
    const x = r() * w; const y = r() * h; const rad = 120 + r() * 220;
    const rg = ctx.createRadialGradient(x, y, 0, x, y, rad);
    const renk = i % 2 ? '232,160,170' : '160,196,150';
    rg.addColorStop(0, `rgba(${renk},0.22)`); rg.addColorStop(1, `rgba(${renk},0)`);
    ctx.fillStyle = rg; ctx.fillRect(0, 0, w, h);
  }
  const dal = (x, y, yon, olcek) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(yon * olcek, olcek);
    ctx.strokeStyle = '#7A6A4F'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(80, -60, 160, -70, 260, -150); ctx.stroke();
    ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(120, -60); ctx.quadraticCurveTo(150, -120, 140, -170); ctx.stroke();
    const cicek = (cx, cy, s, renk) => {
      for (let k = 0; k < 5; k++) {
        ctx.save(); ctx.translate(cx, cy); ctx.rotate((k * 2 * Math.PI) / 5);
        ctx.beginPath(); ctx.ellipse(0, -s * 0.9, s * 0.55, s * 0.9, 0, 0, Math.PI * 2); ctx.fillStyle = renk; ctx.fill(); ctx.restore();
      }
      ctx.beginPath(); ctx.arc(cx, cy, s * 0.35, 0, Math.PI * 2); ctx.fillStyle = '#E3B04B'; ctx.fill();
    };
    [[60, -40, 18, '#F2A7B5'], [140, -170, 22, '#EE8FA2'], [200, -110, 16, '#F7C6CF'], [260, -150, 20, '#F2A7B5'], [100, -90, 12, '#FFFFFF']].forEach((c) => cicek(...c));
    ctx.fillStyle = '#8DB580';
    [[30, -12], [170, -78], [230, -125], [128, -128]].forEach(([lx, ly]) => { ctx.beginPath(); ctx.ellipse(lx, ly, 18, 7, -0.6, 0, Math.PI * 2); ctx.fill(); });
    ctx.restore();
  };
  dal(40, 300, 1, 1.15); dal(w - 40, h - 200, -1, 1.25);
  ctx.strokeStyle = 'rgba(122,106,79,0.45)'; ctx.lineWidth = 2; ctx.strokeRect(50, 50, w - 100, h - 100);
  return { metin: '#3A2E2A', ref: '#B45A6B', ikincil: '#7A6A60', kutu: { x: 130, y: 360, w: w - 260, h: h - 900 }, altY: h - 470 };
}

function kemer(ctx, w, h) {
  ctx.fillStyle = '#EFE6D2'; ctx.fillRect(0, 0, w, h);
  const kx = 90; const kw = w - 180; const ky = 110; const kh = h - 220;
  kemerYolu(ctx, kx, ky, kw, kh); ctx.fillStyle = '#0F5C46'; ctx.fill();
  kemerYolu(ctx, kx + 34, ky + 44, kw - 68, kh - 68); ctx.fillStyle = '#FBF8F0'; ctx.fill();
  ctx.strokeStyle = '#B8913F'; ctx.lineWidth = 3; ctx.stroke();
  // kemer bandında yıldız dizisi
  for (let y = ky + kw * 0.55 + 30; y < ky + kh - 30; y += 56) {
    sekizYildiz(ctx, kx + 17, y, 7, '#D8B76A', null); sekizYildiz(ctx, kx + kw - 17, y, 7, '#D8B76A', null);
  }
  // asılı kandil
  const lx = w / 2; const ly = ky + kw * 0.2 + 70;
  ctx.strokeStyle = '#B8913F'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(lx, ky + 60); ctx.lineTo(lx, ly - 26); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(lx - 22, ly - 26); ctx.lineTo(lx + 22, ly - 26); ctx.lineTo(lx + 14, ly + 18); ctx.lineTo(lx - 14, ly + 18); ctx.closePath();
  ctx.fillStyle = '#E9C77E'; ctx.fill(); ctx.stroke();
  const parilti = ctx.createRadialGradient(lx, ly, 0, lx, ly, 120); parilti.addColorStop(0, 'rgba(255,226,150,0.45)'); parilti.addColorStop(1, 'rgba(255,226,150,0)');
  ctx.fillStyle = parilti; ctx.beginPath(); ctx.arc(lx, ly, 120, 0, Math.PI * 2); ctx.fill();
  return { metin: '#163A2E', ref: '#0F5C46', ikincil: '#6A6A5E', kutu: { x: kx + 90, y: ly + 110, w: kw - 180, h: kh - (ly - ky) - 400 }, altY: ky + kh - 190 };
}

// ---------- Paket çerçeveleri ----------
/** Sekiz yapraklı gül (tezhip köşe süsü). */
function gul(ctx, x, y, r, dis, ic) {
  for (let k = 0; k < 8; k++) {
    ctx.save(); ctx.translate(x, y); ctx.rotate((k * Math.PI) / 4);
    ctx.beginPath(); ctx.ellipse(0, -r * 0.55, r * 0.26, r * 0.5, 0, 0, Math.PI * 2); ctx.fillStyle = dis; ctx.fill(); ctx.restore();
  }
  ctx.beginPath(); ctx.arc(x, y, r * 0.3, 0, Math.PI * 2); ctx.fillStyle = ic; ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, r * 0.12, 0, Math.PI * 2); ctx.fillStyle = dis; ctx.fill();
}
/** Rûmî kıvrım: çift kıvrımlı yaprak. */
function rumi(ctx, x, y, s, aci, renk) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(10, -14, 26, -14, 30, 0); ctx.bezierCurveTo(24, -6, 16, -4, 14, 4); ctx.bezierCurveTo(10, -2, 4, -2, 0, 0); ctx.closePath();
  ctx.fillStyle = renk; ctx.fill(); ctx.restore();
}

function tezhip(ctx, w, h) {
  const LAC = '#16295E'; const ALT = '#D4AF5C'; const ALT2 = '#F3DC9A';
  const g = ctx.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#1C3272'); g.addColorStop(1, '#0F1D45');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  // dış cetveller
  ctx.strokeStyle = ALT; ctx.lineWidth = 6; ctx.strokeRect(30, 30, w - 60, h - 60);
  ctx.lineWidth = 1.5; ctx.strokeRect(44, 44, w - 88, h - 88);
  // kenar bordürü: noktalı altın gül dizisi
  for (let x = 90; x < w - 60; x += 64) { gul(ctx, x, 70, 13, ALT, LAC); gul(ctx, x, h - 70, 13, ALT, LAC); }
  for (let y = 134; y < h - 100; y += 64) { gul(ctx, 70, y, 13, ALT, LAC); gul(ctx, w - 70, y, 13, ALT, LAC); }
  // kâğıt pano
  const px = 110; const py = 110; const pw = w - 220; const ph = h - 220;
  ctx.fillStyle = '#F8F1DE'; ctx.fillRect(px, py, pw, ph);
  ctx.strokeStyle = ALT; ctx.lineWidth = 4; ctx.strokeRect(px, py, pw, ph);
  ctx.lineWidth = 1; ctx.strokeRect(px + 12, py + 12, pw - 24, ph - 24);
  // köşe gülleri ve rûmîler
  for (const [cx, cy, a] of [[px, py, 0], [px + pw, py, Math.PI / 2], [px + pw, py + ph, Math.PI], [px, py + ph, -Math.PI / 2]]) {
    gul(ctx, cx, cy, 34, ALT, LAC); gul(ctx, cx, cy, 16, ALT2, ALT);
    rumi(ctx, cx, cy, 1.6, a + 0.15, ALT); rumi(ctx, cx, cy, 1.6, a + Math.PI / 2 - 0.15 - Math.PI / 2 + Math.PI / 2, ALT);
  }
  // başlık tepeliği
  ctx.save(); ctx.translate(w / 2, py + 64);
  ctx.beginPath(); ctx.moveTo(-130, 20); ctx.bezierCurveTo(-90, -40, -40, -40, 0, -48); ctx.bezierCurveTo(40, -40, 90, -40, 130, 20); ctx.closePath();
  ctx.fillStyle = LAC; ctx.fill(); ctx.strokeStyle = ALT; ctx.lineWidth = 3; ctx.stroke();
  gul(ctx, 0, -6, 20, ALT, LAC); rumi(ctx, -30, 6, 1.4, Math.PI, ALT2); rumi(ctx, 30, 6, 1.4, 0, ALT2);
  ctx.restore();
  return { metin: '#1E2747', ref: LAC, ikincil: '#6D6550', kutu: { x: px + 70, y: py + 140, w: pw - 140, h: ph - 400 }, altY: py + ph - 170, isimY: py + ph - 40 };
}

function semse(ctx, w, h) {
  const DERI = '#4A1F18'; const ALT = '#D8B262'; const ALT2 = '#F2D898';
  const g = ctx.createRadialGradient(w / 2, h / 2, 100, w / 2, h / 2, h * 0.8); g.addColorStop(0, '#6A2C22'); g.addColorStop(1, '#2E110C');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = ALT; ctx.lineWidth = 3; ctx.strokeRect(36, 36, w - 72, h - 72);
  ctx.setLineDash([2, 10]); ctx.lineWidth = 2; ctx.strokeRect(52, 52, w - 104, h - 104); ctx.setLineDash([]);
  // köşebentler (çeyrek şemse)
  for (const [cx, cy, a] of [[52, 52, 0], [w - 52, 52, Math.PI / 2], [w - 52, h - 52, Math.PI], [52, h - 52, -Math.PI / 2]]) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(150, 0); ctx.bezierCurveTo(130, 60, 60, 130, 0, 150); ctx.closePath();
    ctx.fillStyle = 'rgba(216,178,98,0.22)'; ctx.fill(); ctx.strokeStyle = ALT; ctx.lineWidth = 2; ctx.stroke();
    rumi(ctx, 30, 30, 2.2, Math.PI / 4, ALT); ctx.restore();
  }
  // kâğıt pano
  const px = 120; const py = 230; const pw = w - 240; const ph = h - 400;
  ctx.fillStyle = '#F6EEDB'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(px, py, pw, ph, 24) : ctx.rect(px, py, pw, ph); ctx.fill();
  ctx.strokeStyle = ALT; ctx.lineWidth = 3; ctx.stroke();
  // üstte şemse madalyon
  ctx.save(); ctx.translate(w / 2, py);
  ctx.beginPath(); ctx.ellipse(0, 0, 150, 92, 0, 0, Math.PI * 2); ctx.fillStyle = DERI; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = ALT; ctx.stroke();
  for (let k = 0; k < 16; k++) { const a = (k * Math.PI) / 8; ctx.beginPath(); ctx.arc(Math.cos(a) * 150, Math.sin(a) * 92, 7, 0, Math.PI * 2); ctx.fillStyle = ALT; ctx.fill(); }
  ctx.beginPath(); ctx.ellipse(0, 0, 112, 64, 0, 0, Math.PI * 2); ctx.strokeStyle = ALT2; ctx.lineWidth = 1.5; ctx.stroke();
  rumi(ctx, -14, 0, 2.4, Math.PI, ALT); rumi(ctx, 14, 0, 2.4, 0, ALT); gul(ctx, 0, 0, 22, ALT2, DERI);
  ctx.restore();
  // alt süs
  sekizYildiz(ctx, w / 2, py + ph, 26, DERI, ALT, 3);
  return { metin: '#3A1E16', ref: '#7A3022', ikincil: '#7A6552', kutu: { x: px + 60, y: py + 130, w: pw - 120, h: ph - 360 }, altY: py + ph - 150, isimY: h - 92, isimRenk: ALT2 };
}

function mihrap(ctx, w, h) {
  const TAS = '#EADFC8'; const YESIL = '#14574A'; const ALT = '#C9A24E';
  ctx.fillStyle = TAS; ctx.fillRect(0, 0, w, h);
  // taş doku: yatay sıralar
  ctx.strokeStyle = 'rgba(120,96,60,0.12)'; ctx.lineWidth = 2;
  for (let y = 60; y < h; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  // kat kat kemerler
  const katlar = [[60, 70, '#0F4539'], [96, 112, ALT], [112, 130, YESIL], [150, 176, '#FBF6EA']];
  katlar.forEach(([pay, ust, renk]) => { kemerYolu(ctx, pay, ust, w - 2 * pay, h - ust - 60); ctx.fillStyle = renk; ctx.fill(); });
  // mukarnas: kemer tepesinin altında küçük kemer dizileri
  const iy = 176; const iw = w - 300;
  for (let sira = 0; sira < 3; sira++) {
    const n = 5 + sira * 2; const bw = iw / n; const y = iy + Math.min(iw * 0.42, h * 0.16) + sira * 46;
    for (let k = 0; k < n; k++) {
      const x = 150 + k * bw;
      ctx.beginPath(); ctx.moveTo(x, y + 40); ctx.lineTo(x, y + 18); ctx.quadraticCurveTo(x, y, x + bw / 2, y - 6); ctx.quadraticCurveTo(x + bw, y, x + bw, y + 18); ctx.lineTo(x + bw, y + 40);
      ctx.fillStyle = sira % 2 ? 'rgba(20,87,74,0.12)' : 'rgba(201,162,78,0.18)'; ctx.fill();
      ctx.strokeStyle = 'rgba(20,87,74,0.45)'; ctx.lineWidth = 1.5; ctx.stroke();
    }
  }
  // sütunçeler
  for (const x of [128, w - 128]) { ctx.fillStyle = ALT; ctx.fillRect(x - 8, h * 0.45, 16, h * 0.5 - 70); }
  // asılı kandil
  const taban = iy + Math.min(iw * 0.42, h * 0.16); const ly = taban + 180; const lx = w / 2;
  ctx.strokeStyle = ALT; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(lx, taban + 140); ctx.lineTo(lx, ly - 20); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(lx - 18, ly - 20); ctx.lineTo(lx + 18, ly - 20); ctx.lineTo(lx + 11, ly + 16); ctx.lineTo(lx - 11, ly + 16); ctx.closePath(); ctx.fillStyle = ALT; ctx.fill();
  const p = ctx.createRadialGradient(lx, ly, 0, lx, ly, 90); p.addColorStop(0, 'rgba(255,224,150,0.5)'); p.addColorStop(1, 'rgba(255,224,150,0)'); ctx.fillStyle = p; ctx.beginPath(); ctx.arc(lx, ly, 90, 0, Math.PI * 2); ctx.fill();
  const ky = ly + 70;
  return { metin: '#163A30', ref: YESIL, ikincil: '#6A6250', kutu: { x: 210, y: ky, w: w - 420, h: h - ky - 270 }, altY: h - 196, isimY: h - 96 };
}

const CIZICI = { cini, gece, bahar, kemer, tezhip, semse, mihrap };

/** Tabloyu çizer. `paragraflar`: meal metinleri (değiştirilmeden), `ref`: "Ra'd Sûresi · 28", `etiket`: meal kaynağı. */
export function tabloCiz(canvas, { stil, boyut, paragraflar, ref, etiket }) {
  const { w, h } = boyut;
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, w, h);
  const d = CIZICI[stil](ctx, w, h);
  const sonuc = metinYerlestir(ctx, paragraflar, d.kutu, { font: GOVDE_FONT, renk: d.metin, maks: h > 1500 ? 78 : 70, min: 26 });
  ctx.strokeStyle = d.ref; ctx.globalAlpha = 0.55; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(w / 2 - 70, d.altY - 62); ctx.lineTo(w / 2 + 70, d.altY - 62); ctx.stroke(); ctx.globalAlpha = 1;
  sekizYildiz(ctx, w / 2, d.altY - 62, 7, d.ref, null);
  altBilgi(ctx, { w, h, ref, etiket, renk: d.ref, ikincil: d.ikincil, y: d.altY, isimY: d.isimY, isimRenk: d.isimRenk });
  return sonuc;
}
