// Ödüllü reklam politikası (AdMob): gönüllü, ödül önceden yazılı, yalnız tamamlanınca verilir, günlük sınır,
// "destek ol" dili yok, çocuk ve Kur'an/hadis ekranlarında ara reklam yok.
import { ODULLER, GUNLUK_SINIR, reklamIzle, demoEkraniBagla, odulDurumu, araReklamUygunMu, araReklamSayildi, reklamsizMi } from '../services/odulReklam';
import { odulPuani, toplamPuan } from '../services/kazanim';

beforeEach(() => localStorage.clear());

test('metinlerde "destek ol / bizi destekle" dili yok, ödül önceden yazılı', () => {
  ODULLER.forEach((o) => {
    const metin = JSON.stringify(o);
    expect(metin).not.toMatch(/destek|support us|bağış/i);
    expect(o.gerekli).toBeGreaterThan(0);
  });
});

test('yarım kalan reklam ödül vermez', async () => {
  const birak = demoEkraniBagla(async () => false);
  const r = await reklamIzle('anahtar');
  expect(r.durum).toBe('yarim');
  expect(odulPuani()).toBe(0);
  expect(odulDurumu().izlenenBugun).toBe(0);
  birak();
});

test('tamamlanan reklam yalnız Ödül Puanı verir, Sevap Points değişmez; günlük sınır işler', async () => {
  const birak = demoEkraniBagla(async () => true);
  const anahtar = ODULLER.find((o) => o.id === 'anahtar');
  for (let i = 0; i < GUNLUK_SINIR; i += 1) {
    const r = await reklamIzle('anahtar');
    expect(r.durum).toBe('tamam');
  }
  expect(odulPuani()).toBe(Math.floor(GUNLUK_SINIR / anahtar.gerekli) * anahtar.puan);
  expect(toplamPuan()).toBe(0);
  const fazla = await reklamIzle('anahtar');
  expect(fazla.durum).toBe('sinir');
  birak();
});

test('12 saat reklamsız ödülü süre verir', async () => {
  const birak = demoEkraniBagla(async () => true);
  const o = ODULLER.find((x) => x.id === 'reklamsiz_12s');
  for (let i = 0; i < o.gerekli; i += 1) await reklamIzle(o.id);
  expect(reklamsizMi()).toBe(true);
  const kalan = odulDurumu().reklamsizKalanMs;
  expect(kalan).toBeGreaterThan(11.9 * 3600e3);
  expect(kalan).toBeLessThanOrEqual(12 * 3600e3);
  birak();
});

test('ara reklam: yasak ekranlarda asla, diğerlerinde günde en çok 2', () => {
  ['/kids', '/quran', '/hadith', '/hadis', '/siyer/p1/fil', '/ayet-tablosu', '/kelime', '/odul', '/dhikr'].forEach((y) => expect(araReklamUygunMu(y)).toBe(false));
  expect(araReklamUygunMu('/games')).toBe(true);
  araReklamSayildi(); araReklamSayildi();
  expect(araReklamUygunMu('/games')).toBe(false);
});
