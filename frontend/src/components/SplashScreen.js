import React, { useEffect, useMemo, useRef, useState } from 'react';
import { APP_NAME, TAGLINE } from '../config/brand';
import { GECE, NurKemer, reducedMotion } from './giris/giriSahne';

// 🔰 MÜHÜR AÇILIŞI — Ultra hafif 60 FPS sürümü (0 tam ekran SVG maske, 0 GPU rasterization).
// İlk açılış ~0.9 sn, aynı gün sonraki açılışlar ~0.48 sn. Dokunan anında geçer.

const ZEMIN = '#08241B';
const ALTIN = GECE.gold;
const GUN_ANAHTARI = 'acilis_son_gun';

export function SekizYildiz({ boyut = 88, renk = ALTIN, kalinlik = 2 }) {
  return (
    <svg width={boyut} height={boyut} viewBox="0 0 100 100" aria-hidden>
      <rect x="20" y="20" width="60" height="60" fill="none" stroke={renk} strokeWidth={kalinlik} />
      <rect x="20" y="20" width="60" height="60" fill="none" stroke={renk} strokeWidth={kalinlik} transform="rotate(45 50 50)" />
    </svg>
  );
}

let bugunKarari = null;
function bugunMu() {
  if (bugunKarari !== null) return bugunKarari;
  try {
    const bugun = new Date().toISOString().slice(0, 10);
    const son = localStorage.getItem(GUN_ANAHTARI);
    localStorage.setItem(GUN_ANAHTARI, bugun);
    bugunKarari = son === bugun;
  } catch { bugunKarari = false; }
  return bugunKarari;
}

export default function SplashScreen({ onComplete }) {
  const azHareket = useMemo(() => reducedMotion(), []);
  const kisa = useMemo(() => bugunMu() || azHareket, [azHareket]);
  const k = kisa ? 0.52 : 0.72;
  const T = +(0.95 * k).toFixed(3); // çıkış başlangıcı: ilk açılış ~0.68s, tekrar ~0.49s
  const [cikis, setCikis] = useState(false);
  const bitti = useRef(false);

  const bitir = () => {
    if (bitti.current) return;
    bitti.current = true;
    onComplete();
  };

  useEffect(() => {
    if (azHareket) {
      const t0 = setTimeout(bitir, 120);
      return () => clearTimeout(t0);
    }
    const tCikis = setTimeout(() => setCikis(true), T * 1000);
    const tBit = setTimeout(bitir, (T + 0.28) * 1000);
    return () => {
      clearTimeout(tCikis);
      clearTimeout(tBit);
    };
  }, []);

  const hemenGec = () => {
    setCikis(true);
    setTimeout(bitir, 120);
  };

  if (azHareket) {
    return <div data-testid="splash-screen" className="acl acl-az" style={{ background: ZEMIN }} onClick={bitir} role="presentation" />;
  }

  return (
    <div
      data-testid="splash-screen"
      className={`acl${cikis ? ' acl-cik' : ''}`}
      style={{
        '--k': k,
        background: `radial-gradient(ellipse 68% 58% at 50% 44%, #14523F 0%, ${ZEMIN} 56%, #04130E 100%)`,
      }}
      onClick={hemenGec}
      role="presentation"
    >
      <div className="acl-orta" style={{ top: '42%' }}>
        <div style={{ position: 'relative', width: 84, height: 84 }}>
          <div className="acl-yildiz"><SekizYildiz boyut={84} /></div>
          <div className="acl-amblem"><NurKemer size={74} draw={false} /></div>
        </div>
        <div style={{ position: 'relative', marginTop: 18 }}>
          <h1 aria-label={APP_NAME} className="acl-ad" style={{ color: GECE.ink }}>
            {APP_NAME}
          </h1>
          <span className="acl-cizgi" aria-hidden />
        </div>
        <p className="acl-slogan" style={{ color: ALTIN }}>{TAGLINE}</p>
      </div>
    </div>
  );
}
