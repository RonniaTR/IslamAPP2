#!/usr/bin/env node
// Kur'an alıntı verisini üretir: src/data/kuran/ayetler.generated.js
//
// Uygulamada hiçbir âyet ELLE YAZILMAZ. Kod, âyeti yalnız adresiyle çağırır:
//   ayet('2:255')        → Arapça (Tanzil, Osmanî hat)
//   meal('2:255')        → Türkçe meal (Rowad, QuranEnc) — değiştirilmeden
//   meal('2:255', 'en')  → İngilizce meal (Rowwad, QuranEnc)
//   adres('2:255')       → yalnız adres (listede tutulup sonra çağrılacak âyetler için)
// Bu betik src içindeki bütün çağrıları tarar, geçen âyetleri resmî kaynak dosyalarından okur
// ve yalnız onları tek bir dosyaya yazar. Kaynak dosyaları değişmez; bu dosya da elle düzeltilmez.
//
// Adres biçimleri:
//   '2:255'          tek âyet          '20:25-28'        âyet aralığı
//   '2:286#1-6'      âyetin 1-6. kelimeleri (yalnız Arapça için; meal her zaman âyetin tamamıdır)
//   '20:25#2-26#3'   25. âyetin 2. kelimesinden 26. âyetin 3. kelimesine
// Kelime sayımı duraklama işaretlerini (ۚ ۖ …) saymaz.
//
// Kullanım (frontend klasöründen):
//   node scripts/kuran-uret.js            → ../backend/data/… dosyalarını okur
//   node scripts/kuran-uret.js --kontrol  → dosyayı yazmaz; güncel değilse hata kodu döner (yayın öncesi kontrol)
//   KURAN_VERI=<klasör> node scripts/kuran-uret.js   → kaynak klasörünü değiştirir
const fs = require('fs');
const path = require('path');

const KOK = path.resolve(__dirname, '..');
const SRC = path.join(KOK, 'src');
const VERI = process.env.KURAN_VERI || path.resolve(KOK, '..', 'backend', 'data');
const CIKTI = path.join(SRC, 'data', 'kuran', 'ayetler.generated.js');
const KONTROL = process.argv.includes('--kontrol');

const oku = (p) => JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
const ARAPCA = oku(path.join(VERI, 'quran_arabic.json')).data;
const MEAL = {
  tr: oku(path.join(VERI, 'translations', 'turkish_rwwad.json')).data,
  en: oku(path.join(VERI, 'translations', 'english_rwwad.json')).data,
};

// Sure adları (Türkçe) uygulamanın sure tablosundan
const SURE_TR = {};
for (const m of fs.readFileSync(path.join(SRC, 'data', 'surahData.js'), 'utf8').matchAll(/\{ n: (\d+), name: (['"])(.+?)\2, ayahs: (\d+)/g)) {
  SURE_TR[m[1]] = { ad: m[3].replace(/\\'/g, "'"), ayet: Number(m[4]) };
}

// Harf karşılaştırması için sadeleştirme (yalnız besmele ayıklamada kullanılır)
const yalin = (t) => t.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF\u0640\uFEFF]/g, '')
  .replace(/[\u0671\u0623\u0625\u0622]/g, '\u0627').replace(/[^\u0621-\u064A]/g, '');
const BESMELE = yalin('بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ');

// İngilizce sure adları (yaygın okunuş; Quran.com ile aynı yazım)
const SURE_EN_AD = ["Al-Fatihah", "Al-Baqarah", "Ali 'Imran", "An-Nisa", "Al-Ma'idah", "Al-An'am", "Al-A'raf", "Al-Anfal", "At-Tawbah", "Yunus", "Hud", "Yusuf", "Ar-Ra'd", "Ibrahim", "Al-Hijr", "An-Nahl", "Al-Isra", "Al-Kahf", "Maryam", "Taha", "Al-Anbya", "Al-Hajj", "Al-Mu'minun", "An-Nur", "Al-Furqan", "Ash-Shu'ara", "An-Naml", "Al-Qasas", "Al-'Ankabut", "Ar-Rum", "Luqman", "As-Sajdah", "Al-Ahzab", "Saba", "Fatir", "Ya-Sin", "As-Saffat", "Sad", "Az-Zumar", "Ghafir", "Fussilat", "Ash-Shuraa", "Az-Zukhruf", "Ad-Dukhan", "Al-Jathiyah", "Al-Ahqaf", "Muhammad", "Al-Fath", "Al-Hujurat", "Qaf", "Adh-Dhariyat", "At-Tur", "An-Najm", "Al-Qamar", "Ar-Rahman", "Al-Waqi'ah", "Al-Hadid", "Al-Mujadila", "Al-Hashr", "Al-Mumtahanah", "As-Saff", "Al-Jumu'ah", "Al-Munafiqun", "At-Taghabun", "At-Talaq", "At-Tahrim", "Al-Mulk", "Al-Qalam", "Al-Haqqah", "Al-Ma'arij", "Nuh", "Al-Jinn", "Al-Muzzammil", "Al-Muddaththir", "Al-Qiyamah", "Al-Insan", "Al-Mursalat", "An-Naba", "An-Nazi'at", "'Abasa", "At-Takwir", "Al-Infitar", "Al-Mutaffifin", "Al-Inshiqaq", "Al-Buruj", "At-Tariq", "Al-A'la", "Al-Ghashiyah", "Al-Fajr", "Al-Balad", "Ash-Shams", "Al-Layl", "Ad-Duhaa", "Ash-Sharh", "At-Tin", "Al-'Alaq", "Al-Qadr", "Al-Bayyinah", "Az-Zalzalah", "Al-'Adiyat", "Al-Qari'ah", "At-Takathur", "Al-'Asr", "Al-Humazah", "Al-Fil", "Quraysh", "Al-Ma'un", "Al-Kawthar", "Al-Kafirun", "An-Nasr", "Al-Masad", "Al-Ikhlas", "Al-Falaq", "An-Nas"];

const AR = new Map();
const SURE_EN = {};
for (const s of ARAPCA.surahs) {
  SURE_EN[s.number] = SURE_EN_AD[s.number - 1];
  if (!SURE_TR[s.number] || SURE_TR[s.number].ayet !== s.ayahs.length) {
    throw new Error(`Sure tablosu ile Kur'an metni uyuşmuyor: ${s.number}`);
  }
  for (const a of s.ayahs) {
    let t = a.text.replace(/\uFEFF/g, '').trim();
    if (a.numberInSurah === 1 && s.number !== 1 && s.number !== 9) {
      // alquran.cloud besmeleyi her surenin 1. âyetine ekler; besmele o surenin âyeti değildir.
      const w = t.split(' ');
      if (yalin(w.slice(0, 4).join('')) === BESMELE) t = w.slice(4).join(' ');
    }
    AR.set(`${s.number}:${a.numberInSurah}`, t);
  }
}
const ML = { tr: new Map(), en: new Map() };
for (const dil of ['tr', 'en']) {
  MEAL[dil].surahs.forEach((s, i) => {
    const no = s.number || i + 1;
    s.ayahs.forEach((a) => ML[dil].set(`${no}:${a.numberInSurah}`, [a.text, a.footnotes || '']));
  });
}

const gercekKelimeler = (t) => t.split(' ').map((w, i) => ({ w, i })).filter((x) => /[\u0621-\u064A\u0671]/.test(x.w));
const ADRES = /^(\d{1,3}):(\d{1,3})(?:#(\d{1,3}))?(?:-(\d{1,3}))?(?:#(\d{1,3}))?$/;

/** Adresi çözer: { s, a1, a2, w1, w2 }; geçersizse hata fırlatır. */
function coz(spec) {
  const m = ADRES.exec(spec);
  if (!m) throw new Error(`Geçersiz âyet adresi: ${spec}`);
  const s = Number(m[1]); const a1 = Number(m[2]);
  let a2 = a1; let w1 = null; let w2 = null;
  if (m[3] && m[5]) { a2 = Number(m[4]); w1 = Number(m[3]); w2 = Number(m[5]); }
  else if (m[3]) { w1 = Number(m[3]); w2 = Number(m[4]); if (!m[4]) throw new Error(`Kelime aralığı eksik: ${spec}`); }
  else if (m[4]) a2 = Number(m[4]);
  const sure = SURE_TR[s];
  if (!sure) throw new Error(`Böyle bir sure yok: ${spec}`);
  if (a1 < 1 || a2 > sure.ayet || a2 < a1) throw new Error(`${sure.ad} suresinde bu âyet yok (${sure.ayet} âyet): ${spec}`);
  if (w1 != null) {
    const n1 = gercekKelimeler(AR.get(`${s}:${a1}`)).length;
    const n2 = gercekKelimeler(AR.get(`${s}:${a2}`)).length;
    if (w1 < 1 || w1 > n1 || w2 < 1 || w2 > n2 || (a1 === a2 && w2 < w1)) throw new Error(`Kelime aralığı âyette yok: ${spec}`);
  }
  return { s, a1, a2, w1, w2 };
}

// src içindeki çağrıları topla
const CAGRI = /\b(?:ayet|meal|mealDipnot|kaynak|kaynakVeKunye|ayetBolumu|adres)\(\s*['"`]([^'"`]+)['"`]/g;
const adresler = new Set();
const yerler = {};
(function gez(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) { if (f !== '__tests__') gez(p); continue; }
    if (!/\.(js|jsx)$/.test(f) || f.endsWith('.generated.js') || p.includes(`${path.sep}kuran${path.sep}index.js`)) continue;
    // yorum satırları taranmaz (örnek adresler yorumda geçebilir)
    const t = fs.readFileSync(p, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    if (!/from ['"][./]+(?:data\/)?kuran['"/]/.test(t) && !/from ['"][./]*kuran['"]/.test(t)) continue;
    for (const m of t.matchAll(CAGRI)) {
      adresler.add(m[1]);
      (yerler[m[1]] = yerler[m[1]] || []).push(path.relative(SRC, p));
    }
  }
}(SRC));

const hatalar = [];
const AYET = {};
for (const spec of [...adresler].sort()) {
  let c;
  try { c = coz(spec); } catch (e) { hatalar.push(`${e.message}  ← ${[...new Set(yerler[spec])].join(', ')}`); continue; }
  for (let a = c.a1; a <= c.a2; a += 1) {
    const k = `${c.s}:${a}`;
    const tr = ML.tr.get(k); const en = ML.en.get(k);
    if (!tr || !en) { hatalar.push(`Meal eksik: ${k}`); continue; }
    AYET[k] = [AR.get(k), tr[0], tr[1], en[0], en[1]];
  }
}
if (hatalar.length) {
  console.error('HATA — düzeltilmeden dosya üretilmez:\n  ' + hatalar.join('\n  '));
  process.exit(1);
}

const SURE = {};
for (const k of Object.keys(AYET)) { const s = k.split(':')[0]; SURE[s] = [SURE_TR[s].ad, SURE_EN[s], SURE_TR[s].ayet]; }
const sirali = Object.keys(AYET).sort((x, y) => { const [a, b] = x.split(':').map(Number); const [c, d] = y.split(':').map(Number); return a - c || b - d; });
const ed = (e) => ({ ad: e.name, surum: e.version, kaynak: e.source, url: e.source_url });
const icerik = `// ÜRETİLMİŞ DOSYA — ELLE DÜZENLENMEZ. Üret: node scripts/kuran-uret.js
// Arapça: Tanzil Project, Osmanî hat (quran-uthmani, CC BY 3.0). Mealler: QuranEnc.com, değiştirilmeden.
// Alan sırası: [arapça, türkçe meal, türkçe dipnot, ingilizce meal, ingilizce dipnot]
/* eslint-disable */
export const KAYNAK = ${JSON.stringify({ arapca: { ad: 'Tanzil Project — Osmanî hat (quran-uthmani)', lisans: 'CC BY 3.0', url: 'https://tanzil.net' }, tr: ed(MEAL.tr.edition), en: ed(MEAL.en.edition) })};
export const SURE = ${JSON.stringify(SURE)};
export const AYET = {
${sirali.map((k) => `  '${k}': ${JSON.stringify(AYET[k])},`).join('\n')}
};
`;
if (KONTROL) {
  const eski = fs.existsSync(CIKTI) ? fs.readFileSync(CIKTI, 'utf8') : '';
  if (eski !== icerik) { console.error('ayetler.generated.js güncel değil: node scripts/kuran-uret.js çalıştır.'); process.exit(1); }
  console.log(`Kur'an verisi güncel: ${adresler.size} adres, ${sirali.length} âyet.`);
} else {
  fs.mkdirSync(path.dirname(CIKTI), { recursive: true });
  fs.writeFileSync(CIKTI, icerik);
  console.log(`Yazıldı: ${path.relative(KOK, CIKTI)} — ${adresler.size} adres, ${sirali.length} âyet, ${Object.keys(SURE).length} sure.`);
}
