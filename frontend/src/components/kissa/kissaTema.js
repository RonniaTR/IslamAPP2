import { useEffect, useRef, useState } from 'react';

// 🎨 KISSA TEMA PAKETİ + derinlik (eğim) + dinleme kaydı
// Tema; liste zeminini, kart çerçevesini ve resimlerin üzerindeki renk tonunu birlikte değiştirir.
// Ton bir katman olarak bindirilir (mix-blend), resimlere filtre uygulanmaz → kasmaz.

export const KISSA_ANLATICI = 'Melike Dursun';

export const KISSA_TEMALARI = {
  altin: {
    id: 'altin', ad: 'Altın Saat', emoji: '🌅', aciklama: 'Sıcak ikindi ışığı, renkli raflar',
    ton: { background: 'linear-gradient(180deg, rgba(255,200,120,0.10), rgba(255,150,80,0.16))', mixBlendMode: 'soft-light' },
    vurgu: '#f6d48a', vurguKoyu: '#b8893a', cerceve: false, yildiz: false,
  },
  gece: {
    id: 'gece', ad: 'Gece Masalı', emoji: '🌙', aciklama: 'Lacivert gece, yıldızlar, sinema',
    ton: { background: 'linear-gradient(180deg, rgba(40,52,140,0.55) 0%, rgba(30,30,90,0.35) 55%, rgba(60,40,90,0.3) 100%)', mixBlendMode: 'multiply' },
    isik: { background: 'radial-gradient(60% 40% at 50% 70%, rgba(255,200,120,0.22), transparent 70%)', mixBlendMode: 'screen' },
    vurgu: '#c7d2fe', vurguKoyu: '#818cf8', cerceve: false, yildiz: true,
    zemin: { bg: '#0b0d24', yuzey: 'rgba(255,255,255,0.06)', kenar: 'rgba(165,180,252,0.18)', yazi: '#eef0ff', ikincil: 'rgba(224,231,255,0.68)', koyu: true },
  },
  minyatur: {
    id: 'minyatur', ad: 'Minyatür', emoji: '📜', aciklama: 'Kâğıt, tezhip çerçeve, eski kitap',
    ton: { background: 'linear-gradient(180deg, rgba(196,150,80,0.38), rgba(150,100,50,0.32))', mixBlendMode: 'color' },
    isik: { background: 'radial-gradient(80% 70% at 50% 45%, transparent 55%, rgba(90,60,20,0.35) 100%)', mixBlendMode: 'multiply' },
    vurgu: '#e8c27a', vurguKoyu: '#9a6b22', cerceve: true, yildiz: false,
    zemin: { bg: '#f1e4c8', yuzey: '#f8eedb', kenar: 'rgba(154,107,34,0.32)', yazi: '#3a2a14', ikincil: 'rgba(58,42,20,0.66)', koyu: false, kagit: true },
  },
};
const TEMA_KEY = 'kissa_tema';
const okuTema = () => { try { return KISSA_TEMALARI[localStorage.getItem(TEMA_KEY)] ? localStorage.getItem(TEMA_KEY) : 'altin'; } catch { return 'altin'; } };

export function useKissaTema() {
  const [id, setId] = useState(okuTema);
  useEffect(() => {
    const d = () => setId(okuTema());
    window.addEventListener('kissa-tema', d);
    return () => window.removeEventListener('kissa-tema', d);
  }, []);
  const sec = (yeni) => { try { localStorage.setItem(TEMA_KEY, yeni); } catch { /* özel mod */ } setId(yeni); window.dispatchEvent(new Event('kissa-tema')); };
  return [KISSA_TEMALARI[id] || KISSA_TEMALARI.altin, sec];
}

// ── Dinleme kaydı: kaldığın yer + dinlenenler ──
const KONUM_KEY = 'kissa_konum';
const DINLENEN_KEY = 'kissa_dinlenen';
const oku = (k, v) => { try { return JSON.parse(localStorage.getItem(k)) ?? v; } catch { return v; } };
const yaz = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* yok */ } window.dispatchEvent(new Event('kissa-dinleme')); };
export const konumOku = (id) => oku(KONUM_KEY, {})[id] || 0;
export const konumYaz = (id, s) => { const k = oku(KONUM_KEY, {}); if (s > 0) k[id] = Math.round(s); else delete k[id]; yaz(KONUM_KEY, k); };
export const dinlendiIsaretle = (id) => { const l = oku(DINLENEN_KEY, []); if (!l.includes(id)) yaz(DINLENEN_KEY, [...l, id]); konumYaz(id, 0); };
export function useDinleme() {
  const al = () => ({ konum: oku(KONUM_KEY, {}), dinlenen: oku(DINLENEN_KEY, []) });
  const [d, setD] = useState(al);
  useEffect(() => { const f = () => setD(al()); window.addEventListener('kissa-dinleme', f); window.addEventListener('storage', f); return () => { window.removeEventListener('kissa-dinleme', f); window.removeEventListener('storage', f); }; }, []);
  return d;
}

// ── Derinlik: fare / parmak / telefon eğimi → --ex, --ey (−1…1) ──
const azHareket = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
let gyroIzni = null; // null: sorulmadı, true/false
export async function egimIzniIste() {
  try {
    const D = window.DeviceOrientationEvent;
    if (D && typeof D.requestPermission === 'function') { gyroIzni = (await D.requestPermission()) === 'granted'; }
    else gyroIzni = !!D;
  } catch { gyroIzni = false; }
  window.dispatchEvent(new Event('kissa-egim'));
  return gyroIzni;
}
export const egimDestekli = () => typeof window !== 'undefined' && 'DeviceOrientationEvent' in window;
export const egimIzinGerekli = () => { try { return typeof window.DeviceOrientationEvent?.requestPermission === 'function' && gyroIzni !== true; } catch { return false; } };

/** Öğenin üstüne --ex/--ey yazar; yumuşatılmış (lerp), rAF ile, React durumu yok. */
export function useEgim(ref, { aktif = true, guc = 1 } = {}) {
  const hedef = useRef({ x: 0, y: 0 });
  const an = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el || !aktif || azHareket()) return undefined;
    let raf = 0;
    const dongu = () => {
      const a = an.current, h = hedef.current;
      a.x += (h.x - a.x) * 0.08; a.y += (h.y - a.y) * 0.08;
      el.style.setProperty('--ex', (a.x * guc).toFixed(3));
      el.style.setProperty('--ey', (a.y * guc).toFixed(3));
      raf = Math.abs(h.x - a.x) + Math.abs(h.y - a.y) > 0.002 ? requestAnimationFrame(dongu) : 0;
    };
    const iste = () => { if (!raf) raf = requestAnimationFrame(dongu); };
    const fare = (e) => {
      if (e.pointerType === 'touch') return;
      const r = el.getBoundingClientRect();
      hedef.current = { x: Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1)), y: Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1)) };
      iste();
    };
    const birak = () => { hedef.current = { x: 0, y: 0 }; iste(); };
    let taban = null;
    const yon = (e) => {
      if (e.beta == null || e.gamma == null) return;
      if (!taban) taban = { b: e.beta, g: e.gamma };
      hedef.current = { x: Math.max(-1, Math.min(1, (e.gamma - taban.g) / 22)), y: Math.max(-1, Math.min(1, (e.beta - taban.b) / 22)) };
      iste();
    };
    el.addEventListener('pointermove', fare); el.addEventListener('pointerleave', birak);
    const gyroAc = () => { if (gyroIzni !== false) window.addEventListener('deviceorientation', yon); };
    gyroAc();
    const izin = () => { window.removeEventListener('deviceorientation', yon); taban = null; gyroAc(); };
    window.addEventListener('kissa-egim', izin);
    return () => { cancelAnimationFrame(raf); el.removeEventListener('pointermove', fare); el.removeEventListener('pointerleave', birak); window.removeEventListener('deviceorientation', yon); window.removeEventListener('kissa-egim', izin); };
  }, [ref, aktif, guc]);
}
