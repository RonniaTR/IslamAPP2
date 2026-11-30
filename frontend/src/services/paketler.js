// 🎁 PAKETLER — erişim puanıyla KENDİLİĞİNDEN açılan ödüller.
//
// KURAL (Samet):
//   • Paket açmak puan HARCATMAZ, Sevap Points'i düşürmez. Erişim puanın eşiğe ulaşınca paket kalıcı olarak açılır.
//   • Erişim puanı = Sevap Points (uygulamayı kullandıkça) + Ödül Puanı (Ödül Köşesi'nde reklam izleyerek).
//     Ödül Puanı Sevap Points'e asla karışmaz (bkz. services/kazanim.js, services/erisim.js).
//   • Açıldığında kullanıcıya "Artık yeterli bilgiye eriştin; bu pakete erişebilirsin." müjdesi verilir (PaketMujdesi).
//
// Eşikleri ve içerikleri değiştirmek için yalnız bu listeyi düzenle.
import { useEffect, useState } from 'react';
import { erisimPuani } from './erisim';
import { kazanimDinle } from './kazanim';
import { kayitDurumu } from './anlatim';

export const PAKET_TURLERI = {
  tesbih: { ad: 'Tesbih', yol: '/dhikr/serbest' },
  tema: { ad: 'Tema', yol: '/settings' },
  cerceve: { ad: 'Hikmet kartı', yol: '/ayet-tablosu' },
  ses: { ad: 'Sesli anlatım', yol: '/siyer' },
};

export const PAKETLER = [
  {
    id: 'tesbih_necef', tur: 'tesbih', esik: 150, ad: 'Necef tesbih',
    aciklama: 'Billur gibi parlayan, ışığı içinde tutan Necef taneleri.',
    tesbih: { id: 'necef', ad: 'Necef', renk: ['#FFFFFF', '#CFE6F2', '#7FA6BC'], pul: '#E9C77E' },
  },
  {
    id: 'cerceve_tezhip', tur: 'cerceve', esik: 200, ad: 'Tezhip çerçevesi', stil: 'tezhip',
    aciklama: 'Lâcivert zemin, altın cetveller ve köşe gülleriyle ayet ve hadis kartları.',
  },
  {
    id: 'tesbih_gul', tur: 'tesbih', esik: 300, ad: 'Gül ağacı tesbih',
    aciklama: 'Gül ağacının sıcak, kızıl kahve damarları.',
    tesbih: { id: 'gul', ad: 'Gül ağacı', renk: ['#F4B9B2', '#B5534F', '#5A1E22'], pul: '#E9C77E' },
  },
  {
    id: 'ses_siyer', tur: 'ses', esik: 350, ad: 'Siyer & Kıssa · Erken Dinleyici', yol: '/siyer',
    aciklama: 'Yeni seslendirilen Siyer sahnelerini ve kıssaları, herkese açılmadan önce Samet’in sesiyle dinlersin.',
  },
  {
    id: 'kandil_temalari', tur: 'tema', esik: 400, ad: 'Kandil Geceleri Temaları',
    aciklama: 'Mevlid, Regaib, Miraç, Berat ve Kadir gecelerine özel beş tema. Mübarek gecelerde uygulama sana hatırlatır.',
    temalar: ['kandil_mevlid', 'kandil_regaib', 'kandil_mirac', 'kandil_berat', 'kandil_kadir'],
  },
  {
    id: 'cerceve_semse', tur: 'cerceve', esik: 450, ad: 'Şemse çerçevesi', stil: 'semse',
    aciklama: 'Ortasında altın şemse, kenarlarında rûmî kıvrımlar; cilt kapağı gibi bir kart.',
  },
  {
    id: 'tesbih_akik', tur: 'tesbih', esik: 500, ad: 'Akik tesbih',
    aciklama: 'Kızıl akik taşının derin, sıcak parıltısı.',
    tesbih: { id: 'akik', ad: 'Akik', renk: ['#F6A58B', '#B23A2A', '#5C130C'], pul: '#E9C77E' },
  },
  {
    id: 'ses_kitap', tur: 'ses', esik: 600, ad: 'Sesli Bâb · Erken Dinleyici', yol: '/musluman-olmak',
    aciklama: 'Müslüman Olmak bâblarının ve Hikmet Mecmuası yazılarının ses kayıtlarını erken dinlersin.',
  },
  {
    id: 'cerceve_mihrap', tur: 'cerceve', esik: 650, ad: 'Mihrap çerçevesi', stil: 'mihrap',
    aciklama: 'Kat kat kemerli, mukarnaslı bir mihrabın içinde ayet ve hadis.',
  },
  {
    id: 'tesbih_firuze', tur: 'tesbih', esik: 800, ad: 'Firuze tesbih',
    aciklama: 'Gök ile denizin arasındaki o firuze rengi.',
    tesbih: { id: 'firuze', ad: 'Firuze', renk: ['#C9F5EF', '#3FB7B0', '#165F5B'], pul: '#E9C77E' },
  },
  {
    id: 'tesbih_abanoz', tur: 'tesbih', esik: 1100, ad: 'Abanoz tesbih',
    aciklama: 'Gece kadar koyu abanoz, gümüş pullarla.',
    tesbih: { id: 'abanoz', ad: 'Abanoz', renk: ['#6A6A70', '#202024', '#050507'], pul: '#D9DDE3' },
  },
];

export const paketBul = (id) => PAKETLER.find((p) => p.id === id) || null;
export const paketAcikMi = (id, puan = erisimPuani()) => { const p = paketBul(id); return !p || puan >= p.esik; };

// ─── Kolay erişim ───
export const PAKET_TESBIHLERI = PAKETLER.filter((p) => p.tur === 'tesbih').map((p) => ({ ...p.tesbih, paketId: p.id, esik: p.esik }));
export function tesbihAcikMi(turId, puan = erisimPuani()) {
  const p = PAKETLER.find((x) => x.tur === 'tesbih' && x.tesbih.id === turId);
  return !p || puan >= p.esik;
}
export function temaPaketi(temaId) { return PAKETLER.find((p) => p.temalar && p.temalar.includes(temaId)) || null; }
export function temaAcikMi(temaId, puan = erisimPuani()) { const p = temaPaketi(temaId); return !p || puan >= p.esik; }
export function cerceveAcikMi(stil, puan = erisimPuani()) {
  const p = PAKETLER.find((x) => x.tur === 'cerceve' && x.stil === stil);
  return !p || puan >= p.esik;
}
export function cerceveEsigi(stil) { const p = PAKETLER.find((x) => x.tur === 'cerceve' && x.stil === stil); return p ? p.esik : 0; }
/** Ses kaydı + erken dinleme paketi birlikte. */
export function sesKaydi(anahtar, puan = erisimPuani()) { return kayitDurumu(anahtar, (pid) => paketAcikMi(pid, puan)); }

/** Bir puan aralığında yeni açılan paketler. */
export function aradaAcilanPaketler(onceki, simdi) {
  return PAKETLER.filter((p) => p.esik > onceki && p.esik <= simdi);
}

/** Erişim puanı değişince yeniden çizen kanca. */
export function useErisimPuani() {
  const [p, setP] = useState(() => erisimPuani());
  useEffect(() => {
    const f = () => setP(erisimPuani());
    const b = kazanimDinle(f);
    window.addEventListener('odul-degisti', f);
    return () => { b(); window.removeEventListener('odul-degisti', f); };
  }, []);
  return p;
}

