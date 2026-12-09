import { useTx } from '../../i18n';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Gem, Moon, Clock, Headphones, Play, Check, Sparkles, BookOpen, Palette } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import KissaSahne from '../../components/kissa/KissaSahne';
import { gorselVar } from '../../data/kissaGorsel';
import { sesKaydi } from '../../services/paketler';
import Tilt3D from '../../components/fx/Tilt3D';
import TemaSecici from '../../components/kissa/TemaSecici';
import { useKissaTema, useDinleme, useEgim } from '../../components/kissa/kissaTema';

// 🕯️ KISSALAR — renkli raf (liste) + sinema (dinleme).
// Üstte sesli kıssaların 3B kayan şeridi (Anlatım: Melike Dursun), ardından bugünün kıssası,
// renkli kategori çipleri ve koddan çizilmiş resimli kartlar. Kartlar ekran genişledikçe çoğalır.

const ALTIN = '#D8B76A';
export const KATEGORI_RENK = {
  derin: { ana: '#6366F1', acik: '#A5B4FC', grad: 'linear-gradient(135deg, #4F46E5, #8B5CF6)' },
  ahlak: { ana: '#10B981', acik: '#6EE7B7', grad: 'linear-gradient(135deg, #059669, #34D399)' },
  sabir: { ana: '#F59E0B', acik: '#FCD34D', grad: 'linear-gradient(135deg, #D97706, #FBBF24)' },
  hikmet: { ana: '#0EA5E9', acik: '#7DD3FC', grad: 'linear-gradient(135deg, #0284C7, #38BDF8)' },
};
const renkOf = (cat) => KATEGORI_RENK[cat] || KATEGORI_RENK.hikmet;
const sureYaz = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

/** Eski kemer kapak (resmi olmayan kıssalar için yedek). */
export function KissaKapak({ s, h = 140, yuvarlak = '0', tema }) {
  if (gorselVar(s.id)) return <KissaSahne id={s.id} mod="kart" tema={tema} style={{ height: h, borderRadius: yuvarlak }} alt={s.title} />;
  const [a, b] = s.grad || ['#0E3B2C', '#14523F'];
  return <div style={{ height: h, borderRadius: yuvarlak, background: `linear-gradient(160deg, ${a}, ${b})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: h * 0.32 }} aria-hidden>{s.emoji}</div>;
}

function Halka({ oran, renk }) {
  const R = 24; const C = 2 * Math.PI * R;
  return (
    <svg width="60" height="60" viewBox="0 0 60 60" aria-hidden>
      <circle cx="30" cy="30" r={R} fill="none" stroke="rgba(216,183,106,0.2)" strokeWidth="5" />
      <motion.circle cx="30" cy="30" r={R} fill="none" stroke={renk} strokeWidth="5" strokeLinecap="round" strokeDasharray={C}
        initial={{ strokeDashoffset: C }} animate={{ strokeDashoffset: C * (1 - oran) }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }} transform="rotate(-90 30 30)" />
    </svg>
  );
}

function Dalga() { return <span className="kl-dalga" aria-hidden style={{ display: 'inline-flex', alignItems: 'flex-end', gap: 2, height: 12 }}><span /><span /><span /><span /></span>; }

/** Tek sesli kart: eğince içi döner, ön katman öne çıkar, üstünde ışık gezer. */
function SesliKart({ s, sure, i, aktif, yakin, kategoriAdi, okundu, dinlendi, konum, ac, tema }) {
  const tt = useTx();
  const ref = useRef(null);
  useEgim(ref, { aktif: yakin });
  const r = renkOf(s.cat);
  return (
    <motion.button ref={ref} type="button" data-kart="1" className="kl-sesli" data-testid={`sesli-${s.id}`}
      onClick={(e) => ac(s.id, { dinle: true, rect: e.currentTarget.getBoundingClientRect() })}
      initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
      aria-label={`${s.title} — ${tt('dinle')}`}>
      <span className="kl-ic">
        {yakin
          ? <KissaSahne id={s.id} mod="derin" canli={aktif} tema={tema} className="ks-egim" style={{ position: 'absolute', inset: 0 }} alt={s.title} />
          : <KissaSahne id={s.id} mod="kart" tema={tema} style={{ position: 'absolute', inset: 0 }} alt={s.title} />}
        <span aria-hidden style={{ position: 'absolute', inset: 0, zIndex: 2, background: 'linear-gradient(180deg, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0) 24%, rgba(0,0,0,0) 48%, rgba(6,4,12,0.86) 100%)' }} />
        <span className="kl-parla" aria-hidden />
        <span style={{ position: 'absolute', zIndex: 4, top: 14, left: 14, padding: '5px 10px', borderRadius: 999, background: r.grad, color: '#fff', fontSize: 10.5, fontWeight: 800, letterSpacing: 0.6 }}>{kategoriAdi(s.cat)}</span>
        <span style={{ position: 'absolute', zIndex: 4, top: 14, right: 14, padding: '5px 10px', borderRadius: 999, background: 'rgba(8,6,14,0.55)', color: '#fff4dc', fontSize: 11, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 5 }}><Headphones size={12} /> {sureYaz(sure)}</span>
        {(okundu || dinlendi) && <span style={{ position: 'absolute', zIndex: 4, top: 48, right: 14, padding: '4px 9px', borderRadius: 999, background: tema.vurgu, color: '#1a1206', fontSize: 10.5, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 4 }}><Check size={12} strokeWidth={3} /> {dinlendi ? tt('Dinlendi') : tt('Okundu')}</span>}
        <span style={{ position: 'absolute', zIndex: 4, left: 18, right: 18, bottom: 20, display: 'flex', alignItems: 'flex-end', gap: 12, transform: 'translateZ(40px)' }}>
          <span style={{ flex: 1, minWidth: 0 }}>
            <span style={{ display: 'block', fontFamily: '"Fraunces", serif', fontSize: 26, fontWeight: 800, color: '#fff8ea', lineHeight: 1.05, textShadow: '0 2px 18px rgba(0,0,0,0.45)' }}>{s.title}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 7, marginTop: 6, fontSize: 12, color: 'rgba(255,244,222,0.86)' }}>{aktif && <span style={{ color: tema.vurgu }}><Dalga /></span>}{konum > 0 ? `${tt('Kaldığın yer')} · ${sureYaz(konum)}` : tt('Anlatım: Melike Dursun')}</span>
          </span>
          <span style={{ width: 54, height: 54, flexShrink: 0, borderRadius: '50%', background: `linear-gradient(145deg, #fff3d0, ${tema.id === 'gece' ? '#c7d2fe' : '#f2c66e'})`, color: '#2a1a08', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 26px -8px rgba(246,200,110,0.75)' }}><Play size={22} fill="currentColor" style={{ marginLeft: 3 }} /></span>
        </span>
        {konum > 0 && sure > 0 && <span className="kl-ilerleme" aria-hidden><b style={{ width: `${Math.min(100, (konum / sure) * 100)}%` }} /></span>}
      </span>
    </motion.button>
  );
}

/** Sesli kıssaların 3B şeridi: ortadaki kart düz durur, yandakiler hafifçe döner. */
function SesliSerit({ liste, kategoriAdi, okunan, ac, tema, dinleme }) {
  const serit = useRef(null);
  const [aktif, setAktif] = useState(0);
  useEffect(() => {
    const el = serit.current; if (!el) return undefined;
    let raf = 0;
    const ciz = () => {
      raf = 0; const m = el.scrollLeft + el.clientWidth / 2; let en = 0; let enY = Infinity;
      [...el.children].forEach((c, i) => {
        if (!c.dataset.kart) return;
        const d = (c.offsetLeft + c.offsetWidth / 2 - m) / c.offsetWidth;
        const k = Math.max(-1.2, Math.min(1.2, d));
        c.style.setProperty('--ry', `${(-k * 16).toFixed(2)}deg`);
        c.style.setProperty('--sc', (1 - Math.min(1, Math.abs(k)) * 0.1).toFixed(3));
        if (Math.abs(d) < enY) { enY = Math.abs(d); en = i; }
      });
      setAktif(en);
    };
    const dinle = () => { if (!raf) raf = requestAnimationFrame(ciz); };
    el.addEventListener('scroll', dinle, { passive: true }); window.addEventListener('resize', dinle);
    ciz();
    return () => { el.removeEventListener('scroll', dinle); window.removeEventListener('resize', dinle); if (raf) cancelAnimationFrame(raf); };
  }, [liste.length]);

  return (
    <>
      <div ref={serit} className="kl-serit" data-testid="sesli-serit">
        {liste.map(({ s, sure }, i) => (
          <SesliKart key={s.id} s={s} sure={sure} i={i} aktif={aktif === i} yakin={Math.abs(aktif - i) <= 1} kategoriAdi={kategoriAdi}
            okundu={okunan.includes(s.id)} dinlendi={dinleme.dinlenen.includes(s.id)} konum={dinleme.konum[s.id] || 0} ac={ac} tema={tema} />
        ))}
        <span style={{ flexShrink: 0, width: 6 }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginTop: -6 }} aria-hidden>
        {liste.map((x, i) => <span key={x.s.id} style={{ width: aktif === i ? 22 : 7, height: 7, borderRadius: 7, background: aktif === i ? tema.vurgu : `${tema.vurgu}55`, transition: 'width 0.3s' }} />)}
      </div>
    </>
  );
}

export default function KissaListe({ STORIES, STORY_CATEGORIES, STORY_GEMS, readIds, gems, openStory, onNight }) {
  const tt = useTx();
  const { theme } = useTheme();
  const [tema, temaSec] = useKissaTema();
  const dinleme = useDinleme();
  const [temaAcik, setTemaAcik] = useState(false);
  const z = tema.zemin || { bg: theme.bg, yuzey: theme.surface, kenar: theme.cardBorder, yazi: theme.textPrimary, ikincil: theme.textSecondary, koyu: theme.isDark !== false && theme.id !== 'light' };
  const koyu = z.koyu;
  const altin = tema.id === 'altin' ? (theme.gold || ALTIN) : tema.vurguKoyu;
  const [filtre, setFiltre] = useState('hepsi');
  const kartAc = (id) => (e) => openStory(id, { rect: e.currentTarget.querySelector('.ks')?.getBoundingClientRect() });
  const kategoriAdi = (id) => (STORY_CATEGORIES.find((c) => c.id === id)?.title || '').replace(' · Katmanlı', '');

  const sesliler = useMemo(() => STORIES.map((s) => ({ s, k: sesKaydi(`kissa:${s.id}`) }))
    .filter(({ k }) => k.durum === 'acik' || k.durum === 'erken-acik')
    .map(({ s, k }) => ({ s, sure: k.kayit.sure || 0 })), [STORIES]);
  const sesliIds = useMemo(() => new Set(sesliler.map((x) => x.s.id)), [sesliler]);

  const gunun = useMemo(() => {
    const okunmamis = STORIES.filter((s) => !readIds.includes(s.id) && !sesliIds.has(s.id));
    const havuz = okunmamis.length ? okunmamis : STORIES;
    return havuz[Math.floor(Date.now() / 864e5) % havuz.length];
  }, [STORIES, readIds, sesliIds]);
  const gorunen = useMemo(() => STORIES.filter((s) => filtre === 'hepsi' || s.cat === filtre), [STORIES, filtre]);
  const gemSay = Object.keys(gems).length;

  const yuzey = z.yuzey; const kenar = z.kenar;
  const yildizlar = useMemo(() => Array.from({ length: 40 }, (_, i) => ({ k: i, x: (i * 37.7) % 100, y: (i * 53.3) % 60, b: 1 + (i % 3) * 0.7, t: 2.5 + (i % 5), g: -(i % 7) })), []);

  return (
    <div data-testid="kissa-liste" data-tema={tema.id} className={z.kagit ? 'kl-kagit' : ''} style={{ minHeight: '100vh', backgroundColor: z.bg, color: z.yazi, paddingBottom: 130, position: 'relative', overflowX: 'hidden', transition: 'background-color 0.5s' }}>
      <TemaSecici acik={temaAcik} kapat={() => setTemaAcik(false)} tema={tema} sec={temaSec} />
      {tema.yildiz && <div className="kl-gok" aria-hidden>{yildizlar.map((y) => <span key={y.k} style={{ left: `${y.x}%`, top: `${y.y}%`, width: y.b, height: y.b, '--t': `${y.t}s`, '--g': `${y.g}s` }} />)}</div>}
      {/* renkli tavan ışığı */}
      <div aria-hidden style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 420, pointerEvents: 'none', background: `radial-gradient(60% 70% at 12% 0%, ${koyu ? 'rgba(99,102,241,0.28)' : 'rgba(99,102,241,0.16)'}, transparent 70%), radial-gradient(50% 60% at 88% 8%, ${koyu ? 'rgba(245,158,11,0.22)' : 'rgba(245,158,11,0.16)'}, transparent 70%), radial-gradient(50% 60% at 50% 30%, ${koyu ? 'rgba(16,185,129,0.12)' : 'rgba(16,185,129,0.1)'}, transparent 70%)` }} />

      <div style={{ position: 'relative' }}>
        <motion.header initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}
          style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '22px 20px 10px', maxWidth: 1080, margin: '0 auto' }}>
          <div style={{ flex: 1 }}>
            <h1 style={{ margin: 0, fontFamily: '"Fraunces", serif', fontSize: 32, fontWeight: 800, letterSpacing: -0.4, color: z.yazi }}>{tt('Kıssalar')}</h1>
            <p style={{ margin: '2px 0 0', fontSize: 13.5, color: z.ikincil }}>{tt('Dinle, düşün, hayatına taşı')}</p>
          </div>
          <button type="button" onClick={() => setTemaAcik(true)} data-testid="tema-ac" aria-label={tt('Tema paketi')}
            style={{ height: 40, padding: '0 12px', borderRadius: 14, border: `1px solid ${kenar}`, background: yuzey, color: z.yazi, display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 800, cursor: 'pointer' }}>
            <Palette size={15} color={altin} /> <span aria-hidden>{tema.emoji}</span>
          </button>
          <div style={{ position: 'relative' }}>
            <Halka oran={readIds.length / Math.max(1, STORIES.length)} renk={altin} />
            <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12.5, fontWeight: 800, color: z.yazi }}>{readIds.length}/{STORIES.length}</span>
          </div>
        </motion.header>

        {sesliler.length > 0 && (
          <section aria-label={tt('Sesli kıssalar')} style={{ marginTop: 4 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, padding: '0 20px 8px', maxWidth: 1080, margin: '0 auto' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 800, letterSpacing: 1.6, color: altin }}><Headphones size={14} /> {tt('SESLİ KISSALAR')}</span>
              <span style={{ fontSize: 12, color: z.ikincil }}>· {tt('Anlatım: Melike Dursun')}</span>
              {dinleme.dinlenen.length > 0 && <span style={{ marginInlineStart: 'auto', fontSize: 11.5, fontWeight: 800, color: altin }}>{dinleme.dinlenen.filter((id) => sesliIds.has(id)).length}/{sesliler.length} {tt('dinlendi')}</span>}
            </div>
            <SesliSerit liste={sesliler} kategoriAdi={kategoriAdi} okunan={readIds} ac={openStory} tema={tema} dinleme={dinleme} />
          </section>
        )}

        <div style={{ maxWidth: 1080, margin: '0 auto', padding: '0 16px' }}>
          {/* Bugünün kıssası */}
          {gunun && (
            <motion.button type="button" data-testid="gunun-kissasi" onClick={kartAc(gunun.id)} className="kl-kart"
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.25 }}
              style={{ display: 'flex', width: '100%', marginTop: 22, padding: 0, border: `1px solid ${kenar}`, borderRadius: 24, overflow: 'hidden', background: yuzey, textAlign: 'start', cursor: 'pointer', position: 'relative', boxShadow: '0 12px 30px -16px rgba(0,0,0,0.3)', minHeight: 150 }}>
              <KissaSahne id={gunun.id} mod="kart" tema={tema} style={{ width: '40%', maxWidth: 260, flexShrink: 0 }} alt={gunun.title} />
              <span style={{ flex: 1, padding: '16px 16px 14px', display: 'flex', flexDirection: 'column' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10.5, fontWeight: 800, letterSpacing: 1.8, color: altin }}><Sparkles size={12} /> {tt('BUGÜNÜN KISSASI')}</span>
                <span style={{ display: 'block', fontFamily: '"Fraunces", serif', fontSize: 22, fontWeight: 800, color: z.yazi, marginTop: 4, lineHeight: 1.15 }}>{gunun.title}</span>
                <span style={{ fontSize: 12.5, color: z.ikincil, marginTop: 6, lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{gunun.paragraphs[0]}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 'auto', paddingTop: 10, fontSize: 12, color: z.ikincil }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Clock size={12} /> {gunun.read} {tt('dk')}</span>
                  <span style={{ marginInlineStart: 'auto', display: 'flex', alignItems: 'center', gap: 5, padding: '6px 12px', borderRadius: 999, background: renkOf(gunun.cat).grad, color: '#fff', fontWeight: 800 }}><BookOpen size={13} /> {tt('Oku')}</span>
                </span>
              </span>
            </motion.button>
          )}

          {/* Cevher ve Gece */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 12 }}>
            <div style={{ padding: '12px 14px', borderRadius: 18, background: yuzey, border: `1px solid ${kenar}` }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, letterSpacing: 1.2, color: altin, fontWeight: 800 }}><Gem size={13} /> {tt('CEVHERLER')}</span>
              <span style={{ display: 'block', fontFamily: '"Fraunces", serif', fontSize: 22, fontWeight: 800, color: z.yazi }}>{gemSay}<span style={{ fontSize: 13, color: z.ikincil }}> / {Object.keys(STORY_GEMS).length}</span></span>
            </div>
            <button type="button" onClick={onNight} style={{ padding: '12px 14px', borderRadius: 18, background: 'linear-gradient(135deg, #0F0D2E, #312E81)', border: '1px solid rgba(165,180,252,0.3)', color: '#E0E7FF', textAlign: 'start', cursor: 'pointer' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, letterSpacing: 1.2, color: '#A5B4FC', fontWeight: 800 }}><Moon size={13} /> {tt('GECE MODU')}</span>
              <span style={{ display: 'block', fontSize: 13, marginTop: 4 }}>{tt('Sesli kıssa, ney, uyku')}</span>
            </button>
          </div>

          {/* Kategori çipleri */}
          <div role="tablist" aria-label={tt('Kategoriler')} style={{ display: 'flex', gap: 8, overflowX: 'auto', margin: '24px -16px 14px', padding: '2px 16px', scrollbarWidth: 'none' }}>
            {[{ id: 'hepsi', title: tt('Tümü'), emoji: '✨' }, ...STORY_CATEGORIES].map((c) => {
              const sec = filtre === c.id; const r = c.id === 'hepsi' ? { grad: `linear-gradient(135deg, ${altin}, #b8893a)`, ana: altin } : renkOf(c.id);
              return (
                <button key={c.id} type="button" role="tab" aria-selected={sec} onClick={() => setFiltre(c.id)} data-testid={`filtre-${c.id}`}
                  style={{ position: 'relative', flexShrink: 0, padding: '9px 15px', borderRadius: 999, border: `1px solid ${sec ? 'transparent' : kenar}`, background: sec ? 'transparent' : yuzey, color: sec ? '#fff' : z.yazi, fontSize: 13, fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
                  {sec && <motion.span layoutId="kl-cip" transition={{ type: 'spring', bounce: 0.25, duration: 0.45 }} style={{ position: 'absolute', inset: 0, borderRadius: 999, background: r.grad, zIndex: 0 }} />}
                  <span style={{ position: 'relative', zIndex: 1 }}>{c.emoji}</span>
                  <span style={{ position: 'relative', zIndex: 1, whiteSpace: 'nowrap' }}>{c.title.replace(' · Katmanlı', '')}</span>
                </button>
              );
            })}
          </div>

          {/* Kartlar */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(158px, 1fr))', gap: 14 }}>
            <AnimatePresence mode="popLayout">
              {gorunen.map((s, i) => {
                const r = renkOf(s.cat); const okundu = readIds.includes(s.id); const sesli = sesliIds.has(s.id);
                return (
                  <motion.div key={s.id} layout initial={{ opacity: 0, y: 24, rotateX: -18 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.5, delay: Math.min(i, 10) * 0.04, ease: [0.22, 1, 0.36, 1] }} style={{ transformPerspective: 900 }}>
                  <Tilt3D max={9} radius={22}>
                  <button type="button" className="kl-kart" data-testid={`kissa-${s.id}`} onClick={kartAc(s.id)}
                    style={{ width: '100%', padding: 0, borderRadius: 22, overflow: 'hidden', border: `1px solid ${okundu ? `${altin}aa` : kenar}`, background: yuzey, textAlign: 'start', cursor: 'pointer', position: 'relative', boxShadow: '0 8px 22px -14px rgba(0,0,0,0.28)', display: 'flex', flexDirection: 'column' }}>
                    <span style={{ position: 'relative', display: 'block', aspectRatio: '3 / 4', overflow: 'hidden' }}>
                      <KissaKapak s={s} h="100%" tema={tema} />
                      <span aria-hidden style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5) 100%)' }} />
                      <span style={{ position: 'absolute', top: 10, left: 10, width: 10, height: 10, borderRadius: 999, background: r.ana, boxShadow: `0 0 0 3px ${r.ana}40` }} aria-hidden />
                      {sesli && <span style={{ position: 'absolute', zIndex: 3, top: 8, right: 8, padding: '4px 8px', borderRadius: 999, background: 'rgba(8,6,14,0.6)', color: '#f6d48a', fontSize: 10.5, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 4 }}><Headphones size={11} /> {tt('Sesli')}</span>}
                      {okundu && <span aria-label={tt('Okundu')} style={{ position: 'absolute', bottom: 10, right: 10, width: 24, height: 24, borderRadius: 999, background: altin, color: '#1a1206', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Check size={14} strokeWidth={3} /></span>}
                      {gems[s.id] && STORY_GEMS[s.id] && <span style={{ position: 'absolute', bottom: 8, left: 10, fontSize: 16 }} aria-hidden>{STORY_GEMS[s.id].emoji}</span>}
                    </span>
                    <span style={{ display: 'block', padding: '10px 12px 12px', borderTop: `3px solid ${r.ana}` }}>
                      <span style={{ display: 'block', fontSize: 14.5, fontWeight: 800, color: z.yazi, lineHeight: 1.25 }}>{s.title}</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11.5, color: z.ikincil, marginTop: 4 }}>
                        <Clock size={11} /> {s.read} {tt('dk')} {s.deep && <span style={{ color: koyu ? r.acik : r.ana, fontWeight: 800 }}>· {(s.checkpoints || []).length} {tt('durak')}</span>}
                      </span>
                    </span>
                  </button>
                  </Tilt3D>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
