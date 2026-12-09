import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, Smartphone, RotateCw } from 'lucide-react';
import { useTx } from '../../i18n';
import KissaSahne from './KissaSahne';
import { KISSA_TEMALARI, egimIzniIste, egimIzinGerekli, egimDestekli } from './kissaTema';

// 🎨 TEMA PAKETİ — üç tema, 3B dönen önizleme kartlarıyla.
// Karta dokun → döner, arkasında temanın renkleri ve açıklaması; "Kullan" ile seçilir.

const ORNEK = { altin: 'yasli-fidan', gece: 'kandil', minyatur: 'catlak-testi' };

export default function TemaSecici({ acik, kapat, tema, sec }) {
  const tt = useTx();
  const [donen, setDonen] = useState(null);
  const [egim, setEgim] = useState(!egimIzinGerekli());
  if (typeof document === 'undefined') return null;
  return createPortal(
    <AnimatePresence>
      {acik && (
        <motion.div key="kt" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={kapat}
          style={{ position: 'fixed', inset: 0, zIndex: 92, background: 'rgba(6,5,12,0.6)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
          <motion.div role="dialog" aria-modal="true" aria-label={tt('Kıssa teması')} data-testid="tema-secici" onClick={(e) => e.stopPropagation()}
            initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 280 }}
            style={{ width: '100%', maxWidth: 640, background: '#141020', color: '#fff8ea', borderRadius: '28px 28px 0 0', padding: '18px 18px calc(22px + env(safe-area-inset-bottom))', border: '1px solid rgba(246,212,138,0.25)' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: 14 }}>
              <div style={{ flex: 1 }}>
                <p style={{ margin: 0, fontFamily: '"Fraunces", serif', fontSize: 22, fontWeight: 800 }}>{tt('Tema paketi')}</p>
                <p style={{ margin: '2px 0 0', fontSize: 12.5, color: 'rgba(255,240,210,0.7)' }}>{tt('Karta dokun, çevir; beğendiğini kullan')}</p>
              </div>
              <button type="button" onClick={kapat} aria-label={tt('Kapat')} style={{ width: 38, height: 38, borderRadius: 12, border: '1px solid rgba(255,255,255,0.15)', background: 'transparent', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><X size={18} /></button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
              {Object.values(KISSA_TEMALARI).map((t, i) => {
                const secili = tema.id === t.id; const ters = donen === t.id;
                return (
                  <motion.div key={t.id} className="kt-sahne" initial={{ opacity: 0, y: 30, rotateX: -25 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ delay: 0.08 + i * 0.08, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>
                    <div className={`kt-kart ${ters ? 'sec' : ''}`} style={{ aspectRatio: '3 / 4.4' }}>
                      <button type="button" className="kt-yuz" onClick={() => setDonen(ters ? null : t.id)} data-testid={`tema-${t.id}`} aria-label={`${tt(t.ad)} — ${tt('çevir')}`}
                        style={{ border: `2px solid ${secili ? t.vurgu : 'rgba(255,255,255,0.12)'}`, padding: 0, cursor: 'pointer', background: '#000' }}>
                        <KissaSahne id={ORNEK[t.id]} mod="kart" tema={t} style={{ position: 'absolute', inset: 0 }} />
                        <span style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '22px 8px 8px', background: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.75))', textAlign: 'center' }}>
                          <span style={{ display: 'block', fontSize: 18 }}>{t.emoji}</span>
                          <span style={{ display: 'block', fontSize: 12.5, fontWeight: 800, color: '#fff' }}>{tt(t.ad)}</span>
                        </span>
                        {secili && <span style={{ position: 'absolute', top: 8, right: 8, width: 24, height: 24, borderRadius: 999, background: t.vurgu, color: '#1a1206', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Check size={14} strokeWidth={3} /></span>}
                        <span style={{ position: 'absolute', top: 8, left: 8, color: 'rgba(255,255,255,0.8)' }}><RotateCw size={13} /></span>
                      </button>
                      <div className="kt-yuz kt-arka" style={{ background: `linear-gradient(160deg, ${t.zemin?.bg || '#2a1d12'}, #120e1c)`, border: `2px solid ${t.vurgu}`, padding: 10, display: 'flex', flexDirection: 'column', color: t.zemin && !t.zemin.koyu ? t.zemin.yazi : '#fff8ea' }}>
                        <span style={{ fontSize: 22 }}>{t.emoji}</span>
                        <span style={{ fontSize: 13, fontWeight: 800, marginTop: 4 }}>{tt(t.ad)}</span>
                        <span style={{ fontSize: 11, lineHeight: 1.45, marginTop: 4, opacity: 0.85 }}>{tt(t.aciklama)}</span>
                        <span style={{ display: 'flex', gap: 4, marginTop: 8 }}>{[t.vurgu, t.vurguKoyu, t.zemin?.bg || '#f6e7c8'].map((c) => <span key={c} style={{ width: 16, height: 16, borderRadius: 999, background: c, border: '1px solid rgba(255,255,255,0.3)' }} />)}</span>
                        <button type="button" onClick={() => { sec(t.id); setDonen(null); }} data-testid={`tema-kullan-${t.id}`}
                          style={{ marginTop: 'auto', padding: '9px 0', borderRadius: 12, border: 0, background: secili ? 'rgba(255,255,255,0.18)' : `linear-gradient(145deg, ${t.vurgu}, ${t.vurguKoyu})`, color: secili ? 'inherit' : '#1a1206', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>
                          {secili ? tt('Kullanılıyor') : tt('Kullan')}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
            {egimDestekli() && (
              <button type="button" onClick={async () => setEgim(await egimIzniIste())} disabled={egim}
                style={{ marginTop: 14, width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', borderRadius: 16, border: '1px solid rgba(246,212,138,0.3)', background: 'rgba(255,255,255,0.04)', color: '#fff8ea', cursor: egim ? 'default' : 'pointer', textAlign: 'start' }}>
                <Smartphone size={18} color="#f6d48a" />
                <span style={{ flex: 1 }}>
                  <span style={{ display: 'block', fontSize: 13, fontWeight: 800 }}>{tt('Eğerek derinlik')}</span>
                  <span style={{ display: 'block', fontSize: 11.5, opacity: 0.7 }}>{tt('Telefonu eğince sahnenin katmanları ayrışır')}</span>
                </span>
                <span style={{ fontSize: 11.5, fontWeight: 800, color: egim ? '#86efac' : '#f6d48a' }}>{egim ? tt('Açık') : tt('Aç')}</span>
              </button>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
