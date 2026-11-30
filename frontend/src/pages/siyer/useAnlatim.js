// 🎙️ SESLİ SİYER — anlatım motoru.
//   kip 'kayit' → sahnenin ses kaydı (sahne.ses.url) çalar: gerçek süre, hız, ileri-geri sarma.
//   kip 'cihaz' → kayıt yoksa cihazın Türkçe sesiyle cümle cümle okunur. Cümle cümle okumak üç işe yarar:
//                 uzun metinlerde tarayıcının sesi kesmesini önler, dalgadan sarmayı mümkün kılar,
//                 tam ekran dinlemede okunan cümleyi gösterir. Süre, harf sayısından tahmin edilir.
//   kip 'yok'   → cihaz sesli okumayı desteklemiyor.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { anlatiCumleleri } from '../../data/siyer/perdeler';
import { enIyiTurkceSes, anlatimHizi } from '../../services/anlatim';
import { sesKaydi } from '../../services/paketler';

const HARF_SN = 14;            // Türkçe cihaz sesinde saniyede okunan yaklaşık harf (1x)
const HIZLAR = [1, 1.25, 1.5, 0.85];
const HIZ_ANAHTAR = 'siyer_hiz';

// Cihaz sesi: Ayarlar → Sesli anlatım'da seçilen ses (yoksa en doğal Türkçe ses), oradaki hız × buradaki hız.
const trSesi = () => enIyiTurkceSes();

// Ses kaydı önceliği: sahne.ses (eski alan) → data/sesKatalogu.js ('siyer:p1/fil').
// Kayıt herkese açılmadıysa yalnız "Siyer & Kıssa · Erken Dinleyici" paketi açık olana çalar; diğerine cihaz sesi.
export function useAnlatim(sahne, { onBitti, kayitAnahtari, puan } = {}) {
  const kayitBilgi = useMemo(() => (kayitAnahtari ? sesKaydi(kayitAnahtari, puan) : { durum: 'yok' }), [kayitAnahtari, puan]);
  const katalogUrl = kayitBilgi.durum === 'acik' || kayitBilgi.durum === 'erken-acik' ? kayitBilgi.kayit.url : null;
  const url = (sahne && sahne.ses && sahne.ses.url) || katalogUrl;
  const ttsVar = typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function';
  const kip = url ? 'kayit' : ttsVar ? 'cihaz' : 'yok';

  // Anlatım metni Türkçedir; kalıp sözler de Türkçe okunur (tt'ye bağlanmaz, her çizimde yeniden kurulmasın).
  const cumleler = useMemo(() => (sahne ? anlatiCumleleri(sahne) : []), [sahne]);
  const baslar = useMemo(() => { let t = 0; return cumleler.map((c) => { const b = t; t += c.length + 1; return b; }); }, [cumleler]);
  const toplamHarf = useMemo(() => cumleler.reduce((t, c) => t + c.length + 1, 0), [cumleler]);

  const [hiz, setHizDurum] = useState(() => { try { return Number(localStorage.getItem(HIZ_ANAHTAR)) || 1; } catch { return 1; } });
  const [caliyor, setCaliyor] = useState(false);
  const [an, setAn] = useState(0);
  const [kayitSure, setKayitSure] = useState(0);
  const [indis, setIndis] = useState(0);
  const [hata, setHata] = useState('');

  const hizRef = useRef(hiz);
  const indisRef = useRef(0);
  const jeton = useRef(0);
  const bas = useRef(0);
  const soz = useRef(null);
  const ses = useRef(null);
  const bittiRef = useRef(onBitti);
  bittiRef.current = onBitti;
  const caliyorRef = useRef(false);

  const cihazSure = toplamHarf / HARF_SN / hiz;
  const sure = kip === 'kayit' ? (kayitSure || (sahne && sahne.ses && sahne.ses.sure) || (kayitBilgi.kayit && kayitBilgi.kayit.sure) || 0) : cihazSure;

  const caliyorYap = (v) => { caliyorRef.current = v; setCaliyor(v); };

  // ── cihaz sesi ──
  const sus = useCallback(() => {
    jeton.current += 1;
    try { window.speechSynthesis.cancel(); } catch { /* yok */ }
  }, []);

  const konus = useCallback((i) => {
    const s = window.speechSynthesis;
    if (i >= cumleler.length) {
      sus();
      indisRef.current = 0; setIndis(0);
      setAn(toplamHarf / HARF_SN / hizRef.current);
      caliyorYap(false);
      if (bittiRef.current) bittiRef.current();
      return;
    }
    const j = jeton.current + 1;
    jeton.current = j;
    const u = new window.SpeechSynthesisUtterance(cumleler[i]);
    u.lang = 'tr-TR';
    const v = trSesi();
    if (v) u.voice = v;
    u.rate = Math.min(2, hizRef.current * anlatimHizi());
    u.onstart = () => { if (j === jeton.current) bas.current = performance.now(); };
    u.onend = () => { if (j === jeton.current) konus(i + 1); };
    u.onerror = (e) => {
      if (j !== jeton.current) return;
      if (e && (e.error === 'interrupted' || e.error === 'canceled')) return;
      caliyorYap(false);
      setHata('Sesli okuma başlatılamadı');
    };
    soz.current = u; // çöp toplayıcı sözü erken silmesin (Chrome'da onend kaybolur)
    indisRef.current = i; setIndis(i);
    bas.current = performance.now();
    const mesgul = s.speaking || s.pending;
    if (mesgul) {
      s.cancel();
      setTimeout(() => { if (j === jeton.current) s.speak(u); }, 60);
    } else {
      s.speak(u);
    }
  }, [cumleler, toplamHarf, sus]);

  // cihaz sesinde ilerleme: okunan cümlenin başı + geçen süre (cümle uzunluğuyla sınırlı)
  useEffect(() => {
    if (kip !== 'cihaz' || !caliyor) return undefined;
    const t = setInterval(() => {
      const i = indisRef.current;
      const gecen = ((performance.now() - bas.current) / 1000) * HARF_SN * hizRef.current;
      const harf = (baslar[i] || 0) + Math.min(gecen, (cumleler[i] || '').length);
      setAn(harf / HARF_SN / hizRef.current);
    }, 200);
    return () => clearInterval(t);
  }, [kip, caliyor, baslar, cumleler]);

  // ── kayıt ──
  useEffect(() => {
    if (kip !== 'kayit') return undefined;
    const a = new Audio(url);
    a.preload = 'metadata';
    a.playbackRate = hizRef.current;
    a.ontimeupdate = () => setAn(a.currentTime);
    a.onloadedmetadata = () => { if (Number.isFinite(a.duration)) setKayitSure(a.duration); };
    a.onended = () => { caliyorYap(false); if (bittiRef.current) bittiRef.current(); };
    a.onerror = () => { caliyorYap(false); setHata('Ses kaydı açılamadı'); };
    ses.current = a;
    return () => { a.pause(); a.removeAttribute('src'); a.load(); ses.current = null; };
  }, [kip, url]);

  // sahne değişince her şey baştan
  useEffect(() => {
    sus();
    caliyorYap(false);
    setAn(0); setIndis(0); indisRef.current = 0; setHata(''); setKayitSure(0);
  }, [sahne, sus]);

  useEffect(() => () => { sus(); }, [sus]);

  const oynat = useCallback(() => {
    setHata('');
    if (kip === 'kayit' && ses.current) {
      ses.current.play().then(() => caliyorYap(true)).catch(() => setHata('Ses kaydı açılamadı'));
      return;
    }
    if (kip !== 'cihaz') return;
    caliyorYap(true);
    // bitmişse baştan, değilse kaldığı cümleden
    const i = an >= cihazSure - 0.5 ? 0 : indisRef.current;
    konus(i);
  }, [kip, an, cihazSure, konus]);

  const duraklat = useCallback(() => {
    if (kip === 'kayit' && ses.current) ses.current.pause();
    if (kip === 'cihaz') {
      sus();
      const i = indisRef.current;
      setAn((baslar[i] || 0) / HARF_SN / hizRef.current);
    }
    caliyorYap(false);
  }, [kip, sus, baslar]);

  const degistir = useCallback(() => (caliyorRef.current ? duraklat() : oynat()), [duraklat, oynat]);

  const sar = useCallback((oran) => {
    const o = Math.max(0, Math.min(1, oran));
    if (kip === 'kayit' && ses.current) {
      const d = ses.current.duration || sure;
      if (d) { ses.current.currentTime = o * d; setAn(o * d); }
      return;
    }
    if (kip !== 'cihaz' || !cumleler.length) return;
    const hedef = o * toplamHarf;
    let i = 0;
    while (i + 1 < baslar.length && baslar[i + 1] <= hedef) i += 1;
    indisRef.current = i; setIndis(i);
    setAn((baslar[i] || 0) / HARF_SN / hizRef.current);
    if (caliyorRef.current) konus(i);
  }, [kip, sure, cumleler, toplamHarf, baslar, konus]);

  const hizDegistir = useCallback((h) => {
    hizRef.current = h;
    setHizDurum(h);
    try { localStorage.setItem(HIZ_ANAHTAR, String(h)); } catch { /* kota */ }
    if (ses.current) ses.current.playbackRate = h;
    if (kip === 'cihaz') {
      const i = indisRef.current;
      setAn((baslar[i] || 0) / HARF_SN / h);
      if (caliyorRef.current) konus(i);
    }
  }, [kip, baslar, konus]);

  const hizDongu = useCallback(() => {
    const i = HIZLAR.indexOf(hizRef.current);
    hizDegistir(HIZLAR[(i + 1) % HIZLAR.length]);
  }, [hizDegistir]);

  /** Önceki/sonraki cümle (cihaz sesi) ya da 10 sn (kayıt). */
  const adim = useCallback((yon) => {
    if (kip === 'kayit' && ses.current) {
      const d = ses.current.duration || sure;
      ses.current.currentTime = Math.max(0, Math.min(d, ses.current.currentTime + yon * 10));
      return;
    }
    if (kip !== 'cihaz') return;
    const i = Math.max(0, Math.min(cumleler.length - 1, indisRef.current + yon));
    indisRef.current = i; setIndis(i);
    setAn((baslar[i] || 0) / HARF_SN / hizRef.current);
    if (caliyorRef.current) konus(i);
  }, [kip, sure, cumleler, baslar, konus]);

  return {
    kip,
    kayitBilgi,
    caliyor,
    an: Math.min(an, sure || an),
    sure,
    oran: sure ? Math.min(1, an / sure) : 0,
    hiz,
    hata,
    cumle: kip === 'cihaz' ? cumleler[indis] : '',
    indis,
    cumleSayisi: cumleler.length,
    oynat,
    duraklat,
    degistir,
    sar,
    adim,
    hizDegistir,
    hizDongu,
  };
}
