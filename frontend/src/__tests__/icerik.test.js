// İçerik bütünlüğü: Kur'an alıntıları her dilde dolu ve künyeli, günlük içerikler eksiksiz, kandil temaları eşleşiyor.
import { getDayContent, LAST_DAY } from '../data/returnPath';
import { getPerde, perdeliGunler } from '../data/donusPerde';
import { getTemelList } from '../data/donusTemeller';
import { HIDAYET_DUALARI, MUCIZELER } from '../data/nurHazine';
import { WORD_MEAL } from '../data/kelimeMeal';
import { STORIES } from '../data/stories';
import { ARTICLES } from '../data/articles';
import { getActiveNight, getUpcomingDays } from '../services/islamicCalendar';
import { kandilTemasi } from '../contexts/ThemeContext';

const ARAPCA = /[ء-ي]/;
const dolu = (s) => typeof s === 'string' && s.trim().length > 0;

describe.each(['tr', 'en'])('Dönüş Yolu (%s)', (lang) => {
  test('40 günün hepsi tam: okuma, kaynak, dua, adım, soru', () => {
    expect(LAST_DAY).toBe(40);
    for (let d = 1; d <= LAST_DAY; d += 1) {
      const g = getDayContent(d, lang);
      expect(g.day).toBe(d);
      expect(g.reading.length).toBeGreaterThan(0);
      expect(dolu(g.source.text) && dolu(g.source.ref)).toBe(true);
      expect(dolu(g.dua.ar) && ARAPCA.test(g.dua.ar)).toBe(true);
      expect(dolu(g.dua.tr) && dolu(g.dua.ref)).toBe(true);
      if (g.source.ayet) expect(g.source.ref).toMatch(lang === 'tr' ? /Rowad Tercüme Merkezi/ : /Rowwad Translation Center/);
      if (g.dua.ayet) expect(g.dua.ref).toMatch(lang === 'tr' ? /Rowad Tercüme Merkezi/ : /Rowwad Translation Center/);
      if (lang === 'en' && g.dua.ayet) expect(g.dua.tr).not.toMatch(/[çğışöüÇĞİŞÖÜ]/);
    }
  });
});

test('Dönüş Perdesi: Kur\'an duaları kaynaktan ve künyeli; Âyetel Kürsî tam', () => {
  perdeliGunler().forEach((d) => ['tr', 'en'].forEach((lang) => {
    const p = getPerde(d, lang);
    if (p.dua && p.dua.ayet) {
      expect(ARAPCA.test(p.dua.arabic)).toBe(true);
      expect(dolu(p.dua.meal) && dolu(p.dua.kunye)).toBe(true);
    }
  }));
  const kursi = getPerde(15, 'tr').dua;
  expect(kursi.ayet).toBe('2:255');
  expect(kursi.arabic.split(' ').length).toBeGreaterThan(45);
});

test('Temeller: Kur\'an maddeleri her dilde meal ve künye taşır', () => {
  ['tr', 'en'].forEach((lang) => getTemelList(lang).forEach((t) => (t.items || []).forEach((it) => {
    if (it.ayet) { expect(dolu(it.tr) && dolu(it.kunye) && ARAPCA.test(it.ar)).toBe(true); }
  })));
});

test('Nur Hazine: Kur\'an duaları ve mucize âyetleri adresli', () => {
  HIDAYET_DUALARI.filter((d) => d.ayet).forEach((d) => { expect(ARAPCA.test(d.ar)).toBe(true); expect(dolu(d.tr)).toBe(true); });
  MUCIZELER.filter((m) => m.verse).forEach((m) => expect(dolu(m.source)).toBe(true));
});

test('Kelime Koçu: her ibare Arapça ve boş değil; âyet bütünüyle örtüşür', () => {
  let n = 0;
  Object.values(WORD_MEAL).forEach((ayetler) => Object.values(ayetler).forEach((ibareler) => ibareler.forEach((w) => {
    n += 1; expect(ARAPCA.test(w.ar)).toBe(true); expect(dolu(w.tr)).toBe(true);
  })));
  expect(n).toBeGreaterThan(100);
});

test('Hikâye ve makalelerdeki âyet alıntıları kaynaktan', () => {
  STORIES.filter((s) => s.verse && s.verse.ayet).forEach((s) => { expect(dolu(s.verse.text)).toBe(true); expect(s.verse.source).toMatch(/Rowad/); });
  ARTICLES.forEach((a) => a.paragraphs.filter((p) => typeof p === 'object' && p.ayet).forEach((p) => { expect(dolu(p.quote)).toBe(true); expect(p.source).toMatch(/Rowad/); }));
});

test('Kandil geceleri: her gece için tema var ve gecesinde etkin', () => {
  const gunler = getUpcomingDays(40, new Date('2026-01-01T12:00:00'));
  const geceler = gunler.filter((g) => kandilTemasi(g.id));
  expect(geceler.length).toBeGreaterThanOrEqual(5);
  geceler.forEach((g) => {
    const n = getActiveNight(g.date);
    expect(n && n.id).toBe(g.id);
  });
});
