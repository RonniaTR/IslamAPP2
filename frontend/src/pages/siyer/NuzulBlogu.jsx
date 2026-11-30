import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Info, ChevronDown } from 'lucide-react';
import { QURAN_PUBLIC } from '../../config/quranAccess';
import { SURAHS } from '../../data/surahData';
import { mealCredit } from '../../services/mealService';
import { mealOnYukle } from '../mushaf/AyetKarti';
import { alfa } from '../../styles/renk';

// 📖 SAHNENİN AYETİ — altın çerçeveli nüzul bloğu (parşömen üzerinde).
//  • Arapça metin Mushaf'la aynı kaynaktan (Tanzil / alquran.cloud) gelir; cihazda saklanır (Günün Ayeti ile ortak önbellek).
//    QURAN_PUBLIC kapalıysa (Kurul onayı öncesi mağaza sürümü) Arapça gösterilmez.
//  • Meal Rowad'dır (QuranEnc), DEĞİŞTİRİLMEDEN gösterilir; künyesi altında yazar.
//  • Başlık, ayetin olayla gerçek ilişkisine göre değişir: yalnız o anda inen ayete "O An İnen Vahiy" denir.

const AR_ONBELLEK = 'ayet_metin_v1:';
const FONT_AR = "'Amiri', 'Scheherazade New', serif";
const rakam = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
const yalin = (w) => w.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\uFEFF]/g, ''); // hareke + Mushaf işaretleri (ۡ gibi)

export const ILISKI = {
  nazil: { baslik: 'O An İnen Vahiy', alt: 'Nüzul ortamı & ilâhî hitap' },
  anlatir: { baslik: 'Bu Olayı Anlatan Ayet', alt: 'Olay sonra Kur’ân’da anlatıldı' },
  isik: { baslik: 'Sahneye Işık Tutan Ayet', alt: 'Başka bir zamanda indi' },
};

export function ayetEtiketi(ayet, tt = (s) => s) {
  const sure = SURAHS[ayet.s - 1];
  const ad = sure ? sure.name : `${ayet.s}`;
  const [a1, a2] = ayet.a;
  return `${ad} ${tt('Sûresi')} · ${a1 === a2 ? a1 : `${a1}–${a2}`}`;
}

/** Sure başındaki besmele kaynakta 1. ayete bitişik gelir; ayrı satıra alınır (metin değişmez). */
function besmeleAyir(s, n, text) {
  if (n !== 1 || s === 1 || s === 9) return { besmele: null, text };
  const w = text.split(' ');
  if (w.length > 4 && yalin(w[0]) === 'بسم') return { besmele: w.slice(0, 4).join(' '), text: w.slice(4).join(' ') };
  return { besmele: null, text };
}

function onbellektenOku(s, a1, a2) {
  const out = [];
  for (let n = a1; n <= a2; n += 1) {
    let t = null;
    try { t = localStorage.getItem(`${AR_ONBELLEK}${s}:${n}`); } catch { /* yok */ }
    if (!t) return null;
    out.push({ n, text: t });
  }
  return out;
}

async function arapcaGetir(s, a1, a2) {
  const kayitli = onbellektenOku(s, a1, a2);
  if (kayitli) return kayitli;
  const limit = a2 - a1 + 1;
  let liste = [];
  try {
    const r = await fetch(`https://api.alquran.cloud/v1/surah/${s}/quran-uthmani?offset=${a1 - 1}&limit=${limit}`);
    const j = r.ok ? await r.json() : null;
    liste = ((j && j.data && j.data.ayahs) || [])
      .map((x) => ({ n: x.numberInSurah, text: x.text }))
      .filter((x) => x.n >= a1 && x.n <= a2);
  } catch { /* ağ yok */ }
  if (liste.length !== limit) {
    // yedek yol: ayet ayet
    const tek = await Promise.all(Array.from({ length: limit }, (_, k) => a1 + k).map((n) =>
      fetch(`https://api.alquran.cloud/v1/ayah/${s}:${n}/quran-uthmani`).then((r) => (r.ok ? r.json() : null))
        .then((j) => (j && j.data && j.data.text ? { n, text: j.data.text } : null)).catch(() => null)));
    if (tek.some((x) => !x)) throw new Error('ayet yok');
    liste = tek;
  }
  liste.forEach((x) => { try { localStorage.setItem(`${AR_ONBELLEK}${s}:${x.n}`, x.text); } catch { /* kota */ } });
  return liste;
}

export function useSahneAyeti(ayet) {
  const [ar, setAr] = useState(null);     // [{n,text}] | 'hata'
  const [meal, setMeal] = useState(null); // { satirlar:[{aya,text,footnotes}], credit } | 'hata'
  const s = ayet ? ayet.s : 0;
  const a1 = ayet ? ayet.a[0] : 0;
  const a2 = ayet ? ayet.a[1] : 0;
  useEffect(() => {
    if (!s) return undefined;
    let canli = true;
    setAr(QURAN_PUBLIC ? onbellektenOku(s, a1, a2) : null);
    setMeal(null);
    if (QURAN_PUBLIC) {
      arapcaGetir(s, a1, a2).then((l) => { if (canli) setAr(l); }).catch(() => { if (canli) setAr((v) => v || 'hata'); });
    }
    mealOnYukle(s).then((m) => {
      if (!canli) return;
      const satirlar = m && m.ayahs ? m.ayahs.filter((x) => x.aya >= a1 && x.aya <= a2) : [];
      setMeal(satirlar.length ? { satirlar, credit: mealCredit(m.source, m.version) } : 'hata');
    });
    return () => { canli = false; };
  }, [s, a1, a2]);
  return { ar, meal };
}

export default function NuzulBlogu({ r, ayet, baglam, tt, kompakt = false, boy = 1 }) {
  const navigate = useNavigate();
  const { ar, meal } = useSahneAyeti(ayet);
  const [dipnot, setDipnot] = useState(false);
  if (!ayet) return null;
  const il = ILISKI[ayet.iliski] || ILISKI.isik;
  const dipnotlar = meal && meal !== 'hata' ? meal.satirlar.filter((x) => x.footnotes).map((x) => `${x.aya}. ${x.footnotes}`) : [];

  const arapca = QURAN_PUBLIC && ar && ar !== 'hata' && (
    <div dir="rtl" lang="ar" style={{ fontFamily: FONT_AR, color: r.derin, fontSize: (kompakt ? 23 : 27) * boy, lineHeight: 2.05, textAlign: 'right', marginBottom: 14 }}>
      {ar.map((x) => {
        const { besmele, text } = besmeleAyir(ayet.s, x.n, x.text);
        return (
          <React.Fragment key={x.n}>
            {besmele && !kompakt && <span style={{ display: 'block', textAlign: 'center', fontSize: '0.82em', opacity: 0.85 }}>{besmele}</span>}
            {text}{' '}<span style={{ fontSize: '0.72em', whiteSpace: 'nowrap', color: r.kagitAltin }}>﴿{rakam(x.n)}﴾</span>{' '}
          </React.Fragment>
        );
      })}
    </div>
  );

  const mealMetni = meal && meal !== 'hata' && (
    <blockquote style={{ margin: 0, padding: '0 0 0 14px', borderLeft: `2px solid ${r.derin}`, fontFamily: "'Playfair Display', var(--font-okuma), serif", fontStyle: 'italic', fontWeight: 600, fontSize: (kompakt ? 14.5 : 16.5) * boy, lineHeight: 1.65, color: r.murekkep }}>
      {meal.satirlar.map((x) => (
        <span key={x.aya}>
          <sup style={{ fontStyle: 'normal', fontSize: '0.62em', fontWeight: 800, color: r.kagitAltin, marginRight: 3 }}>{x.aya}</sup>
          {x.text}{' '}
        </span>
      ))}
    </blockquote>
  );

  if (kompakt) {
    return (
      <div data-testid="nuzul-kompakt" style={{ borderRadius: 18, background: r.kagit, color: r.murekkep, padding: 16, border: `2px solid ${r.altin}`, boxShadow: '0 18px 40px -18px rgba(0,0,0,0.6)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 11.5, fontWeight: 800, color: r.derin, marginBottom: 6 }}>
          <span>{tt(il.baslik)}</span><span>{ayetEtiketi(ayet, tt)}</span>
        </div>
        {arapca}
        {mealMetni || <p style={{ margin: 0, fontSize: 12.5, color: r.murekkepSoluk }}>{meal === 'hata' ? tt('Meal için internet bağlantısı gerekiyor.') : tt('Meal yükleniyor…')}</p>}
      </div>
    );
  }

  return (
    <section data-testid="nuzul-blogu" style={{ position: 'relative', overflow: 'hidden', margin: '26px 0', borderRadius: 20, padding: '20px 18px 18px', background: `linear-gradient(140deg, ${r.kagitNuzul1}, ${r.kagitNuzul2})`, border: `2px solid ${alfa(r.altin, 0.85)}`, boxShadow: '0 10px 26px -16px rgba(0,0,0,0.45)' }}>
      {/* köşe süsleri */}
      <KoseSus renk={alfa(r.altin, 0.55)} style={{ top: 6, left: 6 }} />
      <KoseSus renk={alfa(r.altin, 0.55)} style={{ top: 6, right: 6, transform: 'scaleX(-1)' }} />
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10, paddingBottom: 12, marginBottom: 14, borderBottom: `1px solid ${alfa(r.altin, 0.35)}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ width: 30, height: 30, borderRadius: 9, background: r.derin, color: r.altinParlak, display: 'grid', placeItems: 'center' }}><BookOpen size={16} /></span>
          <div>
            <span style={{ display: 'block', fontSize: 11.5, fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', color: r.derin }}>{tt(il.baslik)}</span>
            <span style={{ fontSize: 11.5, color: r.murekkepSoluk }}>{tt(il.alt)}</span>
          </div>
        </div>
        <button type="button" onClick={() => QURAN_PUBLIC && navigate(`/quran/${ayet.s}`)} disabled={!QURAN_PUBLIC}
          style={{ border: 'none', cursor: QURAN_PUBLIC ? 'pointer' : 'default', padding: '5px 12px', borderRadius: 999, background: r.derin, color: r.altinParlak, fontSize: 12, fontWeight: 800 }}>
          {ayetEtiketi(ayet, tt)}
        </button>
      </div>

      {QURAN_PUBLIC && !ar && <div className="yuk-satir" style={{ height: 70, borderRadius: 12, marginBottom: 14, background: alfa(r.derin, 0.08) }} />}
      {arapca}
      {mealMetni || (
        <p style={{ margin: 0, fontSize: 13, color: r.murekkepSoluk }}>{meal === 'hata' ? tt('Meal için internet bağlantısı gerekiyor.') : tt('Meal yükleniyor…')}</p>
      )}
      {meal && meal !== 'hata' && (
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginTop: 8, fontSize: 10.5, color: r.murekkepSoluk }}>
          <span>{tt('Meal')}: {meal.credit}</span>
          {dipnotlar.length > 0 && (
            <button type="button" onClick={() => setDipnot((v) => !v)} style={{ border: 'none', background: 'none', padding: 0, color: r.derin, fontWeight: 800, fontSize: 10.5, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 2 }}>
              {tt('Dipnot')} <ChevronDown size={12} style={{ transform: dipnot ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }} />
            </button>
          )}
        </div>
      )}
      {dipnot && dipnotlar.length > 0 && (
        <div style={{ marginTop: 6, fontSize: 11.5, lineHeight: 1.55, color: r.murekkepSoluk, whiteSpace: 'pre-line' }}>{dipnotlar.join('\n')}</div>
      )}

      <div style={{ marginTop: 14, borderRadius: 14, padding: '11px 13px', background: alfa(r.kagit, 0.85), border: `1px solid ${r.kagitCizgi}`, display: 'flex', gap: 9, alignItems: 'flex-start' }}>
        <Info size={15} style={{ color: r.derin, flexShrink: 0, marginTop: 2 }} />
        <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.6, color: alfa(r.murekkep, 0.86) }}>
          <strong style={{ color: r.derin }}>{tt('Nüzul')}:</strong> {ayet.nuzul}
          {baglam && <><br /><strong style={{ color: r.derin }}>{tt('Bağlam')}:</strong> {baglam}</>}
        </p>
      </div>
    </section>
  );
}

function KoseSus({ renk, style }) {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true" style={{ position: 'absolute', pointerEvents: 'none', ...style }}>
      <path d="M2 14 V2 H14" fill="none" stroke={renk} strokeWidth="1.4" />
      <path d="M6 10 V6 H10" fill="none" stroke={renk} strokeWidth="1" />
      <circle cx="2" cy="2" r="1.6" fill={renk} />
    </svg>
  );
}
