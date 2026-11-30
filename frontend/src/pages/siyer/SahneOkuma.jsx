import React, { useEffect, useRef } from 'react';
import { MapPin, Bookmark, ArrowLeft, ArrowRight, Heart, Minus, Plus, CheckCircle2, CalendarDays, Share2 } from 'lucide-react';
import NuzulBlogu, { ayetEtiketi } from './NuzulBlogu';
import { sahneEtiketi } from '../../data/siyer/perdeler';
import { alfa } from '../../styles/renk';

// 📜 SICAK PARŞÖMEN OKUMA ALANI — sahnenin anlatımı.
//   üst künye (perde · sahne · tarih · yer) → başlık → dönemin iklimi → anlatım (süslü ilk harf)
//   → sahnenin ayeti (altın çerçeve) → devamı → Kalbe Düşen Hikmet → kaynak → önceki/sonraki sahne.
//   Sahnenin sonuna gelinince "okundu" işaretlenir (bir kez).

const OKUMA = "var(--font-okuma, 'Literata'), 'Literata', Georgia, serif";

function Rozet({ children, koyu, r, style }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 10px', borderRadius: 8, fontSize: 11.5, fontWeight: 700, background: koyu ? r.derin : r.kagit2, color: koyu ? r.altinParlak : alfa(r.murekkep, 0.82), ...style }}>
      {children}
    </span>
  );
}

export default function SahneOkuma({
  r, perde, sahne, si, tt, boy, onBoy, kayitli, onKayit, okundu, onSonaGeldi,
  onOnceki, onSonraki, ilk, son, dar, sonrakiBaslik,
}) {
  const son_ = useRef(null);
  const yazi = 16.5 * boy;

  useEffect(() => {
    const el = son_.current;
    if (!el || okundu || typeof IntersectionObserver === 'undefined') return undefined;
    let zaman = null;
    const g = new IntersectionObserver((l) => {
      if (l[0].isIntersecting) zaman = setTimeout(() => onSonaGeldi && onSonaGeldi(), 1200);
      else if (zaman) { clearTimeout(zaman); zaman = null; }
    }, { threshold: 0.6 });
    g.observe(el);
    return () => { g.disconnect(); if (zaman) clearTimeout(zaman); };
  }, [sahne, okundu, onSonaGeldi]);

  const paylas = () => {
    const metin = `${sahne.baslik}\n\n${sahne.p1}${sahne.hikmet ? `\n\n“${sahne.hikmet}”` : ''}${sahne.ayet ? `\n\n(${ayetEtiketi(sahne.ayet, tt)})` : ''}${sahne.kaynak ? `\n${tt('Kaynak')}: ${sahne.kaynak}` : ''}`;
    if (navigator.share) navigator.share({ title: sahne.baslik, text: metin }).catch(() => {});
    else if (navigator.clipboard) navigator.clipboard.writeText(metin).catch(() => {});
  };

  const paragraf = (t, ilk_) => (
    <p className={ilk_ ? 'syr-ilk' : undefined} style={{ margin: 0, fontFamily: OKUMA, fontSize: yazi, lineHeight: 1.85, color: alfa(r.murekkep, 0.95), '--syr-ilk': r.derin }}>{t}</p>
  );

  const kucukDugme = { width: 30, height: 30, borderRadius: 9, display: 'grid', placeItems: 'center', border: `1px solid ${r.kagitCizgi}`, background: 'transparent', color: r.murekkep, cursor: 'pointer' };

  return (
    <article data-testid="parsomen" dir="ltr" lang="tr" style={{ background: r.kagit, color: r.murekkep, padding: dar ? '22px 18px 26px' : '32px 36px 34px' }}>
      {/* künye */}
      <div style={{ borderBottom: `1px solid ${r.kagitCizgi}`, paddingBottom: 16, marginBottom: 20 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            <Rozet r={r} koyu style={{ letterSpacing: '0.08em', textTransform: 'uppercase', fontSize: 10.5 }}>{perde.no} · {sahneEtiketi(si, sahne, tt)}</Rozet>
            {sahne.tarih && <Rozet r={r}><CalendarDays size={12} /> {sahne.tarih}</Rozet>}
            {sahne.yer && <Rozet r={r}><MapPin size={12} style={{ color: r.derin }} /> {sahne.yer}</Rozet>}
          </div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <button type="button" onClick={() => onBoy(-1)} aria-label={tt('Yazıyı küçült')} style={kucukDugme}><Minus size={14} /></button>
            <button type="button" onClick={() => onBoy(1)} aria-label={tt('Yazıyı büyüt')} style={kucukDugme}><Plus size={14} /></button>
            <button type="button" onClick={paylas} aria-label={tt('Paylaş')} style={kucukDugme}><Share2 size={14} /></button>
            <button type="button" onClick={onKayit} data-testid="sahne-kaydet"
              style={{ height: 30, padding: '0 11px', borderRadius: 10, display: 'inline-flex', alignItems: 'center', gap: 6, border: `1px solid ${r.kagitCizgi}`, background: kayitli ? alfa(r.altin, 0.16) : 'transparent', color: r.murekkep, fontSize: 12, fontWeight: 800, cursor: 'pointer' }}>
              <Bookmark size={14} fill={kayitli ? r.kagitAltin : 'none'} color={kayitli ? r.kagitAltin : r.murekkep} />
              {!dar && (kayitli ? tt('Kaydedildi') : tt('Sahneyi Kaydet'))}
            </button>
          </div>
        </div>

        <h2 style={{ margin: '14px 0 0', fontFamily: "'Playfair Display', serif", fontSize: (dar ? 25 : 30) * Math.min(boy, 1.15), lineHeight: 1.22, fontWeight: 700, color: r.murekkep }}>{sahne.baslik}</h2>

        {sahne.iklim && sahne.iklim.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginTop: 12 }}>
            <span style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: alfa(r.derin, 0.85), marginInlineEnd: 2 }}>{tt('Dönemin İklimi')}:</span>
            {sahne.iklim.map((b) => (
              <span key={b} style={{ padding: '3px 10px', borderRadius: 999, background: alfa(r.murekkep, 0.08), fontSize: 11.5, fontWeight: 600 }}>{b}</span>
            ))}
          </div>
        )}
        {sahne.tur === 'kisa' && (
          <p style={{ margin: '12px 0 0', fontSize: 11.5, color: r.murekkepSoluk }}>{tt('Kısa anlatım · bu sahnenin geniş anlatımı hazırlanıyor.')}</p>
        )}
      </div>

      {paragraf(sahne.p1, true)}

      {sahne.ayet && <NuzulBlogu r={r} ayet={sahne.ayet} baglam={sahne.baglam} tt={tt} boy={Math.min(boy, 1.2)} />}

      {sahne.p2 && <div style={{ marginTop: sahne.ayet ? 0 : 18 }}>{paragraf(sahne.p2, false)}</div>}

      {sahne.hikmet && (
        <div data-testid="kalbe-dusen" style={{ marginTop: 26, borderRadius: 20, padding: dar ? 18 : 22, background: r.derin, color: r.derinYazi, border: `1px solid ${alfa(r.altin, 0.4)}`, boxShadow: '0 14px 30px -18px rgba(0,0,0,0.7)', display: 'flex', gap: 14, alignItems: 'flex-start' }}>
          <span style={{ width: 40, height: 40, borderRadius: 12, flexShrink: 0, display: 'grid', placeItems: 'center', background: alfa(r.altin, 0.15), border: `1px solid ${alfa(r.altin, 0.4)}`, color: r.altinParlak }}><Heart size={19} /></span>
          <div>
            <span style={{ display: 'block', fontSize: 10.5, fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', color: r.altinParlak }}>{tt('Kalbe Düşen Hikmet')}</span>
            <p style={{ margin: '6px 0 0', fontFamily: "'Playfair Display', var(--font-okuma), serif", fontStyle: 'italic', fontSize: 15.5 * Math.min(boy, 1.2), lineHeight: 1.6, color: alfa('#FFFFFF', 0.94) }}>{sahne.hikmet}</p>
          </div>
        </div>
      )}

      {sahne.kaynak && (
        <p style={{ margin: '16px 0 0', fontSize: 11.5, lineHeight: 1.55, color: r.murekkepSoluk }}>
          <strong style={{ color: alfa(r.murekkep, 0.8) }}>{tt('Kaynak')}:</strong> {sahne.kaynak}
        </p>
      )}

      {/* sahne sonu */}
      <div ref={son_} data-testid="sahne-sonu" style={{ marginTop: 22, paddingTop: 16, borderTop: `1px solid ${r.kagitCizgi}` }}>
        {okundu && (
          <p data-testid="sahne-okundu" style={{ margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, color: r.derin }}>
            <CheckCircle2 size={15} /> {tt('Bu sahneyi okudun')}
          </p>
        )}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <button type="button" onClick={onOnceki} disabled={ilk} data-testid="onceki-sahne"
            style={{ height: 42, padding: '0 14px', borderRadius: 13, border: `1px solid ${r.kagitCizgi}`, background: 'transparent', color: r.murekkep, fontSize: 13, fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 7, cursor: ilk ? 'not-allowed' : 'pointer', opacity: ilk ? 0.4 : 1 }}>
            <ArrowLeft size={16} /> {dar ? tt('Önceki') : tt('Önceki Sahne')}
          </button>
          <button type="button" onClick={onSonraki} data-testid="sonraki-sahne"
            style={{ minWidth: 0, height: 42, padding: '0 16px', borderRadius: 13, border: 'none', background: r.derin, color: r.altinParlak, fontSize: 13, fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 7, cursor: 'pointer', boxShadow: '0 10px 22px -14px rgba(0,0,0,0.7)' }}>
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{son ? tt('Başa dön') : tt('Sonraki Sahneye Geç')}</span> <ArrowRight size={16} style={{ flexShrink: 0 }} />
          </button>
        </div>
        {sonrakiBaslik && !son && (
          <p style={{ margin: '10px 0 0', textAlign: 'right', fontSize: 11.5, color: r.murekkepSoluk, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{tt('Sıradaki')}: {sonrakiBaslik}</p>
        )}
      </div>
    </article>
  );
}
