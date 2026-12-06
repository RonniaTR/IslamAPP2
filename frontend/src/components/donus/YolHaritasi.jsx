import React from 'react';
import { motion } from 'framer-motion';
import { Play, ArrowRight } from 'lucide-react';
import { useTx } from '../../i18n';
import { alpha } from '../../donus/palette';

// 🧭 YOL HARİTASI — kapıdan girince bir kez: "Bu odada seni neler bekliyor?"
// Kısa, yön veren; uzun bir kılavuz değil. Ana ekrandaki "Yol haritası" düğmesiyle yeniden açılır.

export const YON_KEY = 'donus_yon_goruldu';

const ALTIN = '#F0B429';
const ISIK = '#FFD76A';
const KREM = '#F4EEDC';

const MADDELER = [
  { e: '🎧', b: 'Her gün bir kapı aralanır', d: 'Günün anlatımını ney eşliğinde dinle. Birkaç dakika yeter; ses yoksa metin kendi temposuyla akar.' },
  { e: '👣', b: 'Tek bir adım', d: 'Her gün yalnız bir küçük görev. Sen güçlendikçe yol kendiliğinden genişler.' },
  { e: '🧭', b: 'Sıfırdan başlayana temeller', d: 'Din nedir, abdest, namaz, ilk dualar… Utanmadan, sırası olmadan, her an açık.' },
  { e: '💎', b: 'Hazineden bugüne', d: 'Günün konusu seni uygulamanın doğru köşesine götürür: dualar, tesbihat, kıssalar, Kur’an.' },
  { e: '🕊️', b: 'Bir gün kaçarsa yol bozulmaz', d: 'Üç şefkat hakkın var. Seri sıfırlanmaz, kapı kapanmaz; kaldığın yerden devam edersin.' },
];

export default function YolHaritasi({ day = 1, onDinle, onKapat }) {
  const tt = useTx();
  return (
    <motion.div className="fixed inset-0 z-[120] overflow-y-auto" data-testid="yol-haritasi"
      initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}
      style={{ background: `radial-gradient(110% 70% at 50% 0%, ${alpha(ISIK, 0.22)} 0%, transparent 55%), linear-gradient(180deg, #0A120E 0%, #050907 100%)` }}>
      {/* Kapıdan taşan ışık (açılış filminin son karesi) yavaşça söner, oda belirir */}
      <motion.div className="fixed inset-0 pointer-events-none" aria-hidden style={{ zIndex: 2, background: 'radial-gradient(circle at 50% 55%, #FFFDF4 0%, #FFE8A8 35%, #E9B84A 70%, #3A2A0A 100%)' }}
        initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 1.1, ease: 'easeOut', delay: 0.1 }} />
      <div className="max-w-[520px] mx-auto px-5" style={{ paddingTop: 'max(40px, env(safe-area-inset-top))', paddingBottom: 'max(28px, env(safe-area-inset-bottom))' }}>
        <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="text-[10px] font-black uppercase tracking-[0.36em] text-center" style={{ color: ALTIN }}>
          {tt('Yol haritası')}
        </motion.p>
        <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="text-[27px] leading-tight font-bold text-center mt-2" style={{ fontFamily: "'Playfair Display', serif", color: KREM }}>
          {tt('Bu odada seni neler bekliyor?')}
        </motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.55 }}
          className="text-[13.5px] text-center mt-2 mb-6 leading-relaxed" style={{ color: alpha(KREM, 0.7) }}>
          {tt('Kırk gün, her gün küçük bir adım. Acele yok; sadece devam var.')}
        </motion.p>

        <div className="space-y-2.5">
          {MADDELER.map((m, i) => (
            <motion.div key={m.b} initial={{ opacity: 0, rotateX: -55, y: 26, scale: 0.94 }} animate={{ opacity: 1, rotateX: 0, y: 0, scale: 1 }}
              transition={{ delay: 0.75 + i * 0.2, duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformPerspective: 900, transformOrigin: '50% 0%', background: alpha('#FFFFFF', 0.05), border: `1px solid ${alpha(ISIK, 0.18)}` }}
              className="rounded-2xl p-4 flex gap-3.5 items-start">
              <span className="w-10 h-10 rounded-xl flex items-center justify-center text-[20px] shrink-0"
                style={{ background: alpha(ALTIN, 0.14) }}>{m.e}</span>
              <span className="min-w-0">
                <span className="block text-[14.5px] font-black" style={{ color: KREM }}>{tt(m.b)}</span>
                <span className="block text-[12.5px] mt-1 leading-relaxed" style={{ color: alpha(KREM, 0.68) }}>{tt(m.d)}</span>
              </span>
            </motion.div>
          ))}
        </div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2 }} className="mt-6 space-y-2.5">
          <motion.button type="button" whileTap={{ scale: 0.97 }} onClick={onDinle} data-testid="yon-dinle"
            className="w-full py-4 rounded-2xl text-[15px] font-black flex items-center justify-center gap-2"
            style={{ background: `linear-gradient(135deg, ${ALTIN}, ${ISIK})`, color: '#1A1406', boxShadow: `0 12px 40px ${alpha(ALTIN, 0.35)}` }}>
            <Play size={17} fill="#1A1406" /> {day > 1 ? `${day}. ${tt('günü dinle')}` : tt('İlk günü dinle')}
          </motion.button>
          <button type="button" onClick={onKapat} data-testid="yon-kapat"
            className="w-full py-3.5 rounded-2xl text-[13px] font-bold flex items-center justify-center gap-1.5"
            style={{ background: alpha('#FFFFFF', 0.06), border: `1px solid ${alpha('#FFFFFF', 0.12)}`, color: alpha(KREM, 0.85) }}>
            {tt('Odaya gir')} <ArrowRight size={14} />
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
}
