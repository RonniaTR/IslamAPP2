#!/usr/bin/env node
// KUR'AN KAPISI — yayın öncesi kontrol. Hata varsa çıkış kodu 1'dir; `npm run denetim` bunu durdurur.
//
//  1) Koda ELLE yazılmış Kur'an metni kalmamalı. Arapça içeren her metin Tanzil Osmanî metniyle harf harf
//     karşılaştırılır; âyetin bir bölümüyle kelime sınırında birebir örtüşen metin hata sayılır.
//     Doğrusu: ayet('sure:âyet') (src/data/kuran). Zikir kalıpları (Sübhânallah, Elhamdülillah…) ve
//     Esmâ isimleri Kur'an'da da geçtiği için ayrı tutulur (IZINLI).
//  2) Metindeki âyet adresleri ("Bakara 286", "Tâhâ sûresi, 25-26") gerçekten var olmalı.
//  3) Üretilmiş âyet verisi (ayetler.generated.js) koddaki çağrılarla güncel olmalı.
//
// Kullanım (frontend klasöründen): node scripts/denetim/kuran.js   (KURAN_VERI=<klasör> kaynak klasörünü değiştirir)
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const KOK = path.resolve(__dirname, '../..');
const SRC = path.join(KOK, 'src');
const VERI = process.env.KURAN_VERI || path.resolve(KOK, '..', 'backend', 'data');
const quran = JSON.parse(fs.readFileSync(path.join(VERI, 'quran_arabic.json'), 'utf8').replace(/^\uFEFF/, '')).data;

const harf = (t) => t
  .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF\u0640\uFEFF]/g, '')
  .replace(/[\u0671\u0623\u0625\u0622]/g, '\u0627').replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647')
  .replace(/\u0624/g, '\u0648').replace(/\u0626/g, '\u064A').replace(/\u0621/g, '')
  .replace(/[^\u0621-\u064A]/g, '').replace(/\u0627/g, '');

// Kur'an harf dizisi + her harfin ait olduğu kelime (kelime sınırı denetimi için)
let G = ''; const KELIME = [];
let kno = 0;
const SURE_AYET = {};
for (const s of quran.surahs) {
  SURE_AYET[s.number] = s.ayahs.length;
  for (const a of s.ayahs) {
    for (const w of a.text.split(' ')) {
      const h = harf(w); if (!h) continue;
      G += h; for (let i = 0; i < h.length; i += 1) KELIME.push(kno); kno += 1;
    }
  }
}
// Kur'an'da da geçen zikir kalıpları ve isimler: alıntı sayılmaz
const IZINLI = [
  'سبحان الله', 'الحمد لله', 'الله أكبر', 'لا إله إلا الله', 'بسم الله', 'لا حول ولا قوة إلا بالله',
  'سبحان ربي العظيم', 'سبحان ربي الأعلى', 'سبحان الله وبحمده', 'إنا لله وإنا إليه راجعون', 'حسبنا الله ونعم الوكيل',
].map(harf);

const dosyalar = [];
(function gez(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) { if (f !== 'i18n' && f !== '__tests__') gez(p); continue; }
    if (/\.(js|jsx)$/.test(f) && !f.endsWith('.generated.js')) dosyalar.push(p);
  }
}(SRC));

const elle = []; const adresHatasi = [];
const LIT = /(['"`])((?:(?!\1)[^\n\\]|\\.)*[\u0621-\u064A](?:(?!\1)[^\n\\]|\\.)*)\1/g;
const esmaDosyasi = (f) => /esmaData|surahData/.test(f);
for (const f of dosyalar) {
  const t = fs.readFileSync(f, 'utf8');
  const rel = path.relative(SRC, f);
  if (!esmaDosyasi(rel)) {
    for (const m of t.matchAll(LIT)) {
      const h = harf(m[2]);
      if (h.length < 8 || IZINLI.includes(h)) continue;
      let i = G.indexOf(h);
      while (i >= 0) {
        const bas = i === 0 || KELIME[i - 1] !== KELIME[i];
        const son = i + h.length >= G.length || KELIME[i + h.length] !== KELIME[i + h.length - 1];
        const kelime = KELIME[i + h.length - 1] - KELIME[i] + 1;
        if (bas && son && kelime >= 2) {
          elle.push({ f: rel, satir: t.slice(0, m.index).split('\n').length, metin: m[2].slice(0, 60) });
          break;
        }
        i = G.indexOf(h, i + 1);
      }
    }
  }
}

// 2) Âyet adresleri — sure adları uygulamanın sure tablosundan
const SURE = [];
for (const m of fs.readFileSync(path.join(SRC, 'data', 'surahData.js'), 'utf8').matchAll(/\{ n: (\d+), name: (['"])(.+?)\2/g)) SURE.push([Number(m[1]), m[3].replace(/\\'/g, "'")]);
SURE.sort((a, b) => b[1].length - a[1].length);
const kac = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ADRES = new RegExp(`(?<![\\wçğıöşüâîûÇĞİÖŞÜÂÎÛ'])(${SURE.map(([, ad]) => kac(ad)).join('|')})(?: s[ûu]resi)?,? (\\d{1,3})(?:\\s*[-–]\\s*(\\d{1,3}))?(?![\\d:])(?!\\s*(?:sunnah|obligatory|sünnet|farz|rek|…))`, 'g'); // "Asr 4 sunnah", "Mülk, 36…" adres değildir
const HADIS_KITABI = /(Buhârî|Buhari|Müslim|Tirmizî|Tirmizi|Ebû Dâvûd|Ebu Davud|Nesâî|Nesai|İbn Mâce|Ibn Mace|Mâlik|Muvatta|Dârimî|Ahmed|Beyhakî|Hâkim)[^;'"`\n]{0,40}$/;
const AD_NO = Object.fromEntries(SURE.map(([n, ad]) => [ad, n]));
for (const f of dosyalar) {
  const t = fs.readFileSync(f, 'utf8');
  for (const m of t.matchAll(ADRES)) {
    const once = t.slice(Math.max(0, m.index - 45), m.index);
    if (HADIS_KITABI.test(once)) continue; // "Müslim, Hac 147" gibi hadis kitap/bab adları
    const s = AD_NO[m[1]]; const a1 = Number(m[2]); const a2 = Number(m[3] || m[2]);
    if (a1 < 1 || a2 > SURE_AYET[s] || a2 < a1) {
      adresHatasi.push({ f: path.relative(SRC, f), satir: t.slice(0, m.index).split('\n').length, adres: m[0], not: `${m[1]} ${SURE_AYET[s]} âyettir` });
    }
  }
}

// 2b) Elle yazılmış meal: kaynağı yalnız bir âyet adresi olan alıntı nesnesi ({ quote|text|verse|tr, source: 'Talâk 3' })
//     adresle tutulmalı: { ayet: adres('65:3'), text: meal('65:3'), source: kaynakVeKunye('65:3') }
const elleMeal = [];
const SAF_ADRES = new RegExp(`\\b(?:source|ref|kaynak)\\s*:\\s*(['"\`])(?:${SURE.map(([, ad]) => kac(ad)).join('|')})(?: s[ûu]resi)?,? \\d{1,3}(?:\\s*[-–]\\s*\\d{1,3})?(?: \\((?:meal|mealen)\\))?\\1`, 'g');
for (const f of dosyalar) {
  const t = fs.readFileSync(f, 'utf8');
  for (const m of t.matchAll(SAF_ADRES)) {
    const bas = t.lastIndexOf('{', m.index); const son = t.indexOf('}', m.index);
    const nesne = t.slice(bas, son);
    if (!nesne.includes('adres(') && /\b(?:quote|text|verse|meal|tr|anlam)\s*:\s*['"`]/.test(nesne)) {
      elleMeal.push({ f: path.relative(SRC, f), satir: t.slice(0, m.index).split('\n').length, metin: m[0] });
    }
  }
}

// 3) Üretilmiş veri güncel mi
let uretim = 'güncel';
try { execFileSync(process.execPath, [path.join(KOK, 'scripts', 'kuran-uret.js'), '--kontrol'], { stdio: 'pipe', env: process.env }); } catch (e) { uretim = String(e.stderr || e.message).trim(); }

const rapor = { elleYazilmisKuran: elle, elleYazilmisMeal: elleMeal, adresHatasi, uretim };
fs.writeFileSync(path.join(__dirname, 'kuran-rapor.json'), JSON.stringify(rapor, null, 2));
console.log(`Elle yazılmış Kur'an metni: ${elle.length}`);
elle.forEach((x) => console.log(`  ✗ ${x.f}:${x.satir}  ${x.metin}`));
console.log(`Elle yazılmış meal alıntısı: ${elleMeal.length}`);
elleMeal.forEach((x) => console.log(`  ✗ ${x.f}:${x.satir}  ${x.metin}`));
console.log(`Geçersiz âyet adresi: ${adresHatasi.length}`);
adresHatasi.forEach((x) => console.log(`  ✗ ${x.f}:${x.satir}  "${x.adres}" — ${x.not}`));
console.log(`Üretilmiş âyet verisi: ${uretim}`);
if (elle.length || elleMeal.length || adresHatasi.length || uretim !== 'güncel') process.exit(1);
console.log("Kur'an kapısı: geçti.");
