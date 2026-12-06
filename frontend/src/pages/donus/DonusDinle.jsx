import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Play, Pause, SkipBack, SkipForward, Music, Music2, Check, RotateCcw, BookOpen, ArrowRight, ChevronDown } from 'lucide-react';
import { useLang } from '../../contexts/LangContext';
import { useTx } from '../../i18n';
import { PHASE_COLORS, alpha } from '../../donus/palette';
import { getReturnDay, markDayRead, isDayRead, LAST_DAY } from '../../services/returnEngine';
import { getPhase } from '../../data/returnPath';
import { gunAnlatimi, bolumZamanlari, sesDosyasi, siraYazi, dinlendiIsaretle } from '../../data/donusAnlatim';
import { gunBagi } from '../../data/donusBaglar';
import * as muzik from '../../services/perdeMuzik';
import ambient from '../../services/ambient';
import { useDerinlik } from '../../components/fx/derinlik';

// 🎧 GÜNÜN ANLATIMI — Dönüş Yolu'nun dinleme sahnesi (/donus/dinle/:day)
//
// Gün açılınca kendiliğinden başlar:
//   · gun-XX.mp3 varsa Melike Dursun'un sesi çalar; bölümler sesle birlikte değişir.
//   · Kayıt henüz yoksa OKUMA MODU: aynı akış sakin bir okuma hızıyla ilerler.
//     (Yapay ses yok; kayıt eklendiği gün kendiliğinden sesli olur.)
// Arka planda ney/huzur müziği çalar; anlatım konuşurken müzik kendiliğinden kısılır,
// âyet ve dua bölümünde "nur" ruhuna geçer. Ortadaki kandil sesle nefes alır.
//
// Sahne her temada aynı: gece. Çünkü burası bir okuma sayfası değil, bir oturuş.

const KREM = '#F4EEDC';
const SOLUK = 'rgba(244,238,220,0.62)';
const HIZLAR = [0.85, 1, 1.2];
const HIZ_KEY = 'donus_hiz';
const kayitliHiz = () => {
  try {
    const v = Number(localStorage.getItem(HIZ_KEY));
    return HIZLAR.includes(v) ? v : 1;
  } catch { return 1; }
};

// Yıldızlar: sabit, sözde rastgele (her açılışta aynı gökyüzü)
const YILDIZ = Array.from({ length: 70 }, (_, i) => {
  const r = (n) => { const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x); };
  return { x: r(1) * 100, y: r(2) * 62, s: 0.6 + r(3) * 1.6, d: 2 + r(4) * 4, o: 0.25 + r(5) * 0.6 };
});

function Gokyuzu({ renk, glow }) {
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden style={{ pointerEvents: 'none' }}>
      <div className="absolute inset-0" style={{
        background: `radial-gradient(120% 75% at 50% 30%, ${alpha(renk, 0.32)} 0%, ${alpha(renk, 0.08)} 38%, transparent 62%),
                     linear-gradient(180deg, #050A0E 0%, #07130F 55%, #040807 100%)`,
      }} />
      {/* Uzak yıldızlar (az kayar) ve yakın yıldızlar (çok kayar): derinlik */}
      <div className="absolute -inset-6 fx-derin" style={{ '--d': '-6px' }}>
        {YILDIZ.slice(0, 44).map((y, i) => (
          <span key={i} className="fx-yildiz" style={{ left: `${y.x}%`, top: `${y.y}%`, width: y.s, height: y.s, '--o1': y.o * 0.35, '--o2': y.o, '--t': `${y.d}s`, '--g': `${(i % 7) * 0.4}s` }} />
        ))}
      </div>
      <div className="absolute -inset-6 fx-derin" style={{ '--d': '-16px' }}>
        {YILDIZ.slice(44).map((y, i) => (
          <span key={i} className="fx-yildiz" style={{ left: `${y.x}%`, top: `${y.y}%`, width: y.s + 0.8, height: y.s + 0.8, '--o1': y.o * 0.3, '--o2': Math.min(1, y.o + 0.25), '--t': `${y.d + 1}s`, '--g': `${(i % 5) * 0.5}s` }} />
        ))}
      </div>
      {/* Yükselen nur zerreleri */}
      {Array.from({ length: 12 }, (_, i) => (
        <span key={`n${i}`} className="fx-nur" style={{ left: `${(i * 37.7) % 100}%`, width: 2 + (i % 3), height: 2 + (i % 3), background: glow, boxShadow: `0 0 8px ${alpha(glow, 0.9)}`, '--x': `${((i % 5) - 2) * 18}px`, '--t': `${10 + (i % 6)}s`, '--g': `${i * 0.9}s` }} />
      ))}
      {/* Mihrap kemeri: en yakın katman */}
      <div className="absolute left-1/2 fx-derin" style={{ top: '7%', width: 'min(78vw, 360px)', marginLeft: 'calc(min(78vw, 360px) / -2)', '--d': '10px' }}>
        <svg style={{ width: '100%', opacity: 0.55 }} viewBox="0 0 200 260" fill="none">
          <defs>
            <linearGradient id="kemer" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={glow} stopOpacity="0.9" />
              <stop offset="1" stopColor={glow} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M20 260 V120 C20 60 60 22 100 6 C140 22 180 60 180 120 V260" stroke="url(#kemer)" strokeWidth="1.4" />
          <path d="M34 260 V124 C34 72 68 40 100 26 C132 40 166 72 166 124 V260" stroke="url(#kemer)" strokeWidth="0.7" strokeDasharray="2 5" />
        </svg>
      </div>
    </div>
  );
}

/** Ortadaki kandil — anlatımın sesiyle (--nefes) büyür, ışığı artar. */
function Kandil({ glow, kucuk }) {
  const boy = kucuk ? 46 : 70;
  return (
    <div className="relative flex items-center justify-center" style={{ height: boy * 1.9, perspective: 400 }} aria-hidden>
      <div className="absolute rounded-full" style={{
        width: boy * 3.2, height: boy * 3.2,
        background: `radial-gradient(circle, ${alpha(glow, 0.38)} 0%, transparent 65%)`,
        transform: 'scale(calc(0.85 + var(--nefes, 0) * 0.5))', transition: 'transform 120ms linear',
      }} />
      <svg width={boy} height={boy * 1.3} viewBox="0 0 60 78" className="fx-salin">
        <path d="M30 4 C36 16 40 22 40 30 C40 37 35 42 30 42 C25 42 20 37 20 30 C20 22 24 16 30 4Z" fill={glow}
          style={{ filter: `drop-shadow(0 0 10px ${glow})` }} />
        <path d="M30 18 C33 24 35 27 35 31 C35 34 33 37 30 37 C27 37 25 34 25 31 C25 27 27 24 30 18Z" fill="#FFF8E1" />
        <path d="M12 46 H48 L44 58 C42 64 36 68 30 68 C24 68 18 64 16 58 Z" fill="none" stroke={glow} strokeWidth="1.6" />
        <path d="M22 72 H38" stroke={glow} strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    </div>
  );
}

const Kas = ({ children, renk }) => (
  <p className="text-[10px] font-black uppercase tracking-[0.3em] mb-3" style={{ color: renk }}>{children}</p>
);

// Künye: âyetlerde "Zümer 53 · Rowad meali"; kısaltılmış mealde "… âyetinden"
function kunyeKisa(b, tt) {
  if (b.tip === 'hadis' || (b.tip === 'dua' && !b.kisa && !/Meal:/.test(b.ref))) return b.ref;
  const ad = b.ref.split(' · ')[0].split(' — ')[0].trim();
  if (!/Meal:|Rowad/.test(b.ref)) return b.ref;
  return `${ad}${b.kisa ? ' ' + tt('âyetinden') : ''} · ${tt('Meal: Rowad Tercüme Merkezi')}`;
}

function Bolum({ b, renk, glow, tt, lang, toplamOkuma }) {
  const okumaFont = { fontFamily: "var(--font-okuma, 'Noto Serif', Georgia, serif)" };
  if (b.tip === 'baslik') {
    return (
      <div className="text-center">
        <Kas renk={glow}>{lang === 'tr' ? `${siraYazi(b.gun)} gün` : `${tt('Gün')} ${b.gun}`}</Kas>
        <h1 className="text-[32px] leading-tight font-bold mb-3" style={{ fontFamily: "'Playfair Display', serif", color: KREM }}>{b.baslik}</h1>
        <p className="text-[16px] italic" style={{ ...okumaFont, color: alpha(glow, 0.95) }}>{b.lead}</p>
      </div>
    );
  }
  if (b.tip === 'okuma') {
    return (
      <div>
        <p className="text-[18.5px] leading-[1.78]" style={{ ...okumaFont, color: KREM }}>{b.metin}</p>
        <div className="flex gap-1.5 mt-5 justify-center" aria-hidden>
          {Array.from({ length: toplamOkuma }, (_, i) => (
            <span key={i} className="h-1 rounded-full" style={{ width: i === b.sira ? 18 : 6, background: i === b.sira ? glow : alpha(KREM, 0.25) }} />
          ))}
        </div>
      </div>
    );
  }
  if (b.tip === 'ayet' || b.tip === 'hadis' || b.tip === 'dua') {
    const ust = b.tip === 'ayet' ? tt('Rabbimiz buyuruyor') : b.tip === 'hadis' ? tt('Peygamber Efendimiz ﷺ buyuruyor') : `${tt('Günün duası')}${b.ek ? ' · ' + b.ek : ''}`;
    const arUzun = (b.ar || '').length > 200;
    return (
      <div className="rounded-[26px] p-5 text-center relative" style={{
        background: `linear-gradient(180deg, ${alpha(renk, 0.16)}, ${alpha('#000000', 0.25)})`,
        border: `1px solid ${alpha(glow, 0.35)}`, boxShadow: `0 0 50px ${alpha(glow, 0.12)} inset`,
      }}>
        <Kas renk={glow}>{ust}</Kas>
        {b.ar && (
          <p dir="rtl" lang="ar" className={arUzun ? 'text-[19px] leading-[2.05]' : 'text-[25px] leading-[2.1]'}
            style={{ fontFamily: "'Amiri', 'Scheherazade New', serif", color: glow, textShadow: `0 0 18px ${alpha(glow, 0.35)}` }}>
            {b.ar}
          </p>
        )}
        {b.okunus && <p className="text-[13px] font-semibold mt-2" style={{ color: alpha(KREM, 0.8) }}>{b.okunus}</p>}
        <p className={`${b.tip === 'hadis' ? 'text-[17.5px]' : 'text-[15px]'} italic leading-relaxed mt-3`} style={{ ...okumaFont, color: KREM }}>
          {b.tip === 'dua' && b.okunus ? '' : '“'}{b.metin}{b.tip === 'dua' && b.okunus ? '' : '”'}
        </p>
        {b.ref && <p className="text-[10.5px] font-bold mt-3" style={{ color: SOLUK }}>— {kunyeKisa(b, tt)}</p>}
      </div>
    );
  }
  if (b.tip === 'adim') {
    return (
      <div className="rounded-[26px] p-5" style={{ background: alpha(renk, 0.14), border: `1.5px solid ${alpha(glow, 0.45)}` }}>
        <Kas renk={glow}>👣 {tt('Bugünün adımı')}</Kas>
        <p className="text-[22px] font-bold mb-2" style={{ fontFamily: "'Playfair Display', serif", color: KREM }}>{b.baslik}</p>
        <p className="text-[15.5px] leading-relaxed" style={{ ...okumaFont, color: alpha(KREM, 0.9) }}>{b.metin}</p>
      </div>
    );
  }
  if (b.tip === 'soru') {
    return (
      <div className="text-center">
        <Kas renk={glow}>💭 {tt('Akşama bir soru')}</Kas>
        <p className="text-[24px] leading-snug font-bold" style={{ fontFamily: "'Playfair Display', serif", color: KREM }}>{b.metin}</p>
      </div>
    );
  }
  return null;
}

export default function DonusDinle() {
  const { lang } = useLang();
  const tt = useTx();
  const navigate = useNavigate();
  const { day: dp } = useParams();

  const maxOpen = Math.min(getReturnDay(), LAST_DAY);
  const req = dp ? parseInt(dp, 10) : maxOpen;
  const day = Math.min(Math.max(1, Number.isFinite(req) ? req : maxOpen), Math.max(1, maxOpen));

  const anlatim = useMemo(() => gunAnlatimi(day, lang), [day, lang]);
  const phase = getPhase(day);
  const pc = PHASE_COLORS[phase.id] || PHASE_COLORS.kapi;
  const renk = pc.dark;
  const glow = pc.glow || pc.dark;
  const bag = gunBagi(day);
  const toplamOkuma = anlatim.bolumler.filter((b) => b.tip === 'okuma').length;

  const sesRef = useRef(null);
  const kokRef = useRef(null);
  useDerinlik(kokRef);
  const [sesVar, setSesVar] = useState(lang === 'tr' ? null : false); // null: bakılıyor
  const [sure, setSure] = useState(0);
  const [t, setT] = useState(0);
  const [caliyor, setCaliyor] = useState(false);
  const [bitti, setBitti] = useState(false);
  const [dokun, setDokun] = useState(false);     // tarayıcı otomatik başlatmaya izin vermedi
  const [muzikAcik, setMuzikAcik] = useState(() => muzik.durum().acik);
  const [tamam, setTamam] = useState(() => isDayRead(day));
  const [hiz, setHiz] = useState(kayitliHiz);
  const [gunSeciciAcik, setGunSeciciAcik] = useState(false);
  const dokunus = useRef(null);
  const basladi = useRef(false);

  const zamanlar = useMemo(() => bolumZamanlari(anlatim, sesVar ? sure : 0), [anlatim, sesVar, sure]);
  const sonBolumSure = useMemo(() => Math.max(5, (anlatim.bolumler[anlatim.bolumler.length - 1].ses.length) / 14), [anlatim]);
  const toplam = sesVar ? sure : zamanlar[zamanlar.length - 1] + sonBolumSure;
  const idx = useMemo(() => {
    let i = 0;
    for (let k = 0; k < zamanlar.length; k += 1) if (t + 0.05 >= zamanlar[k]) i = k;
    return bitti ? anlatim.bolumler.length - 1 : i;
  }, [t, zamanlar, bitti, anlatim]);
  const b = anlatim.bolumler[idx];
  const kapanis = b.tip === 'kapanis';

  // Günü değiştirince baştan (ses, süre ve otomatik başlangıç da sıfırlanır)
  useEffect(() => {
    basladi.current = false;
    setSure(0);
    setT(0);
    setBitti(false);
    setCaliyor(false);
    setDokun(false);
    setTamam(isDayRead(day));
    const el = sesRef.current;
    if (el) {
      try { el.pause(); el.currentTime = 0; } catch { /* ignore */ }
    }
  }, [day]);

  // Kayıt var mı? (ses dosyası yoksa 4 sn içinde okuma moduna düşer)
  useEffect(() => {
    if (lang !== 'tr') { setSesVar(false); return undefined; }
    // Kayıt önbellekteyse "loadedmetadata" bu etki çalışmadan önce gelmiş olabilir: doğrudan öğeye bak
    const el = sesRef.current;
    if (el && el.readyState >= 1 && el.duration > 2) { setSure(el.duration); setSesVar(true); return undefined; }
    setSesVar(null);
    const id = setTimeout(() => {
      const e2 = sesRef.current;
      if (e2 && e2.readyState >= 1 && e2.duration > 2) { setSure(e2.duration); setSesVar(true); return; }
      setSesVar((v) => (v === null ? false : v));
    }, 4000);
    return () => clearTimeout(id);
  }, [day, lang]);

  // Ses hızını öğeye uygula
  useEffect(() => {
    if (sesRef.current) {
      try { sesRef.current.playbackRate = hiz; } catch { /* ignore */ }
    }
  }, [hiz, sesVar, day]);

  // Odadaki diğer arka plan sesi sussun; çıkarken müzik de sussun
  useEffect(() => {
    try { ambient.stop(); } catch { /* ignore */ }
    return () => {
      muzik.durdur();
      const el = sesRef.current;
      try { if (el) el.pause(); } catch { /* ignore */ }
    };
  }, []);

  const baslat = useCallback(() => {
    setDokun(false);
    setBitti(false);
    muzik.baglamAc();
    muzik.ruh(anlatim.bolumler[idx].ruh || 'huzur');
    if (sesVar && sesRef.current) {
      try { sesRef.current.playbackRate = hiz; } catch { /* ignore */ }
      muzik.sesBagla(sesRef.current);
      const p = sesRef.current.play();
      if (p && p.catch) p.catch(() => { setDokun(true); setCaliyor(false); });
    } else {
      setCaliyor(true);
    }
  }, [sesVar, anlatim, idx, hiz]);

  // Otomatik başlangıç: kayıt durumu belli olunca
  useEffect(() => {
    if (sesVar === null || basladi.current) return undefined;
    basladi.current = true;
    const id = setTimeout(baslat, 900);
    return () => clearTimeout(id);
  }, [sesVar, baslat]);

  const durakla = useCallback(() => {
    if (sesVar && sesRef.current) sesRef.current.pause();
    setCaliyor(false);
  }, [sesVar]);

  // Okuma modunun saati (hız tercihi okuma temposuna da yansır)
  useEffect(() => {
    if (sesVar || !caliyor) return undefined;
    let son = performance.now();
    const id = setInterval(() => {
      const simdi = performance.now();
      const dt = ((simdi - son) / 1000) * hiz; son = simdi;
      setT((x) => {
        const y = x + dt;
        if (y >= toplam) { setCaliyor(false); setBitti(true); return toplam; }
        return y;
      });
    }, 200);
    return () => clearInterval(id);
  }, [sesVar, caliyor, toplam, hiz]);

  // Bölüm değişince müziğin ruhu
  useEffect(() => { if (caliyor) muzik.ruh(b.ruh || 'huzur'); }, [b.ruh, caliyor]);

  // Kandilin nefesi: anlatımın ses düzeyi (okuma modunda yavaş bir soluk)
  useEffect(() => {
    let raf;
    const dongu = (zaman) => {
      const n = sesVar && caliyor ? muzik.nefesOku() : (caliyor ? (Math.sin(zaman / 1600) + 1) * 0.18 : 0.05);
      if (kokRef.current) kokRef.current.style.setProperty('--nefes', n.toFixed(3));
      raf = requestAnimationFrame(dongu);
    };
    raf = requestAnimationFrame(dongu);
    return () => cancelAnimationFrame(raf);
  }, [sesVar, caliyor]);

  // Bitince işaretle
  useEffect(() => { if (bitti) dinlendiIsaretle(day); }, [bitti, day]);

  const git = useCallback((i) => {
    const k = Math.max(0, Math.min(anlatim.bolumler.length - 1, i));
    const hedef = zamanlar[k] + 0.01;
    setBitti(false);
    if (sesVar && sesRef.current) sesRef.current.currentTime = hedef;
    setT(hedef);
  }, [anlatim.bolumler.length, zamanlar, sesVar]);

  const sar = useCallback((delta) => {
    const yeni = Math.max(0, Math.min((toplam || 0) - 0.2, t + delta));
    setBitti(false);
    if (sesVar && sesRef.current) sesRef.current.currentTime = yeni;
    setT(yeni);
  }, [sesVar, t, toplam]);

  // Dinlerken ekran sönmesin (Wake Lock — destekleyen mobil/masaüstü tarayıcılarda)
  useEffect(() => {
    if (!caliyor || typeof navigator === 'undefined' || !navigator.wakeLock) return undefined;
    let kilit = null;
    let aktif = true;
    const al = async () => {
      try {
        const w = await navigator.wakeLock.request('screen');
        if (!aktif) { w.release().catch(() => {}); return; }
        kilit = w;
      } catch { /* ignore */ }
    };
    const gorunur = () => { if (document.visibilityState === 'visible') al(); };
    al();
    document.addEventListener('visibilitychange', gorunur);
    return () => {
      aktif = false;
      document.removeEventListener('visibilitychange', gorunur);
      if (kilit) kilit.release().catch(() => {});
    };
  }, [caliyor]);

  // Kilit ekranı ve kulaklık kumandası (Media Session API)
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return undefined;
    const ms = navigator.mediaSession;
    try {
      if (typeof window !== 'undefined' && 'MediaMetadata' in window) {
        ms.metadata = new window.MediaMetadata({
          title: `${day}. ${tt('Gün')} · ${anlatim.baslik}`,
          artist: sesVar ? tt('Anlatım: Melike Dursun') : tt('Dönüş Yolu'),
          album: tt('Dönüş Yolu'),
          artwork: [
            { src: '/ikon/icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: '/ikon/icon-512.png', sizes: '512x512', type: 'image/png' },
          ],
        });
      }
      ms.playbackState = caliyor ? 'playing' : 'paused';
      ms.setActionHandler('play', () => baslat());
      ms.setActionHandler('pause', () => durakla());
      ms.setActionHandler('previoustrack', () => git(idx - 1));
      ms.setActionHandler('nexttrack', () => git(idx + 1));
      ms.setActionHandler('seekbackward', () => sar(-10));
      ms.setActionHandler('seekforward', () => sar(10));
    } catch { /* ignore */ }
    return () => {
      try {
        ['play', 'pause', 'previoustrack', 'nexttrack', 'seekbackward', 'seekforward'].forEach((a) => ms.setActionHandler(a, null));
      } catch { /* ignore */ }
    };
  }, [day, anlatim.baslik, sesVar, caliyor, idx, baslat, durakla, git, sar, tt]);

  useEffect(() => {
    if (!sesVar || !toplam || typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    try {
      if (typeof navigator.mediaSession.setPositionState === 'function') {
        navigator.mediaSession.setPositionState({
          duration: Math.max(0.1, toplam),
          playbackRate: hiz,
          position: Math.max(0, Math.min(toplam, t)),
        });
      }
    } catch { /* ignore */ }
  }, [sesVar, toplam, t, hiz]);

  // Klavye kısayolları: Boşluk oynat/duraklat, Oklar önceki/sonraki bölüm, Esc kapat
  useEffect(() => {
    const tus = (e) => {
      if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        if (caliyor) durakla(); else baslat();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        git(idx + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        git(idx - 1);
      } else if (e.key === 'Escape') {
        navigate(`/donus/gun/${day}`);
      }
    };
    window.addEventListener('keydown', tus);
    return () => window.removeEventListener('keydown', tus);
  }, [caliyor, durakla, baslat, git, idx, navigate, day]);

  const hizDegis = () => {
    const siradaki = HIZLAR[(HIZLAR.indexOf(hiz) + 1) % HIZLAR.length];
    setHiz(siradaki);
    try { localStorage.setItem(HIZ_KEY, String(siradaki)); } catch { /* ignore */ }
  };

  const kaydirBas = (e) => {
    if (!e.touches || e.touches.length !== 1) return;
    dokunus.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };
  const kaydirBit = (e) => {
    if (!dokunus.current || !e.changedTouches || !e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - dokunus.current.x;
    const dy = e.changedTouches[0].clientY - dokunus.current.y;
    dokunus.current = null;
    if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      git(dx < 0 ? idx + 1 : idx - 1);
    }
  };

  const muzikDegis = () => {
    const a = !muzikAcik;
    muzik.ayarla({ a });
    setMuzikAcik(a);
    if (a && caliyor) muzik.ruh(b.ruh || 'huzur');
  };

  const tamamla = () => {
    markDayRead(day);
    setTamam(true);
  };

  const dk = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  // Kabuğun katmanından çıkıp en üste (uygulamanın baloncukları ve menüsü dahil her şeyin üstüne)
  return createPortal((
    <div ref={kokRef} className="fixed inset-0 z-[80] flex flex-col" data-testid="donus-dinle"
      style={{ color: KREM, '--nefes': 0 }}>
      <Gokyuzu renk={renk} glow={glow} />

      {lang === 'tr' && (
        <audio ref={sesRef} src={sesDosyasi(day)} preload="metadata"
          onLoadedMetadata={(e) => { if (e.currentTarget.duration > 2) { setSure(e.currentTarget.duration); setSesVar(true); } }}
          onError={() => setSesVar(false)}
          onPlay={() => setCaliyor(true)}
          onPause={() => setCaliyor(false)}
          onTimeUpdate={(e) => setT(e.currentTarget.currentTime)}
          onEnded={() => { setCaliyor(false); setBitti(true); }} />
      )}

      {/* Üst çubuk */}
      <div className="relative z-10 flex items-center gap-2 px-4" style={{ paddingTop: 'max(14px, env(safe-area-inset-top))' }}>
        <button type="button" onClick={() => navigate(`/donus/gun/${day}`)} aria-label={tt('Kapat')}
          className="w-10 h-10 shrink-0 rounded-2xl flex items-center justify-center active:scale-90"
          style={{ background: alpha('#FFFFFF', 0.08), border: `1px solid ${alpha('#FFFFFF', 0.12)}` }}>
          <X size={17} color={KREM} />
        </button>
        <button type="button" onClick={() => maxOpen > 1 && setGunSeciciAcik((v) => !v)}
          className={`flex-1 min-w-0 text-center ${maxOpen > 1 ? 'active:opacity-75' : ''}`}>
          <p className="text-[9px] font-black uppercase tracking-[0.34em]" style={{ color: glow }}>{tt('Dönüş Yolu')}</p>
          <p className="text-[12px] font-bold truncate flex items-center justify-center gap-1" style={{ color: alpha(KREM, 0.85) }}>
            <span>{day}. {tt('Gün')} · {anlatim.baslik}</span>
            {maxOpen > 1 && <ChevronDown size={12} style={{ color: glow, transform: gunSeciciAcik ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />}
          </p>
        </button>
        <div className="flex items-center gap-1.5 shrink-0">
          <button type="button" onClick={hizDegis} aria-label={tt('Oynatma hızı')}
            className="h-10 px-2.5 rounded-2xl flex items-center justify-center text-[11px] font-black tabular-nums active:scale-90"
            style={{ background: alpha('#FFFFFF', hiz !== 1 ? 0.14 : 0.08), border: `1px solid ${alpha(hiz !== 1 ? glow : '#FFFFFF', hiz !== 1 ? 0.45 : 0.12)}`, color: hiz !== 1 ? glow : KREM }}>
            {hiz === 1 ? '1×' : `${hiz}×`}
          </button>
          <button type="button" onClick={muzikDegis} aria-label={tt('Ney sesi')}
            className="w-10 h-10 rounded-2xl flex items-center justify-center active:scale-90"
            style={{ background: alpha('#FFFFFF', 0.08), border: `1px solid ${alpha('#FFFFFF', 0.12)}` }}>
            {muzikAcik ? <Music size={16} color={glow} /> : <Music2 size={16} color={SOLUK} style={{ opacity: 0.5 }} />}
          </button>
        </div>
      </div>

      {/* Açık günler hızlı seçici (üst başlığa dokununca açılır) */}
      <AnimatePresence>
        {gunSeciciAcik && maxOpen > 1 && (
          <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
            className="relative z-20 px-4 pt-2">
            <div className="max-w-[560px] mx-auto rounded-2xl p-2 flex items-center gap-1.5 overflow-x-auto scrollbar-hide"
              style={{ background: alpha('#07130F', 0.92), border: `1px solid ${alpha(glow, 0.28)}`, backdropFilter: 'blur(12px)' }}>
              {Array.from({ length: maxOpen }, (_, i) => i + 1).map((g) => (
                <button key={g} type="button" onClick={() => { setGunSeciciAcik(false); if (g !== day) navigate(`/donus/dinle/${g}`); }}
                  className="w-8 h-8 shrink-0 rounded-xl text-[11px] font-black tabular-nums flex items-center justify-center active:scale-90"
                  style={{
                    background: g === day ? glow : alpha('#FFFFFF', 0.08),
                    color: g === day ? '#0B1210' : KREM,
                  }}>
                  {g}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Kandil */}
      <div className="relative z-10 mt-2">
        <Kandil glow={glow} kucuk={b.tip !== 'baslik' && b.tip !== 'kapanis'} />
      </div>

      {/* Sahne metni (sağa/sola kaydırarak bölüm değiştir) */}
      <div className="relative z-10 flex-1 min-h-0 px-6 overflow-y-auto"
        style={{ WebkitOverflowScrolling: 'touch' }}
        onTouchStart={kaydirBas} onTouchEnd={kaydirBit}>
        <div className="max-w-[560px] mx-auto pb-6 min-h-full flex flex-col justify-center">
          <AnimatePresence mode="wait">
            {!kapanis ? (
              <motion.div key={idx} style={{ transformPerspective: 1000, transformOrigin: '50% 100%' }}
                initial={{ opacity: 0, y: 22, rotateX: -14, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
                exit={{ opacity: 0, y: -14, rotateX: 10, scale: 0.98 }}
                transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}>
                <Bolum b={b} renk={renk} glow={glow} tt={tt} lang={lang} toplamOkuma={toplamOkuma} />
              </motion.div>
            ) : (
              <motion.div key="son" className="text-center"
                initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9 }}>
                <p className="text-[20px] leading-snug mb-1" style={{ fontFamily: "'Playfair Display', serif", color: KREM }}>{b.metin}</p>
                <p className="text-[14px] italic mb-6" style={{ color: alpha(glow, 0.95) }}>{tt('Allah’a emanet ol.')}</p>
                <div className="space-y-2.5">
                  <div className={`fx-cevir ${tamam ? 'acik' : ''}`}>
                    <div className="fx-cevir-ic">
                      <button type="button" onClick={tamamla} disabled={tamam} data-testid="dinle-tamamla"
                        className="fx-on w-full py-4 rounded-2xl text-[15px] font-black flex items-center justify-center gap-2 active:scale-[0.97] transition-transform"
                        style={{ background: `linear-gradient(135deg, ${renk}, ${glow})`, color: '#0B1210', boxShadow: `0 10px 40px ${alpha(glow, 0.35)}` }}>
                        <Check size={17} strokeWidth={3} /> {tt('Bugünü tamamladım')}
                      </button>
                      <div className="fx-arka w-full rounded-2xl flex items-center justify-center gap-2 text-[14px] font-black"
                        style={{ background: alpha(glow, 0.16), border: `1px solid ${alpha(glow, 0.45)}`, color: glow }}>
                        <Check size={16} strokeWidth={3} /> {tt('Bugün tamamlandı')} · {day}/{LAST_DAY}
                      </div>
                    </div>
                  </div>
                  {bag && (
                    <button type="button" onClick={() => navigate(bag.yol)}
                      className="w-full py-3.5 px-4 rounded-2xl flex items-center gap-3 text-start"
                      style={{ background: alpha('#FFFFFF', 0.07), border: `1px solid ${alpha('#FFFFFF', 0.14)}` }}>
                      <span className="text-xl">{bag.emoji}</span>
                      <span className="flex-1 min-w-0">
                        <span className="block text-[9.5px] font-black uppercase tracking-[0.22em]" style={{ color: glow }}>{tt('Hazineden bugüne')}</span>
                        <span className="block text-[14px] font-bold" style={{ color: KREM }}>{tt(bag.etiket)}</span>
                      </span>
                      <ArrowRight size={16} color={SOLUK} />
                    </button>
                  )}
                  {day < maxOpen && (
                    <button type="button" onClick={() => navigate(`/donus/dinle/${day + 1}`)}
                      className="w-full py-3.5 px-4 rounded-2xl text-[13.5px] font-black flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
                      style={{ background: alpha(glow, 0.14), border: `1px solid ${alpha(glow, 0.4)}`, color: glow }}>
                      <Play size={14} fill={glow} /> {tt('Sonraki günü dinle')} · {day + 1}. {tt('Gün')}
                    </button>
                  )}
                  <div className="flex gap-2.5">
                    <button type="button" onClick={() => { git(0); setTimeout(baslat, 50); }}
                      className="flex-1 py-3 rounded-2xl text-[12.5px] font-bold flex items-center justify-center gap-1.5"
                      style={{ background: alpha('#FFFFFF', 0.06), border: `1px solid ${alpha('#FFFFFF', 0.12)}`, color: alpha(KREM, 0.85) }}>
                      <RotateCcw size={14} /> {tt('Baştan dinle')}
                    </button>
                    <button type="button" onClick={() => navigate(`/donus/gun/${day}`)}
                      className="flex-1 py-3 rounded-2xl text-[12.5px] font-bold flex items-center justify-center gap-1.5"
                      style={{ background: alpha('#FFFFFF', 0.06), border: `1px solid ${alpha('#FFFFFF', 0.12)}`, color: alpha(KREM, 0.85) }}>
                      <BookOpen size={14} /> {tt('Metni oku')}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Alt kumanda */}
      <div className="relative z-10 px-5" style={{ paddingBottom: 'max(18px, env(safe-area-inset-bottom))' }}>
        <div className="max-w-[560px] mx-auto">
          {/* Bölüm şeridi */}
          <div className="flex gap-[3px] mb-3" role="group" aria-label={tt('Bölümler')}>
            {anlatim.bolumler.map((x, i) => {
              const bas = zamanlar[i];
              const son = i + 1 < zamanlar.length ? zamanlar[i + 1] : toplam;
              const dolu = t >= son ? 1 : t <= bas ? 0 : (t - bas) / Math.max(0.1, son - bas);
              return (
                <button key={i} type="button" onClick={() => git(i)} aria-label={`${i + 1}`}
                  className="h-[5px] rounded-full overflow-hidden" style={{ flex: Math.max(0.6, son - bas), background: alpha(KREM, 0.16) }}>
                  <span className="block h-full rounded-full" style={{ width: `${(bitti ? 1 : dolu) * 100}%`, background: i === idx ? glow : alpha(glow, 0.7) }} />
                </button>
              );
            })}
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[10.5px] font-bold tabular-nums w-24" style={{ color: SOLUK }}>
              {dk(Math.min(t, toplam || 0))} / {dk(toplam || 0)}
            </span>
            <div className="flex items-center gap-4">
              <button type="button" onClick={() => git(idx - 1)} aria-label={tt('Önceki')} className="p-2 active:scale-90">
                <SkipBack size={20} color={KREM} />
              </button>
              <motion.button type="button" whileTap={{ scale: 0.92 }} onClick={caliyor ? durakla : baslat}
                aria-label={caliyor ? tt('Duraklat') : tt('Dinle')} data-testid="dinle-oynat"
                className="w-16 h-16 rounded-full flex items-center justify-center"
                style={{ background: `linear-gradient(135deg, ${renk}, ${glow})`, boxShadow: `0 0 34px ${alpha(glow, 0.45)}` }}>
                {caliyor ? <Pause size={24} color="#0B1210" fill="#0B1210" /> : <Play size={24} color="#0B1210" fill="#0B1210" style={{ marginLeft: 3 }} />}
              </motion.button>
              <button type="button" onClick={() => git(idx + 1)} aria-label={tt('Sonraki')} className="p-2 active:scale-90">
                <SkipForward size={20} color={KREM} />
              </button>
            </div>
            <span className="text-[10px] font-bold w-24 text-end leading-tight" style={{ color: SOLUK }}>
              {sesVar ? tt('Anlatım: Melike Dursun') : sesVar === false ? tt('Okuma modu') : '…'}
            </span>
          </div>
        </div>
      </div>

      {/* Tarayıcı kendiliğinden başlatmaya izin vermediyse tek dokunuş */}
      <AnimatePresence>
        {dokun && (
          <motion.button type="button" onClick={baslat} className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ background: alpha('#030706', 0.72), backdropFilter: 'blur(6px)' }}>
            <span className="w-20 h-20 rounded-full flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${renk}, ${glow})` }}>
              <Play size={30} color="#0B1210" fill="#0B1210" style={{ marginLeft: 4 }} />
            </span>
            <span className="text-[15px] font-bold" style={{ color: KREM }}>{tt('Dinlemeye başla')}</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  ), document.body);
}
