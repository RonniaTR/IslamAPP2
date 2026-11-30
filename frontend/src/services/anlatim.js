// 🎙️ SESLİ ANLATIM — uygulamanın ortak "cihaz sesi" (Web Speech) katmanı + ses kaydı kataloğu.
//
// Kitap bâbları, Kıssalar ve Siyer aynı kuralla okunur:
//   1) İçeriğin SES KAYDI varsa (data/sesKatalogu.js) ve kullanıcı erişebiliyorsa → kayıt çalar.
//   2) Yoksa cihazın Türkçe sesiyle (Web Speech) okunur. Ses ve hız Ayarlar → "Sesli anlatım"dan seçilir.
// Erken dinleme: Kayıt herkese açılış tarihinden önce yalnız ilgili paketi açmış (erişim puanı yeten) kullanıcıya çalar.
// Puan HARCANMAZ; eşik yeterse açıktır (bkz. services/paketler.js).
import { useEffect, useState } from 'react';
import { SES_KAYITLARI } from '../data/sesKatalogu';

const SES_ANAHTAR = 'anlatim_ses_v1';  // seçilen sesin voiceURI'si
const HIZ_ANAHTAR = 'anlatim_hiz_v1';  // 0.8 – 1.3

export const webSesiVar = () => typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function';

export function turkceSesler() {
  if (!webSesiVar()) return [];
  try {
    return (window.speechSynthesis.getVoices() || []).filter((v) => /^tr([-_]|$)/i.test(v.lang));
  } catch { return []; }
}

// Doğal (sinirsel/çevrimiçi) sesler daha akıcıdır; önce onlar seçilir.
const KALITE = [/natural|neural|online|premium|enhanced|wavenet/i, /google/i, /microsoft/i, /yelda|cem|emel|ahmet/i];
function puanla(v) {
  let p = 0;
  KALITE.forEach((re, i) => { if (re.test(v.name)) p += 10 - i * 2; });
  if (!v.localService) p += 1;
  return p;
}

/** Kullanıcının seçtiği ses; seçilmemişse en kaliteli Türkçe ses. */
export function enIyiTurkceSes() {
  const l = turkceSesler();
  if (!l.length) return null;
  let secili = null;
  try { secili = localStorage.getItem(SES_ANAHTAR); } catch { /* */ }
  return (secili && l.find((v) => v.voiceURI === secili)) || [...l].sort((a, b) => puanla(b) - puanla(a))[0];
}
export function sesSec(voiceURI) { try { if (voiceURI) localStorage.setItem(SES_ANAHTAR, voiceURI); else localStorage.removeItem(SES_ANAHTAR); } catch { /* */ } }
export function seciliSesURI() { try { return localStorage.getItem(SES_ANAHTAR) || ''; } catch { return ''; } }

export function anlatimHizi() {
  try { const h = Number(localStorage.getItem(HIZ_ANAHTAR)); return h >= 0.6 && h <= 1.6 ? h : 1; } catch { return 1; }
}
export function anlatimHiziYaz(h) { try { localStorage.setItem(HIZ_ANAHTAR, String(h)); } catch { /* */ } }

/** Sesler tarayıcıda geç yüklenir; liste gelince yeniden çizer. */
export function useTurkceSesler() {
  const [l, setL] = useState(() => turkceSesler());
  useEffect(() => {
    if (!webSesiVar()) return undefined;
    const f = () => setL(turkceSesler());
    f();
    window.speechSynthesis.addEventListener ? window.speechSynthesis.addEventListener('voiceschanged', f) : (window.speechSynthesis.onvoiceschanged = f);
    return () => { if (window.speechSynthesis.removeEventListener) window.speechSynthesis.removeEventListener('voiceschanged', f); };
  }, []);
  return l;
}

/** Kısaltmaları sesli okunacak biçime açar (TTS "s.a.v."yi harf harf okumasın). */
export function sesliYaz(t) {
  return String(t || '')
    .replace(/\(s\.a\.v\.?\)/gi, 'sallallahu aleyhi vesellem')
    .replace(/\(a\.s\.?\)/gi, 'aleyhisselam')
    .replace(/\(r\.a\.?\)/gi, 'radıyallahu anh')
    .replace(/\(r\.anhâ\)|\(r\.anha\)/gi, 'radıyallahu anhâ')
    .replace(/\bHz\./g, 'Hazreti')
    .replace(/ b\. /g, ' bin ')
    .replace(/\bvb\./g, 've benzeri')
    .replace(/\s*[•·]\s*/g, ', ')
    .replace(/[*_#]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Metni cümlelere böler (uzun metinde tarayıcı sesi kesmesin; cümle cümle ilerleme gösterilebilsin). */
export function cumlele(metin) {
  return sesliYaz(metin)
    .replace(/([.!?…][”"]?)\s+(?=[A-ZÇĞİÖŞÜÂÎÛ“"(])/g, '$1\u0001')
    .split('\u0001')
    .map((c) => c.trim())
    .filter(Boolean)
    .flatMap((c) => (c.length > 260 ? c.replace(/([,;:])\s+/g, '$1\u0002').split('\u0002') : [c]));
}

/** Tek seferlik konuşma (dene düğmesi, kısa metinler). Döner: durdurma işlevi. */
export function konus(metin, { onBitti } = {}) {
  if (!webSesiVar()) return () => {};
  const s = window.speechSynthesis;
  s.cancel();
  const parcalar = cumlele(metin);
  let i = 0; let iptal = false;
  const sonraki = () => {
    if (iptal) return;
    if (i >= parcalar.length) { if (onBitti) onBitti(); return; }
    const u = new window.SpeechSynthesisUtterance(parcalar[i]);
    u.lang = 'tr-TR';
    const v = enIyiTurkceSes(); if (v) u.voice = v;
    u.rate = anlatimHizi();
    u.onend = () => { i += 1; sonraki(); };
    u.onerror = () => { i += 1; sonraki(); };
    s.speak(u);
  };
  sonraki();
  return () => { iptal = true; s.cancel(); };
}

// ─── Ses kaydı kataloğu ───────────────────────────────────
const bugunStr = () => new Date().toISOString().slice(0, 10);

/**
 * Bir içeriğin ses kaydı ve erişim durumu.
 *  anahtar: 'siyer:p1/fil' · 'kitap:dil' · 'kissa:<id>'
 *  paketAcik: (paketId) => bool  — paketler.js'ten verilir (döngüsel içe aktarmayı önlemek için)
 * Döner: { durum: 'yok' | 'acik' | 'erken-acik' | 'erken-kilitli', kayit, paket }
 */
export function kayitDurumu(anahtar, paketAcik = () => false) {
  const k = SES_KAYITLARI[anahtar];
  if (!k || !k.url) return { durum: 'yok' };
  const herkese = !k.herkeseAcilis || k.herkeseAcilis <= bugunStr();
  if (herkese) return { durum: 'acik', kayit: k };
  if (k.paket && paketAcik(k.paket)) return { durum: 'erken-acik', kayit: k, paket: k.paket };
  return { durum: 'erken-kilitli', kayit: k, paket: k.paket };
}

/**
 * Kıssa/kitap gibi düz metinler için oynatıcı kancası.
 *  speak(metin, kayitUrl?) → kayıt varsa onu, yoksa cihaz sesini çalar; tekrar çağrılırsa durdurur.
 */
export function useCihazAnlatimi() {
  const [playing, setPlaying] = useState(false);
  const ref = useState(() => ({ durdur: null, ses: null }))[0];
  const stop = () => {
    if (ref.durdur) { ref.durdur(); ref.durdur = null; }
    if (ref.ses) { ref.ses.pause(); ref.ses = null; }
    setPlaying(false);
  };
  const speak = (metin, kayitUrl) => {
    if (playing) { stop(); return; }
    if (kayitUrl) {
      const a = new Audio(kayitUrl);
      ref.ses = a;
      a.onended = () => { ref.ses = null; setPlaying(false); };
      a.play().then(() => setPlaying(true)).catch(() => { ref.ses = null; setPlaying(false); });
      return;
    }
    if (!webSesiVar()) return;
    ref.durdur = konus(metin, { onBitti: () => { ref.durdur = null; setPlaying(false); } });
    setPlaying(true);
  };
  useEffect(() => () => { if (ref.durdur) ref.durdur(); if (ref.ses) ref.ses.pause(); }, [ref]);
  return { speak, stop, playing, loading: false };
}
