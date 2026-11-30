import React from 'react';

// 🕌 PERDE AMBLEMLERİ — her dönemi simgeleyen ince çizgili, kodla çizilmiş işaretler (dış görsel yok, insan/yüz yok).
//   kabe → Kâbe · dag → Nur Dağı ve ışık · hilal → sabır gecesi · yol → hicret yolu ve hurma
//   sancak → Bedir sancağı · minare → fetih ve ezan
export default function Amblem({ tur, boy = 34, renk = 'currentColor', ikinci }) {
  const k = ikinci || renk;
  const ortak = { fill: 'none', stroke: renk, strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' };
  let ic = null;
  switch (tur) {
    case 'kabe':
      ic = (
        <>
          <path d="M8 15 L20 10 L32 15 L32 31 L20 35 L8 31 Z" {...ortak} />
          <path d="M8 15 L20 20 L32 15 M20 20 V35" {...ortak} />
          <path d="M8 19 L20 24 L32 19" stroke={k} strokeWidth="2.2" fill="none" />
          <path d="M23 26 v6.5 l3 -1 v-6.5 z" {...ortak} strokeWidth="1.2" />
        </>
      );
      break;
    case 'dag':
      ic = (
        <>
          <path d="M4 34 L16 16 L21 22 L26 14 L36 34 Z" {...ortak} />
          <path d="M18.5 30 a2.6 2.6 0 0 1 5 0" {...ortak} strokeWidth="1.3" />
          <path d="M26 9 V5 M20.5 10.5 L18.5 7.5 M31.5 10.5 L33.5 7.5" stroke={k} strokeWidth="1.6" strokeLinecap="round" />
        </>
      );
      break;
    case 'hilal':
      ic = (
        <>
          <path d="M25 7 A13 13 0 1 0 33 29 A10.5 10.5 0 1 1 25 7 Z" {...ortak} />
          <path d="M29 12 l1.2 2.6 2.8 .3 -2.1 1.9 .6 2.8 -2.5 -1.4 -2.5 1.4 .6 -2.8 -2.1 -1.9 2.8 -.3 z" fill={k} stroke="none" />
        </>
      );
      break;
    case 'yol':
      ic = (
        <>
          <path d="M6 35 C14 30 13 24 20 22 C27 20 28 14 34 11" {...ortak} strokeDasharray="2.6 3.2" />
          <path d="M11 33 V20" {...ortak} />
          <path d="M11 20 C8 17 5 18 4 20 M11 20 C14 17 17 18 18 20 M11 20 C10 16 8 14 6 14 M11 20 C12 16 14 14 16 14" {...ortak} strokeWidth="1.3" />
          <circle cx="32" cy="7" r="2.2" fill={k} stroke="none" />
        </>
      );
      break;
    case 'sancak':
      ic = (
        <>
          <path d="M12 35 V5" {...ortak} />
          <path d="M12 7 C18 4 22 10 31 7 V19 C22 22 18 16 12 19" {...ortak} />
          <circle cx="12" cy="4.5" r="1.6" fill={k} stroke="none" />
          <path d="M6 35 H20" {...ortak} />
        </>
      );
      break;
    case 'minare':
    default:
      ic = (
        <>
          <path d="M16 35 V15 H24 V35" {...ortak} />
          <path d="M14 15 H26 M15 22 H25" {...ortak} />
          <path d="M17 15 L20 7 L23 15" {...ortak} />
          <path d="M20 7 V4" {...ortak} />
          <path d="M22 2.6 A1.8 1.8 0 1 0 22 5.4 A1.4 1.4 0 1 1 22 2.6 Z" fill={k} stroke="none" />
          <path d="M6 35 H34" {...ortak} />
        </>
      );
  }
  return <svg width={boy} height={boy} viewBox="0 0 40 40" aria-hidden="true">{ic}</svg>;
}
