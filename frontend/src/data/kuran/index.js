// 📖 KUR'AN ALINTILARI — uygulamada âyet metninin ve mealinin TEK kapısı.
//
// Kural: Hiçbir âyet koda elle yazılmaz, hiçbir meal elle çevrilmez. Âyet adresiyle çağrılır:
//   ayet('2:255')            → Arapça metin (Tanzil, Osmanî hat), değiştirilmeden
//   ayet('20:25#2-28#2')     → âyet bölümü: kelime aralığı (duraklama işaretleri sayılmaz)
//   meal('2:255')            → Rowad Türkçe meali (QuranEnc), değiştirilmeden
//   meal('2:255', 'en')      → Rowwad İngilizce meali (QuranEnc)
//   kaynak('2:255')          → "Bakara 255"   ·  kaynak('2:255', 'en') → "Al-Baqara 255"
// Veri src/data/kuran/ayetler.generated.js dosyasındadır ve `node scripts/kuran-uret.js` ile resmî kaynak
// dosyalarından üretilir; betik bu dosyadaki çağrıları tarar. Yeni bir âyet eklediysen betiği çalıştır.
//
// Meal her zaman âyetin TAMAMIDIR (QuranEnc şartı: çeviri kırpılmaz, eklenmez, silinmez). Arapçası bir
// bölüm olan alıntıda meal yine âyetin tamamını verir; ayetBolumu() bunu ekranda belirtmek içindir.
// Meal içindeki dipnot işaretleri ([1] gibi) alıntıda gösterilmez; dipnot metni mealDipnot() ile alınır.

import { AYET, SURE, KAYNAK } from './ayetler.generated';

export { KAYNAK as KURAN_KAYNAK };

const ADRES = /^(\d{1,3}):(\d{1,3})(?:#(\d{1,3}))?(?:-(\d{1,3}))?(?:#(\d{1,3}))?$/;
const HARF = /[\u0621-\u064A\u0671]/;
const DIPNOT_ISARETI = /\[\d+\]/g;

/** Adresi olduğu gibi döndürür; üretim betiği bu çağrıyı görüp âyeti veriye ekler (listelerde kullan). */
export const adres = (spec) => spec;

function coz(spec) {
  const m = ADRES.exec(spec || '');
  if (!m) return null;
  const s = Number(m[1]); const a1 = Number(m[2]);
  let a2 = a1; let w1 = null; let w2 = null;
  if (m[3] && m[5]) { a2 = Number(m[4]); w1 = Number(m[3]); w2 = Number(m[5]); } else if (m[3]) { w1 = Number(m[3]); w2 = Number(m[4]); } else if (m[4]) a2 = Number(m[4]);
  return { s, a1, a2, w1, w2 };
}

function kayit(s, a) {
  const k = AYET[`${s}:${a}`];
  if (!k && process.env.NODE_ENV !== 'production') {
    // Geliştirmede hemen görünsün: betik çalıştırılmamış ya da adres yanlış.
    console.error(`[kuran] ${s}:${a} veride yok — node scripts/kuran-uret.js çalıştır.`);
  }
  return k;
}

const ARAP_RAKAM = '٠١٢٣٤٥٦٧٨٩';
const arapRakam = (n) => String(n).replace(/\d/g, (d) => ARAP_RAKAM[d]);

/**
 * Arapça âyet metni. Birden çok âyette her âyetin sonuna numarası ﴿n﴾ konur (numara:false kapatır).
 * Veri yoksa boş metin döner (ekran boş kalır, yanlış metin gösterilmez).
 */
export function ayet(spec, { numara = true } = {}) {
  const c = coz(spec);
  if (!c) return '';
  const parca = [];
  for (let a = c.a1; a <= c.a2; a += 1) {
    const k = kayit(c.s, a);
    if (!k) return '';
    let ws = k[0].split(' ');
    if (c.w1 != null) {
      const gercek = ws.map((w, i) => (HARF.test(w) ? i : -1)).filter((i) => i >= 0);
      const bas = a === c.a1 ? gercek[c.w1 - 1] : 0;
      const son = a === c.a2 ? gercek[c.w2 - 1] : ws.length - 1;
      ws = ws.slice(bas, son + 1);
    }
    const tamSon = c.w1 == null || a !== c.a2;
    parca.push(ws.join(' ') + (numara && c.a2 > c.a1 && tamSon ? ` ﴿${arapRakam(a)}﴾` : ''));
  }
  return parca.join(' ');
}

/** Arapça alıntı âyetin yalnız bir bölümü mü? (meal yine de âyetin tamamıdır) */
export function ayetBolumu(spec) {
  const c = coz(spec);
  return !!(c && c.w1 != null);
}

const alan = (dil) => (dil === 'en' ? [3, 4] : [1, 2]);

/** Mealin tamamı (değiştirilmeden; yalnız dipnot işaretleri alınır). Birden çok âyet boşlukla birleşir. */
export function meal(spec, dil = 'tr') {
  const c = coz(spec);
  if (!c) return '';
  const [m] = alan(dil);
  const out = [];
  for (let a = c.a1; a <= c.a2; a += 1) {
    const k = kayit(c.s, a);
    if (!k) return '';
    out.push(k[m].replace(DIPNOT_ISARETI, '').replace(/\s{2,}/g, ' ').trim());
  }
  return out.join(' ');
}

/** Mealin dipnotları (varsa); yoksa boş metin. */
export function mealDipnot(spec, dil = 'tr') {
  const c = coz(spec);
  if (!c) return '';
  const [, d] = alan(dil);
  const out = [];
  for (let a = c.a1; a <= c.a2; a += 1) {
    const k = kayit(c.s, a);
    if (k && k[d]) out.push(k[d]);
  }
  return out.join('\n');
}

/** "Bakara 255" / "Tâhâ 25-28" — İngilizcede "Al-Baqara 255". ek verilirse " — ek" olarak eklenir. */
export function kaynak(spec, dil = 'tr', ek = '') {
  const c = coz(spec);
  if (!c) return '';
  const sure = SURE[c.s];
  const ad = sure ? sure[dil === 'en' ? 1 : 0] : String(c.s);
  const no = c.a2 > c.a1 ? `${c.a1}-${c.a2}` : `${c.a1}`;
  return `${ad} ${no}${ek ? ` — ${ek}` : ''}`;
}

/** Ekranda mealin altına yazılacak künye: "Meal: Rowad Tercüme Merkezi (QuranEnc.com)". */
export function mealKunye(dil = 'tr') {
  return dil === 'en'
    ? 'Translation: Rowwad Translation Center (QuranEnc.com)'
    : 'Meal: Rowad Tercüme Merkezi (QuranEnc.com)';
}

/** Kaynak + künye tek satırda; bölüm alıntılarında mealin âyetin tamamı olduğunu da söyler. */
export function kaynakVeKunye(spec, dil = 'tr', ek = '') {
  const bolum = ayetBolumu(spec);
  const not = bolum ? (dil === 'en' ? ' · translation of the full verse' : ' · meal âyetin tamamıdır') : '';
  return `${kaynak(spec, dil, ek)}${not} · ${mealKunye(dil)}`;
}
