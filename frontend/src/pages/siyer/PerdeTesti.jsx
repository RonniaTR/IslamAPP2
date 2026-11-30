import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { X, CheckCircle2, XCircle, RefreshCw, Award } from 'lucide-react';
import { SIYER_QUIZZES } from '../../data/siyerQuizzes';
import { awardXPOnce } from '../../services/gamification';
import { puanEkle } from '../../services/kazanim';
import { alfa } from '../../styles/renk';

// 🏅 PERDE TEFEKKÜRÜ — perdenin konularından kısa test. 3 ve üzeri doğruda +50 XP (aynı test için günde bir kez).
export default function PerdeTesti({ r, perde, user, tt, onKapat }) {
  const sorular = useMemo(() => (perde.testler || []).flatMap((id) => SIYER_QUIZZES[id] || []), [perde]);
  const [i, setI] = useState(0);
  const [secim, setSecim] = useState(null);
  const [dogru, setDogru] = useState(0);
  const [bitti, setBitti] = useState(false);
  const esik = Math.min(3, sorular.length);

  const sec = (k) => {
    if (secim !== null) return;
    setSecim(k);
    if (k === sorular[i].correct) setDogru((d) => d + 1);
  };
  const ileri = () => {
    if (i < sorular.length - 1) { setI(i + 1); setSecim(null); return; }
    setBitti(true);
    puanEkle('ilim', dogru);
    if (dogru >= esik) awardXPOnce(user, `siyer_perde_${perde.id}`, 'siyer_quiz', { points: 50 }).catch(() => {});
  };
  const bastan = () => { setI(0); setSecim(null); setDogru(0); setBitti(false); };
  const s = sorular[i];

  return (
    <motion.div data-testid="perde-testi" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{ position: 'fixed', inset: 0, zIndex: 300, background: 'rgba(0,0,0,0.72)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <motion.div initial={{ scale: 0.96, y: 12 }} animate={{ scale: 1, y: 0 }}
        style={{ width: '100%', maxWidth: 520, maxHeight: '90vh', overflowY: 'auto', borderRadius: 28, padding: 22, color: r.derinYazi, background: `linear-gradient(160deg, ${r.derinAcik}, ${r.derinKoyu})`, border: `1px solid ${alfa(r.altin, 0.4)}`, boxShadow: r.hale }}>
        {!sorular.length ? (
          <p>{tt('Bu perde için soru hazırlanıyor.')}</p>
        ) : !bitti ? (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <span style={{ fontSize: 11.5, fontWeight: 800, color: r.altinParlak, background: alfa(r.altin, 0.12), border: `1px solid ${alfa(r.altin, 0.3)}`, padding: '4px 11px', borderRadius: 999 }}>
                {perde.no} · {tt('Soru')} {i + 1} / {sorular.length}
              </span>
              <button type="button" onClick={onKapat} aria-label={tt('Kapat')} style={{ width: 34, height: 34, borderRadius: '50%', border: `1px solid ${r.derinCizgi}`, background: 'transparent', color: r.derinYazi, display: 'grid', placeItems: 'center', cursor: 'pointer' }}><X size={16} /></button>
            </div>
            <h3 style={{ margin: '0 0 16px', fontSize: 17, lineHeight: 1.45 }}>{s.q}</h3>
            <div style={{ display: 'grid', gap: 9 }}>
              {s.choices.map((c, k) => {
                const dogruMu = k === s.correct;
                const secildi = secim === k;
                let zemin = alfa('#FFFFFF', 0.05); let kenar = r.derinCizgi; let renk = r.derinYazi;
                if (secim !== null && dogruMu) { zemin = alfa('#10B981', 0.18); kenar = '#10B981'; renk = '#A7F3D0'; }
                else if (secim !== null && secildi) { zemin = alfa('#EF4444', 0.16); kenar = '#EF4444'; renk = '#FECACA'; }
                return (
                  <button key={c} type="button" disabled={secim !== null} onClick={() => sec(k)}
                    style={{ textAlign: 'start', padding: '12px 14px', borderRadius: 15, border: `1px solid ${kenar}`, background: zemin, color: renk, fontSize: 13.5, fontWeight: 600, display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'center', cursor: secim === null ? 'pointer' : 'default' }}>
                    <span>{c}</span>
                    {secim !== null && dogruMu && <CheckCircle2 size={17} />}
                    {secim !== null && secildi && !dogruMu && <XCircle size={17} />}
                  </button>
                );
              })}
            </div>
            {secim !== null && (
              <>
                {s.explain && (
                  <div style={{ marginTop: 14, padding: '11px 13px', borderRadius: 14, background: alfa('#000', 0.22), border: `1px solid ${r.derinCizgi}`, fontSize: 12.5, lineHeight: 1.55, color: r.derinSoluk }}>
                    <strong style={{ color: r.derinVurgu }}>{tt('Açıklama')}:</strong> {s.explain}
                  </div>
                )}
                <button type="button" onClick={ileri} style={{ marginTop: 14, width: '100%', height: 46, borderRadius: 15, border: 'none', cursor: 'pointer', fontWeight: 800, fontSize: 14, color: r.derinKoyu, background: `linear-gradient(140deg, ${r.altinParlak}, ${r.altin})` }}>
                  {i < sorular.length - 1 ? tt('Sonraki Soru') : tt('Sonucu Gör')}
                </button>
              </>
            )}
          </>
        ) : (
          <div style={{ textAlign: 'center', padding: '10px 0' }}>
            <span style={{ width: 64, height: 64, borderRadius: '50%', margin: '0 auto 14px', display: 'grid', placeItems: 'center', background: alfa(r.altin, 0.15), border: `1px solid ${r.altin}`, color: r.altinParlak }}><Award size={30} /></span>
            <h3 style={{ margin: '0 0 6px', fontFamily: "'Playfair Display', serif", fontSize: 24 }}>{tt('Tefekkür tamam')}</h3>
            <p style={{ margin: '0 0 16px', fontSize: 14, color: r.derinSoluk }}>{sorular.length} {tt('sorudan')} <strong style={{ color: r.derinVurgu }}>{dogru} {tt('doğru')}</strong></p>
            <div style={{ padding: 13, borderRadius: 15, marginBottom: 16, fontSize: 12.5, fontWeight: 700, background: dogru >= esik ? alfa('#10B981', 0.16) : alfa(r.altin, 0.12), color: dogru >= esik ? '#A7F3D0' : r.altinParlak, border: `1px solid ${dogru >= esik ? alfa('#10B981', 0.4) : alfa(r.altin, 0.35)}` }}>
              {dogru >= esik ? tt('Maşallah! +50 XP (bugün bu test için bir kez)') : tt('Perdenin sahnelerini bir kez daha oku, sonra yeniden dene.')}
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" onClick={bastan} style={{ flex: 1, height: 44, borderRadius: 14, border: `1px solid ${r.derinCizgi}`, background: 'transparent', color: r.derinYazi, fontWeight: 700, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6, cursor: 'pointer' }}><RefreshCw size={14} /> {tt('Tekrar')}</button>
              <button type="button" onClick={onKapat} style={{ flex: 1, height: 44, borderRadius: 14, border: 'none', background: r.altin, color: r.derinKoyu, fontWeight: 800, cursor: 'pointer' }}>{tt('Devam')}</button>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
