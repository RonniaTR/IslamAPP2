import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Compass, Layers, Award, Film, Headphones, MapPin, BookOpenCheck, CheckCircle2, Bookmark, Play, Pause, ChevronRight, Sparkles } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { useLang } from '../contexts/LangContext';
import { useTx } from '../i18n';
import {
  PERDELER, TUM_SAHNELER, perdeBul, sahneBul, komsuSahne, sahneEtiketi, tahminiSure, sureYaz,
  okunanlar, okunduIsaretle, kayitlilar, kayitDegistir, sonSahne, sonSahneYaz, anahtar,
} from '../data/siyer/perdeler';
import { siyerRenk, geoDoku } from './siyer/siyerRenk';
import { useAnlatim } from './siyer/useAnlatim';
import SesOdasi, { DinlemeOdasi } from './siyer/SesOdasi';
import SahneOkuma from './siyer/SahneOkuma';
import PerdeTesti from './siyer/PerdeTesti';
import Amblem from './siyer/Amblem';
import SesliVitrin from './siyer/SesliVitrin';
import { ILISKI, ayetEtiketi } from './siyer/NuzulBlogu';
import ambient from '../services/ambient';
import { puanEkle } from '../services/kazanim';
import { useErisimPuani } from '../services/paketler';
import { alfa } from '../styles/renk';

// 🌙 SİYER-İ NEBÎ — "Parşömen & Stüdyo" tasarım dili.
//   HUB: başlık → 6 PERDE (dönem) seçici → Dönemin Ruhu şeridi → Perdenin Sahneleri → Perdenin Ayetleri
//   SAHNE (/siyer/:perde/:sahne): Sesli Siyer Odası (anlatım, dalga, hız, fon ney, tam ekran dinleme)
//        + sıcak parşömen okuma alanı (anlatım, sahnenin ayeti, Kalbe Düşen Hikmet, kaynak, önceki/sonraki).
//   Telefonda hub ve sahne ayrı ekranlardır; geniş ekranda (≥1180 px) prototipteki gibi yan yana durur.
//   Renkler aktif temadan türetilir (bkz. siyer/siyerRenk.js). Veri: data/siyer/perdeler.js.

const BOY_ANAHTAR = 'siyer_yazi_boyu';
const NEY_ANAHTAR = 'siyer_fon_ney';
const PERDE_ANAHTAR = 'siyer_perde';

function useGenis(px) {
  const q = `(min-width: ${px}px)`;
  const [g, setG] = useState(() => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(q).matches : false));
  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const m = window.matchMedia(q);
    const f = () => setG(m.matches);
    f();
    if (m.addEventListener) m.addEventListener('change', f); else m.addListener(f);
    return () => { if (m.removeEventListener) m.removeEventListener('change', f); else m.removeListener(f); };
  }, [q]);
  return g;
}

const ilkSahne = (perde) => perde.sahneler.find((s) => s.tur === 'tam') || perde.sahneler[0];

export default function SiyerPage() {
  const { pid, sid } = useParams();
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { user } = useAuth() || {};
  const { lang } = useLang() || {};
  const tt = useTx();
  const r = useMemo(() => siyerRenk(theme), [theme]);
  const genis = useGenis(1180);
  const dar = !genis;

  const secim = pid && sid ? sahneBul(pid, sid) : null;
  const [perdeId, setPerdeId] = useState(() => {
    if (secim) return secim.perde.id;
    try { return localStorage.getItem(PERDE_ANAHTAR) || (sonSahne() || {}).pid || 'p1'; } catch { return 'p1'; }
  });
  const perde = perdeBul(perdeId) || PERDELER[0];
  const pi = PERDELER.indexOf(perde);

  const secimPerde = secim ? secim.perde.id : null;
  useEffect(() => { if (secimPerde) setPerdeId(secimPerde); }, [secimPerde]);
  useEffect(() => { try { localStorage.setItem(PERDE_ANAHTAR, perdeId); } catch { /* kota */ } }, [perdeId]);

  // Geniş ekranda sağ sütun her zaman bir sahne gösterir; telefonda yalnız adreste sahne varsa okuma ekranı açılır.
  const aktif = secim || (genis ? { perde, sahne: ilkSahne(perde), si: perde.sahneler.indexOf(ilkSahne(perde)) } : null);
  const okumaEkrani = !!secim && dar;

  const [okunan, setOkunan] = useState(() => okunanlar());
  const [kayitli, setKayitli] = useState(() => kayitlilar());
  const [boy, setBoy] = useState(() => { try { return Number(localStorage.getItem(BOY_ANAHTAR)) || 1; } catch { return 1; } });
  const [ney, setNey] = useState(() => { try { return localStorage.getItem(NEY_ANAHTAR) === '1'; } catch { return false; } });
  const [tamEkran, setTamEkran] = useState(false);
  const [test, setTest] = useState(false);
  const [studyoGorunur, setStudyoGorunur] = useState(true);
  const studyo = useRef(null);
  const okumaKarti = useRef(null);
  const perdeSerit = useRef(null);

  // sabit geri çağırım (anlatım her 200 ms'de yeniden çizer; gözlemci her seferinde baştan kurulmasın)
  const aktifRef = useRef(aktif);
  aktifRef.current = aktif;
  const okunduYap = useCallback(() => {
    const a = aktifRef.current;
    if (!a) return;
    if (okunduIsaretle(a.perde.id, a.sahne.id)) {
      puanEkle('ilim', 1);
      setOkunan(okunanlar());
    }
  }, []);

  const erisimPuani = useErisimPuani();
  const anlatim = useAnlatim(aktif ? aktif.sahne : null, {
    onBitti: okunduYap,
    kayitAnahtari: aktif ? `siyer:${aktif.perde.id}/${aktif.sahne.id}` : null,
    puan: erisimPuani,
  });

  // ── fon ney: anlatım çalarken (kullanıcının kendi fon sesi yoksa) uygulamanın sentez neyi ──
  const fonBizde = useRef(null);
  useEffect(() => {
    const st = ambient.getState();
    if (anlatim.caliyor && ney) {
      if (fonBizde.current === null && !st.playing) {
        fonBizde.current = st.track;
        ambient.setTrack('ney');
        ambient.start();
      }
    } else if (fonBizde.current !== null) {
      ambient.stop();
      ambient.setTrack(fonBizde.current);
      fonBizde.current = null;
    }
  }, [anlatim.caliyor, ney]);
  useEffect(() => () => {
    if (fonBizde.current !== null) { ambient.stop(); ambient.setTrack(fonBizde.current); fonBizde.current = null; }
  }, []);

  const neyDegistir = () => setNey((v) => { const y = !v; try { localStorage.setItem(NEY_ANAHTAR, y ? '1' : '0'); } catch { /* */ } return y; });
  const boyDegistir = (y) => setBoy((b) => {
    const n = Math.round(Math.max(0.85, Math.min(1.4, b + y * 0.075)) * 1000) / 1000;
    try { localStorage.setItem(BOY_ANAHTAR, String(n)); } catch { /* */ }
    return n;
  });

  // sahne açılınca: kaldığın yer + sayfa başı
  const secimAnahtar = secim ? anahtar(secim.perde.id, secim.sahne.id) : '';
  const darRef = useRef(dar);
  darRef.current = dar;
  useEffect(() => {
    if (!secimAnahtar) return;
    const [p, s] = secimAnahtar.split('/');
    const x = sahneBul(p, s);
    if (!x) return;
    sonSahneYaz(p, s, x.sahne.baslik);
    if (darRef.current) {
      const m = document.querySelector('main');
      if (m) m.scrollTo({ top: 0 }); else window.scrollTo(0, 0);
    } else if (okumaKarti.current) {
      const b = okumaKarti.current.getBoundingClientRect();
      if (b.top < 0) okumaKarti.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [secimAnahtar]);

  // seçili perde kartını şeritte ortala (dikey kaydırmadan)
  useEffect(() => {
    const kap = perdeSerit.current;
    const kart = kap && kap.querySelector(`[data-perde="${perdeId}"]`);
    if (!kap || !kart) return;
    const hedef = kart.offsetLeft - (kap.clientWidth - kart.clientWidth) / 2;
    kap.scrollTo({ left: Math.max(0, hedef), behavior: 'smooth' });
  }, [perdeId, okumaEkrani]);

  // stüdyo ekrandan çıkınca üst çubukta küçük oynatıcı
  const aktifSahneId = aktif ? aktif.sahne.id : '';
  useEffect(() => {
    const el = studyo.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const g = new IntersectionObserver((l) => setStudyoGorunur(l[0].isIntersecting), { threshold: 0.05 });
    g.observe(el);
    return () => g.disconnect();
  }, [aktifSahneId, okumaEkrani, genis]);

  const sahneAc = (p, s) => navigate(`/siyer/${p.id}/${s.id}`, { replace: !dar && !!secim });
  const git = (yon) => {
    if (!aktif) return;
    const k = komsuSahne(aktif.perde.id, aktif.sahne.id, yon) || (yon > 0 ? TUM_SAHNELER[0] : null);
    if (k) sahneAc(k.perde, k.sahne);
  };
  const kayitDegis = () => { if (aktif) { kayitDegistir(aktif.perde.id, aktif.sahne.id); setKayitli(kayitlilar()); } };

  const geri = () => {
    if (okumaEkrani) { navigate('/siyer'); return; }
    if (window.history.length > 1) navigate(-1); else navigate('/discover');
  };

  const toplamOkunan = TUM_SAHNELER.filter((x) => okunan[anahtar(x.perde.id, x.sahne.id)]).length;
  const son = sonSahne();
  const sonX = son ? sahneBul(son.pid, son.sid) : null;
  const ilk = aktif ? (aktif.perde === PERDELER[0] && aktif.si === 0) : true;
  const sonSahneMi = aktif ? TUM_SAHNELER[TUM_SAHNELER.length - 1].sahne === aktif.sahne : false;
  const sonraki = aktif ? komsuSahne(aktif.perde.id, aktif.sahne.id, 1) : null;

  // ─── Üst çubuk ───
  const miniOynatici = aktif && !studyoGorunur && (okumaEkrani || genis);
  const ustCubuk = (
    <div style={{ position: 'sticky', top: 0, zIndex: 40, background: alfa(r.zemin, 0.9), backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)', borderBottom: `1px solid ${r.kenar}`, paddingTop: 'env(safe-area-inset-top)' }}>
      <div style={{ maxWidth: 1180, margin: '0 auto', padding: '10px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <button type="button" onClick={geri} data-testid="siyer-geri" style={{ display: 'inline-flex', alignItems: 'center', gap: 7, background: 'none', border: 'none', color: r.ikinci, fontSize: 13, fontWeight: 700, cursor: 'pointer', padding: '6px 2px', minWidth: 0 }}>
          <ArrowLeft size={17} style={{ flexShrink: 0 }} />
          <span style={{ whiteSpace: 'nowrap' }}>{okumaEkrani ? tt('Perdeler') : tt('Keşfet’e Dön')}</span>
        </button>
        {miniOynatici ? (
          <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'flex-end' }}>
            <span dir="auto" style={{ minWidth: 0, fontSize: 12.5, fontWeight: 700, color: r.metin, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{aktif.sahne.baslik}</span>
            <button type="button" onClick={anlatim.degistir} data-testid="mini-oynat" aria-label={anlatim.caliyor ? tt('Duraklat') : tt('Dinle')}
              style={{ width: 36, height: 36, flexShrink: 0, borderRadius: 12, border: 'none', display: 'grid', placeItems: 'center', background: r.altin, color: r.derinKoyu, cursor: 'pointer' }}>
              {anlatim.caliyor ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {!dar && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 12px', borderRadius: 999, background: r.kart, border: `1px solid ${r.kenar}`, fontSize: 11.5, color: r.ikinci }}>
                <Sparkles size={12} color={r.altinYazi} /> {tt('Asr-ı Saadet Yolculuğu')}
              </span>
            )}
            <button type="button" onClick={() => setTest(true)} data-testid="perde-tefekkuru"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 12px', borderRadius: 999, background: r.kart, border: `1px solid ${alfa(r.altin, 0.45)}`, color: r.altinYazi, fontSize: 12, fontWeight: 800, cursor: 'pointer', whiteSpace: 'nowrap' }}>
              <Award size={14} /> {tt('Perde Tefekkürü')} <span style={{ opacity: 0.75, fontWeight: 700 }}>{tt("+50 XP")}</span>
            </button>
          </div>
        )}
      </div>
      {miniOynatici && (
        <div style={{ height: 2, background: alfa(r.altin, 0.15) }}>
          <div style={{ height: '100%', width: `${anlatim.oran * 100}%`, background: r.altin, transition: 'width .2s linear' }} />
        </div>
      )}
    </div>
  );

  // ─── Başlık ───
  const baslik = (
    <section className="gir-yukari" style={{ '--s': 0, display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12 }}>
      <div style={{ minWidth: 0, maxWidth: 680 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 10.5, fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', color: r.vurgu, marginBottom: 6 }}>
          <Compass size={14} /> <span>{tt('Nübüvvet Tarihi · Nüzul Ayetleri & Sesli Siyer')}</span>
        </div>
        <h1 style={{ margin: 0, fontFamily: "'Playfair Display', serif", fontSize: dar ? 34 : 42, lineHeight: 1.05, fontWeight: 700, color: r.altinYazi, letterSpacing: '-0.01em' }}>{tt('Siyer-i Nebî')}</h1>
        <p style={{ margin: '8px 0 0', fontSize: 13.5, lineHeight: 1.6, color: r.ikinci }}>
          {tt('Kutlu doğumdan Veda Hutbesi’ne; dönemin şartları, sahneyle ilişkili ayetler ve sesli anlatımla Asr-ı Saadet’e yolculuk.')}
        </p>
        {lang && lang !== 'tr' && <p style={{ margin: '6px 0 0', fontSize: 12, color: r.soluk }}>{tt('Siyer anlatımı şimdilik Türkçedir.')}</p>}
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '8px 13px', borderRadius: 13, background: r.kart, border: `1px solid ${r.kenar}`, fontSize: 12, color: r.ikinci }}>
          <Layers size={15} color={r.altinYazi} /> {tt('Aktif Dönem')}: <strong style={{ color: r.metin }}>{pi + 1} / {PERDELER.length}</strong>
        </span>
        <span data-testid="siyer-ilerleme" style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '8px 13px', borderRadius: 13, background: r.kart, border: `1px solid ${r.kenar}`, fontSize: 12, color: r.ikinci }}>
          <CheckCircle2 size={15} color={r.vurgu} /> {tt('Okunan')}: <strong style={{ color: r.metin }}>{toplamOkunan} / {TUM_SAHNELER.length}</strong>
        </span>
      </div>
    </section>
  );

  // ─── Kaldığın yer ───
  const devam = !secim && sonX && (
    <button type="button" onClick={() => sahneAc(sonX.perde, sonX.sahne)} data-testid="siyer-devam" className="gir-yukari"
      style={{ '--s': 1, width: '100%', textAlign: 'start', display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', borderRadius: 18, cursor: 'pointer', background: r.kart, border: `1px solid ${alfa(r.altin, 0.35)}`, color: r.metin }}>
      <span style={{ width: 40, height: 40, borderRadius: 12, flexShrink: 0, display: 'grid', placeItems: 'center', background: r.derin, color: r.altinParlak }}><Play size={17} fill="currentColor" /></span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: 'block', fontSize: 10.5, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: r.altinYazi }}>{tt('Kaldığın yer')} · {sonX.perde.no}</span>
        <span dir="auto" style={{ display: 'block', marginTop: 2, fontFamily: "'Playfair Display', serif", fontSize: 15, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{sonX.sahne.baslik}</span>
      </span>
      <ChevronRight size={18} color={r.soluk} />
    </button>
  );

  // ─── Perde seçici ───
  const perdeSecici = (
    <div ref={perdeSerit} className="syr-yatay gir-yukari" data-testid="perde-secici" style={{ '--s': 2, display: 'flex', gap: 12, overflowX: 'auto', padding: '6px 16px 26px', margin: dar ? '0 -16px -14px' : '0 -16px -14px', scrollSnapType: 'x proximity', scrollPaddingInline: 16 }}>
      {PERDELER.map((p) => {
        const sec = p.id === perde.id;
        const okn = p.sahneler.filter((s) => okunan[anahtar(p.id, s.id)]).length;
        return (
          <button key={p.id} type="button" data-perde={p.id} data-testid={`perde-${p.id}`} onClick={() => { setPerdeId(p.id); if (secim && p.id !== secim.perde.id) navigate('/siyer', { replace: true }); }}
            style={{
              position: 'relative', flexShrink: 0, width: dar ? 232 : 250, minHeight: 142, textAlign: 'start', padding: 14, borderRadius: 20, cursor: 'pointer', scrollSnapAlign: 'center', overflow: 'hidden',
              display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 8,
              background: sec ? `linear-gradient(150deg, ${r.derinAcik}, ${r.derin} 60%, ${r.derinKoyu})` : r.kart,
              border: `1px solid ${sec ? r.altin : r.kenar}`,
              boxShadow: sec ? `0 0 0 1px ${alfa(r.altin, 0.35)}, ${r.hale}` : 'none',
              color: sec ? r.derinYazi : r.metin,
              transition: 'background .3s, border-color .3s, box-shadow .3s',
            }}>
            <span style={{ position: 'absolute', right: 10, top: 34, opacity: sec ? 0.9 : 0.5, color: sec ? r.altinParlak : r.altinYazi }}><Amblem tur={p.amblem} boy={38} /></span>
            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <span style={{ flexShrink: 0, whiteSpace: 'nowrap', fontSize: 10, fontWeight: 800, letterSpacing: '0.12em', padding: '3px 8px', borderRadius: 7, background: sec ? r.altin : r.derin, color: sec ? r.derinKoyu : r.altinParlak }}>{p.no}</span>
              <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 10.5, fontFamily: 'ui-monospace, Menlo, monospace', color: sec ? r.derinSoluk : r.soluk }}>{p.donem}</span>
            </span>
            <span dir="auto" style={{ paddingInlineEnd: 40 }}>
              <span style={{ display: 'block', fontFamily: "'Playfair Display', serif", fontSize: 15.5, fontWeight: 700, lineHeight: 1.25, color: sec ? '#fff' : r.metin }}>{p.baslik}</span>
              <span style={{ display: 'block', marginTop: 3, fontSize: 11.5, color: sec ? r.derinSoluk : r.ikinci, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.altBaslik}</span>
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ flex: 1, height: 4, borderRadius: 4, background: sec ? alfa('#fff', 0.12) : alfa(r.metin, 0.08), overflow: 'hidden' }}>
                <span style={{ display: 'block', height: '100%', width: `${(okn / p.sahneler.length) * 100}%`, background: sec ? r.altin : r.vurgu, borderRadius: 4 }} />
              </span>
              <span style={{ fontSize: 10.5, fontWeight: 700, color: sec ? r.derinSoluk : r.soluk }}>{okn}/{p.sahneler.length}</span>
            </span>
          </button>
        );
      })}
    </div>
  );

  // ─── Dönemin Ruhu ───
  const donemSeridi = (
    <motion.section key={perde.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}
      className="syr-geo" data-testid="donem-ruhu"
      style={{ ...geoDoku(r), position: 'relative', overflow: 'hidden', borderRadius: 22, padding: dar ? 16 : 20, backgroundColor: r.derin, border: `1px solid ${r.derinKenar}`, color: r.derinYazi, display: 'flex', flexDirection: genis ? 'row' : 'column', gap: 14, alignItems: genis ? 'center' : 'stretch', justifyContent: 'space-between' }}>
      <div dir="auto" lang="tr" style={{ minWidth: 0, maxWidth: 760 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 6 }}>
          <span style={{ padding: '3px 10px', borderRadius: 999, fontSize: 11, fontWeight: 800, background: alfa(r.derinVurgu, 0.16), color: r.derinVurgu, border: `1px solid ${alfa(r.derinVurgu, 0.35)}` }}>{perde.no}</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: r.altinParlak }}>{perde.donem} · {perde.iklim}</span>
        </div>
        <h2 style={{ margin: 0, fontFamily: "'Playfair Display', serif", fontSize: dar ? 21 : 25, lineHeight: 1.25, color: '#fff' }}>{perde.baslik} — {perde.altBaslik}</h2>
        <p style={{ margin: '6px 0 0', fontSize: 13, lineHeight: 1.65, color: r.derinSoluk }}>{perde.ruh}</p>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', flexDirection: genis ? 'column' : 'row', gap: 7, flexShrink: 0 }}>
        {perde.sartlar.map((c) => (
          <span key={c} style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '5px 11px', borderRadius: 10, background: alfa('#000', 0.28), border: `1px solid ${r.derinCizgi}`, fontSize: 11.5, color: r.derinYazi }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: r.altin }} /> {c}
          </span>
        ))}
      </div>
    </motion.section>
  );

  // ─── Sahne listesi ───
  const sahneListesi = (
    <div data-testid="sahne-listesi" style={{ background: r.kart, border: `1px solid ${r.kenar}`, borderRadius: 22, padding: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 4px 11px', marginBottom: 10, borderBottom: `1px solid ${r.kenar}` }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 11.5, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: r.metin }}><Film size={15} color={r.altinYazi} /> {tt('Perdenin Sahneleri')}</span>
        <span style={{ fontSize: 11.5, fontWeight: 700, color: r.altinYazi }}>{perde.sahneler.length} {tt('Sahne')}</span>
      </div>
      <div style={{ display: 'grid', gap: 9 }}>
        {perde.sahneler.map((s, i) => {
          const sec = aktif && aktif.sahne === s && genis;
          const okn = !!okunan[anahtar(perde.id, s.id)];
          const kyt = kayitli.includes(anahtar(perde.id, s.id));
          const tam = s.tur === 'tam';
          return (
            <motion.button key={s.id} type="button" data-testid={`sahne-${s.id}`} onClick={() => sahneAc(perde, s)}
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: Math.min(i, 8) * 0.035 }}
              style={{ position: 'relative', overflow: 'hidden', textAlign: 'start', width: '100%', padding: '12px 13px', borderRadius: 16, cursor: 'pointer',
                background: sec ? r.derin : (tam ? alfa(r.altin, r.k ? 0.06 : 0.07) : 'transparent'),
                border: `1px solid ${sec ? alfa(r.altin, 0.8) : (tam ? alfa(r.altin, 0.28) : r.kenar)}`,
                color: sec ? r.derinYazi : r.metin }}>
              {sec && <span style={{ position: 'absolute', insetInlineStart: 0, top: 0, bottom: 0, width: 4, background: r.altin }} />}
              <span style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
                <span style={{ minWidth: 0 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: sec ? r.altinParlak : r.soluk }}>
                    {sahneEtiketi(i, s, tt)}
                    {!tam && <span style={{ padding: '1px 6px', borderRadius: 5, background: sec ? alfa('#fff', 0.1) : alfa(r.metin, 0.07), letterSpacing: 0, textTransform: 'none', fontWeight: 700 }}>{tt('Kısa')}</span>}
                  </span>
                  <span dir="auto" style={{ display: 'block', marginTop: 4, fontFamily: "'Playfair Display', serif", fontSize: 15, fontWeight: 700, lineHeight: 1.3 }}>{s.baslik}</span>
                </span>
                <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, flexShrink: 0 }}>
                  <span style={{ width: 30, height: 30, borderRadius: 10, display: 'grid', placeItems: 'center', background: sec ? alfa(r.altin, 0.2) : (tam ? r.derin : alfa(r.metin, 0.06)), color: sec || tam ? r.altinParlak : r.soluk }}>
                    {okn ? <CheckCircle2 size={15} /> : <Headphones size={14} />}
                  </span>
                  {kyt && <Bookmark size={13} fill={r.altin} color={r.altin} />}
                </span>
              </span>
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 9, paddingTop: 8, borderTop: `1px solid ${sec ? r.derinCizgi : r.kenar}`, fontSize: 11, color: sec ? r.derinSoluk : r.ikinci }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}><MapPin size={12} color={sec ? r.derinVurgu : r.vurgu} style={{ flexShrink: 0 }} /> {s.yer || s.tarih}</span>
                <span style={{ fontFamily: 'ui-monospace, Menlo, monospace', fontWeight: 700, color: sec ? r.altinParlak : r.altinYazi, flexShrink: 0 }}>{s.ses ? '' : '≈ '}{sureYaz(tahminiSure(s))}</span>
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );

  // ─── Perdenin ayetleri ───
  const ayetliler = perde.sahneler.filter((s) => s.ayet);
  const perdeAyetleri = ayetliler.length > 0 && (
    <div style={{ background: r.kart, border: `1px solid ${r.kenar}`, borderRadius: 20, padding: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 800, color: r.altinYazi, marginBottom: 8 }}>
        <BookOpenCheck size={16} /> {genis && aktif && aktif.sahne.ayet ? tt('Bu Sahnedeki Vahiy Bağlamı') : tt('Perdenin Ayetleri')}
      </div>
      {genis && aktif && aktif.sahne.ayet ? (
        <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.6, color: r.ikinci }}>{aktif.sahne.baglam || aktif.sahne.ayet.nuzul}</p>
      ) : (
        <div style={{ display: 'grid', gap: 7 }}>
          {ayetliler.map((s) => (
            <button key={s.id} type="button" onClick={() => sahneAc(perde, s)}
              style={{ textAlign: 'start', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '9px 11px', borderRadius: 13, border: `1px solid ${r.kenar}`, background: 'transparent', color: r.metin, cursor: 'pointer' }}>
              <span style={{ minWidth: 0 }}>
                <span style={{ display: 'block', fontSize: 13, fontWeight: 700 }}>{ayetEtiketi(s.ayet, tt)}</span>
                <span style={{ display: 'block', fontSize: 11.5, color: r.ikinci, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{tt(ILISKI[s.ayet.iliski].baslik)} · {s.baslik}</span>
              </span>
              <ChevronRight size={16} color={r.soluk} style={{ flexShrink: 0 }} />
            </button>
          ))}
        </div>
      )}
    </div>
  );

  // ─── Okuma kartı (stüdyo + parşömen) ───
  const okumaAlani = aktif && (
    <div ref={okumaKarti} data-testid="okuma-karti" style={{ borderRadius: dar ? 24 : 28, overflow: 'hidden', border: `1px solid ${alfa(r.altin, 0.38)}`, boxShadow: r.hale, scrollMarginTop: 70 }}>
      <div ref={studyo}>
        <SesOdasi r={r} sahne={aktif.sahne} anlatim={anlatim} ney={ney} onNey={neyDegistir} onTamEkran={() => setTamEkran(true)} tt={tt} dar={dar} />
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={aktif.perde.id + aktif.sahne.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.28 }}>
          <SahneOkuma
            r={r} perde={aktif.perde} sahne={aktif.sahne} si={aktif.si} tt={tt} boy={boy} onBoy={boyDegistir}
            kayitli={kayitli.includes(anahtar(aktif.perde.id, aktif.sahne.id))} onKayit={kayitDegis}
            okundu={!!okunan[anahtar(aktif.perde.id, aktif.sahne.id)]} onSonaGeldi={okunduYap}
            onOnceki={() => git(-1)} onSonraki={() => git(1)} ilk={ilk} son={sonSahneMi} dar={dar}
            sonrakiBaslik={sonraki ? sonraki.sahne.baslik : ''}
          />
        </motion.div>
      </AnimatePresence>
    </div>
  );

  return (
    <div data-testid="siyer-page" style={{ minHeight: '100vh', background: r.zemin, color: r.metin, paddingBottom: 'calc(var(--alt-bosluk, 96px) + 24px)' }}>
      {ustCubuk}
      <div style={{ maxWidth: 1180, margin: '0 auto', padding: dar ? '18px 16px 0' : '26px 24px 0', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: dar ? 16 : 22 }}>
        {okumaEkrani ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12, color: r.ikinci, flexWrap: 'wrap' }}>
              <span style={{ color: r.altinYazi }}><Amblem tur={aktif.perde.amblem} boy={26} /></span>
              <span dir="auto"><strong style={{ color: r.metin }}>{aktif.perde.no}</strong> · {aktif.perde.baslik}</span>
              <span style={{ marginInlineStart: 'auto', fontFamily: 'ui-monospace, Menlo, monospace', color: r.soluk }}>{aktif.si + 1} / {aktif.perde.sahneler.length}</span>
            </div>
            {okumaAlani}
          </>
        ) : (
          <>
            {baslik}
            <SesliVitrin r={r} tt={tt} dar={dar} />
            {devam}
            {perdeSecici}
            {donemSeridi}
            {genis ? (
              <section style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 4fr) minmax(0, 8fr)', gap: 22, alignItems: 'start' }}>
                <aside style={{ display: 'grid', gap: 14 }}>{sahneListesi}{perdeAyetleri}</aside>
                {okumaAlani}
              </section>
            ) : (
              <>
                {sahneListesi}
                {perdeAyetleri}
              </>
            )}
          </>
        )}
      </div>

      <AnimatePresence>
        {tamEkran && aktif && (
          <DinlemeOdasi key="dinle" r={r} perde={aktif.perde} sahne={aktif.sahne} anlatim={anlatim} ney={ney} onNey={neyDegistir}
            onKapat={() => setTamEkran(false)} onOnceki={() => git(-1)} onSonraki={() => git(1)} ilk={ilk} tt={tt} />
        )}
        {test && <PerdeTesti key="test" r={r} perde={aktif ? aktif.perde : perde} user={user} tt={tt} onKapat={() => setTest(false)} />}
      </AnimatePresence>
    </div>
  );
}
