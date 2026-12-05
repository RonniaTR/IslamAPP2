// 📲 "Uygulamayı yükle" ekranı (web sürümü için)
//
// Web'den açıldığında, cihaz uygulamayı henüz yüklememişse açılışta çıkar:
//  · Chrome / Edge (Android, Windows, Mac): tek dokunuşla "Yükle" (beforeinstallprompt).
//  · iPhone / iPad (Safari, Chrome, Edge): Paylaş → Ana Ekrana Ekle adımları, düğmeyi gösteren ok ile.
//  · Mac Safari 17+: Dosya → Dock'a Ekle adımları.
//  · Uygulama içi tarayıcılar (Instagram, WhatsApp, Google uygulaması…): önce Safari'de / tarayıcıda açma yolu.
// Yüklü (standalone) açılışta, mağaza (Capacitor) sürümünde hiç görünmez.
// "Şimdi değil" bir gün erteler; "Bir daha gösterme" kalıcı kapatır.
// Başka yerden açmak için: uygulamaYukleAc()  (Ayarlar'daki düğme bunu kullanır)

import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Capacitor } from '@capacitor/core';

const ERTE = 'uygulama_yukle_erte';
const KAPALI = 'uygulama_yukle_kapali';
const ACMA_OLAYI = 'uygulama-yukle-ac';
const GUN = 24 * 60 * 60 * 1000;

// beforeinstallprompt erken gelir; bileşen bağlanmadan önce yakala
let bekleyenIstem = null;
const dinleyiciler = new Set();
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    bekleyenIstem = e;
    dinleyiciler.forEach((f) => f(e));
  });
  window.addEventListener('appinstalled', () => {
    bekleyenIstem = null;
    try { localStorage.setItem(KAPALI, 'yuklendi'); } catch { /* ignore */ }
    dinleyiciler.forEach((f) => f(null));
  });
}

export function uygulamaYukleAc() {
  window.dispatchEvent(new Event(ACMA_OLAYI));
}

export function yukluMu() {
  if (typeof window === 'undefined') return true;
  try {
    if (Capacitor.isNativePlatform()) return true;
  } catch { /* web */ }
  const mm = (q) => window.matchMedia && window.matchMedia(q).matches;
  return mm('(display-mode: standalone)') || mm('(display-mode: fullscreen)') || mm('(display-mode: minimal-ui)')
    || mm('(display-mode: window-controls-overlay)') || window.navigator.standalone === true;
}

export function cihazTani() {
  const ua = navigator.userAgent || '';
  const dokunmatikMac = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  const ios = /iPhone|iPad|iPod/.test(ua) || dokunmatikMac;
  const ipad = /iPad/.test(ua) || dokunmatikMac;
  const mac = !ios && /Macintosh|Mac OS X/.test(ua);
  const android = /Android/.test(ua);
  const uygulamaIci = /FBAN|FBAV|Instagram|WhatsApp|GSA\/|Line\/|Twitter|TikTok|musical_ly|Snapchat|LinkedInApp|Telegram/.test(ua);
  const chromeIos = /CriOS/.test(ua);
  const edgeIos = /EdgiOS/.test(ua);
  const firefox = /Firefox|FxiOS/.test(ua);
  const edge = /Edg\//.test(ua);
  const chrome = /Chrome\//.test(ua) && !edge && !/OPR\//.test(ua);
  const safari = /Safari/.test(ua) && !/Chrome|CriOS|FxiOS|EdgiOS|Edg\/|OPR|OPiOS|Firefox/.test(ua);
  const safariSurum = (() => {
    const m = ua.match(/Version\/(\d+)/);
    return m ? parseInt(m[1], 10) : 0;
  })();
  const iosSurum = (() => {
    const m = ua.match(/OS (\d+)_/);
    return m ? parseInt(m[1], 10) : 0;
  })();
  return { ios, ipad, mac, android, uygulamaIci, chromeIos, edgeIos, firefox, edge, chrome, safari, safariSurum, iosSurum };
}

// ───────────── simgeler
const PaylasSimge = ({ s = 22 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 3v12" />
    <path d="M7.5 7.5 12 3l4.5 4.5" />
    <path d="M8 10H6.5A1.5 1.5 0 0 0 5 11.5v8A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-8A1.5 1.5 0 0 0 17.5 10H16" />
  </svg>
);
const ArtiKare = ({ s = 22 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
    <rect x="4" y="4" width="16" height="16" rx="4" />
    <path d="M12 8.5v7M8.5 12h7" />
  </svg>
);
const UcNokta = ({ s = 22 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <circle cx="5.5" cy="12" r="1.9" /><circle cx="12" cy="12" r="1.9" /><circle cx="18.5" cy="12" r="1.9" />
  </svg>
);
const Dock = ({ s = 22 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="4" width="18" height="12" rx="2" />
    <path d="M6 20h12" /><path d="M9 16v4M15 16v4" />
  </svg>
);
const Yukle = ({ s = 22 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="4" width="18" height="13" rx="2" />
    <path d="M12 7.5v6M9.3 11 12 13.7 14.7 11" /><path d="M8 21h8" />
  </svg>
);

const Logo = () => (
  <svg width="64" height="64" viewBox="0 0 192 192" aria-hidden="true">
    <rect width="192" height="192" rx="40" fill="#0A1F14" />
    <path d="M96 24C60 24 32 52 32 88s28 64 64 64c-20-14-30-36-30-64s10-50 30-64z" fill="#D4AF37" />
    <circle cx="120" cy="50" r="6" fill="#D4AF37" />
  </svg>
);

// ───────────── hangi rehber
function rehberSec(c, istem) {
  if (istem) return { tur: 'tek' };
  if (c.uygulamaIci) {
    return {
      tur: 'adim',
      baslik: 'Önce tarayıcıda aç',
      adimlar: [
        { s: <UcNokta />, t: c.ios ? 'Sağ üst ya da alt köşedeki ••• menüsüne dokun.' : 'Sağ üstteki ⋮ menüsüne dokun.' },
        { s: c.ios ? <PaylasSimge /> : <Yukle />, t: c.ios ? '"Safari\'de Aç" (ya da "Tarayıcıda Aç") seç.' : '"Tarayıcıda aç" / "Chrome\'da aç" seç.' },
        { s: <ArtiKare />, t: 'Açılan sayfada bu ekran yeniden çıkar; oradan yükle.' },
      ],
      bagKopyala: true,
    };
  }
  if (c.ios) {
    const safariAlt = c.safari && !c.ipad;
    const ios26 = c.iosSurum >= 26;
    let ilk;
    if (c.chromeIos || c.edgeIos) ilk = 'Adres çubuğunun sağındaki Paylaş düğmesine dokun.';
    else if (c.ipad) ilk = 'Sağ üstteki Paylaş düğmesine dokun.';
    else if (ios26) ilk = 'Alttaki ••• düğmesine, sonra Paylaş\'a dokun.';
    else ilk = 'Alttaki Paylaş düğmesine dokun.';
    return {
      tur: 'adim',
      baslik: 'Ana ekranına ekle',
      ok: safariAlt ? 'asagi' : 'yukari',
      adimlar: [
        { s: ios26 && safariAlt ? <UcNokta /> : <PaylasSimge />, t: ilk },
        { s: <ArtiKare />, t: 'Listede "Ana Ekrana Ekle"yi seç. Görmüyorsan listeyi aşağı kaydır ya da "Daha Fazla"ya dokun.' },
        { s: <span style={{ fontWeight: 800, fontSize: 14 }}>Ekle</span>, t: 'Sağ üstteki "Ekle"ye dokun. "Web Uygulaması Olarak Aç" çıkarsa açık kalsın.' },
      ],
      not: c.firefox ? 'Firefox\'ta bu seçenek yoksa sayfayı Safari\'de aç.' : null,
    };
  }
  if (c.mac && c.safari) {
    if (c.safariSurum && c.safariSurum < 17) {
      return {
        tur: 'adim',
        baslik: 'Safari\'yi güncelle',
        adimlar: [
          { s: <Dock />, t: 'Mac\'te uygulama olarak eklemek Safari 17 (macOS Sonoma) ve sonrasında var.' },
          { s: <Yukle />, t: 'Sistem Ayarları → Genel → Yazılım Güncelleme\'den güncelle ya da sayfayı Chrome ile aç.' },
        ],
      };
    }
    return {
      tur: 'adim',
      baslik: 'Dock\'a ekle',
      adimlar: [
        { s: <span style={{ fontWeight: 800, fontSize: 13 }}>Dosya</span>, t: 'Üstteki menü çubuğunda "Dosya"ya tıkla.' },
        { s: <Dock />, t: '"Dock\'a Ekle…" seç. (Araç çubuğundaki Paylaş düğmesinde de var.)' },
        { s: <span style={{ fontWeight: 800, fontSize: 13 }}>Ekle</span>, t: '"Ekle"ye tıkla. Uygulama Dock\'ta ve Launchpad\'de kendi penceresiyle açılır.' },
      ],
    };
  }
  if (c.firefox) {
    return {
      tur: 'adim',
      baslik: 'Uygulama olarak yükle',
      adimlar: [
        { s: <Yukle />, t: c.android ? '⋮ menüsünden "Yükle" ya da "Ana ekrana ekle"yi seç.' : 'Firefox masaüstünde uygulama yüklemeyi desteklemiyor. Sayfayı Safari, Chrome ya da Edge ile aç.' },
      ],
    };
  }
  if (c.android) {
    return {
      tur: 'adim',
      baslik: 'Ana ekranına ekle',
      ok: 'yukari',
      adimlar: [
        { s: <UcNokta />, t: 'Sağ üstteki ⋮ menüsüne dokun.' },
        { s: <Yukle />, t: '"Uygulamayı yükle" ya da "Ana ekrana ekle"yi seç.' },
      ],
    };
  }
  // Chrome / Edge masaüstü (istem henüz gelmediyse)
  return {
    tur: 'adim',
    baslik: 'Uygulama olarak yükle',
    ok: 'yukari',
    adimlar: c.edge
      ? [
        { s: <Yukle />, t: 'Adres çubuğunun sağındaki yükle simgesine tıkla.' },
        { s: <UcNokta />, t: 'Görmüyorsan ··· → Uygulamalar → "Bu siteyi uygulama olarak yükle".' },
      ]
      : [
        { s: <Yukle />, t: 'Adres çubuğunun sağındaki yükle simgesine tıkla.' },
        { s: <UcNokta />, t: 'Görmüyorsan ⋮ → "Yayınla, kaydet ve paylaş" → "Sayfayı uygulama olarak yükle…".' },
      ],
  };
}

// ───────────── bileşen
export default function UygulamaYukle() {
  const [acik, setAcik] = useState(false);
  const [istem, setIstem] = useState(bekleyenIstem);
  const [kopyalandi, setKopyalandi] = useState(false);
  const cihaz = useMemo(() => (typeof navigator !== 'undefined' ? cihazTani() : {}), []);
  const masaustu = !cihaz.ios && !cihaz.android;

  useEffect(() => {
    const f = (e) => {
      setIstem(e);
      if (!e) setAcik(false);
    };
    dinleyiciler.add(f);
    const elle = () => { if (!yukluMu()) setAcik(true); };
    window.addEventListener(ACMA_OLAYI, elle);

    let zamanlayici;
    if (!yukluMu()) {
      let kapali = null;
      let erte = 0;
      try {
        kapali = localStorage.getItem(KAPALI);
        erte = parseInt(localStorage.getItem(ERTE) || '0', 10);
      } catch { /* ignore */ }
      const yolUygun = !/^\/(auth|admin|oda)/.test(window.location.pathname);
      if (!kapali && Date.now() - erte > GUN && yolUygun) {
        zamanlayici = setTimeout(() => setAcik(true), 1400);
      }
    }
    return () => {
      dinleyiciler.delete(f);
      window.removeEventListener(ACMA_OLAYI, elle);
      clearTimeout(zamanlayici);
    };
  }, []);

  const rehber = rehberSec(cihaz, istem);

  const ertele = () => {
    try { localStorage.setItem(ERTE, String(Date.now())); } catch { /* ignore */ }
    setAcik(false);
  };
  const birDaha = () => {
    try { localStorage.setItem(KAPALI, '1'); } catch { /* ignore */ }
    setAcik(false);
  };
  const yukle = async () => {
    if (!istem) return;
    try {
      istem.prompt();
      const sonuc = await istem.userChoice;
      bekleyenIstem = null;
      setIstem(null);
      if (sonuc && sonuc.outcome === 'accepted') {
        try { localStorage.setItem(KAPALI, 'yuklendi'); } catch { /* ignore */ }
        setAcik(false);
      }
    } catch {
      /* tarayıcı reddetti */
    }
  };
  const kopyala = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setKopyalandi(true);
      setTimeout(() => setKopyalandi(false), 2200);
    } catch { /* ignore */ }
  };

  const altin = '#D4AF37';
  const okKonum = rehber.ok;

  return (
    <AnimatePresence>
      {acik && (
        <motion.div
          key="yukle-perde"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={ertele}
          style={{
            position: 'fixed', inset: 0, zIndex: 9000,
            background: 'rgba(3,10,7,0.62)', backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)',
            display: 'flex', alignItems: masaustu ? 'center' : 'flex-end', justifyContent: 'center',
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Uygulamayı yükle"
            initial={{ y: masaustu ? 24 : 420, opacity: masaustu ? 0 : 1 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: masaustu ? 24 : 420, opacity: 0 }}
            transition={{ type: 'spring', damping: 26, stiffness: 260 }}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%', maxWidth: masaustu ? 440 : 520,
              margin: masaustu ? 16 : 0,
              background: 'linear-gradient(180deg, #0F2E22 0%, #08241B 100%)',
              color: '#F3EEDD',
              borderRadius: masaustu ? 24 : '26px 26px 0 0',
              border: '1px solid rgba(212,175,55,0.28)',
              boxShadow: '0 -10px 50px rgba(0,0,0,0.45)',
              padding: `22px 22px ${masaustu ? '22px' : 'calc(22px + env(safe-area-inset-bottom))'}`,
              fontFamily: "'Noto Sans', system-ui, sans-serif",
              maxHeight: '88vh', overflowY: 'auto',
            }}
          >
            {!masaustu && <div style={{ width: 42, height: 5, borderRadius: 3, background: 'rgba(243,238,221,0.25)', margin: '-8px auto 16px' }} />}

            <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
              <Logo />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 21, fontWeight: 700, lineHeight: 1.2 }}>
                  İslami Yaşam Asistanı
                </div>
                <div style={{ fontSize: 13, color: 'rgba(243,238,221,0.7)', marginTop: 4 }}>
                  {masaustu ? 'Kendi penceresinde, Dock\'tan tek tıkla.' : 'Ana ekranında, tam ekran ve hızlı.'}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '16px 0 4px' }}>
              {['Tam ekran', 'Daha hızlı açılış', 'İnternetsiz meal', 'Ücretsiz'].map((x) => (
                <span key={x} style={{ fontSize: 11.5, fontWeight: 600, padding: '5px 10px', borderRadius: 999, background: 'rgba(212,175,55,0.12)', color: altin, border: '1px solid rgba(212,175,55,0.25)' }}>{x}</span>
              ))}
            </div>

            {rehber.tur === 'tek' ? (
              <button
                type="button"
                onClick={yukle}
                style={{
                  width: '100%', marginTop: 16, padding: '15px 18px', borderRadius: 16, border: 'none', cursor: 'pointer',
                  background: `linear-gradient(135deg, ${altin}, #B8912A)`, color: '#08241B', fontSize: 16, fontWeight: 800,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                }}
              >
                <Yukle s={20} /> Uygulamayı yükle
              </button>
            ) : (
              <>
                <div style={{ fontSize: 15, fontWeight: 700, margin: '16px 0 10px', color: altin }}>{rehber.baslik}</div>
                <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 10 }}>
                  {rehber.adimlar.map((a, i) => (
                    <li key={i} style={{ display: 'flex', gap: 12, alignItems: 'center', background: 'rgba(243,238,221,0.05)', borderRadius: 14, padding: '11px 12px' }}>
                      <span style={{ flex: '0 0 auto', width: 28, height: 28, borderRadius: 999, background: 'rgba(212,175,55,0.16)', color: altin, display: 'grid', placeItems: 'center', fontSize: 13, fontWeight: 800 }}>{i + 1}</span>
                      <span style={{ flex: '0 0 auto', minWidth: 40, height: 36, borderRadius: 10, background: '#F3EEDD', color: '#0A6CFF', display: 'grid', placeItems: 'center', padding: '0 6px' }}>{a.s}</span>
                      <span style={{ fontSize: 13.5, lineHeight: 1.45 }}>{a.t}</span>
                    </li>
                  ))}
                </ol>
                {rehber.not && <p style={{ fontSize: 12.5, color: 'rgba(243,238,221,0.65)', margin: '10px 2px 0' }}>{rehber.not}</p>}
                {rehber.bagKopyala && (
                  <button type="button" onClick={kopyala} style={{ marginTop: 12, width: '100%', padding: '12px 14px', borderRadius: 14, border: `1px solid ${altin}`, background: 'transparent', color: altin, fontWeight: 700, fontSize: 14, cursor: 'pointer' }}>
                    {kopyalandi ? 'Bağlantı kopyalandı ✓' : 'Bağlantıyı kopyala (Safari\'ye yapıştır)'}
                  </button>
                )}
              </>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, marginTop: 16 }}>
              <button type="button" onClick={birDaha} style={{ background: 'none', border: 'none', color: 'rgba(243,238,221,0.5)', fontSize: 12.5, cursor: 'pointer', padding: '8px 2px' }}>
                Bir daha gösterme
              </button>
              <button type="button" onClick={ertele} style={{ background: 'rgba(243,238,221,0.1)', border: 'none', color: '#F3EEDD', fontSize: 14, fontWeight: 600, cursor: 'pointer', padding: '10px 18px', borderRadius: 12 }}>
                Şimdi değil
              </button>
            </div>
          </motion.div>

          {/* tarayıcının düğmesini gösteren ok */}
          {okKonum === 'asagi' && (
            <motion.div
              aria-hidden="true"
              animate={{ y: [0, 10, 0] }}
              transition={{ repeat: Infinity, duration: 1.3 }}
              style={{ position: 'fixed', left: '50%', bottom: 'calc(4px + env(safe-area-inset-bottom))', marginLeft: -14, color: altin, fontSize: 28, zIndex: 9001, pointerEvents: 'none', textShadow: '0 2px 8px rgba(0,0,0,.6)' }}
            >
              ▼
            </motion.div>
          )}
          {okKonum === 'yukari' && (
            <motion.div
              aria-hidden="true"
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 1.3 }}
              style={{
                position: 'fixed', top: 'calc(6px + env(safe-area-inset-top))',
                right: 22,
                color: altin, fontSize: 28, zIndex: 9001, pointerEvents: 'none', textShadow: '0 2px 8px rgba(0,0,0,.6)',
              }}
            >
              ▲
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
