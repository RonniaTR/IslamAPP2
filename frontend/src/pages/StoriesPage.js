import { useTx } from '../i18n';
import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Volume2, Pause, Loader, Sparkles, Check, ChevronRight, ChevronDown, Lightbulb, Moon, Sun, Gem, HeartHandshake, Type, Play, Clock, Palette, Share2 } from 'lucide-react';
import { createPortal } from 'react-dom';
import { useAuth } from '../contexts/AuthContext';
// Kıssa anlatımı: ses kaydı varsa kayıt (data/sesKatalogu.js 'kissa:<id>'), yoksa cihaz sesi (Ayarlar → Sesli anlatım).
import { useCihazAnlatimi } from '../services/anlatim';
import { sesKaydi } from '../services/paketler';
import { awardXPOnce } from '../services/gamification';
import { useReadingSettings } from '../services/readingSettings';
import ReadingSettingsSheet from '../components/ReadingSettingsSheet';
import { STORIES, STORY_CATEGORIES, STORY_GEMS, STORY_APPLY } from '../data/stories';
import Confetti from './games/Confetti';
import KissaListe, { KissaKapak, KATEGORI_RENK } from './kissa/KissaListe';
import KissaSahne from '../components/kissa/KissaSahne';
import KissaOynatici from '../components/kissa/KissaOynatici';
import { gorselVar, kapakUrl } from '../data/kissaGorsel';
import TemaSecici from '../components/kissa/TemaSecici';
import { useKissaTema, useDinleme, KISSA_ANLATICI } from '../components/kissa/kissaTema';
import { hikmetKartiPaylas } from '../components/kissa/hikmetKarti';

// 🚪 Resmin içine giriş: tıklanan kartın resmi ekranı kaplayana dek büyür, sonra kıssa sahnesi görünür.
function GecisPerdesi({ id, rect, bitti }) {
  useEffect(() => { const t = setTimeout(bitti, 1000); return () => clearTimeout(t); }, [bitti]);
  if (!rect || typeof document === 'undefined') return null;
  const W = window.innerWidth, H = window.innerHeight;
  const v = { '--t': `${Math.max(0, rect.top)}px`, '--l': `${Math.max(0, rect.left)}px`, '--r': `${Math.max(0, W - rect.right)}px`, '--b': `${Math.max(0, H - rect.bottom)}px` };
  return createPortal(<div className="kg" style={v} aria-hidden><img src={kapakUrl(id)} alt="" /></div>, document.body);
}

// Paragraflar ekrana girdikçe derinden (3B) gelir.
function useDerinOkuma(kokId, anahtar) {
  useEffect(() => {
    const kok = document.getElementById(kokId); if (!kok) return undefined;
    const ps = [...kok.querySelectorAll('.kb-p:not(.gor)')];
    if (typeof IntersectionObserver === 'undefined') { ps.forEach((p) => p.classList.add('gor')); return undefined; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('gor'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    ps.forEach((p) => io.observe(p));
    return () => io.disconnect();
  }, [kokId, anahtar]);
}

// 🕯️ İBRETLİK HİKAYELER — kıssa → düşündürücü soru → hikmet.
// 🌌 Katmanlı kıssalar: paragraflar checkpoint duraklarıyla adım adım açılır;
//    okur soruya cevap vermeden devamı görünmez, cevaptan sonra "iç görü" açılır.
// 💎 Her tamamlanan kıssa bir Hikmet Cevheri kazandırır (gc_gems).
// 🤲 "Hayata Taşı": kıssanın bugün yapılabilir küçük amel önerisi (+8 XP).
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* quota */ } };

// ─── Checkpoint durağı: soru → iç görü → devam ───
function Checkpoint({ cp, idx, answered, picked, onPick, onContinue, rrt }) {
  const tt = useTx();
  const accentIndigo = rrt.dark ? '#A5B4FC' : '#4338CA';
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl p-4 my-5 relative overflow-hidden"
      style={{ background: rrt.surface, border: `1.5px solid ${accentIndigo}45`, boxShadow: '0 8px 24px -12px rgba(0,0,0,0.12)' }}>
      <p className="text-[10px] font-black uppercase tracking-[0.2em] mb-2 flex items-center gap-1.5" style={{ color: accentIndigo }}>
        <Sparkles size={12} /> {tt("Durak")} {idx + 1} {tt("· Birlikte düşünelim")}
      </p>
      <p className="text-[15.5px] font-bold mb-3" style={{ fontFamily: 'var(--font-okuma)', color: rrt.text }}>{cp.q}</p>
      {!answered ? (
        <div className="space-y-2">
          {cp.choices.map((c, i) => (
            <button key={i} onClick={() => onPick(i)}
              className="w-full text-start p-3 rounded-xl text-sm font-semibold transition-all active:scale-98"
              style={{ background: rrt.bg, border: `1px solid ${rrt.border}`, color: rrt.text }}>
              {c}
            </button>
          ))}
        </div>
      ) : (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="space-y-2 mb-3">
            {cp.choices.map((c, i) => {
              const isCorrect = i === cp.correct; const chosen = picked === i;
              return (
                <div key={i} className="w-full text-start p-3 rounded-xl text-sm font-semibold flex items-center justify-between gap-2"
                  style={{
                    background: isCorrect ? '#10B9811E' : chosen ? '#EF44441A' : rrt.bg,
                    border: `1.5px solid ${isCorrect ? '#10B981' : chosen ? '#EF4444' : rrt.border}`,
                    color: rrt.text, opacity: isCorrect || chosen ? 1 : 0.65,
                  }}>
                  <span>{c}</span>
                  {isCorrect && <Check size={15} style={{ color: '#10B981', flexShrink: 0 }} />}
                </div>
              );
            })}
          </div>
          <div className="rounded-xl p-3.5 mb-3" style={{ background: `${accentIndigo}12`, border: `1px solid ${accentIndigo}35` }}>
            <p className="text-[10px] font-black uppercase tracking-wider mb-1.5 flex items-center gap-1" style={{ color: accentIndigo }}>
              <Lightbulb size={11} /> {tt("İç görü")}
            </p>
            <p className="text-[14px] leading-[1.75]" style={{ fontFamily: 'var(--font-okuma)', color: rrt.text }}>{cp.insight}</p>
          </div>
          <button onClick={onContinue}
            className="w-full py-3 rounded-xl text-sm font-black flex items-center justify-center gap-1.5 active:scale-98"
            style={{ background: 'linear-gradient(135deg, #4F46E5, #6366F1)', color: '#fff' }}>
            {tt("Kıssanın Devamı")} <ChevronDown size={15} />
          </button>
        </motion.div>
      )}
    </motion.div>
  );
}

export default function StoriesPage() {
  const tt = useTx();
  const { user } = useAuth();
  const navigate = useNavigate();
  const tts = useCihazAnlatimi();
  const [openId, setOpenId] = useState(null);
  const [readIds, setReadIds] = useState(() => load('story_read', []));
  const [gems, setGems] = useState(() => load('gc_gems', {}));
  const [appliedIds, setAppliedIds] = useState(() => load('story_applied', []));
  // Okuma akışı: reading -> lesson (final soru metin altında)
  const [phase, setPhase] = useState('reading');
  const [picked, setPicked] = useState(null);
  const [celebrate, setCelebrate] = useState(false);
  const [gemPop, setGemPop] = useState(false);
  // Katmanlı kıssa durumu
  const [cpOpen, setCpOpen] = useState(0);            // tamamlanan durak sayısı
  const [cpPicked, setCpPicked] = useState({});        // durak -> seçilen şık
  // Okuma ayarları (tema + boyut) — Mushaf/Makale ile ortak
  const { settings: rs, theme: rrt, set: setRS } = useReadingSettings();
  const [showRS, setShowRS] = useState(false);
  // 🎬 Sinema (sesli kıssa) açık mı
  const [sinema, setSinema] = useState(false);
  const [gecis, setGecis] = useState(null);
  const [temaAcik, setTemaAcik] = useState(false);
  const [tema, temaSec] = useKissaTema();
  const dinleme = useDinleme();
  const [paylas, setPaylas] = useState('');
  const scrollRef = useRef(null);

  const story = STORIES.find(s => s.id === openId);
  const checkpoints = useMemo(() => (story?.checkpoints || []), [story]);
  const allCpDone = cpOpen >= checkpoints.length;
  // Görünen paragraf sınırı: sıradaki durağın 'after' indexine kadar
  const revealLimit = allCpDone ? (story?.paragraphs.length ?? 0) - 1 : checkpoints[cpOpen].after;
  useDerinOkuma('kissa-metin', `${openId}-${revealLimit}-${phase}`);

  const openStory = useCallback((id, ops = {}) => {
    tts.stop(); setOpenId(id); setPhase('reading'); setPicked(null);
    const kk = sesKaydi(`kissa:${id}`);
    const sinemaAc = !!ops.dinle && (kk.durum === 'acik' || kk.durum === 'erken-acik');
    setSinema(sinemaAc);
    setGecis(ops.rect && gorselVar(id) && !sinemaAc ? { id, rect: ops.rect } : null);
    setCpOpen(0); setCpPicked({}); setGemPop(false);
    const main = document.querySelector('main'); if (main) main.scrollTo({ top: 0 });
  }, [tts]);

  const closeStory = useCallback(() => { tts.stop(); setSinema(false); setOpenId(null); }, [tts]);

  const finishStory = useCallback(() => {
    setPhase('lesson');
    setCelebrate(true);
    setTimeout(() => setCelebrate(false), 1800);
    if (!story) return;
    if (!readIds.includes(story.id)) {
      const next = [...readIds, story.id];
      setReadIds(next); save('story_read', next);
      awardXPOnce(user, `story_${story.id}`, 'hadith_read', { points: story.deep ? 20 : 12, details: story.title });
    }
    if (STORY_GEMS[story.id] && !gems[story.id]) {
      const g = { ...gems, [story.id]: Date.now() };
      setGems(g); save('gc_gems', g);
      setTimeout(() => setGemPop(true), 500);
    }
  }, [story, readIds, gems, user]);

  const pickAnswer = useCallback((i) => {
    if (picked !== null) return;
    setPicked(i);
    setTimeout(finishStory, 650);
  }, [picked, finishStory]);

  const pickCheckpoint = useCallback((cpIdx, i) => {
    setCpPicked(prev => (prev[cpIdx] !== undefined ? prev : { ...prev, [cpIdx]: i }));
  }, []);

  const applyTask = useCallback(() => {
    if (!story || appliedIds.includes(story.id)) return;
    const next = [...appliedIds, story.id];
    setAppliedIds(next); save('story_applied', next);
    awardXPOnce(user, `apply_${story.id}`, 'worship_task', { points: 8, details: `Hayata taşı: ${story.title}` });
  }, [story, appliedIds, user]);

  const listenAtNight = useCallback(() => {
    if (!story) return;
    tts.stop();
    save('night_preset', { type: 'story', id: story.id });
    navigate('/night');
  }, [story, tts, navigate]);

  // Melike Dursun'un kaydı varsa sinema açılır; yoksa cihaz sesi okur.
  const kayit = story ? sesKaydi(`kissa:${story.id}`) : null;
  const sesli = !!kayit && (kayit.durum === 'acik' || kayit.durum === 'erken-acik');
  const speak = useCallback(() => {
    if (!story) return;
    const text = [story.title, ...story.paragraphs.slice(0, revealLimit + 1)].join('. ');
    const k = sesKaydi(`kissa:${story.id}`);
    // Kayıt herkese açılmadıysa ve 'Siyer & Kıssa · Erken Dinleyici' paketi kapalıysa cihaz sesi okunur.
    tts.speak(text, k.durum === 'acik' || k.durum === 'erken-acik' ? k.kayit.url : null);
  }, [story, tts, revealLimit]);

  useEffect(() => { if (openId) { const m = document.querySelector('main'); if (m) m.scrollTo({ top: 0 }); } }, [openId]);

  const gemCount = Object.keys(gems).length;

  // ═══ OKUMA GÖRÜNÜMÜ ═══
  if (story) {
    const gem = STORY_GEMS[story.id];
    const applyText = STORY_APPLY[story.id];
    const applied = appliedIds.includes(story.id);
    const isDeep = !!story.deep;
    const activeCp = !allCpDone ? checkpoints[cpOpen] : null;
    const kartPaylas = async () => {
      setPaylas('yukleniyor');
      try { setPaylas(await hikmetKartiPaylas(story, { anlatici: sesli ? KISSA_ANLATICI : '', vurgu: tema.vurgu })); } catch { setPaylas('hata'); }
      setTimeout(() => setPaylas(''), 2600);
    };

    return (
      <div ref={scrollRef} className="min-h-screen pb-28" style={{ background: rrt.bg }}>
        {celebrate && <Confetti count={26} />}
        {gecis && <GecisPerdesi id={gecis.id} rect={gecis.rect} bitti={() => setGecis(null)} />}
        <TemaSecici acik={temaAcik} kapat={() => setTemaAcik(false)} tema={tema} sec={temaSec} />
        {sinema && sesli && (
          <KissaOynatici story={story} kayit={kayit.kayit} kategori={STORY_CATEGORIES.find(c => c.id === story.cat)?.title.replace(' · Katmanlı', '')}
            onKapat={() => setSinema(false)}
            onDusun={() => { setSinema(false); setTimeout(() => document.getElementById('kissa-metin')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80); }} />
        )}
        {/* 🎨 Kahraman sahne: iki katmanlı resim, kaydırınca derinlik (paralaks) */}
        <div className="relative" style={{ height: gorselVar(story.id) ? 'min(76vh, 660px)' : 220, overflow: 'hidden' }}>
          {gorselVar(story.id)
            ? <KissaSahne id={story.id} mod="hero" canli kaydir egim tema={tema} style={{ position: 'absolute', inset: 0 }} alt={story.title} />
            : <KissaKapak s={story} h={220} />}
          <div aria-hidden className="absolute inset-0 pointer-events-none" style={{ background: `linear-gradient(180deg, rgba(0,0,0,0.38) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 50%, ${rrt.bg}cc 86%, ${rrt.bg} 100%)` }} />
          <button onClick={closeStory} className="absolute left-4 w-10 h-10 rounded-xl flex items-center justify-center active:scale-90" style={{ top: 'max(16px, env(safe-area-inset-top))', background: 'rgba(0,0,0,0.38)' }} aria-label={tt("Geri")}>
            <ArrowLeft size={18} style={{ color: '#f7e6ae' }} />
          </button>
          <button onClick={listenAtNight} className="absolute right-4 h-10 px-3 rounded-xl flex items-center gap-1.5 active:scale-90" style={{ top: 'max(16px, env(safe-area-inset-top))', background: 'rgba(0,0,0,0.38)' }} aria-label={tt("Gece modunda dinle")}>
            <Moon size={14} style={{ color: '#f7e6ae' }} />
            <span className="text-[11px] font-black" style={{ color: '#f7e6ae' }}>{tt("Gece")}</span>
          </button>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="absolute left-0 right-0 bottom-0 px-6 pb-4 text-center max-w-[42rem] mx-auto">
            <span className="inline-block text-[10px] font-black uppercase tracking-[0.25em] px-3 py-1 rounded-full" style={{ background: (KATEGORI_RENK[story.cat] || KATEGORI_RENK.hikmet).grad, color: '#fff' }}>
              {STORY_CATEGORIES.find(c => c.id === story.cat)?.title.replace(' · Katmanlı', '')}
            </span>
            <h1 className="text-[2.1rem] leading-[1.05] font-black mt-3" style={{ fontFamily: '"Fraunces", "Playfair Display", Georgia, serif', color: rrt.text, textShadow: rrt.dark ? '0 2px 20px rgba(0,0,0,0.5)' : '0 1px 14px rgba(255,255,255,0.6)' }}>{story.title}</h1>
          </motion.div>
        </div>

        {/* Dinle + okuma ayarları */}
        <div className="px-6 pt-2 pb-2 text-center max-w-[42rem] mx-auto">
          {sesli ? (
            <button onClick={() => { tts.stop(); setSinema(true); }} data-testid="kissa-dinle"
              className="w-full max-w-[22rem] mx-auto flex items-center gap-3 p-2.5 pr-4 rounded-2xl text-start active:scale-[0.98] transition-transform"
              style={{ background: 'linear-gradient(135deg, #1b1530, #2e2350)', border: '1px solid rgba(246,212,138,0.4)', boxShadow: '0 14px 30px -16px rgba(30,20,60,0.7)' }}>
              <span className="w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: 'linear-gradient(145deg, #fff3d0, #f2c66e)', color: '#2a1a08' }}><Play size={19} fill="currentColor" style={{ marginLeft: 2 }} /></span>
              <span className="flex-1 min-w-0">
                <span className="block text-[14px] font-black" style={{ color: '#fff8ea' }}>{tt("Kıssayı dinle")}</span>
                <span className="block text-[11.5px]" style={{ color: 'rgba(255,240,210,0.8)' }}>{dinleme.konum[story.id] ? `${tt("Kaldığın yerden devam")} · ${Math.floor(dinleme.konum[story.id] / 60)}:${String(dinleme.konum[story.id] % 60).padStart(2, '0')}` : dinleme.dinlenen.includes(story.id) ? `✓ ${tt("Dinlendi")} · ${tt("Anlatım: Melike Dursun")}` : tt("Anlatım: Melike Dursun")}</span>
              </span>
              <span className="text-[11px] font-black flex items-center gap-1" style={{ color: '#f6d48a' }}><Clock size={11} /> {Math.floor((kayit.kayit.sure || 0) / 60)}:{String(Math.round((kayit.kayit.sure || 0) % 60)).padStart(2, '0')}</span>
            </button>
          ) : null}
          <div className="flex flex-wrap items-center justify-center gap-2.5 mt-3">
            {!sesli && (
              <button onClick={() => (tts.playing ? tts.stop() : speak())}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-black active:scale-95"
                style={{ background: rrt.surface, border: `1px solid ${rrt.accent}55`, color: rrt.accent }}>
                {tts.loading ? <Loader size={11} className="animate-spin" /> : tts.playing ? <Pause size={11} /> : <Volume2 size={11} />}
                {tts.playing ? 'Durdur' : 'Dinle'}
              </button>
            )}
            <button onClick={() => setRS({ themeId: rrt.dark ? 'sepya' : 'gece', otomatik: false })}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-black active:scale-95"
              style={{ background: rrt.surface, border: `1px solid ${rrt.accent}55`, color: rrt.accent }} aria-label={tt("Okuma kâğıdını değiştir")}>
              {rrt.dark ? <Sun size={11} /> : <Moon size={11} />}
              {rrt.dark ? 'Açık Kâğıt' : 'Gece Kâğıdı'}
            </button>
            <button onClick={() => setShowRS(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-black active:scale-95"
              style={{ background: rrt.surface, border: `1px solid ${rrt.accent}55`, color: rrt.accent }} aria-label={tt("Okuma ayarları")}>
              <Type size={11} /> {tt("Görünüm")}
            </button>
            <button onClick={() => setTemaAcik(true)} data-testid="detay-tema"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-black active:scale-95"
              style={{ background: rrt.surface, border: `1px solid ${rrt.accent}55`, color: rrt.accent }} aria-label={tt("Tema paketi")}>
              <Palette size={11} /> {tema.emoji} {tt(tema.ad)}
            </button>
          </div>
          {isDeep && !allCpDone && (
            <p className="text-[11px] mt-3 font-bold" style={{ color: rrt.dark ? '#A5B4FC' : '#4338CA' }}>
              {tt("🌌 Katmanlı kıssa ·")} {cpOpen}/{checkpoints.length} {tt("durak geçildi — kıssa adım adım açılır")}
            </p>
          )}
        </div>

        {/* Metin — katmanlı kıssalarda sınıra kadar */}
        <div id="kissa-metin" className="px-6 pt-4 max-w-[42rem] mx-auto space-y-4 article-body" style={{ fontSize: rs.fontSize, color: rrt.text, '--gold': rrt.accent }}>
          {story.paragraphs.slice(0, revealLimit + 1).map((p, i) => (
            <p key={i} className="kb-p" style={{ color: rrt.text, lineHeight: 1.85, transitionDelay: `${(i % 3) * 60}ms` }}>{p}</p>
          ))}
        </div>

        {/* Aktif checkpoint durağı */}
        {activeCp && (
          <div className="px-6 max-w-[42rem] mx-auto">
            <Checkpoint key={cpOpen} cp={activeCp} idx={cpOpen}
              answered={cpPicked[cpOpen] !== undefined} picked={cpPicked[cpOpen]}
              onPick={(i) => pickCheckpoint(cpOpen, i)}
              onContinue={() => setCpOpen(n => n + 1)}
              rrt={rrt} />
          </div>
        )}

        {/* Final soru + hikmet — duraklar bitince */}
        {allCpDone && (
        <div className="px-6 max-w-[42rem] mx-auto mt-4">
          <AnimatePresence mode="wait">
            {phase !== 'lesson' ? (
              <motion.div key="q" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="rounded-2xl p-5 mt-2" style={{ background: rrt.surface, border: `1.5px solid ${rrt.accent}55`, boxShadow: '0 8px 24px -12px rgba(0,0,0,0.12)' }}>
                <p className="text-[10px] font-black uppercase tracking-wider mb-2 flex items-center gap-1.5" style={{ color: rrt.accent }}>
                  <Sparkles size={12} /> {tt("Sen ne düşünürsün?")}
                </p>
                <p className="text-base font-bold mb-4" style={{ fontFamily: 'var(--font-okuma)', color: rrt.text }}>{story.question}</p>
                <div className="space-y-2.5">
                  {story.choices.map((c, i) => {
                    const chosen = picked === i;
                    const isCorrect = picked !== null && i === story.correct;
                    return (
                      <button key={i} onClick={() => pickAnswer(i)} disabled={picked !== null}
                        className="w-full text-start p-3.5 rounded-xl text-sm font-semibold transition-all active:scale-98 flex items-center justify-between gap-2"
                        style={{
                          background: isCorrect ? '#10B9811E' : chosen ? '#EF44441A' : rrt.bg,
                          border: `1.5px solid ${isCorrect ? '#10B981' : chosen ? '#EF4444' : rrt.border}`,
                          color: rrt.text,
                        }}>
                        <span>{c}</span>
                        {isCorrect && <Check size={16} style={{ color: '#10B981', flexShrink: 0 }} />}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] mt-3 text-center font-semibold" style={{ color: rrt.secondary }}>{tt("Bir seçenek seç, hikmet açılsın")}</p>
              </motion.div>
            ) : (
              <motion.div key="l" initial={{ opacity: 0, y: 20, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', bounce: 0.35 }}
                className="rounded-2xl p-5 mt-2 relative overflow-hidden"
                style={{ background: rrt.surface, border: `1.5px solid ${rrt.accent}60`, boxShadow: '0 10px 28px -12px rgba(0,0,0,0.15)' }}>
                <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full opacity-20" style={{ background: `radial-gradient(circle, ${rrt.accent}, transparent 65%)` }} />
                <p className="text-[10px] font-black uppercase tracking-[0.2em] mb-2.5 flex items-center gap-1.5 relative" style={{ color: rrt.accent }}>
                  <Lightbulb size={13} /> {tt("Hikmet")}
                </p>
                <p className="text-[15.5px] leading-[1.8] relative" style={{ fontFamily: 'var(--font-okuma)', color: rrt.text }}>{story.lesson}</p>
                {story.verse && (
                  <div className="mt-4 pt-3 relative" style={{ borderTop: `1px solid ${rrt.border}` }}>
                    <p className="text-sm italic leading-relaxed" style={{ color: rrt.text }}>{story.verse.text}</p>
                    <p className="text-[11px] mt-1.5 font-bold" style={{ color: rrt.accent }}>— {story.verse.source}</p>
                  </div>
                )}
                <div className="flex items-center gap-1.5 mt-4 relative">
                  <Check size={14} style={{ color: '#10B981' }} />
                  <span className="text-xs font-bold" style={{ color: '#10B981' }}>{tt("Okundu · +")}{story.deep ? 20 : 12} {tt("XP")}</span>
                  {gorselVar(story.id) && (
                    <button onClick={kartPaylas} disabled={paylas === 'yukleniyor'} data-testid="detay-hikmet-karti"
                      className="ms-auto flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-black active:scale-95"
                      style={{ background: `${rrt.accent}1f`, border: `1px solid ${rrt.accent}66`, color: rrt.accent }}>
                      {paylas === 'yukleniyor' ? <Loader size={11} className="animate-spin" /> : <Share2 size={11} />}
                      {paylas === 'indirildi' ? tt("İndirildi") : paylas === 'paylasildi' ? tt("Paylaşıldı") : tt("Hikmet kartı")}
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* 💎 Kazanılan cevher */}
          {phase === 'lesson' && gem && (
            <AnimatePresence>
              {gemPop && (
                <motion.div initial={{ opacity: 0, scale: 0.6, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ type: 'spring', bounce: 0.55 }}
                  className="rounded-2xl p-4 mt-4 flex items-center gap-3 relative overflow-hidden"
                  style={{ background: rrt.surface, border: `1.5px solid ${gem.hue}65` }}>
                  <motion.span className="text-4xl" animate={{ rotate: [0, -8, 8, 0] }} transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 1.5 }}
                    style={{ filter: `drop-shadow(0 0 14px ${gem.hue}80)` }}>{gem.emoji}</motion.span>
                  <div className="flex-1">
                    <p className="text-[10px] font-black uppercase tracking-wider flex items-center gap-1" style={{ color: gem.hue }}>
                      <Gem size={11} /> {tt("Hikmet Cevheri kazandın")}
                    </p>
                    <p className="text-sm font-black" style={{ color: rrt.text }}>{gem.name}</p>
                    <p className="text-[10px]" style={{ color: rrt.secondary }}>{tt("Koleksiyon:")} {gemCount}/{Object.keys(STORY_GEMS).length} {tt("cevher")}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          )}

          {/* 🤲 Hayata Taşı */}
          {phase === 'lesson' && applyText && (
            <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
              className="rounded-2xl p-4 mt-4" style={{ background: rrt.dark ? '#10B98114' : '#ECFDF5', border: '1.5px solid #10B98155' }}>
              <p className="text-[10px] font-black uppercase tracking-wider mb-2 flex items-center gap-1.5" style={{ color: rrt.dark ? '#34D399' : '#047857' }}>
                <HeartHandshake size={12} /> {tt("Hayata Taşı · Bugünün küçük ameli")}
              </p>
              <p className="text-[14px] leading-[1.75] mb-3" style={{ fontFamily: 'var(--font-okuma)', color: rrt.text }}>{applyText}</p>
              <button onClick={applyTask} disabled={applied}
                className="w-full py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 active:scale-98"
                style={applied
                  ? { background: '#10B98120', border: '1px solid #10B98155', color: rrt.dark ? '#34D399' : '#047857' }
                  : { background: 'linear-gradient(135deg, #059669, #10B981)', color: '#fff' }}>
                {applied ? (<><Check size={13} /> {tt("Hayata taşındı")}</>) : 'Uyguladım · +8 XP'}
              </button>
            </motion.div>
          )}

          {/* 🌙 Gece modunda dinle */}
          {phase === 'lesson' && (
            <button onClick={listenAtNight}
              className="w-full flex items-center gap-3 p-3.5 rounded-2xl text-start active:scale-98 transition-transform mt-4"
              style={{ background: 'linear-gradient(135deg, #1E1B4B, #312E81)', border: '1px solid #6366F150' }}>
              <span className="text-2xl">🌙</span>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-black" style={{ color: '#E0E7FF' }}>{tt("Gece Modunda Dinle")}</p>
                <p className="text-[10px]" style={{ color: '#A5B4FC' }}>{tt("Ney eşliğinde sesli okuma + uyku zamanlayıcısı")}</p>
              </div>
              <ChevronRight size={15} style={{ color: '#A5B4FC' }} />
            </button>
          )}

          {/* Sıradaki hikaye */}
          {phase === 'lesson' && (() => {
            const next = STORIES.find(s => !readIds.includes(s.id) && s.id !== story.id) || STORIES.find(s => s.id !== story.id);
            if (!next) return null;
            return (
              <button onClick={() => openStory(next.id)} className="w-full flex items-center gap-3 p-3.5 rounded-2xl text-start active:scale-98 transition-transform mt-3"
                style={{ background: rrt.surface, border: `1px solid ${rrt.border}` }}>
                <span className="text-2xl">{next.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-[9px] font-bold uppercase" style={{ color: rrt.secondary }}>{tt("Sıradaki kıssa")}</p>
                  <p className="text-xs font-black truncate" style={{ color: rrt.text }}>{next.title}</p>
                </div>
                <ChevronRight size={15} style={{ color: rrt.accent }} />
              </button>
            );
          })()}
        </div>
        )}

        {/* Okuma ayarları sayfası */}
        <ReadingSettingsSheet open={showRS} onClose={() => setShowRS(false)} />
      </div>
    );
  }

  // ═══ HİKAYE LİSTESİ (16. tur: kemer kapaklar, kategori yolu) ═══
  return (
    <KissaListe STORIES={STORIES} STORY_CATEGORIES={STORY_CATEGORIES} STORY_GEMS={STORY_GEMS} readIds={readIds} gems={gems}
      openStory={openStory} onNight={() => { save('night_preset', null); navigate('/night'); }} />
  );
}
