// 🎼 PERDE MÜZİĞİ — Sesli Siyer'in arka plan sesi
// ─────────────────────────────────────────────────
// · Her sahnenin bir "ruh"u vardır: huzur | gizem | gerilim | nur | col. Sahne değişince müzik 3 sn'de geçiş yapar.
// · Şimdilik müzik tarayıcıda ÜRETİLİR (Web Audio): sentez ney (nefes + vibrato + kayma), alt ses, rüzgâr,
//   gerilimde kudüm benzeri vuruş, nurda çan. Hiçbir kaydın kopyası değildir → telifsiz.
// · KALICI MÜZİK (Samet'in ürettiği parçalar, -22 LUFS'a eşitlendi, başı/sonu yumuşatıldı): ElevenLabs Music'te üretilen parçaları public/sesler/muzik/<ruh>.mp3 olarak koy ve
//   aşağıdaki MUZIK_DOSYA'ya ekle; o ruh için üretilen sesin yerine dosya döngüde çalar.
// · Anlatım sesi (Samet) analizöre bağlanır: konuşurken müzik kendiliğinden kısılır (ducking) ve
//   nefesOku() perdenin ışığını sese göre "nefes aldırır".

export const MUZIK_DOSYA = {
  huzur: '/sesler/muzik/huzur.mp3',
  gizem: '/sesler/muzik/gizem.mp3',
  gerilim: '/sesler/muzik/gerilim.mp3',
  nur: '/sesler/muzik/nur.mp3',
  col: '/sesler/muzik/col.mp3',
};

const LS = 'perde_muzik';
let c = null;
let ana = null;        // müzik ana kazancı (kullanıcı düzeyi × ducking)
let analiz = null;     // anlatım analizörü
let buf = null;
let aktif = null;      // { ruh, cikis, dur }
let duzey = (() => { try { const v = JSON.parse(localStorage.getItem(LS)); return v && typeof v.d === 'number' ? v.d : 0.55; } catch { return 0.55; } })();
let acik = (() => { try { const v = JSON.parse(localStorage.getItem(LS)); return v ? v.a !== false : true; } catch { return true; } })();
let duckZaman = null;
let nefes = 0;
const kaynaklar = new WeakMap();

function ctx() {
  if (!c) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    c = new AC();
    ana = c.createGain();
    ana.gain.value = acik ? duzey * 0.6 : 0;
    ana.connect(c.destination);
  }
  if (c.state === 'suspended') c.resume().catch(() => {});
  return c;
}

const kaydet = () => { try { localStorage.setItem(LS, JSON.stringify({ d: duzey, a: acik })); } catch { /* kota */ } };

function gurultu() {
  if (buf) return buf;
  buf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i += 1) d[i] = Math.random() * 2 - 1;
  return buf;
}

// ───────────────────── katmanlar (her biri { dur() } döndürür)
function neyNotasi(out, f, t0, sure, onceki, liste) {
  [[1, 0.3], [2, 0.1], [3, 0.035]].forEach(([m, a]) => {
    const o = c.createOscillator(); const g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime((onceki || f) * m, t0);
    o.frequency.exponentialRampToValueAtTime(f * m, t0 + 0.09);
    const lfo = c.createOscillator(); const lg = c.createGain();
    lfo.frequency.value = 4.6 + Math.random() * 0.8;
    lg.gain.setValueAtTime(0, t0); lg.gain.linearRampToValueAtTime(f * m * 0.007, t0 + Math.min(0.5, sure * 0.4));
    lfo.connect(lg).connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(a, t0 + 0.16);
    g.gain.setValueAtTime(a, t0 + Math.max(0.16, sure - 0.4)); g.gain.exponentialRampToValueAtTime(0.0001, t0 + sure);
    o.connect(g).connect(out); o.start(t0); o.stop(t0 + sure + 0.1); lfo.start(t0); lfo.stop(t0 + sure + 0.1);
    liste.push(o, lfo);
  });
  const n = c.createBufferSource(); n.buffer = gurultu(); n.loop = true;
  const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f * 2.2; bp.Q.value = 1.6;
  const ng = c.createGain(); ng.gain.setValueAtTime(0.0001, t0); ng.gain.exponentialRampToValueAtTime(0.035, t0 + 0.12); ng.gain.exponentialRampToValueAtTime(0.0001, t0 + sure);
  n.connect(bp).connect(ng).connect(out); n.start(t0); n.stop(t0 + sure + 0.1); liste.push(n);
}

const MAKAM = {
  hicaz: { kok: 293.66, ad: [0, 1, 4, 5, 7, 8, 10, 12, 13, 16] },
  nihavend: { kok: 261.63, ad: [0, 2, 3, 5, 7, 8, 10, 12, 14, 15] },
};
const CUMLE = [
  [[4, 2.2], [5, 0.9], [4, 1.1], [3, 1.0], [2, 2.6]],
  [[2, 1.2], [3, 0.8], [4, 1.8], [3, 0.7], [2, 0.9], [1, 1.1], [0, 3.0]],
  [[0, 1.6], [2, 1.0], [3, 0.8], [4, 2.4], [6, 0.9], [5, 1.0], [4, 2.2]],
  [[7, 1.8], [6, 0.8], [5, 1.0], [4, 1.4], [5, 0.9], [4, 1.1], [2, 2.8]],
  [[3, 1.3], [2, 0.9], [1, 1.6], [2, 0.8], [0, 3.4]],
];

function ney(out, { makam = 'hicaz', oktav = 1, bosluk = 3000, sessiz = 0 }) {
  const M = MAKAM[makam]; const liste = []; const zaman = []; let canli = true;
  const yanki = c.createDelay(1); yanki.delayTime.value = 0.36;
  const fb = c.createGain(); fb.gain.value = 0.3; const islak = c.createGain(); islak.gain.value = 0.4;
  yanki.connect(fb).connect(yanki); yanki.connect(islak).connect(out);
  const ses = c.createGain(); ses.connect(out); ses.connect(yanki);
  const cal = () => {
    if (!canli) return;
    const cu = CUMLE[Math.floor(Math.random() * CUMLE.length)];
    let t = c.currentTime + 0.2; let onceki = null; const tempo = 1 + Math.random() * 0.25;
    cu.forEach(([n, d]) => { const f = M.kok * oktav * 2 ** (M.ad[n] / 12); neyNotasi(ses, f, t, d * tempo, onceki, liste); onceki = f; t += d * tempo + 0.06; });
    zaman.push(setTimeout(cal, (t - c.currentTime) * 1000 + bosluk + Math.random() * 3000));
  };
  zaman.push(setTimeout(cal, 600 + sessiz));
  return { dur() { canli = false; zaman.forEach(clearTimeout); liste.forEach((n) => { try { n.stop(); } catch { /* durdu */ } }); } };
}

function altSes(out, frekanslar, { tip = 'sine', kesim = 600, kazanc = 0.12 } = {}) {
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = kesim; lp.connect(out);
  const g = c.createGain(); g.gain.value = kazanc; g.connect(lp);
  const os = frekanslar.map((f, i) => { const o = c.createOscillator(); o.type = tip; o.frequency.value = f; o.detune.value = i * 4 - 4; o.connect(g); o.start(); return o; });
  const lfo = c.createOscillator(); const lg = c.createGain(); lfo.frequency.value = 0.07; lg.gain.value = kazanc * 0.4; lfo.connect(lg).connect(g.gain); lfo.start();
  return { dur() { [...os, lfo].forEach((o) => { try { o.stop(); } catch { /* durdu */ } }); } };
}

function ruzgar(out, { kazanc = 0.08, kesim = 700 } = {}) {
  const n = c.createBufferSource(); n.buffer = gurultu(); n.loop = true;
  const lp = c.createBiquadFilter(); lp.type = 'bandpass'; lp.frequency.value = kesim; lp.Q.value = 0.7;
  const g = c.createGain(); g.gain.value = kazanc;
  const lfo = c.createOscillator(); const lg = c.createGain(); lfo.frequency.value = 0.09; lg.gain.value = kazanc * 0.8; lfo.connect(lg).connect(g.gain);
  const lfo2 = c.createOscillator(); const lg2 = c.createGain(); lfo2.frequency.value = 0.05; lg2.gain.value = kesim * 0.5; lfo2.connect(lg2).connect(lp.frequency);
  n.connect(lp).connect(g).connect(out); n.start(); lfo.start(); lfo2.start();
  return { dur() { [n, lfo, lfo2].forEach((o) => { try { o.stop(); } catch { /* durdu */ } }); } };
}

/** Kudüm benzeri ağır vuruş: düm . . tek . düm . . . */
function kudum(out, { kazanc = 0.5, aralik = 0.85 } = {}) {
  const zaman = []; let canli = true; const desen = [1, 0, 0, 0.5, 0, 1, 0, 0];
  let i = 0;
  const vur = () => {
    if (!canli) return;
    const v = desen[i % desen.length]; i += 1;
    if (v) {
      const t = c.currentTime + 0.02; const o = c.createOscillator(); const g = c.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(v === 1 ? 92 : 150, t); o.frequency.exponentialRampToValueAtTime(v === 1 ? 46 : 90, t + 0.25);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(kazanc * v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
      o.connect(g).connect(out); o.start(t); o.stop(t + 0.7);
    }
    zaman.push(setTimeout(vur, aralik * 1000));
  };
  vur();
  return { dur() { canli = false; zaman.forEach(clearTimeout); } };
}

function can(out, { kazanc = 0.06 } = {}) {
  const zaman = []; let canli = true; const notalar = [587.33, 739.99, 880, 1174.66];
  const cal = () => {
    if (!canli) return;
    const t = c.currentTime; const o = c.createOscillator(); const g = c.createGain();
    o.type = 'sine'; o.frequency.value = notalar[Math.floor(Math.random() * notalar.length)];
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(kazanc, t + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, t + 3.5);
    o.connect(g).connect(out); o.start(t); o.stop(t + 3.6);
    zaman.push(setTimeout(cal, 6000 + Math.random() * 7000));
  };
  zaman.push(setTimeout(cal, 2500));
  return { dur() { canli = false; zaman.forEach(clearTimeout); } };
}

function dosya(out, url) {
  const el = new Audio(url); el.loop = true; el.crossOrigin = 'anonymous'; el.playsInline = true;
  const src = c.createMediaElementSource(el); src.connect(out);
  el.play().catch(() => {});
  return {
    dur() {
      try { el.pause(); } catch { /* yok */ }
      try { src.disconnect(); } catch { /* yok */ }
      try { el.removeAttribute('src'); el.load(); } catch { /* yok */ }
    },
  };
}

const RUHLAR = {
  huzur: (o) => [ney(o, { makam: 'hicaz' }), altSes(o, [73.42, 110], { kazanc: 0.07 })],
  gizem: (o) => [ney(o, { makam: 'nihavend', oktav: 0.5, bosluk: 4500 }), altSes(o, [65.41, 92.5], { tip: 'triangle', kesim: 380, kazanc: 0.1 }), ruzgar(o, { kazanc: 0.05 })],
  gerilim: (o) => [altSes(o, [55, 58.27, 82.41], { tip: 'sawtooth', kesim: 260, kazanc: 0.06 }), kudum(o, { kazanc: 0.45 }), ruzgar(o, { kazanc: 0.06, kesim: 500 })],
  nur: (o) => [altSes(o, [146.83, 220, 369.99], { tip: 'triangle', kesim: 1300, kazanc: 0.05 }), can(o), ney(o, { makam: 'hicaz', oktav: 1, bosluk: 5000, sessiz: 2500 })],
  col: (o) => [ruzgar(o, { kazanc: 0.11, kesim: 900 }), ney(o, { makam: 'nihavend', bosluk: 6000, sessiz: 1500 }), altSes(o, [73.42], { kazanc: 0.06 })],
};

/** Ruhu başlat ya da değiştir (3 sn geçişle) */
export function ruh(r) {
  if (!ctx()) return;
  if (aktif && aktif.ruh === r) return;
  const eski = aktif;
  const simdi = c.currentTime;
  const cikis = c.createGain();
  cikis.gain.setValueAtTime(0.0001, simdi);
  cikis.connect(ana);
  cikis.gain.exponentialRampToValueAtTime(1, simdi + 3);
  const katman = MUZIK_DOSYA[r] ? [dosya(cikis, MUZIK_DOSYA[r])] : (RUHLAR[r] || RUHLAR.huzur)(cikis);
  aktif = { ruh: r, cikis, katman };
  if (eski) {
    const cur = Math.max(0.0001, eski.cikis.gain.value || 0.0001);
    eski.cikis.gain.cancelScheduledValues(simdi);
    eski.cikis.gain.setValueAtTime(cur, simdi);
    eski.cikis.gain.exponentialRampToValueAtTime(0.0001, simdi + 3);
    setTimeout(() => { eski.katman.forEach((k) => k.dur()); try { eski.cikis.disconnect(); } catch { /* yok */ } }, 3300);
  }
}

export function durdur() {
  if (!aktif) return;
  const eski = aktif; aktif = null;
  if (c) {
    const simdi = c.currentTime;
    const cur = Math.max(0.0001, eski.cikis.gain.value || 0.0001);
    eski.cikis.gain.cancelScheduledValues(simdi);
    eski.cikis.gain.setValueAtTime(cur, simdi);
    eski.cikis.gain.exponentialRampToValueAtTime(0.0001, simdi + 1.2);
  }
  setTimeout(() => { eski.katman.forEach((k) => k.dur()); try { eski.cikis.disconnect(); } catch { /* yok */ } }, 1400);
}

/**
 * Anlatım ses öğesini analizöre bağlar (bir öğe yalnız bir kez bağlanabilir).
 * Sonrasında müzik konuşmada kısılır; nefesOku() 0…1 döndürür.
 */
export function sesBagla(el) {
  if (!el || !ctx()) return;
  if (!kaynaklar.has(el)) {
    try {
      const src = c.createMediaElementSource(el);
      analiz = c.createAnalyser(); analiz.fftSize = 1024; analiz.smoothingTimeConstant = 0.6;
      src.connect(analiz); analiz.connect(c.destination);
      kaynaklar.set(el, analiz);
    } catch { return; }
  } else {
    analiz = kaynaklar.get(el);
  }
  if (!duckZaman) {
    const veri = new Uint8Array(512);
    duckZaman = setInterval(() => {
      if (!analiz || !ana) return;
      analiz.getByteTimeDomainData(veri);
      let t = 0; for (let i = 0; i < veri.length; i += 1) { const v = (veri[i] - 128) / 128; t += v * v; }
      const rms = Math.sqrt(t / veri.length);
      nefes = nefes * 0.7 + Math.min(1, rms * 5) * 0.3;
      const hedef = acik ? duzey * 0.6 * (1 - Math.min(0.62, nefes * 1.1)) : 0;
      ana.gain.setTargetAtTime(hedef, c.currentTime, 0.18);
    }, 70);
  }
}

export const nefesOku = () => nefes;

export function ayarla({ d, a } = {}) {
  if (typeof d === 'number') duzey = Math.max(0, Math.min(1, d));
  if (typeof a === 'boolean') acik = a;
  kaydet();
  if (ana && c) ana.gain.setTargetAtTime(acik ? duzey * 0.6 : 0, c.currentTime, 0.2);
}

export const durum = () => ({ duzey, acik });
export const baglamAc = () => { ctx(); };
