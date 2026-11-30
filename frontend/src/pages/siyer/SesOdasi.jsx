import { useTx } from '../../i18n';
import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Mic, Maximize2, Play, Pause, Music, SkipBack, SkipForward, X, Headphones, Rewind, FastForward } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ANLATICI, sureYaz } from '../../data/siyer/perdeler';
import { paketBul } from '../../services/paketler';
import NuzulBlogu from './NuzulBlogu';
import { alfa } from '../../styles/renk';

// 🎧 SESLİ SİYER ODASI — oynat/duraklat, dokunup sürüklenebilen ses dalgası, hız, fon ney.
//   Dalga yalnız transform ile oynar (60 fps); duraklatınca durulur.

export function Dalga({ r, oran, caliyor, adet = 36, yukseklik = 34, onSar, bos, dolu, testId }) {
  const tt = useTx();
  const kutu = useRef(null);
  const surukle = useRef(false);
  const hesapla = (e) => {
    const el = kutu.current;
    if (!el || !onSar) return;
    const b = el.getBoundingClientRect();
    const x = (e.clientX ?? 0) - b.left;
    const o = Math.max(0, Math.min(1, x / b.width));
    onSar(document.documentElement.dir === 'rtl' ? 1 - o : o);
  };
  return (
    <div
      ref={kutu}
      data-testid={testId}
      role="slider"
      aria-label={tt("İlerleme")}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(oran * 100)}
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') onSar && onSar(Math.min(1, oran + 0.05)); if (e.key === 'ArrowLeft') onSar && onSar(Math.max(0, oran - 0.05)); }}
      onPointerDown={(e) => { surukle.current = true; try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* */ } }}
      onPointerUp={(e) => { if (surukle.current) hesapla(e); surukle.current = false; }}
      onPointerCancel={() => { surukle.current = false; }}
      style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: yukseklik, padding: '4px 8px', borderRadius: 12, background: alfa('#000', 0.22), border: `1px solid ${r.derinCizgi}`, cursor: onSar ? 'pointer' : 'default', touchAction: 'none' }}
    >
      {Array.from({ length: adet }, (_, i) => {
        const n = i + 1;
        const h = 26 + ((n * 23) % 72);
        const gecti = n / adet <= oran + 0.0001;
        return (
          <span
            key={n}
            className={`syr-dalga${caliyor ? '' : ' dur'}`}
            style={{ flex: 1, height: `${h}%`, borderRadius: 999, background: gecti ? (dolu || r.altin) : (bos || alfa('#FFFFFF', 0.16)), animationDelay: `${(n * 0.05).toFixed(2)}s`, transition: 'background-color .2s' }}
          />
        );
      })}
    </div>
  );
}

function OynatDugmesi({ r, caliyor, onClick, boy = 56, yuvarlak = false, devre }) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.94 }}
      onClick={onClick}
      disabled={devre}
      data-testid="siyer-oynat"
      aria-label={caliyor ? 'Duraklat' : 'Dinle'}
      style={{ width: boy, height: boy, flexShrink: 0, borderRadius: yuvarlak ? '50%' : 18, border: 'none', cursor: devre ? 'not-allowed' : 'pointer', opacity: devre ? 0.45 : 1, display: 'grid', placeItems: 'center', color: r.derinKoyu, background: `linear-gradient(140deg, ${r.altinParlak}, ${r.altin})`, boxShadow: `0 12px 30px -10px ${alfa(r.altin, 0.6)}` }}
    >
      {caliyor ? <Pause size={boy * 0.42} fill="currentColor" /> : <Play size={boy * 0.42} fill="currentColor" style={{ marginLeft: boy * 0.05 }} />}
    </motion.button>
  );
}

function KucukDugme({ r, aktif, onClick, children, testId, title }) {
  return (
    <button type="button" onClick={onClick} data-testid={testId} title={title}
      style={{ height: 34, padding: '0 11px', borderRadius: 11, display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap', background: aktif ? alfa(r.derinVurgu, 0.18) : alfa('#000', 0.22), color: aktif ? r.derinVurgu : r.derinSoluk, border: `1px solid ${aktif ? alfa(r.derinVurgu, 0.5) : r.derinCizgi}` }}>
      {children}
    </button>
  );
}

function anlaticiYazisi(anlatim, tt) {
  if (anlatim.kip === 'kayit') return <>{tt('Anlatıcı')}: <strong style={{ color: '#fff' }}>{ANLATICI}</strong></>;
  if (anlatim.kip === 'cihaz') return <>{tt('Anlatım')}: <strong style={{ color: '#fff' }}>{tt('cihaz sesi')}</strong></>;
  return tt('Bu cihaz sesli okumayı desteklemiyor');
}

/** Kayıt var ama herkese açılmadı ve paket kapalı: "Samet'in sesiyle erken dinle · 350 puanda". */
function ErkenDinleCip({ r, tt, bilgi }) {
  const navigate = useNavigate();
  const p = bilgi.paket ? paketBul(bilgi.paket) : null;
  return (
    <button type="button" onClick={() => navigate('/odul#paketler')} data-testid="erken-dinle"
      style={{ border: `1px dashed ${alfa(r.altin, 0.6)}`, background: alfa(r.altin, 0.1), color: r.altinParlak, borderRadius: 9, padding: '3px 8px', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}>
      🔒 {tt('Ses kaydını erken dinle')}{p ? ` · ${p.esik} ${tt('puanda')}` : ''}
    </button>
  );
}

export default function SesOdasi({ r, sahne, anlatim, ney, onNey, onTamEkran, tt, dar }) {
  const zaman = `${anlatim.kip === 'cihaz' ? '≈ ' : ''}${sureYaz(anlatim.an)} / ${sureYaz(anlatim.sure)}`;
  return (
    <div data-testid="ses-odasi" style={{ position: 'relative', padding: dar ? '16px 16px 14px' : '20px 22px 18px', background: `linear-gradient(90deg, ${r.derinKoyu}, ${r.derin} 50%, ${r.derinKoyu})`, borderBottom: `1px solid ${r.derinKenar}`, color: r.derinYazi }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flexWrap: 'wrap' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 9px', borderRadius: 8, background: alfa(r.altin, 0.15), border: `1px solid ${alfa(r.altin, 0.32)}`, color: r.altinParlak, fontSize: 10.5, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
            <Mic size={12} /> {tt('Sesli Siyer Odası')}
          </span>
          <span style={{ fontSize: 12, color: r.derinSoluk }}>{anlaticiYazisi(anlatim, tt)}</span>
        </div>
        <button type="button" onClick={onTamEkran} data-testid="tam-ekran-dinle" aria-label={tt('Tam Ekran Dinleme')}
          style={{ height: 32, padding: dar ? '0 9px' : '0 12px', borderRadius: 11, display: 'inline-flex', alignItems: 'center', gap: 6, background: alfa('#000', 0.25), border: `1px solid ${alfa(r.altin, 0.4)}`, color: r.altinParlak, fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
          <Maximize2 size={14} /> {!dar && tt('Tam Ekran Dinleme')}
        </button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <OynatDugmesi r={r} caliyor={anlatim.caliyor} onClick={anlatim.degistir} devre={anlatim.kip === 'yok'} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8, marginBottom: 6 }}>
            <span dir="auto" style={{ fontSize: 12.5, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{sahne.baslik}</span>
            <span data-testid="siyer-zaman" style={{ fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 11.5, fontWeight: 700, color: r.altinParlak, flexShrink: 0 }}>{zaman}</span>
          </div>
          <Dalga r={r} oran={anlatim.oran} caliyor={anlatim.caliyor} adet={dar ? 30 : 40} onSar={anlatim.sar} testId="siyer-dalga" />
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 11, color: r.derinSoluk, minWidth: 0 }}>
          {anlatim.hata ? tt(anlatim.hata)
            : anlatim.kayitBilgi && anlatim.kayitBilgi.durum === 'erken-kilitli' ? <ErkenDinleCip r={r} tt={tt} bilgi={anlatim.kayitBilgi} />
              : anlatim.kayitBilgi && anlatim.kayitBilgi.durum === 'erken-acik' ? `✦ ${tt('Erken dinleyici: bu kayıt henüz herkese açılmadı.')}`
                : anlatim.kip === 'cihaz' ? tt('Sesli anlatım kaydı hazırlanıyor; şimdilik cihaz sesiyle.') : ''}
        </span>
        <div style={{ display: 'flex', gap: 8, marginInlineStart: 'auto' }}>
          <KucukDugme r={r} aktif={ney} onClick={onNey} testId="fon-ney" title={tt('Anlatım sırasında arka planda hafif ney sesi')}>
            <Music size={13} /> {ney ? tt('Fon Ney: Açık') : tt('Fon Ney: Kapalı')}
          </KucukDugme>
          <KucukDugme r={r} onClick={anlatim.hizDongu} testId="siyer-hiz" title={tt('Okuma hızı')}>
            <span style={{ fontFamily: 'ui-monospace, Menlo, monospace', color: r.altinParlak }}>{anlatim.hiz}x</span>
          </KucukDugme>
        </div>
      </div>
    </div>
  );
}

/** Tam ekran dinleme odası: büyük oynatıcı, okunan cümle ve sahnenin ayeti. */
export function DinlemeOdasi({ r, perde, sahne, anlatim, ney, onNey, onKapat, onOnceki, onSonraki, ilk, tt }) {
  const ref = useRef({ onKapat, anlatim });
  ref.current = { onKapat, anlatim };
  useEffect(() => {
    const k = (e) => {
      if (e.key === 'Escape') ref.current.onKapat();
      if (e.key === ' ') { e.preventDefault(); ref.current.anlatim.degistir(); }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);

  const yuvarlak = { width: 48, height: 48, borderRadius: '50%', display: 'grid', placeItems: 'center', background: alfa('#FFFFFF', 0.06), border: `1px solid ${r.derinCizgi}`, color: r.derinYazi, cursor: 'pointer' };
  return (
    <motion.div
      data-testid="dinleme-odasi"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
      style={{ position: 'fixed', inset: 0, zIndex: 300, background: alfa(r.derinKoyu, 0.96), backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)', overflowY: 'auto', padding: 'max(16px, env(safe-area-inset-top)) 16px max(24px, env(safe-area-inset-bottom))', color: r.derinYazi }}
    >
      <motion.div initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        style={{ position: 'relative', maxWidth: 620, margin: '0 auto', borderRadius: 28, padding: '26px 20px 22px', background: `linear-gradient(180deg, ${r.derinAcik}, ${r.derin} 55%, ${r.derinKoyu})`, border: `1px solid ${alfa(r.altin, 0.4)}`, boxShadow: r.hale }}>
        <button type="button" onClick={onKapat} aria-label={tt('Kapat')} data-testid="dinleme-kapat"
          style={{ position: 'absolute', top: 14, right: 14, ...yuvarlak, width: 40, height: 40 }}><X size={18} /></button>

        <div style={{ textAlign: 'center', padding: '6px 26px 0' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 11px', borderRadius: 999, background: alfa(r.altin, 0.15), border: `1px solid ${alfa(r.altin, 0.3)}`, color: r.altinParlak, fontSize: 10.5, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            <Headphones size={13} /> {tt('Dinleme Odası')} · {anlatim.kip === 'kayit' ? ANLATICI : tt('cihaz sesi')}
          </span>
          <p style={{ margin: '10px 0 4px', fontSize: 12, fontWeight: 700, color: r.derinVurgu }}>{perde.no} · {perde.baslik}</p>
          <h2 dir="auto" style={{ margin: 0, fontFamily: "'Playfair Display', serif", fontSize: 24, lineHeight: 1.25, color: '#fff' }}>{sahne.baslik}</h2>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, margin: '24px 0 18px' }}>
          <button type="button" onClick={onOnceki} disabled={ilk} aria-label={tt('Önceki Sahne')} style={{ ...yuvarlak, opacity: ilk ? 0.35 : 1 }}><SkipBack size={19} /></button>
          <button type="button" onClick={() => anlatim.adim(-1)} aria-label={tt('Geri')} style={{ ...yuvarlak, width: 40, height: 40 }}><Rewind size={16} /></button>
          <OynatDugmesi r={r} caliyor={anlatim.caliyor} onClick={anlatim.degistir} boy={78} yuvarlak devre={anlatim.kip === 'yok'} />
          <button type="button" onClick={() => anlatim.adim(1)} aria-label={tt('İleri')} style={{ ...yuvarlak, width: 40, height: 40 }}><FastForward size={16} /></button>
          <button type="button" onClick={onSonraki} aria-label={tt('Sonraki Sahne')} style={yuvarlak}><SkipForward size={19} /></button>
        </div>

        <Dalga r={r} oran={anlatim.oran} caliyor={anlatim.caliyor} adet={44} yukseklik={50} onSar={anlatim.sar} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8, fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 12, color: r.derinSoluk }}>
          <span>{anlatim.kip === 'cihaz' ? '≈ ' : ''}{sureYaz(anlatim.an)}</span>
          <span style={{ display: 'flex', gap: 14 }}>
            <button type="button" onClick={onNey} style={{ background: 'none', border: 'none', cursor: 'pointer', color: ney ? r.derinVurgu : r.derinSoluk, fontSize: 12, fontWeight: 700, fontFamily: 'inherit' }}>{ney ? `♪ ${tt('Fon Ney: Açık')}` : tt('Fon Ney: Kapalı')}</button>
            <button type="button" onClick={anlatim.hizDongu} style={{ background: 'none', border: 'none', cursor: 'pointer', color: r.altinParlak, fontSize: 12, fontWeight: 800, fontFamily: 'inherit' }}>{anlatim.hiz}x</button>
          </span>
          <span>{sureYaz(anlatim.sure)}</span>
        </div>

        {anlatim.kip === 'cihaz' && anlatim.cumle && (
          <motion.p key={anlatim.indis} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}
            data-testid="okunan-cumle" dir="auto"
            style={{ margin: '20px 4px 0', minHeight: 66, textAlign: 'center', fontFamily: "'Playfair Display', var(--font-okuma), serif", fontStyle: 'italic', fontSize: 16, lineHeight: 1.6, color: alfa('#FFFFFF', 0.9) }}>
            {anlatim.cumle}
          </motion.p>
        )}

        {sahne.ayet && (
          <div style={{ marginTop: 20 }}>
            <NuzulBlogu r={r} ayet={sahne.ayet} tt={tt} kompakt />
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
