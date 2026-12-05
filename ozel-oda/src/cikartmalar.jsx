import React from 'react';

// 🎨 TERABITHIA ÇIKARTMALARI — Gerçek insan olmayan, tamamen stilize illüstrasyon (SVG) çıkartmalar.
// Mesajlaşırken tek dokunuşla gönderilir, ekranda animasyonlu açılır ve 10 sn sonra silinir.

export const CIKARTMALAR = [
  {
    id: 'opusen',
    ad: 'Öpüşen',
    etiket: 'Mwah! 💋',
    anim: 'cik-zipla',
  },
  {
    id: 'dudak',
    ad: 'Dudak Isıran',
    etiket: 'Mmm… 🫦',
    anim: 'cik-titret',
  },
  {
    id: 'roket',
    ad: 'Roket Kalktı',
    etiket: 'KALKTI! 🚀',
    anim: 'cik-roket',
  },
  {
    id: 'yalar',
    ad: 'Yalar mısın?',
    etiket: 'Yalar mısın? 🍭',
    anim: 'cik-salla',
  },
  {
    id: 'ates',
    ad: 'Alev Alev',
    etiket: 'Yanıyorum 🔥',
    anim: 'cik-nabiz',
  },
  {
    id: 'isir',
    ad: 'Tatlı Isırık',
    etiket: 'Isırırım 🍓',
    anim: 'cik-zipla',
  },
  {
    id: 'gel',
    ad: 'Hemen Gel',
    etiket: 'Bana Gel ⚡',
    anim: 'cik-titret',
  },
  {
    id: 'saril',
    ad: 'Sıkı Sarıl',
    etiket: 'Sıkı Sarıl 💞',
    anim: 'cik-nabiz',
  },
  {
    id: 'gozkirp',
    ad: 'Göz Kırpma',
    etiket: 'Sadece Sen 😉',
    anim: 'cik-salla',
  },
  {
    id: 'terabithia',
    ad: 'Terabithia',
    etiket: 'Terabithia ✨',
    anim: 'cik-suz',
  },
];

export function CikartmaSvg({ id, size = 110 }) {
  switch (id) {
    case 'opusen':
      // İki stilize pembe-mor sevimli kalp karakteri öpüşürken + pembe kıvılcım
      return (
        <svg width={size} height={size} viewBox="0 0 120 120" fill="none">
          <defs>
            <radialGradient id="cOp1" cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#ff9ec7" />
              <stop offset="100%" stopColor="#e11d74" />
            </radialGradient>
            <radialGradient id="cOp2" cx="60%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#d8b4fe" />
              <stop offset="100%" stopColor="#7c3aed" />
            </radialGradient>
          </defs>
          {/* Sol karakter (kalp yüz) */}
          <path d="M34 86 C14 70 10 46 24 34 C34 26 46 32 52 44 C56 54 54 74 34 86 Z" fill="url(#cOp1)" stroke="#ffd6e8" strokeWidth="2" />
          <path d="M26 52 Q31 47 36 52" stroke="#3a0820" strokeWidth="2.8" strokeLinecap="round" fill="none" />
          <circle cx="30" cy="60" r="4.5" fill="#ff4d8d" opacity="0.55" />
          <path d="M46 57 Q53 54 55 59 Q51 64 46 61 Z" fill="#ff3377" />
          {/* Sağ karakter (kalp yüz) */}
          <path d="M86 86 C106 70 110 46 96 34 C86 26 74 32 68 44 C64 54 66 74 86 86 Z" fill="url(#cOp2)" stroke="#ede9fe" strokeWidth="2" />
          <path d="M84 52 Q89 47 94 52" stroke="#220842" strokeWidth="2.8" strokeLinecap="round" fill="none" />
          <circle cx="90" cy="60" r="4.5" fill="#f472b6" opacity="0.55" />
          <path d="M74 57 Q67 54 65 59 Q69 64 74 61 Z" fill="#ec4899" />
          {/* Ortada öpücük kalbi & yıldızlar */}
          <path d="M60 44 C56 36 47 38 49 45 C51 50 60 56 60 56 C60 56 69 50 71 45 C73 38 64 36 60 44 Z" fill="#ffe066" stroke="#fff" strokeWidth="1.5" />
          <circle cx="60" cy="24" r="4" fill="#ff99cc" />
          <circle cx="48" cy="28" r="2.5" fill="#fde68a" />
          <circle cx="72" cy="28" r="2.5" fill="#fde68a" />
          <rect x="26" y="92" width="68" height="22" rx="11" fill="rgba(20,5,25,0.82)" stroke="#ff85b3" strokeWidth="1.4" />
          <text x="60" y="107" textAnchor="middle" fill="#ffe9f3" fontSize="12" fontWeight="800" fontFamily="system-ui, sans-serif">MWAH! 💋</text>
        </svg>
      );

    case 'dudak':
      // Parlak neon pembe stilize dudak ısıran vektör çizim
      return (
        <svg width={size} height={size} viewBox="0 0 120 120" fill="none">
          <defs>
            <linearGradient id="cDudak" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ff7ab8" />
              <stop offset="50%" stopColor="#e11d64" />
              <stop offset="100%" stopColor="#880e4f" />
            </linearGradient>
          </defs>
          {/* Üst dudak */}
          <path
            d="M16 54 C28 32 46 30 60 42 C74 30 92 32 104 54 C90 56 76 58 60 56 C44 58 30 56 16 54 Z"
            fill="url(#cDudak)"
            stroke="#ffc2dc"
            strokeWidth="2"
          />
          {/* Parlak dişler (alt dudağı hafifçe ısırıyor) */}
          <path
            d="M36 55 L84 55 L80 68 C74 71 66 71 60 69 C54 71 46 71 40 68 Z"
            fill="#fff8fb"
            stroke="#f9c6dc"
            strokeWidth="1.5"
          />
          <line x1="50" y1="56" x2="50" y2="68" stroke="#f3d5e3" strokeWidth="1.2" />
          <line x1="60" y1="56" x2="60" y2="69" stroke="#f3d5e3" strokeWidth="1.2" />
          <line x1="70" y1="56" x2="70" y2="68" stroke="#f3d5e3" strokeWidth="1.2" />
          {/* Alt dudak (ısırılmış kıvrım) */}
          <path
            d="M20 56 C28 84 46 92 60 92 C74 92 92 84 100 56 C88 66 74 72 60 70 C46 72 32 66 20 56 Z"
            fill="url(#cDudak)"
            stroke="#ffc2dc"
            strokeWidth="2"
          />
          {/* Parlama ışıkları */}
          <ellipse cx="44" cy="43" rx="8" ry="2.6" transform="rotate(-14 44 43)" fill="#fff" opacity="0.55" />
          <ellipse cx="70" cy="81" rx="11" ry="3.2" transform="rotate(-8 70 81)" fill="#fff" opacity="0.48" />
          {/* Yıldız parıltı */}
          <path d="M96 24 L99 31 L106 34 L99 37 L96 44 L93 37 L86 34 L93 31 Z" fill="#fde68a" />
          <rect x="24" y="95" width="72" height="21" rx="10.5" fill="rgba(22,4,20,0.86)" stroke="#ff7ab8" strokeWidth="1.4" />
          <text x="60" y="109.5" textAnchor="middle" fill="#ffd9eb" fontSize="11.5" fontWeight="800" fontFamily="system-ui, sans-serif">MMM… 🫦</text>
        </svg>
      );

    case 'roket':
      // "KALKTI!" yazılı alevli karikatür roket çıkartması
      return (
        <svg width={size} height={size} viewBox="0 0 120 120" fill="none">
          <defs>
            <linearGradient id="cRoketGovde" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fff1f5" />
              <stop offset="55%" stopColor="#f472b6" />
              <stop offset="100%" stopColor="#be185d" />
            </linearGradient>
            <linearGradient id="cAlev" x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="55%" stopColor="#fb923c" />
              <stop offset="100%" stopColor="#ef4444" />
            </linearGradient>
          </defs>
          {/* Hız çizgileri */}
          <line x1="22" y1="30" x2="22" y2="54" stroke="#f9a8d4" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
          <line x1="98" y1="26" x2="98" y2="50" stroke="#fde047" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
          {/* Alev */}
          <path d="M47 74 C44 88 53 96 60 100 C67 96 76 88 73 74 Z" fill="url(#cAlev)" />
          <path d="M53 74 C52 83 56 88 60 91 C64 88 68 83 67 74 Z" fill="#fef9c3" />
          {/* Kanatlar */}
          <path d="M44 54 L26 72 L43 72 Z" fill="#ec4899" stroke="#fbcfe8" strokeWidth="1.6" />
          <path d="M76 54 L94 72 L77 72 Z" fill="#ec4899" stroke="#fbcfe8" strokeWidth="1.6" />
          {/* Gövde */}
          <path d="M60 10 C74 22 80 44 76 74 L44 74 C40 44 46 22 60 10 Z" fill="url(#cRoketGovde)" stroke="#fff" strokeWidth="2" />
          {/* Burun */}
          <path d="M60 10 C67 16 71 24 73 31 L47 31 C49 24 53 16 60 10 Z" fill="#fbbf24" />
          {/* Pencere + kalp */}
          <circle cx="60" cy="48" r="10.5" fill="#1e1b4b" stroke="#fde68a" strokeWidth="2.4" />
          <path d="M60 45 C58 42 54 43 55 47 C56 49.5 60 52 60 52 C60 52 64 49.5 65 47 C66 43 62 42 60 45 Z" fill="#ff5e9c" />
          {/* "KALKTI!" rozeti */}
          <rect x="14" y="92" width="92" height="24" rx="12" fill="#be185d" stroke="#fde047" strokeWidth="2" />
          <text x="60" y="108.5" textAnchor="middle" fill="#fff9db" fontSize="13.5" fontWeight="900" letterSpacing="1" fontFamily="system-ui, sans-serif">
            KALKTI! 🚀
          </text>
        </svg>
      );

    case 'yalar':
      // Parlak kalpli lolipop / dondurma + "YALAR MISIN?" rozeti
      return (
        <svg width={size} height={size} viewBox="0 0 120 120" fill="none">
          <defs>
            <linearGradient id="cLoli" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ff85c0" />
              <stop offset="50%" stopColor="#c084fc" />
              <stop offset="100%" stopColor="#f43f5e" />
            </linearGradient>
          </defs>
          {/* Çubuk */}
          <rect x="56" y="64" width="8" height="32" rx="4" fill="#fde68a" />
          {/* Spiral şeker */}
          <circle cx="60" cy="44" r="28" fill="url(#cLoli)" stroke="#ffe4f2" strokeWidth="2.4" />
          <path
            d="M60 44 m -2 0 a 2 2 0 1 0 4 0 a 7 7 0 1 0 -14 0 a 13 13 0 1 0 26 0 a 19 19 0 1 0 -38 0"
            stroke="#fff5fa"
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="none"
            opacity="0.85"
          />
          {/* Parıltı */}
          <circle cx="93" cy="24" r="3.5" fill="#fde68a" />
          <circle cx="26" cy="26" r="2.8" fill="#ff99cc" />
          <rect x="10" y="92" width="100" height="24" rx="12" fill="rgba(26,6,34,0.88)" stroke="#f472b6" strokeWidth="1.8" />
          <text x="60" y="108" textAnchor="middle" fill="#ffe6f5" fontSize="12" fontWeight="800" fontFamily="system-ui, sans-serif">
            YALAR MISIN? 🍭
          </text>
        </svg>
      );

    case 'ates':
      return (
        <svg width={size} height={size} viewBox="0 0 120 120" fill="none">
          <defs>
            <linearGradient id="cAtes" x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="50%" stopColor="#fb7185" />
              <stop offset="100%" stopColor="#be123c" />
            </linearGradient>
          </defs>
          <path d="M60 12 C78 30 96 46 92 70 C89 88 76 96 60 96 C44 96 31 88 28 70 C24 46 42 30 60 12 Z" fill="url(#cAtes)" />
          <path d="M60 42 C53 31 37 35 41 51 C44 63 60 76 60 76 C60 76 76 63 79 51 C83 35 67 31 60 42 Z" fill="#fff1f2" opacity="0.92" />
          <rect x="16" y="92" width="88" height="23" rx="11.5" fill="rgba(30,5,14,0.88)" stroke="#fb7185" strokeWidth="1.6" />
          <text x="60" y="107.5" textAnchor="middle" fill="#ffe4e6" fontSize="11.5" fontWeight="800" fontFamily="system-ui, sans-serif">YANIYORUM 🔥</text>
        </svg>
      );

    case 'isir':
      return (
        <svg width={size} height={size} viewBox="0 0 120 120" fill="none">
          <path d="M60 22 C84 22 94 42 88 64 C83 80 71 92 60 92 C49 92 37 80 32 64 C26 42 36 22 60 22 Z" fill="#f43f5e" stroke="#fecdd3" strokeWidth="2" />
          {/* Isırık izi */}
          <circle cx="84" cy="46" r="13" fill="#180514" />
          <circle cx="80" cy="36" r="8" fill="#180514" />
          {/* Yaprak */}
          <path d="M44 26 Q60 10 76 26 Q60 32 44 26 Z" fill="#34d399" />
          <circle cx="48" cy="48" r="2.2" fill="#fde68a" />
          <circle cx="62" cy="56" r="2.2" fill="#fde68a" />
          <circle cx="52" cy="68" r="2.2" fill="#fde68a" />
          <circle cx="68" cy="74" r="2.2" fill="#fde68a" />
          <rect x="20" y="92" width="80" height="23" rx="11.5" fill="rgba(26,5,18,0.88)" stroke="#fb7185" strokeWidth="1.6" />
          <text x="60" y="107.5" textAnchor="middle" fill="#ffe4ec" fontSize="11.5" fontWeight="800" fontFamily="system-ui, sans-serif">ISIRIRIM 🍓</text>
        </svg>
      );

    case 'gel':
      return (
        <svg width={size} height={size} viewBox="0 0 120 120" fill="none">
          <circle cx="34" cy="52" r="20" fill="#ec4899" opacity="0.88" />
          <circle cx="86" cy="52" r="20" fill="#a855f7" opacity="0.88" />
          <path d="M64 26 L50 54 L62 54 L54 80 L72 48 L60 48 Z" fill="#fde047" stroke="#fff" strokeWidth="1.5" />
          <rect x="18" y="92" width="84" height="23" rx="11.5" fill="rgba(20,6,34,0.88)" stroke="#fde047" strokeWidth="1.6" />
          <text x="60" y="107.5" textAnchor="middle" fill="#fef9c3" fontSize="11.5" fontWeight="800" fontFamily="system-ui, sans-serif">BANA GEL ⚡</text>
        </svg>
      );

    case 'saril':
      return (
        <svg width={size} height={size} viewBox="0 0 120 120" fill="none">
          <circle cx="46" cy="52" r="22" fill="#f9a8d4" stroke="#fff" strokeWidth="2" />
          <circle cx="74" cy="52" r="22" fill="#c4b5fd" stroke="#fff" strokeWidth="2" />
          {/* Sevimli kapalı gözler */}
          <path d="M36 50 Q41 45 46 50" stroke="#3b0724" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <path d="M74 50 Q79 45 84 50" stroke="#240b42" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          {/* Ortada sıcak kalp */}
          <path d="M60 58 C56 51 48 53 50 60 C52 65 60 71 60 71 C60 71 68 65 70 60 C72 53 64 51 60 58 Z" fill="#f43f5e" stroke="#fff" strokeWidth="1.5" />
          <rect x="18" y="92" width="84" height="23" rx="11.5" fill="rgba(24,6,30,0.88)" stroke="#f9a8d4" strokeWidth="1.6" />
          <text x="60" y="107.5" textAnchor="middle" fill="#ffeaf4" fontSize="11.5" fontWeight="800" fontFamily="system-ui, sans-serif">SIKI SARIL 💞</text>
        </svg>
      );

    case 'gozkirp':
      return (
        <svg width={size} height={size} viewBox="0 0 120 120" fill="none">
          <circle cx="60" cy="52" r="34" fill="#2e1042" stroke="#f472b6" strokeWidth="2.6" />
          {/* Sol açık parlak göz */}
          <circle cx="46" cy="48" r="6" fill="#fff" />
          <circle cx="47.5" cy="48" r="3.2" fill="#1e082e" />
          <circle cx="49" cy="46.5" r="1.2" fill="#fff" />
          {/* Sağ göz kırpma */}
          <path d="M67 48 Q74 41 81 48" stroke="#fde68a" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          {/* Yanaklar + tebessüm */}
          <ellipse cx="38" cy="58" rx="6" ry="3.5" fill="#ff5e9c" opacity="0.65" />
          <ellipse cx="82" cy="58" rx="6" ry="3.5" fill="#ff5e9c" opacity="0.65" />
          <path d="M49 62 Q60 72 71 62" stroke="#ff99cc" strokeWidth="3" strokeLinecap="round" fill="none" />
          <rect x="16" y="92" width="88" height="23" rx="11.5" fill="rgba(22,6,34,0.88)" stroke="#fde68a" strokeWidth="1.5" />
          <text x="60" y="107.5" textAnchor="middle" fill="#fef3c7" fontSize="11.5" fontWeight="800" fontFamily="system-ui, sans-serif">SADECE SEN 😉</text>
        </svg>
      );

    case 'terabithia':
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 120 120" fill="none">
          <defs>
            <radialGradient id="cTera" cx="50%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#c084fc" />
              <stop offset="100%" stopColor="#1e0a3c" />
            </radialGradient>
          </defs>
          <circle cx="60" cy="50" r="35" fill="url(#cTera)" stroke="#f3c77a" strokeWidth="2.2" />
          {/* Hilal ay */}
          <path d="M66 26 A18 18 0 1 0 82 54 A14 14 0 1 1 66 26 Z" fill="#fef08a" />
          {/* İki parlayan yıldız (Samet & Melike) */}
          <circle cx="42" cy="56" r="4" fill="#ff85c0" />
          <circle cx="56" cy="64" r="3.2" fill="#fef08a" />
          <path d="M42 56 Q49 60 56 64" stroke="#ffd6e8" strokeWidth="1.4" strokeDasharray="2 2" />
          <rect x="12" y="92" width="96" height="23" rx="11.5" fill="rgba(18,6,34,0.9)" stroke="#f3c77a" strokeWidth="1.6" />
          <text x="60" y="107.5" textAnchor="middle" fill="#fef3c7" fontSize="11.5" fontWeight="800" fontFamily="system-ui, sans-serif">TERABITHIA ✨</text>
        </svg>
      );
  }
}
