import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Gift, ShieldCheck, Clock, Sparkles, Info } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { useTx } from '../../i18n';
import { siyerRenk } from '../siyer/siyerRenk';
import { alfa } from '../../styles/renk';
import { ODULLER, GUNLUK_SINIR, reklamIzle, saglayici, demoEkraniBagla, sureYazi } from '../../services/odulReklam';
import { useOdulDurumu, OdulSimge, IzleDugmesi, Taneler, KilitRozet, OrnekReklam, KazanildiEkrani } from './OdulParcalari';
import ErisimKarti from '../../components/erisim/ErisimKarti';
import PaketVitrini from './PaketVitrini';
import { goruldu } from '../../components/erisim/PaketMujdesi';
import { aradaAcilanPaketler } from '../../services/paketler';
import { erisimPuani, yeniAcilanlar, sonrakiKilit } from '../../services/erisim';
import kitap from '../../data/muslumanOlmak/kitap';
import mecmua from '../../data/muslumanOlmak/mecmua';
import mecmua2 from '../../data/muslumanOlmak/mecmua2';

const YAYINLAR = [kitap, mecmua, mecmua2];

// 🎁 ÖDÜL KÖŞESİ — isteğe bağlı ödüllü reklamlar. Üç görünüm (Samet seçecek):
//   kandil → "Kandil Rafı": günün 5 hakkı rafta 5 kandil; her izleme bir kandil yakar. Altında ödül listesi.
//   hazine → "Hazine Sandığı": seçilen ödül sandıkta; halka dolar, ödülde kapak açılır.
//   vitrin → "Ödül Vitrini": büyük, kaydırılan ödül kartları (mağaza vitrini gibi).
// Metinler yalnız ÖDÜLÜ anlatır ("destek ol" yok — AdMob kuralı). Çocuk modunda bu sayfa açılmaz.

const BICIM_ANAHTAR = 'odul_panel_bicim';
const BICIMLER = [
  { id: 'kandil', ad: 'Kandil Rafı' },
  { id: 'hazine', ad: 'Hazine Sandığı' },
  { id: 'vitrin', ad: 'Ödül Vitrini' },
];

export default function OdulKosesiPage() {
  const navigate = useNavigate();
  const [ara] = useSearchParams();
  const { theme } = useTheme();
  const tt = useTx();
  const r = useMemo(() => siyerRenk(theme), [theme]);
  const durum = useOdulDurumu();
  const s = saglayici();
  const [bicim, setBicim] = useState(() => { try { return ara.get('bicim') || localStorage.getItem(BICIM_ANAHTAR) || 'kandil'; } catch { return 'kandil'; } });
  const [secili, setSecili] = useState(() => ara.get('odul') || 'anahtar');
  const [mesgul, setMesgul] = useState(false);
  const [ornek, setOrnek] = useState(null);   // { odul, coz }
  const [kazanilan, setKazanilan] = useState(null);
  const [kazanAlt, setKazanAlt] = useState('');
  const [mesaj, setMesaj] = useState('');

  const bicimSec = (b) => { setBicim(b); try { localStorage.setItem(BICIM_ANAHTAR, b); } catch { /* */ } };

  // örnek reklam ekranını servise bağla (yalnız deneme sağlayıcısında kullanılır)
  useEffect(() => demoEkraniBagla((odul) => new Promise((coz) => setOrnek({ odul, coz }))), []);
  const ornekBitti = useCallback((tamam) => { setOrnek((o) => { if (o) o.coz(tamam); return null; }); }, []);

  const izle = async (odul) => {
    if (mesgul) return;
    setMesgul(true); setMesaj('');
    const once = erisimPuani();
    const sonuc = await reklamIzle(odul.id);
    setMesgul(false);
    if (sonuc.durum === 'tamam' && sonuc.odul) {
      let alt = '';
      if (sonuc.odul.tur === 'puan') {
        const simdi = erisimPuani();
        const yeni = [...yeniAcilanlar(YAYINLAR, once, simdi).map((x) => x.bolum.baslik), ...aradaAcilanPaketler(once, simdi).map((p) => tt(p.ad))];
        const sonraki = sonrakiKilit(YAYINLAR, simdi);
        if (yeni.length) { alt = `${tt('Artık yeterli bilgiye eriştin')}: ${yeni.join(', ')} ✨`; goruldu(simdi); }
        else if (sonraki) alt = `${tt('Erişim puanın')} ${simdi} · ${sonraki.bolum.baslik}: ${sonraki.kalan} ${tt('puan kaldı')}`;
        else alt = `${tt('Erişim puanın')} ${simdi} · ${tt('Bütün bâblar ve yazılar açık.')}`;
      } else if (sonuc.odul.tur === 'tesbih') alt = tt('Tesbih Çek ekranında tesbih türü menüsünden seçebilirsin.');
      setKazanAlt(alt);
      setKazanilan(sonuc.odul);
    }
    else if (sonuc.durum === 'tamam') setMesaj(`${sonuc.ilerleme}/${odul.gerekli} ${tt('tamam')} · ${tt('ödüle')} ${odul.gerekli - sonuc.ilerleme} ${tt('reklam kaldı')}`);
    else if (sonuc.durum === 'yarim') setMesaj(tt('Reklam sonuna kadar izlenmediği için ödül verilmedi.'));
    else if (sonuc.durum === 'sinir') setMesaj(tt('Bugünlük 5 hakkın doldu. Yarın yeniden gel.'));
    else if (sonuc.durum === 'yok') setMesaj(tt('Bu cihazda şu an ödüllü reklam yok.'));
    else if (sonuc.durum === 'hata') setMesaj(tt('Reklam yüklenemedi. Biraz sonra yeniden dene.'));
  };
  useEffect(() => { if (!mesaj) return undefined; const t = setTimeout(() => setMesaj(''), 4200); return () => clearTimeout(t); }, [mesaj]);

  const ortak = { r, tt, durum, izle, mesgul };
  // /odul#paketler ile gelinince paketlere kaydır
  useEffect(() => {
    if (window.location.hash !== '#paketler') return undefined;
    const t = setTimeout(() => { const el = document.getElementById('paketler'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 450);
    return () => clearTimeout(t);
  }, []);

  return (
    <div data-testid="odul-kosesi" style={{ minHeight: '100vh', background: r.zemin, color: r.metin, paddingBottom: 'calc(var(--alt-bosluk, 96px) + 24px)' }}>
      {/* üst çubuk */}
      <div style={{ position: 'sticky', top: 0, zIndex: 40, background: alfa(r.zemin, 0.9), backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)', borderBottom: `1px solid ${r.kenar}`, paddingTop: 'env(safe-area-inset-top)' }}>
        <div style={{ maxWidth: 760, margin: '0 auto', padding: '10px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <button type="button" onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))} style={{ display: 'inline-flex', alignItems: 'center', gap: 7, background: 'none', border: 'none', color: r.ikinci, fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
            <ArrowLeft size={17} /> {tt('Geri')}
          </button>
          <span data-testid="kalan-hak" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 999, background: r.kart, border: `1px solid ${alfa(r.altin, 0.4)}`, fontSize: 12, fontWeight: 800, color: r.altinYazi }}>
            <Sparkles size={13} /> {tt('Bugün kalan')}: {durum.kalan}/{GUNLUK_SINIR}
          </span>
        </div>
      </div>

      <div style={{ maxWidth: 760, margin: '0 auto', padding: '18px 16px 0', display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }}>
        {/* başlık */}
        <section className="gir-yukari" style={{ '--s': 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 10.5, fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', color: r.vurgu, marginBottom: 6 }}>
            <Gift size={14} /> {tt('İsteğe bağlı · Ödüllü reklam')}
          </div>
          <h1 style={{ margin: 0, fontFamily: "'Playfair Display', serif", fontSize: 34, lineHeight: 1.05, color: r.altinYazi }}>{tt('Ödül Köşesi')}</h1>
          <p style={{ margin: '8px 0 0', fontSize: 13.5, lineHeight: 1.6, color: r.ikinci }}>{tt('Kısa bir reklam izle, seçtiğin ödülü kazan: Ödül Puanı ve reklamsız saatler. Puanın biriktikçe paketler kendiliğinden açılır.')}</p>
        </section>

        {/* tasarım seçici (geçici: Samet görünümü seçince kaldırılabilir) */}
        <div data-testid="bicim-secici" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, padding: 5, borderRadius: 16, background: r.kart, border: `1px dashed ${alfa(r.altin, 0.5)}` }}>
          {BICIMLER.map((b) => (
            <button key={b.id} type="button" onClick={() => bicimSec(b.id)} data-testid={`bicim-${b.id}`}
              style={{ height: 36, borderRadius: 12, border: 'none', cursor: 'pointer', fontSize: 12.5, fontWeight: 800, background: bicim === b.id ? r.derin : 'transparent', color: bicim === b.id ? r.altinParlak : r.ikinci }}>
              {tt(b.ad)}
            </button>
          ))}
        </div>

        {/* erişim puanı: kitap ve mecmua kilitleri */}
        <ErisimKarti zemin={r.derinAcik} zemin2={r.derinKoyu} altin={r.altin} odulDugmesi={false} kompakt />

        {/* aktif ödüller */}
        <AktifOduller r={r} tt={tt} durum={durum} />

        {s === 'yok' && (
          <div style={{ display: 'flex', gap: 9, padding: 13, borderRadius: 16, background: r.kart, border: `1px solid ${r.kenar}`, fontSize: 12.5, color: r.ikinci }}>
            <Info size={16} color={r.vurgu} style={{ flexShrink: 0 }} /> {tt('Ödüllü reklamlar mobil uygulamada açılır. Web sürümünde bu köşe yalnız bilgi amaçlıdır.')}
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div key={bicim} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            {bicim === 'kandil' && <KandilRafi {...ortak} />}
            {bicim === 'hazine' && <HazineSandigi {...ortak} secili={secili} setSecili={setSecili} />}
            {bicim === 'vitrin' && <OdulVitrini {...ortak} />}
          </motion.div>
        </AnimatePresence>

        {/* puanla açılan paketler (tesbih, kandil temaları, hikmet kartı çerçeveleri, erken dinleme) */}
        <PaketVitrini r={r} tt={tt} />

        {/* şeffaflık */}
        <section style={{ display: 'grid', gap: 8, padding: 15, borderRadius: 18, background: r.kart, border: `1px solid ${r.kenar}`, fontSize: 12, lineHeight: 1.6, color: r.ikinci }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontWeight: 800, color: r.metin }}><ShieldCheck size={16} color={r.vurgu} /> {tt('Nasıl çalışır?')}</span>
          <span>• {tt('Reklamlar tamamen isteğe bağlı; izlemesen de uygulamanın her bölümü açık.')}</span>
          <span>• {tt('Ödül, reklam sonuna kadar izlenince verilir. İstediğin an kapatabilirsin.')}</span>
          <span>• {tt('Günde en çok 5 reklam izlenebilir.')}</span>
          <span>• {tt('Kur’an, namaz, zikir ekranlarında ve çocuk modunda hiç reklam gösterilmez.')}</span>
          <span>• {tt('Kumar, alkol, flört ve benzeri reklam türleri kapalıdır.')}</span>
        </section>
      </div>

      <AnimatePresence>
        {mesaj && (
          <motion.div key="mesaj" data-testid="odul-mesaj" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
            style={{ position: 'fixed', left: 16, right: 16, bottom: 'calc(var(--alt-bosluk, 96px) + 12px)', zIndex: 350, maxWidth: 520, margin: '0 auto', padding: '12px 16px', borderRadius: 16, background: r.derin, color: r.derinYazi, border: `1px solid ${alfa(r.altin, 0.45)}`, fontSize: 13, fontWeight: 700, textAlign: 'center', boxShadow: '0 14px 30px -14px rgba(0,0,0,0.6)' }}>
            {mesaj}
          </motion.div>
        )}
        {ornek && <OrnekReklam key="ornek" odul={ornek.odul} r={r} tt={tt} onBitti={ornekBitti} />}
        {kazanilan && <KazanildiEkrani key="kazandi" odul={kazanilan} r={r} tt={tt} onKapat={() => setKazanilan(null)} altYazi={kazanAlt || undefined} />}
      </AnimatePresence>
    </div>
  );
}

function AktifOduller({ r, tt, durum }) {
  const tesbihler = ODULLER.filter((o) => o.tur === 'tesbih' && durum.acilan[o.id]);
  if (!durum.reklamsizKalanMs && !tesbihler.length) return null;
  return (
    <section data-testid="aktif-oduller" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      {durum.reklamsizKalanMs > 0 && (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '8px 13px', borderRadius: 13, background: alfa('#10B981', 0.12), border: `1px solid ${alfa('#10B981', 0.35)}`, fontSize: 12.5, fontWeight: 700, color: r.k ? '#A7F3D0' : '#047857' }}>
          <Clock size={14} /> {tt('Reklamsız')}: {sureYazi(durum.reklamsizKalanMs)} {tt('kaldı')}
        </span>
      )}
      {tesbihler.map((o) => (
        <span key={o.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 12px 4px 6px', borderRadius: 13, background: r.kart, border: `1px solid ${r.kenar}`, fontSize: 12.5, fontWeight: 700 }}>
          <OdulSimge odul={o} r={r} boy={28} /> {tt(o.ad)}
        </span>
      ))}
    </section>
  );
}

// ─── 1) KANDİL RAFI ──────────────────────────────────────
function Kandil({ yanik, r, i }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <svg width="48" height="64" viewBox="0 0 48 64" aria-hidden="true">
        <path d="M24 2 V12" stroke={alfa(r.altin, 0.6)} strokeWidth="1.2" />
        {yanik && <circle cx="24" cy="28" r="17" fill={alfa('#FFC46B', 0.22)} className="odl-hale" style={{ transformOrigin: '24px 28px', animationDelay: `${i * 0.3}s` }} />}
        {yanik ? (
          <g className="odl-alev" style={{ transformOrigin: '24px 34px', animationDelay: `${i * 0.17}s` }}>
            <path d="M24 16 C29 24 29 29 24 34 C19 29 19 24 24 16 Z" fill="#FFC46B" />
            <path d="M24 22 C26.5 26 26.5 29 24 31.5 C21.5 29 21.5 26 24 22 Z" fill="#FFF1C9" />
          </g>
        ) : (
          <path d="M24 30 v4" stroke={alfa(r.derinYazi, 0.4)} strokeWidth="1.6" strokeLinecap="round" />
        )}
        <path d="M8 40 C10 33 38 33 40 40 L36 48 C30 52 18 52 12 48 Z" fill={yanik ? alfa(r.altin, 0.55) : alfa('#fff', 0.08)} stroke={yanik ? r.altinParlak : alfa('#fff', 0.25)} strokeWidth="1.4" />
        <path d="M18 52 h12 l-2 6 h-8 z" fill={yanik ? alfa(r.altin, 0.4) : alfa('#fff', 0.06)} stroke={yanik ? r.altin : alfa('#fff', 0.2)} strokeWidth="1.2" />
      </svg>
    </div>
  );
}

function KandilRafi({ r, tt, durum, izle, mesgul }) {
  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <section data-testid="kandil-rafi" className="syr-geo" style={{ '--syr-nokta': alfa(r.altin, 0.1), '--syr-nokta2': alfa(r.altin, 0.04), position: 'relative', overflow: 'hidden', borderRadius: 24, padding: '18px 16px 16px', backgroundColor: r.derin, border: `1px solid ${r.derinKenar}`, color: r.derinYazi }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }}>
          <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 19, fontWeight: 700, color: '#fff' }}>{tt('Bugünün kandilleri')}</span>
          <span style={{ fontSize: 12, color: r.altinParlak, fontWeight: 700 }}>{durum.izlenenBugun}/{GUNLUK_SINIR} {tt('yandı')}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'flex-end', margin: '12px 0 4px' }}>
          {Array.from({ length: GUNLUK_SINIR }, (_, i) => <Kandil key={i} i={i} yanik={i < durum.izlenenBugun} r={r} />)}
        </div>
        <div style={{ height: 6, borderRadius: 3, background: `linear-gradient(90deg, transparent, ${alfa(r.altin, 0.55)}, transparent)` }} />
        <p style={{ margin: '10px 0 0', fontSize: 12, lineHeight: 1.55, color: r.derinSoluk, textAlign: 'center' }}>{tt('İzlediğin her reklam rafta bir kandil yakar. Kandiller her gece sönüp yeniden dolar.')}</p>
      </section>

      {ODULLER.map((o, i) => {
        const acik = o.tur === 'tesbih' && durum.acilan[o.id];
        return (
          <motion.section key={o.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            style={{ display: 'grid', gridTemplateColumns: 'auto minmax(0,1fr)', gap: 14, alignItems: 'center', padding: 14, borderRadius: 20, background: r.kart, border: `1px solid ${acik ? alfa('#10B981', 0.4) : r.kenar}` }}>
            <span style={{ position: 'relative', width: 64, height: 64, borderRadius: 18, display: 'grid', placeItems: 'center', background: r.derin }}>
              <OdulSimge odul={o} r={r} boy={50} />
              {o.tur === 'tesbih' && !acik && <span style={{ position: 'absolute', right: -6, top: -6 }}><KilitRozet r={r} /></span>}
            </span>
            <div style={{ minWidth: 0, display: 'grid', gap: 9 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 16.5, fontWeight: 700 }}>{tt(o.ad)}</span>
                  <Taneler n={durum.ilerleme[o.id] || 0} toplam={o.gerekli} r={r} />
                </div>
                <span style={{ display: 'block', marginTop: 3, fontSize: 12, lineHeight: 1.5, color: r.ikinci }}>{tt(o.aciklama)}</span>
              </div>
              <IzleDugmesi odul={o} durum={durum} r={r} onIzle={izle} mesgul={mesgul} tt={tt} koyu={false} />
            </div>
          </motion.section>
        );
      })}
    </div>
  );
}

// ─── 2) HAZİNE SANDIĞI ───────────────────────────────────
function Sandik({ r, oran, acik }) {
  const C = 2 * Math.PI * 92;
  return (
    <svg width="230" height="230" viewBox="0 0 230 230" aria-hidden="true">
      <circle cx="115" cy="115" r="92" fill="none" stroke={alfa('#fff', 0.1)} strokeWidth="7" />
      <circle cx="115" cy="115" r="92" fill="none" stroke={r.altin} strokeWidth="7" strokeLinecap="round" strokeDasharray={`${oran * C} ${C}`} transform="rotate(-90 115 115)" style={{ transition: 'stroke-dasharray .6s ease' }} />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <circle key={a} cx={115 + 104 * Math.cos((a * Math.PI) / 180)} cy={115 + 104 * Math.sin((a * Math.PI) / 180)} r="2" fill={alfa(r.altin, 0.5)} />
      ))}
      {/* sandık gövdesi */}
      <rect x="62" y="112" width="106" height="58" rx="8" fill={alfa(r.altin, 0.28)} stroke={r.altinParlak} strokeWidth="2" />
      <path d="M62 132 H168" stroke={r.altin} strokeWidth="2" />
      <path d="M82 112 V170 M148 112 V170" stroke={alfa(r.altin, 0.8)} strokeWidth="3" />
      <rect x="106" y="124" width="18" height="20" rx="3" fill={r.altin} />
      <circle cx="115" cy="133" r="3" fill={r.derinKoyu} />
      {/* kapak (açılınca geriye döner) */}
      <g className={acik ? 'odl-kapak acik' : 'odl-kapak'} style={{ transformOrigin: '115px 112px' }}>
        <path d="M62 112 C62 86 168 86 168 112 Z" fill={alfa(r.altin, 0.4)} stroke={r.altinParlak} strokeWidth="2" />
        <path d="M82 112 C82 93 82 93 82 92 M148 112 C148 93 148 93 148 92" stroke={alfa(r.altin, 0.8)} strokeWidth="3" />
      </g>
      {acik && <circle cx="115" cy="100" r="26" fill={alfa('#FFE6A8', 0.35)} className="odl-hale" style={{ transformOrigin: '115px 100px' }} />}
    </svg>
  );
}

function HazineSandigi({ r, tt, durum, izle, mesgul, secili, setSecili }) {
  const o = ODULLER.find((x) => x.id === secili) || ODULLER[0];
  const n = durum.ilerleme[o.id] || 0;
  const acik = o.tur === 'tesbih' && durum.acilan[o.id];
  const oran = acik ? 1 : n / o.gerekli;
  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <div className="syr-yatay" style={{ display: 'flex', gap: 8, overflowX: 'auto', padding: '2px 0 4px' }}>
        {ODULLER.map((x) => (
          <button key={x.id} type="button" onClick={() => setSecili(x.id)} data-testid={`hazine-sec-${x.id}`}
            style={{ flexShrink: 0, display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 12px 5px 5px', borderRadius: 999, cursor: 'pointer', fontSize: 12.5, fontWeight: 700, background: x.id === o.id ? r.derin : r.kart, color: x.id === o.id ? r.altinParlak : r.metin, border: `1px solid ${x.id === o.id ? r.altin : r.kenar}` }}>
            <OdulSimge odul={x} r={r} boy={26} /> {tt(x.ad)}
          </button>
        ))}
      </div>
      <section data-testid="hazine-sandigi" style={{ position: 'relative', overflow: 'hidden', borderRadius: 28, padding: '18px 18px 20px', textAlign: 'center', color: r.derinYazi, background: `radial-gradient(circle at 50% 38%, ${r.derinAcik}, ${r.derin} 55%, ${r.derinKoyu})`, border: `1px solid ${r.derinKenar}`, boxShadow: r.hale }}>
        <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', color: r.altinParlak }}>{tt('Sandıktaki ödül')}</span>
        <h2 style={{ margin: '4px 0 0', fontFamily: "'Playfair Display', serif", fontSize: 24, color: '#fff' }}>{tt(o.ad)}</h2>
        <div className={!acik && oran > 0 ? 'odl-salla' : undefined} style={{ display: 'grid', placeItems: 'center', margin: '4px 0' }}>
          <div style={{ position: 'relative' }}>
            <Sandik r={r} oran={oran} acik={!!acik} />
            <span style={{ position: 'absolute', left: '50%', top: 30, transform: 'translateX(-50%)', opacity: acik ? 1 : 0.9 }}><OdulSimge odul={o} r={r} boy={acik ? 58 : 44} /></span>
          </div>
        </div>
        <p style={{ margin: '0 0 12px', fontSize: 12.5, color: r.derinSoluk }}>{acik ? tt('Bu ödül açıldı.') : o.gerekli > 1 ? `${n}/${o.gerekli} ${tt('reklam izlendi')} · ` : ''}{tt(o.aciklama)}</p>
        <div style={{ maxWidth: 320, margin: '0 auto' }}>
          <IzleDugmesi odul={o} durum={durum} r={r} onIzle={izle} mesgul={mesgul} tt={tt} />
        </div>
      </section>
    </div>
  );
}

// ─── 3) ÖDÜL VİTRİNİ ─────────────────────────────────────
function OdulVitrini({ r, tt, durum, izle, mesgul }) {
  return (
    <div className="syr-yatay" data-testid="odul-vitrini" style={{ display: 'flex', gap: 14, overflowX: 'auto', scrollSnapType: 'x mandatory', padding: '4px 16px 16px', margin: '0 -16px' }}>
      {ODULLER.map((o, i) => {
        const acik = o.tur === 'tesbih' && durum.acilan[o.id];
        const vurgu = o.renk ? o.renk[1] : r.altin;
        return (
          <motion.section key={o.id} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}
            style={{ flexShrink: 0, width: 'min(78vw, 300px)', scrollSnapAlign: 'center', display: 'flex', flexDirection: 'column', borderRadius: 28, overflow: 'hidden', color: r.derinYazi, background: r.derin, border: `1px solid ${alfa(r.altin, 0.35)}`, boxShadow: r.hale }}>
            <div className="syr-geo" style={{ '--syr-nokta': alfa(r.altin, 0.14), '--syr-nokta2': alfa(r.altin, 0.06), position: 'relative', height: 170, display: 'grid', placeItems: 'center', background: `radial-gradient(circle at 50% 60%, ${alfa(vurgu, 0.45)}, transparent 65%), ${r.derinKoyu}` }}>
              <span className="odl-yuz" style={{ animationDelay: `${i * 0.4}s` }}><OdulSimge odul={o} r={r} boy={104} /></span>
              <span style={{ position: 'absolute', top: 12, left: 12, fontSize: 10.5, fontWeight: 800, letterSpacing: '0.1em', padding: '4px 9px', borderRadius: 8, background: alfa('#000', 0.35), color: r.altinParlak }}>
                {o.tur === 'reklamsiz' ? tt('SÜRELİ') : tt('KALICI')}
              </span>
              {o.tur === 'tesbih' && !acik && <span style={{ position: 'absolute', top: 12, right: 12 }}><KilitRozet r={r} /></span>}
            </div>
            <div style={{ padding: '14px 16px 16px', display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 19, fontWeight: 700, color: '#fff' }}>{tt(o.ad)}</span>
                <Taneler n={durum.ilerleme[o.id] || 0} toplam={o.gerekli} r={r} koyu />
              </div>
              <span style={{ fontSize: 12.5, lineHeight: 1.55, color: r.derinSoluk, flex: 1 }}>{tt(o.aciklama)}</span>
              <IzleDugmesi odul={o} durum={durum} r={r} onIzle={izle} mesgul={mesgul} tt={tt} />
            </div>
          </motion.section>
        );
      })}
    </div>
  );
}
