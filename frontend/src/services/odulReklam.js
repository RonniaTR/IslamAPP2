// 🎁 ÖDÜL KÖŞESİ — ödüllü reklam altyapısı (AdMob "rewarded" kurallarına göre).
//
// KURALLAR (Google AdMob · Rewarded Ads politikası):
//   • Reklam yalnız kullanıcı "İzle" dedikten sonra açılır (isteğe bağlı), kapatılabilir.
//   • Ne kazanılacağı ve kaç reklam gerektiği izlemeden ÖNCE açıkça yazılır ("3 reklam → 3 gün reklamsız").
//   • Her reklam ayrı ayrı sunulur; ödül izleme bitince MUTLAKA verilir.
//   • "Bizi destekle / destek için izle" gibi ifadeler YASAK → metinlerde yalnız ödül anlatılır.
//   • Para ya da paraya çevrilebilir ödül verilmez; ödüller uygulama içi (Ödül Puanı, reklamsızlık). Paketler puan eşiğiyle açılır.
//   • Kişi başı günlük sınır var (GUNLUK_SINIR) — çok izleme "geçersiz trafik" riskidir, gelir de orantılı artmaz.
//   • Çocuk modunda hiçbir reklam yok.
//
// SAĞLAYICI:
//   1) Yerel uygulama + @capacitor-community/admob eklentisi kuruluysa gerçek ödüllü reklam.
//      Kurulum: npm i @capacitor-community/admob && npx cap sync · .env: REACT_APP_ADMOB_ODUL_ID=ca-app-pub-xxx/yyy
//      AdMob panelinde: Engelleme kontrolleri → hassas kategoriler (kumar, alkol, flört, astroloji…) KAPALI.
//   2) Geliştirme (localhost) ya da REACT_APP_ODUL_DEMO=true → 5 sn'lik ÖRNEK reklam ekranı (ödül akışını denemek için).
//   3) Hiçbiri yoksa: "Bu cihazda ödüllü reklam yok" — ödül kazanılamaz, uygulama normal çalışır.

import { odulPuaniEkle } from './kazanim';
import { REKLAM_ODUL_PUANI } from './erisim';

const ANAHTAR = 'odul_v1';
export const GUNLUK_SINIR = 5;
const SAAT = 3600 * 1000;

export const ODULLER = [
  {
    id: 'anahtar', tur: 'puan', gerekli: 1, puan: REKLAM_ODUL_PUANI, simge: 'anahtar', vitrin: true,
    ad: `+${REKLAM_ODUL_PUANI} Ödül Puanı`, kisa: `1 reklam → +${REKLAM_ODUL_PUANI} Ödül Puanı`,
    aciklama: 'Müslüman Olmak kitabının bâblarını ve Hikmet Mecmuası yazılarını açan erişim puanına eklenir. Puanın hiç azalmaz.',
  },
  {
    id: 'reklamsiz_12s', tur: 'reklamsiz', gerekli: 1, sure: 12 * SAAT, simge: 'hilal',
    ad: '12 saat reklamsız', kisa: '1 reklam → 12 saat reklamsız',
    aciklama: 'On iki saat boyunca uygulamada hiç ara reklam görmezsin.',
  },
  {
    id: 'reklamsiz_3g', tur: 'reklamsiz', gerekli: 3, sure: 72 * SAAT, simge: 'kandil',
    ad: '3 gün reklamsız', kisa: '3 reklam → 3 gün reklamsız',
    aciklama: 'Üç reklamı ayrı ayrı izle; üç gün boyunca ara reklam yok.',
  },
];

// ─── durum ───────────────────────────────────────────────
const bugun = () => new Date().toISOString().slice(0, 10);
function oku() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(ANAHTAR)); } catch { /* bozuk */ }
  d = d && typeof d === 'object' ? d : {};
  d.acilan = d.acilan || {};
  d.ilerleme = d.ilerleme || {};
  if (!d.gun || d.gun.t !== bugun()) d.gun = { t: bugun(), n: 0, ara: 0 };
  d.reklamsizBitis = d.reklamsizBitis || 0;
  return d;
}
function yaz(d) {
  try { localStorage.setItem(ANAHTAR, JSON.stringify(d)); } catch { /* kota */ }
  try { window.dispatchEvent(new CustomEvent('odul-degisti')); } catch { /* eski tarayıcı */ }
}

export function odulDurumu() {
  const d = oku();
  return {
    kalan: Math.max(0, GUNLUK_SINIR - d.gun.n),
    izlenenBugun: d.gun.n,
    reklamsizBitis: d.reklamsizBitis,
    reklamsizKalanMs: Math.max(0, d.reklamsizBitis - Date.now()),
    acilan: d.acilan,
    ilerleme: d.ilerleme,
  };
}

export const reklamsizMi = () => oku().reklamsizBitis > Date.now();
export const odulAcikMi = (id) => !!oku().acilan[id];

// Tesbih görünümleri artık reklamla değil, erişim puanı eşiğiyle açılan PAKETLERDİR (services/paketler.js).
export { PAKET_TESBIHLERI as ODUL_TESBIHLERI, tesbihAcikMi } from './paketler';

/** Ara (geçiş) reklamı politikası: günde en çok 2; ibadet/Kur'an/çocuk ekranlarında asla; reklamsızken asla. */
// Kur'an, meal, hadis ve şerh ekranlarında ara reklam yok (QuranEnc ve HadeethEnc şartı: içeriğin yanında uygunsuz reklam olmaz).
const ARA_YASAK = ['/kids', '/quran', '/mushaf', '/surah', '/dhikr', '/namaz', '/kible', '/qibla', '/hatim', '/hifz', '/odul', '/hadith', '/hadis', '/ayet-tablosu', '/siyer', '/kelime'];
export function araReklamUygunMu(yol = '') {
  const d = oku();
  if (d.reklamsizBitis > Date.now()) return false;
  if (ARA_YASAK.some((y) => yol.startsWith(y))) return false;
  return d.gun.ara < 2;
}
export function araReklamSayildi() { const d = oku(); d.gun.ara += 1; yaz(d); }

// ─── sağlayıcı ───────────────────────────────────────────
function yerelAdMob() {
  try { return (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform() && window.Capacitor.Plugins && window.Capacitor.Plugins.AdMob) || null; } catch { return null; }
}
function demoMu() {
  if (process.env.REACT_APP_ODUL_DEMO === 'true') return true;
  // Capacitor uygulaması da localhost'ta çalışır: telefonda örnek (sahte) reklam asla ödül vermez
  try { return ['localhost', '127.0.0.1'].includes(window.location.hostname) && !(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()); } catch { return false; }
}
export function saglayici() {
  if (yerelAdMob() && process.env.REACT_APP_ADMOB_ODUL_ID) return 'admob';
  if (demoMu()) return 'demo';
  return 'yok';
}

let demoGoster = null; // OdulKosesi sayfası örnek reklam ekranını buraya bağlar
export function demoEkraniBagla(fn) { demoGoster = fn; return () => { if (demoGoster === fn) demoGoster = null; }; }

async function admobIzlet() {
  const AdMob = yerelAdMob();
  await AdMob.initialize({ initializeForTesting: process.env.NODE_ENV !== 'production' }).catch(() => {});
  await AdMob.prepareRewardVideoAd({ adId: process.env.REACT_APP_ADMOB_ODUL_ID, isTesting: process.env.NODE_ENV !== 'production' });
  const sonuc = await AdMob.showRewardVideoAd();
  return !!sonuc; // ödül nesnesi dönerse izleme tamamlandı
}

/**
 * Seçilen ödül için TEK bir reklam izletir.
 * Dönen: { durum: 'tamam'|'yarim'|'sinir'|'yok'|'hata'|'zaten', odul?: ODUL (kazanıldıysa), ilerleme }
 */
export async function reklamIzle(odulId) {
  const odul = ODULLER.find((o) => o.id === odulId);
  if (!odul) return { durum: 'hata' };
  let d = oku();
  if (d.gun.n >= GUNLUK_SINIR) return { durum: 'sinir' };
  const s = saglayici();
  if (s === 'yok') return { durum: 'yok' };

  let tamam = false;
  try {
    if (s === 'admob') tamam = await admobIzlet();
    else tamam = demoGoster ? await demoGoster(odul) : false;
  } catch {
    return { durum: 'hata' };
  }
  if (!tamam) return { durum: 'yarim' };

  d = oku();
  d.gun.n += 1;
  const n = (d.ilerleme[odul.id] || 0) + 1;
  if (n >= odul.gerekli) {
    d.ilerleme[odul.id] = 0;
    d.acilan[odul.id] = Date.now();
    if (odul.tur === 'reklamsiz') d.reklamsizBitis = Math.max(d.reklamsizBitis, Date.now()) + odul.sure;
    delete d.acilan[odul.id]; // süreli/puan ödülleri tekrar tekrar kazanılır
    yaz(d);
    if (odul.tur === 'puan') odulPuaniEkle(odul.puan);
    return { durum: 'tamam', odul, ilerleme: 0 };
  }
  d.ilerleme[odul.id] = n;
  yaz(d);
  return { durum: 'tamam', ilerleme: n };
}

export function sureYazi(ms) {
  const dk = Math.ceil(ms / 60000);
  const g = Math.floor(dk / 1440);
  const sa = Math.floor((dk % 1440) / 60);
  const d = dk % 60;
  if (dk < 48 * 60) return dk >= 60 ? `${Math.floor(dk / 60)} sa ${d} dk` : `${d} dk`;
  if (g > 0) return `${g} gün ${sa} sa`;
  if (sa > 0) return `${sa} sa ${d} dk`;
  return `${d} dk`;
}
