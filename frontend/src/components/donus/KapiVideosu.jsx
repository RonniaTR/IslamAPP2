import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
import { useTx } from '../../i18n';

// 🎬 KAPI HEP AÇIKTI — Nur Yolu'na (Dönüş Odası) girerken açılan açılış filmi (Türkçe).
//
// · Telefondaki uygulamadan ışık patlar, kemerli bir avluya girilir, en sondaki aydınlık kapıya yürünür.
// · Sesli başlamayı dener (Nur Yolu kartına dokunuş zaten bir kullanıcı hareketi). Tarayıcı izin vermezse
//   sessiz başlar ve "Sesi aç" düğmesi görünür.
// · Film, son karedeki aydınlık kapıdan altın-beyaz bir ışığa açılarak odaya bağlanır.
// · "Geç" her an bir dokunuş uzakta. Video yüklenemezse sahne beklemeden geçer.
// · Diğer diller için film henüz yok: DonusShell onlarda kapı animasyonunu (GateAnimation) gösterir.

export const KAPI_VIDEO = '/video/kapi-hep-acikti.mp4';
export const KAPI_POSTER = '/video/kapi-hep-acikti.jpg';

export default function KapiVideosu({ onDone }) {
  const tt = useTx();
  const ref = useRef(null);
  const bitti = useRef(false);
  const tBitir = useRef(null);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;
  const [sessiz, setSessiz] = useState(false);
  const [basladi, setBasladi] = useState(false);
  const [isik, setIsik] = useState(false);
  const [gecGorun, setGecGorun] = useState(false);
  const [ilerleme, setIlerleme] = useState(0);

  const bitir = () => {
    if (bitti.current) return;
    bitti.current = true;
    setIsik(true);
    tBitir.current = setTimeout(() => {
      if (onDoneRef.current) onDoneRef.current();
    }, 900);
  };

  useEffect(() => {
    const v = ref.current;
    if (!v) return undefined;
    v.muted = false;
    const p = v.play();
    if (p && p.catch) {
      p.catch(() => {
        v.muted = true;
        setSessiz(true);
        v.play().catch(() => bitir());
      });
    }
    const t1 = setTimeout(() => setGecGorun(true), 1200);
    // Ağ yavaşsa bekletme: 7 sn içinde başlamadıysa geç
    const t2 = setTimeout(() => { if (v.currentTime < 0.05) bitir(); }, 7000);
    const tus = (e) => { if (e.key === 'Escape') bitir(); };
    window.addEventListener('keydown', tus);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      if (tBitir.current) clearTimeout(tBitir.current);
      window.removeEventListener('keydown', tus);
      try { v.pause(); } catch { /* ignore */ }
    };
  }, []);

  // Son ~0,7 saniyede ışığa aç (filmin son karesi aydınlık kapı)
  const zaman = (e) => {
    const v = e.currentTarget;
    if (v.duration > 0) {
      setIlerleme(Math.min(1, v.currentTime / v.duration));
      if (v.duration - v.currentTime < 0.7) bitir();
    }
  };

  const sesAc = (e) => {
    e.stopPropagation();
    const v = ref.current;
    if (!v) return;
    v.muted = !v.muted;
    setSessiz(v.muted);
    if (v.paused) v.play().catch(() => {});
  };

  return (
    <motion.div className="fixed inset-0 z-[140] overflow-hidden" data-testid="kapi-videosu"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}
      style={{ background: '#030504' }}>
      <video ref={ref} src={KAPI_VIDEO} poster={KAPI_POSTER} playsInline preload="auto"
        className="absolute inset-0 w-full h-full" style={{ objectFit: 'cover' }}
        onPlaying={() => setBasladi(true)} onTimeUpdate={zaman} onEnded={bitir} onError={bitir} />

      {/* Kenar karartması: yazılar ve düğmeler her ekranda okunsun */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, transparent 18%, transparent 80%, rgba(0,0,0,0.35) 100%)' }} />

      <AnimatePresence>
        {gecGorun && !isik && (
          <motion.button type="button" onClick={bitir} data-testid="kapi-video-gec"
            initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="absolute right-4 px-4 py-2 rounded-full text-[12.5px] font-bold"
            style={{ top: 'max(16px, env(safe-area-inset-top))', color: '#F4EEDC', background: 'rgba(0,0,0,0.35)', border: '1px solid rgba(255,255,255,0.22)', backdropFilter: 'blur(8px)' }}>
            {tt('Geç')}
          </motion.button>
        )}
      </AnimatePresence>

      {basladi && !isik && (
        <button type="button" onClick={sesAc} aria-label={sessiz ? tt('Sesi aç') : tt('Sesi kapat')}
          className="absolute left-4 h-9 px-3 rounded-full flex items-center gap-1.5 text-[12px] font-bold"
          style={{ top: 'max(16px, env(safe-area-inset-top))', color: '#F4EEDC', background: 'rgba(0,0,0,0.35)', border: '1px solid rgba(255,255,255,0.22)', backdropFilter: 'blur(8px)' }}>
          {sessiz ? <VolumeX size={15} /> : <Volume2 size={15} />}
          {sessiz && <span>{tt('Sesi aç')}</span>}
        </button>
      )}

      {/* İnce ilerleme çizgisi */}
      {basladi && !isik && (
        <div className="absolute left-0 right-0 bottom-0 h-[2px] pointer-events-none" style={{ background: 'rgba(255,255,255,0.14)' }}>
          <div className="h-full transition-[width] duration-200 ease-linear"
            style={{ width: `${(ilerleme * 100).toFixed(1)}%`, background: 'linear-gradient(90deg, #D4AF37, #FFF3C4)' }} />
        </div>
      )}

      {/* Son: kapıdan taşan ışık */}
      <AnimatePresence>
        {isik && (
          <motion.div className="absolute inset-0 pointer-events-none"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, ease: 'easeIn' }}
            style={{ background: 'radial-gradient(circle at 50% 55%, #FFFDF4 0%, #FFE8A8 35%, #E9B84A 70%, #3A2A0A 100%)' }} />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
