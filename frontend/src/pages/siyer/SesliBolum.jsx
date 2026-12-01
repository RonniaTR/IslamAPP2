import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, Play, Pause, RotateCcw, RotateCw, BookOpen, Headphones, ChevronRight, ChevronLeft,
  Timer, Copy, Check, X, Sparkles, CalendarDays,
} from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { useTx } from '../../i18n';
import { siyerRenk } from './siyerRenk';
import { alfa } from '../../styles/renk';
import { ayet, meal, kaynakVeKunye } from '../../data/kuran';
import { QURAN_PUBLIC } from '../../config/quranAccess';
import { bolumBul, komsuBolum, tahminiSn } from '../../data/siyer/bolumler';
import { ANLATICI } from '../../data/siyer/perdeler';
import { yoneticiMi } from '../../services/yonetici';
import { puanEkle } from '../../services/kazanim';

// 🎙️ SESLİ SİYER — bölüm ekranı (/siyer/sesli/:bid)
//   OKU   : parşömen sayfa; metin, ayet kartları, söz ve hikmet. Ses çalıyorsa o anki paragraf işaretlenir,
//           paragrafa dokununca ses oraya atlar.
//   DİNLE : "Dinle"ye basınca yazı çekilir; karanlık bir sahne kalır. Her parçada ekrana yalnız kısa bir
//           VURGU cümlesi gelir; ayet, söz ve hikmet anlarında kartlar yükselir. Alttaki çizgide parça işaretleri.
//   ZAMANLA (yönetici): dinlerken "Sonraki parça şimdi" ile parça başlangıçlarını işaretler, JSON'u kopyalar.

const OKUMA = "var(--font-okuma, 'Literata'), 'Literata', Georgia, serif";
const BASLIK = "'Playfair Display', Georgia, serif";
const KONUM = 'sesli_siyer_konum';
const TAMAM = 'sesli_siyer_tamam';
const HIZLAR = [0.9, 1, 1.15, 1.3];

const oku = (k, v) => { try { return JSON.parse(localStorage.getItem(k)) || v; } catch { return v; } };
const yaz = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* kota */ } };
const sureYaz = (sn) => { const s = Math.max(0, Math.floor(sn || 0)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

// Gökyüzü: sabit (her açılışta aynı) yıldız noktaları
const rast = (n) => { const v = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return v - Math.floor(v); };
const YILDIZ = Array.from({ length: 54 }, (_, i) => ({
  x: rast(i + 1) * 100, y: rast(i + 101) * 64, b: 0.8 + rast(i + 201) * 1.8, g: rast(i + 301) * 4,
}));

function Sahne({ r, aktif, children }) {
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: `radial-gradient(120% 80% at 50% 0%, ${r.derinAcik} 0%, ${r.derin} 45%, ${r.derinKoyu} 100%)` }}>
      <style>{`
        @keyframes syrPirilti { 0%,100% { opacity: .25 } 50% { opacity: .9 } }
        @keyframes syrSuzul { 0% { transform: translateX(-6%) } 100% { transform: translateX(6%) } }
        @keyframes syrNefes { 0%,100% { transform: scale(1); opacity: .55 } 50% { transform: scale(1.08); opacity: .85 } }
      `}</style>
      {YILDIZ.map((s, i) => (
        <span key={i} style={{ position: 'absolute', left: `${s.x}%`, top: `${s.y}%`, width: s.b, height: s.b, borderRadius: '50%', background: '#FFF6DE', animation: `syrPirilti ${3 + (i % 4)}s ease-in-out ${s.g}s infinite` }} />
      ))}
      {/* hilal ışığı */}
      <div style={{ position: 'absolute', top: '8%', right: '12%', width: 120, height: 120, borderRadius: '50%', background: `radial-gradient(circle, ${alfa(r.altinParlak, 0.35)} 0%, transparent 65%)`, animation: 'syrNefes 9s ease-in-out infinite' }} />
      {/* kum tepeleri */}
      <svg viewBox="0 0 1200 260" preserveAspectRatio="none" style={{ position: 'absolute', left: '-6%', bottom: 0, width: '112%', height: '34%', animation: 'syrSuzul 40s ease-in-out infinite alternate' }} aria-hidden>
        <path d="M0 170 C 160 120 300 150 450 135 C 610 118 720 70 880 96 C 1010 118 1100 150 1200 140 L1200 260 L0 260 Z" fill={alfa('#000000', 0.22)} />
        <path d="M0 200 C 180 170 340 190 520 178 C 700 166 820 140 980 158 C 1080 168 1150 185 1200 182 L1200 260 L0 260 Z" fill={alfa('#000000', 0.34)} />
        <path d="M0 200 C 180 170 340 190 520 178 C 700 166 820 140 980 158 C 1080 168 1150 185 1200 182" fill="none" stroke={alfa(r.altin, 0.35)} strokeWidth="1.2" />
      </svg>
      {/* parça değişince yumuşak bir ışık dalgası */}
      <AnimatePresence>
        <motion.div key={aktif} initial={{ opacity: 0.35, scale: 0.6 }} animate={{ opacity: 0, scale: 1.6 }} transition={{ duration: 2.4, ease: 'easeOut' }}
          style={{ position: 'absolute', left: '50%', top: '42%', width: 420, height: 420, marginLeft: -210, marginTop: -210, borderRadius: '50%', border: `1px solid ${alfa(r.altin, 0.4)}`, pointerEvents: 'none' }} />
      </AnimatePresence>
      {children}
    </div>
  );
}

function AyetKarti({ r, spec, tt, koyu }) {
  const ar = QURAN_PUBLIC ? ayet(spec) : '';
  return (
    <div data-testid="ayet-karti" style={{ borderRadius: 22, padding: '20px 20px 16px', background: koyu ? alfa('#000000', 0.28) : r.kagitNuzul1, border: `1px solid ${alfa(r.altin, koyu ? 0.45 : 0.55)}`, boxShadow: koyu ? `0 20px 60px -20px ${alfa(r.altin, 0.35)}` : 'none' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 10.5, fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', color: koyu ? r.altinParlak : r.kagitAltin }}>
        <Sparkles size={13} /> {tt('Kur’ân-ı Kerîm')}
      </div>
      {ar && <p dir="rtl" lang="ar" style={{ margin: '14px 0 4px', fontFamily: "'Amiri', serif", fontSize: koyu ? 26 : 24, lineHeight: 2, textAlign: 'right', color: koyu ? '#FFF8E6' : r.murekkep }}>{ar}</p>}
      <p style={{ margin: '12px 0 0', fontFamily: OKUMA, fontSize: koyu ? 18 : 16.5, lineHeight: 1.75, color: koyu ? r.derinYazi : r.murekkep }}>{meal(spec)}</p>
      <p style={{ margin: '12px 0 0', fontSize: 11.5, fontWeight: 700, color: koyu ? r.derinSoluk : r.murekkepSoluk }}>{kaynakVeKunye(spec)}</p>
    </div>
  );
}

function SozKarti({ r, p, koyu }) {
  return (
    <figure style={{ margin: 0, borderRadius: 20, padding: '20px 20px 16px', borderInlineStart: `3px solid ${r.altin}`, background: koyu ? alfa('#000000', 0.22) : r.kagit2 }}>
      <blockquote style={{ margin: 0, fontFamily: BASLIK, fontStyle: 'italic', fontSize: koyu ? 22 : 18.5, lineHeight: 1.5, color: koyu ? '#FFF8E6' : r.murekkep }}>“{p.metin}”</blockquote>
      <figcaption style={{ marginTop: 10, fontSize: 12, fontWeight: 700, color: koyu ? r.derinSoluk : r.murekkepSoluk }}>— {p.kim}{p.kaynak ? ` · ${p.kaynak}` : ''}</figcaption>
    </figure>
  );
}

function HikmetKarti({ r, p, tt }) {
  return (
    <div style={{ borderRadius: 20, padding: '18px 20px', background: `linear-gradient(135deg, ${r.derin}, ${r.derinKoyu})`, border: `1px solid ${alfa(r.altin, 0.45)}`, color: r.derinYazi }}>
      <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', color: r.altinParlak }}>{tt('Kalbe Düşen')}</div>
      <p style={{ margin: '8px 0 0', fontFamily: BASLIK, fontSize: 20, lineHeight: 1.45, color: '#FFF8E6' }}>{p.metin}</p>
    </div>
  );
}

function Rozet({ r, children, koyu }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 11px', borderRadius: 999, fontSize: 11.5, fontWeight: 800, background: koyu ? alfa(r.altin, 0.16) : r.kagit2, color: koyu ? r.altinParlak : r.kagitAltin, border: `1px solid ${alfa(r.altin, koyu ? 0.35 : 0.3)}` }}>
      <CalendarDays size={12} /> {children}
    </span>
  );
}

export default function SesliBolum() {
  const { bid } = useParams();
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { user } = useAuth() || {};
  const tt = useTx();
  const r = useMemo(() => siyerRenk(theme), [theme]);
  const b = bolumBul(bid);
  const yonetici = yoneticiMi(user);

  const ses = useRef(null);
  const [caliyor, setCaliyor] = useState(false);
  const [an, setAn] = useState(0);
  const [sure, setSure] = useState(b && b.ses ? b.ses.sure : 0);
  const [hiz, setHiz] = useState(1);
  const [mod, setMod] = useState('oku');
  const [bitti, setBitti] = useState(false);
  const [zamanla, setZamanla] = useState(false);
  const [kopyalandi, setKopyalandi] = useState(false);
  const [ozel, setOzel] = useState(() => (b ? oku(`sesli_zaman_${b.id}`, null) : null));

  const zamanlar = useMemo(() => {
    if (!b) return [];
    const z = yonetici && ozel && ozel.length === b.parcalar.length ? ozel : b.parcalar.map((p) => p.t);
    return z.map((x) => (typeof x === 'number' ? x : null));
  }, [b, ozel, yonetici]);

  const aktif = useMemo(() => {
    let i = 0;
    zamanlar.forEach((t, k) => { if (t != null && an + 0.15 >= t) i = k; });
    return i;
  }, [an, zamanlar]);

  // bölüm değişince sıfırla; kalınan yeri hatırla
  useEffect(() => {
    setMod('oku'); setBitti(false); setCaliyor(false);
    const k = b ? (oku(KONUM, {})[b.id] || 0) : 0;
    setAn(k);
    if (ses.current) { ses.current.pause(); try { ses.current.currentTime = k; } catch { /* yüklenmedi */ } }
    window.scrollTo(0, 0);
  }, [b]);

  // konumu 4 sn'de bir kaydet
  const sonKayit = useRef(0);
  useEffect(() => {
    if (!b || !caliyor || Math.abs(an - sonKayit.current) < 4) return;
    sonKayit.current = an;
    const k = oku(KONUM, {}); k[b.id] = an; yaz(KONUM, k);
  }, [an, caliyor, b]);

  // kilit ekranı / bildirim çubuğu bilgisi
  useEffect(() => {
    if (!b || !('mediaSession' in navigator) || typeof window.MediaMetadata === 'undefined') return;
    try {
      navigator.mediaSession.metadata = new window.MediaMetadata({ title: b.baslik, artist: `${ANLATICI} · ${tt('Sesli Siyer')}`, album: `${b.perde.no} · ${b.perde.baslik}` });
    } catch { /* desteklenmiyor */ }
  }, [b, tt]);

  useEffect(() => { if (ses.current) ses.current.playbackRate = hiz; }, [hiz]);

  const tamamla = useCallback(() => {
    if (!b) return;
    const t = oku(TAMAM, {});
    if (!t[b.id]) { t[b.id] = Date.now(); yaz(TAMAM, t); puanEkle('ilim', 1); }
  }, [b]);

  const oynat = useCallback(() => {
    const a = ses.current;
    if (!a || !b || !b.ses) return;
    if (bitti) { a.currentTime = 0; setBitti(false); }
    a.playbackRate = hiz;
    const s = a.play();
    if (s && s.catch) s.catch(() => setCaliyor(false));
    setMod('dinle');
  }, [b, bitti, hiz]);

  const duraklat = useCallback(() => { if (ses.current) ses.current.pause(); }, []);
  const degistir = useCallback(() => { if (caliyor) duraklat(); else oynat(); }, [caliyor, duraklat, oynat]);
  const sar = useCallback((t) => {
    const a = ses.current; if (!a) return;
    a.currentTime = Math.max(0, Math.min((sure || a.duration || 0) - 0.2, t));
    setAn(a.currentTime); setBitti(false);
  }, [sure]);
  const atla = useCallback((d) => sar((ses.current ? ses.current.currentTime : an) + d), [sar, an]);

  // klavye: boşluk = oynat/duraklat, oklar = ±10 sn, Esc = metne dön
  const kRef = useRef({}); kRef.current = { degistir, atla, mod };
  useEffect(() => {
    const k = (e) => {
      if (e.target && /input|textarea/i.test(e.target.tagName)) return;
      if (e.key === ' ') { e.preventDefault(); kRef.current.degistir(); }
      if (e.key === 'ArrowRight') kRef.current.atla(10);
      if (e.key === 'ArrowLeft') kRef.current.atla(-10);
      if (e.key === 'Escape' && kRef.current.mod === 'dinle') setMod('oku');
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);

  // ── zamanlama aracı (yönetici)
  const isaretle = () => {
    const z = [...zamanlar];
    const sonraki = Math.min(z.length - 1, aktif + 1);
    z[sonraki] = Math.round((ses.current ? ses.current.currentTime : an) * 10) / 10;
    for (let i = sonraki + 1; i < z.length; i += 1) if (z[i] != null && z[i] < z[sonraki]) z[i] = null;
    setOzel(z); yaz(`sesli_zaman_${b.id}`, z);
  };
  const zamanSifirla = () => { setOzel(null); try { localStorage.removeItem(`sesli_zaman_${b.id}`); } catch { /* yok */ } };
  const zamanKopyala = () => {
    const metin = JSON.stringify(zamanlar);
    if (navigator.clipboard) navigator.clipboard.writeText(metin).then(() => { setKopyalandi(true); setTimeout(() => setKopyalandi(false), 1600); }).catch(() => {});
    // eslint-disable-next-line no-console
    console.log(`[sesli-siyer] ${b.id} zamanlar:`, metin);
  };

  if (!b) {
    return (
      <div style={{ minHeight: '60vh', display: 'grid', placeItems: 'center', color: r.ikinci }}>
        <button type="button" onClick={() => navigate('/siyer')} style={{ background: 'none', border: 'none', color: r.vurgu, fontWeight: 800, cursor: 'pointer' }}>{tt('Siyer’e dön')}</button>
      </div>
    );
  }

  const onceki = komsuBolum(b.id, -1);
  const sonraki = komsuBolum(b.id, 1);
  const parca = b.parcalar[aktif];
  const toplam = sure || tahminiSn(b);
  const sesVar = !!b.ses;

  // ── ortak oynatıcı denetimleri
  const yuvarlak = (boy) => ({ width: boy, height: boy, borderRadius: '50%', display: 'grid', placeItems: 'center', border: `1px solid ${alfa('#FFFFFF', 0.14)}`, background: alfa('#FFFFFF', 0.06), color: r.derinYazi, cursor: 'pointer' });
  const cizgi = (
    <div style={{ position: 'relative', height: 26, cursor: 'pointer' }} data-testid="sesli-cizgi"
      onClick={(e) => { const rc = e.currentTarget.getBoundingClientRect(); sar(((e.clientX - rc.left) / rc.width) * toplam); }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 11, height: 4, borderRadius: 4, background: alfa('#FFFFFF', 0.12) }} />
      <div style={{ position: 'absolute', left: 0, top: 11, height: 4, borderRadius: 4, width: `${Math.min(100, (an / toplam) * 100)}%`, background: `linear-gradient(90deg, ${alfa(r.altin, 0.7)}, ${r.altinParlak})` }} />
      {zamanlar.map((t, i) => t != null && i > 0 && (
        <span key={i} title={b.parcalar[i].tip} style={{ position: 'absolute', top: b.parcalar[i].tip === 'anlatim' ? 9 : 6, left: `${(t / toplam) * 100}%`, width: b.parcalar[i].tip === 'anlatim' ? 2 : 6, height: b.parcalar[i].tip === 'anlatim' ? 8 : 14, marginLeft: b.parcalar[i].tip === 'anlatim' ? -1 : -3, borderRadius: 3, background: b.parcalar[i].tip === 'anlatim' ? alfa('#FFFFFF', 0.35) : r.altinParlak }} />
      ))}
    </div>
  );

  // ─────────────────────────────── DİNLE: sahne
  const dinle = (
    <motion.div key="dinle" data-testid="sesli-sahne" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}
      style={{ position: 'fixed', inset: 0, zIndex: 300, color: r.derinYazi }}>
      <Sahne r={r} aktif={aktif}>
        <div style={{ position: 'relative', height: '100%', display: 'flex', flexDirection: 'column', padding: 'max(14px, env(safe-area-inset-top)) 18px max(18px, env(safe-area-inset-bottom))', maxWidth: 760, margin: '0 auto' }}>
          {/* üst */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button type="button" onClick={() => setMod('oku')} data-testid="metne-don" aria-label={tt('Metni göster')} style={{ ...yuvarlak(40) }}><BookOpen size={17} /></button>
            <div style={{ flex: 1, minWidth: 0, textAlign: 'center' }}>
              <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: '0.16em', textTransform: 'uppercase', color: alfa(r.altinParlak, 0.85) }}>{b.perde.no} · {tt('Bölüm')} {b.no}</div>
              <div dir="auto" style={{ marginTop: 3, fontFamily: BASLIK, fontSize: 15, color: alfa('#FFFFFF', 0.82), overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{b.baslik}</div>
            </div>
            {yonetici
              ? <button type="button" onClick={() => setZamanla((z) => !z)} aria-label={tt('Zamanla')} data-testid="zamanla" style={{ ...yuvarlak(40), background: zamanla ? alfa(r.altin, 0.3) : alfa('#FFFFFF', 0.06) }}><Timer size={17} /></button>
              : <span style={{ width: 40 }} />}
          </div>

          {/* orta: o anın kartı */}
          <div style={{ flex: 1, display: 'grid', placeItems: 'center', padding: '18px 0' }}>
            <AnimatePresence mode="wait">
              <motion.div key={aktif} data-testid={`an-${parca.tip}`}
                initial={{ opacity: 0, y: 26, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -18, filter: 'blur(6px)' }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                style={{ width: '100%', maxWidth: parca.tip === 'anlatim' ? 620 : 560, textAlign: parca.tip === 'anlatim' ? 'center' : 'start' }}>
                {parca.tip === 'anlatim' && (
                  <>
                    {parca.rozet && <div style={{ marginBottom: 18 }}><Rozet r={r} koyu>{parca.rozet}</Rozet></div>}
                    <p dir="auto" style={{ margin: 0, fontFamily: BASLIK, fontSize: 'clamp(24px, 5.4vw, 38px)', lineHeight: 1.3, fontWeight: 600, color: '#FFF8E6', textShadow: `0 4px 30px ${alfa(r.altin, 0.25)}` }}>
                      {parca.vurgu || ''}
                    </p>
                    <div style={{ margin: '22px auto 0', width: 56, height: 1, background: alfa(r.altin, 0.6) }} />
                  </>
                )}
                {parca.tip === 'ayet' && <AyetKarti r={r} spec={parca.ref} tt={tt} koyu />}
                {parca.tip === 'soz' && <SozKarti r={r} p={parca} koyu />}
                {parca.tip === 'hikmet' && <HikmetKarti r={r} p={parca} tt={tt} />}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* bitti: sonraki bölüm */}
          {bitti && sonraki && (
            <button type="button" onClick={() => navigate(`/siyer/sesli/${sonraki.id}`)} data-testid="sonraki-bolum"
              style={{ alignSelf: 'center', marginBottom: 14, display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 16px', borderRadius: 999, border: `1px solid ${alfa(r.altin, 0.5)}`, background: alfa(r.altin, 0.16), color: r.altinParlak, fontWeight: 800, cursor: 'pointer' }}>
              {tt('Sonraki bölüm')}: <span dir="auto" style={{ color: '#FFF8E6' }}>{sonraki.baslik}</span> <ChevronRight size={16} />
            </button>
          )}

          {/* zamanlama paneli */}
          {zamanla && yonetici && (
            <div data-testid="zamanla-panel" style={{ marginBottom: 12, padding: 12, borderRadius: 16, background: alfa('#000000', 0.4), border: `1px dashed ${alfa(r.altin, 0.5)}`, fontSize: 12.5 }}>
              <div style={{ marginBottom: 8, color: r.derinSoluk }}>
                {tt('Şu an')}: <strong style={{ color: '#fff' }}>{aktif + 1}/{b.parcalar.length}</strong> · {sureYaz(an)} — {tt('sonraki parça başladığı an düğmeye bas.')}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <button type="button" onClick={isaretle} style={{ padding: '8px 12px', borderRadius: 10, border: 'none', background: r.altin, color: '#1a1405', fontWeight: 800, cursor: 'pointer' }}>{tt('Sonraki parça şimdi')} ({Math.min(b.parcalar.length, aktif + 2)})</button>
                <button type="button" onClick={zamanKopyala} style={{ padding: '8px 12px', borderRadius: 10, border: `1px solid ${alfa('#fff', 0.2)}`, background: 'transparent', color: '#fff', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', gap: 6, alignItems: 'center' }}>{kopyalandi ? <Check size={14} /> : <Copy size={14} />} {tt('Zamanları kopyala')}</button>
                <button type="button" onClick={zamanSifirla} style={{ padding: '8px 12px', borderRadius: 10, border: `1px solid ${alfa('#fff', 0.2)}`, background: 'transparent', color: '#fff', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', gap: 6, alignItems: 'center' }}><X size={14} /> {tt('Sıfırla')}</button>
              </div>
            </div>
          )}

          {/* alt denetimler */}
          <div style={{ padding: '10px 6px 0' }}>
            {cizgi}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, fontFamily: 'ui-monospace, Menlo, monospace', color: r.derinSoluk }}>
              <span>{sureYaz(an)}</span><span>{sureYaz(toplam)}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, marginTop: 8 }}>
              <button type="button" onClick={() => setHiz((h) => HIZLAR[(HIZLAR.indexOf(h) + 1) % HIZLAR.length])} aria-label={tt('Hız')} data-testid="hiz"
                style={{ ...yuvarlak(44), fontSize: 12, fontWeight: 800 }}>{hiz}×</button>
              <button type="button" onClick={() => atla(-10)} aria-label={tt('10 sn geri')} style={yuvarlak(48)}><RotateCcw size={18} /></button>
              <button type="button" onClick={degistir} data-testid="sesli-oynat" aria-label={caliyor ? tt('Duraklat') : tt('Dinle')}
                style={{ width: 74, height: 74, borderRadius: '50%', display: 'grid', placeItems: 'center', border: 'none', cursor: 'pointer', background: `linear-gradient(135deg, ${r.altinParlak}, ${r.altin})`, color: '#1a1405', boxShadow: `0 10px 40px -8px ${alfa(r.altin, 0.6)}` }}>
                {caliyor ? <Pause size={30} fill="currentColor" /> : <Play size={30} fill="currentColor" style={{ marginLeft: 4 }} />}
              </button>
              <button type="button" onClick={() => atla(10)} aria-label={tt('10 sn ileri')} style={yuvarlak(48)}><RotateCw size={18} /></button>
              <button type="button" onClick={() => setMod('oku')} aria-label={tt('Metni göster')} style={yuvarlak(44)}><BookOpen size={17} /></button>
            </div>
            <p style={{ margin: '12px 0 0', textAlign: 'center', fontSize: 10.5, color: alfa('#FFFFFF', 0.45) }}>
              {tt('Anlatım')}: {ANLATICI} · {tt('yapay zekâ ile üretilmiş ses')}
            </p>
          </div>
        </div>
      </Sahne>
    </motion.div>
  );

  // ─────────────────────────────── OKU: parşömen
  const paragraflar = (p, i) => {
    const sec = sesVar && (caliyor || an > 0) && i === aktif;
    const tikla = sesVar && zamanlar[i] != null ? () => sar(zamanlar[i]) : undefined;
    const kutu = {
      position: 'relative', margin: '0 -12px', padding: '8px 12px', borderRadius: 14, cursor: tikla ? 'pointer' : 'default',
      background: sec ? alfa(r.altin, 0.1) : 'transparent', transition: 'background .4s',
      boxShadow: sec ? `inset 3px 0 0 ${r.kagitAltin}` : 'none',
    };
    if (p.tip === 'anlatim') {
      return (
        <div key={i} data-parca={i} onClick={tikla} style={kutu}>
          {p.rozet && <div style={{ marginBottom: 10 }}><Rozet r={r}>{p.rozet}</Rozet></div>}
          {p.metin.split('\n').map((s, k) => (
            <p key={k} className={i === 0 && k === 0 ? 'syr-ilk' : undefined} style={{ margin: k ? '12px 0 0' : 0, fontFamily: OKUMA, fontSize: 17.5, lineHeight: 1.9, color: alfa(r.murekkep, 0.95), '--syr-ilk': r.derin }}>{s}</p>
          ))}
          {p.dipnot && <p style={{ margin: '8px 0 0', fontSize: 12, color: r.murekkepSoluk }}>{tt('Kaynak')}: {p.dipnot}</p>}
        </div>
      );
    }
    return (
      <div key={i} data-parca={i} onClick={tikla} style={{ ...kutu, background: 'transparent', boxShadow: 'none', padding: '6px 12px' }}>
        {p.tip === 'ayet' && <AyetKarti r={r} spec={p.ref} tt={tt} />}
        {p.tip === 'soz' && <SozKarti r={r} p={p} />}
        {p.tip === 'hikmet' && <HikmetKarti r={r} p={p} tt={tt} />}
      </div>
    );
  };

  const okuEkrani = (
    <div data-testid="sesli-bolum" style={{ minHeight: '100vh', background: r.zemin, color: r.metin, paddingBottom: 'calc(var(--alt-bosluk, 96px) + 90px)' }}>
      <div style={{ maxWidth: 760, margin: '0 auto', padding: '16px 16px 0' }}>
        <button type="button" onClick={() => navigate('/siyer')} data-testid="sesli-geri" style={{ display: 'inline-flex', alignItems: 'center', gap: 7, background: 'none', border: 'none', color: r.ikinci, fontSize: 13, fontWeight: 700, cursor: 'pointer', padding: '6px 2px' }}>
          <ArrowLeft size={17} /> {tt('Siyer-i Nebî')}
        </button>

        {/* kapak */}
        <section style={{ position: 'relative', marginTop: 10, borderRadius: 28, overflow: 'hidden', minHeight: 250, border: `1px solid ${alfa(r.altin, 0.4)}`, boxShadow: r.hale }}>
          <Sahne r={r} aktif={-1}>
            <div style={{ position: 'relative', padding: '26px 22px 22px', display: 'flex', flexDirection: 'column', minHeight: 250, color: r.derinYazi }}>
              <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: '0.16em', textTransform: 'uppercase', color: r.altinParlak }}>{b.perde.no} · {b.perde.baslik}</div>
              <div style={{ marginTop: 6, fontSize: 12, fontWeight: 700, color: r.derinSoluk }}>{tt('Bölüm')} {b.no} · {sureYaz(toplam)}</div>
              <h1 dir="auto" style={{ margin: '12px 0 0', fontFamily: BASLIK, fontSize: 'clamp(28px, 6vw, 40px)', lineHeight: 1.12, fontWeight: 700, color: '#FFF8E6' }}>{b.baslik}</h1>
              <div style={{ flex: 1 }} />
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 18, flexWrap: 'wrap' }}>
                {sesVar ? (
                  <button type="button" onClick={oynat} data-testid="dinle-basla"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 10, height: 50, padding: '0 22px 0 8px', borderRadius: 999, border: 'none', cursor: 'pointer', background: `linear-gradient(135deg, ${r.altinParlak}, ${r.altin})`, color: '#1a1405', fontWeight: 800, fontSize: 15, boxShadow: `0 10px 34px -10px ${alfa(r.altin, 0.7)}` }}>
                    <span style={{ width: 36, height: 36, borderRadius: '50%', display: 'grid', placeItems: 'center', background: alfa('#1a1405', 0.12) }}><Headphones size={18} /></span>
                    {an > 3 && !bitti ? `${tt('Devam et')} · ${sureYaz(an)}` : tt('Dinle')}
                  </button>
                ) : (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 44, padding: '0 16px', borderRadius: 999, background: alfa('#FFFFFF', 0.08), border: `1px solid ${alfa('#FFFFFF', 0.16)}`, fontSize: 13, fontWeight: 700, color: r.derinSoluk }}>
                    <Headphones size={16} /> {tt('Seslendirmesi yakında')}
                  </span>
                )}
                <span style={{ fontSize: 12, color: r.derinSoluk }}>{tt('ya da aşağıdan oku')}</span>
              </div>
            </div>
          </Sahne>
        </section>

        {/* metin */}
        <article lang="tr" style={{ marginTop: 18, borderRadius: 26, background: r.kagit, color: r.murekkep, padding: '26px 22px 22px', border: `1px solid ${r.kagitCizgi}`, display: 'grid', gap: 16 }}>
          {b.parcalar.map(paragraflar)}
          <div style={{ borderTop: `1px solid ${r.kagitCizgi}`, paddingTop: 14, fontSize: 12, lineHeight: 1.7, color: r.murekkepSoluk }}>
            <strong>{tt('Kaynaklar')}:</strong> {b.kaynaklar.join(' · ')}
            <br />{tt('Olaylar bu kaynaklardan alınmıştır; anlatım uygulamaya özgüdür.')}
          </div>
        </article>

        {/* önceki / sonraki */}
        <nav style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 14 }}>
          {[onceki, sonraki].map((x, k) => (x ? (
            <button key={x.id} type="button" onClick={() => navigate(`/siyer/sesli/${x.id}`)}
              style={{ textAlign: k ? 'end' : 'start', padding: '12px 14px', borderRadius: 16, border: `1px solid ${r.kenar}`, background: r.kart, color: r.metin, cursor: 'pointer', gridColumn: k ? 2 : 1 }}>
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: k ? 'flex-end' : 'flex-start', gap: 4, fontSize: 11, fontWeight: 800, color: r.altinYazi }}>
                {!k && <ChevronLeft size={14} />}{k ? tt('Sonraki') : tt('Önceki')}{k ? <ChevronRight size={14} /> : null}
              </span>
              <span dir="auto" style={{ display: 'block', marginTop: 3, fontFamily: BASLIK, fontSize: 14.5, fontWeight: 700 }}>{x.baslik}</span>
            </button>
          ) : <span key={k} />))}
        </nav>
      </div>

      {/* mini oynatıcı: metindeyken ses sürüyorsa */}
      {sesVar && (caliyor || an > 0) && !bitti && (
        <div data-testid="mini-sesli" style={{ position: 'fixed', left: 0, right: 0, bottom: 'calc(var(--alt-bosluk, 96px) + 8px)', zIndex: 120, display: 'flex', justifyContent: 'center', padding: '0 12px' }}>
          <div style={{ width: '100%', maxWidth: 560, display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 18, background: alfa(r.derinKoyu, 0.94), border: `1px solid ${alfa(r.altin, 0.35)}`, backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', color: r.derinYazi }}>
            <button type="button" onClick={degistir} aria-label={caliyor ? tt('Duraklat') : tt('Dinle')} style={{ width: 40, height: 40, borderRadius: '50%', border: 'none', display: 'grid', placeItems: 'center', background: r.altin, color: '#1a1405', cursor: 'pointer' }}>
              {caliyor ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" style={{ marginLeft: 2 }} />}
            </button>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 12, fontWeight: 800, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{b.baslik}</div>
              <div style={{ marginTop: 5, height: 3, borderRadius: 3, background: alfa('#FFFFFF', 0.15) }}>
                <div style={{ height: '100%', width: `${(an / toplam) * 100}%`, borderRadius: 3, background: r.altinParlak }} />
              </div>
            </div>
            <button type="button" onClick={() => setMod('dinle')} style={{ padding: '8px 12px', borderRadius: 12, border: `1px solid ${alfa(r.altin, 0.4)}`, background: 'transparent', color: r.altinParlak, fontSize: 12, fontWeight: 800, cursor: 'pointer' }}>{tt('Sahne')}</button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {sesVar && (
        <audio ref={ses} src={b.ses.url} preload="metadata"
          onPlay={() => setCaliyor(true)} onPause={() => setCaliyor(false)}
          onTimeUpdate={(e) => setAn(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => { if (e.currentTarget.duration && Number.isFinite(e.currentTarget.duration)) setSure(e.currentTarget.duration); const k = oku(KONUM, {})[b.id]; if (k) e.currentTarget.currentTime = k; }}
          onEnded={() => { setCaliyor(false); setBitti(true); tamamla(); const k = oku(KONUM, {}); delete k[b.id]; yaz(KONUM, k); }} />
      )}
      {okuEkrani}
      <AnimatePresence>{mod === 'dinle' && dinle}</AnimatePresence>
    </>
  );
}
