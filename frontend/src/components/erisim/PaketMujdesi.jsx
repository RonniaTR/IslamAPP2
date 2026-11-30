import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, BookOpen, Palette, Image as ImageIcon, Headphones, CircleDot, X, Moon } from 'lucide-react';
import { useTheme, kandilTemasi } from '../../contexts/ThemeContext';
import { useTx } from '../../i18n';
import { siyerRenk } from '../../pages/siyer/siyerRenk';
import { alfa } from '../../styles/renk';
import { aradaAcilanPaketler, paketAcikMi, useErisimPuani, PAKET_TURLERI } from '../../services/paketler';
import { yeniAcilanlar } from '../../services/erisim';
import { getActiveNight } from '../../services/islamicCalendar';
import kitap from '../../data/muslumanOlmak/kitap';
import mecmua from '../../data/muslumanOlmak/mecmua';
import mecmua2 from '../../data/muslumanOlmak/mecmua2';

// ✨ PAKET MÜJDESİ — erişim puanı bir eşiği geçince (kitap bâbı, mecmua yazısı ya da paket):
//   "Artık yeterli bilgiye eriştin; bunlara erişebilirsin." Puan harcanmaz, hiçbir şey düşmez.
// + Kandil gecesi hatırlatması: paket açıksa, mübarek gecede o gecenin temasını önerir; gece bitince eski temaya döner.
// Okuma, ibadet ve çocuk ekranlarında araya girmez; oradan çıkınca gösterilir.

const GORULEN = 'erisim_gorulen';
const SESSIZ = ['/kids', '/quran', '/mushaf', '/surah', '/dhikr/', '/namaz', '/qibla', '/hatim', '/hifz', '/odul', '/donus'];
const YAYINLAR = [kitap, mecmua, mecmua2];
const YAYIN_TUR = { 'musluman-olmak': 'kitap', 'hikmet-mecmuasi-1': 'mecmua', 'hikmet-mecmuasi-2': 'mecmua2' };
const SIMGE = { tesbih: CircleDot, tema: Palette, cerceve: ImageIcon, ses: Headphones };

export function goruldu(puan) { try { localStorage.setItem(GORULEN, String(puan)); } catch { /* */ } }

export default function PaketMujdesi() {
  const konum = useLocation();
  const navigate = useNavigate();
  const { theme, themeId, setTheme, themes } = useTheme();
  const tt = useTx();
  const r = useMemo(() => siyerRenk(theme), [theme]);
  const puan = useErisimPuani();
  const [liste, setListe] = useState(null);
  const [kandil, setKandil] = useState(null);
  const sessiz = SESSIZ.some((y) => konum.pathname.startsWith(y)) || (konum.pathname.startsWith('/musluman-olmak') && konum.search.includes('oku='));

  // Eşik geçildi mi?
  useEffect(() => {
    let ham = null;
    try { ham = localStorage.getItem(GORULEN); } catch { /* */ }
    if (ham === null) { goruldu(puan); return; } // ilk açılış: zaten açık olanlar "yeni" sayılmaz
    if (sessiz || liste) return;
    const onceki = Number(ham) || 0;
    if (puan <= onceki) return;
    const bolumler = yeniAcilanlar(YAYINLAR, onceki, puan).map((x) => ({
      anahtar: `${x.yayin.id}:${x.bolum.id}`, ad: x.bolum.baslik, alt: x.yayin.kisaAd || x.yayin.baslik, simge: BookOpen,
      yol: `/musluman-olmak?oku=${YAYIN_TUR[x.yayin.id]}&bolum=${x.bolum.id}`,
    }));
    const paketler = aradaAcilanPaketler(onceki, puan).map((p) => ({
      anahtar: p.id, ad: p.ad, alt: tt(PAKET_TURLERI[p.tur].ad), simge: SIMGE[p.tur] || Sparkles, yol: p.yol || PAKET_TURLERI[p.tur].yol,
    }));
    const hepsi = [...bolumler, ...paketler];
    if (hepsi.length) setListe(hepsi); else goruldu(puan);
  }, [puan, sessiz, liste, tt]);

  // Kandil gecesi hatırlatması / gece bitince eski temaya dönüş
  useEffect(() => {
    if (sessiz) return;
    const gece = getActiveNight();
    let oto = null; let onceki = null; let gosterilen = null;
    try { oto = localStorage.getItem('kandil_oto'); onceki = localStorage.getItem('kandil_onceki_tema'); gosterilen = localStorage.getItem('kandil_oneri'); } catch { /* */ }
    if (!gece) {
      // gece bitti: kandil temasını biz açtıysak eski temaya dön
      if (oto && themeId === oto && onceki && themes[onceki]) {
        setTheme(onceki);
        try { localStorage.removeItem('kandil_oto'); } catch { /* */ }
      }
      return;
    }
    const temaId = kandilTemasi(gece.id);
    if (!temaId || themeId === temaId || gosterilen === gece.id) return;
    if (!paketAcikMi('kandil_temalari', puan)) return;
    setKandil({ gece, temaId });
  }, [sessiz, themeId, puan]); // eslint bilinçli: setTheme/themes sabit

  const kapat = () => { goruldu(puan); setListe(null); };
  const git = (yol) => { kapat(); navigate(yol); };
  const kandilKapat = () => { try { localStorage.setItem('kandil_oneri', kandil.gece.id); } catch { /* */ } setKandil(null); };
  const kandilUygula = () => {
    try {
      localStorage.setItem('kandil_onceki_tema', themeId);
      localStorage.setItem('kandil_oto', kandil.temaId);
    } catch { /* */ }
    setTheme(kandil.temaId);
    kandilKapat();
  };

  return (
    <AnimatePresence>
      {liste && (
        <motion.div key="mujde" data-testid="paket-mujdesi" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={kapat}
          style={{ position: 'fixed', inset: 0, zIndex: 380, background: alfa(r.derinKoyu, 0.82), backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', display: 'grid', placeItems: 'center', padding: 20 }}>
          <motion.div onClick={(e) => e.stopPropagation()} initial={{ scale: 0.86, y: 30 }} animate={{ scale: 1, y: 0 }} transition={{ type: 'spring', damping: 17, stiffness: 190 }}
            style={{ position: 'relative', width: '100%', maxWidth: 380, maxHeight: '86vh', overflowY: 'auto', borderRadius: 28, padding: '26px 18px 18px', color: r.derinYazi, background: `linear-gradient(165deg, ${r.derinAcik}, ${r.derin} 55%, ${r.derinKoyu})`, border: `1px solid ${alfa(r.altin, 0.5)}`, boxShadow: r.hale }}>
            <button type="button" aria-label={tt('Kapat')} onClick={kapat} style={{ position: 'absolute', top: 12, right: 12, width: 34, height: 34, borderRadius: 11, border: `1px solid ${r.derinCizgi}`, background: 'transparent', color: r.derinYazi, display: 'grid', placeItems: 'center', cursor: 'pointer' }}><X size={16} /></button>
            <div style={{ position: 'relative', width: 92, height: 92, margin: '0 auto 12px' }}>
              <span className="odl-isin" style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: `conic-gradient(from 0deg, transparent, ${alfa(r.altin, 0.5)}, transparent 25%, transparent 50%, ${alfa(r.altin, 0.5)}, transparent 75%)` }} />
              <span style={{ position: 'absolute', inset: 14, borderRadius: '50%', background: r.derinKoyu, border: `1px solid ${alfa(r.altin, 0.6)}`, display: 'grid', placeItems: 'center', color: r.altinParlak }}><Sparkles size={28} /></span>
            </div>
            <h3 style={{ margin: 0, textAlign: 'center', fontFamily: "'Playfair Display', serif", fontSize: 23, lineHeight: 1.25, color: '#fff' }}>{tt('Artık yeterli bilgiye eriştin')}</h3>
            <p style={{ margin: '6px 0 14px', textAlign: 'center', fontSize: 13, lineHeight: 1.55, color: r.derinSoluk }}>{tt('Emeğinle biriken puanın bu eşiği geçti. Artık bunlara erişebilirsin; puanından hiçbir şey eksilmedi.')}</p>
            <div style={{ display: 'grid', gap: 8 }}>
              {liste.map((x) => {
                const S = x.simge;
                return (
                  <button key={x.anahtar} type="button" onClick={() => git(x.yol)} data-testid={`mujde-${x.anahtar}`}
                    style={{ display: 'flex', alignItems: 'center', gap: 11, textAlign: 'start', padding: '10px 12px', borderRadius: 15, border: `1px solid ${alfa(r.altin, 0.35)}`, background: alfa('#000', 0.22), color: r.derinYazi, cursor: 'pointer' }}>
                    <span style={{ width: 36, height: 36, borderRadius: 11, flexShrink: 0, display: 'grid', placeItems: 'center', background: alfa(r.altin, 0.16), color: r.altinParlak }}><S size={18} /></span>
                    <span style={{ minWidth: 0, flex: 1 }}>
                      <span style={{ display: 'block', fontWeight: 800, fontSize: 14 }}>{tt(x.ad)}</span>
                      <span style={{ display: 'block', fontSize: 11.5, color: r.derinSoluk }}>{tt(x.alt)}</span>
                    </span>
                    <span style={{ fontSize: 12, fontWeight: 800, color: r.altinParlak }}>{tt('Aç')} ›</span>
                  </button>
                );
              })}
            </div>
            <button type="button" onClick={kapat} style={{ marginTop: 14, width: '100%', height: 44, borderRadius: 14, border: 'none', cursor: 'pointer', fontWeight: 800, fontSize: 14, color: r.derinKoyu, background: `linear-gradient(140deg, ${r.altinParlak}, ${r.altin})` }}>{tt('Elhamdülillah')}</button>
          </motion.div>
        </motion.div>
      )}
      {!liste && kandil && (
        <motion.div key="kandil" data-testid="kandil-onerisi" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }}
          style={{ position: 'fixed', left: 14, right: 14, bottom: 'calc(var(--alt-bosluk, 96px) + 10px)', zIndex: 370, maxWidth: 460, margin: '0 auto', borderRadius: 22, padding: 14, display: 'flex', gap: 12, alignItems: 'center', color: themes[kandil.temaId].textPrimary, background: `linear-gradient(140deg, ${themes[kandil.temaId].surfaceLight}, ${themes[kandil.temaId].bg})`, border: `1px solid ${themes[kandil.temaId].gold}66`, boxShadow: '0 18px 40px -16px rgba(0,0,0,0.6)' }}>
          <span style={{ width: 44, height: 44, borderRadius: 14, flexShrink: 0, display: 'grid', placeItems: 'center', background: `${themes[kandil.temaId].gold}22`, color: themes[kandil.temaId].gold }}><Moon size={22} /></span>
          <span style={{ flex: 1, minWidth: 0 }}>
            <span style={{ display: 'block', fontWeight: 800, fontSize: 14 }}>{tt('Bu gece')} {tt(kandil.gece.name)}</span>
            <span style={{ display: 'block', fontSize: 12, opacity: 0.75 }}>{tt(themes[kandil.temaId].name)} {tt('teması hazır; gece bitince eski temana dönülür.')}</span>
          </span>
          <span style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <button type="button" onClick={kandilUygula} data-testid="kandil-uygula" style={{ height: 32, padding: '0 12px', borderRadius: 10, border: 'none', background: themes[kandil.temaId].gold, color: '#1A1406', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>{tt('Temayı aç')}</button>
            <button type="button" onClick={kandilKapat} style={{ height: 26, borderRadius: 9, border: 'none', background: 'transparent', color: 'inherit', opacity: 0.7, fontSize: 11.5, cursor: 'pointer' }}>{tt('Şimdi değil')}</button>
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
