// 🎧 DÖNÜŞ YOLU — GÜNÜN ANLATIMI
//
// Bir günün içeriğini (returnPath.js) dinleme sahnesinin bölümlerine çevirir.
// Her bölümün iki yüzü var:
//   · gorsel — ekranda ne görünür (paragraf, âyet kartı, dua, adım…)
//   · ses    — seslendirme metninde ne okunur (Melike Dursun'un kaydı bu metinden yapılır)
// Seslendirme metni de buradan üretilir; ekran ile ses aynı kaynaktan gelir.
//
// Zamanlama: kayıt varsa bölümlerin süresi, ses metnindeki harf sayısına göre
// kaydın süresine orantılı dağıtılır. Kesin zamanlar ölçüldüğünde ZAMANLAR'a yazılır.

import { getDayContent } from './returnPath';
import { meal } from './kuran';
import { SES_PARCA } from './donusSes';

// ─── Türkçe sayı → yazı (seslendirmede rakam okunmasın) ───
const BIR = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
const ON = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
export function sayiYazi(n) {
  if (n === 0) return 'sıfır';
  let s = '';
  let k = n;
  if (k >= 100) { const y = Math.floor(k / 100); s += (y > 1 ? BIR[y] + ' ' : '') + 'yüz '; k %= 100; }
  s += ON[Math.floor(k / 10)] + (k % 10 && k >= 10 ? ' ' : '') + BIR[k % 10];
  return s.trim().replace(/\s+/g, ' ');
}
const SIRA_EK = {
  bir: 'birinci', iki: 'ikinci', üç: 'üçüncü', dört: 'dördüncü', beş: 'beşinci', altı: 'altıncı', yedi: 'yedinci',
  sekiz: 'sekizinci', dokuz: 'dokuzuncu', on: 'onuncu', yirmi: 'yirminci', otuz: 'otuzuncu', kırk: 'kırkıncı',
  elli: 'ellinci', altmış: 'altmışıncı', yetmiş: 'yetmişinci', seksen: 'sekseninci', doksan: 'doksanıncı', yüz: 'yüzüncü',
};
export function siraYazi(n) {
  const w = sayiYazi(n).split(' ');
  w[w.length - 1] = SIRA_EK[w[w.length - 1]] || w[w.length - 1];
  return w.join(' ');
}
const buyukBas = (s) => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);

// ─── Kaynak künyesini sese çevir ───
const RAVI = ['Buhârî', 'Müslim', 'Ebû Dâvûd', 'Tirmizî', 'İbn Mâce', 'Nesâî', 'Beyhakî', 'Ahmed b. Hanbel'];
function raviSes(ref = '') {
  const r = RAVI.filter((x) => ref.includes(x)).map((x) => x.replace(' b. ', ' bin '));
  if (!r.length) return '';
  const adlar = r.length > 1 ? `${r.slice(0, -1).join(', ')} ve ${r[r.length - 1]}` : r[0];
  return ref.includes('anlamınca')
    ? ` Bu tavsiyeyi ${adlar} bu anlamda rivayet etmiştir.`
    : ` Bu hadisi ${adlar} rivayet etmiştir.`;
}
function sureSes(ref = '') {
  // "Zümer 53" · "Nûh 10-12" · "Fâtiha 5-6" (künyenin ilk kısmı)
  const m = /^(.+?)\s(\d+)(?:-(\d+))?/.exec(ref);
  if (!m) return 'Kur’an’da';
  const ad = m[1];
  const a1 = +m[2];
  const a2 = m[3] ? +m[3] : a1;
  if (a2 === a1 + 1) return `${ad} sûresinin ${siraYazi(a1)} ve ${siraYazi(a2)} âyetlerinde`;
  if (a2 > a1) return `${ad} sûresinin ${siraYazi(a1)} ile ${siraYazi(a2)} âyetleri arasında`;
  return `${ad} sûresinin ${siraYazi(a1)} âyetinde`;
}

/** Seslendirmede okunacak meal parçası; mealde birebir geçmiyorsa tam meal döner. */
function parcaMeal(parca, adres, tam) {
  if (!parca) return { metin: tam, kisa: false };
  const parcalar = Array.isArray(parca) ? parca : [parca];
  let m = '';
  try { m = meal(adres, 'tr') || ''; } catch { m = ''; }
  if (!parcalar.every((x) => m.includes(x))) return { metin: tam, kisa: false };
  return { metin: parcalar.join(' '), kisa: true };
}

const sesTemizle = (s) => s
  .replace(/Hz\. /g, 'Hazreti ')
  .replace(/ b\. /g, ' bin ')
  .replace(/Yukarıdaki /g, 'Az önce okuduğumuz ')
  .replace(/yukarıdaki /g, 'az önce okuduğumuz ');

/**
 * Günün anlatım bölümleri.
 * @returns {{ gun:number, baslik:string, bolumler:Array<{tip:string, ses:string, ruh:string, [k:string]:any}> }}
 */
export function gunAnlatimi(day, lang = 'tr') {
  const c = getDayContent(day, lang);
  const tr = lang === 'tr';
  const parca = (tr && SES_PARCA[c.day]) || {};
  const B = [];

  B.push({
    tip: 'baslik', ruh: 'huzur', gun: c.day, baslik: c.title, lead: c.lead,
    ses: `Dönüş Yolu. ${buyukBas(siraYazi(c.day))} gün. ${c.title}.\n\n${c.lead}`,
  });
  c.reading.forEach((p, i) => B.push({ tip: 'okuma', ruh: 'huzur', metin: p, sira: i, ses: p }));

  if (c.source && c.source.ayet) {
    const k = parcaMeal(parca.kmeal, c.source.ayet, c.source.text);
    B.push({
      tip: 'ayet', ruh: 'nur', ar: c.source.ar, metin: k.metin, kisa: k.kisa, ref: c.source.ref,
      ses: tr ? `Rabbimiz, ${sureSes(c.source.ref)} şöyle buyuruyor: ${k.metin}` : k.metin,
    });
  } else if (c.source) {
    B.push({
      tip: 'hadis', ruh: 'nur', metin: c.source.text, ref: c.source.ref,
      ses: tr ? `Peygamber Efendimiz, sallallâhu aleyhi ve sellem, şöyle buyuruyor: ${c.source.text}${raviSes(c.source.ref)}` : c.source.text,
    });
  }

  if (c.dua) {
    const d = c.dua.ayet ? parcaMeal(parca.dmeal, c.dua.ayet, c.dua.tr) : { metin: c.dua.tr };
    B.push({
      tip: 'dua', ruh: 'nur', ar: c.dua.ar, okunus: tr ? c.dua.okunus : '', metin: d.metin, kisa: !!d.kisa, ref: c.dua.ref, ek: c.dua.ek,
      ses: tr ? `Günün duası${c.dua.ek ? `, ${c.dua.ek}` : ''}: ${c.dua.okunus || ''}\n\nAnlamı: ${d.metin}` : d.metin,
    });
  }

  if (c.step) {
    B.push({
      tip: 'adim', ruh: 'huzur', baslik: c.step.title, metin: c.step.desc, eylem: c.step.action,
      ses: tr ? `Bugünün adımı: ${c.step.title}. ${c.step.desc}` : `${c.step.title}. ${c.step.desc}`,
    });
  }
  if (c.question) {
    B.push({ tip: 'soru', ruh: 'huzur', metin: c.question, ses: tr ? `Ve akşama bir soru bırakıyorum: ${c.question}` : c.question });
  }
  const son = c.day < 40;
  B.push({
    tip: 'kapanis', ruh: 'huzur', son: !son,
    metin: son ? (tr ? `Yarın ${siraYazi(c.day + 1)} günde buluşmak üzere.` : 'See you tomorrow.') : (tr ? 'Kırk günlük yol burada tamamlanıyor. Yol ise seninle devam ediyor.' : 'The forty days end here. The path goes on with you.'),
    ses: son ? `Yarın ${siraYazi(c.day + 1)} günde buluşmak üzere. Allah'a emanet ol.` : 'Kırk günlük yol burada tamamlanıyor. Yol ise seninle devam ediyor. Allah\'a emanet ol.',
  });

  B.forEach((b) => { b.ses = sesTemizle(b.ses); });
  return { gun: c.day, baslik: c.title, bolumler: B };
}

/** Seslendirme metni (kayıt için) — bölümlerin ses yüzlerinin birleşimi. */
export const seslendirmeMetni = (day) => gunAnlatimi(day, 'tr').bolumler.map((b) => b.ses).join('\n\n');

// ─── Zamanlama ───
// Kayıt geldikçe ölçülen bölüm başlangıçları (saniye) buraya yazılır: { 1: [0, 12.4, …] }
// 1–6: Melike Dursun'un kayıtlarından (sessizlik ölçümü + metin uzunluğu hizalaması, ±0,5 sn).
export const ZAMANLAR = {
  1: [0, 5.0, 24.6, 48.3, 62.2, 74.5, 91.1, 115.4, 124.9, 127.7],
  2: [0, 7.0, 30.4, 52.5, 64.3, 72.8, 86.5, 108.0, 117.9, 122.7],
  3: [0, 7.0, 25.0, 40.1, 58.9, 73.2, 83.3, 96.5, 104.0, 111.9],
  4: [0, 5.4, 19.2, 34.4, 48.2, 54.7, 66.4, 80.2, 91.6, 96.9],
  5: [0, 6.7, 23.9, 42.4, 49.6, 56.0, 70.7, 85.2, 93.7, 98.2],
  6: [0, 6.6, 25.3, 38.9, 48.4, 58.1, 75.3, 86.7, 96.3, 101.9],
};

/** Bölümlerin başlangıç saniyeleri. sure: kaydın süresi (yoksa okuma hızıyla tahmin). */
export function bolumZamanlari(anlatim, sure) {
  const kesin = ZAMANLAR[anlatim.gun];
  if (sure && kesin && kesin.length === anlatim.bolumler.length) return kesin;
  const agirlik = anlatim.bolumler.map((b) => Math.max(40, b.ses.length) + (b.tip === 'dua' ? 60 : 0));
  const toplam = agirlik.reduce((a, b) => a + b, 0);
  // Ses yoksa: sakin okuma hızı ≈ saniyede 14 harf, her bölüme en az 5 sn
  const hedef = sure || agirlik.reduce((a, w) => a + Math.max(5, w / 14), 0);
  const out = [];
  let t = 0;
  anlatim.bolumler.forEach((b, i) => {
    out.push(t);
    t += sure ? (agirlik[i] / toplam) * hedef : Math.max(5, agirlik[i] / 14);
  });
  return out;
}

export const sesDosyasi = (day) => `/sesler/donus/gun-${String(day).padStart(2, '0')}.mp3`;

// Dinlenen günler (cihazda): ana ekrandaki "Dinlendi" işareti için
const DINLENDI = 'donus_dinlendi';
export function dinlendiIsaretle(d) {
  try {
    const s = new Set(JSON.parse(localStorage.getItem(DINLENDI) || '[]'));
    s.add(d);
    localStorage.setItem(DINLENDI, JSON.stringify([...s]));
  } catch { /* ignore */ }
}
export function dinlendiMi(d) {
  try { return JSON.parse(localStorage.getItem(DINLENDI) || '[]').includes(d); } catch { return false; }
}
