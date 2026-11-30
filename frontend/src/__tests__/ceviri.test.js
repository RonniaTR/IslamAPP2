// Çeviri Masası: bölütleme kararlı, kutsal metin çeviriye girmez, onaysız metin İngilizce arayüzde görünmez.
import { bolutle, denetle, ozet, cevrilmisYayin, KUMELER, onayliCeviri } from '../services/ceviriMasasi';
import { YAYINLAR } from '../data/muslumanOlmak';
import { parcala } from '../pages/musluman/sayfalar';

const TR = /[çğışöüÇĞİŞÖÜ]/;

test('bölütleme: kimlikler eşsiz; âyet, hadis ve dua blokları çeviriye girmez', () => {
  KUMELER.forEach((k) => {
    const y = YAYINLAR[k.yayin];
    const p = bolutle(y);
    expect(new Set(p.map((x) => x.id)).size).toBe(p.length);
    y.bolumler.forEach((b) => b.bloklar.forEach((blk, i) => {
      if (['hadis', 'ayet', 'dua'].includes(blk.t)) expect(p.some((x) => x.id.startsWith(`b:${b.id}/${i}/`))).toBe(false);
    }));
  });
});

test('dosyadaki her çeviri bir parçaya ait ve hadis içeren parçalara yapay zekâ taslağı yazılmamış', () => {
  KUMELER.forEach((k) => {
    const p = bolutle(YAYINLAR[k.yayin]);
    const ids = new Set(p.map((x) => x.id));
    Object.entries(k.veri.segmentler).forEach(([id, c]) => {
      expect(ids.has(id)).toBe(true);
      const parca = p.find((x) => x.id === id);
      if (parca.kutsalYakin) expect(c.kaynak).not.toBe('claude-taslak');
    });
  });
});

test('otomatik kontroller: sayı, sözlük, Türkçe harf, vurgu', () => {
  const p = { tr: 'Peygamberimiz 10 yıl *hizmet* gördü (Buhârî 10).', kutsalYakin: false };
  expect(denetle(p, 'The Prophet was served for 10 years (Bukhari 10).')).toEqual(['Vurgu işaretleri (*…*) eşit değil']);
  expect(denetle(p, 'The Prophet was *served* for 9 years (Bukhari 10).').some((u) => u.startsWith('Sayılar'))).toBe(true);
  expect(denetle(p, 'He was *served* for 10 years (Buhârî 10).').some((u) => u.startsWith('Sözlük') || u.startsWith('Türkçe'))).toBe(true);
  expect(denetle(p, '')).toEqual(['Çeviri boş']);
});

test('onaysız ya da eskimiş çeviri gösterilmez', () => {
  const p = { id: 'x', tr: 'Merhaba' };
  expect(onayliCeviri(p, { x: { en: 'Hello', durum: 'gozden', ozet: ozet('Merhaba') } })).toBeNull();
  expect(onayliCeviri(p, { x: { en: 'Hello', durum: 'onayli', ozet: ozet('Eski metin') } })).toBeNull();
  expect(onayliCeviri(p, { x: { en: 'Hello', durum: 'onayli', ozet: ozet('Merhaba') } })).toBe('Hello');
});

test('İngilizce yayın: onaysız bölüm "Translation coming soon" olur, Türkçe metin sızmaz', () => {
  KUMELER.forEach((k) => {
    const { yayin, eksikBolum } = cevrilmisYayin(YAYINLAR[k.yayin], k.id, parcala);
    expect(yayin.id).toBe(YAYINLAR[k.yayin].id);
    expect(yayin.bolumler.length).toBe(YAYINLAR[k.yayin].bolumler.length);
    yayin.bolumler.forEach((b) => {
      if (b._ceviriYok) {
        expect(b.bloklar).toHaveLength(1);
        expect(b.bloklar[0].x).toMatch(/Translation coming soon/);
      } else {
        b.bloklar.filter((blk) => blk.t === 'p').forEach((blk) => expect(TR.test(blk.x)).toBe(false));
      }
    });
    expect(eksikBolum).toBeGreaterThanOrEqual(0);
  });
});
