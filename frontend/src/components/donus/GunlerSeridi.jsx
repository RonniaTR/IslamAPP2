import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Lock, RotateCcw, Headphones, ChevronDown, ChevronUp } from 'lucide-react';
import { useTx } from '../../i18n';
import { useAuth } from '../../contexts/AuthContext';
import { alpha } from '../../donus/palette';
import { LAST_DAY, restartReturnJourney } from '../../services/returnEngine';
import { dinlendiMi } from '../../data/donusAnlatim';
import { syncDonus } from '../../services/donusSync';

// 📅 GÜNLER ŞERİDİ & BAŞTAN BAŞLAMA SORUSU
//
// 1) BastanBaslaSorusu: Kayıtlı ilerlemesi olan kullanıcıya oturumda bir kez
//    "İlk günden başlamak ister misin?" diye sorar.
// 2) GunlerSeridi: 1..40 günleri gösteren küçük, kaydırılabilir (istenirse
//    açılıp 40 günü birden gösteren) yapı + her an 1. günden başlama düğmesi.

export const BASTAN_SORULDU_KEY = 'donus_bastan_soruldu';

export function BastanBaslaSorusu({ day, readCount, p, onYenile }) {
  const tt = useTx();
  const { user } = useAuth();
  const [acik, setAcik] = useState(() => {
    try { return sessionStorage.getItem(BASTAN_SORULDU_KEY) !== '1'; } catch { return true; }
  });

  if (!acik || (day <= 1 && readCount === 0)) return null;

  const devam = () => {
    try { sessionStorage.setItem(BASTAN_SORULDU_KEY, '1'); } catch { /* ignore */ }
    setAcik(false);
  };

  const bastan = () => {
    try { sessionStorage.setItem(BASTAN_SORULDU_KEY, '1'); } catch { /* ignore */ }
    restartReturnJourney();
    syncDonus(user?.uid || user?.id).catch(() => {});
    setAcik(false);
    if (onYenile) onYenile();
  };

  return (
    <div className="rounded-2xl p-4 mb-4" data-testid="donus-bastan-soru"
      style={{
        background: p.cardStrong || p.card,
        border: `1.5px solid ${p.border}`,
      }}>
      <div className="flex items-start gap-3">
        <span className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
          style={{ background: alpha(p.accent, 0.16), color: p.accent }}>
          <RotateCcw size={16} />
        </span>
        <div className="flex-1 min-w-0">
          <p className="text-[13.5px] font-black leading-snug" style={{ color: p.text }}>
            {tt('İlk günden başlamak ister misin?')}
          </p>
          <p className="text-[11px] mt-1 leading-relaxed" style={{ color: p.dim }}>
            {tt('Kaldığın yer kaydedildi')} ({day}. {tt('Gün')} · {readCount}/{LAST_DAY}). {tt('İstersen 1. günden yeniden başlayabilirsin.')}
          </p>
          <div className="flex flex-wrap gap-2 mt-3">
            <button type="button" onClick={bastan} data-testid="donus-bastan-evet"
              className="px-3.5 py-2 rounded-xl text-[11.5px] font-black active:scale-95 transition-transform"
              style={{ background: p.accent, color: p.onAccent || '#0B1210' }}>
              {tt('1. Günden Başla')}
            </button>
            <button type="button" onClick={devam} data-testid="donus-bastan-devam"
              className="px-3.5 py-2 rounded-xl text-[11.5px] font-bold active:scale-95 transition-transform"
              style={{ background: alpha(p.accent, 0.12), border: `1px solid ${p.borderSoft}`, color: p.text }}>
              {tt('Kaldığım yerden devam')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function GunlerSeridi({ day, readDays = [], p, onYenile, rotaTaban = '/donus/dinle' }) {
  const tt = useTx();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [genis, setGenis] = useState(false);
  const [onay, setOnay] = useState(false);
  const seritRef = useRef(null);
  const aktifRef = useRef(null);
  const maxOpen = Math.min(Math.max(1, day), LAST_DAY);

  useEffect(() => {
    if (!genis && seritRef.current && aktifRef.current) {
      const box = seritRef.current;
      const el = aktifRef.current;
      const target = el.offsetLeft - box.clientWidth / 2 + el.clientWidth / 2;
      try { box.scrollTo({ left: Math.max(0, target), behavior: 'smooth' }); } catch { box.scrollLeft = Math.max(0, target); }
    }
  }, [maxOpen, genis]);

  const bastan = () => {
    if (!onay) { setOnay(true); return; }
    setOnay(false);
    try { sessionStorage.setItem(BASTAN_SORULDU_KEY, '1'); } catch { /* ignore */ }
    restartReturnJourney();
    syncDonus(user?.uid || user?.id).catch(() => {});
    if (onYenile) onYenile();
  };

  const gunler = Array.from({ length: LAST_DAY }, (_, i) => i + 1);

  return (
    <div className="rounded-2xl p-3.5 mb-4" data-testid="donus-gunler-seridi"
      style={{ background: p.card, border: `1px solid ${p.borderSoft}` }}>
      <div className="flex items-center gap-2 mb-2.5">
        <p className="text-[10.5px] font-black uppercase tracking-[0.2em]" style={{ color: p.accent }}>
          {tt('Günler')} · {maxOpen}/{LAST_DAY}
        </p>
        <span className="text-[10px] font-bold" style={{ color: p.dim }}>
          ({readDays.length} {tt('tamamlandı')})
        </span>
        <div className="ms-auto flex items-center gap-1.5">
          {(maxOpen > 1 || readDays.length > 0) && (
            <button type="button" onClick={bastan} onBlur={() => setOnay(false)}
              className="px-2 py-1 rounded-lg text-[10px] font-black flex items-center gap-1 active:scale-95 transition-transform"
              style={{
                background: onay ? p.accent : alpha(p.accent, 0.12),
                color: onay ? (p.onAccent || '#0B1210') : p.accent,
              }}>
              <RotateCcw size={10} />
              <span>{onay ? tt('Emin misin?') : tt('1. günden')}</span>
            </button>
          )}
          <button type="button" onClick={() => setGenis((g) => !g)}
            aria-label={genis ? tt('Daralt') : tt('Tümünü gör')}
            className="w-7 h-7 rounded-lg flex items-center justify-center active:scale-90"
            style={{ background: alpha(p.accent, 0.1), color: p.dim }}>
            {genis ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          </button>
        </div>
      </div>

      <div ref={seritRef} className={genis ? 'grid grid-cols-8 gap-1.5' : 'flex gap-1.5 overflow-x-auto scrollbar-hide pb-0.5'}>
        {gunler.map((g) => {
          const acik = g <= maxOpen;
          const bugun = g === maxOpen;
          const okundu = readDays.includes(g);
          const dinlendi = !okundu && dinlendiMi(g);
          return (
            <button key={g} ref={bugun ? aktifRef : undefined} type="button" disabled={!acik}
              onClick={() => navigate(`${rotaTaban}/${g}`)}
              aria-label={`${g}. ${tt('Gün')}`}
              className={`${genis ? 'h-9' : 'w-9 h-9 shrink-0'} rounded-xl flex flex-col items-center justify-center relative text-[11.5px] font-black tabular-nums transition-transform ${acik ? 'active:scale-90' : 'opacity-40'}`}
              style={{
                background: bugun
                  ? alpha(p.accent, 0.24)
                  : okundu
                    ? alpha(p.accent, 0.13)
                    : alpha(p.accent, 0.04),
                border: bugun
                  ? `1.5px solid ${p.accent}`
                  : `1px solid ${okundu ? p.border : p.borderSoft}`,
                color: bugun ? p.accent : okundu ? p.text : p.dim,
              }}>
              <span>{g}</span>
              {okundu && (
                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full flex items-center justify-center"
                  style={{ background: p.accent, color: p.onAccent || '#0B1210' }}>
                  <Check size={8} strokeWidth={3.5} />
                </span>
              )}
              {dinlendi && (
                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full flex items-center justify-center"
                  style={{ background: alpha(p.accent, 0.85), color: p.onAccent || '#0B1210' }}>
                  <Headphones size={8} strokeWidth={2.5} />
                </span>
              )}
              {!acik && (
                <Lock size={7} style={{ position: 'absolute', bottom: 2, right: 3, opacity: 0.6 }} />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
