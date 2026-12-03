import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, Play, Pause, Headphones, ChevronRight, ChevronLeft, CheckCircle2, Lock, X,
  BookOpen, Contact, Network, Sparkles, Compass, ListOrdered, Award,
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { useTx } from '../i18n';
import { siyerRenk } from './siyer/siyerRenk';
import { alfa } from '../styles/renk';
import { SESLI_PERDELER, TUM_BOLUMLER, PERDE_PLANI, ANLATICI, bolumBul, tahminiSn } from '../data/siyer/bolumler';
import { KOSE, KIMLIK, AGAC, ZAMAN_CIZELGESI, KOSE_KAYNAK } from '../data/siyer/kose';
import { ayet, meal, kaynakVeKunye } from '../data/kuran';
import { QURAN_PUBLIC } from '../config/quranAccess';
import { HayalDefs, PerdeIsigi, SahneCizim, STATIK_CSS, useDikey } from './siyer/hayal/HayalPerdesi';
import { HAYAL_CSS } from './siyer/hayal/siluet';
import { sahneAl } from './siyer/hayal/sahneler';
import PerdeTesti from './siyer/PerdeTesti';

// 🕯️ SİYER-İ NEBÎ — ana sayfa (hızlı statik kart önizlemeleri, swipe destekli tanıtım, ilerleme ve tefekkür testi)

const BASLIK = "'Playfair Display', Georgia, serif";
const OKUMA = "var(--font-okuma, 'Literata'), 'Literata', Georgia, serif";
const oku = (k, v) => { try { return JSON.parse(localStorage.getItem(k)) || v; } catch { return v; } };
const dk = (sn) => `${Math.max(1, Math.round(sn / 60))} dk`;
const sureYaz = (sn) => { const s = Math.max(0, Math.floor(sn || 0)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const KOSE_IKON = { nedir: BookOpen, peygamberlik: Sparkles, kimlik: Contact, agac: Network, alacaklarimiz: Compass, bilmemiz: ListOrdered };

/** Hafif gölge perdesi (statik=true: kart önizlemelerinde 0 animasyon yükü, telefonlarda yağ gibi scroll) */
function MiniPerde({ sahne, karart = 0.35, statik = true, children, style }) {
  return (
    <div style={{ position: 'relative', overflow: 'hidden', background: '#0b0602', ...style }}>
      <PerdeIsigi isik={sahneAl(sahne).isik} statik={statik} />
      <SahneCizim id={sahne} sure={50} kirp statik={statik} />
      <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, rgba(10,5,0,${karart * 0.4}), rgba(10,5,0,${karart + 0.35}))` }} />
      {children}
    </div>
  );
}

// ───────────────────────────── 2. BÜYÜK TANITIM (Swipe + Duraklat destekli)
function Tanitim({ tt, navigate }) {
  const slaytlar = useMemo(() => [
    { sahne: 'acilis', ust: tt('Sesli Siyer'), baslik: tt('Bir hayat ki, bir ümmetin yolu oldu'), alt: `${tt('Kutlu doğumdan Refîk-i A‘lâ’ya; gölge perdesinde, sesle canlanan 63 yıl.')} ${tt('Anlatım')}: ${ANLATICI}` },
    ...SESLI_PERDELER.map((p) => ({ sahne: p.sahne, ust: p.no, baslik: p.baslik, alt: p.alt, git: `/siyer/sesli/${p.bolumler[0].id}`, bolum: p.bolumler.length })),
    { sahne: 'fil-cok', ust: `PERDE I · ${tt('Bölüm')} 3`, baslik: tt('Fil Yılı'), alt: tt('Bir ordu, bir fil ve gökyüzünü kaplayan kuşlar…'), git: '/siyer/sesli/p1-b3' },
    ...PERDE_PLANI.map((p) => ({ sahne: p.sahne, ust: p.no, baslik: p.baslik, alt: p.alt, yakinda: true })),
  ], [tt]);
  const [i, setI] = useState(0);
  const [dur, setDur] = useState(false);
  const dokunX = useRef(null);

  useEffect(() => {
    if (dur) return undefined;
    const z = setTimeout(() => setI((x) => (x + 1) % slaytlar.length), 7000);
    return () => clearTimeout(z);
  }, [i, dur, slaytlar.length]);

  const s = slaytlar[i];
  const dikey = useDikey();
  const ileri = (d) => { setDur(true); setI((x) => (x + d + slaytlar.length) % slaytlar.length); };

  const onTouchStart = (e) => { dokunX.current = e.touches && e.touches[0] ? e.touches[0].clientX : null; };
  const onTouchEnd = (e) => {
    if (dokunX.current == null || !e.changedTouches || !e.changedTouches[0]) return;
    const dx = e.changedTouches[0].clientX - dokunX.current;
    dokunX.current = null;
    if (Math.abs(dx) > 42) ileri(dx < 0 ? 1 : -1);
  };

  return (
    <section
      data-testid="siyer-tanitim"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      style={{ position: 'relative', height: 'min(74vh, 640px)', minHeight: 440, borderRadius: 30, overflow: 'hidden', background: '#0b0602', boxShadow: '0 30px 80px -30px rgba(0,0,0,.6)' }}
    >
      <AnimatePresence>
        <motion.div key={s.sahne + i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.1 }} style={{ position: 'absolute', inset: 0 }}>
          <PerdeIsigi isik={sahneAl(s.sahne).isik} />
          <div style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: dikey ? '34%' : 0 }}>
            <SahneCizim id={s.sahne} sure={10} kirp={dikey} />
          </div>
        </motion.div>
      </AnimatePresence>
      <div style={{ position: 'absolute', inset: 0, boxShadow: 'inset 0 0 140px 30px rgba(10,4,0,.85)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '62%', background: 'linear-gradient(180deg, transparent, rgba(8,4,1,.92))', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 14, background: 'linear-gradient(180deg, #3b2312, #1c0f07)' }} />

      <button
        type="button"
        onClick={() => setDur((d) => !d)}
        aria-label={dur ? tt('Dinle') : tt('Duraklat')}
        style={{ position: 'absolute', top: 24, right: 16, zIndex: 3, width: 34, height: 34, borderRadius: '50%', border: '1px solid rgba(255,227,163,.32)', background: 'rgba(0,0,0,.38)', color: '#FFE3A3', display: 'grid', placeItems: 'center', cursor: 'pointer' }}
      >
        {dur ? <Play size={13} fill="currentColor" style={{ marginLeft: 1 }} /> : <Pause size={13} fill="currentColor" />}
      </button>

      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '0 22px 22px' }}>
        <AnimatePresence mode="wait">
          <motion.div key={i} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.45 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 11, fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#FFE3A3' }}>
              {s.yakinda ? <Lock size={13} /> : <Headphones size={14} />} {s.ust}{s.yakinda ? ` · ${tt('yakında')}` : ''}
            </div>
            <h1 dir="auto" style={{ margin: '10px 0 0', fontFamily: BASLIK, fontSize: 'clamp(28px, 7vw, 48px)', lineHeight: 1.08, fontWeight: 700, color: '#FFF6E2', textShadow: '0 4px 30px rgba(0,0,0,.6)' }}>{s.baslik}</h1>
            <p dir="auto" style={{ margin: '10px 0 0', maxWidth: 560, fontSize: 14.5, lineHeight: 1.6, color: 'rgba(255,246,226,.84)' }}>{s.alt}</p>
            <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
              {s.git && (
                <button type="button" onClick={() => navigate(s.git)} data-testid="tanitim-dinle"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 10, height: 48, padding: '0 20px 0 8px', borderRadius: 999, border: '1px solid rgba(255,227,163,.7)', cursor: 'pointer', background: 'radial-gradient(circle at 30% 30%, #FFE7AE, #D69A3F 65%, #8A5A1C)', color: '#1a0f06', fontWeight: 800, fontSize: 15 }}>
                  <span style={{ width: 34, height: 34, borderRadius: '50%', display: 'grid', placeItems: 'center', background: 'rgba(26,15,6,.12)' }}><Play size={16} fill="currentColor" /></span>
                  {tt('Perdeyi aç')}
                </button>
              )}
              {!s.git && !s.yakinda && (
                <button type="button" onClick={() => navigate('/siyer/sesli/p1-b1')} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 46, padding: '0 18px', borderRadius: 999, border: '1px solid rgba(255,227,163,.7)', background: 'rgba(23,13,6,.55)', color: '#FFE3A3', fontWeight: 800, cursor: 'pointer' }}>
                  <Play size={15} fill="currentColor" /> {tt('Baştan başla')}
                </button>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 18 }}>
          <button type="button" onClick={() => ileri(-1)} aria-label={tt('Önceki')} style={{ width: 34, height: 34, borderRadius: '50%', border: '1px solid rgba(255,227,163,.35)', background: 'rgba(0,0,0,.3)', color: '#FFE3A3', display: 'grid', placeItems: 'center', cursor: 'pointer' }}><ChevronLeft size={16} /></button>
          <div style={{ display: 'flex', gap: 6, flex: 1 }}>
            {slaytlar.map((x, k) => (
              <button key={k} type="button" onClick={() => { setDur(true); setI(k); }} aria-label={x.baslik}
                style={{ flex: 1, height: 3, border: 'none', padding: 0, borderRadius: 3, cursor: 'pointer', background: k === i ? '#FFE3A3' : 'rgba(255,227,163,.25)', transition: 'background .3s' }} />
            ))}
          </div>
          <button type="button" onClick={() => ileri(1)} aria-label={tt('Sonraki')} style={{ width: 34, height: 34, borderRadius: '50%', border: '1px solid rgba(255,227,163,.35)', background: 'rgba(0,0,0,.3)', color: '#FFE3A3', display: 'grid', placeItems: 'center', cursor: 'pointer' }}><ChevronRight size={16} /></button>
        </div>
      </div>
    </section>
  );
}

// ───────────────────────────── 4. SİYER KÖŞESİ
function AyetKutusu({ spec, tt }) {
  return (
    <div style={{ borderRadius: 18, padding: '16px 16px 12px', background: 'linear-gradient(180deg, #F6E7C4, #EAD4A4)', color: '#170d06', border: '1px solid rgba(122,78,22,.35)' }}>
      <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#7A4E16' }}>{tt('Kur’ân-ı Kerîm')}</div>
      {QURAN_PUBLIC && <p dir="rtl" lang="ar" style={{ margin: '10px 0 0', fontFamily: "'Amiri', serif", fontSize: 23, lineHeight: 2, textAlign: 'right' }}>{ayet(spec)}</p>}
      <p style={{ margin: '8px 0 0', fontFamily: OKUMA, fontSize: 16, lineHeight: 1.7 }}>{meal(spec)}</p>
      <p style={{ margin: '8px 0 0', fontSize: 11.5, fontWeight: 800, color: '#7A4E16' }}>{kaynakVeKunye(spec)}</p>
    </div>
  );
}

function AgacDugum({ d, derin = 0, r }) {
  const [acik, setAcik] = useState(derin < 6);
  const var_ = d.alt && d.alt.length;
  return (
    <div style={{ marginInlineStart: derin ? 16 : 0, borderInlineStart: derin ? `1px dashed ${alfa(r.altin, 0.45)}` : 'none', paddingInlineStart: derin ? 12 : 0 }}>
      <button type="button" onClick={() => var_ && setAcik((a) => !a)}
        style={{
          display: 'flex', alignItems: 'center', gap: 8, margin: '6px 0', padding: d.nur ? '10px 14px' : '7px 12px', borderRadius: 14, cursor: var_ ? 'pointer' : 'default', textAlign: 'start',
          border: d.nur ? '1px solid rgba(255,227,163,.9)' : `1px solid ${r.kenar}`,
          background: d.nur ? 'radial-gradient(circle at 20% 50%, #FFFBEF, #FFE3A3 55%, #E9B65A)' : r.kart,
          boxShadow: d.nur ? '0 0 30px rgba(255,214,130,.65)' : 'none', color: d.nur ? '#3a210c' : r.metin,
        }}>
        {var_ ? <ChevronRight size={14} style={{ transform: acik ? 'rotate(90deg)' : 'none', transition: 'transform .2s', flexShrink: 0 }} /> : <span style={{ width: 14 }} />}
        <span style={{ fontFamily: BASLIK, fontWeight: 700, fontSize: d.nur ? 17 : 14.5 }}>{d.ad}</span>
        {d.not && <span style={{ fontSize: 11.5, opacity: 0.7 }}>{d.not}</span>}
      </button>
      {var_ && acik && d.alt.map((x, k) => <AgacDugum key={x.ad + k} d={x} derin={derin + 1} r={r} />)}
    </div>
  );
}

function KoseSayfasi({ k, r, tt, kapat, navigate }) {
  useEffect(() => {
    const e = (ev) => { if (ev.key === 'Escape') kapat(); };
    window.addEventListener('keydown', e);
    return () => window.removeEventListener('keydown', e);
  }, [kapat]);
  return (
    <motion.div data-testid={`kose-${k.id}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{ position: 'fixed', inset: 0, zIndex: 320, background: 'rgba(6,3,1,.7)', backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)', overflowY: 'auto' }}
      onClick={kapat}>
      <motion.div initial={{ y: 28, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: 720, margin: '6vh auto 12vh', borderRadius: 28, overflow: 'hidden', background: r.zemin, color: r.metin, boxShadow: '0 40px 100px -30px rgba(0,0,0,.8)' }}>
        <MiniPerde sahne={k.sahne} karart={0.25} statik={false} style={{ height: 210 }}>
          <button type="button" onClick={kapat} aria-label={tt('Kapat')} style={{ position: 'absolute', top: 14, right: 14, width: 38, height: 38, borderRadius: '50%', border: '1px solid rgba(255,227,163,.4)', background: 'rgba(0,0,0,.4)', color: '#FFF6E2', display: 'grid', placeItems: 'center', cursor: 'pointer' }}><X size={17} /></button>
          <div style={{ position: 'absolute', left: 20, right: 20, bottom: 18 }}>
            <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#FFE3A3' }}>{tt('Siyer Köşesi')}</div>
            <h2 style={{ margin: '6px 0 0', fontFamily: BASLIK, fontSize: 28, lineHeight: 1.1, color: '#FFF6E2' }}>{tt(k.baslik)}</h2>
          </div>
        </MiniPerde>
        <div style={{ padding: '18px 20px 24px', display: 'grid', gap: 14 }}>
          {k.ses ? (
            <audio controls src={k.ses} style={{ width: '100%' }} />
          ) : (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 12.5, fontWeight: 700, color: r.ikinci }}><Headphones size={15} /> {tt('Tanıtım anlatımı yakında')} · {ANLATICI}</div>
          )}
          {k.bolumler.map((p, i) => {
            if (p.tip === 'metin') return <p key={i} lang="tr" style={{ margin: 0, fontFamily: OKUMA, fontSize: 16.5, lineHeight: 1.85, color: r.metin }}>{p.metin}</p>;
            if (p.tip === 'ayet') return <AyetKutusu key={i} spec={p.ref} tt={tt} />;
            if (p.tip === 'soz') {
              return (
                <figure key={i} style={{ margin: 0, padding: '14px 16px', borderRadius: 16, borderInlineStart: `3px solid ${r.altin}`, background: r.kart }}>
                  <blockquote style={{ margin: 0, fontFamily: BASLIK, fontStyle: 'italic', fontSize: 18, lineHeight: 1.5 }}>“{p.metin}”</blockquote>
                  <figcaption style={{ marginTop: 8, fontSize: 12, fontWeight: 700, color: r.ikinci }}>{p.kaynak}</figcaption>
                </figure>
              );
            }
            if (p.tip === 'kimlik') {
              return (
                <div key={i} data-testid="kimlik-karti" style={{ borderRadius: 22, overflow: 'hidden', border: `1px solid ${alfa(r.altin, 0.5)}`, background: 'linear-gradient(160deg, #F7EBCF, #E8D2A2)', color: '#2a1709' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '16px 18px', background: 'linear-gradient(90deg, #2a170a, #4a2c12)' }}>
                    <div style={{ width: 62, height: 62, borderRadius: 16, flexShrink: 0, background: 'radial-gradient(circle, #FFFFFF 0%, #FFE9B5 35%, #E9B65A 70%, #7a4e16 100%)', boxShadow: '0 0 30px rgba(255,214,130,.6)' }} aria-hidden />
                    <div>
                      <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: '0.2em', color: '#FFE3A3' }}>{tt('KİMLİK KARTI')}</div>
                      <div style={{ fontFamily: BASLIK, fontSize: 22, fontWeight: 700, color: '#FFF6E2' }}>Hz. Muhammed <span style={{ fontSize: 15 }}>ﷺ</span></div>
                    </div>
                  </div>
                  <dl style={{ margin: 0, padding: '8px 18px 14px' }}>
                    {KIMLIK.map(([a, v]) => (
                      <div key={a} style={{ display: 'grid', gridTemplateColumns: '112px 1fr', gap: 10, padding: '8px 0', borderBottom: '1px dashed rgba(122,78,22,.3)' }}>
                        <dt style={{ fontSize: 11.5, fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#7A4E16' }}>{tt(a)}</dt>
                        <dd style={{ margin: 0, fontSize: 14.5, lineHeight: 1.5 }}>{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              );
            }
            if (p.tip === 'agac') return <div key={i} data-testid="aile-agaci" style={{ padding: '6px 0', overflowX: 'auto' }}><AgacDugum d={AGAC} r={r} /></div>;
            if (p.tip === 'cizelge') {
              return (
                <ol key={i} style={{ listStyle: 'none', margin: 0, padding: 0, position: 'relative' }}>
                  <span style={{ position: 'absolute', left: 25, top: 6, bottom: 6, width: 2, background: alfa(r.altin, 0.4) }} />
                  {ZAMAN_CIZELGESI.map(([y, o]) => (
                    <li key={y + o} style={{ display: 'grid', gridTemplateColumns: '52px 1fr auto', gap: 12, alignItems: 'center', padding: '7px 0', position: 'relative' }}>
                      <span style={{ zIndex: 1, justifySelf: 'center', padding: '3px 7px', borderRadius: 8, background: r.zemin, border: `1px solid ${alfa(r.altin, 0.6)}`, fontSize: 12, fontWeight: 800, color: r.altinYazi }}>{y}</span>
                      <span style={{ fontSize: 14.5 }}>{o}</span>
                      {y === '571' && (
                        <button
                          type="button"
                          onClick={() => { kapat(); navigate('/siyer/sesli/p1-b3'); }}
                          style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 10px', borderRadius: 999, border: `1px solid ${alfa(r.altin, 0.45)}`, background: alfa(r.altin, 0.12), color: r.altinYazi, fontSize: 11.5, fontWeight: 800, cursor: 'pointer' }}
                        >
                          <Play size={11} fill="currentColor" /> {tt('Dinle')}
                        </button>
                      )}
                    </li>
                  ))}
                </ol>
              );
            }
            return null;
          })}
          <p style={{ margin: '4px 0 0', fontSize: 11.5, color: r.soluk }}>{tt('Kaynaklar')}: {KOSE_KAYNAK}</p>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function SiyerPage() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { user } = useAuth() || {};
  const tt = useTx();
  const r = useMemo(() => siyerRenk(theme), [theme]);
  const [kose, setKose] = useState(null);
  const [testAcik, setTestAcik] = useState(false);

  const tamam = oku('sesli_siyer_tamam', {});
  const konum = oku('sesli_siyer_konum', {});
  const son = bolumBul(oku('sesli_siyer_son', ''));
  const devam = son && konum[son.id] ? son : null;
  const sonraki = !devam ? TUM_BOLUMLER.find((b) => !tamam[b.id]) : null;
  const tamamSayi = TUM_BOLUMLER.filter((b) => tamam[b.id]).length;
  const toplamDk = Math.round(TUM_BOLUMLER.reduce((t, b) => t + tahminiSn(b), 0) / 60);
  const perde1 = useMemo(() => ({ ...SESLI_PERDELER[0], testler: ['mekke-oncesi'] }), []);

  return (
    <div data-testid="siyer-page" style={{ minHeight: '100vh', background: r.zemin, color: r.metin, paddingBottom: 'calc(var(--alt-bosluk, 96px) + 24px)' }}>
      <style>{HAYAL_CSS + STATIK_CSS}</style>
      <HayalDefs />

      <div style={{ maxWidth: 980, margin: '0 auto', padding: '14px 14px 0', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <button type="button" onClick={() => navigate('/discover')} data-testid="siyer-geri" style={{ display: 'inline-flex', alignItems: 'center', gap: 7, background: 'none', border: 'none', color: r.ikinci, fontSize: 13.5, fontWeight: 700, cursor: 'pointer', padding: '6px 2px' }}>
            <ArrowLeft size={17} /> {tt('Keşfet’e Dön')}
          </button>
          <span style={{ fontFamily: BASLIK, fontSize: 18, fontWeight: 700, color: r.altinYazi }}>{tt('Siyer-i Nebî')}</span>
        </div>

        {/* 1. Kaldığın yerden devam */}
        {(devam || sonraki) && (
          <button type="button" data-testid="siyer-devam" onClick={() => navigate(`/siyer/sesli/${(devam || sonraki).id}`)}
            style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', borderRadius: 20, border: `1px solid ${alfa(r.altin, 0.45)}`, background: r.kart, color: r.metin, cursor: 'pointer', textAlign: 'start' }}>
            <MiniPerde sahne={((devam || sonraki).parcalar[0] || {}).sahne || 'acilis'} karart={0.1} statik style={{ width: 64, height: 64, borderRadius: 14, flexShrink: 0 }}>
              <span style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: '#FFF6E2' }}><Play size={20} fill="currentColor" /></span>
            </MiniPerde>
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ display: 'block', fontSize: 11, fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: r.altinYazi }}>{devam ? tt('Kaldığın yerden devam et') : tt('Sıradaki bölüm')}</span>
              <span dir="auto" style={{ display: 'block', marginTop: 3, fontFamily: BASLIK, fontSize: 16.5, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{(devam || sonraki).baslik}</span>
              {devam && (
                <span style={{ display: 'block', marginTop: 6, height: 3, borderRadius: 3, background: alfa(r.altin, 0.2) }}>
                  <span style={{ display: 'block', height: '100%', borderRadius: 3, width: `${Math.min(100, (konum[devam.id] / tahminiSn(devam)) * 100)}%`, background: r.altin }} />
                </span>
              )}
            </span>
            <span style={{ fontSize: 12, fontWeight: 800, color: r.ikinci }}>{devam ? sureYaz(konum[devam.id]) : dk(tahminiSn(sonraki))}</span>
          </button>
        )}

        {/* 2. Büyük tanıtım (yalnız burada canlı animasyon çalışır) */}
        <Tanitim tt={tt} navigate={navigate} />

        {/* 3. Bölümler + İlerleme Mühürü + Perde I Tefekkür Testi */}
        <section>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', margin: '4px 2px 10px' }}>
            <div>
              <h2 style={{ margin: 0, fontFamily: BASLIK, fontSize: 22 }}>{tt('Bölümler')}</h2>
              <span style={{ fontSize: 12, color: r.soluk }}>
                {tt('Anlatım')}: {ANLATICI} · {tamamSayi}/{TUM_BOLUMLER.length} · ~{toplamDk} dk
              </span>
            </div>
            <button
              type="button"
              data-testid="siyer-perde-testi"
              onClick={() => setTestAcik(true)}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 7, padding: '8px 14px', borderRadius: 999,
                border: `1px solid ${alfa(r.altin, 0.45)}`, background: alfa(r.altin, 0.12),
                color: r.altinYazi, fontSize: 12.5, fontWeight: 800, cursor: 'pointer',
              }}
            >
              <Award size={15} /> {tt('Tefekkür')} (+50 XP)
            </button>
          </div>
          {/* İnce ilerleme çizgisi */}
          <div style={{ height: 4, borderRadius: 4, background: alfa(r.altin, 0.16), margin: '0 2px 12px', overflow: 'hidden' }}>
            <div style={{ height: '100%', borderRadius: 4, width: `${Math.round((tamamSayi / Math.max(1, TUM_BOLUMLER.length)) * 100)}%`, background: `linear-gradient(90deg, ${r.altin}, ${r.altinParlak})`, transition: 'width .4s ease' }} />
          </div>

          <div data-testid="bolum-seridi" className="syr-yatay" style={{ display: 'flex', gap: 12, overflowX: 'auto', padding: '2px 2px 10px', scrollSnapType: 'x mandatory' }}>
            {SESLI_PERDELER.flatMap((p) => p.bolumler.map((b) => (
              <button key={b.id} type="button" onClick={() => navigate(`/siyer/sesli/${b.id}`)} data-testid={`bolum-${b.id}`}
                style={{ flex: '0 0 auto', width: 230, padding: 0, borderRadius: 22, overflow: 'hidden', border: `1px solid ${alfa(r.altin, tamam[b.id] ? 0.65 : 0.35)}`, background: r.kart, color: r.metin, cursor: 'pointer', textAlign: 'start', scrollSnapAlign: 'start' }}>
                <MiniPerde sahne={(b.parcalar[0] || {}).sahne || p.sahne} karart={0.15} statik style={{ height: 130 }}>
                  <span style={{ position: 'absolute', left: 12, top: 10, fontSize: 10.5, fontWeight: 800, letterSpacing: '0.14em', color: '#FFE3A3' }}>{p.no} · {b.no}</span>
                  <span style={{ position: 'absolute', right: 10, bottom: 10, width: 38, height: 38, borderRadius: '50%', display: 'grid', placeItems: 'center', background: b.ses ? 'radial-gradient(circle at 30% 30%, #FFE7AE, #D69A3F 65%, #8A5A1C)' : 'rgba(0,0,0,.45)', color: b.ses ? '#1a0f06' : '#FFE3A3' }}>
                    {tamam[b.id] ? <CheckCircle2 size={18} /> : b.ses ? <Play size={16} fill="currentColor" /> : <BookOpen size={16} />}
                  </span>
                </MiniPerde>
                <span style={{ display: 'block', padding: '10px 12px 12px' }}>
                  <span dir="auto" style={{ display: 'block', fontFamily: BASLIK, fontSize: 15.5, fontWeight: 700, lineHeight: 1.3, minHeight: 40 }}>{b.baslik}</span>
                  <span style={{ display: 'block', marginTop: 6, fontSize: 11.5, color: r.soluk }}>
                    {b.ses ? `${dk(tahminiSn(b))} · ${tt('sesli')}${konum[b.id] ? ` · ${sureYaz(konum[b.id])}` : ''}` : tt('Oku · ses yakında')}
                  </span>
                </span>
              </button>
            )))}
            {PERDE_PLANI.map((p) => (
              <div key={p.no} style={{ flex: '0 0 auto', width: 200, borderRadius: 22, overflow: 'hidden', border: `1px solid ${r.kenar}`, background: r.kart, opacity: 0.72, scrollSnapAlign: 'start' }}>
                <MiniPerde sahne={p.sahne} karart={0.45} statik style={{ height: 130 }}>
                  <span style={{ position: 'absolute', left: 12, top: 10, fontSize: 10.5, fontWeight: 800, letterSpacing: '0.14em', color: '#FFE3A3' }}>{p.no}</span>
                  <span style={{ position: 'absolute', right: 10, bottom: 10, color: '#FFE3A3' }}><Lock size={16} /></span>
                </MiniPerde>
                <span style={{ display: 'block', padding: '10px 12px 12px' }}>
                  <span style={{ display: 'block', fontFamily: BASLIK, fontSize: 15, fontWeight: 700 }}>{p.baslik}</span>
                  <span style={{ display: 'block', marginTop: 4, fontSize: 11.5, color: r.soluk }}>{tt('yakında')}</span>
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Siyer Köşesi */}
        <section>
          <h2 style={{ margin: '4px 2px 4px', fontFamily: BASLIK, fontSize: 22 }}>{tt('Siyer Köşesi')}</h2>
          <p style={{ margin: '0 2px 12px', fontSize: 13, color: r.ikinci }}>{tt('Yola çıkmadan önce: siyer nedir, peygamberlik nedir, O kimdir?')}</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))', gap: 12 }}>
            {KOSE.map((k) => {
              const Ikon = KOSE_IKON[k.id] || BookOpen;
              return (
                <button key={k.id} type="button" onClick={() => setKose(k)} data-testid={`kose-kart-${k.id}`}
                  style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, borderRadius: 20, border: `1px solid ${r.kenar}`, background: r.kart, color: r.metin, cursor: 'pointer', textAlign: 'start' }}>
                  <MiniPerde sahne={k.sahne} karart={0.2} statik style={{ width: 72, height: 72, borderRadius: 16, flexShrink: 0 }}>
                    <span style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: '#FFF6E2' }}><Ikon size={24} /></span>
                  </MiniPerde>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: 'block', fontFamily: BASLIK, fontSize: 16.5, fontWeight: 700 }}>{tt(k.baslik)}</span>
                    <span style={{ display: 'block', marginTop: 3, fontSize: 12.5, color: r.ikinci }}>{tt(k.kisa)}</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, marginTop: 6, fontSize: 11, fontWeight: 800, color: r.altinYazi }}><Headphones size={12} /> {k.ses ? tt('Tanıtımı dinle') : tt('Tanıtım sesi yakında')}</span>
                  </span>
                  <ChevronRight size={18} color={r.soluk} />
                </button>
              );
            })}
          </div>
        </section>
      </div>

      <AnimatePresence>{kose && <KoseSayfasi k={kose} r={r} tt={tt} kapat={() => setKose(null)} navigate={navigate} />}</AnimatePresence>
      <AnimatePresence>{testAcik && <PerdeTesti r={r} perde={perde1} user={user} tt={tt} onKapat={() => setTestAcik(false)} />}</AnimatePresence>
    </div>
  );
}
