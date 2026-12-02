import React from 'react';

// 🕯️ HAYAL PERDESİ — SİLUET KÜTÜPHANESİ
// Karagöz perdesinden ilham: arkadan kandille aydınlanan bez üzerinde mürekkep karası siluetler.
// KURALLAR: insan yüzü çizilmez; insanlar yalnız uzakta, küçük, yüzsüz siluettir.
// Peygamber Efendimiz (s.a.v.) HİÇBİR ZAMAN figür olarak çizilmez — yalnız NUR (ışık) olarak görünür.
// Bütün şekiller bu dosyada elle çizilmiş özgün SVG'lerdir (telif yok). Tuval: 1600 × 900.

export const MUREKKEP = '#170d06';
export const ALTIN = '#E9B65A';
export const ALTIN_ACIK = '#FFE3A3';

// Ortak CSS animasyonları (Perde bileşeni bir kez basar)
export const HAYAL_CSS = `
@keyframes hySuzul { from { transform: translateX(0) } to { transform: translateX(var(--yol, 400px)) } }
@keyframes hyGec { from { transform: translateX(-260px) } to { transform: translateX(1900px) } }
@keyframes hyGecTers { from { transform: translateX(1900px) } to { transform: translateX(-300px) } }
@keyframes hyKanat { 0%,100% { transform: scaleY(1) } 50% { transform: scaleY(-0.55) } }
@keyframes hyPirilti { 0%,100% { opacity: .25 } 50% { opacity: 1 } }
@keyframes hyAlev { 0%,100% { transform: scale(1,1) } 30% { transform: scale(.92,1.08) } 60% { transform: scale(1.06,.95) } }
@keyframes hyDon { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
@keyframes hyNabiz { 0%,100% { opacity: .75; transform: scale(1) } 50% { opacity: 1; transform: scale(1.12) } }
@keyframes hyYuksel { from { transform: translateY(90px); opacity: 0 } to { transform: translateY(0); opacity: 1 } }
@keyframes hyDus { from { transform: translateY(-40px); opacity: 0 } 15% { opacity: 1 } to { transform: translateY(var(--dus, 520px)); opacity: 0 } }
@keyframes hyFiskir { 0% { transform: translate(0,0); opacity: 0 } 10% { opacity: 1 } 100% { transform: translate(var(--fx,0px), -170px); opacity: 0 } }
@keyframes hyKazma { 0%,100% { transform: rotate(-38deg) } 45% { transform: rotate(18deg) } 55% { transform: rotate(18deg) } }
@keyframes hyToz { 0% { transform: translate(0,0) scale(.6); opacity: .0 } 20% { opacity: .55 } 100% { transform: translate(var(--tx,60px), -40px) scale(1.5); opacity: 0 } }
@keyframes hyRuzgar { from { transform: translateX(-200px); opacity: 0 } 20% { opacity: .5 } to { transform: translateX(1800px); opacity: 0 } }
@keyframes hyIz { from { stroke-dashoffset: 0 } to { stroke-dashoffset: -2000 } }
@keyframes hyCok { 0% { transform: rotate(0deg) translateY(0) } 100% { transform: rotate(7deg) translateY(16px) } }
@keyframes hyDagil { to { transform: translate(var(--dx,-120px), var(--dy,30px)) rotate(var(--dr,-40deg)); opacity: 0 } }
@keyframes hyBelir { from { opacity: 0 } to { opacity: 1 } }
@keyframes hySolar { from { opacity: 1 } to { opacity: .08 } }
@keyframes hyYurur { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-2px) } }
`;

const G = ({ x = 0, y = 0, s = 1, o = 1, children, style, className }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} style={style} className={className}>{children}</g>
);

// ───────────────────────── GÖKYÜZÜ
/** Bezdeki iğne delikleri gibi parlayan yıldızlar */
export function Yildizlar({ n = 60, ust = 0, alt = 520, seed = 1 }) {
  const r = (k) => { const v = Math.sin((k + seed * 97) * 12.9898) * 43758.5453; return v - Math.floor(v); };
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <circle key={i} cx={r(i) * 1600} cy={ust + r(i + 300) * (alt - ust)} r={0.8 + r(i + 600) * 2.2}
          fill={ALTIN_ACIK} style={{ animation: `hyPirilti ${2.5 + r(i + 900) * 4}s ease-in-out ${r(i + 1200) * 4}s infinite` }} />
      ))}
    </g>
  );
}

export function Hilal({ x = 1260, y = 150, r = 46 }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r * 3.4} fill="url(#hyHale)" opacity="0.55" />
      <path d={`M ${x + r * 0.2} ${y - r} A ${r} ${r} 0 1 0 ${x + r * 0.2} ${y + r} A ${r * 0.78} ${r * 0.78} 0 1 1 ${x + r * 0.2} ${y - r} Z`} fill={ALTIN_ACIK} />
    </g>
  );
}

export function Gunes({ x = 800, y = 640, r = 120, dogus }) {
  return (
    <g style={dogus ? { animation: 'hyYuksel 14s ease-out both' } : undefined}>
      <circle cx={x} cy={y} r={r * 3} fill="url(#hyHale)" opacity="0.8" />
      <circle cx={x} cy={y} r={r} fill={ALTIN_ACIK} opacity="0.85" />
    </g>
  );
}

// ───────────────────────── ARAZİ
export function Daglar({ kat = 'orta', y = 0 }) {
  const P = {
    uzak: { d: 'M0 520 L120 470 L230 500 L360 430 L470 480 L600 410 L720 470 L840 420 L980 480 L1110 400 L1240 470 L1380 430 L1500 480 L1600 450 L1600 900 L0 900 Z', o: 0.3 },
    orta: { d: 'M0 600 L90 560 L210 590 L330 520 L450 580 L540 545 L660 600 L780 560 L900 610 L1040 540 L1170 600 L1290 555 L1420 600 L1600 560 L1600 900 L0 900 Z', o: 0.55 },
    yakin: { d: 'M0 700 C 200 650 360 690 520 670 C 700 650 820 700 1000 680 C 1180 660 1340 700 1600 670 L1600 900 L0 900 Z', o: 0.92 },
  }[kat];
  return <path d={P.d} transform={`translate(0 ${y})`} fill={MUREKKEP} opacity={P.o} />;
}

/** İki yandan kucaklayan kayalık dağlar: Mekke vadisi */
export function Vadi({ o = 0.9 }) {
  return (
    <g fill={MUREKKEP} opacity={o}>
      <path d="M0 330 L70 300 L140 360 L230 330 L300 420 L380 470 L450 560 L520 640 L560 760 L0 900 Z" />
      <path d="M1600 300 L1520 280 L1450 340 L1360 320 L1290 410 L1210 470 L1150 560 L1080 650 L1040 760 L1600 900 Z" />
      <path d="M0 760 C 300 735 520 760 800 750 C 1080 740 1300 760 1600 740 L1600 900 L0 900 Z" opacity="0.95" />
    </g>
  );
}

export function Kumul({ y = 700, o = 0.9 }) {
  return (
    <g fill={MUREKKEP} opacity={o}>
      <path d={`M0 ${y} C 260 ${y - 70} 520 ${y - 20} 760 ${y - 50} C 1000 ${y - 80} 1260 ${y - 10} 1600 ${y - 60} L1600 900 L0 900 Z`} />
    </g>
  );
}

export function Ruzgar({ n = 9, y = 620 }) {
  return (
    <g stroke={ALTIN_ACIK} strokeWidth="2" strokeLinecap="round" opacity="0.55">
      {Array.from({ length: n }, (_, i) => (
        <line key={i} x1="0" y1={y + (i % 5) * 34 - 60} x2={120 + (i % 3) * 60} y2={y + (i % 5) * 34 - 66}
          style={{ animation: `hyRuzgar ${5 + (i % 4)}s linear ${i * 0.9}s infinite` }} />
      ))}
    </g>
  );
}

export function Hurma({ x, y, s = 1 }) {
  return (
    <G x={x} y={y} s={s}>
      <path d="M0 0 C 4 -60 -6 -120 4 -190" stroke={MUREKKEP} strokeWidth="9" fill="none" strokeLinecap="round" />
      {[-150, -110, -70, -30, 10, 50].map((a, i) => (
        <path key={i} d="M4 -190 C 40 -205 80 -195 110 -160" stroke={MUREKKEP} strokeWidth="7" fill="none" strokeLinecap="round" transform={`rotate(${a + 60} 4 -190)`} />
      ))}
    </G>
  );
}

// ───────────────────────── YAPILAR
/** Kâbe — sade küp, altın kuşak ve yüksekteki kapı. insa=true: taşlar sırayla yükselir */
export function Kabe({ x = 800, y = 720, s = 1, insa, isik }) {
  const tas = [];
  if (insa) {
    for (let k = 0; k < 6; k += 1) {
      for (let j = 0; j < 4; j += 1) tas.push({ k, j });
    }
  }
  return (
    <G x={x} y={y} s={s}>
      {isik && <circle cx="0" cy="-90" r="260" fill="url(#hyHale)" opacity="0.6" />}
      {insa ? (
        <g>
          {tas.map(({ k, j }) => (
            <rect key={`${k}-${j}`} x={-110 + j * 55} y={-26 - k * 26} width="53" height="24" rx="2" fill={MUREKKEP}
              style={{ animation: `hyYuksel 1.2s cubic-bezier(.2,.9,.3,1) ${(k * 4 + j) * 0.55}s both` }} />
          ))}
          <rect x="-110" y="-104" width="218" height="8" fill={ALTIN} style={{ animation: 'hyBelir 2s ease 13s both' }} />
        </g>
      ) : (
        <g>
          <path d="M-110 0 L60 0 L60 -165 L-110 -165 Z" fill={MUREKKEP} />
          <path d="M60 0 L130 -18 L130 -178 L60 -165 Z" fill={MUREKKEP} opacity="0.86" />
          <path d="M-110 -165 L60 -165 L130 -178 L-40 -178 Z" fill={MUREKKEP} opacity="0.75" />
          <path d="M-110 -118 L60 -118 L130 -132" stroke={ALTIN} strokeWidth="9" fill="none" />
          <rect x="-12" y="-92" width="34" height="52" rx="3" fill="none" stroke={ALTIN} strokeWidth="3" />
        </g>
      )}
    </G>
  );
}

/** Mekke evleri: kübik damlar; gece pencereleri yanar */
export function Evler({ x = 0, y = 760, s = 1, n = 9, isikli = true, aralik = 150 }) {
  return (
    <G x={x} y={y} s={s}>
      {Array.from({ length: n }, (_, i) => {
        const w = 90 + ((i * 37) % 50); const h = 70 + ((i * 53) % 70);
        return (
          <g key={i} transform={`translate(${i * aralik} 0)`}>
            <rect x="0" y={-h} width={w} height={h} fill={MUREKKEP} />
            {isikli && <rect x={w * 0.35} y={-h * 0.65} width="12" height="16" fill={ALTIN} opacity="0.85" style={{ animation: `hyPirilti ${4 + (i % 3)}s ease-in-out ${i * 0.7}s infinite` }} />}
          </g>
        );
      })}
    </G>
  );
}

/** San'a'daki görkemli yapı: kubbe, kemerler, kuleler */
export function Bina({ x = 800, y = 760, s = 1 }) {
  return (
    <G x={x} y={y} s={s}>
      <rect x="-260" y="-200" width="520" height="200" fill={MUREKKEP} />
      <path d="M-150 -200 A150 150 0 0 1 150 -200 Z" fill={MUREKKEP} />
      <rect x="-300" y="-320" width="50" height="320" fill={MUREKKEP} />
      <rect x="250" y="-320" width="50" height="320" fill={MUREKKEP} />
      <path d="M-300 -320 L-275 -370 L-250 -320 Z M250 -320 L275 -370 L300 -320 Z" fill={MUREKKEP} />
      {[-200, -120, -40, 40, 120].map((k) => (
        <path key={k} d={`M${k} 0 L${k} -90 A40 40 0 0 1 ${k + 80} -90 L${k + 80} 0`} fill={ALTIN} opacity="0.55" />
      ))}
    </G>
  );
}

export function Cadir({ x, y, s = 1, bayrak }) {
  return (
    <G x={x} y={y} s={s}>
      <path d="M-80 0 L0 -90 L80 0 Z" fill={MUREKKEP} />
      <path d="M-14 0 L0 -40 L14 0 Z" fill={ALTIN} opacity="0.7" />
      {bayrak && (
        <g>
          <line x1="0" y1="-90" x2="0" y2="-150" stroke={MUREKKEP} strokeWidth="4" />
          <path d="M0 -150 L46 -138 L0 -124 Z" fill={MUREKKEP} style={{ transformOrigin: '0px -140px', animation: 'hyAlev 2.4s ease-in-out infinite' }} />
        </g>
      )}
    </G>
  );
}

/** Taş halka + çıkrık: Zemzem kuyusu. su=true: su fışkırır; ortu=true: taşla örtülmüş */
export function Kuyu({ x = 800, y = 760, s = 1, su, ortu }) {
  return (
    <G x={x} y={y} s={s}>
      {su && <circle cx="0" cy="-60" r="220" fill="url(#hyHale)" opacity="0.7" style={{ animation: 'hyNabiz 3s ease-in-out infinite' }} />}
      {!ortu && (
        <g>
          <line x1="-70" y1="-40" x2="-70" y2="-170" stroke={MUREKKEP} strokeWidth="10" />
          <line x1="70" y1="-40" x2="70" y2="-170" stroke={MUREKKEP} strokeWidth="10" />
          <line x1="-82" y1="-170" x2="82" y2="-170" stroke={MUREKKEP} strokeWidth="12" />
          <line x1="0" y1="-170" x2="0" y2="-80" stroke={MUREKKEP} strokeWidth="3" />
        </g>
      )}
      <ellipse cx="0" cy="-30" rx="110" ry="34" fill={MUREKKEP} />
      <rect x="-110" y="-30" width="220" height="30" fill={MUREKKEP} />
      {ortu && (
        <g>
          {[-80, -30, 20, 64, -55, 5, 45].map((k, i) => (
            <ellipse key={i} cx={k} cy={-44 - (i > 3 ? 18 : 0)} rx="30" ry="16" fill={MUREKKEP}
              style={{ animation: `hyDus 1.2s ease-in ${i * 0.5}s both`, '--dus': '0px' }} />
          ))}
        </g>
      )}
      {su && Array.from({ length: 26 }, (_, i) => (
        <circle key={i} cx={(i % 7) * 6 - 18} cy="-40" r={3 + (i % 3)} fill={ALTIN_ACIK}
          style={{ '--fx': `${((i * 37) % 160) - 80}px`, animation: `hyFiskir ${1.6 + (i % 5) * 0.25}s ease-out ${i * 0.12}s infinite` }} />
      ))}
    </G>
  );
}

/** Asılı kandiller; yanik: hangileri parlak */
export function Kandiller({ x = 200, y = 120, n = 7, aralik = 170, yanik = null, sonuk = 0.25 }) {
  return (
    <G x={x} y={y}>
      {Array.from({ length: n }, (_, i) => {
        const parlak = !yanik || yanik.includes(i);
        const zincir = 60 + ((i * 41) % 90);
        return (
          <g key={i} transform={`translate(${i * aralik} 0)`}>
            <line x1="0" y1="-200" x2="0" y2={zincir} stroke={MUREKKEP} strokeWidth="2" />
            <path d={`M-22 ${zincir} Q0 ${zincir + 44} 22 ${zincir} Z`} fill={MUREKKEP} />
            <circle cx="0" cy={zincir - 8} r={parlak ? 70 : 30} fill="url(#hyHale)" opacity={parlak ? 0.75 : sonuk} />
            <path d={`M0 ${zincir - 26} C 8 ${zincir - 14} 6 ${zincir - 4} 0 ${zincir - 2} C -6 ${zincir - 4} -8 ${zincir - 14} 0 ${zincir - 26} Z`}
              fill={parlak ? ALTIN_ACIK : ALTIN} opacity={parlak ? 1 : 0.4}
              style={{ transformOrigin: `0px ${zincir - 4}px`, animation: `hyAlev ${1.2 + (i % 3) * 0.3}s ease-in-out infinite` }} />
          </g>
        );
      })}
    </G>
  );
}

// ───────────────────────── PUTLAR ve HAZİNE
export function Put({ x, y, s = 1, buyuk }) {
  const h = buyuk ? 1.6 : 1;
  return (
    <G x={x} y={y} s={s * h}>
      <rect x="-26" y="-18" width="52" height="18" fill={MUREKKEP} />
      <path d="M-18 -18 L-22 -88 L22 -88 L18 -18 Z" fill={MUREKKEP} />
      <rect x="-30" y="-92" width="60" height="10" fill={MUREKKEP} />
      <circle cx="0" cy="-108" r="16" fill={MUREKKEP} />
      {buyuk && <rect x="-22" y="-80" width="44" height="6" fill="#9E2B1E" opacity="0.8" />}
    </G>
  );
}

export function Putlar({ x = 800, y = 760, n = 11, aralik = 70, s = 0.8 }) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const k = i - (n - 1) / 2;
        return <Put key={i} x={x + k * aralik} y={y + Math.abs(k) * 3} s={s * (1 - Math.abs(k) * 0.03)} buyuk={k === 0} />;
      })}
    </g>
  );
}

export function Kilic({ x, y, s = 1, r = 0, altin }) {
  const c = altin ? ALTIN : MUREKKEP;
  return (
    <G x={x} y={y} s={s}>
      <g transform={`rotate(${r})`}>
        <path d="M0 0 L6 -150 L0 -170 L-6 -150 Z" fill={c} />
        <rect x="-26" y="0" width="52" height="8" fill={c} />
        <rect x="-4" y="8" width="8" height="34" fill={c} />
      </g>
    </G>
  );
}

export function Ceylan({ x, y, s = 1 }) {
  return (
    <G x={x} y={y} s={s}>
      <path d="M-50 -40 C -30 -60 30 -60 46 -44 L60 -78 L56 -100 L66 -84 L70 -100 L74 -80 L70 -60 L56 -36 L50 0 L44 0 L42 -26 L-30 -26 L-36 0 L-42 0 L-44 -28 C -56 -30 -58 -38 -50 -40 Z" fill={ALTIN} />
    </G>
  );
}

export function Kazma({ x, y, s = 1 }) {
  return (
    <G x={x} y={y} s={s}>
      <g style={{ transformOrigin: '0px 0px', animation: 'hyKazma 1.6s cubic-bezier(.5,0,.3,1) infinite' }}>
        <line x1="0" y1="0" x2="0" y2="-170" stroke={MUREKKEP} strokeWidth="10" strokeLinecap="round" />
        <path d="M-70 -160 Q0 -200 70 -160 L60 -152 Q0 -182 -60 -152 Z" fill={MUREKKEP} />
      </g>
    </G>
  );
}

export function Toz({ x, y, n = 8 }) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <circle key={i} cx={x + (i % 4) * 14} cy={y} r={14 + (i % 3) * 8} fill={MUREKKEP} opacity="0.4"
          style={{ '--tx': `${((i * 53) % 180) - 90}px`, animation: `hyToz ${2 + (i % 3) * 0.6}s ease-out ${i * 0.35}s infinite` }} />
      ))}
    </g>
  );
}

// ───────────────────────── CANLILAR
/** Deve. yuru=true: hafifçe sallanır */
export function Deve({ x, y, s = 1, yuru, ters }) {
  return (
    <G x={x} y={y} s={s}>
      <g transform={ters ? 'scale(-1 1)' : undefined}><g style={yuru ? { animation: 'hyYurur 1.1s ease-in-out infinite' } : undefined}>
        <path d="M-70 -70 C -70 -96 -40 -100 -30 -92 C -22 -126 6 -128 12 -96 C 20 -112 40 -110 46 -88 L62 -86 C 70 -100 74 -124 84 -134 C 92 -142 108 -142 112 -132 L118 -126 L108 -122 C 100 -122 96 -112 92 -96 C 88 -78 80 -66 64 -62 C 40 -54 -40 -50 -62 -58 Z" fill={MUREKKEP} />
        {[-54, -36, 34, 50].map((k, i) => (
          <line key={k} x1={k} y1="-60" x2={k + (i % 2 ? 4 : -4)} y2="0" stroke={MUREKKEP} strokeWidth="7" strokeLinecap="round" />
        ))}
        <path d="M-68 -68 Q -82 -56 -78 -40" stroke={MUREKKEP} strokeWidth="4" fill="none" />
      </g></g>
    </G>
  );
}

export function Kervan({ y = 640, s = 0.7, n = 5, sure = 60, ters }) {
  return (
    <g style={{ animation: `${ters ? 'hyGecTers' : 'hyGec'} ${sure}s linear infinite` }}>
      {Array.from({ length: n }, (_, i) => <Deve key={i} x={-i * 170 * s} y={y} s={s} yuru />)}
    </g>
  );
}

/** Fil. cok=true: dizleri üstüne çöker */
export function Fil({ x, y, s = 1, cok }) {
  return (
    <G x={x} y={y} s={s}>
      <g style={cok ? { transformOrigin: '60px 0px', animation: 'hyCok 3s ease-in-out 1s both' } : { animation: 'hyYurur 1.6s ease-in-out infinite' }}>
        <ellipse cx="-10" cy="-120" rx="120" ry="78" fill={MUREKKEP} />
        <circle cx="110" cy="-150" r="56" fill={MUREKKEP} />
        <path d="M78 -190 C 40 -200 30 -120 70 -96 C 90 -90 100 -110 98 -130 Z" fill={MUREKKEP} opacity="0.85" />
        <path d="M150 -132 C 190 -110 180 -40 196 -10 L180 -6 C 162 -40 172 -96 140 -112 Z" fill={MUREKKEP} />
        <path d="M132 -110 C 160 -100 176 -110 186 -128" stroke="#EBD8B4" strokeWidth="6" fill="none" strokeLinecap="round" opacity="0.8" />
        {[-100, -50, 30, 74].map((k) => <rect key={k} x={k} y="-70" width="34" height="70" rx="8" fill={MUREKKEP} />)}
        <path d="M-128 -120 Q -150 -90 -144 -60" stroke={MUREKKEP} strokeWidth="5" fill="none" />
      </g>
    </G>
  );
}

export function Kus({ x = 0, y = 0, s = 1, d = 0 }) {
  return (
    <G x={x} y={y} s={s}>
      <g style={{ transformOrigin: '0px 0px', animation: `hyKanat .5s ease-in-out ${d}s infinite` }}>
        <path d="M-28 0 Q -14 -16 0 0 Q 14 -16 28 0 Q 14 -6 0 4 Q -14 -6 -28 0 Z" fill={MUREKKEP} />
      </g>
    </G>
  );
}

/** Kuş sürüsü batıdan doğuya geçer; tas=true: taş bırakır */
export function KusSurusu({ n = 40, y = 120, tas }) {
  const r = (k) => { const v = Math.sin(k * 78.233) * 43758.5453; return v - Math.floor(v); };
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const yy = y + r(i) * 240; const sure = 9 + r(i + 50) * 5; const gec = r(i + 90) * 6;
        return (
          <g key={i} style={{ animation: `hyGec ${sure}s linear ${gec}s infinite` }}>
            <Kus x={0} y={yy} s={0.5 + r(i + 20) * 0.6} d={r(i + 7)} />
            {tas && <circle cx="0" cy={yy + 8} r="4" fill={MUREKKEP} style={{ '--dus': `${700 - yy}px`, animation: `hyDus 1.6s ease-in ${gec + 1 + r(i) * 3}s infinite` }} />}
          </g>
        );
      })}
    </g>
  );
}

/** Uzaktaki yüzsüz insan. tur: erkek | kadin | cocuk */
export function Insan({ x, y, s = 1, tur = 'erkek', yuru, o = 1 }) {
  const b = tur === 'cocuk' ? 0.6 : 1;
  return (
    <G x={x} y={y} s={s * b} o={o}>
      <g style={yuru ? { animation: 'hyYurur .9s ease-in-out infinite' } : undefined}>
        <circle cx="0" cy="-58" r="9" fill={MUREKKEP} />
        {tur === 'kadin'
          ? <path d="M-11 -62 Q 0 -74 11 -62 L18 0 L-18 0 Z" fill={MUREKKEP} />
          : <path d="M-10 -47 L10 -47 L15 0 L-15 0 Z" fill={MUREKKEP} />}
      </g>
    </G>
  );
}

export function Kalabalik({ x = 800, y = 760, n = 14, s = 1, aralik = 26, mizrak }) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <g key={i}>
          <Insan x={x + i * aralik} y={y + (i % 3) * 4} s={s * (0.85 + (i % 4) * 0.06)} tur={i % 5 === 2 ? 'kadin' : 'erkek'} />
          {mizrak && <line x1={x + i * aralik + 10 * s} y1={y - 20 * s} x2={x + i * aralik + 14 * s} y2={y - 110 * s} stroke={MUREKKEP} strokeWidth={3 * s} />}
        </g>
      ))}
    </g>
  );
}

/** Mızraklı ordu sırası; dagil=true: dağılır ve kaybolur */
export function Ordu({ x = 300, y = 780, n = 22, s = 1, dagil }) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const yy = y + (i % 2) * 18;
        return (
          <g key={i} style={dagil ? { '--dx': `${-80 - (i % 5) * 60}px`, '--dy': `${(i % 3) * 30}px`, '--dr': `${-30 - (i % 4) * 20}deg`, animation: `hyDagil 2.4s ease-in ${1.5 + (i % 7) * 0.3}s both`, transformOrigin: `${x + i * 34 * s}px ${yy}px` } : undefined}>
            <Insan x={x + i * 34 * s} y={yy} s={s} yuru={!dagil} />
            <line x1={x + i * 34 * s + 12 * s} y1={yy - 30 * s} x2={x + i * 34 * s + 18 * s} y2={yy - 130 * s} stroke={MUREKKEP} strokeWidth={3.5 * s} />
            <path d={`M${x + i * 34 * s + 18 * s} ${yy - 130 * s} l-6 ${-4 * s} l8 ${-18 * s} l4 ${20 * s} Z`} fill={MUREKKEP} />
          </g>
        );
      })}
    </g>
  );
}

// ───────────────────────── NUR (Peygamber Efendimiz yalnız ışık olarak)
/** Nur: çekirdek, hale ve yavaşça dönen ışınlar. Hiçbir zaman figür değildir. */
export function Nur({ x = 800, y = 450, r = 70, isin = true, nabiz = true }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r * 6} fill="url(#hyNur)" opacity="0.65" />
      {isin && (
        <g style={{ transformOrigin: `${x}px ${y}px`, animation: 'hyDon 90s linear infinite' }}>
          {Array.from({ length: 24 }, (_, i) => (
            <line key={i} x1={x} y1={y - r * 1.2} x2={x} y2={y - r * (4 + (i % 3))} stroke={ALTIN_ACIK} strokeWidth={i % 2 ? 1.5 : 3}
              opacity={i % 2 ? 0.35 : 0.6} strokeLinecap="round" transform={`rotate(${i * 15} ${x} ${y})`} />
          ))}
        </g>
      )}
      <circle cx={x} cy={y} r={r} fill="#FFF7E2" style={nabiz ? { transformOrigin: `${x}px ${y}px`, animation: 'hyNabiz 4s ease-in-out infinite' } : undefined} />
      <circle cx={x} cy={y} r={r * 0.55} fill="#FFFFFF" />
    </g>
  );
}

/** İki tepe arasında yedi kez gidip gelen ışık izi (Hz. Hacer'in koşusu; figür çizilmez) */
export function IsikIzi({ x1 = 470, x2 = 1130, y = 600 }) {
  const d = `M${x1} ${y} C ${(x1 + x2) / 2} ${y + 60} ${(x1 + x2) / 2} ${y + 60} ${x2} ${y} C ${(x1 + x2) / 2} ${y + 60} ${(x1 + x2) / 2} ${y + 60} ${x1} ${y}`;
  return (
    <g>
      <path d={d} stroke={ALTIN_ACIK} strokeWidth="5" fill="none" strokeDasharray="60 1940" strokeLinecap="round"
        style={{ animation: 'hyIz 3.2s linear infinite', filter: 'drop-shadow(0 0 10px #FFE3A3)' }} />
      <path d={d} stroke={ALTIN} strokeWidth="1.5" fill="none" opacity="0.4" strokeDasharray="6 12" />
    </g>
  );
}

/** Perde üzerinde yanık izi gibi beliren yazı (yalnız hikmet anında) */
export function YanikYazi({ metin, y = 430 }) {
  return (
    <text x="800" y={y} textAnchor="middle" fontFamily="'Playfair Display', Georgia, serif" fontSize="54" fontStyle="italic"
      fill={MUREKKEP} opacity="0.85" style={{ animation: 'hyBelir 3s ease both' }}>{metin}</text>
  );
}
