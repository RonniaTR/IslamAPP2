import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, Check, CircleDot, Palette, Image as ImageIcon, Headphones, ChevronRight } from 'lucide-react';
import { PAKETLER, PAKET_TURLERI, useErisimPuani } from '../../services/paketler';
import { alfa } from '../../styles/renk';

// 📦 PAKETLER — erişim puanı eşiğe ulaşınca kendiliğinden açılan ödüller (puan HARCANMAZ).
// Tesbih görünümleri · Kandil Geceleri temaları · Hikmet kartı çerçeveleri · Erken dinleme (ses kayıtları).
const SIMGE = { tesbih: CircleDot, tema: Palette, cerceve: ImageIcon, ses: Headphones };

function Onizleme({ p, r }) {
  if (p.tesbih) {
    const [a, b, c] = p.tesbih.renk;
    return (
      <svg width="54" height="54" viewBox="0 0 60 60" aria-hidden="true">
        <defs><radialGradient id={`pv-${p.id}`} cx="35%" cy="30%" r="70%"><stop offset="0" stopColor={a} /><stop offset="0.55" stopColor={b} /><stop offset="1" stopColor={c} /></radialGradient></defs>
        <path d="M10 18 C10 46 50 46 50 18" fill="none" stroke={alfa(p.tesbih.pul, 0.6)} strokeWidth="1.2" />
        {[[10, 18], [12.5, 29], [19, 37.5], [30, 40.5], [41, 37.5], [47.5, 29], [50, 18]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="5.4" fill={`url(#pv-${p.id})`} />)}
        <circle cx="30" cy="45" r="3.4" fill={p.tesbih.pul} />
      </svg>
    );
  }
  const S = SIMGE[p.tur];
  return <S size={26} color={r.altinParlak} />;
}

export default function PaketVitrini({ r, tt }) {
  const navigate = useNavigate();
  const puan = useErisimPuani();
  return (
    <section id="paketler" data-testid="paket-vitrini" style={{ scrollMarginTop: 70, display: 'grid', gap: 10 }}>
      <div>
        <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', color: r.vurgu }}>{tt('Puanla açılan paketler')}</div>
        <h2 style={{ margin: '4px 0 2px', fontFamily: "'Playfair Display', serif", fontSize: 24, color: r.altinYazi }}>{tt('Paketler')}</h2>
        <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.55, color: r.ikinci }}>{tt('Erişim puanın eşiğe ulaşınca paket kendiliğinden açılır. Puan harcanmaz, Sevap Points düşmez.')}</p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 230px), 1fr))', gap: 10 }}>
        {PAKETLER.map((p, i) => {
          const acik = puan >= p.esik;
          const oran = Math.min(1, puan / p.esik);
          const yol = p.yol || PAKET_TURLERI[p.tur].yol;
          return (
            <motion.button key={p.id} type="button" data-testid={`paket-${p.id}`} onClick={() => acik && navigate(yol)}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 8) * 0.04 }}
              style={{ position: 'relative', overflow: 'hidden', textAlign: 'start', display: 'flex', gap: 12, alignItems: 'center', padding: 12, borderRadius: 18, cursor: acik ? 'pointer' : 'default',
                background: acik ? `linear-gradient(140deg, ${r.derinAcik}, ${r.derin})` : r.kart, color: acik ? r.derinYazi : r.metin,
                border: `1px ${acik ? 'solid' : 'dashed'} ${acik ? alfa(r.altin, 0.55) : r.kenar}` }}>
              <span style={{ position: 'relative', width: 58, height: 58, borderRadius: 16, flexShrink: 0, display: 'grid', placeItems: 'center', background: acik ? alfa('#000', 0.25) : r.derin, opacity: acik ? 1 : 0.85 }}>
                <Onizleme p={p} r={r} />
                {!acik && <span style={{ position: 'absolute', right: -5, top: -5, width: 22, height: 22, borderRadius: 7, display: 'grid', placeItems: 'center', background: r.altin, color: r.derinKoyu }}><Lock size={12} /></span>}
              </span>
              <span style={{ minWidth: 0, flex: 1 }}>
                <span style={{ display: 'block', fontSize: 10, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: acik ? r.altinParlak : r.soluk }}>{tt(PAKET_TURLERI[p.tur].ad)}</span>
                <span style={{ display: 'block', fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 15.5, lineHeight: 1.25, marginTop: 2 }}>{tt(p.ad)}</span>
                <span style={{ display: 'block', fontSize: 11.5, lineHeight: 1.45, marginTop: 3, color: acik ? r.derinSoluk : r.ikinci }}>{tt(p.aciklama)}</span>
                {acik ? (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 7, fontSize: 12, fontWeight: 800, color: r.altinParlak }}><Check size={14} /> {tt('Açık')} · {tt('Kullan')} <ChevronRight size={13} /></span>
                ) : (
                  <span style={{ display: 'block', marginTop: 7 }}>
                    <span style={{ display: 'block', height: 5, borderRadius: 5, background: alfa(r.metin, 0.1), overflow: 'hidden' }}>
                      <span style={{ display: 'block', height: '100%', width: `${oran * 100}%`, background: r.altin, borderRadius: 5 }} />
                    </span>
                    <span style={{ display: 'block', marginTop: 4, fontSize: 11.5, fontWeight: 800, color: r.altinYazi }}>{puan} / {p.esik} · {p.esik - puan} {tt('puan kaldı')}</span>
                  </span>
                )}
              </span>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
