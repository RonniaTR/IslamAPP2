import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, Play, Pause, RotateCcw, RotateCw, BookOpen, Headphones, ChevronRight, ChevronLeft,
  Timer, Copy, Check, X, Sparkles, CalendarDays, Music2, VolumeX, Subtitles, List, Moon, Share2, Award,
} from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { useTx } from '../../i18n';
import { siyerRenk } from './siyerRenk';
import { alfa } from '../../styles/renk';
import { ayet, meal, kaynakVeKunye } from '../../data/kuran';
import { QURAN_PUBLIC } from '../../config/quranAccess';
import { bolumBul, komsuBolum, tahminiSn, ANLATICI } from '../../data/siyer/bolumler';
import HayalPerdesi, { HayalDefs, Tomar, PerdeIsigi, SahneCizim, STATIK_CSS } from './hayal/HayalPerdesi';
import { sahneAl } from './hayal/sahneler';
import { HAYAL_CSS } from './hayal/siluet';
import PerdeTesti from './PerdeTesti';
import * as perdeMuzik from '../../services/perdeMuzik';
import { yoneticiMi } from '../../services/yonetici';
import { puanEkle } from '../../services/kazanim';

// 🎙️ SESLİ SİYER — bölüm ekranı (/siyer/sesli/:bid)
//   OKU   : parşömen sayfa; ayarlanabilir yazı boyutu (A-/A+), ayet/söz/hikmet kartları, dokunarak sese atlama.
//   DİNLE : Hayal Perdesi; sinematik tarih mührü & vurgu cümlesi, isteğe bağlı canlı altyazı (CC),
//           bölüm içi sahne seçici, atmosfer müzik mikseri, uyku zamanlayıcısı, kilit ekranı (MediaSession),
//           ve bölüm sonu kapanış/paylaşım/tefekkür testi (+50 XP) ekranı.

const OKUMA = "var(--font-okuma, 'Literata'), 'Literata', Georgia, serif";
const BASLIK = "'Playfair Display', Georgia, serif";
const KONUM = 'sesli_siyer_konum';
const TAMAM = 'sesli_siyer_tamam';
const FONT_KEY = 'sesli_siyer_font';
const HIZLAR = [0.9, 1, 1.15, 1.3];
const UYKU_SECENEK = [
  { id: 0, ad: 'Kapalı' },
  { id: -1, ad: 'Bölüm sonu' },
  { id: 5, ad: '5 dk' },
  { id: 15, ad: '15 dk' },
  { id: 30, ad: '30 dk' },
];
const RUH_AD = { huzur: 'Huzur', gizem: 'Gizem', gerilim: 'Gerilim', nur: 'Nur', col: 'Çöl' };

const oku = (k, v) => { try { return JSON.parse(localStorage.getItem(k)) || v; } catch { return v; } };
const yaz = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* kota */ } };
const sureYaz = (sn) => { const s = Math.max(0, Math.floor(sn || 0)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

/** Kapak: küçük bir Hayal Perdesi (koyu örtülü) */
function Sahne({ sahne = 'acilis', children }) {
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#0b0602' }}>
      <PerdeIsigi isik={sahneAl(sahne).isik} statik />
      <SahneCizim id={sahne} sure={60} statik />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(10,5,0,.22), rgba(10,5,0,.82))' }} />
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
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 11px', borderRadius: 999, fontSize: 11.5, fontWeight: 800, background: koyu ? 'rgba(20,11,4,0.72)' : r.kagit2, color: koyu ? '#FFE3A3' : r.kagitAltin, border: `1px solid ${alfa(r.altin, koyu ? 0.48 : 0.3)}`, backdropFilter: koyu ? 'blur(6px)' : undefined }}>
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
  const [paylasildi, setPaylasildi] = useState(false);
  const [ozel, setOzel] = useState(() => (b ? oku(`sesli_zaman_${b.id}`, null) : null));
  const [muzik, setMuzik] = useState(() => perdeMuzik.durum());
  const [altyazi, setAltyazi] = useState(false);
  const [acikPanel, setAcikPanel] = useState(null); // 'mikser' | 'sahneler' | 'uyku' | null
  const [uykuDk, setUykuDk] = useState(0); // 0 kapalı, -1 bölüm sonu, >0 dakika
  const [uykuKalan, setUykuKalan] = useState(0);
  const [fontBoy, setFontBoy] = useState(() => {
    const v = Number(oku(FONT_KEY, 17.5));
    return Number.isFinite(v) ? Math.min(22, Math.max(15, v)) : 17.5;
  });
  const [testAcik, setTestAcik] = useState(false);
  const perdeRef = useRef(null);
  const sonKayit = useRef(0);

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

  // bölüm değişince sıfırla; kalınan yeri ve yeni bölüm süresini/zamanlarını hatırla
  useEffect(() => {
    setMod('oku'); setBitti(false); setCaliyor(false); setAcikPanel(null);
    const k = b ? (oku(KONUM, {})[b.id] || 0) : 0;
    setAn(k);
    sonKayit.current = k;
    setSure(b && b.ses ? b.ses.sure : 0);
    setOzel(b ? oku(`sesli_zaman_${b.id}`, null) : null);
    if (ses.current) { ses.current.pause(); try { ses.current.currentTime = k; } catch { /* yüklenmedi */ } }
    window.scrollTo(0, 0);
  }, [b]);

  // konumu 4 sn'de bir kaydet
  useEffect(() => {
    if (!b || !caliyor || Math.abs(an - sonKayit.current) < 4) return;
    sonKayit.current = an;
    const k = oku(KONUM, {}); k[b.id] = an; yaz(KONUM, k); yaz('sesli_siyer_son', b.id);
  }, [an, caliyor, b]);

  useEffect(() => { if (ses.current) ses.current.playbackRate = hiz; }, [hiz]);

  // Uyku zamanlayıcısı geri sayımı
  useEffect(() => {
    if (uykuDk <= 0 || !caliyor) return undefined;
    const id = setInterval(() => {
      setUykuKalan((k) => {
        if (k <= 1) {
          if (ses.current) ses.current.pause();
          setUykuDk(0);
          return 0;
        }
        return k - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [uykuDk, caliyor]);

  const uykuSec = (dkVal) => {
    setUykuDk(dkVal);
    setUykuKalan(dkVal > 0 ? dkVal * 60 : 0);
    setAcikPanel(null);
  };

  const tamamla = useCallback(() => {
    if (!b) return;
    const t = oku(TAMAM, {});
    if (!t[b.id]) { t[b.id] = Date.now(); yaz(TAMAM, t); puanEkle('ilim', 1); }
  }, [b]);

  const oynat = useCallback(() => {
    const a = ses.current;
    if (!a || !b || !b.ses) return;
    if (bitti) { a.currentTime = 0; setBitti(false); }
    perdeMuzik.sesBagla(a);
    a.playbackRate = hiz;
    const s = a.play();
    if (s && s.catch) s.catch(() => setCaliyor(false));
    setMod('dinle');
  }, [b, bitti, hiz]);

  const duraklat = useCallback(() => { if (ses.current) ses.current.pause(); }, []);

  // Müzik: anlatım çalarken o sahnenin ruhuna göre; durunca susar
  const aktifSahne = b ? ((b.parcalar[aktif] && b.parcalar[aktif].sahne) || b.perde.sahne || 'acilis') : 'acilis';
  const aktifRuh = sahneAl(aktifSahne).ruh;
  useEffect(() => {
    if (caliyor) perdeMuzik.ruh(aktifRuh); else perdeMuzik.durdur();
  }, [caliyor, aktifRuh]);
  useEffect(() => () => perdeMuzik.durdur(), []);

  // Perde, anlatıcının sesiyle nefes alır
  useEffect(() => {
    if (mod !== 'dinle') return undefined;
    let id = 0;
    const dongu = () => {
      if (perdeRef.current) perdeRef.current.style.setProperty('--nefes', perdeMuzik.nefesOku().toFixed(3));
      id = requestAnimationFrame(dongu);
    };
    id = requestAnimationFrame(dongu);
    return () => cancelAnimationFrame(id);
  }, [mod]);

  const degistir = useCallback(() => { if (caliyor) duraklat(); else oynat(); }, [caliyor, duraklat, oynat]);
  const sar = useCallback((t) => {
    const a = ses.current; if (!a) return;
    a.currentTime = Math.max(0, Math.min((sure || a.duration || 0) - 0.2, t));
    setAn(a.currentTime); setBitti(false);
  }, [sure]);
  const atla = useCallback((d) => sar((ses.current ? ses.current.currentTime : an) + d), [sar, an]);

  const onceki = b ? komsuBolum(b.id, -1) : null;
  const sonraki = b ? komsuBolum(b.id, 1) : null;

  // Kilit ekranı ve kulaklık kontrolleri (MediaSession tam entegrasyon)
  useEffect(() => {
    if (!b || !('mediaSession' in navigator)) return undefined;
    try {
      if (typeof window.MediaMetadata !== 'undefined') {
        navigator.mediaSession.metadata = new window.MediaMetadata({
          title: b.baslik,
          artist: `${ANLATICI} · ${tt('Sesli Siyer')}`,
          album: `${b.perde.no} · ${b.perde.baslik}`,
        });
      }
      navigator.mediaSession.setActionHandler('play', () => oynat());
      navigator.mediaSession.setActionHandler('pause', () => duraklat());
      navigator.mediaSession.setActionHandler('seekbackward', () => atla(-10));
      navigator.mediaSession.setActionHandler('seekforward', () => atla(10));
      navigator.mediaSession.setActionHandler('seekto', (d) => { if (d && typeof d.seekTime === 'number') sar(d.seekTime); });
      navigator.mediaSession.setActionHandler('previoustrack', onceki ? () => navigate(`/siyer/sesli/${onceki.id}`) : null);
      navigator.mediaSession.setActionHandler('nexttrack', sonraki ? () => navigate(`/siyer/sesli/${sonraki.id}`) : null);
    } catch { /* desteklenmiyor */ }
    return () => {
      try {
        ['play', 'pause', 'seekbackward', 'seekforward', 'seekto', 'previoustrack', 'nexttrack'].forEach((a) => {
          navigator.mediaSession.setActionHandler(a, null);
        });
      } catch { /* yok */ }
    };
  }, [b, tt, oynat, duraklat, atla, sar, onceki, sonraki, navigate]);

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
    const sonrakiIdx = Math.min(z.length - 1, aktif + 1);
    z[sonrakiIdx] = Math.round((ses.current ? ses.current.currentTime : an) * 10) / 10;
    for (let i = sonrakiIdx + 1; i < z.length; i += 1) if (z[i] != null && z[i] < z[sonrakiIdx]) z[i] = null;
    setOzel(z); yaz(`sesli_zaman_${b.id}`, z);
  };
  const zamanSifirla = () => { setOzel(null); try { localStorage.removeItem(`sesli_zaman_${b.id}`); } catch { /* yok */ } };
  const zamanKopyala = () => {
    const metin = JSON.stringify(zamanlar);
    if (navigator.clipboard) navigator.clipboard.writeText(metin).then(() => { setKopyalandi(true); setTimeout(() => setKopyalandi(false), 1600); }).catch(() => {});
  };

  const fontDegistir = (d) => {
    setFontBoy((f) => {
      const y = Math.min(22, Math.max(15, +(f + d).toFixed(1)));
      yaz(FONT_KEY, y);
      return y;
    });
  };

  if (!b) {
    return (
      <div style={{ minHeight: '60vh', display: 'grid', placeItems: 'center', color: r.ikinci }}>
        <button type="button" onClick={() => navigate('/siyer')} style={{ background: 'none', border: 'none', color: r.vurgu, fontWeight: 800, cursor: 'pointer' }}>{tt('Siyer’e dön')}</button>
      </div>
    );
  }

  const parca = b.parcalar[aktif];
  const toplam = sure || tahminiSn(b);
  const sesVar = !!b.ses;
  const hikmetParca = b.parcalar.find((p) => p.tip === 'hikmet');
  const perdeObj = { ...b.perde, testler: ['mekke-oncesi'] };

  const hikmetPaylas = async () => {
    const metin = `“${(hikmetParca && hikmetParca.metin) || b.baslik}”\n— ${b.perde.no} · ${b.baslik} (İslamiApp Sesli Siyer)`;
    try {
      if (navigator.share) { await navigator.share({ title: b.baslik, text: metin }); return; }
      if (navigator.clipboard) await navigator.clipboard.writeText(metin);
      setPaylasildi(true);
      setTimeout(() => setPaylasildi(false), 1800);
    } catch { /* vazgeçti */ }
  };

  // ── ortak oynatıcı denetimleri
  const yuvarlak = (boy, acik = false) => ({
    width: boy, height: boy, borderRadius: '50%', display: 'grid', placeItems: 'center',
    border: `1px solid ${acik ? 'rgba(255,227,163,.75)' : 'rgba(255,227,163,.35)'}`,
    background: acik ? 'rgba(214,154,63,.32)' : 'rgba(0,0,0,.38)',
    color: acik ? '#FFE7AE' : '#FFF6E2', cursor: 'pointer',
    backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)', flexShrink: 0,
  });

  const cizgi = (
    <div style={{ position: 'relative', height: 26, cursor: 'pointer' }} data-testid="sesli-cizgi"
      onClick={(e) => { const rc = e.currentTarget.getBoundingClientRect(); sar(((e.clientX - rc.left) / rc.width) * toplam); }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 11, height: 4, borderRadius: 4, background: alfa('#FFFFFF', 0.14) }} />
      <div style={{ position: 'absolute', left: 0, top: 11, height: 4, borderRadius: 4, width: `${Math.min(100, (an / Math.max(1, toplam)) * 100)}%`, background: `linear-gradient(90deg, ${alfa(r.altin, 0.7)}, ${r.altinParlak})` }} />
      {zamanlar.map((t, i) => t != null && i > 0 && (
        <span key={i} title={b.parcalar[i].vurgu || b.parcalar[i].tip} style={{ position: 'absolute', top: b.parcalar[i].tip === 'anlatim' ? 9 : 6, left: `${(t / Math.max(1, toplam)) * 100}%`, width: b.parcalar[i].tip === 'anlatim' ? 2 : 6, height: b.parcalar[i].tip === 'anlatim' ? 8 : 14, marginLeft: b.parcalar[i].tip === 'anlatim' ? -1 : -3, borderRadius: 3, background: b.parcalar[i].tip === 'anlatim' ? alfa('#FFFFFF', 0.35) : r.altinParlak }} />
      ))}
    </div>
  );

  // ─────────────────────────────── DİNLE: Hayal Perdesi (Vurgu + Tarih Rozeti + Canlı Altyazı + Bölüm Kapanış Kartı)
  const tomar = (() => {
    if (bitti) {
      return (
        <motion.div
          key="kapanis"
          data-testid="bolum-kapanis"
          initial={{ opacity: 0, scale: 0.94, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          style={{
            width: '100%', maxWidth: 460, padding: '24px 20px', borderRadius: 26, textAlign: 'center',
            background: 'rgba(18, 10, 4, 0.88)', border: '1px solid rgba(255,227,163,0.5)',
            backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)',
            boxShadow: '0 26px 70px rgba(0,0,0,0.8)', color: '#FFF6E2',
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#FFE3A3' }}>
            {b.perde.no} · {tt('Bölüm')} {b.no}
          </div>
          {hikmetParca && (
            <p style={{ margin: '14px 0 0', fontFamily: BASLIK, fontStyle: 'italic', fontSize: 23, lineHeight: 1.4, color: '#FFF8E6' }}>
              “{hikmetParca.metin}”
            </p>
          )}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 18, flexWrap: 'wrap' }}>
            <button type="button" onClick={hikmetPaylas}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 40, padding: '0 14px', borderRadius: 999, border: '1px solid rgba(255,227,163,.45)', background: 'rgba(255,227,163,.12)', color: '#FFE3A3', fontSize: 12.5, fontWeight: 800, cursor: 'pointer' }}>
              {paylasildi ? <Check size={14} /> : <Share2 size={14} />} {paylasildi ? tt('Kopyalandı') : tt('Paylaş')}
            </button>
            <button type="button" onClick={() => setTestAcik(true)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 40, padding: '0 14px', borderRadius: 999, border: '1px solid rgba(255,227,163,.5)', background: 'rgba(214,154,63,.22)', color: '#FFF6E2', fontSize: 12.5, fontWeight: 800, cursor: 'pointer' }}>
              <Award size={14} /> {tt('Tefekkür')} (+50 XP)
            </button>
          </div>
          {sonraki && (
            <button type="button" onClick={() => navigate(`/siyer/sesli/${sonraki.id}`)} data-testid="sonraki-bolum"
              style={{ marginTop: 14, width: '100%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, height: 46, padding: '0 18px', borderRadius: 999, border: 'none', background: 'linear-gradient(135deg, #FFE7AE, #D69A3F)', color: '#1a0f06', fontWeight: 800, fontSize: 14, cursor: 'pointer' }}>
              {tt('Sonraki bölüm')}: <span dir="auto">{sonraki.baslik}</span> <ChevronRight size={16} />
            </button>
          )}
        </motion.div>
      );
    }
    if (parca.tip === 'ayet') {
      return (
        <Tomar key={`t${aktif}`}>
          <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#7A4E16' }}>{tt('Kur’ân-ı Kerîm')}</div>
          {QURAN_PUBLIC && <p dir="rtl" lang="ar" style={{ margin: '10px 0 0', fontFamily: "'Amiri', serif", fontSize: 'clamp(20px, 4.6vw, 28px)', lineHeight: 2, textAlign: 'right' }}>{ayet(parca.ref)}</p>}
          <p style={{ margin: '10px 0 0', fontFamily: OKUMA, fontSize: 'clamp(15.5px, 3.6vw, 18px)', lineHeight: 1.7 }}>{meal(parca.ref)}</p>
          <p style={{ margin: '10px 0 0', fontSize: 11.5, fontWeight: 800, color: '#7A4E16' }}>{kaynakVeKunye(parca.ref)}</p>
        </Tomar>
      );
    }
    if (parca.tip === 'soz') {
      return (
        <Tomar key={`t${aktif}`} genis={500}>
          <p style={{ margin: 0, fontFamily: BASLIK, fontStyle: 'italic', fontSize: 'clamp(18px, 4.4vw, 23px)', lineHeight: 1.5 }}>“{parca.metin}”</p>
          <p style={{ margin: '10px 0 0', fontSize: 12, fontWeight: 800, color: '#7A4E16' }}>— {parca.kim}{parca.kaynak ? ` · ${parca.kaynak}` : ''}</p>
        </Tomar>
      );
    }
    if (parca.tip === 'hikmet') {
      return (
        <motion.div key={`h${aktif}`} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.2 }}
          style={{ textAlign: 'center', maxWidth: 620, padding: '16px 20px', borderRadius: 24, background: 'rgba(18,10,4,0.62)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,227,163,0.35)' }}>
          <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#FFE3A3' }}>{tt('Kalbe Düşen')}</div>
          <p style={{ margin: '10px 0 0', fontFamily: BASLIK, fontStyle: 'italic', fontSize: 'clamp(22px, 5vw, 34px)', lineHeight: 1.32, color: '#FFF8E6' }}>{parca.metin}</p>
        </motion.div>
      );
    }
    // Anlatım sırasında sinematik tarih rozeti + vurgu cümlesi + isteğe bağlı canlı altyazı (CC)
    if (parca.tip === 'anlatim' && (parca.rozet || parca.vurgu || altyazi)) {
      return (
        <motion.div
          key={`v${aktif}-${altyazi ? 'cc' : 'v'}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.6 }}
          style={{
            alignSelf: 'end',
            width: '100%',
            maxWidth: 600,
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
            paddingBottom: 6,
          }}
        >
          {parca.rozet && <Rozet r={r} koyu>{parca.rozet}</Rozet>}
          {altyazi ? (
            <div style={{ padding: '12px 16px', borderRadius: 18, background: 'rgba(10,5,1,0.74)', border: '1px solid rgba(255,227,163,0.28)', backdropFilter: 'blur(8px)', color: '#FFF6E2', fontFamily: OKUMA, fontSize: 14.5, lineHeight: 1.65, maxHeight: '32vh', overflowY: 'auto', textAlign: 'start' }}>
              {parca.metin}
            </div>
          ) : (
            parca.vurgu && (
              <p style={{ margin: 0, padding: '8px 16px', borderRadius: 16, background: 'rgba(10,5,1,0.52)', backdropFilter: 'blur(4px)', fontFamily: BASLIK, fontStyle: 'italic', fontSize: 'clamp(17px, 4.2vw, 24px)', lineHeight: 1.35, color: '#FFF8E6', textShadow: '0 2px 14px rgba(0,0,0,0.85)' }}>
                “{parca.vurgu}”
              </p>
            )
          )}
        </motion.div>
      );
    }
    return null;
  })();

  const ustSerit = (
    <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 8, padding: 'calc(max(12px, env(safe-area-inset-top)) + 14px) 14px 0' }}>
      <button type="button" onClick={() => setMod('oku')} data-testid="metne-don" aria-label={tt('Metni göster')} style={yuvarlak(40)}><BookOpen size={16} /></button>
      <div style={{ flex: 1, minWidth: 0, textAlign: 'center' }}>
        <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#FFE3A3', textShadow: '0 1px 8px rgba(0,0,0,.8)' }}>
          {b.perde.no} · {tt('Bölüm')} {b.no} {uykuDk !== 0 ? `· 🌙 ${uykuDk === -1 ? 'Son' : sureYaz(uykuKalan)}` : ''}
        </div>
        <div dir="auto" style={{ marginTop: 2, fontFamily: BASLIK, fontSize: 15, color: '#FFF6E2', textShadow: '0 1px 10px rgba(0,0,0,.9)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{b.baslik}</div>
      </div>
      <button type="button" onClick={() => setAltyazi((v) => !v)} aria-label={tt('Metni göster')} data-testid="altyazi-btn" style={yuvarlak(38, altyazi)}><Subtitles size={16} /></button>
      <button type="button" onClick={() => setAcikPanel((p) => (p === 'sahneler' ? null : 'sahneler'))} aria-label={tt('Bölümler')} data-testid="sahneler-btn" style={yuvarlak(38, acikPanel === 'sahneler')}><List size={16} /></button>
      <button type="button" onClick={() => setAcikPanel((p) => (p === 'uyku' ? null : 'uyku'))} aria-label="Uyku" data-testid="uyku-btn" style={yuvarlak(38, acikPanel === 'uyku' || uykuDk !== 0)}><Moon size={15} /></button>
      <button type="button" onClick={() => setAcikPanel((p) => (p === 'mikser' ? null : 'mikser'))} aria-label={tt('Müzik')} data-testid="muzik" style={yuvarlak(38, acikPanel === 'mikser' || muzik.acik)}>
        {muzik.acik ? <Music2 size={16} /> : <VolumeX size={16} />}
      </button>
      {yonetici && <button type="button" onClick={() => setZamanla((z) => !z)} aria-label={tt('Zamanla')} data-testid="zamanla" style={yuvarlak(38, zamanla)}><Timer size={16} /></button>}

      {/* Açılır Küçük Çekmeceler (Atmosfer Mikseri / Sahne Listesi / Uyku Zamanlayıcısı) */}
      {acikPanel && (
        <div
          style={{
            position: 'absolute', top: 'calc(100% + 10px)', right: 14, left: 14, maxWidth: 380, marginInlineStart: 'auto', zIndex: 20,
            padding: 14, borderRadius: 20, background: 'rgba(16,9,3,0.92)', border: '1px solid rgba(255,227,163,0.38)',
            backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', color: '#FFF6E2', boxShadow: '0 20px 50px rgba(0,0,0,0.75)',
          }}
        >
          {acikPanel === 'mikser' && (
            <div style={{ display: 'grid', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 12.5, fontWeight: 800, color: '#FFE3A3' }}>🎼 {tt('Müzik')} · {RUH_AD[aktifRuh] || aktifRuh}</span>
                <button
                  type="button"
                  onClick={() => { const a = !muzik.acik; setMuzik({ ...muzik, acik: a }); perdeMuzik.ayarla({ a }); }}
                  style={{ padding: '4px 10px', borderRadius: 999, border: '1px solid rgba(255,227,163,.4)', background: muzik.acik ? 'rgba(214,154,63,.3)' : 'transparent', color: '#FFE3A3', fontSize: 11.5, fontWeight: 800, cursor: 'pointer' }}
                >
                  {muzik.acik ? 'Açık' : 'Kapalı'}
                </button>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 11.5, opacity: 0.8 }}>{Math.round(muzik.duzey * 100)}%</span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={muzik.acik ? muzik.duzey : 0}
                  onChange={(e) => {
                    const d = Number(e.target.value);
                    const a = d > 0;
                    setMuzik({ duzey: d, acik: a });
                    perdeMuzik.ayarla({ d, a });
                  }}
                  style={{ flex: 1, accentColor: '#E9B65A' }}
                />
              </div>
            </div>
          )}

          {acikPanel === 'uyku' && (
            <div style={{ display: 'grid', gap: 8 }}>
              <div style={{ fontSize: 12.5, fontWeight: 800, color: '#FFE3A3' }}>🌙 Uyku Zamanlayıcısı</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {UYKU_SECENEK.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => uykuSec(u.id)}
                    style={{
                      padding: '6px 11px', borderRadius: 999, fontSize: 12, fontWeight: 700, cursor: 'pointer',
                      border: `1px solid ${uykuDk === u.id ? '#FFE3A3' : 'rgba(255,255,255,.18)'}`,
                      background: uykuDk === u.id ? 'rgba(214,154,63,.32)' : 'rgba(255,255,255,.06)',
                      color: uykuDk === u.id ? '#FFE7AE' : '#FFF6E2',
                    }}
                  >
                    {u.ad}
                  </button>
                ))}
              </div>
            </div>
          )}

          {acikPanel === 'sahneler' && (
            <div style={{ display: 'grid', gap: 6, maxHeight: '42vh', overflowY: 'auto' }}>
              <div style={{ fontSize: 12.5, fontWeight: 800, color: '#FFE3A3', marginBottom: 2 }}>Sahne Akışı ({b.parcalar.length})</div>
              {b.parcalar.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => { if (zamanlar[idx] != null) sar(zamanlar[idx]); setAcikPanel(null); }}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '8px 10px', borderRadius: 12,
                    border: `1px solid ${idx === aktif ? 'rgba(255,227,163,.55)' : 'rgba(255,255,255,.08)'}`,
                    background: idx === aktif ? 'rgba(214,154,63,.22)' : 'rgba(255,255,255,.04)',
                    color: '#FFF6E2', fontSize: 12.5, textAlign: 'start', cursor: 'pointer',
                  }}
                >
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {idx + 1}. {p.tip === 'ayet' ? `✨ ${kaynakVeKunye(p.ref)}` : p.tip === 'soz' ? `💬 ${p.kim}` : p.tip === 'hikmet' ? '🕯️ Kalbe Düşen' : (p.vurgu || p.metin.slice(0, 38))}
                  </span>
                  <span style={{ fontSize: 11, color: '#FFE3A3', flexShrink: 0 }}>{zamanlar[idx] != null ? sureYaz(zamanlar[idx]) : ''}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );

  const altSerit = (
    <div style={{ padding: '0 16px calc(max(14px, env(safe-area-inset-bottom)) + 24px)', background: 'linear-gradient(180deg, transparent, rgba(8,4,1,.78) 38%)' }}>
      {zamanla && yonetici && (
        <div data-testid="zamanla-panel" style={{ marginBottom: 12, padding: 12, borderRadius: 16, background: 'rgba(0,0,0,.6)', border: `1px dashed ${alfa(r.altin, 0.6)}`, fontSize: 12.5, color: '#fff' }}>
          <div style={{ marginBottom: 8, opacity: 0.85 }}>
            {tt('Şu an')}: <strong>{aktif + 1}/{b.parcalar.length}</strong> · {sureYaz(an)} — {tt('sonraki parça başladığı an düğmeye bas.')}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button type="button" onClick={isaretle} style={{ padding: '8px 12px', borderRadius: 10, border: 'none', background: r.altin, color: '#1a1405', fontWeight: 800, cursor: 'pointer' }}>{tt('Sonraki parça şimdi')} ({Math.min(b.parcalar.length, aktif + 2)})</button>
            <button type="button" onClick={zamanKopyala} style={{ padding: '8px 12px', borderRadius: 10, border: '1px solid rgba(255,255,255,.25)', background: 'transparent', color: '#fff', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', gap: 6, alignItems: 'center' }}>{kopyalandi ? <Check size={14} /> : <Copy size={14} />} {tt('Zamanları kopyala')}</button>
            <button type="button" onClick={zamanSifirla} style={{ padding: '8px 12px', borderRadius: 10, border: '1px solid rgba(255,255,255,.25)', background: 'transparent', color: '#fff', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', gap: 6, alignItems: 'center' }}><X size={14} /> {tt('Sıfırla')}</button>
          </div>
        </div>
      )}
      {cizgi}
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, fontFamily: 'ui-monospace, Menlo, monospace', color: 'rgba(255,246,226,.75)' }}>
        <span>{sureYaz(an)}</span><span>{sureYaz(toplam)}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, marginTop: 8 }}>
        <button type="button" onClick={() => setHiz((h) => HIZLAR[(HIZLAR.indexOf(h) + 1) % HIZLAR.length])} aria-label={tt('Hız')} data-testid="hiz" style={{ ...yuvarlak(44), fontSize: 12, fontWeight: 800 }}>{hiz}×</button>
        <button type="button" onClick={() => atla(-10)} aria-label={tt('10 sn geri')} style={yuvarlak(48)}><RotateCcw size={18} /></button>
        <button type="button" onClick={degistir} data-testid="sesli-oynat" aria-label={caliyor ? tt('Duraklat') : tt('Dinle')}
          style={{ width: 72, height: 72, borderRadius: '50%', display: 'grid', placeItems: 'center', border: '1px solid rgba(255,227,163,.7)', cursor: 'pointer', background: 'radial-gradient(circle at 35% 30%, #FFE7AE, #D69A3F 60%, #8A5A1C)', color: '#1a0f06', boxShadow: '0 0 36px rgba(255,200,110,.42)' }}>
          {caliyor ? <Pause size={28} fill="currentColor" /> : <Play size={28} fill="currentColor" style={{ marginLeft: 4 }} />}
        </button>
        <button type="button" onClick={() => atla(10)} aria-label={tt('10 sn ileri')} style={yuvarlak(48)}><RotateCw size={18} /></button>
        <span style={{ width: 44 }} />
      </div>
      <p style={{ margin: '10px 0 0', textAlign: 'center', fontSize: 11, color: 'rgba(255,246,226,.6)' }}>{tt('Anlatım')}: {ANLATICI}</p>
    </div>
  );

  const dinle = (
    <motion.div key="dinle" data-testid="sesli-sahne" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45 }}
      style={{ position: 'fixed', inset: 0, zIndex: 300 }}>
      <HayalPerdesi ref={perdeRef} altBosluk={230} sahne={parca.sahne || b.perde.sahne || 'acilis'} tomar={tomar} ust={ustSerit} alt={altSerit} />
    </motion.div>
  );

  // ─────────────────────────────── OKU: parşömen
  const paragraflar = (p, i) => {
    const sec = sesVar && (caliyor || an > 0) && i === aktif;
    const tikla = sesVar && zamanlar[i] != null ? () => sar(zamanlar[i]) : undefined;
    const kutu = {
      position: 'relative', margin: '0 -12px', padding: '8px 12px', borderRadius: 14, cursor: tikla ? 'pointer' : 'default',
      background: sec ? alfa(r.altin, 0.1) : 'transparent', transition: 'background .3s',
      boxShadow: sec ? `inset 3px 0 0 ${r.kagitAltin}` : 'none',
    };
    if (p.tip === 'anlatim') {
      return (
        <div key={i} data-parca={i} onClick={tikla} style={kutu}>
          {p.rozet && <div style={{ marginBottom: 10 }}><Rozet r={r}>{p.rozet}</Rozet></div>}
          {p.metin.split('\n').map((s, k) => (
            <p key={k} className={i === 0 && k === 0 ? 'syr-ilk' : undefined} style={{ margin: k ? '12px 0 0' : 0, fontFamily: OKUMA, fontSize: fontBoy, lineHeight: 1.9, color: alfa(r.murekkep, 0.95), '--syr-ilk': r.derin }}>{s}</p>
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
      <style>{HAYAL_CSS + STATIK_CSS}</style>
      <HayalDefs />
      <div style={{ maxWidth: 760, margin: '0 auto', padding: '16px 16px 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <button type="button" onClick={() => navigate('/siyer')} data-testid="sesli-geri" style={{ display: 'inline-flex', alignItems: 'center', gap: 7, background: 'none', border: 'none', color: r.ikinci, fontSize: 13, fontWeight: 700, cursor: 'pointer', padding: '6px 2px' }}>
            <ArrowLeft size={17} /> {tt('Siyer-i Nebî')}
          </button>
          {/* Hızlı okuma yazı boyutu (A- / A+) */}
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <button type="button" onClick={() => fontDegistir(-1)} aria-label="Yazıyı küçült" style={{ padding: '4px 10px', borderRadius: 10, border: `1px solid ${r.kenar}`, background: r.kart, color: r.metin, fontSize: 12, fontWeight: 800, cursor: 'pointer' }}>A−</button>
            <button type="button" onClick={() => fontDegistir(1)} aria-label="Yazıyı büyüt" style={{ padding: '4px 10px', borderRadius: 10, border: `1px solid ${r.kenar}`, background: r.kart, color: r.metin, fontSize: 12, fontWeight: 800, cursor: 'pointer' }}>A+</button>
          </div>
        </div>

        {/* kapak */}
        <section style={{ position: 'relative', marginTop: 10, borderRadius: 28, overflow: 'hidden', minHeight: 240, border: `1px solid ${alfa(r.altin, 0.4)}`, boxShadow: r.hale }}>
          <Sahne sahne={(b.parcalar[0] && b.parcalar[0].sahne) || b.perde.sahne}>
            <div style={{ position: 'relative', padding: '24px 22px 22px', display: 'flex', flexDirection: 'column', minHeight: 240, color: r.derinYazi }}>
              <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: '0.16em', textTransform: 'uppercase', color: r.altinParlak }}>{b.perde.no} · {b.perde.baslik}</div>
              <div style={{ marginTop: 6, fontSize: 12, fontWeight: 700, color: r.derinSoluk }}>{tt('Bölüm')} {b.no} · {sureYaz(toplam)}</div>
              <h1 dir="auto" style={{ margin: '12px 0 0', fontFamily: BASLIK, fontSize: 'clamp(26px, 6vw, 38px)', lineHeight: 1.12, fontWeight: 700, color: '#FFF8E6' }}>{b.baslik}</h1>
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
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', paddingTop: 6 }}>
            <button type="button" onClick={hikmetPaylas} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '9px 14px', borderRadius: 999, border: `1px solid ${r.kagitCizgi}`, background: r.kagit2, color: r.murekkep, fontSize: 12.5, fontWeight: 800, cursor: 'pointer' }}>
              {paylasildi ? <Check size={14} /> : <Share2 size={14} />} {paylasildi ? tt('Kopyalandı') : tt('Paylaş')}
            </button>
            <button type="button" onClick={() => setTestAcik(true)} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '9px 14px', borderRadius: 999, border: `1px solid ${alfa(r.altin, 0.5)}`, background: alfa(r.altin, 0.15), color: r.kagitAltin, fontSize: 12.5, fontWeight: 800, cursor: 'pointer' }}>
              <Award size={14} /> {tt('Tefekkür')} (+50 XP)
            </button>
          </div>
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
                <div style={{ height: '100%', width: `${(an / Math.max(1, toplam)) * 100}%`, borderRadius: 3, background: r.altinParlak }} />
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
        <audio ref={ses} src={b.ses.url} crossOrigin="anonymous" playsInline preload="metadata"
          onPlay={() => setCaliyor(true)} onPause={() => setCaliyor(false)}
          onTimeUpdate={(e) => setAn(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => { if (e.currentTarget.duration && Number.isFinite(e.currentTarget.duration)) setSure(e.currentTarget.duration); const k = oku(KONUM, {})[b.id]; if (k) e.currentTarget.currentTime = k; }}
          onEnded={() => {
            setCaliyor(false);
            setBitti(true);
            if (uykuDk === -1) setUykuDk(0);
            tamamla();
            const k = oku(KONUM, {}); delete k[b.id]; yaz(KONUM, k);
          }} />
      )}
      {okuEkrani}
      <AnimatePresence>{mod === 'dinle' && dinle}</AnimatePresence>
      <AnimatePresence>{testAcik && <PerdeTesti r={r} perde={perdeObj} user={user} tt={tt} onKapat={() => setTestAcik(false)} />}</AnimatePresence>
    </>
  );
}
