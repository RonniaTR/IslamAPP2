// 📜 HADİS KAYNAĞI — doğrulanmış hadis verisinin tek kapısı.
//
// Kaynak: HadeethEnc.com (Rowad Tercüme Merkezi'nin hadis ansiklopedisi). Her hadiste Arapça asıl, resmî
// Türkçe/İngilizce çeviri, derece (sıhhat), tahrîc (kaynak) ve şerh hazır gelir. Uygulama hadisi elle yazmaz,
// çevirmez, şerhini yapay zekâya yazdırmaz.
// Veri çevrimdışı paket olarak gelir: /packs/hadis_tr.json, /packs/hadis_en.json
//   üret: backend/scripts/fetch_hadeethenc.py → frontend/scripts/build-packs.py
// Paket yoksa null döner; sayfa eski seçkiyi "kaynağı doğrulanıyor" notuyla gösterir.
//
// HadeethEnc şartları: çeviri anlamı değişecek biçimde değiştirilmez; kaynak belirtilir; hadis çevirileri
// kilit/ücret arkasına konmaz; yanında uygunsuz reklam olmaz (bkz. services/odulReklam.js ARA_YASAK).

import { useEffect, useState } from 'react';
import { getPack } from './offline';

export const HADIS_KUNYE = {
  tr: 'Hadis metni, çeviri ve şerh: HadeethEnc.com (Rowad Tercüme Merkezi)',
  en: 'Hadith text, translation and explanation: HadeethEnc.com (Rowad Translation Center)',
};

const onbellek = new Map();

/**
 * Dil paketini uygulamanın hadis kaydı biçimine çevirir.
 * @returns {Promise<{edition: object, hadisler: object[]} | null>}
 */
export function hadisPaketi(dil = 'tr') {
  const d = dil === 'en' ? 'en' : 'tr';
  if (onbellek.has(d)) return onbellek.get(d);
  const is = getPack(`hadis_${d}`).then((p) => {
    if (!p || !Array.isArray(p.h) || !p.h.length) return null;
    const kat = p.kat || {};
    const hadisler = p.h.map(([id, baslik, ar, metin, tahric, derece, serh, faydalar, kategoriler]) => {
      const katId = (kategoriler || [])[0] || '';
      return {
        id: `he-${id}`,
        heId: id,
        kaynak: 'hadeethenc',
        theme: baslik,
        arabic: ar,
        turkish: d === 'tr' ? metin : '',
        english: d === 'en' ? metin : '',
        source: tahric,
        grade: derece,
        authenticity: derece,
        serh: serh || '',
        faydalar: Array.isArray(faydalar) ? faydalar.filter(Boolean) : [],
        categoryId: katId,
        category: (kat[katId] && kat[katId][0]) || '',
        // Metin olduğu gibi kullanılır; isnad ayıklaması gerekmez (HadeethEnc yalnız metni verir)
        _: { sened: '', metin: ar, ravi: '', soz: metin, tahric: '' },
      };
    });
    return { edition: p.edition || {}, hadisler };
  }).catch(() => null);
  onbellek.set(d, is);
  return is;
}

export default hadisPaketi;

/**
 * Günün hadisi: HadeethEnc paketinden kısa bir hadis (gün değişince değişir).
 * Paket yoksa ya da henüz yüklenmediyse yedek kayıt (eski seçki) döner; yedek kayıtta `dogrulanmadi: true` vardır.
 */
export function useGununHadisi(lang, yedek) {
  const [h, setH] = useState(() => ({ ...yedek, dogrulanmadi: true }));
  useEffect(() => {
    let canli = true;
    hadisPaketi(lang === 'en' ? 'en' : 'tr').then((p) => {
      if (!canli || !p) return;
      const aday = p.hadisler.filter((x) => x._.soz && x._.soz.length > 40 && x._.soz.length < 260);
      if (!aday.length) return;
      const d = new Date();
      const gun = d.getFullYear() * 1000 + Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5);
      const x = aday[gun % aday.length];
      setH({ id: x.id, arabic: x.arabic, turkish: x._.soz, source: [x.source, x.grade].filter(Boolean).join(' · '), narrator: '', kunye: HADIS_KUNYE[lang === 'en' ? 'en' : 'tr'], dogrulanmadi: false });
    });
    return () => { canli = false; };
  }, [lang]); // eslint bilinçli
  return h;
}
