// Erişim puanı kuralları (Samet): puan hiç azalmaz, kilit açmak puan harcatmaz, reklam puanı Sevap Points'e karışmaz.
import { KILITLER, esik, acikMi, kilitliYayin, sonrakiKilit, yeniAcilanlar, erisimPuani, REKLAM_ODUL_PUANI } from '../services/erisim';
import { toplamPuan, odulPuani, odulPuaniEkle, puanEkle } from '../services/kazanim';
import { PAKETLER, paketAcikMi, temaAcikMi, cerceveAcikMi, aradaAcilanPaketler } from '../services/paketler';
import { YAYINLAR } from '../data/muslumanOlmak';

beforeEach(() => localStorage.clear());

test('kilit eşikleri kitapta gerçekten olan bölümlere ait', () => {
  const kitap = { 'musluman-olmak': YAYINLAR.kitap, 'hikmet-mecmuasi-1': YAYINLAR.mecmua, 'hikmet-mecmuasi-2': YAYINLAR.mecmua2 };
  Object.entries(KILITLER).forEach(([yid, k]) => {
    const y = kitap[yid];
    expect(y).toBeTruthy();
    expect(y.id).toBe(yid);
    const ids = y.bolumler.map((b) => b.id);
    Object.keys(k).filter((x) => x !== '_varsayilan').forEach((bid) => expect(ids).toContain(bid));
  });
});

test('giriş ve ilk bâb herkese açık; eşik altı kapalı, eşikte açık', () => {
  expect(acikMi('musluman-olmak', 'giris', 0)).toBe(true);
  expect(acikMi('musluman-olmak', 'temel', 0)).toBe(true);
  expect(acikMi('musluman-olmak', 'dil', 119)).toBe(false);
  expect(acikMi('musluman-olmak', 'dil', 120)).toBe(true);
  expect(esik('hikmet-mecmuasi-1', 'bilinmeyen')).toBe(300);
});

test('Ödül Puanı Sevap Points\'e karışmaz; erişim ikisinin toplamıdır', () => {
  puanEkle('ibadet', 40);
  odulPuaniEkle(REKLAM_ODUL_PUANI);
  expect(toplamPuan()).toBe(40);
  expect(odulPuani()).toBe(20);
  expect(erisimPuani()).toBe(60);
});

test('eksi ya da sıfır puan eklenmez (puan hiç azalmaz)', () => {
  puanEkle('ibadet', 50);
  puanEkle('ibadet', -30);
  odulPuaniEkle(-10);
  expect(toplamPuan()).toBe(50);
  expect(odulPuani()).toBe(0);
});

test('kilidi açmak ve paketlere bakmak puan harcatmaz', () => {
  puanEkle('ilim', 500);
  const once = erisimPuani();
  kilitliYayin(YAYINLAR.kitap);
  PAKETLER.forEach((p) => paketAcikMi(p.id));
  temaAcikMi('kandil_kadir'); cerceveAcikMi('tezhip');
  expect(erisimPuani()).toBe(once);
});

test('kilitli bâbın içeriği yerine yalnız kilit bloğu konur', () => {
  const y = kilitliYayin(YAYINLAR.kitap, 0);
  const dil = y.bolumler.find((b) => b.id === 'dil');
  expect(dil._kilitli).toBe(true);
  expect(dil.bloklar).toEqual([expect.objectContaining({ t: 'kilit', esik: 120 })]);
  const giris = y.bolumler.find((b) => b.id === 'giris');
  expect(giris._kilitli).toBeFalsy();
});

test('sıradaki kilit en düşük eşikli kapalı bölümdür', () => {
  const s = sonrakiKilit([YAYINLAR.kitap], 0);
  expect(s.esik).toBe(120);
  expect(s.kalan).toBe(120);
});

test('yeni açılanlar yalnız aralıktakilerdir', () => {
  const y = yeniAcilanlar([YAYINLAR.kitap], 100, 250).map((x) => x.bolum.id).sort();
  expect(y).toEqual(['dil', 'el']);
});

test('paket eşikleri pozitif, kimlikler eşsiz; araya girenler doğru', () => {
  const ids = PAKETLER.map((p) => p.id);
  expect(new Set(ids).size).toBe(ids.length);
  PAKETLER.forEach((p) => expect(p.esik).toBeGreaterThan(0));
  expect(paketAcikMi('tesbih_necef', 149)).toBe(false);
  expect(paketAcikMi('tesbih_necef', 150)).toBe(true);
  const ara = aradaAcilanPaketler(140, 210).map((p) => p.id);
  expect(ara).toEqual(expect.arrayContaining(['tesbih_necef', 'cerceve_tezhip']));
  expect(ara).not.toContain('tesbih_gul');
});
