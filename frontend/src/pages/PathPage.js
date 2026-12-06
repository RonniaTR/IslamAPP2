import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Check, RefreshCw, Sparkles, Star, Medal, Share2, Map, ScrollText, Sun, Gem, Play } from 'lucide-react';
import { HazineCards } from './HazinePage';
import Tilt3D from '../components/fx/Tilt3D';
import { KAPI_VIDEO } from '../components/donus/KapiVideosu';
import GunlerSeridi, { BastanBaslaSorusu } from '../components/donus/GunlerSeridi';
import { useAuth } from '../contexts/AuthContext';
import { useTx, yerel } from '../i18n';
import { useLang } from '../contexts/LangContext';
import { meal as kuranMeal, kaynakVeKunye } from '../data/kuran';
import { awardXPOnce, getCachedStats } from '../services/gamification';
import {
  ASSESSMENT, TASK_POOL, STAGES, WEEKLY_THEMES,
  getProfile, saveProfile, resetProfile,
  getTodayPlan, isTaskDone, toggleTask, getHistory, getStreak, getStage, syncHistory, todayKey,
  getWeekTheme, getDailyQuote, getDailyDua, getBadges, checkStageCelebration,
  getEvents, detectNewEvents,
} from '../services/pathEngine';
import {
  isReturnMode, reconcile, creditToday, getMercyStreak, getReturnStage,
  getReturnDay, getArcProgress, RETURN_STAGES, ARC_DAYS,
  getTodayLesson, getTodayPhase, getReadDays, isDayRead,
  getLessonProgress, getReturnBadges, graduateToNormal,
  RETURN_PHASES, LAST_DAY,
} from '../services/returnEngine';
import Confetti from './games/Confetti';
import { useTheme } from '../contexts/ThemeContext';
import { alfa, karistir } from '../styles/renk';

// Karşılama bir kez gösterilir; yeniden yükleme onu tekrar açmaz.
const INTRO_KEY = 'donus_intro_seen';

// 🛤️ NUR YOLU — uygulamanın omurgası, "Zümrüt Gece" temasıyla.
// Katmanlar: BUGÜN (kişisel plan + hedef ikonları + dua) · HARİTA
// (hafta hafta yılan-yol durakları, aylık ısı takvimi, mertebeler,
// rozet rafı) · GÜNLÜK (otomatik yolculuk günlüğü + paylaşım).

// Renkler AKTİF TEMADAN gelir (eskiden tek yeşil "Zümrüt Gece" idi). NUR her çizimde temaya göre yeniden doldurulur;
// alt bileşenler aynı çizim turunda okuduğu için hepsi aynı paleti kullanır.
const NUR = {};
function nurPaleti(theme) {
  const koyu = !!theme.isDark;
  const gold = theme.gold || '#C8A55A';
  const yesil = theme.primaryLight || theme.primary || '#1A7A42';
  if (koyu) {
    return {
      bg: `linear-gradient(180deg, ${karistir(theme.bg, '#000000', 0.25)} 0%, ${theme.bg} 40%, ${karistir(theme.bg, theme.primary, 0.28)} 100%)`,
      bgSolid: theme.bg, surface: alfa(karistir(theme.surface, theme.primary, 0.25), 0.78), deep: karistir(theme.surface, theme.primary, 0.3),
      gold, green: karistir(yesil, '#FFFFFF', 0.25), text: theme.textPrimary, dim: theme.textSecondary,
      border: alfa(gold, 0.22), borderSoft: alfa(theme.textSecondary, 0.16), ink: '#FFFFFF', onGold: '#1A1406', shade: karistir(theme.bg, '#000000', 0.4),
      star: '#FFFFFF', koyu,
    };
  }
  const goldK = karistir(gold, '#000000', 0.18);
  return {
    bg: `linear-gradient(180deg, ${karistir(theme.bg, theme.primary, 0.1)} 0%, ${theme.bg} 45%, ${karistir(theme.bg, gold, 0.12)} 100%)`,
    bgSolid: theme.bg, surface: theme.surface, deep: karistir(theme.surface, theme.primary, 0.12),
    gold: goldK, green: theme.primary, text: theme.textPrimary, dim: theme.textSecondary,
    border: alfa(goldK, 0.3), borderSoft: theme.cardBorder, ink: '#000000', onGold: '#FFFFFF', shade: karistir(theme.bg, theme.primary, 0.12),
    star: goldK, koyu,
  };
}

function Skyline() {
  return (
    <div className="absolute bottom-0 left-0 right-0 pointer-events-none" aria-hidden>
      <svg viewBox="0 0 400 60" className="w-full" preserveAspectRatio="none" style={{ height: 54, opacity: 0.22 }}>
        <path d="M0,60 L0,48 L28,48 L28,20 L32,14 L36,20 L36,48 L70,48 L70,38
                 Q100,10 130,38 L130,48 L160,48 L160,26 L163,20 L166,26 L166,48
                 L200,48 L200,34 Q225,12 250,34 L250,48 L285,48 L285,16 L288,10 L291,16 L291,48
                 L330,48 L330,40 Q352,22 374,40 L374,48 L400,48 L400,60 Z"
          fill={NUR.gold} />
      </svg>
    </div>
  );
}

function Stars({ n = 20 }) {
  const stars = useMemo(() => Array.from({ length: n }, (_, i) => ({
    left: (i * 137.5) % 100, top: (i * 47.3) % 60, s: 1 + ((i * 7) % 3), d: (i % 8) * 0.7,
  })), [n]);
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden>
      {stars.map((s, i) => (
        <span key={i} className="absolute rounded-full" style={{
          left: `${s.left}%`, top: `${s.top}%`, width: s.s, height: s.s, background: NUR.gold,
          animation: `nightTwinkle 4s ease-in-out ${s.d}s infinite`,
        }} />
      ))}
    </div>
  );
}

// 🕯️ KIRK GÜNLÜK HARİTA — dönüş modunda "Yol Durakları"nın yerini alır.
// Haftalık tema yerine müfredatın beş fazı ve kırk günü gösterilir.
// Açılmış gün = tıklanabilir · okunmuş gün = ✓ · ileri gün = kilitli.
function ArcMap({ day, readDays, navigate, tt }) {
  const maxOpen = Math.min(day, LAST_DAY);
  return (
    <div className="space-y-3">
      {RETURN_PHASES.map((ph) => {
        const days = Array.from({ length: ph.to - ph.from + 1 }, (_, i) => ph.from + i);
        const readInPhase = days.filter(d => readDays.includes(d)).length;
        const active = maxOpen >= ph.from && maxOpen <= ph.to;
        return (
          <div key={ph.id} className="rounded-2xl p-3.5"
            style={{
              background: NUR.surface,
              border: `1px solid ${active ? NUR.border : NUR.borderSoft}`,
            }}>
            <div className="flex items-baseline gap-2 mb-2.5">
              <p className="text-[10px] font-black uppercase tracking-wider" style={{ color: NUR.gold }}>
                {ph.emoji} {tt(ph.name)}
              </p>
              <p className="text-[9.5px] flex-1 truncate" style={{ color: NUR.dim }}>{tt(ph.desc)}</p>
              <p className="text-[9px] font-black tabular-nums" style={{ color: active ? NUR.gold : NUR.dim }}>
                {readInPhase}/{days.length}
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {days.map((d) => {
                const isRead = readDays.includes(d);
                const isOpen = d <= maxOpen;
                const isToday = d === maxOpen;
                return (
                  <button key={d}
                    onClick={() => isOpen && navigate(`/donus/gun/${d}`)}
                    disabled={!isOpen}
                    aria-label={`${tt('Gün')} ${d}`}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-black relative disabled:cursor-default"
                    style={{
                      background: isRead ? NUR.gold : isToday ? alfa(NUR.gold, 0.15) : alfa(NUR.ink, 0.04),
                      color: isRead ? NUR.onGold : isOpen ? NUR.text : `${NUR.dim}70`,
                      border: `1.5px solid ${isRead ? NUR.gold : isToday ? NUR.gold : NUR.borderSoft}`,
                      boxShadow: isToday && !isRead ? `0 0 12px ${alfa(NUR.gold, 0.45)}` : 'none',
                      opacity: isOpen ? 1 : 0.45,
                    }}>
                    {isRead ? '✓' : d}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function PathPage() {
  const { theme } = useTheme();
  Object.assign(NUR, nurPaleti(theme));
  const { user } = useAuth();
  const tt = useTx();
  const { lang } = useLang();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(() => getProfile());
  const [answers, setAnswers] = useState({});
  const [qIdx, setQIdx] = useState(0);
  const [, force] = useState(0);
  const [celebrate, setCelebrate] = useState(false);
  const [stagePop, setStagePop] = useState(null);
  const [badgeToast, setBadgeToast] = useState(null);
  const [tab, setTab] = useState('bugun'); // bugun | harita | gunluk

  // 🕯️ Geri dönüş modu — mertebe dili, seri yorumu ve görev yükü değişir.
  const donus = isReturnMode(profile);
  const [showIntro, setShowIntro] = useState(false);

  // Türkçe: Nur Yolu açıkken "Kapı hep açıktı" filmini arka planda hazırla (odaya girince beklemeden başlasın)
  useEffect(() => {
    if (lang !== 'tr') return;
    try {
      if (sessionStorage.getItem('donus_gate_seen') === '1' || document.querySelector('link[data-kapi-film]')) return;
      const l = document.createElement('link');
      l.rel = 'prefetch'; l.as = 'video'; l.href = KAPI_VIDEO; l.setAttribute('data-kapi-film', '1');
      document.head.appendChild(l);
    } catch { /* ignore */ }
  }, [lang]);

  const plan = profile ? getTodayPlan() : null;
  const doneCount = plan ? plan.tasks.filter(t => isTaskDone(plan, t)).length : 0;
  const allDone = plan && doneCount === plan.tasks.length;
  const streak = getStreak();
  const stage = donus ? getReturnStage() : getStage();
  const stageList = donus ? RETURN_STAGES : STAGES;
  const mercy = donus ? getMercyStreak() : null;
  const returnDay = donus ? getReturnDay() : 0;
  const arc = donus ? getArcProgress() : 0;
  const lesson = donus && returnDay <= LAST_DAY ? getTodayLesson(lang, returnDay) : null;
  const phase = donus ? getTodayPhase(returnDay) : null;
  const lessonProgress = donus ? getLessonProgress() : null;
  const history = getHistory();
  const weekTheme = profile ? getWeekTheme(profile) : null;
  const quote = getDailyQuote();
  const dua = getDailyDua();
  const badges = useMemo(
    () => (donus ? getReturnBadges() : getBadges()),
    [donus, doneCount, profile], // eslint bilinçli
  );
  const earnedCount = badges.filter(b => b.earned).length;
  const stats = getCachedStats();
  const events = useMemo(() => getEvents(), [doneCount, stagePop, badgeToast]); // eslint bilinçli

  // Sayfa arka planını Nur temasına eşitle
  useEffect(() => {
    const prev = document.body.style.background;
    document.body.style.background = NUR.bgSolid;
    return () => { document.body.style.background = prev; };
  }, []);

  // Dönüş modu: her açılışta şefkat serisini geçmişe dönük uzlaştır ve
  // ilk girişte karşılamayı göster.
  useEffect(() => {
    if (!donus) return;
    reconcile();
    let seen = false;
    try { seen = localStorage.getItem(INTRO_KEY) === '1'; } catch { /* ignore */ }
    if (!seen) setShowIntro(true);
    force(x => x + 1);
  }, [donus]);

  // Bugün en az bir görev yapıldıysa seriyi ve şefkat kredisini işle.
  useEffect(() => {
    if (donus && doneCount > 0) creditToday();
  }, [donus, doneCount]);

  // Sekme değişince en üstten başla
  useEffect(() => {
    const main = document.querySelector('main');
    if (main) main.scrollTo(0, 0);
    window.scrollTo(0, 0);
  }, [tab]);

  // Gün XP'si + mertebe kutlaması + yeni rozet bildirimi + günlük kaydı
  useEffect(() => {
    if (plan) syncHistory(plan);
    if (allDone) {
      awardXPOnce(user, `nur_${todayKey()}`, 'worship_task', { points: 25, details: 'Nur Yolu günü tamamlandı' });
    }
    const popped = checkStageCelebration(stage, donus ? 'donus_stage_seen' : 'nur_stage_seen');
    if (popped) setStagePop(popped);
    const fresh = detectNewEvents(badges, donus ? 'donus_badges_seen' : 'nur_badges_seen');
    if (fresh.length) {
      setBadgeToast(fresh[0]);
      setTimeout(() => setBadgeToast(null), 4000);
    }
  }, [allDone, doneCount]); // eslint bilinçli

  const pickAnswer = useCallback((qid, oid) => {
    const next = { ...answers, [qid]: oid };
    setAnswers(next);
    if (qIdx < ASSESSMENT.length - 1) setTimeout(() => setQIdx(i => i + 1), 250);
    else {
      const p = saveProfile(next);
      setTimeout(() => { setProfile(p); setCelebrate(true); setTimeout(() => setCelebrate(false), 1800); }, 350);
    }
  }, [answers, qIdx]);

  const retake = useCallback(() => { resetProfile(); setProfile(null); setAnswers({}); setQIdx(0); }, []);

  const shareJourney = useCallback(() => {
    const text = donus
      ? `🕯️ Geri Dönüş yolculuğum:\n${stage.current.emoji} ${stage.current.name} · ☀️ ${stage.days} gün yolda · 🎖️ ${earnedCount} rozet\n\nİslami Yaşam Asistanı ile her gün küçük ama devamlı adımlar 🤲`
      : `🛤️ Nur Yolu'ndaki yolculuğum:\n${stage.current.emoji} Mertebe: ${stage.current.name} · ☀️ ${stage.days} tam gün · 🔥 ${streak} gün seri · 🎖️ ${earnedCount} rozet\n\nİslami Yaşam Asistanı ile her gün küçük ama devamlı adımlar 🤲`;
    if (navigator.share) navigator.share({ title: donus ? 'Geri Dönüş' : 'Nur Yolu', text }).catch(() => {});
    else { navigator.clipboard?.writeText(text).catch(() => {}); }
  }, [donus, stage, streak, earnedCount]);

  // ═══════════ DEĞERLENDİRME ═══════════
  if (!profile) {
    const q = ASSESSMENT[qIdx];
    return (
      <div className="min-h-screen pb-24 relative" style={{ background: NUR.bg }}>
        <Stars n={26} />
        <div className="px-6 pt-10 text-center relative max-w-xl mx-auto">
          <motion.p initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-5xl mb-3">🕌</motion.p>
          <h1 className="text-3xl font-black" style={{ fontFamily: 'Playfair Display, serif', color: NUR.gold }}>{tt('Nur Yolu')}</h1>
          <p className="text-xs mt-2 leading-relaxed" style={{ color: NUR.dim }}>
            {tt('Birkaç soruyla seni tanıyalım; her sabah sana özel, 10-30 dakikalık bir yol çizelim.')}
          </p>
          <div className="flex justify-center gap-2 mt-5">
            {ASSESSMENT.map((_, i) => (
              <span key={i} className="w-2 h-2 rounded-full transition-all"
                style={{ background: i <= qIdx ? NUR.gold : alfa(NUR.dim, 0.3), transform: i === qIdx ? 'scale(1.4)' : 'none' }} />
            ))}
          </div>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={q.id} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
            className="px-6 mt-8 relative max-w-xl mx-auto">
            <div className="rounded-3xl p-5 relative overflow-hidden" style={{ background: NUR.surface, border: `1.5px solid ${NUR.border}`, backdropFilter: 'blur(8px)' }}>
              <p className="text-3xl mb-2 text-center">{q.icon}</p>
              <p className="text-base font-black text-center mb-4" style={{ color: NUR.text }}>{tt(q.q)}</p>
              <div className="space-y-2">
                {q.options.map(o => (
                  <button key={o.id} onClick={() => pickAnswer(q.id, o.id)}
                    className="w-full p-3.5 rounded-2xl text-sm font-bold text-start active:scale-98 transition-all flex items-center justify-between"
                    style={{
                      background: answers[q.id] === o.id ? alfa(NUR.gold, 0.15) : alfa(NUR.ink, 0.04),
                      border: `1.5px solid ${answers[q.id] === o.id ? NUR.gold : NUR.borderSoft}`,
                      color: NUR.text,
                    }}>
                    {tt(o.label)}
                    <ChevronRight size={15} style={{ color: NUR.gold }} />
                  </button>
                ))}
              </div>
            </div>
            {qIdx > 0 && (
              <button onClick={() => setQIdx(i => i - 1)} className="mt-3 text-[11px] font-bold mx-auto block" style={{ color: NUR.dim }}>
                {tt('← Önceki soru')}
              </button>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  // ═══════════ GERİ DÖNÜŞ KARŞILAMASI ═══════════
  // İlk karşılama artık Dönüş Odası'nın kapısında (umut veren kapı sahnesi + yol haritası).
  if (showIntro) {
    try { localStorage.setItem(INTRO_KEY, '1'); } catch { /* ignore */ }
    return <Navigate to="/donus" replace />;
  }

  // ═══════════ ANA GÖRÜNÜM ═══════════
  const pct = plan ? doneCount / plan.tasks.length : 0;
  const R = 30, CIRC = 2 * Math.PI * R;
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    const k = d.toISOString().slice(0, 10);
    const h = history[k];
    return { k, day: ['Pz', 'Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct'][d.getDay()], full: h && h.total > 0 && h.done >= h.total, some: h && h.done > 0 };
  });
  // Aylık ısı takvimi (son 28 gün, 4 hafta)
  const heat = Array.from({ length: 28 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (27 - i));
    const k = d.toISOString().slice(0, 10);
    const h = history[k];
    return { k, n: d.getDate(), full: h && h.total > 0 && h.done >= h.total, some: h && h.done > 0 };
  });
  // Yılan-yol harita verisi: her satır 1 hafta (7 durak), tam günlerle ilerler
  const currentStation = stage.days + 1;
  const weekCount = Math.min(12, Math.max(Math.ceil(currentStation / 7) + 1, 4));

  return (
    <div className="min-h-screen pb-24 relative" style={{ background: NUR.bg }}>
      {celebrate && <Confetti count={30} />}

      {/* ── HERO ── */}
      <div className="relative overflow-hidden pb-2" style={{ borderBottom: `1px solid ${NUR.borderSoft}` }}>
        <Stars n={22} />
        <span className="absolute top-5 right-7 text-2xl" style={{ filter: `drop-shadow(0 0 12px ${alfa(NUR.gold, 0.6)})` }}>🌙</span>
        <div className="px-5 pt-7 relative max-w-3xl mx-auto">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.35em]" style={{ color: NUR.gold }}>
                {donus ? `🕯️ ${tt('Geri Dönüş')}` : tt('Nur Yolu')}
              </p>
              <h1 className="text-2xl font-black mt-1" style={{ fontFamily: 'Playfair Display, serif', color: NUR.text }}>
                {tt('Selamün Aleyküm')}{user?.name ? `, ${user.name}` : ''} 👋
              </h1>
            </div>
            <button onClick={shareJourney} className="mt-1 w-9 h-9 rounded-xl flex items-center justify-center active:scale-90 shrink-0"
              style={{ background: alfa(NUR.gold, 0.12), border: `1px solid ${NUR.border}` }} aria-label={tt('Yolculuğu paylaş')}>
              <Share2 size={15} style={{ color: NUR.gold }} />
            </button>
          </div>
          <div className="mt-3 mb-4 ps-3" style={{ borderInlineStart: `2px solid ${NUR.gold}` }}>
            <p className="text-[12.5px] italic leading-relaxed" style={{ fontFamily: 'var(--font-okuma)', color: `${NUR.text}dd` }}>
              "{tt(quote.text)}"
            </p>
            <p className="text-[10px] mt-1 font-bold" style={{ color: NUR.gold }}>— {tt(quote.by)}</p>
          </div>
          <div className="grid grid-cols-3 gap-2 mb-4 relative z-10">
            {[
              donus
                ? { icon: '🕯️', value: mercy.streak, label: tt('Gündür yoldasın') }
                : { icon: '🔥', value: streak, label: tt('Günlük seri') },
              donus
                ? { icon: '🤲', value: mercy.mercy, label: tt('Şefkat hakkın') }
                : { icon: '⭐', value: stats?.total_points ?? '—', label: tt('Puanım') },
              { icon: '🎖️', value: `${earnedCount}/${badges.length}`, label: tt('Rozet') },
            ].map(s => (
              <div key={s.label} className="rounded-2xl px-3 py-2.5 flex items-center gap-2" style={{ background: NUR.surface, border: `1px solid ${NUR.borderSoft}` }}>
                <span className="text-lg">{s.icon}</span>
                <div>
                  <p className="text-sm font-black leading-none" style={{ color: NUR.text }}>{s.value}</p>
                  <p className="text-[8.5px] mt-0.5 font-bold" style={{ color: NUR.dim }}>{s.label}</p>
                </div>
              </div>
            ))}
          </div>
          {/* Sekmeler */}
          <div className="flex gap-1.5 mb-4 relative z-10">
            {[
              { id: 'bugun', label: tt('Bugün'), icon: Sun },
              { id: 'hazine', label: tt('Hazine'), icon: Gem },
              { id: 'harita', label: tt('Harita'), icon: Map },
              { id: 'gunluk', label: tt('Günlük'), icon: ScrollText },
            ].map(t => (
              <button key={t.id} onClick={() => setTab(t.id)}
                className="flex-1 py-2.5 rounded-xl text-[11px] font-black flex items-center justify-center gap-1.5 active:scale-95 transition-all"
                style={tab === t.id
                  ? { background: NUR.gold, color: NUR.onGold }
                  : { background: NUR.surface, border: `1px solid ${NUR.borderSoft}`, color: NUR.dim }}>
                <t.icon size={13} /> {t.label}
              </button>
            ))}
          </div>
        </div>
        <Skyline />
      </div>

      <div className="max-w-3xl mx-auto">
        {/* ════════ SEKME: BUGÜN ════════ */}
        {tab === 'bugun' && (
          <>
            {/* ── DÖNÜŞ YAYI: kırk günlük yolculuk + şefkat açıklaması ── */}
            {donus && (
              <div className="px-5 mt-4">
                <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl p-4" style={{ background: NUR.surface, border: `1.5px solid ${NUR.border}` }}>
                  <div className="flex items-baseline justify-between">
                    <p className="text-sm font-black" style={{ fontFamily: 'Playfair Display, serif', color: NUR.text }}>
                      🕯️ {tt('Kırk Günlük Yol')}
                    </p>
                    <p className="text-[10px] font-black" style={{ color: NUR.gold }}>
                      {Math.min(returnDay, ARC_DAYS)}/{ARC_DAYS}
                    </p>
                  </div>
                  <div className="h-2 rounded-full mt-2.5 overflow-hidden" style={{ background: alfa(NUR.shade, 0.55), border: `1px solid ${NUR.borderSoft}` }}>
                    <motion.div initial={{ width: 0 }} animate={{ width: `${Math.max(arc * 100, 4)}%` }} transition={{ duration: 0.8 }}
                      className="h-full rounded-full" style={{ background: `linear-gradient(90deg, ${NUR.green}, ${NUR.gold})` }} />
                  </div>
                  <p className="text-[10.5px] mt-2.5 leading-relaxed" style={{ color: NUR.dim }}>
                    {mercy.streak > 0
                      ? `${mercy.streak} ${tt('gündür yoldasın')} · ${mercy.mercy} ${tt('şefkat hakkın var')}`
                      : tt('Bugün ilk adımın. Tek görev yeter — devamlılık, çokluktan hayırlıdır.')}
                  </p>
                  <p className="text-[9.5px] mt-1.5 leading-relaxed" style={{ color: `${NUR.dim}b0` }}>
                    {tt('Bir gün gelemezsen serin sıfırlanmaz; bir şefkat hakkı harcanır. Gelen her gün onu geri kazandırır.')}
                  </p>
                  {lessonProgress && (
                    <div className="flex items-center gap-1.5 mt-3 pt-3" style={{ borderTop: `1px solid ${NUR.borderSoft}` }}>
                      <span className="text-[10px]">📖</span>
                      <p className="text-[10px] font-bold" style={{ color: NUR.dim }}>
                        {lessonProgress.read}/{lessonProgress.total} {tt('ders okundu')}
                      </p>
                      <span className="text-[10px] font-black ms-auto" style={{ color: NUR.gold }}>
                        {phase.emoji} {tt(phase.name)}
                      </span>
                    </div>
                  )}
                </motion.div>
              </div>
            )}

            {/* ── KIRK GÜN TAMAMLANDI — müfredat bitince mod değişimi teklifi ── */}
            {donus && !lesson && (
              <div className="px-5 mt-4">
                <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl p-5 text-center"
                  style={{ background: `linear-gradient(150deg, ${alfa(NUR.gold, 0.16)}, ${alfa(NUR.deep, 0.85)})`, border: `1.5px solid ${NUR.gold}` }}>
                  <span className="text-4xl block mb-2">🌳</span>
                  <p className="text-lg font-black" style={{ fontFamily: 'Playfair Display, serif', color: NUR.text }}>
                    {tt('Kırk gün tamamlandı')}
                  </p>
                  <p className="text-[11.5px] mt-2 leading-relaxed" style={{ color: NUR.dim }}>
                    {tt('Müfredat burada bitiyor, yol bitmiyor. İstersen Nur Yolu’na geçebilirsin — serin, dersler ve rozetlerin yerinde kalır.')}
                  </p>
                  <button
                    onClick={() => { const p = graduateToNormal(); if (p) { setProfile(p); force(x => x + 1); } }}
                    className="w-full mt-4 py-3.5 rounded-2xl text-sm font-black active:scale-97"
                    style={{ background: NUR.gold, color: NUR.onGold }}>
                    {tt('Nur Yolu’na geç 🤲')}
                  </button>
                  <button onClick={() => navigate(`/donus/gun/${LAST_DAY}`)}
                    className="mt-2.5 text-[11px] font-bold py-2" style={{ color: NUR.dim }}>
                    {tt('Kırkıncı günü yeniden oku')}
                  </button>
                </motion.div>
              </div>
            )}

            {/* ── GÜNÜN KAPISI — kırk günlük yolun bugünkü anlatımı (ney eşliğinde) ── */}
            {lesson && (
              <div className="px-5 mt-4">
                <BastanBaslaSorusu
                  day={returnDay}
                  readCount={getReadDays().length}
                  p={{ card: NUR.surface, cardStrong: NUR.surface, accent: NUR.gold, onAccent: NUR.onGold, text: NUR.text, dim: NUR.dim, border: NUR.border, borderSoft: NUR.borderSoft }}
                  onYenile={() => force(x => x + 1)}
                />
                <Tilt3D max={6} radius={24}>
                <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
                  className="w-full rounded-[24px] p-4 relative overflow-hidden"
                  style={{ background: 'radial-gradient(120% 90% at 50% 0%, rgba(255,215,106,0.26) 0%, transparent 60%), linear-gradient(180deg, #0B1712 0%, #06100C 100%)', border: '1px solid rgba(255,215,106,0.32)' }}>
                  <button type="button" onClick={() => navigate(`/donus/dinle/${returnDay}`)} data-testid="yol-gunu-dinle"
                    className="w-full text-start flex items-start gap-3">
                    <span className="flex-1 min-w-0">
                      <span className="block text-[9px] font-black uppercase tracking-[0.28em]" style={{ color: '#FFD76A' }}>
                        {tt('Bugünün kapısı')} · {returnDay}. {tt('Gün')} · {tt(phase.name)}
                      </span>
                      <span className="block text-[19px] font-black leading-tight mt-1.5" dir={lang === 'ar' ? 'ltr' : undefined}
                        style={{ fontFamily: 'Playfair Display, serif', color: '#F4EEDC', textAlign: lang === 'ar' ? 'left' : undefined }}>
                        {lesson.title}
                      </span>
                      <span className="block text-[12px] mt-1 italic" dir={lang === 'ar' ? 'ltr' : undefined}
                        style={{ color: 'rgba(244,238,220,0.72)', textAlign: lang === 'ar' ? 'left' : undefined }}>{lesson.lead}</span>
                    </span>
                    <span className="shrink-0 w-12 h-12 rounded-full flex items-center justify-center mt-1"
                      style={{ background: 'linear-gradient(135deg, #F0B429, #FFD76A)', boxShadow: '0 0 24px rgba(255,215,106,0.35)' }}>
                      <Play size={19} color="#1A1406" fill="#1A1406" style={{ marginLeft: 2 }} />
                    </span>
                  </button>
                  <div className="flex flex-wrap items-center gap-2 mt-3">
                    <span className="text-[10.5px] font-bold px-2.5 py-1 rounded-full" style={{ background: 'rgba(255,255,255,0.08)', color: 'rgba(244,238,220,0.85)' }}>
                      🎧 {tt('Ney eşliğinde anlatım')}
                    </span>
                    <span className="text-[10.5px] font-bold px-2.5 py-1 rounded-full" style={{ background: 'rgba(255,255,255,0.08)', color: '#FFD76A' }}>
                      🎙️ {tt('Anlatım: Melike Dursun')}
                    </span>
                    {isDayRead(returnDay) && (
                      <span className="flex items-center gap-1 text-[10px] font-black" style={{ color: '#86EFAC' }}>
                        <Check size={11} strokeWidth={3} /> {tt('Tamamlandı')}
                      </span>
                    )}
                    <button type="button" onClick={() => navigate('/donus')} className="ms-auto text-[11px] font-black flex items-center gap-0.5" style={{ color: '#FFD76A' }}>
                      {tt('Odaya gir')} <ChevronRight size={12} />
                    </button>
                  </div>
                </motion.div>
                </Tilt3D>
                <div className="mt-3">
                  <GunlerSeridi
                    day={returnDay}
                    readDays={getReadDays()}
                    p={{ card: NUR.surface, cardStrong: NUR.surface, accent: NUR.gold, onAccent: NUR.onGold, text: NUR.text, dim: NUR.dim, border: NUR.border, borderSoft: NUR.borderSoft }}
                    onYenile={() => force(x => x + 1)}
                  />
                </div>
              </div>
            )}

            {weekTheme && !donus && (
              <div className="px-5 mt-4">
                <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl p-4 relative overflow-hidden"
                  style={{ background: `linear-gradient(120deg, ${alfa(NUR.gold, 0.14)}, ${alfa(NUR.deep, 0.6)})`, border: `1.5px solid ${NUR.border}` }}>
                  <span className="text-[9px] font-black uppercase tracking-[0.25em] px-2 py-0.5 rounded-full" style={{ background: alfa(NUR.gold, 0.15), color: NUR.gold }}>
                    {weekTheme.weekNo}. {tt('Hafta Teması')}
                  </span>
                  <p className="text-base font-black mt-1.5" style={{ fontFamily: 'Playfair Display, serif', color: NUR.text }}>
                    {weekTheme.emoji} {tt(weekTheme.title)}
                  </p>
                  <p className="text-[11px] mt-1" style={{ color: NUR.dim }}>{tt(weekTheme.desc)}</p>
                  <p className="text-[11.5px] italic mt-2 leading-relaxed" style={{ fontFamily: 'var(--font-okuma)', color: `${NUR.text}cc` }}>
                    {weekTheme.ayet && lang !== 'tr' ? `"${kuranMeal(weekTheme.ayet, 'en')}"` : tt(weekTheme.verse)} <span className="not-italic font-bold" style={{ color: NUR.gold }}>· {weekTheme.ayet ? kaynakVeKunye(weekTheme.ayet, lang === 'tr' ? 'tr' : 'en') : tt(weekTheme.source)}</span>
                  </p>
                  {TASK_POOL[weekTheme.focus] && (
                    <p className="text-[10px] mt-2 font-bold" style={{ color: NUR.green }}>
                      ⭐ {tt('Haftanın yıldız görevi:')} {TASK_POOL[weekTheme.focus].icon} {tt(TASK_POOL[weekTheme.focus].title)}
                    </p>
                  )}
                </motion.div>
              </div>
            )}

            {/* Bugünün Yolu */}
            <div className="px-5 mt-4">
              <div className="rounded-3xl p-5 relative overflow-hidden" style={{ background: NUR.surface, border: `1.5px solid ${NUR.border}` }}>
                <div className="flex items-center gap-4">
                  <div className="relative shrink-0" style={{ width: 76, height: 76 }}>
                    <svg width="76" height="76" viewBox="0 0 76 76" className="-rotate-90">
                      <circle cx="38" cy="38" r={R} fill="none" stroke={alfa(NUR.gold, 0.15)} strokeWidth="7" />
                      <circle cx="38" cy="38" r={R} fill="none" stroke={allDone ? NUR.green : NUR.gold} strokeWidth="7" strokeLinecap="round"
                        strokeDasharray={CIRC} strokeDashoffset={CIRC * (1 - pct)} style={{ transition: 'stroke-dashoffset 0.6s ease' }} />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-lg font-black" style={{ color: NUR.text }}>{doneCount}/{plan.tasks.length}</span>
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[9px] font-black uppercase tracking-[0.25em]" style={{ color: NUR.gold }}>
                      {donus && plan.tasks.length === 1 ? tt('Bugünün Adımı') : tt('Bugünün Yolu')}
                    </p>
                    <p className="text-lg font-black mt-0.5" style={{ fontFamily: 'Playfair Display, serif', color: NUR.text }}>
                      {stage.current.emoji} {tt(stage.current.name)}
                    </p>
                    {stage.next ? (
                      <p className="text-[10px] mt-0.5" style={{ color: NUR.dim }}>
                        {stage.next.emoji} {tt(stage.next.name)} {tt('için')} {stage.days}/{stage.next.need}{' '}
                        {donus ? tt('gün yolda') : tt('tam gün')}
                      </p>
                    ) : (
                      <p className="text-[10px] mt-0.5" style={{ color: NUR.dim }}>
                        {donus
                          ? tt('Kırk günü tamamladın — yol artık senin')
                          : tt('Yolun zirvesindesin — devamlılık en büyük mertebedir')}
                      </p>
                    )}
                  </div>
                </div>

                {/* Hedef ikon dizisi */}
                <div className="flex justify-between mt-5 px-1">
                  {plan.tasks.map(tid => {
                    const t = TASK_POOL[tid];
                    if (!t) return null;
                    const done = isTaskDone(plan, tid);
                    return (
                      <button key={tid} onClick={() => navigate(t.route)} className="flex flex-col items-center gap-1.5 active:scale-90 transition-transform" style={{ width: `${100 / plan.tasks.length}%` }}>
                        <span className="relative w-12 h-12 rounded-full flex items-center justify-center text-xl"
                          style={{
                            background: done ? alfa(NUR.green, 0.15) : alfa(NUR.gold, 0.08),
                            border: `2px solid ${done ? NUR.green : NUR.borderSoft}`,
                          }}>
                          {t.icon}
                          {done && (
                            <span className="absolute -bottom-0.5 -right-0.5 rounded-full flex items-center justify-center" style={{ background: NUR.green, width: 17, height: 17 }}>
                              <Check size={11} color={NUR.onGold} strokeWidth={3.5} />
                            </span>
                          )}
                        </span>
                        <span className="text-[8px] font-bold text-center leading-tight" style={{ color: done ? NUR.green : NUR.dim }}>
                          {tt(t.title).split(' ')[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {allDone && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                    className="mt-4 rounded-xl p-2.5 text-center" style={{ background: alfa(NUR.green, 0.12), border: `1px solid ${alfa(NUR.green, 0.35)}` }}>
                    <p className="text-xs font-black" style={{ color: NUR.green }}>
                      <Sparkles size={12} className="inline me-1" />{tt('Bugünün yolu tamamlandı · +25 XP — Allah kabul etsin 🤲')}
                    </p>
                  </motion.div>
                )}
              </div>
            </div>

            {/* 7 günlük dizilim */}
            <div className="px-5 mt-4 flex items-center justify-between">
              {last7.map((d, i) => (
                <div key={d.k} className="flex flex-col items-center gap-1">
                  <span className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-black"
                    style={{
                      background: d.full ? NUR.gold : d.some ? alfa(NUR.green, 0.15) : alfa(NUR.ink, 0.04),
                      color: d.full ? NUR.onGold : d.some ? NUR.green : NUR.dim,
                      border: `1.5px solid ${d.full ? NUR.gold : d.some ? alfa(NUR.green, 0.4) : NUR.borderSoft}`,
                    }}>
                    {d.full ? '✓' : d.some ? '·' : ''}
                  </span>
                  <span className="text-[8px] font-bold" style={{ color: i === 6 ? NUR.gold : NUR.dim }}>{d.day}</span>
                </div>
              ))}
            </div>

            {/* Görev kartları */}
            <div className="px-5 mt-5 space-y-2.5">
              {plan.tasks.map((tid, i) => {
                const t = TASK_POOL[tid];
                if (!t) return null;
                const done = isTaskDone(plan, tid);
                const isFocus = weekTheme && weekTheme.focus === tid;
                const isCuma = tid === 'cuma';
                return (
                  <motion.div key={tid} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                    className="rounded-2xl p-3.5 flex items-center gap-3 relative overflow-hidden"
                    style={{
                      background: isCuma ? `linear-gradient(120deg, ${alfa(NUR.gold, 0.1)}, ${alfa(NUR.deep, 0.75)})` : NUR.surface,
                      border: `1.5px solid ${done ? alfa(NUR.green, 0.4) : (isFocus || isCuma) ? NUR.border : NUR.borderSoft}`,
                      opacity: done ? 0.85 : 1,
                    }}>
                    {(isFocus || isCuma) && !done && (
                      <span className="absolute top-0 right-0 text-[7px] font-black px-2 py-0.5 rounded-bl-lg uppercase tracking-wider" style={{ background: alfa(NUR.gold, 0.2), color: NUR.gold }}>
                        {isCuma ? `🕌 ${tt('Cuma bonusu')}` : `⭐ ${tt('Yıldız görev')}`}
                      </span>
                    )}
                    <button onClick={() => { toggleTask(tid); force(x => x + 1); }}
                      className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 active:scale-90 transition-transform"
                      style={{ background: done ? NUR.green : alfa(NUR.ink, 0.06), border: done ? 'none' : `1.5px solid ${NUR.borderSoft}` }}
                      aria-label={done ? 'Geri al' : 'Tamamlandı işaretle'}>
                      {done && <Check size={15} color={NUR.onGold} strokeWidth={3} />}
                    </button>
                    <button onClick={() => navigate(t.route)} className="flex-1 min-w-0 text-start active:opacity-70">
                      <p className="text-sm font-black flex items-center gap-1.5" style={{ color: NUR.text, textDecoration: done ? 'line-through' : 'none' }}>
                        <span>{t.icon}</span> {tt(t.title)}
                      </p>
                      <p className="text-[10px] mt-0.5 leading-snug" style={{ color: NUR.dim }}>{tt(t.desc)}</p>
                    </button>
                    <div className="text-right shrink-0">
                      {t.xp > 0 && (
                        <p className="text-[10px] font-black flex items-center gap-0.5 justify-end" style={{ color: NUR.gold }}>
                          <Star size={9} fill={NUR.gold} /> +{t.xp}
                        </p>
                      )}
                      <p className="text-[9px]" style={{ color: NUR.dim }}>{t.minutes} {tt('dk')}</p>
                    </div>
                    <ChevronRight size={14} className="shrink-0" style={{ color: NUR.dim }} />
                  </motion.div>
                );
              })}
            </div>

            {/* Günün duası */}
            <div className="px-5 mt-6">
              <div className="rounded-2xl p-4 text-center relative overflow-hidden" style={{ background: NUR.surface, border: `1.5px solid ${NUR.border}` }}>
                <p className="text-[9px] font-black uppercase tracking-[0.3em] mb-2" style={{ color: NUR.gold }}>{tt('🤲 Günün Duası')}</p>
                <p dir="rtl" lang="ar" className="text-xl leading-loose" style={{ fontFamily: "'Amiri', 'Scheherazade New', serif", color: NUR.gold }}>
                  {lesson ? lesson.dua.ar : dua.ar}
                </p>
                {lang !== 'ar' && (
                  <p className="text-[12px] italic mt-2 leading-relaxed" dir={lang === 'ar' ? 'ltr' : undefined}
                    style={{ fontFamily: 'var(--font-okuma)', color: `${NUR.text}dd`, textAlign: 'center' }}>
                    "{lesson ? lesson.dua.tr : tt(dua.tr)}"
                  </p>
                )}
                <p className="text-[9.5px] mt-1.5 font-bold" style={{ color: NUR.dim }}>— {lesson ? lesson.dua.ref : tt(dua.source)}</p>
              </div>
            </div>

            <div className="px-5 mt-6">
              <button onClick={retake} className="flex items-center gap-1.5 text-[11px] font-bold mx-auto" style={{ color: NUR.dim }}>
                <RefreshCw size={12} /> {tt('Değerlendirmeyi yenile — yol seviyene göre yeniden çizilir')}
              </button>
            </div>
          </>
        )}

        {/* ════════ SEKME: HAZİNE ════════ */}
        {tab === 'hazine' && (
          <div className="px-5 mt-4">
            <p className="text-sm font-black mb-1" style={{ fontFamily: 'Playfair Display, serif', color: NUR.text }}>{tt('💛 Nur Hazinesi')}</p>
            <p className="text-[10px] mb-4" style={{ color: NUR.dim }}>
              {tt('Yolun azığı: dualar, tesbihat, kıssalar, tarih ve mucizeler — kartı seç, hazine açılsın.')}
            </p>
            <HazineCards navigate={navigate} compact />
          </div>
        )}

        {/* ════════ SEKME: HARİTA ════════ */}
        {tab === 'harita' && (
          <>
            {/* Yol haritası: dönüşte kırk günlük müfredat, normalde haftalık duraklar */}
            <div className="px-5 mt-4">
              <p className="text-sm font-black mb-1" style={{ fontFamily: 'Playfair Display, serif', color: NUR.text }}>
                {donus ? tt('🗺️ Kırk Günlük Yol') : tt('🗺️ Yol Durakları')}
              </p>
              <p className="text-[10px] mb-3" style={{ color: NUR.dim }}>
                {donus
                  ? <>{tt('Beş bölüm, kırk gün. Bugün')} <span style={{ color: NUR.gold }}>{Math.min(returnDay, LAST_DAY)}.</span> {tt('gündesin — geçmiş dersleri istediğin zaman açabilirsin')}.</>
                  : <>{tt('Her tam gün bir durak ilerletir. Şu an')} <span style={{ color: NUR.gold }}>#{currentStation}</span> — {tt('her satır bir haftalık temadır')}.</>}
              </p>
              {donus ? (
                <ArcMap day={returnDay} readDays={getReadDays()} navigate={navigate} tt={tt} />
              ) : (
              <div className="space-y-3">
                {Array.from({ length: weekCount }, (_, w) => {
                  const theme = WEEKLY_THEMES[w % WEEKLY_THEMES.length];
                  const reverse = w % 2 === 1;
                  return (
                    <div key={w} className="rounded-2xl p-3" style={{ background: NUR.surface, border: `1px solid ${NUR.borderSoft}` }}>
                      <p className="text-[9px] font-black uppercase tracking-wider mb-2" style={{ color: NUR.gold }}>
                        {theme.emoji} {w + 1}. {tt('Hafta Teması').split(' ')[0]} · {tt(theme.title)}
                      </p>
                      <div className={`flex items-center justify-between ${reverse ? 'flex-row-reverse' : ''}`}>
                        {Array.from({ length: 7 }, (_, d) => {
                          const station = w * 7 + d + 1;
                          const done = station <= stage.days;
                          const current = station === currentStation;
                          return (
                            <motion.span key={station}
                              animate={current ? { scale: [1, 1.12, 1] } : {}}
                              transition={current ? { duration: 1.6, repeat: Infinity } : {}}
                              className="w-9 h-9 rounded-full flex items-center justify-center text-[10px] font-black relative"
                              style={{
                                background: done ? NUR.gold : current ? alfa(NUR.gold, 0.15) : alfa(NUR.ink, 0.04),
                                color: done ? NUR.onGold : current ? NUR.gold : NUR.dim,
                                border: `2px solid ${done ? NUR.gold : current ? NUR.gold : NUR.borderSoft}`,
                                boxShadow: current ? `0 0 14px ${alfa(NUR.gold, 0.5)}` : 'none',
                              }}>
                              {done ? '✓' : station}
                              {current && (
                                <span className="absolute -top-4 left-1/2 -translate-x-1/2 text-[6.5px] font-black px-1.5 py-0.5 rounded-full whitespace-nowrap" style={{ background: NUR.gold, color: NUR.onGold }}>
                                  {tt('SEN')}
                                </span>
                              )}
                            </motion.span>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
              )}
            </div>

            {/* Aylık ısı takvimi */}
            <div className="px-5 mt-6">
              <p className="text-sm font-black mb-2.5" style={{ fontFamily: 'Playfair Display, serif', color: NUR.text }}>{tt('📆 Son 4 Hafta')}</p>
              <div className="rounded-2xl p-3.5" style={{ background: NUR.surface, border: `1px solid ${NUR.borderSoft}` }}>
                <div className="grid grid-cols-7 gap-1.5">
                  {heat.map(d => (
                    <div key={d.k} title={d.k} className="aspect-square rounded-lg flex items-center justify-center text-[8px] font-bold"
                      style={{
                        background: d.full ? NUR.gold : d.some ? alfa(NUR.green, 0.35) : alfa(NUR.ink, 0.04),
                        color: d.full ? NUR.onGold : d.some ? NUR.onGold : NUR.dim,
                        border: `1px solid ${d.full ? NUR.gold : d.some ? alfa(NUR.green, 0.4) : NUR.borderSoft}`,
                      }}>
                      {d.n}
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-3 mt-2.5 justify-end">
                  <span className="flex items-center gap-1 text-[8px] font-bold" style={{ color: NUR.dim }}>
                    <span className="w-2.5 h-2.5 rounded" style={{ background: NUR.gold }} /> {tt('Tam gün')}
                  </span>
                  <span className="flex items-center gap-1 text-[8px] font-bold" style={{ color: NUR.dim }}>
                    <span className="w-2.5 h-2.5 rounded" style={{ background: alfa(NUR.green, 0.5) }} /> {tt('Kısmi')}
                  </span>
                </div>
              </div>
            </div>

            {/* Mertebe yolu */}
            <div className="px-5 mt-6">
              <p className="text-sm font-black mb-3" style={{ fontFamily: 'Playfair Display, serif', color: NUR.text }}>{tt('🏔️ Mertebeler')}</p>
              <div className="relative">
                <div className="absolute left-0 right-0 h-0.5 top-[50px]" style={{ background: `linear-gradient(90deg, ${NUR.gold}, ${alfa(NUR.gold, 0.1)})` }} />
                <div className="flex gap-2 overflow-x-auto scrollbar-hide pt-3 pb-1 relative">
                  {stageList.map(s => {
                    const reached = stage.days >= s.need;
                    const isCurrent = stage.current.id === s.id;
                    return (
                      <div key={s.id} className="shrink-0 w-[100px] rounded-2xl p-3 text-center relative"
                        style={{
                          background: isCurrent ? alfa(NUR.gold, 0.12) : NUR.surface,
                          border: `1.5px solid ${isCurrent ? NUR.gold : reached ? alfa(NUR.green, 0.4) : NUR.borderSoft}`,
                          opacity: reached || isCurrent ? 1 : 0.55,
                        }}>
                        <p className="text-2xl" style={isCurrent ? { filter: `drop-shadow(0 0 10px ${alfa(NUR.gold, 0.7)})` } : undefined}>{s.emoji}</p>
                        <p className="text-[11px] font-black mt-1" style={{ color: NUR.text }}>{tt(s.name)}</p>
                        <p className="text-[8px]" style={{ color: NUR.dim }}>{tt(s.desc)}</p>
                        {reached && !isCurrent && <span className="absolute top-1.5 right-1.5 text-[9px]" style={{ color: NUR.green }}>✓</span>}
                        {isCurrent && <span className="absolute -top-2 left-1/2 -translate-x-1/2 text-[7px] font-black px-1.5 py-0.5 rounded-full" style={{ background: NUR.gold, color: NUR.onGold }}>{tt('BURADASIN')}</span>}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Rozet rafı */}
            <div className="px-5 mt-6">
              <p className="text-sm font-black mb-3 flex items-center gap-1.5" style={{ fontFamily: 'Playfair Display, serif', color: NUR.text }}>
                <Medal size={15} style={{ color: NUR.gold }} /> {tt('Rozetlerin')} · {earnedCount}/{badges.length}
              </p>
              <div className="grid grid-cols-5 gap-2">
                {badges.map(b => (
                  <div key={b.id} title={`${b.name} — ${b.desc}`} className="rounded-2xl py-2.5 px-1 text-center"
                    style={{
                      background: b.earned ? alfa(NUR.gold, 0.1) : alfa(NUR.ink, 0.03),
                      border: `1px solid ${b.earned ? NUR.border : NUR.borderSoft}`,
                      filter: b.earned ? 'none' : 'grayscale(1) opacity(0.45)',
                    }}>
                    <p className="text-xl" style={b.earned ? { filter: `drop-shadow(0 0 8px ${alfa(NUR.gold, 0.5)})` } : undefined}>{b.emoji}</p>
                    <p className="text-[7.5px] font-black mt-1 leading-tight" style={{ color: b.earned ? NUR.gold : NUR.dim }}>{tt(b.name)}</p>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* ════════ SEKME: GÜNLÜK ════════ */}
        {tab === 'gunluk' && (
          <div className="px-5 mt-4">
            <p className="text-sm font-black mb-1" style={{ fontFamily: 'Playfair Display, serif', color: NUR.text }}>{tt('📜 Yolculuk Günlüğün')}</p>
            <p className="text-[10px] mb-4" style={{ color: NUR.dim }}>
              {tt('Mertebe atlamaların, rozetlerin ve tam günlerin buraya kendiliğinden yazılır.')}
            </p>
            {events.length === 0 ? (
              <div className="rounded-2xl p-6 text-center" style={{ background: NUR.surface, border: `1px solid ${NUR.borderSoft}` }}>
                <p className="text-3xl mb-2">🌰</p>
                <p className="text-xs font-bold" style={{ color: NUR.text }}>{tt('Günlük henüz boş')}</p>
                <p className="text-[10px] mt-1" style={{ color: NUR.dim }}>{tt('İlk görevini tamamla — ilk satır bugün yazılsın.')}</p>
              </div>
            ) : (
              <div className="relative ps-5">
                <div className="absolute left-[9px] top-2 bottom-2 w-0.5" style={{ background: `linear-gradient(180deg, ${alfa(NUR.gold, 0.6)}, ${alfa(NUR.gold, 0.05)})` }} />
                <div className="space-y-3">
                  {events.slice(0, 40).map((e, i) => (
                    <motion.div key={`${e.ts}-${i}`} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(i, 10) * 0.04 }}
                      className="relative rounded-2xl p-3 flex items-center gap-3"
                      style={{ background: NUR.surface, border: `1px solid ${e.type === 'stage' ? NUR.border : NUR.borderSoft}` }}>
                      <span className="absolute -left-5 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full" style={{ background: e.type === 'stage' ? NUR.gold : e.type === 'badge' ? NUR.green : alfa(NUR.gold, 0.5) }} />
                      <span className="text-xl shrink-0">{e.emoji}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-black leading-snug" style={{ color: NUR.text }}>{e.title}</p>
                        <p className="text-[9px] mt-0.5" style={{ color: NUR.dim }}>
                          {new Date(e.ts).toLocaleDateString(yerel(), { day: 'numeric', month: 'long', year: 'numeric' })}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
            <button onClick={shareJourney}
              className="w-full mt-5 py-3.5 rounded-2xl text-sm font-black flex items-center justify-center gap-2 active:scale-97"
              style={{ background: NUR.gold, color: NUR.onGold }}>
              <Share2 size={15} /> {tt('Yolculuğumu Paylaş')}
            </button>
          </div>
        )}
      </div>

      {/* ── ROZET BİLDİRİMİ ── */}
      <AnimatePresence>
        {badgeToast && (
          <motion.div initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 60 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[85] w-[calc(100%-48px)] max-w-sm">
            <div className="rounded-2xl p-3.5 flex items-center gap-3 shadow-2xl"
              style={{ background: `linear-gradient(120deg, ${alfa(NUR.gold, 0.2)}, ${NUR.deep})`, border: `1.5px solid ${NUR.gold}` }}>
              <motion.span className="text-3xl" animate={{ rotate: [0, -10, 10, 0] }} transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 0.6 }}
                style={{ filter: `drop-shadow(0 0 10px ${alfa(NUR.gold, 0.7)})` }}>{badgeToast.emoji}</motion.span>
              <div>
                <p className="text-[9px] font-black uppercase tracking-wider" style={{ color: NUR.gold }}>{tt('Yeni Rozet')}</p>
                <p className="text-sm font-black" style={{ color: NUR.text }}>{tt(badgeToast.name)}</p>
                <p className="text-[9px]" style={{ color: NUR.dim }}>{tt(badgeToast.desc)}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── MERTEBE KUTLAMASI ── */}
      <AnimatePresence>
        {stagePop && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] flex items-center justify-center px-8"
            style={{ background: alfa(NUR.shade, 0.92), backdropFilter: 'blur(8px)' }}>
            <Confetti count={40} />
            <motion.div initial={{ scale: 0.7, y: 30 }} animate={{ scale: 1, y: 0 }} transition={{ type: 'spring', bounce: 0.45 }}
              className="rounded-3xl p-7 text-center max-w-sm w-full relative overflow-hidden"
              style={{ background: `linear-gradient(160deg, ${alfa(NUR.gold, 0.16)}, ${alfa(NUR.deep, 0.9)})`, border: `2px solid ${NUR.gold}` }}>
              <Stars n={14} />
              <motion.p className="text-6xl relative" animate={{ rotate: [0, -6, 6, 0] }} transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 1 }}
                style={{ filter: `drop-shadow(0 0 20px ${alfa(NUR.gold, 0.8)})` }}>{stagePop.emoji}</motion.p>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] mt-4 relative" style={{ color: NUR.gold }}>{donus ? tt('Bir Durak Daha') : tt('Mertebe Atladın')}</p>
              <p className="text-3xl font-black mt-1 relative" style={{ fontFamily: 'Playfair Display, serif', color: NUR.text }}>{tt(stagePop.name)}</p>
              <p className="text-[11px] mt-3 leading-relaxed relative" style={{ color: NUR.dim }}>
                {tt('Gayretin bereketlendi. "Az da olsa devamlı olan amel, Allah\'a en sevimli olandır." (Buhârî, Rikāk 18)')}
              </p>
              <button onClick={() => setStagePop(null)}
                className="mt-5 w-full py-3 rounded-2xl text-sm font-black active:scale-97 relative"
                style={{ background: NUR.gold, color: NUR.onGold }}>
                {tt('Yola Devam 🤲')}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
