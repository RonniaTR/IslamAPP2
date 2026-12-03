import { useTx } from '../../i18n';
import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// 🌸 ŞAKAYIK ÇİÇEĞİ (Paeonia) — Melike'nin en sevdiği çiçek.
// Katmerli taç yaprakları, altın polen kalbi ve yapraklarıyla saf SVG şakayık.
export function Sakayik({ size = 44, glow = true, pulse = false }) {
  const outer = [0, 45, 90, 135, 180, 225, 270, 315];
  const mid = [22, 82, 142, 202, 262, 322];
  const inner = [0, 72, 144, 216, 288];
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      aria-hidden
      animate={pulse ? { scale: [1, 1.07, 1], rotate: [-2, 2, -2] } : undefined}
      transition={pulse ? { duration: 4.2, repeat: Infinity, ease: 'easeInOut' } : undefined}
      style={{
        display: 'inline-block',
        flexShrink: 0,
        filter: glow ? 'drop-shadow(0 4px 14px rgba(247,168,184,0.45))' : undefined,
      }}
    >
      <defs>
        <radialGradient id="peonyOuter" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#FFD6E2" />
          <stop offset="65%" stopColor="#F48FB1" />
          <stop offset="100%" stopColor="#C94A72" />
        </radialGradient>
        <radialGradient id="peonyMid" cx="50%" cy="45%" r="58%">
          <stop offset="0%" stopColor="#FFF0F5" />
          <stop offset="60%" stopColor="#F8A8BE" />
          <stop offset="100%" stopColor="#E0638B" />
        </radialGradient>
        <radialGradient id="peonyInner" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#FFF8FA" />
          <stop offset="70%" stopColor="#FFC4D4" />
          <stop offset="100%" stopColor="#F2849E" />
        </radialGradient>
      </defs>
      {/* Yapraklar */}
      <path d="M18 68 Q6 50 26 42 Q32 56 18 68 Z" fill="#1E4D3B" opacity="0.9" />
      <path d="M82 68 Q94 50 74 42 Q68 56 82 68 Z" fill="#1E4D3B" opacity="0.9" />
      <path d="M28 84 Q14 78 18 62 Q34 68 28 84 Z" fill="#28644C" opacity="0.85" />
      <path d="M72 84 Q86 78 82 62 Q66 68 72 84 Z" fill="#28644C" opacity="0.85" />
      {/* Dış katmerli taç yapraklar */}
      {outer.map((deg) => (
        <g key={`o-${deg}`} transform={`rotate(${deg} 50 50)`}>
          <path
            d="M50 50 C34 36, 32 14, 50 11 C68 14, 66 36, 50 50 Z"
            fill="url(#peonyOuter)"
            stroke="#FDE4EC"
            strokeWidth="0.6"
            strokeOpacity="0.45"
          />
        </g>
      ))}
      {/* Orta katmerli taç yapraklar */}
      {mid.map((deg) => (
        <g key={`m-${deg}`} transform={`rotate(${deg} 50 50)`}>
          <path
            d="M50 50 C37 39, 36 21, 50 18 C64 21, 63 39, 50 50 Z"
            fill="url(#peonyMid)"
            stroke="#FFF0F5"
            strokeWidth="0.7"
            strokeOpacity="0.6"
          />
        </g>
      ))}
      {/* İç kıvrımlı şakayık yaprakları */}
      {inner.map((deg) => (
        <g key={`i-${deg}`} transform={`rotate(${deg} 50 50)`}>
          <path
            d="M50 50 C41 42, 40 28, 50 26 C60 28, 59 42, 50 50 Z"
            fill="url(#peonyInner)"
          />
        </g>
      ))}
      {/* Altın şakayık kalbi */}
      <circle cx="50" cy="50" r="8.5" fill="#FFE3A3" />
      <circle cx="50" cy="50" r="5.5" fill="#F2B860" />
      {[0, 60, 120, 180, 240, 300].map((d) => {
        const rad = (d * Math.PI) / 180;
        return (
          <circle
            key={`s-${d}`}
            cx={50 + Math.cos(rad) * 7}
            cy={50 + Math.sin(rad) * 7}
            r="1.4"
            fill="#FFF8E1"
          />
        );
      })}
    </motion.svg>
  );
}

// 🎨 ODA TEMA PAKETLERİ — Özel Oda (7 tema) + Arkadaş & Sinema Modu (4 tema).
export const ODA_TEMALARI = [
  {
    id: 'sakayik',
    ad: 'Şakayık Gece',
    emoji: '🌸',
    sky: 'radial-gradient(ellipse at 70% 10%, #2B2462 0%, #120F2E 45%, #07060F 100%)',
    glassBg: 'rgba(20, 16, 48, 0.72)',
    border: 'rgba(247, 168, 184, 0.25)',
    accent: '#F7A8B8',
    gold: '#FFE3A3',
    text: '#F6EFDD',
    muted: '#BDB6D8',
    btnGrad: 'linear-gradient(135deg, #FFE3A3, #F2B860)',
    btnText: '#2A1E05',
  },
  {
    id: 'sinema',
    ad: 'Sinema Salonu',
    emoji: '🎬',
    sky: 'radial-gradient(ellipse at 50% 5%, #3B0A1E 0%, #14050C 50%, #040204 100%)',
    glassBg: 'rgba(24, 8, 16, 0.82)',
    border: 'rgba(251, 191, 36, 0.24)',
    accent: '#FB7185',
    gold: '#FBBF24',
    text: '#FFF1F2',
    muted: '#FDA4AF',
    btnGrad: 'linear-gradient(135deg, #FBBF24, #D97706)',
    btnText: '#1F1202',
  },
  {
    id: 'zumrut',
    ad: 'Zümrüt Ravza',
    emoji: '🕌',
    sky: 'radial-gradient(ellipse at 65% 12%, #134E3A 0%, #09261C 48%, #04100B 100%)',
    glassBg: 'rgba(10, 34, 24, 0.76)',
    border: 'rgba(212, 175, 55, 0.28)',
    accent: '#6EE7B7',
    gold: '#E2BC5B',
    text: '#F4EFE3',
    muted: '#A7F3D0',
    btnGrad: 'linear-gradient(135deg, #E2BC5B, #B8860B)',
    btnText: '#091E14',
  },
  {
    id: 'mehtap',
    ad: 'Boğaz Mehtabı',
    emoji: '🌙',
    sky: 'radial-gradient(ellipse at 70% 10%, #1E3A5F 0%, #0B192C 48%, #040914 100%)',
    glassBg: 'rgba(12, 26, 48, 0.75)',
    border: 'rgba(147, 197, 253, 0.26)',
    accent: '#93C5FD',
    gold: '#FDE68A',
    text: '#F0F9FF',
    muted: '#BAE6FD',
    btnGrad: 'linear-gradient(135deg, #93C5FD, #3B82F6)',
    btnText: '#061224',
  },
  {
    id: 'amber',
    ad: 'Kandil & Kehribar',
    emoji: '🕯️',
    sky: 'radial-gradient(ellipse at 60% 12%, #4A2C11 0%, #1F1206 50%, #0A0602 100%)',
    glassBg: 'rgba(34, 20, 8, 0.78)',
    border: 'rgba(245, 158, 11, 0.28)',
    accent: '#FBBF24',
    gold: '#FDE68A',
    text: '#FEF3C7',
    muted: '#FCD34D',
    btnGrad: 'linear-gradient(135deg, #FDE68A, #F59E0B)',
    btnText: '#241402',
  },
  {
    id: 'bahar',
    ad: 'Şakayık Baharı',
    emoji: '🌺',
    sky: 'radial-gradient(ellipse at 65% 15%, #5C1D3B 0%, #2D0F1E 50%, #14060D 100%)',
    glassBg: 'rgba(46, 14, 30, 0.72)',
    border: 'rgba(244, 114, 182, 0.32)',
    accent: '#F472B6',
    gold: '#FBCFE8',
    text: '#FFF1F2',
    muted: '#F9A8D4',
    btnGrad: 'linear-gradient(135deg, #F9A8D4, #EC4899)',
    btnText: '#2A0618',
  },
  {
    id: 'lavanta',
    ad: 'Düş & Lavanta',
    emoji: '✨',
    sky: 'radial-gradient(ellipse at 70% 12%, #3B1F6E 0%, #1B0E36 50%, #090414 100%)',
    glassBg: 'rgba(28, 14, 54, 0.74)',
    border: 'rgba(192, 132, 252, 0.28)',
    accent: '#C084FC',
    gold: '#FDE68A',
    text: '#FAF5FF',
    muted: '#D8B4FE',
    btnGrad: 'linear-gradient(135deg, #E9D5FF, #A855F7)',
    btnText: '#1E0836',
  },
  // 🎬 ARKADAŞ & SİNEMA MODU TEMALARI
  {
    id: 'imax',
    ad: 'IMAX Gece',
    emoji: '🎬',
    arkadas: true,
    sky: 'radial-gradient(ellipse at 50% 0%, #172554 0%, #0B1120 48%, #030712 100%)',
    glassBg: 'rgba(12, 18, 34, 0.82)',
    border: 'rgba(56, 189, 248, 0.28)',
    accent: '#38BDF8',
    gold: '#FBBF24',
    text: '#F1F5F9',
    muted: '#94A3B8',
    btnGrad: 'linear-gradient(135deg, #38BDF8, #2563EB)',
    btnText: '#041224',
  },
  {
    id: 'neon',
    ad: 'Neon Lounge',
    emoji: '🌌',
    arkadas: true,
    sky: 'radial-gradient(ellipse at 65% 8%, #1E1B4B 0%, #0F1029 48%, #050510 100%)',
    glassBg: 'rgba(14, 16, 40, 0.8)',
    border: 'rgba(34, 211, 238, 0.3)',
    accent: '#22D3EE',
    gold: '#A78BFA',
    text: '#ECFEFF',
    muted: '#93C5FD',
    btnGrad: 'linear-gradient(135deg, #22D3EE, #6366F1)',
    btnText: '#05091E',
  },
  {
    id: 'retro',
    ad: 'Retro Sinema',
    emoji: '🍿',
    arkadas: true,
    sky: 'radial-gradient(ellipse at 50% 6%, #450A18 0%, #1C060C 48%, #070204 100%)',
    glassBg: 'rgba(28, 9, 14, 0.84)',
    border: 'rgba(245, 158, 11, 0.32)',
    accent: '#F59E0B',
    gold: '#FDE68A',
    text: '#FEF3C7',
    muted: '#FDBA74',
    btnGrad: 'linear-gradient(135deg, #FBBF24, #EA580C)',
    btnText: '#1F0C02',
  },
  {
    id: 'oyun',
    ad: 'Yayın & Oyun',
    emoji: '🎮',
    arkadas: true,
    sky: 'radial-gradient(ellipse at 50% 5%, #064E3B 0%, #071A16 48%, #030908 100%)',
    glassBg: 'rgba(8, 24, 20, 0.82)',
    border: 'rgba(52, 211, 153, 0.3)',
    accent: '#34D399',
    gold: '#BEF264',
    text: '#ECFDF5',
    muted: '#6EE7B7',
    btnGrad: 'linear-gradient(135deg, #34D399, #059669)',
    btnText: '#021A12',
  },
];

export const ARKADAS_TEMALARI = ODA_TEMALARI.filter((t) => t.arkadas);
export const OZEL_TEMALARI = ODA_TEMALARI.filter((t) => !t.arkadas);

// ✨ DOĞAL YÜZ GÜZELLEŞTİRME VE NETLİK MODELLERİ
// Yüzü yapaylaştırmadan cilt dokusunu pürüzsüzleştiren, gözleri ve yüz hatlarını daha canlı ve net gösteren filtreler.
export const BEAUTY_MODES = [
  {
    id: 'dogal',
    ad: 'Doğal Güzellik',
    aciklama: 'Yüzü değiştirmeden doğal pürüzsüzlük, sıcak ten rengi ve göz netliği',
    filter: 'url(#oda-beauty-dogal) brightness(1.06) contrast(1.04) saturate(1.08)',
  },
  {
    id: 'ipeksi',
    ad: 'İpeksi & Romantik',
    aciklama: 'Yumuşak şakayık ışıltısı ve ipeksi cilt tonu',
    filter: 'url(#oda-beauty-dogal) brightness(1.09) contrast(1.03) saturate(1.12)',
  },
  {
    id: 'net4k',
    ad: '4K Kristal Netlik',
    aciklama: 'Maksimum yüz ve göz keskinliği, canlı HD/4K kontrast',
    filter: 'url(#oda-beauty-net) brightness(1.05) contrast(1.09) saturate(1.08)',
  },
  {
    id: 'kapali',
    ad: 'Orijinal',
    aciklama: 'Filtresiz ham kamera görüntüsü',
    filter: 'none',
  },
];

/** Kamera videoları için donanım hızlandırmalı doğal cilt yumuşatma + mikro-keskinleştirme SVG filtresi. */
export function OdaBeautyDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute', pointerEvents: 'none' }} aria-hidden>
      <defs>
        {/* Doğal Güzellik: cildi hafifçe yumuşatırken göz/yüz hatlarını net tutan hibrit matris */}
        <filter id="oda-beauty-dogal" colorInterpolationFilters="sRGB">
          <feConvolveMatrix
            order="3"
            kernelMatrix="0 -0.18 0 -0.18 1.72 -0.18 0 -0.18 0"
            preserveAlpha="true"
          />
          <feComponentTransfer>
            <feFuncR type="gamma" amplitude="1.02" exponent="0.95" offset="0" />
            <feFuncG type="gamma" amplitude="1.01" exponent="0.96" offset="0" />
            <feFuncB type="gamma" amplitude="1.0" exponent="0.98" offset="0" />
          </feComponentTransfer>
        </filter>
        {/* 4K Kristal Netlik: ince detay ve netlik vurgusu */}
        <filter id="oda-beauty-net" colorInterpolationFilters="sRGB">
          <feConvolveMatrix
            order="3"
            kernelMatrix="0 -0.28 0 -0.28 2.12 -0.28 0 -0.28 0"
            preserveAlpha="true"
          />
        </filter>
      </defs>
    </svg>
  );
}

// 🌙 DÜŞ BAHÇESİ — gece bahçesi, ateş böcekleri, şakayık çiçekleri ve iki fener.
// Arkadaş / Sinema Modunda (arkadas=true) şakayıklar ve romantik öğeler gizlenir; yerine modern sinema salonu ambiyansı açılır.
// Film / ekran paylaşımı / kamera sırasında (dim=true) arka plan animasyonları durdurulur ki sıfır kasma ile 60 FPS oynasın.
export function Backdrop({ dim = false, tema = ODA_TEMALARI[0], arkadas = false }) {
  const activeTema = tema || ODA_TEMALARI[0];
  const isArkadas = arkadas || !!activeTema.arkadas;
  const flies = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        x: (i * 41) % 100,
        y: 26 + ((i * 29) % 68),
        d: 5 + (i % 6),
        dl: (i * 0.37) % 4,
      })),
    []
  );

  // Bahçedeki şakayık çiçekleri
  const peonies = [
    [48, 256, 0.95, 0],
    [82, 266, 0.75, 0.8],
    [136, 258, 0.85, 1.4],
    [265, 254, 1.0, 0.4],
    [308, 264, 0.8, 1.1],
    [348, 252, 0.92, 1.9],
  ];

  if (isArkadas) {
    return (
      <div
        aria-hidden
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 0,
          overflow: 'hidden',
          pointerEvents: 'none',
          background: activeTema.sky,
          transition: 'background .5s, opacity .5s',
          opacity: dim ? 0.55 : 1,
        }}
      >
        {/* Sinema projektörü üst ışık huzmesi */}
        <div
          style={{
            position: 'absolute',
            top: '-18%',
            left: '50%',
            transform: 'translateX(-50%)',
            width: 'min(92vw, 900px)',
            height: '58vh',
            background: `radial-gradient(ellipse at 50% 20%, ${activeTema.accent}24 0%, ${activeTema.gold}10 42%, transparent 72%)`,
            filter: 'blur(26px)',
          }}
        />
        {/* İnce sinema ızgara dokusu ve yıldız noktaları */}
        <svg
          viewBox="0 0 400 300"
          preserveAspectRatio="xMidYMid slice"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.45 }}
        >
          {Array.from({ length: 28 }, (_, i) => (
            <circle
              key={i}
              cx={(i * 61 + 17) % 400}
              cy={(i * 37 + 11) % 210}
              r={0.45 + (i % 3) * 0.35}
              fill={i % 3 === 0 ? activeTema.accent : '#E2E8F0'}
              opacity={0.25 + (i % 4) * 0.14}
            />
          ))}
          <line x1="0" y1="268" x2="400" y2="268" stroke={activeTema.accent} strokeOpacity="0.14" strokeWidth="0.6" />
        </svg>
        {/* Alt perde ambiyans yansıması */}
        <div
          style={{
            position: 'absolute',
            bottom: '-10%',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '85vw',
            height: '26vh',
            background: `radial-gradient(ellipse at 50% 80%, ${activeTema.accent}18 0%, transparent 70%)`,
          }}
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        background: activeTema.sky,
        transition: 'background .6s, opacity .6s',
        opacity: dim ? 0.45 : 1,
      }}
    >
      <svg
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMax slice"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      >
        {Array.from({ length: 32 }, (_, i) => (
          <circle
            key={i}
            cx={(i * 53) % 400}
            cy={(i * 31) % 150}
            r={0.5 + (i % 3) * 0.4}
            fill="#FFF6E0"
            opacity={0.35 + (i % 4) * 0.18}
          />
        ))}
        <circle cx="318" cy="48" r="18" fill="#FFF1C9" />
        <circle cx="326" cy="42" r="16" fill="#1A163F" />
        <path d="M0 250 Q60 228 120 240 T240 236 T400 232 V300 H0 Z" fill="#0C1A1A" />
        <path d="M0 270 Q100 250 200 266 T400 258 V300 H0 Z" fill="#081211" />
        {[[26, 238, 1.15], [102, 243, 0.85], [354, 232, 1.25], [384, 240, 0.8]].map(([x, y, s], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
            <rect x="-2" y="-10" width="4" height="14" fill="#0E1F1C" />
            <circle cx="0" cy="-18" r="12" fill="#10251F" />
            <circle cx="-8" cy="-12" r="8" fill="#10251F" />
            <circle cx="8" cy="-12" r="8" fill="#10251F" />
          </g>
        ))}
        {/* Gece rüzgârında salınan şakayıklar (Film/Ekran oynarken sabitlenir, GPU'yu yormaz) */}
        {peonies.map(([x, y, sc, dl], i) => (
          <motion.g
            key={`p-${i}`}
            animate={dim ? undefined : { rotate: [-3.5, 3.5, -3.5] }}
            transition={dim ? undefined : { duration: 4.2 + (i % 3), repeat: Infinity, delay: dl, ease: 'easeInOut' }}
            style={{ transformOrigin: `${x}px ${y + 24}px` }}
          >
            <path d={`M${x} ${y + 24} Q${x + 2} ${y + 12} ${x} ${y}`} stroke="#1F4D3D" strokeWidth="1.6" fill="none" />
            <ellipse cx={x - 4} cy={y + 11} rx="4.5" ry="2.2" transform={`rotate(-28 ${x - 4} ${y + 11})`} fill="#245A47" />
            <ellipse cx={x + 4} cy={y + 13} rx="4.5" ry="2.2" transform={`rotate(28 ${x + 4} ${y + 13})`} fill="#245A47" />
            <g transform={`translate(${x} ${y}) scale(${sc})`}>
              <circle cx="0" cy="0" r="7.5" fill="#D85B84" opacity="0.92" />
              <circle cx="-3" cy="-2" r="5.2" fill="#F48FB1" />
              <circle cx="3" cy="-2" r="5.2" fill="#F48FB1" />
              <circle cx="0" cy="3" r="5.2" fill="#F7A8B8" />
              <circle cx="0" cy="-3" r="4.6" fill="#FFC1D3" />
              <circle cx="-2" cy="1" r="3.6" fill="#FFE4EC" />
              <circle cx="2" cy="1" r="3.6" fill="#FFE4EC" />
              <circle cx="0" cy="0" r="2.1" fill="#FFE3A3" />
            </g>
          </motion.g>
        ))}
      </svg>
      {!dim &&
        flies.map((f, i) => (
          <motion.span
            key={i}
            animate={{ x: [0, 18, -10, 0], y: [0, -14, 8, 0], opacity: [0, 1, 0.6, 0] }}
            transition={{ duration: f.d, repeat: Infinity, delay: f.dl }}
            style={{
              position: 'absolute',
              left: `${f.x}%`,
              top: `${f.y}%`,
              width: 5,
              height: 5,
              borderRadius: 3,
              background: activeTema.gold,
              boxShadow: `0 0 10px 3px ${activeTema.gold}B0`,
            }}
          />
        ))}
    </div>
  );
}

function Lantern({ lit, name, side, micOn, level = 0 }) {
  const speaking = micOn && level > 0.06;
  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 4,
        width: 'clamp(74px, 22vw, 108px)',
        flexShrink: 0,
      }}
    >
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {speaking && (
          <motion.span
            aria-hidden
            animate={{ scale: [1, 1.25 + level * 0.35, 1], opacity: [0.55, 0.9, 0.55] }}
            transition={{ duration: 0.6, repeat: Infinity }}
            style={{
              position: 'absolute',
              width: 58,
              height: 58,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(247,168,184,0.55) 0%, rgba(255,210,122,0.25) 55%, transparent 75%)',
              border: '1.5px solid rgba(247,168,184,0.7)',
              pointerEvents: 'none',
            }}
          />
        )}
        <motion.svg
          width="42"
          height="58"
          viewBox="0 0 46 64"
          animate={lit ? { y: [0, -3, 0] } : { y: 0 }}
          transition={{ duration: 3, repeat: Infinity, delay: side === 'r' ? 1.2 : 0 }}
        >
          <path d="M23 2 v8" stroke="#8A7B5A" strokeWidth="2" />
          <rect x="9" y="10" width="28" height="6" rx="3" fill="#8A7B5A" />
          <path
            d="M11 16 Q6 34 11 52 H35 Q40 34 35 16 Z"
            fill={lit ? '#FFD27A' : '#2A2742'}
            stroke={speaking ? '#F7A8B8' : '#8A7B5A'}
            strokeWidth={speaking ? '2.5' : '2'}
            style={{ transition: 'fill .8s' }}
          />
          {lit && (
            <motion.ellipse
              cx="23"
              cy="36"
              rx="5"
              ry="8"
              fill="#FFF6D8"
              animate={{ scaleY: [1, 1.18, 0.92, 1] }}
              transition={{ duration: 1.6, repeat: Infinity }}
              style={{ transformOrigin: '23px 44px', transformBox: 'view-box' }}
            />
          )}
          <rect x="9" y="52" width="28" height="6" rx="3" fill="#8A7B5A" />
        </motion.svg>
      </div>
      <span
        style={{
          fontSize: 13,
          fontWeight: 700,
          color: lit ? '#FFE9B8' : '#7C7896',
          maxWidth: '100%',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          transition: 'color .8s',
        }}
      >
        {name}
      </span>
      {micOn && (
        <span
          style={{
            fontSize: 11,
            padding: '2px 8px',
            borderRadius: 99,
            background: speaking ? 'rgba(247,168,184,0.28)' : 'rgba(159,227,200,0.16)',
            color: speaking ? '#FFD6E2' : '#9FE3C8',
            border: `1px solid ${speaking ? 'rgba(247,168,184,0.5)' : 'rgba(159,227,200,0.3)'}`,
            whiteSpace: 'nowrap',
          }}
        >
          {speaking ? '🎤 Konuşuyor' : '🎤 Açık'}
        </span>
      )}
      {lit && (
        <span
          aria-hidden
          style={{
            position: 'absolute',
            width: 110,
            height: 110,
            borderRadius: 55,
            marginTop: -24,
            background: 'radial-gradient(circle, rgba(255,210,122,0.3) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />
      )}
    </div>
  );
}

/** Üst şerit: iki fener, aralarındaki ışık ipi, ortada açan şakayık + 3. ve sonraki katılımcılar için canlı bağlantı bölümü. */
export function Lanterns({
  benim,
  onun,
  onunVar,
  bagli,
  durum,
  myMic = false,
  peerMic = false,
  myLevel = 0,
  peerLevel = 0,
  participants = [],
}) {
  // 3. ve sonraki katılımcılar (ev sahibi + ilk misafir dışındakiler)
  const extraGuests = participants.length >= 3 ? participants.slice(2) : [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%' }}>
      <div
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 6,
          width: '100%',
        }}
      >
        <Lantern lit name={benim} side="l" micOn={myMic} level={myLevel} />
        <div
          style={{
            flex: 1,
            minWidth: 0,
            position: 'relative',
            height: 68,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg
            width="100%"
            height="38"
            viewBox="0 0 200 40"
            preserveAspectRatio="none"
            aria-hidden
            style={{ position: 'absolute', inset: 0, top: 6 }}
          >
            <path d="M0 18 Q100 44 200 18" fill="none" stroke="#3A3658" strokeWidth="1.5" strokeDasharray="3 5" />
            <motion.path
              d="M0 18 Q100 44 200 18"
              fill="none"
              stroke="#FFD27A"
              strokeWidth="2.5"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: bagli ? 1 : 0, opacity: bagli ? 1 : 0 }}
              transition={{ duration: 1.6, ease: 'easeInOut' }}
              style={{ filter: 'drop-shadow(0 0 4px #FFD27A)' }}
            />
          </svg>
          <div style={{ position: 'relative', zIndex: 2, marginTop: 4 }}>
            <Sakayik size={bagli ? 30 : 24} glow={bagli} pulse={bagli} />
          </div>
          <AnimatePresence mode="wait">
            <motion.span
              key={durum}
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              style={{
                fontSize: 11,
                color: bagli ? '#FFE9B8' : '#9C98B8',
                letterSpacing: 0.6,
                textAlign: 'center',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                maxWidth: '100%',
                marginTop: 2,
              }}
            >
              {durum}
            </motion.span>
          </AnimatePresence>
        </div>
        <Lantern lit={onunVar} name={onun} side="r" micOn={peerMic} level={peerLevel} />
      </div>

      {/* 3. ve sonraki katılımcılar için yukarıda canlı bağlantı şeridi */}
      {extraGuests.length > 0 && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            flexWrap: 'wrap',
            padding: '7px 10px',
            borderRadius: 16,
            background: 'rgba(20,16,48,0.62)',
            border: '1px solid rgba(255,227,163,0.22)',
          }}
        >
          <span style={{ fontSize: 11.5, fontWeight: 700, color: '#FFE9B8' }}>
            ✨ Odada {participants.length} kişi bağlı:
          </span>
          {extraGuests.map((g, idx) => (
            <div
              key={g.id || idx}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '4px 10px',
                borderRadius: 99,
                background: 'rgba(127,209,176,0.14)',
                border: '1px solid rgba(127,209,176,0.42)',
                color: '#F6EFDD',
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: '50%',
                  background: '#7FD1B0',
                  boxShadow: '0 0 8px #7FD1B0',
                  display: 'inline-block',
                }}
              />
              <span>{g.name || `Misafir ${idx + 2}`}</span>
              {g.mic && <span style={{ fontSize: 11, color: '#9FE3C8' }}>🎤</span>}
              {g.cam && <span style={{ fontSize: 11, color: '#FFE3A3' }}>📷</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** 🎬 Arkadaş & Sinema Modu üst katılımcı + canlı bağlantı çubuğu (2, 3, 4+ kişi destekli). */
export function ArkadasBaslik({
  benim,
  onun,
  onunVar,
  bagli,
  durum,
  myMic = false,
  peerMic = false,
  myLevel = 0,
  peerLevel = 0,
  tema = ODA_TEMALARI[7],
  participants = [],
  myRole = 'host',
}) {
  const activeTema = tema || ODA_TEMALARI[7] || ODA_TEMALARI[0];
  const initialChar = (s) => (s || '').trim().charAt(0).toLocaleUpperCase('tr') || '?';
  const mySpeaking = myMic && myLevel > 0.06;
  const peerSpeaking = peerMic && peerLevel > 0.06;

  // Katılımcı listesini oluştur: 2, 3, 4+ herkes ayrı canlı bağlantı kartıyla görünür
  const items =
    participants && participants.length > 0
      ? participants.map((p, idx) => {
          const isMe =
            (myRole === 'host' && p.role === 'host') ||
            (myRole === 'guest' && p.role === 'guest' && p.name === benim && idx > 0);
          return {
            key: p.id || `${p.name}-${idx}`,
            label: p.name || (p.role === 'host' ? 'Ev Sahibi' : `Katılımcı ${idx}`),
            subRole: p.role === 'host' ? 'Ev Sahibi' : isMe ? 'Sen' : `${idx + 1}. Kişi`,
            active: p.connected !== false,
            micOn: isMe ? myMic : !!p.mic,
            camOn: !!p.cam,
            speaking: isMe ? mySpeaking : idx === 1 ? peerSpeaking : false,
          };
        })
      : [
          {
            key: 'me',
            label: benim || 'Sen',
            subRole: myRole === 'host' ? 'Ev Sahibi' : 'Sen',
            active: true,
            micOn: myMic,
            camOn: false,
            speaking: mySpeaking,
          },
          {
            key: 'peer',
            label: onun || 'Arkadaşın',
            subRole: '2. Kişi',
            active: onunVar,
            micOn: peerMic,
            camOn: false,
            speaking: peerSpeaking,
          },
        ];

  const connectedCount = items.filter((x) => x.active).length;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        padding: '10px 12px',
        borderRadius: 20,
        background: activeTema.glassBg,
        border: `1px solid ${activeTema.border}`,
        backdropFilter: 'blur(12px)',
      }}
    >
      {/* Üst Bağlantı Durumu & Kişi Sayısı Satırı */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '4px 11px',
            borderRadius: 99,
            background: bagli ? `${activeTema.accent}22` : 'rgba(255,255,255,0.06)',
            border: `1px solid ${bagli ? activeTema.accent : 'rgba(255,255,255,0.12)'}`,
            color: bagli ? activeTema.gold : activeTema.muted,
            fontSize: 11.5,
            fontWeight: 700,
          }}
        >
          <span>{bagli ? '🍿' : '🎬'}</span>
          <span>{durum}</span>
        </div>
        <span style={{ fontSize: 11.5, fontWeight: 700, color: bagli ? '#9FE3C8' : activeTema.muted }}>
          ● {connectedCount} {connectedCount === 1 ? 'kişi odada' : 'kişi bağlı'}
        </span>
      </div>

      {/* Her Katılımcı İçin Ayrı Bağlantı Kartı (2., 3., 4.+ kişiler otomatik eklenir) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(auto-fit, minmax(${items.length >= 3 ? 132 : 150}px, 1fr))`,
          gap: 8,
        }}
      >
        {items.map((item) => (
          <div
            key={item.key}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              minWidth: 0,
              padding: '7px 10px',
              borderRadius: 15,
              background: item.active ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.03)',
              border: item.speaking
                ? `1.5px solid ${activeTema.accent}`
                : item.active
                ? `1px solid ${activeTema.border}`
                : '1px dashed rgba(255,255,255,0.14)',
              boxShadow: item.speaking ? `0 0 16px ${activeTema.accent}55` : 'none',
              transition: 'border-color .2s, box-shadow .2s',
            }}
          >
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 11,
                  background: item.active ? activeTema.btnGrad : 'rgba(255,255,255,0.08)',
                  color: item.active ? activeTema.btnText : activeTema.muted,
                  fontWeight: 800,
                  fontSize: 13.5,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {initialChar(item.label)}
              </div>
              <span
                style={{
                  position: 'absolute',
                  right: -2,
                  bottom: -2,
                  width: 9,
                  height: 9,
                  borderRadius: '50%',
                  background: item.active ? '#7FD1B0' : '#64748B',
                  border: '1.5px solid #0B1120',
                }}
              />
            </div>
            <div style={{ minWidth: 0, flex: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, minWidth: 0 }}>
                <span
                  style={{
                    fontSize: 12.5,
                    fontWeight: 700,
                    color: item.active ? activeTema.text : activeTema.muted,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {item.label}
                </span>
                <span
                  style={{
                    fontSize: 9.5,
                    fontWeight: 700,
                    padding: '1px 5px',
                    borderRadius: 99,
                    background: 'rgba(255,255,255,0.08)',
                    color: activeTema.muted,
                    flexShrink: 0,
                  }}
                >
                  {item.subRole}
                </span>
              </div>
              <span
                style={{
                  fontSize: 10.5,
                  color: item.speaking ? activeTema.accent : item.micOn ? '#9FE3C8' : activeTema.muted,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {item.speaking
                  ? '🎤 Konuşuyor'
                  : item.micOn
                  ? '🎤 Mikrofon açık'
                  : item.camOn
                  ? '📷 Kamera açık'
                  : item.active
                  ? '● Bağlı'
                  : 'Bağlantı bekleniyor'}
              </span>
            </div>
          </div>
        ))}
        {/* Yalnızca 1 kişi odadaysa davet slotu göster */}
        {items.length === 1 && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              padding: '7px 10px',
              borderRadius: 15,
              background: 'rgba(255,255,255,0.02)',
              border: '1px dashed rgba(255,255,255,0.16)',
              color: activeTema.muted,
              fontSize: 11.5,
            }}
          >
            <span>⏳ Arkadaşlar bekleniyor…</span>
          </div>
        )}
      </div>
    </div>
  );
}

/** Uçan kalpler ve şakayık çiçekleri (her iki taraftan). */
export function Hearts({ list }) {
  const tt = useTx();
  return (
    <div aria-hidden style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 55, overflow: 'hidden' }}>
      <AnimatePresence>
        {list.map((h) => (
          <motion.div
            key={h.id}
            initial={{ opacity: 0, y: 0, scale: 0.5, rotate: -10 }}
            animate={{
              opacity: [0, 1, 1, 0],
              y: -340,
              x: h.dx,
              scale: h.e === 'peony' ? [0.5, 1.25, 1.1] : [0.6, 1.2, 1],
              rotate: h.e === 'peony' ? [-12, 14, -8, 10] : 0,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: h.e === 'peony' ? 3.4 : 2.6, ease: 'easeOut' }}
            style={{
              position: 'absolute',
              bottom: 100,
              [h.mine ? 'left' : 'right']: `${14 + (h.id % 6) * 5}%`,
              fontSize: 30,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 2,
            }}
          >
            {h.e === 'peony' ? (
              <>
                <Sakayik size={52} glow pulse={false} />
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: '#FFD6E2',
                    background: 'rgba(26,18,48,0.75)',
                    padding: '2px 8px',
                    borderRadius: 99,
                    border: '1px solid rgba(247,168,184,0.35)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {tt("Şakayık 🌸")}
                </span>
              </>
            ) : (
              <span>{h.e}</span>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
