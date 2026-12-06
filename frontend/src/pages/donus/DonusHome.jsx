import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronRight, Check, Lock, Mail, Feather, Play, BookOpen, Sparkles, Compass, Film } from 'lucide-react';
import { dinlendiMi } from '../../data/donusAnlatim';
import Tilt3D from '../../components/fx/Tilt3D';
import { useTheme } from '../../contexts/ThemeContext';
import { useLang } from '../../contexts/LangContext';
import { useTx } from '../../i18n';
import { donusPalette, PHASE_COLORS, TEMEL_COLORS, alpha } from '../../donus/palette';
import {
  getReturnDay, getTodayLesson, getTodayPhase, getReadDays, isDayRead,
  getMercyStreak, getLessonProgress, getReturnBadges, RETURN_PHASES, LAST_DAY,
  getLetter, canOpenLetter,
} from '../../services/returnEngine';
import { getTemelList, TEMEL_GRUPLARI } from '../../data/donusTemeller';
import Kandil from '../../components/donus/Kandil';
import KirkinciSir from '../../components/donus/KirkinciSir';
import YoldaKal from '../../components/donus/YoldaKal';
import GunlerSeridi, { BastanBaslaSorusu } from '../../components/donus/GunlerSeridi';
import { getPerde } from '../../data/donusPerde';
import { getModuleSVG } from '../../components/donus/IslamicSVG';

// 🕯️ DÖNÜŞ ODASI — giriş ekranı ("oda")
//
// Buraya giren kişi listeye değil, bir MEKÂNA girmelidir. Bu yüzden:
//   · her bölümün kendi rengi var, kırk gün tek renkte geçmiyor
//   · kartlar sırayla süzülerek geliyor (kademeli giriş)
//   · kırk günlük yay bir halka olarak nefes alıyor
//   · Temeller rafı renkli kartlarla ayrı bir dünya gibi duruyor
//
// Renkler temadan türer (bkz. donus/palette.js) — ana menüden tema
// değiştirildiğinde burası da değişir.

const stagger = (i) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { delay: 0.05 + i * 0.055, duration: 0.45, ease: [0.22, 1, 0.36, 1] },
});

export default function DonusHome() {
  const { theme } = useTheme();
  const { lang } = useLang();
  const tt = useTx();
  const navigate = useNavigate();
  const [, setRev] = useState(0);

  const day = Math.min(getReturnDay(), LAST_DAY);
  const beyond = getReturnDay() > LAST_DAY;
  const phase = getTodayPhase(day);
  const p = donusPalette(theme, PHASE_COLORS[phase.id]);
  const lesson = getTodayLesson(lang, day);
  const read = getReadDays();
  const prog = getLessonProgress();
  const mercy = getMercyStreak();
  const badges = getReturnBadges();
  const earned = badges.filter(b => b.earned);
  const todayRead = isDayRead(day);
  const temeller = useMemo(() => getTemelList(lang), [lang]);
  const letter = getLetter();
  const letterReady = canOpenLetter();
  const perde = useMemo(() => getPerde(day, lang), [day, lang]);
  const yenile = () => setRev((x) => x + 1);

  return (
    <div className="px-4 sm:px-5 pt-5 pb-20">
      {/* ── Karşılama + yay ── */}
      <motion.div {...stagger(0)} className="flex items-center gap-4 mb-6">
        <Kandil p={p} read={prog.read} total={LAST_DAY} day={day} />
        <div className="flex-1 min-w-0">
          <p className="text-[9px] font-black uppercase tracking-[0.28em]" style={{ color: p.accent }}>
            {phase.emoji} {tt(phase.name)}
          </p>
          <h1 className="text-[21px] font-black leading-tight mt-1"
            style={{ fontFamily: 'Playfair Display, serif', color: p.text }}>
            {beyond ? tt('Yol artık senin') : tt('Bugün buradasın')}
          </h1>
          <p className="text-[10.5px] mt-1.5 leading-snug" style={{ color: p.dim }}>
            {mercy.streak > 0
              ? `${mercy.streak} ${tt('gündür yoldasın')} · ${mercy.mercy} ${tt('şefkat hakkın var')}`
              : tt('İlk adım bugün. Tek ders yeter.')}
          </p>
        </div>
      </motion.div>

      {/* ── İlk günden başlamak ister misin? ── */}
      <BastanBaslaSorusu day={day} readCount={prog.read} p={p} onYenile={yenile} />

      {/* ── BUGÜNÜN KAPISI — dinleme sahnesine giriş ── */}
      {!beyond && (
        <>
          <Tilt3D max={7} radius={28} className="mb-3">
          <motion.button {...stagger(1)} whileTap={{ scale: 0.985 }} data-testid="donus-bugun-dinle"
            onClick={() => navigate(`/donus/dinle/${day}`)}
            className="w-full text-start rounded-[28px] p-5 pb-6 relative overflow-hidden"
            style={{
              background: `radial-gradient(120% 90% at 50% 0%, ${alpha(PHASE_COLORS[phase.id].glow, 0.34)} 0%, transparent 60%), linear-gradient(180deg, #0B1712 0%, #06100C 100%)`,
              border: `1px solid ${alpha(PHASE_COLORS[phase.id].glow, 0.35)}`,
              boxShadow: `0 18px 50px ${alpha(PHASE_COLORS[phase.id].dark, 0.28)}`,
            }}>
            {Array.from({ length: 16 }, (_, i) => (
              <motion.span key={i} className="absolute rounded-full" aria-hidden
                style={{ left: `${(i * 61.8) % 100}%`, top: `${(i * 37) % 70}%`, width: 2, height: 2, background: '#FFF6DA' }}
                animate={{ opacity: [0.15, 0.8, 0.15] }} transition={{ duration: 2.5 + (i % 4), repeat: Infinity, delay: i * 0.3 }} />
            ))}
            <div className="relative flex items-start gap-4">
              <div className="flex-1 min-w-0">
                <p className="text-[9.5px] font-black uppercase tracking-[0.3em]" style={{ color: PHASE_COLORS[phase.id].glow }}>
                  {tt('Bugünün kapısı')} · {day}. {tt('Gün')}
                </p>
                <p className="text-[24px] font-black leading-tight mt-2" dir={lang === 'ar' ? 'ltr' : undefined}
                  style={{ fontFamily: 'Playfair Display, serif', color: '#F4EEDC', textAlign: lang === 'ar' ? 'left' : undefined }}>
                  {lesson.title}
                </p>
                <p className="text-[13px] mt-1.5 italic" dir={lang === 'ar' ? 'ltr' : undefined}
                  style={{ color: alpha('#F4EEDC', 0.75), textAlign: lang === 'ar' ? 'left' : undefined }}>
                  {lesson.lead}
                </p>
              </div>
              <motion.span className="shrink-0 w-[62px] h-[62px] rounded-full flex items-center justify-center mt-1"
                animate={{ boxShadow: [`0 0 0 0 ${alpha(PHASE_COLORS[phase.id].glow, 0.5)}`, `0 0 0 16px ${alpha(PHASE_COLORS[phase.id].glow, 0)}`] }}
                transition={{ duration: 2.2, repeat: Infinity }}
                style={{ background: `linear-gradient(135deg, ${PHASE_COLORS[phase.id].dark}, ${PHASE_COLORS[phase.id].glow})` }}>
                <Play size={24} color="#0B1210" fill="#0B1210" style={{ marginLeft: 3 }} />
              </motion.span>
            </div>
            <div className="relative flex flex-wrap items-center gap-2 mt-4">
              <span className="text-[11px] font-bold px-3 py-1.5 rounded-full" style={{ background: alpha('#FFFFFF', 0.08), color: alpha('#F4EEDC', 0.85) }}>
                🎧 {tt('Ney eşliğinde anlatım')}
              </span>
              <span className="text-[11px] font-bold px-3 py-1.5 rounded-full" style={{ background: alpha('#FFFFFF', 0.08), color: PHASE_COLORS[phase.id].glow }}>
                🎙️ {tt('Anlatım: Melike Dursun')}
              </span>
              {(todayRead || dinlendiMi(day)) && (
                <span className="text-[11px] font-black flex items-center gap-1" style={{ color: PHASE_COLORS[phase.id].glow }}>
                  <Check size={12} strokeWidth={3} /> {todayRead ? tt('Tamamlandı') : tt('Dinlendi')}
                </span>
              )}
            </div>
          </motion.button>
          </Tilt3D>

          {/* ── Günler mini şeridi ── */}
          <GunlerSeridi day={day} readDays={read} p={p} onYenile={yenile} />

          <motion.div {...stagger(2)} className="grid grid-cols-2 gap-2.5 mb-4">
            <button type="button" onClick={() => navigate('/donus/gun')}
              className="rounded-2xl p-3.5 text-start flex items-center gap-2.5"
              style={{ background: p.card, border: `1px solid ${p.borderSoft}` }}>
              <BookOpen size={17} style={{ color: p.accent }} />
              <span className="min-w-0">
                <span className="block text-[12.5px] font-black" style={{ color: p.text }}>{tt('Metni oku')}</span>
                <span className="block text-[10.5px]" style={{ color: p.dim }}>{tt('Dua, adım, soru')}</span>
              </span>
            </button>
            {perde && (
              <button type="button" onClick={() => navigate('/donus/perde')}
                className="rounded-2xl p-3.5 text-start flex items-center gap-2.5"
                style={{ background: p.card, border: `1px solid ${p.borderSoft}` }}>
                <Sparkles size={17} style={{ color: p.accent }} />
                <span className="min-w-0">
                  <span className="block text-[12.5px] font-black" style={{ color: p.text }}>{tt('Günün perdesi')}</span>
                  <span className="block text-[10.5px] truncate" style={{ color: p.dim }}>{perde.title}</span>
                </span>
              </button>
            )}
          </motion.div>

          <motion.div {...stagger(2)} className="flex items-stretch gap-2 mb-4">
            <button type="button" onClick={() => window.dispatchEvent(new Event('donus-yon-ac'))}
              className="flex-1 min-w-0 rounded-2xl px-4 py-3 flex items-center gap-3 text-start active:scale-[0.985] transition-transform"
              style={{ background: p.cardTint, border: `1px dashed ${p.border}` }}>
              <Compass size={17} className="shrink-0" style={{ color: p.accent }} />
              <span className="flex-1 min-w-0 truncate text-[12px] font-bold" style={{ color: p.text }}>{tt('Bu oda nasıl çalışır? Yol haritası')}</span>
              <ChevronRight size={14} className="shrink-0" style={{ color: p.dim }} />
            </button>
            {lang === 'tr' && (
              <button type="button" onClick={() => window.dispatchEvent(new Event('donus-kapi-ac'))}
                className="shrink-0 rounded-2xl px-3.5 py-3 flex items-center gap-1.5 text-[11.5px] font-bold active:scale-95 transition-transform"
                style={{ background: p.card, border: `1px solid ${p.borderSoft}`, color: p.accent }}
                aria-label={tt('Açılış filmi')}>
                <Film size={15} />
                <span>{tt('Açılış filmi')}</span>
              </button>
            )}
          </motion.div>
        </>
      )}

      {beyond && (
        <motion.div {...stagger(1)} className="rounded-3xl p-6 text-center mb-4"
          style={{ background: p.cardStrong, border: `1.5px solid ${p.border}`, boxShadow: p.shadow }}>
          <motion.span className="text-5xl block mb-3"
            animate={{ rotate: [0, -5, 5, 0] }} transition={{ duration: 4, repeat: Infinity }}>🌳</motion.span>
          <p className="text-lg font-black" style={{ fontFamily: 'Playfair Display, serif', color: p.text }}>
            {tt('Kırk gün tamamlandı')}
          </p>
          <p className="text-[11.5px] mt-2 leading-relaxed" style={{ color: p.dim }}>
            {tt('Bu oda hep açık kalacak. İstediğin günü tekrar okuyabilirsin.')}
          </p>
        </motion.div>
      )}

      {beyond && <YoldaKal p={p} />}

      {/* ── EMANET — kendine mektup ── */}
      <motion.button {...stagger(2)} whileTap={{ scale: 0.985 }}
        onClick={() => navigate('/donus/emanet')}
        className="w-full text-start rounded-2xl p-4 flex items-center gap-3.5 relative overflow-hidden mb-1"
        style={{
          background: letterReady ? p.cardStrong : p.card,
          border: `1.5px solid ${letterReady ? p.border : p.borderSoft}`,
          boxShadow: letterReady ? p.shadow : 'none',
        }}>
        <motion.span className="text-2xl shrink-0"
          animate={letterReady ? { rotate: [0, -8, 8, 0], scale: [1, 1.12, 1] } : { rotate: [0, -3, 3, 0] }}
          transition={{ duration: letterReady ? 2.2 : 6, repeat: Infinity, ease: 'easeInOut' }}
          style={{ filter: `drop-shadow(0 0 10px ${alpha(p.accentGlow, letterReady ? 0.75 : 0.35)})` }}>
          ✉️
        </motion.span>
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-black" style={{ color: p.text }}>{tt('Emanet')}</p>
          <p className="text-[10px] mt-0.5 leading-snug" style={{ color: p.dim }}>
            {!letter?.text
              ? tt('Kendine bir mektup bırak — kırkıncı gün açılsın')
              : letter.openedAt
                ? tt('Mektubunu okudun')
                : letterReady
                  ? tt('Mektubun açılmaya hazır')
                  : tt('Mektubun mühürlü bekliyor')}
          </p>
        </div>
        <span className="shrink-0" style={{ color: p.accent }}>
          {!letter?.text ? <Feather size={15} /> : letterReady ? <Mail size={15} /> : <Lock size={14} />}
        </span>
      </motion.button>

      {/* ── BEŞ BÖLÜM ── */}
      <motion.p {...stagger(2)} className="text-[10px] font-black uppercase tracking-[0.24em] mb-2.5 mt-7"
        style={{ color: p.dim }}>
        {tt('Yolun bölümleri')}
      </motion.p>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
        {RETURN_PHASES.map((ph, i) => {
          const pp = donusPalette(theme, PHASE_COLORS[ph.id]);
          const days = ph.to - ph.from + 1;
          const doneN = read.filter(d => d >= ph.from && d <= ph.to).length;
          const open = day >= ph.from;
          const here = day >= ph.from && day <= ph.to;
          return (
            <motion.button key={ph.id} {...stagger(3 + i)} whileTap={{ scale: 0.98 }}
              onClick={() => navigate(`/donus/bolum/${ph.id}`)}
              className="w-full rounded-2xl p-3.5 flex items-center gap-3 text-start relative overflow-hidden"
              style={{
                background: here ? pp.cardStrong : pp.card,
                border: `1.5px solid ${here ? pp.border : pp.borderSoft}`,
                opacity: open ? 1 : 0.55,
                boxShadow: here ? pp.shadow : 'none',
              }}>
              <span className="w-11 h-11 rounded-2xl flex items-center justify-center text-xl shrink-0"
                style={{
                  background: alpha(pp.accent, 0.16),
                  border: `1.5px solid ${alpha(pp.accent, 0.35)}`,
                  filter: here ? `drop-shadow(0 0 10px ${alpha(pp.accentGlow, 0.6)})` : 'none',
                }}>
                {open ? ph.emoji : <Lock size={15} style={{ color: pp.dim }} />}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-[13.5px] font-black" style={{ color: pp.text }}>{tt(ph.name)}</p>
                <p className="text-[10px] mt-0.5 truncate" style={{ color: pp.dim }}>{tt(ph.desc)}</p>
                <div className="h-1.5 rounded-full mt-2 overflow-hidden" style={{ background: alpha(pp.accent, 0.14) }}>
                  <motion.div className="h-full rounded-full"
                    initial={{ width: 0 }} animate={{ width: `${(doneN / days) * 100}%` }}
                    transition={{ duration: 0.8, delay: 0.3 + i * 0.06 }}
                    style={{ background: pp.accent }} />
                </div>
              </div>
              <span className="text-[10px] font-black tabular-nums shrink-0" style={{ color: pp.accent }}>
                {doneN}/{days}
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* ── TEMELLER ── */}
      <motion.div {...stagger(9)} className="mt-8">
        <p className="text-[10px] font-black uppercase tracking-[0.24em] mb-1" style={{ color: p.dim }}>
          {tt('Temeller')}
        </p>
        <p className="text-[11px] mb-3 leading-snug" style={{ color: p.dim }}>
          {temeller.length} {tt('modül · sırası yok, her an açılır: namaz, abdest, oruç, zekât, siyer ve merak ettiklerin.')}
        </p>
        {TEMEL_GRUPLARI.map((grp, gi) => {
          const list = temeller.filter(t => t.group === grp.id);
          if (!list.length) return null;
          return (
            <div key={grp.id} className={gi ? 'mt-5' : ''}>
              <div className="flex items-baseline gap-2 mb-2">
                <p className="text-[11px] font-black" style={{ color: p.text }}>
                  {grp.emoji} {tt(grp.name)}
                </p>
                <p className="text-[9.5px] truncate" style={{ color: p.dim }}>{tt(grp.desc)}</p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {list.map((t, i) => {
                  const tp = donusPalette(theme, TEMEL_COLORS[t.color]);
                  const CardSVG = getModuleSVG(t.id);
                  return (
                    <motion.button key={t.id}
                      initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: '-40px' }}
                      transition={{ delay: i * 0.05, duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                      whileTap={{ scale: 0.96, boxShadow: `0 2px 16px ${alpha(tp.accent, 0.25)}` }}
                      onClick={() => navigate(`/donus/temeller/${t.id}`)}
                      className="rounded-2xl p-3.5 text-start relative overflow-hidden"
                      style={{ background: tp.cardStrong, border: `1.5px solid ${tp.borderSoft}` }}>
                      {/* SVG arka plan motifi */}
                      <div className="absolute -bottom-3 -right-3 pointer-events-none">
                        <CardSVG size={56} color={tp.accent} opacity={0.08} />
                      </div>
                      <motion.span className="text-2xl block mb-1.5 relative"
                        animate={{ y: [0, -3, 0] }}
                        transition={{ duration: 3 + (i % 4) * 0.5, repeat: Infinity, ease: 'easeInOut' }}
                        style={{ filter: `drop-shadow(0 0 8px ${alpha(tp.accentGlow, 0.5)})` }}>
                        {t.icon}
                      </motion.span>
                      <p className="text-[12px] font-black leading-tight relative" style={{ color: tp.text }}>{t.title}</p>
                      <p className="text-[9.5px] mt-1 leading-snug relative" style={{ color: tp.dim }}>{t.lead}</p>
                      <p className="text-[9px] font-black mt-2 relative" style={{ color: tp.accent }}>
                        {t.minutes} {tt('dk')} · {t.items.length} {tt('adım')}
                      </p>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </motion.div>

      {/* ── KIRKINCI SIR ── */}
      <motion.div {...stagger(18)} className="mt-8">
        <KirkinciSir p={p} day={Math.max(day, prog.read)} />
      </motion.div>

      {/* ── ROZETLER ── */}
      <motion.div {...stagger(19)} className="mt-8">
        <p className="text-[10px] font-black uppercase tracking-[0.24em] mb-2.5" style={{ color: p.dim }}>
          {tt('Rozetlerin')} · {earned.length}/{badges.length}
        </p>
        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
          {badges.map((b, i) => (
            <motion.div key={b.id} {...stagger(20 + i)}
              title={`${tt(b.name)} — ${tt(b.desc)}`}
              className="shrink-0 w-[76px] rounded-2xl py-3 px-1.5 text-center"
              style={{
                background: b.earned ? alpha(p.accent, 0.13) : p.card,
                border: `1px solid ${b.earned ? p.border : p.borderSoft}`,
                filter: b.earned ? 'none' : 'grayscale(1) opacity(0.45)',
              }}>
              <span className="text-xl block"
                style={b.earned ? { filter: `drop-shadow(0 0 8px ${alpha(p.accentGlow, 0.6)})` } : undefined}>
                {b.emoji}
              </span>
              <p className="text-[8px] font-black mt-1 leading-tight"
                style={{ color: b.earned ? p.accent : p.dim }}>{tt(b.name)}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
