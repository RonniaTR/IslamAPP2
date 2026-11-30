import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Play, X, Check, Lock } from 'lucide-react';
import { odulDurumu } from '../../services/odulReklam';
import { alfa } from '../../styles/renk';

// Ödül Köşesi'nin ortak parçaları: durum kancası, ödül simgeleri, izle düğmesi, ilerleme taneleri, örnek reklam, kazanıldı ekranı.

export function useOdulDurumu() {
  const [d, setD] = useState(() => odulDurumu());
  useEffect(() => {
    const yenile = () => setD(odulDurumu());
    window.addEventListener('odul-degisti', yenile);
    const t = setInterval(yenile, 30000);
    return () => { window.removeEventListener('odul-degisti', yenile); clearInterval(t); };
  }, []);
  return d;
}

export function OdulSimge({ odul, boy = 56, r }) {
  const g = r.altinParlak;
  if (odul.simge === 'tesbih') {
    const [a, b, c] = odul.renk;
    const id = `ts-${odul.id}`;
    return (
      <svg width={boy} height={boy} viewBox="0 0 60 60" aria-hidden="true">
        <defs><radialGradient id={id} cx="35%" cy="30%" r="70%"><stop offset="0" stopColor={a} /><stop offset="0.55" stopColor={b} /><stop offset="1" stopColor={c} /></radialGradient></defs>
        <path d="M10 18 C10 46 50 46 50 18" fill="none" stroke={alfa(g, 0.6)} strokeWidth="1.2" />
        {[[10, 18], [12.5, 29], [19, 37.5], [30, 40.5], [41, 37.5], [47.5, 29], [50, 18]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="5.4" fill={`url(#${id})`} />
        ))}
        <path d="M30 46 v8 M27 54 h6" stroke={g} strokeWidth="2" strokeLinecap="round" />
        <circle cx="30" cy="44" r="3.4" fill={g} />
      </svg>
    );
  }
  if (odul.simge === 'anahtar') {
    return (
      <svg width={boy} height={boy} viewBox="0 0 60 60" aria-hidden="true">
        <circle cx="30" cy="30" r="25" fill={alfa(g, 0.1)} stroke={alfa(g, 0.35)} strokeWidth="1" />
        {/* kitap */}
        <path d="M14 20 C20 17 26 17 30 20 C34 17 40 17 46 20 V42 C40 39 34 39 30 42 C26 39 20 39 14 42 Z" fill={alfa(g, 0.22)} stroke={g} strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M30 20 V42" stroke={g} strokeWidth="1.4" />
        {/* anahtar */}
        <g transform="rotate(-35 36 34)">
          <circle cx="27" cy="34" r="5.2" fill="none" stroke="#FFF1C9" strokeWidth="2.4" />
          <path d="M32 34 H46 M41 34 V38 M45 34 V37" stroke="#FFF1C9" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      </svg>
    );
  }
  if (odul.simge === 'kandil') {
    return (
      <svg width={boy} height={boy} viewBox="0 0 60 60" aria-hidden="true">
        <ellipse cx="30" cy="40" rx="18" ry="7" fill={alfa(g, 0.25)} stroke={g} strokeWidth="1.6" />
        <path d="M12 40 C14 30 46 30 48 40" fill="none" stroke={g} strokeWidth="1.6" />
        <path d="M46 38 C52 36 54 32 52 30" fill="none" stroke={g} strokeWidth="1.6" strokeLinecap="round" />
        <g className="odl-alev" style={{ transformOrigin: '30px 31px' }}>
          <path d="M30 14 C35 22 35 27 30 31 C25 27 25 22 30 14 Z" fill="#FFC46B" />
          <path d="M30 20 C32.5 24 32.5 27 30 29 C27.5 27 27.5 24 30 20 Z" fill="#FFF1C9" />
        </g>
        <path d="M24 49 h12" stroke={g} strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  // hilal: reklamsız gün
  return (
    <svg width={boy} height={boy} viewBox="0 0 60 60" aria-hidden="true">
      <circle cx="30" cy="30" r="24" fill={alfa(g, 0.1)} stroke={alfa(g, 0.35)} strokeWidth="1" />
      <path d="M34 12 A18 18 0 1 0 46 40 A14.5 14.5 0 1 1 34 12 Z" fill={g} />
      <path d="M40 19 l1.4 3 3.2 .35 -2.4 2.15 .7 3.15 -2.9 -1.6 -2.9 1.6 .7 -3.15 -2.4 -2.15 3.2 -.35 z" fill="#FFF1C9" />
    </svg>
  );
}

/** Kaç reklamın izlendiğini gösteren taneler (ör. 1/3). */
export function Taneler({ n, toplam, r, koyu }) {
  if (toplam <= 1) return null;
  return (
    <span style={{ display: 'inline-flex', gap: 5, alignItems: 'center' }}>
      {Array.from({ length: toplam }, (_, i) => (
        <span key={i} style={{ width: 9, height: 9, borderRadius: '50%', background: i < n ? r.altin : 'transparent', border: `1.5px solid ${i < n ? r.altin : (koyu ? alfa('#fff', 0.35) : alfa(r.metin, 0.3))}`, transition: 'background .3s' }} />
      ))}
    </span>
  );
}

/** "▶ Reklam izle" düğmesi + izlemeden önce zorunlu açıklama satırı. */
export function IzleDugmesi({ odul, durum, r, onIzle, mesgul, tt, genis = true, koyu = true }) {
  const acik = odul.tur === 'tesbih' && durum.acilan[odul.id];
  const n = durum.ilerleme[odul.id] || 0;
  const sinir = durum.kalan <= 0;
  if (acik) {
    return (
      <span data-testid={`odul-acik-${odul.id}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 42, padding: '0 14px', borderRadius: 14, fontSize: 13, fontWeight: 800, background: alfa('#10B981', 0.16), color: koyu ? '#A7F3D0' : '#047857', border: `1px solid ${alfa('#10B981', 0.4)}` }}>
        <Check size={16} /> {tt('Açıldı')}
      </span>
    );
  }
  return (
    <div style={{ display: 'grid', gap: 6, width: genis ? '100%' : 'auto' }}>
      <motion.button type="button" whileTap={{ scale: 0.96 }} disabled={sinir || mesgul} onClick={() => onIzle(odul)} data-testid={`izle-${odul.id}`}
        style={{ height: 44, padding: '0 16px', borderRadius: 14, border: 'none', cursor: sinir ? 'not-allowed' : 'pointer', opacity: sinir ? 0.5 : 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontSize: 14, fontWeight: 800, color: r.derinKoyu, background: `linear-gradient(140deg, ${r.altinParlak}, ${r.altin})`, boxShadow: `0 10px 24px -12px ${alfa(r.altin, 0.8)}` }}>
        <Play size={15} fill="currentColor" /> {sinir ? tt('Bugünlük hak bitti') : tt('Reklam izle')}
        {odul.gerekli > 1 && <span style={{ fontWeight: 700, opacity: 0.75 }}>· {n}/{odul.gerekli}</span>}
      </motion.button>
      <span style={{ fontSize: 11, textAlign: 'center', color: koyu ? 'rgba(243,238,226,0.66)' : r.ikinci }}>{tt(odul.kisa)}</span>
    </div>
  );
}

/** Kilit rozeti (açılmamış kalıcı ödüller için). */
export function KilitRozet({ r }) {
  return <span style={{ display: 'inline-grid', placeItems: 'center', width: 22, height: 22, borderRadius: 7, background: alfa('#000', 0.3), color: r.altinParlak }}><Lock size={12} /></span>;
}

/** Geliştirme/deneme sağlayıcısı: 5 sn'lik örnek reklam. Kapatılırsa ödül verilmez (AdMob ile aynı mantık). */
export function OrnekReklam({ odul, r, tt, onBitti }) {
  const SURE = 5;
  const [kalan, setKalan] = useState(SURE);
  const bitti = useRef(false);
  useEffect(() => {
    const t = setInterval(() => setKalan((k) => Math.max(0, k - 1)), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => { if (kalan === 0 && !bitti.current) { bitti.current = true; setTimeout(() => onBitti(true), 450); } }, [kalan, onBitti]);
  const oran = (SURE - kalan) / SURE;
  return (
    <motion.div data-testid="ornek-reklam" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{ position: 'fixed', inset: 0, zIndex: 400, background: '#0B0B0E', color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24, textAlign: 'center' }}>
      <span style={{ position: 'absolute', top: 'max(16px, env(safe-area-inset-top))', left: 16, fontSize: 11, fontWeight: 800, letterSpacing: '0.12em', padding: '4px 9px', borderRadius: 7, background: '#FACC15', color: '#111' }}>{tt('ÖRNEK REKLAM')}</span>
      <button type="button" aria-label={tt('Kapat')} onClick={() => { bitti.current = true; onBitti(false); }} data-testid="reklam-kapat"
        style={{ position: 'absolute', top: 'max(14px, env(safe-area-inset-top))', right: 14, width: 38, height: 38, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.3)', background: 'rgba(255,255,255,0.08)', color: '#fff', display: 'grid', placeItems: 'center', cursor: 'pointer' }}><X size={17} /></button>
      <svg width="120" height="120" viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="8" />
        <circle cx="60" cy="60" r="52" fill="none" stroke={r.altin} strokeWidth="8" strokeLinecap="round" strokeDasharray={`${oran * 326.7} 326.7`} transform="rotate(-90 60 60)" style={{ transition: 'stroke-dasharray 1s linear' }} />
        <text x="60" y="70" textAnchor="middle" fontSize="34" fontWeight="800" fill="#fff">{kalan}</text>
      </svg>
      <p style={{ margin: '22px 0 6px', fontSize: 17, fontWeight: 800 }}>{tt('Burada gerçek reklam oynar')}</p>
      <p style={{ margin: 0, maxWidth: 320, fontSize: 13, lineHeight: 1.6, color: 'rgba(255,255,255,0.65)' }}>
        {tt('Deneme ortamı. Yayında AdMob ödüllü videosu açılır; sonuna kadar izlenirse ödül verilir, kapatılırsa verilmez.')}
      </p>
      <p style={{ margin: '18px 0 0', fontSize: 12.5, color: r.altinParlak }}>{tt('Ödül')}: {tt(odul.ad)}</p>
    </motion.div>
  );
}

/** Kazanıldı ekranı: ödül sahneye süzülür, etrafında ışık halkaları döner. */
export function KazanildiEkrani({ odul, r, tt, onKapat, altYazi }) {
  return (
    <motion.div data-testid="odul-kazanildi" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onKapat}
      style={{ position: 'fixed', inset: 0, zIndex: 390, background: alfa(r.derinKoyu, 0.92), backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)', display: 'grid', placeItems: 'center', padding: 24 }}>
      <motion.div onClick={(e) => e.stopPropagation()} initial={{ scale: 0.8, y: 30, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} transition={{ type: 'spring', damping: 16, stiffness: 180 }}
        style={{ position: 'relative', width: '100%', maxWidth: 360, textAlign: 'center', padding: '34px 22px 22px', borderRadius: 30, color: r.derinYazi, background: `linear-gradient(165deg, ${r.derinAcik}, ${r.derin} 60%, ${r.derinKoyu})`, border: `1px solid ${alfa(r.altin, 0.5)}`, boxShadow: r.hale }}>
        <div style={{ position: 'relative', width: 150, height: 150, margin: '0 auto 10px' }}>
          <span className="odl-isin" style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: `conic-gradient(from 0deg, transparent, ${alfa(r.altin, 0.45)}, transparent 25%, transparent 50%, ${alfa(r.altin, 0.45)}, transparent 75%)` }} />
          <span style={{ position: 'absolute', inset: 22, borderRadius: '50%', background: alfa(r.derinKoyu, 0.9), border: `1px solid ${alfa(r.altin, 0.5)}`, display: 'grid', placeItems: 'center' }}>
            <motion.span initial={{ scale: 0.4, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', delay: 0.15 }}><OdulSimge odul={odul} r={r} boy={74} /></motion.span>
          </span>
        </div>
        <p style={{ margin: 0, fontSize: 11, fontWeight: 800, letterSpacing: '0.16em', textTransform: 'uppercase', color: r.altinParlak }}>{tt('Ödül kazandın')}</p>
        <h3 style={{ margin: '6px 0 6px', fontFamily: "'Playfair Display', serif", fontSize: 26, color: '#fff' }}>{tt(odul.ad)}</h3>
        <p style={{ margin: '0 0 18px', fontSize: 13, lineHeight: 1.6, color: r.derinSoluk }}>{altYazi || tt(odul.aciklama)}</p>
        <button type="button" onClick={onKapat} data-testid="kazanildi-tamam"
          style={{ width: '100%', height: 46, borderRadius: 15, border: 'none', cursor: 'pointer', fontWeight: 800, fontSize: 14, color: r.derinKoyu, background: `linear-gradient(140deg, ${r.altinParlak}, ${r.altin})` }}>{tt('Harika')}</button>
      </motion.div>
    </motion.div>
  );
}
