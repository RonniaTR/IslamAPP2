import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Volume2, VolumeX, Music } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { useLang } from '../../contexts/LangContext';
import { useTx } from '../../i18n';
import ambient from '../../services/ambient';
import { donusPalette, PHASE_COLORS, alpha } from '../../donus/palette';
import { getReturnDay, getTodayPhase, isReturnMode, enableReturnMode, LAST_DAY } from '../../services/returnEngine';
import GateAnimation from './GateAnimation';
import KapiVideosu from './KapiVideosu';
import '../fx/fx.css';
import PhaseScene from './PhaseScene';
import { useAuth } from '../../contexts/AuthContext';
import { syncDonus } from '../../services/donusSync';
import YolHaritasi, { YON_KEY } from './YolHaritasi';

// 🕯️ DÖNÜŞ ODASI KABUĞU
//
// Uygulamanın içinde AYRI BİR MOD. Kendi kabuğu var: alt menü yok, kendi
// üst çubuğu, kendi arka planı, kendi sesi. Ama tema uygulamanın temasıdır
// — ana menüden Koyu/Aydınlık/Zümrüt değiştirildiğinde burası da değişir.
//
// Çıkış her ekranda tek dokunuş uzakta: kimse burada kilitli kalmaz.

const AMB_KEY = 'donus_ambient';
const GATE_KEY = 'donus_gate_seen';

/** Yükselen nur zerreleri — odanın "canlı" hissi. */
function Aura({ p }) {
  const dots = useMemo(() => Array.from({ length: 18 }, (_, i) => ({
    left: (i * 137.508) % 100,
    size: 2 + ((i * 7) % 4),
    dur: 9 + ((i * 3) % 8),
    delay: (i % 9) * 1.1,
    drift: ((i % 5) - 2) * 14,
  })), []);
  return (
    <div className="fixed inset-0 overflow-hidden" aria-hidden style={{ zIndex: 0, pointerEvents: 'none', touchAction: 'none' }}>
      {/* Üstten inen yumuşak ışık huzmesi */}
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 rounded-full"
        style={{
          width: 460, height: 460,
          background: `radial-gradient(circle, ${alpha(p.accentGlow, p.isLight ? 0.18 : 0.22)} 0%, transparent 68%)`,
          filter: 'blur(14px)',
        }} />
      {dots.map((d, i) => (
        <motion.span key={i} className="absolute rounded-full"
          style={{
            left: `${d.left}%`, bottom: -12, width: d.size, height: d.size,
            background: p.accentGlow,
            boxShadow: `0 0 ${d.size * 3}px ${alpha(p.accentGlow, 0.9)}`,
            opacity: p.isLight ? 0.5 : 0.75,
          }}
          animate={{ y: [-10, -640], x: [0, d.drift, 0], opacity: [0, 0.9, 0] }}
          transition={{ duration: d.dur, delay: d.delay, repeat: Infinity, ease: 'linear' }} />
      ))}
    </div>
  );
}

/** Ses kumandası — uygulamanın mevcut ambient servisini birebir kullanır. */
function AmbientDock({ p }) {
  const tt = useTx();
  const [state, setState] = useState(() => ambient.getState());
  const [open, setOpen] = useState(false);

  useEffect(() => ambient.subscribe(setState), []);

  return (
    <div className="relative">
      <button
        onClick={() => { if (state.playing) setOpen(o => !o); else { ambient.start(); setOpen(true); } }}
        aria-label={tt('Arka plan sesi')}
        className="w-9 h-9 rounded-xl flex items-center justify-center active:scale-90 transition-transform"
        style={{ background: p.cardTint, border: `1px solid ${p.borderSoft}` }}>
        {state.playing
          ? <Volume2 size={15} style={{ color: p.accent }} />
          : <VolumeX size={15} style={{ color: p.dim }} />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -8, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            className="absolute right-0 top-11 w-56 rounded-2xl p-3 z-30"
            style={{ background: p.card, border: `1px solid ${p.border}`, boxShadow: p.shadow, backdropFilter: 'blur(14px)' }}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-black flex items-center gap-1" style={{ color: p.accent }}>
                <Music size={11} /> {tt('Arka plan sesi')}
              </span>
              <button onClick={() => { ambient.stop(); setOpen(false); }}
                className="text-[9.5px] font-bold" style={{ color: p.dim }}>
                {tt('Kapat')}
              </button>
            </div>
            <div className="space-y-1">
              {ambient.TRACKS.map(tr => (
                <button key={tr.id} onClick={() => ambient.setTrack(tr.id)}
                  className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-start"
                  style={{
                    background: state.track === tr.id ? p.cardTint : 'transparent',
                    border: `1px solid ${state.track === tr.id ? p.border : 'transparent'}`,
                  }}>
                  <span className="text-sm">{tr.icon}</span>
                  <span className="text-[10.5px] font-bold flex-1 truncate"
                    style={{ color: state.track === tr.id ? p.accent : p.text }}>{tr.name}</span>
                </button>
              ))}
            </div>
            <input type="range" min="0" max="1" step="0.05" value={state.volume}
              onChange={(e) => ambient.setVolume(Number(e.target.value))}
              aria-label={tt('Ses seviyesi')}
              className="w-full mt-2.5 accent-current" style={{ color: p.accent }} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Odaya giriş: Türkçede "Kapı hep açıktı" filmi; film henüz olmayan dillerde kapı animasyonu. */
const FILM_DILLER = ['tr'];
function Kapi({ onDone }) {
  const { lang } = useLang();
  // Film/kapı oynarken odanın sayfalarını hazırla: ışıktan sonra boş ekran görünmesin
  useEffect(() => {
    import('../../pages/donus/DonusHome').catch(() => {});
    import('../../pages/donus/DonusDinle').catch(() => {});
  }, []);
  return FILM_DILLER.includes(lang) ? <KapiVideosu onDone={onDone} /> : <GateAnimation onDone={onDone} />;
}

export default function DonusShell() {
  const { theme } = useTheme();
  const { lang } = useLang();
  const tt = useTx();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [gate, setGate] = useState(false);
  const [scene, setScene] = useState(null); // { from, to } — evre geçiş sahnesi, eşikten ÖNCE oynar
  const [yon, setYon] = useState(() => { try { return isReturnMode() && localStorage.getItem(YON_KEY) !== '1'; } catch { return false; } });
  const [, tazele] = useState(0);
  const { user } = useAuth();

  const day = Math.min(getReturnDay(), LAST_DAY);
  const phase = getTodayPhase(day);
  const p = donusPalette(theme, PHASE_COLORS[phase.id]);
  const isRtl = lang === 'ar';

  // Eşik sahnesi: oturum başına bir kez
  useEffect(() => {
    let seen = true;
    try { seen = sessionStorage.getItem(GATE_KEY) === '1'; } catch { /* ignore */ }
    // Evre geçişi (Kapı → Temel → …): yeni evreye ilk girişte eşik yeni rengi ve makamıyla bir kez daha açılır.
    let lastPhase = phase.id;
    try { lastPhase = localStorage.getItem('donus_last_phase') || ''; localStorage.setItem('donus_last_phase', phase.id); } catch { /* ignore */ }
    if (lastPhase && lastPhase !== phase.id) setScene({ from: lastPhase, to: phase.id });
    else if (!seen) setGate(true);
    // Bulut yedeği: giriş yapmış kullanıcıda yol başka cihaza taşınabilsin (mektup hariç).
    syncDonus(user?.uid || user?.id).then((r) => { if (r === 'restored') window.location.reload(); });
  }, []);

  // Odaya girerken arka plan sesi — kullanıcı daha önce açtıysa hatırlanır.
  // Tarayıcılar dokunuşsuz ses başlatmaya izin vermez; ilk dokunuşta açılır.
  useEffect(() => {
    let want = false;
    try { want = localStorage.getItem(AMB_KEY) === '1'; } catch { /* ignore */ }
    if (!want) return;
    const kick = () => { ambient.start(); window.removeEventListener('pointerdown', kick); };
    window.addEventListener('pointerdown', kick, { once: true });
    return () => window.removeEventListener('pointerdown', kick);
  }, []);

  // Odadan çıkarken ses de sussun; tercih hatırlanır.
  useEffect(() => () => {
    try { localStorage.setItem(AMB_KEY, ambient.getState().playing ? '1' : '0'); } catch { /* ignore */ }
    ambient.stop();
  }, []);

  // Zemini temaya ve bölüm rengine eşitle (Desktop/Tablet tam uyum)
  useEffect(() => {
    const prev = document.body.style.background;
    document.body.style.background = p.isLight ? theme.bg : '#07120C';
    return () => { document.body.style.background = prev; };
  }, [theme.bg, p.isLight]);

  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  // Ana ekrandaki "Yol haritası", "Açılış filmi" ve baştan başlatma olayları
  useEffect(() => {
    const ac = () => setYon(true);
    const kapiAc = () => setGate(true);
    const yenile = () => tazele((x) => x + 1);
    window.addEventListener('donus-yon-ac', ac);
    window.addEventListener('donus-kapi-ac', kapiAc);
    window.addEventListener('donus-yenilendi', yenile);
    return () => {
      window.removeEventListener('donus-yon-ac', ac);
      window.removeEventListener('donus-kapi-ac', kapiAc);
      window.removeEventListener('donus-yenilendi', yenile);
    };
  }, []);

  const yonKapat = (hedef) => {
    try { localStorage.setItem(YON_KEY, '1'); } catch { /* ignore */ }
    setYon(false);
    if (hedef) navigate(hedef);
  };

  // İlk geliş: önce KAPI (umut veren üç cümle → kapı aralanır → selam), ardından YOL HARİTASI.
  if (!isReturnMode()) {
    return (
      <div className="fixed inset-0" style={{ background: '#050403' }}>
        <Kapi onDone={() => {
          enableReturnMode();
          try { sessionStorage.setItem(GATE_KEY, '1'); localStorage.setItem('donus_last_phase', phase.id); } catch { /* ignore */ }
          setGate(false);
          setScene(null);
          setYon(true);
          tazele((x) => x + 1);
        }} />
      </div>
    );
  }

  return (
    <div className={`min-h-screen w-full max-w-[540px] md:max-w-[840px] lg:max-w-[1020px] mx-auto relative transition-all duration-300 ${isRtl ? 'rtl' : 'ltr'}`}
      dir={isRtl ? 'rtl' : 'ltr'}
      style={{ background: p.bg, overflowY: 'auto', WebkitOverflowScrolling: 'touch', overflowX: 'hidden' }}
      data-testid="donus-shell">

      <AnimatePresence>
        {scene && <PhaseScene fromId={scene.from} toId={scene.to} onDone={() => { setScene(null); setGate(true); }} />}
      </AnimatePresence>

      <AnimatePresence>
        {gate && (
          <Kapi onDone={() => {
            try { sessionStorage.setItem(GATE_KEY, '1'); } catch { /* ignore */ }
            setGate(false);
          }} />
        )}
      </AnimatePresence>

      {/* Çıkış animasyonu yok: dinleme sahnesine geçerken (lazy yükleme sırasında) takılı kalmasın */}
      {yon && !gate && !scene && !pathname.startsWith('/donus/dinle') && (
        <YolHaritasi day={day} onDinle={() => yonKapat(`/donus/dinle/${day}`)} onKapat={() => yonKapat(null)} />
      )}

      <Aura p={p} />

      {/* ── Üst çubuk ── */}
      <div className="sticky top-0 z-20 px-4 py-3 flex items-center gap-2"
        style={{
          background: p.isLight ? alpha('#FFFFFF', 0.82) : alpha(theme.bg, 0.82),
          backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
          borderBottom: `1px solid ${p.borderSoft}`,
        }}>
        <button onClick={() => navigate('/yol')}
          className="w-9 h-9 rounded-xl flex items-center justify-center active:scale-90 transition-transform"
          style={{ background: p.cardTint, border: `1px solid ${p.borderSoft}` }}
          aria-label={tt('Uygulamaya dön')}>
          <X size={16} style={{ color: p.dim }} />
        </button>

        <button onClick={() => navigate('/donus')} className="flex-1 min-w-0 text-start active:opacity-70">
          <p className="text-[8.5px] font-black uppercase tracking-[0.32em]" style={{ color: p.accent }}>
            {tt('Dönüş Odası')}
          </p>
          <p className="text-[11px] font-black truncate" style={{ color: p.text }}>
            {phase.emoji} {tt(phase.name)} · {tt('Gün')} {day}/{LAST_DAY}
          </p>
        </button>

        <AmbientDock p={p} />
      </div>

      <div key={pathname} className="relative fx-giris" style={{ zIndex: 1, minHeight: 'calc(100vh - 180px)' }}>
        <Suspense fallback={null}>
          <Outlet />
        </Suspense>
      </div>

      {/* ── Çıkış ── */}
      <div className="px-5 pt-4 relative" style={{ zIndex: 1, paddingBottom: 'max(2.5rem, env(safe-area-inset-bottom, 10px))' }}>
        <button onClick={() => navigate('/yol')}
          className="w-full py-3 rounded-2xl text-[11.5px] font-black active:scale-97 transition-transform"
          style={{ background: p.cardTint, border: `1px solid ${p.borderSoft}`, color: p.dim }}>
          {tt('Uygulamaya dön')}
        </button>
      </div>
    </div>
  );
}
