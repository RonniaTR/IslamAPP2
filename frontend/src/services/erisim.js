// 🔑 ERİŞİM — "Müslüman Olmak" kitabı ve Hikmet Mecmuası bölümlerinin kilitleri.
//
// ERİŞİM PUANI = Sevap Points (uygulamayı kullandıkça) + Ödül Puanı (Ödül Köşesi'nde reklam izleyerek).
//   • İkisi de HİÇ AZALMAZ. Kilit açmak puan harcatmaz; puan eşiği geçince bölüm kalıcı olarak açılır.
//   • Sevap Points'e reklam puanı karışmaz (reklam izlemek "sevap" sayılmaz); yalnız erişimde ikisi toplanır.
//   • Kitabın girişi, ilk bâbı ve her mecmuanın ilk iki yazısı herkese açıktır (tadımlık).
//
// Eşikler tek yerde: KILITLER. Yeni bâb / yeni sayı eklenince buraya bir satır eklemek yeter.
// Hız ölçüsü: uygulamada günde ~30 dk ≈ 60 SP; günde 5 reklam = 100 Ödül Puanı.
import { useEffect, useState } from 'react';
import { toplamPuan, odulPuani, kazanimDinle } from './kazanim';

export const REKLAM_ODUL_PUANI = 20;

export const KILITLER = {
  'musluman-olmak': {
    giris: 0, temel: 0, kalp: 0,
    dil: 120, el: 240, ev: 400, toplum: 560, ilim: 750, tabiat: 950, guc: 1200,
    yanlis: 1200, kaynak: 0,
  },
  'hikmet-mecmuasi-1': { _varsayilan: 300, editor: 0, biruni: 0, kaynaklar: 0 },
  'hikmet-mecmuasi-2': { _varsayilan: 700, editor2: 0, ibnsina: 0, kaynaklar2: 0 },
};

export function erisimPuani() {
  return toplamPuan() + odulPuani();
}

export function esik(yayinId, bolumId) {
  const k = KILITLER[yayinId];
  if (!k) return 0;
  if (Object.prototype.hasOwnProperty.call(k, bolumId)) return k[bolumId];
  return k._varsayilan || 0;
}

export const acikMi = (yayinId, bolumId, puan = erisimPuani()) => puan >= esik(yayinId, bolumId);

/** Yayının kilitli bölümlerinin içeriği yerine tek bir "kilit" bloğu koyar (okuyucu bunu kilit sayfası olarak çizer). */
const onbellek = new Map();
export function kilitliYayin(yayin, puan = erisimPuani()) {
  const kilitli = yayin.bolumler.filter((b) => !acikMi(yayin.id, b.id, puan)).map((b) => b.id);
  if (!kilitli.length) return yayin;
  const imza = `${yayin.id}|${kilitli.join(',')}`;
  if (onbellek.has(imza)) return onbellek.get(imza);
  const y = {
    ...yayin,
    _dizgi: undefined,
    bolumler: yayin.bolumler.map((b) => (kilitli.includes(b.id)
      ? { ...b, _kilitli: true, bloklar: [{ t: 'kilit', yayinId: yayin.id, bolumId: b.id, baslik: b.baslik, esik: esik(yayin.id, b.id) }] }
      : b)),
  };
  onbellek.set(imza, y);
  return y;
}

/** Sıradaki (en düşük eşikli) kapalı bölüm. */
export function sonrakiKilit(yayinlar, puan = erisimPuani()) {
  let en = null;
  yayinlar.forEach((y) => y.bolumler.forEach((b) => {
    const e = esik(y.id, b.id);
    if (e > puan && (!en || e < en.esik)) en = { yayin: y, bolum: b, esik: e, kalan: e - puan };
  }));
  return en;
}

/** Bu eşik aralığında yeni açılan bölümler (ör. reklam sonrası "kilidi açıldı" müjdesi). */
export function yeniAcilanlar(yayinlar, onceki, simdi) {
  const out = [];
  yayinlar.forEach((y) => y.bolumler.forEach((b) => {
    const e = esik(y.id, b.id);
    if (e > 0 && e > onceki && e <= simdi) out.push({ yayin: y, bolum: b, esik: e });
  }));
  return out;
}

export function useErisim() {
  const [p, setP] = useState(() => ({ toplam: erisimPuani(), sevap: toplamPuan(), odul: odulPuani() }));
  useEffect(() => {
    const yenile = () => setP({ toplam: erisimPuani(), sevap: toplamPuan(), odul: odulPuani() });
    const birak = kazanimDinle(yenile);
    window.addEventListener('odul-degisti', yenile);
    return () => { birak(); window.removeEventListener('odul-degisti', yenile); };
  }, []);
  return p;
}
