import React, { forwardRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HAYAL_CSS, MUREKKEP } from './siluet';
import { sahneAl, ISIK } from './sahneler';

// 🕯️ HAYAL PERDESİ — sahne tuvali (performans + tekil SVG Defs ID koruması)
// Arkadan kandille aydınlanan bez perde. Işık, anlatıcının sesiyle "nefes alır":
// üst bileşen kök öğeye --nefes (0…1) CSS değişkenini yazar; perde bununla parlar.

export const STATIK_CSS = `.hy-statik, .hy-statik * { animation: none !important; transition: none !important; }`;

export const Defs = () => (
  <defs>
    <radialGradient id="hyHale">
      <stop offset="0%" stopColor="#FFF1CC" stopOpacity="0.95" />
      <stop offset="45%" stopColor="#FFD98A" stopOpacity="0.35" />
      <stop offset="100%" stopColor="#FFD98A" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="hyNur">
      <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
      <stop offset="18%" stopColor="#FFF4D6" stopOpacity="0.95" />
      <stop offset="50%" stopColor="#FFE3A3" stopOpacity="0.35" />
      <stop offset="100%" stopColor="#FFE3A3" stopOpacity="0" />
    </radialGradient>
  </defs>
);

/** Sayfa başına bir kez basılan ortak SVG tanım havuzu — iOS Safari'de çoklu id="hyHale" çakışmasını önler. */
export function HayalDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute', pointerEvents: 'none' }} aria-hidden>
      <Defs />
    </svg>
  );
}

/** Dikey ekran (telefon) mı? Sahne o zaman ortadan kırpılır, olay merkezde kalır. */
export function useDikey() {
  const sor = () => (typeof window !== 'undefined' && window.innerHeight > window.innerWidth * 1.05);
  const [d, setD] = useState(sor);
  useEffect(() => {
    const f = () => setD(sor());
    window.addEventListener('resize', f);
    return () => window.removeEventListener('resize', f);
  }, []);
  return d;
}

/** Tek sahne çizimi — statik=true olduğunda kart önizlemelerinde animasyon çalışmaz (0 GPU yükü). */
export function SahneCizim({ id, sure = 40, kirp, statik = false, defs = false }) {
  const s = sahneAl(id);
  const k = s.kamera || { oz: '50% 60%', z: [1, 1.06] };
  if (statik) {
    return (
      <svg
        className="hy-statik"
        viewBox={kirp ? '330 120 940 780' : '0 0 1600 900'}
        preserveAspectRatio="xMidYMid slice"
        aria-hidden
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      >
        {defs && <Defs />}
        {s.ciz()}
      </svg>
    );
  }
  return (
    <motion.svg
      viewBox={kirp ? '330 120 940 780' : '0 0 1600 900'}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      initial={{ scale: k.z[0] }}
      animate={{ scale: k.z[1] }}
      transition={{ duration: sure, ease: 'linear' }}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', transformOrigin: k.oz }}
    >
      {defs && <Defs />}
      {s.ciz()}
    </motion.svg>
  );
}

/** Perde ışığı + bez dokusu + kandil titremesi */
export function PerdeIsigi({ isik = 'gece', statik = false }) {
  const I = ISIK[isik] || ISIK.gece;
  if (statik) {
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(75% 70% at 50% 58%, ${I.ic} 0%, ${I.dis} 100%)`,
        }}
      />
    );
  }
  return (
    <>
      <motion.div
        key={isik}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.6 }}
        style={{ position: 'absolute', inset: 0, background: `radial-gradient(75% 70% at 50% 58%, ${I.ic} 0%, ${I.dis} 100%)` }}
      />
      {/* kandil titremesi + sesle nefes */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          mixBlendMode: 'screen',
          pointerEvents: 'none',
          background: 'radial-gradient(55% 50% at 50% 70%, rgba(255,226,160,.55), rgba(255,226,160,0) 70%)',
          opacity: 'calc(0.25 + var(--nefes, 0) * 0.75)',
          transition: 'opacity .12s linear',
          animation: 'hyKandilTitre 3.7s ease-in-out infinite',
        }}
      />
      {/* bez lifleri */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          opacity: 0.16,
          mixBlendMode: 'multiply',
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(60,30,10,.35) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgba(60,30,10,.25) 0 1px, transparent 1px 4px)',
        }}
      />
    </>
  );
}

const CERCEVE_CSS = `
@keyframes hyKandilTitre { 0%,100% { filter: brightness(1) } 20% { filter: brightness(1.08) } 45% { filter: brightness(.94) } 70% { filter: brightness(1.05) } }
@keyframes hyZerre { from { transform: translateY(0) } to { transform: translateY(-120vh) } }
@keyframes hyTomarAc { from { clip-path: inset(48% 0 48% 0) } to { clip-path: inset(0 0 0 0) } }
`;

/** Toz zerreleri: perdenin önünde ışıkta süzülen hafif noktalar */
function Zerreler() {
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      {Array.from({ length: 14 }, (_, i) => (
        <span
          key={i}
          style={{
            position: 'absolute',
            left: `${(i * 47) % 100}%`,
            top: `${100 + (i % 5) * 8}%`,
            width: 2 + (i % 3),
            height: 2 + (i % 3),
            borderRadius: '50%',
            background: 'rgba(255,236,190,.5)',
            animation: `hyZerre ${18 + (i % 6) * 4}s linear ${-(i * 3.1)}s infinite`,
          }}
        />
      ))}
    </div>
  );
}

/** Ahşap çerçeve (üst ve alt) */
function Cerceve() {
  const ahsap = 'linear-gradient(180deg, #3b2312, #1c0f07)';
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 'clamp(12px, 2vh, 20px)', background: ahsap, boxShadow: '0 6px 18px rgba(0,0,0,.6)', zIndex: 2 }} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 'clamp(16px, 2.6vh, 26px)', background: ahsap, boxShadow: '0 -6px 18px rgba(0,0,0,.6)', zIndex: 2 }} />
      <div style={{ position: 'absolute', inset: 0, boxShadow: 'inset 0 0 150px 34px rgba(10,4,0,.84)', pointerEvents: 'none', zIndex: 1 }} />
    </>
  );
}

/** Ayet ya da söz için açılan tomar */
export function Tomar({ children, genis = 560 }) {
  const cubuk = { height: 14, borderRadius: 7, background: 'linear-gradient(180deg, #5a3a1e, #2a170a)', boxShadow: '0 4px 10px rgba(0,0,0,.45)', margin: '0 -12px' };
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10, transition: { duration: 0.45 } }}
      transition={{ duration: 0.45 }}
      style={{ width: '100%', maxWidth: genis, margin: '0 auto' }}
    >
      <div style={cubuk} />
      <div
        style={{
          animation: 'hyTomarAc 0.9s cubic-bezier(.2,.8,.2,1) both',
          padding: '20px 20px 16px',
          background: 'linear-gradient(180deg, #F6E7C4, #EBD6A8 60%, #E2C893)',
          color: MUREKKEP,
          boxShadow: 'inset 0 0 40px rgba(120,70,20,.35), 0 30px 60px -20px rgba(0,0,0,.6)',
        }}
      >
        {children}
      </div>
      <div style={cubuk} />
    </motion.div>
  );
}

/**
 * Hayal Perdesi.
 * props: sahne (id) · tomar (düğüm ya da null) · ust/alt (denetim katmanları) · sure (kamera süresi)
 * ref: kök öğe — üst bileşen --nefes değişkenini buraya yazar.
 */
const HayalPerdesi = forwardRef(function HayalPerdesi({ sahne, tomar, ust, alt, sure = 45, style, altBosluk = 0 }, ref) {
  const s = sahneAl(sahne);
  const dikey = useDikey();
  return (
    <div ref={ref} data-testid="hayal-perdesi" style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#0b0602', ...style }}>
      <style>{HAYAL_CSS + CERCEVE_CSS + STATIK_CSS}</style>
      <HayalDefs />
      <PerdeIsigi isik={s.isik} />
      <AnimatePresence>
        <motion.div
          key={sahne}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 1.0 } }}
          transition={{ duration: 1.3 }}
          style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: dikey ? altBosluk : 0 }}
        >
          <SahneCizim id={sahne} sure={sure} kirp={dikey} />
        </motion.div>
      </AnimatePresence>
      {dikey && altBosluk > 0 && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: altBosluk + 2, background: 'linear-gradient(180deg, #170d06, #0b0602)' }} />}
      <Zerreler />
      <Cerceve />
      {/* üst katman: denetimler ve tomar */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 3, display: 'flex', flexDirection: 'column' }}>
        {ust}
        <div style={{ flex: 1, display: 'grid', placeItems: 'center', padding: '12px 18px', minHeight: 0, overflowY: 'auto' }}>
          <AnimatePresence mode="wait">{tomar}</AnimatePresence>
        </div>
        {alt}
      </div>
    </div>
  );
});

export default HayalPerdesi;
