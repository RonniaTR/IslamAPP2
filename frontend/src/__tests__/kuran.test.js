// Kur'an tek kapısı: metin ve meal yalnız üretilmiş veriden gelir, adresler doğru çözülür.
import { ayet, meal, kaynak, kaynakVeKunye, ayetBolumu, mealDipnot, adres } from '../data/kuran';
import { AYET, SURE, KAYNAK } from '../data/kuran/ayetler.generated';

test('üretilmiş veri boş değil ve künye taşır', () => {
  expect(Object.keys(AYET).length).toBeGreaterThan(50);
  expect(KAYNAK.tr.kaynak).toBe('QuranEnc.com');
  expect(KAYNAK.tr.url).toMatch(/turkish_rwwad/);
  expect(KAYNAK.en.url).toMatch(/english_rwwad/);
});

test('her kayıt beş alanlı ve Arapçası, mealleri dolu', () => {
  Object.entries(AYET).forEach(([k, v]) => {
    expect(k).toMatch(/^\d{1,3}:\d{1,3}$/);
    expect(v).toHaveLength(5);
    expect(v[0]).toMatch(/[ء-ي]/);
    expect(v[1].length).toBeGreaterThan(3);
    expect(v[3].length).toBeGreaterThan(3);
  });
});

test('sure adları ve âyet sayıları tutarlı', () => {
  Object.keys(AYET).forEach((k) => {
    const [s, a] = k.split(':').map(Number);
    expect(SURE[s]).toBeTruthy();
    expect(a).toBeLessThanOrEqual(SURE[s][2]);
  });
});

test('Fâtiha 2-5: dört âyet, numaralı ve 4. âyet atlanmıyor', () => {
  const t = ayet('1:2-5');
  expect((t.match(/﴿/g) || []).length).toBe(4);
  expect(t).toContain('﴿٤﴾');
  expect(t).toBe(t.trim());
});

test('kelime aralığı âyetin bir bölümünü verir ve bölüm olarak işaretlenir', () => {
  const tam = ayet('20:114');
  const bolum = ayet('20:114#15-17');
  expect(tam.endsWith(bolum)).toBe(true);
  expect(bolum.split(' ')).toHaveLength(3);
  expect(ayetBolumu('20:114#15-17')).toBe(true);
  expect(ayetBolumu('20:114')).toBe(false);
  expect(kaynakVeKunye('20:114#15-17')).toMatch(/meal âyetin tamamıdır/);
});

test('meal değiştirilmeden gelir, yalnız dipnot işaretleri alınır', () => {
  const m = meal('20:114', 'en');
  expect(m).not.toMatch(/\[\d+\]/);
  expect(mealDipnot('20:114', 'en')).toMatch(/\[41\]/);
  expect(meal('20:114')).toBe(AYET['20:114'][1].replace(/\[\d+\]/g, '').replace(/\s{2,}/g, ' ').trim());
});

test('kaynak adları dile göre', () => {
  expect(kaynak('2:255')).toBe('Bakara 255');
  expect(kaynak('2:255', 'en')).toBe('Al-Baqarah 255');
  expect(kaynak('20:25-26')).toBe('Tâhâ 25-26');
  expect(kaynakVeKunye('2:255')).toMatch(/Rowad Tercüme Merkezi/);
  expect(kaynakVeKunye('2:255', 'en')).toMatch(/Rowwad Translation Center/);
});

test('geçersiz adres boş döner (yanlış metin yerine hiç metin)', () => {
  expect(ayet('hatali')).toBe('');
  expect(meal('')).toBe('');
  expect(adres('2:255')).toBe('2:255');
});
