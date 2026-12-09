import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Play, Pause, RotateCcw, RotateCw, AlignLeft, ChevronDown, Sparkles, Repeat, Moon, Gauge, Share2, Loader } from 'lucide-react';
import { useTx } from '../../i18n';
import KissaSahne from './KissaSahne';
import { kapakUrl } from '../../data/kissaGorsel';
import { KISSA_ANLATICI, konumOku, konumYaz, dinlendiIsaretle, useKissaTema } from './kissaTema';
import { hikmetKartiPaylas } from './hikmetKarti';

// 🎬 KISSA SİNEMASI — tam ekran dinleme sahnesi.
// Perde açılır, kamera odaktan geri çekilir; fare / telefon eğimiyle katmanlar ayrışır (derinlik).
// Kaldığın yerden devam · hız · uyku zamanlayıcı · döngü · metin · hikmet kartı paylaş.

const sureYaz = (s) => { const t = Math.max(0, Math.floor(s || 0)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
const HIZLAR = [1, 1.15, 1.3, 0.85];
const UYKU = [0, 5, 10, 15];

export default function KissaOynatici({ story, kayit, kategori, onKapat, onBitti, onDusun }) {
  const tt = useTx();
  const [tema] = useKissaTema();
  const ses = useRef(null);
  const zaman = useRef(0);
  const ray = useRef(null);
  const [caliyor, setCaliyor] = useState(false);
  const [an, setAn] = useState(0);
  const [sure, setSure] = useState(kayit?.sure || 0);
  const [bitti, setBitti] = useState(false);
  const [metin, setMetin] = useState(false);
  const [engel, setEngel] = useState(false);
  const [hiz, setHiz] = useState(0);
  const [uyku, setUyku] = useState(0);
  const [uykuKalan, setUykuKalan] = useState(0);
  const [dongu, setDongu] = useState(false);
  const [devam, setDevam] = useState(() => { const k = konumOku(story.id); return k > 5 && k < (kayit?.sure || 999) - 6 ? k : 0; });
  const [paylas, setPaylas] = useState('');
  const isaretlendi = useRef(false);

  const oynat = useCallback(() => { const a = ses.current; if (!a) return; if (a.ended || bitti) { a.currentTime = 0; setBitti(false); } a.volume = 1; a.play().then(() => setEngel(false)).catch(() => setEngel(true)); }, [bitti]);
  const durdur = useCallback(() => { ses.current?.pause(); }, []);
  const atla = useCallback((d) => { const a = ses.current; if (!a) return; a.currentTime = Math.max(0, Math.min((a.duration || sure) - 0.2, a.currentTime + d)); }, [sure]);
  const isaretle = useCallback(() => { if (isaretlendi.current) return; isaretlendi.current = true; dinlendiIsaretle(story.id); onBitti?.(); }, [story.id, onBitti]);

  // Açılış: kaldığın yerden başla, çal
  useEffect(() => {
    const a = ses.current; if (!a) return undefined;
    const bas = konumOku(story.id);
    const konumla = () => { if (bas > 5 && bas < (a.duration || 999) - 6) a.currentTime = bas; };
    if (a.readyState >= 1) konumla(); else a.addEventListener('loadedmetadata', konumla, { once: true });
    const t = setTimeout(() => { a.play().catch(() => setEngel(true)); }, 450);
    const g = setTimeout(() => setDevam(0), 6000);
    return () => { clearTimeout(t); clearTimeout(g); a.removeEventListener('loadedmetadata', konumla); if (!isaretlendi.current && a.currentTime > 3) konumYaz(story.id, a.currentTime); a.pause(); };
  }, [story.id]);

  // Zaman → kamera (ref) + ray (4 Hz) + konum kaydı
  useEffect(() => {
    const a = ses.current; if (!a) return undefined;
    let raf = 0; let sonYaz = 0; let sonKayit = 0;
    const dongu2 = (ts) => {
      const d = a.duration || sure || 1;
      zaman.current = a.currentTime / d;
      if (ray.current) ray.current.style.setProperty('--yuzde', `${(zaman.current * 100).toFixed(2)}%`);
      if (ts - sonYaz > 250) { sonYaz = ts; setAn(a.currentTime); }
      if (ts - sonKayit > 3000 && !isaretlendi.current) { sonKayit = ts; konumYaz(story.id, a.currentTime); }
      if (zaman.current > 0.97) isaretle();
      if (!a.paused) raf = requestAnimationFrame(dongu2);
    };
    const basla = () => { setCaliyor(true); cancelAnimationFrame(raf); raf = requestAnimationFrame(dongu2); };
    const dur = () => { setCaliyor(false); cancelAnimationFrame(raf); dongu2(performance.now() + 1000); };
    const meta = () => { if (a.duration && Number.isFinite(a.duration)) setSure(a.duration); };
    const son = () => { setCaliyor(false); setBitti(true); zaman.current = 1; isaretle(); };
    a.addEventListener('play', basla); a.addEventListener('pause', dur); a.addEventListener('seeked', dur);
    a.addEventListener('loadedmetadata', meta); a.addEventListener('ended', son);
    if (a.readyState >= 1) meta();
    return () => { cancelAnimationFrame(raf); a.removeEventListener('play', basla); a.removeEventListener('pause', dur); a.removeEventListener('seeked', dur); a.removeEventListener('loadedmetadata', meta); a.removeEventListener('ended', son); };
  }, [sure, story.id, isaretle]);

  useEffect(() => { if (ses.current) ses.current.playbackRate = HIZLAR[hiz]; }, [hiz]);
  useEffect(() => { if (ses.current) ses.current.loop = dongu; }, [dongu]);

  // Uyku zamanlayıcı: süre dolunca ses 4 saniyede kısılır ve durur
  useEffect(() => {
    const dk = UYKU[uyku]; if (!dk) { setUykuKalan(0); return undefined; }
    const bitis = Date.now() + dk * 60000;
    setUykuKalan(dk * 60);
    let kis = 0;
    const t = setInterval(() => {
      const kalan = Math.round((bitis - Date.now()) / 1000); setUykuKalan(Math.max(0, kalan));
      const a = ses.current; if (!a) return;
      if (kalan <= 4 && kalan > 0) a.volume = Math.max(0, kalan / 4);
      if (kalan <= 0 && !kis) { kis = 1; a.pause(); a.volume = 1; setUyku(0); clearInterval(t); }
    }, 1000);
    return () => clearInterval(t);
  }, [uyku]);

  // Kilit ekranı / bildirim denetimleri
  useEffect(() => {
    if (!('mediaSession' in navigator) || typeof window.MediaMetadata === 'undefined') return undefined;
    try {
      navigator.mediaSession.metadata = new window.MediaMetadata({ title: story.title, artist: KISSA_ANLATICI, album: tt('Kıssalar'), artwork: [{ src: kapakUrl(story.id), sizes: '480x640', type: 'image/webp' }] });
      navigator.mediaSession.setActionHandler('play', oynat);
      navigator.mediaSession.setActionHandler('pause', durdur);
      navigator.mediaSession.setActionHandler('seekbackward', () => atla(-10));
      navigator.mediaSession.setActionHandler('seekforward', () => atla(10));
    } catch { /* desteklenmiyor */ }
    return () => { try { ['play', 'pause', 'seekbackward', 'seekforward'].forEach((k) => navigator.mediaSession.setActionHandler(k, null)); navigator.mediaSession.metadata = null; } catch { /* yok */ } };
  }, [story, oynat, durdur, atla, tt]);

  // Klavye + arka plan kaydırma kilidi
  useEffect(() => {
    const tus = (e) => {
      if (e.key === 'Escape') { if (metin) setMetin(false); else onKapat(); }
      else if (e.key === ' ' && e.target === document.body) { e.preventDefault(); if (ses.current?.paused) oynat(); else durdur(); }
      else if (e.key === 'ArrowRight') atla(10); else if (e.key === 'ArrowLeft') atla(-10);
    };
    window.addEventListener('keydown', tus);
    const eski = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', tus); document.body.style.overflow = eski; };
  }, [metin, onKapat, oynat, durdur, atla]);

  const kartPaylas = async () => {
    setPaylas('yukleniyor');
    try { const r = await hikmetKartiPaylas(story, { anlatici: KISSA_ANLATICI, vurgu: tema.vurgu }); setPaylas(r); } catch { setPaylas('hata'); }
    setTimeout(() => setPaylas(''), 2600);
  };

  const yuzde = sure ? (an / sure) * 100 : 0;
  const kum = 'rgba(8,6,14,0.55)';
  const vurgu = tema.vurgu;
  const altinDugme = { background: `linear-gradient(145deg, #fff3d0, ${tema.id === 'gece' ? '#c7d2fe' : '#f2c66e'})`, color: '#1a1206' };

  return createPortal(
    <div className="kso" role="dialog" aria-modal="true" aria-label={story.title} data-testid="kissa-sinema">
      <audio ref={ses} src={kayit.url} preload="auto" playsInline />
      <KissaSahne id={story.id} mod="sinema" zamanRef={zaman} aktif={caliyor} tema={tema} egim className="kso-sahne" style={{ position: 'absolute', inset: 0 }} alt={story.title} />
      <div aria-hidden style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(7,6,11,0.55) 0%, rgba(7,6,11,0) 18%, rgba(7,6,11,0) 44%, rgba(7,6,11,0.74) 72%, rgba(7,6,11,0.95) 100%)', pointerEvents: 'none', zIndex: 2 }} />
      <div className="kso-bant ust" /><div className="kso-bant alt" /><div className="kso-perde" />

      {/* Üst çubuk */}
      <div style={{ position: 'relative', zIndex: 4, display: 'flex', alignItems: 'center', gap: 10, padding: 'max(14px, env(safe-area-inset-top)) 16px 0' }}>
        <button type="button" onClick={onKapat} aria-label={tt('Kapat')} style={{ width: 42, height: 42, borderRadius: 14, border: '1px solid rgba(255,255,255,0.18)', background: kum, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><X size={19} /></button>
        <span style={{ flex: 1, textAlign: 'center', fontSize: 11, fontWeight: 800, letterSpacing: 2.4, color: 'rgba(255,240,210,0.85)' }}>{tema.emoji} {tt('SESLİ KISSA')}</span>
        <button type="button" onClick={() => setMetin((m) => !m)} aria-label={tt('Metni göster')} aria-pressed={metin} style={{ height: 42, padding: '0 14px', borderRadius: 14, border: '1px solid rgba(255,255,255,0.18)', background: metin ? 'rgba(246,212,138,0.25)' : kum, color: '#fff', display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 800, cursor: 'pointer' }}><AlignLeft size={15} /> {tt('Metin')}</button>
      </div>

      {devam > 0 && (
        <div className="kso-yukari" style={{ '--g': '1.6s', position: 'relative', zIndex: 4, margin: '12px auto 0', display: 'flex', alignItems: 'center', gap: 10, padding: '8px 8px 8px 14px', borderRadius: 999, background: 'rgba(8,6,14,0.7)', border: '1px solid rgba(255,255,255,0.15)', fontSize: 12.5 }}>
          <span>{tt('Kaldığın yerden')} · {sureYaz(devam)}</span>
          <button type="button" onClick={() => { if (ses.current) ses.current.currentTime = 0; setDevam(0); }} style={{ padding: '5px 10px', borderRadius: 999, border: 0, background: 'rgba(255,255,255,0.14)', color: '#fff', fontWeight: 800, fontSize: 11.5, cursor: 'pointer' }}>{tt('Baştan')}</button>
        </div>
      )}

      <div style={{ flex: 1 }} />

      {/* Alt panel */}
      <div style={{ position: 'relative', zIndex: 4, padding: '0 22px calc(18px + env(safe-area-inset-bottom))', maxWidth: 640, width: '100%', margin: '0 auto' }}>
        <p className="kso-yukari" style={{ '--g': '1.2s', margin: 0, fontSize: 11, fontWeight: 800, letterSpacing: 2.2, color: vurgu, textTransform: 'uppercase' }}>{kategori}</p>
        <h2 className="kso-yukari" style={{ '--g': '1.35s', margin: '6px 0 4px', fontFamily: '"Fraunces", "Playfair Display", serif', fontSize: 'clamp(30px, 8vw, 44px)', fontWeight: 800, lineHeight: 1.05, color: '#fff8ea', textShadow: '0 2px 24px rgba(0,0,0,0.5)' }}>{story.title}</h2>
        <p className="kso-yukari" style={{ '--g': '1.5s', margin: 0, fontSize: 13, color: 'rgba(255,244,222,0.82)' }}>{tt('Anlatım: Melike Dursun')}</p>

        <div className="kso-yukari" style={{ '--g': '1.7s', marginTop: 16 }}>
          <input ref={ray} className="kso-ray" type="range" min={0} max={sure || 1} step={0.1} value={an} aria-label={tt('Konum')}
            onChange={(e) => { const v = Number(e.target.value); if (ses.current) ses.current.currentTime = v; setAn(v); }} style={{ '--yuzde': `${yuzde}%` }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: 'rgba(255,255,255,0.7)', fontVariantNumeric: 'tabular-nums', marginTop: 2 }}>
            <span>{sureYaz(an)}</span><span>-{sureYaz(sure - an)}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26, marginTop: 8 }}>
            <button type="button" onClick={() => atla(-10)} aria-label={tt('10 saniye geri')} style={dugme}><RotateCcw size={22} /><small style={kucuk}>10</small></button>
            <button type="button" onClick={() => (caliyor ? durdur() : oynat())} aria-label={caliyor ? tt('Duraklat') : tt('Dinle')} data-testid="sinema-oynat"
              style={{ width: 74, height: 74, borderRadius: '50%', border: 0, cursor: 'pointer', ...altinDugme, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: engel ? '0 0 0 10px rgba(246,212,138,0.25), 0 14px 34px -10px rgba(246,200,110,0.7)' : '0 14px 34px -10px rgba(246,200,110,0.7)', transition: 'box-shadow 0.3s' }}>
              {caliyor ? <Pause size={30} fill="currentColor" /> : <Play size={30} fill="currentColor" style={{ marginLeft: 4 }} />}
            </button>
            <button type="button" onClick={() => atla(10)} aria-label={tt('10 saniye ileri')} style={dugme}><RotateCw size={22} /><small style={kucuk}>10</small></button>
          </div>
          {/* Hız · Uyku · Döngü */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 14 }}>
            <button type="button" onClick={() => setHiz((h) => (h + 1) % HIZLAR.length)} aria-label={tt('Oynatma hızı')} data-testid="sinema-hiz" style={cip(hiz !== 0, vurgu)}><Gauge size={13} /> {HIZLAR[hiz]}×</button>
            <button type="button" onClick={() => setUyku((u) => (u + 1) % UYKU.length)} aria-label={tt('Uyku zamanlayıcı')} data-testid="sinema-uyku" style={cip(uyku !== 0, vurgu)}><Moon size={13} /> {uyku ? `${UYKU[uyku]} ${tt('dk')}${uykuKalan ? ` · ${sureYaz(uykuKalan)}` : ''}` : tt('Uyku')}</button>
            <button type="button" onClick={() => setDongu((d) => !d)} aria-pressed={dongu} aria-label={tt('Döngü')} style={cip(dongu, vurgu)}><Repeat size={13} /> {tt('Döngü')}</button>
          </div>
        </div>
      </div>

      {/* Bitiş kartı */}
      {bitti && !metin && (
        <div style={{ position: 'absolute', inset: 0, zIndex: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, background: 'rgba(7,6,11,0.55)' }}>
          <div className="kso-yukari" style={{ width: '100%', maxWidth: 380, borderRadius: 26, padding: '22px 20px', background: 'rgba(20,16,30,0.92)', border: `1px solid ${vurgu}55`, textAlign: 'center' }}>
            <Sparkles size={26} color={vurgu} />
            <p style={{ margin: '10px 0 4px', fontFamily: '"Fraunces", serif', fontSize: 22, fontWeight: 800, color: '#fff8ea' }}>{tt('Kıssa burada bitti')}</p>
            <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.6, color: 'rgba(255,244,222,0.8)' }}>{tt('Şimdi duraklarda birlikte düşünelim; hikmet orada açılıyor.')}</p>
            <button type="button" onClick={onDusun || onKapat} data-testid="sinema-dusunelim" style={{ marginTop: 16, width: '100%', padding: '14px 0', borderRadius: 16, border: 0, cursor: 'pointer', fontWeight: 800, fontSize: 14.5, ...altinDugme }}>{tt('Birlikte düşünelim')}</button>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 8 }}>
              <button type="button" onClick={oynat} style={ikincil}><Repeat size={14} /> {tt('Tekrar dinle')}</button>
              <button type="button" onClick={kartPaylas} disabled={paylas === 'yukleniyor'} data-testid="hikmet-karti" style={ikincil}>
                {paylas === 'yukleniyor' ? <Loader size={14} className="animate-spin" /> : <Share2 size={14} />} {paylas === 'indirildi' ? tt('İndirildi') : paylas === 'paylasildi' ? tt('Paylaşıldı') : tt('Hikmet kartı')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Metin sayfası */}
      <div className={`kso-metin ${metin ? 'acik' : ''}`} aria-hidden={!metin} style={{ background: 'rgba(14,11,22,0.96)', borderRadius: '26px 26px 0 0', borderTop: `1px solid ${vurgu}55` }}>
        <button type="button" onClick={() => setMetin(false)} aria-label={tt('Metni kapat')} style={{ position: 'sticky', top: 0, width: '100%', border: 0, background: 'rgba(14,11,22,0.98)', color: vurgu, padding: '12px 0 8px', cursor: 'pointer', display: 'flex', justifyContent: 'center' }}><ChevronDown size={22} /></button>
        <div style={{ padding: '0 24px calc(30px + env(safe-area-inset-bottom))', maxWidth: 640, margin: '0 auto' }}>
          <p style={{ margin: '0 0 10px', fontFamily: '"Fraunces", serif', fontSize: 22, fontWeight: 800, color: '#fff8ea' }}>{story.title}</p>
          {story.paragraphs.map((p, i) => <p key={i} style={{ margin: '0 0 14px', fontFamily: 'var(--font-okuma)', fontSize: 16.5, lineHeight: 1.85, color: 'rgba(255,246,228,0.92)' }}>{p}</p>)}
        </div>
      </div>
    </div>,
    document.body,
  );
}

const dugme = { position: 'relative', width: 52, height: 52, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(8,6,14,0.45)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' };
const kucuk = { position: 'absolute', fontSize: 8.5, fontWeight: 800, top: 19 };
const cip = (acik, vurgu) => ({ display: 'flex', alignItems: 'center', gap: 5, padding: '7px 12px', borderRadius: 999, border: `1px solid ${acik ? vurgu : 'rgba(255,255,255,0.18)'}`, background: acik ? `${vurgu}2e` : 'rgba(8,6,14,0.45)', color: acik ? '#fff8ea' : 'rgba(255,255,255,0.85)', fontSize: 11.5, fontWeight: 800, cursor: 'pointer', fontVariantNumeric: 'tabular-nums' });
const ikincil = { padding: '12px 0', borderRadius: 16, border: '1px solid rgba(255,255,255,0.2)', cursor: 'pointer', fontWeight: 700, fontSize: 12.5, background: 'transparent', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 };
