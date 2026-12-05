import React, { useCallback, useEffect, useRef, useState } from 'react';
import { signInAnonymously } from 'firebase/auth';
import {
  doc,
  collection,
  onSnapshot,
  setDoc,
  updateDoc,
  addDoc,
  deleteDoc,
  query,
  orderBy,
  limit,
  serverTimestamp,
  getDocs,
  getDoc,
} from 'firebase/firestore';
import { auth, db } from './firebase';
import { yerelAkis, baglan } from './kamera';
import {
  TERABITHIA_SIFRE,
  TEMALAR,
  FONTLAR,
  PAKETLER,
  ISTEKLER,
  CARK_DILIMLERI,
} from './oyunlar';
import { CIKARTMALAR, CikartmaSvg } from './cikartmalar';
import BoyamaModulu from './BoyamaModulu';

// ✨ TERABITHIA ODASI — Bizim Terabithiamız (Samet & Melike)
// Şifre: 20.08.2026
// · Fısılda / Çıkartma: 40 sn okunabilir kalır, sonra silinir
// · Anlık Fotoğraf: Yavaş açılır, 191 sn açık kalır (erken silinemez), son 3 sn ağır çekimde silinir
// · Anlık Ses Kaydı: 1 kez dinleme hakkı, bitince silinir
// · Dev Ortak Aşk Çarkı (Erkek ↔ Kadın sırayla) & Birlikte Boyama Modülü

const ODA = doc(db, 'ask_odasi', 'biz');
const OLAY = collection(db, 'ask_odasi', 'biz', 'olaylar');
const KAPI_ANAHTAR = 's9m4k-bizim-oda-2026';
const ACILIS = Date.now();
const FOTO_SURE_SN = 191;
const MESAJ_SURE_MS = 40000;
const rnd = (a, b) => a + Math.random() * (b - a);

function cihazKimligi() {
  try {
    let id = localStorage.getItem('bizim_oda_uid');
    if (!id) {
      id = 'c_' + Array.from(crypto.getRandomValues(new Uint8Array(10)), (b) => b.toString(36)).join('').slice(0, 16);
      localStorage.setItem('bizim_oda_uid', id);
    }
    return id;
  } catch {
    return 'c_' + Math.random().toString(36).slice(2, 14);
  }
}

function baslangicKimlik() {
  try {
    const p = new URLSearchParams(window.location.search);
    const s = p.get('s');
    const ad = (p.get('ad') || '').trim().slice(0, 24);
    if (s === 'a' || s === 'b') {
      const sonuc = { slot: s, ad: ad || (s === 'a' ? 'Samet' : 'Melike') };
      localStorage.setItem('bizim_oda_kim', JSON.stringify(sonuc));
      if (window.history && window.history.replaceState) {
        window.history.replaceState({}, '', window.location.pathname);
      }
      return sonuc;
    }
    const kayit = JSON.parse(localStorage.getItem('bizim_oda_kim') || 'null');
    if (kayit && (kayit.slot === 'a' || kayit.slot === 'b')) return kayit;
  } catch {
    /* ignore */
  }
  return null;
}

function tarihBicimle(raw) {
  const rakam = String(raw || '').replace(/\D/g, '').slice(0, 8);
  if (rakam.length <= 2) return rakam;
  if (rakam.length <= 4) return `${rakam.slice(0, 2)}.${rakam.slice(2)}`;
  return `${rakam.slice(0, 2)}.${rakam.slice(2, 4)}.${rakam.slice(4)}`;
}

function sureBicimle(sn) {
  const m = Math.floor(sn / 60);
  const s = sn % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function fotoSikistir(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('okunamadi'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('gecersiz'));
      img.onload = () => {
        const MAX = 880;
        let { width: w, height: h } = img;
        if (w > MAX || h > MAX) {
          if (w >= h) {
            h = Math.round((h * MAX) / w);
            w = MAX;
          } else {
            w = Math.round((w * MAX) / h);
            h = MAX;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        let url = canvas.toDataURL('image/jpeg', 0.74);
        if (url.length > 560000) url = canvas.toDataURL('image/jpeg', 0.54);
        resolve(url);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

// ───────────────────────────── UYGULAMAYI İNDİR (iPhone & Android Tam Ekran PWA)
function usePwaInstall() {
  const [standalone, setStandalone] = useState(() => {
    try {
      return (
        window.matchMedia('(display-mode: standalone)').matches ||
        window.matchMedia('(display-mode: fullscreen)').matches ||
        window.navigator.standalone === true
      );
    } catch {
      return false;
    }
  });
  const [deferred, setDeferred] = useState(() =>
    typeof window !== 'undefined' ? window.__terabithiaInstallPrompt : null
  );
  const [rehberAcik, setRehberAcik] = useState(false);

  const isIos = (() => {
    try {
      return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    } catch {
      return false;
    }
  })();

  useEffect(() => {
    const onReady = () => setDeferred(window.__terabithiaInstallPrompt);
    const onInstalled = () => {
      window.__terabithiaInstallPrompt = null;
      setDeferred(null);
      setStandalone(true);
      setRehberAcik(false);
    };
    window.addEventListener('terabithia-install-ready', onReady);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('terabithia-install-ready', onReady);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const indirBaslat = async () => {
    const promptEv = deferred || window.__terabithiaInstallPrompt;
    if (promptEv) {
      try {
        promptEv.prompt();
        const choice = await promptEv.userChoice;
        if (choice && choice.outcome === 'accepted') {
          window.__terabithiaInstallPrompt = null;
          setDeferred(null);
        }
        return;
      } catch {
        /* yedek rehber aç */
      }
    }
    setRehberAcik(true);
  };

  return { standalone, isIos, hasNativePrompt: !!deferred, rehberAcik, setRehberAcik, indirBaslat };
}

function UygulamaIndirModali({ acik, isIos, onKapat }) {
  if (!acik) return null;
  return (
    <div className="sayfa" style={{ zIndex: 60 }} onClick={onKapat}>
      <div className="sayfa-ic indir-modal" onClick={(e) => e.stopPropagation()}>
        <div className="cekmece-ust">
          <div className="istek-ust">📲 Terabithia Odası · Tam Ekran Uygulama</div>
          <button type="button" className="kapat-x" onClick={onKapat}>
            ✕
          </button>
        </div>
        <div className="indir-onizleme">
          <img src="/icon-192.png" alt="Terabithia ikonu" className="indir-ikon" />
          <div>
            <strong>Terabithia Odası</strong>
            <span>Tarayıcı çubuğu olmadan tam ekran uygulama gibi açılır ✨</span>
          </div>
        </div>
        {isIos ? (
          <ol className="indir-adimlar">
            <li>
              <strong>1.</strong> Safari&apos;de ekranın altındaki <strong>Paylaş (⬆️)</strong> düğmesine dokun.
            </li>
            <li>
              <strong>2.</strong> Açılan listede aşağı kaydırıp <strong>&ldquo;Ana Ekrana Ekle (➕)&rdquo;</strong> seçeneğine bas.
            </li>
            <li>
              <strong>3.</strong> Sağ üstten <strong>&ldquo;Ekle&rdquo;</strong> de — artık ana ekrandan tek dokunuşla <strong>tam ekran uygulama</strong> gibi açılır!
            </li>
          </ol>
        ) : (
          <ol className="indir-adimlar">
            <li>
              <strong>1.</strong> Tarayıcının sağ üstündeki <strong>⋮ (Menü)</strong> simgesine dokun.
            </li>
            <li>
              <strong>2.</strong> <strong>&ldquo;Uygulamayı yükle&rdquo;</strong> veya <strong>&ldquo;Ana ekrana ekle&rdquo;</strong> seçeneğine bas.
            </li>
            <li>
              <strong>3.</strong> <strong>&ldquo;Yükle&rdquo;</strong> diyerek onayla — artık ana ekrandan <strong>tam ekran uygulama</strong> gibi açılır!
            </li>
          </ol>
        )}
        <button type="button" className="dugme altin" onClick={onKapat}>
          Anladım ✨
        </button>
      </div>
    </div>
  );
}

// ───────────────────────────── ŞİFRE KAPISI (20.08.2026)
function SifreKapisi({ onAcildi, pwa }) {
  const [girdi, setGirdi] = useState('');
  const [hata, setHata] = useState(false);

  const kontrol = (e) => {
    if (e) e.preventDefault();
    const temiz = tarihBicimle(girdi);
    if (temiz === TERABITHIA_SIFRE) {
      try {
        sessionStorage.setItem('terabithia_kilit_acik', '1');
      } catch {
        /* ignore */
      }
      onAcildi();
    } else {
      setHata(true);
      try {
        navigator.vibrate && navigator.vibrate([40, 60, 40]);
      } catch {
        /* */
      }
      setTimeout(() => setHata(false), 600);
    }
  };

  return (
    <div className="kapi">
      <div className="kapi-arka" aria-hidden>
        {Array.from({ length: 16 }, (_, i) => (
          <span
            key={i}
            className="kapi-yildiz"
            style={{
              left: `${(i * 43 + 7) % 96}%`,
              top: `${(i * 29 + 11) % 90}%`,
              animationDelay: `${(i % 5) * 0.7}s`,
            }}
          />
        ))}
      </div>
      <div className={`kapi-kart ${hata ? 'sarsil' : ''}`}>
        <div className="kapi-kalp">✨</div>
        <div className="kapi-etiket">BİZİM TERABITHIAMIZ</div>
        <h1>Terabithia Odası</h1>
        <p>İçeri girmek için özel tarihimizi gir.</p>
        <form onSubmit={kontrol} className="sifre-form">
          <input
            className="girdi sifre-girdi"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder="GG.AA.YYYY"
            value={girdi}
            onChange={(e) => {
              const v = tarihBicimle(e.target.value);
              setGirdi(v);
              if (hata) setHata(false);
            }}
          />
          <button type="submit" className="dugme altin" style={{ width: '100%' }}>
            Kapıyı Aç 🗝️
          </button>
        </form>
        {pwa && !pwa.standalone && (
          <button
            type="button"
            className="dugme mor-btn indir-kapibtn"
            onClick={pwa.indirBaslat}
          >
            📲 Uygulamayı İndir (Tam Ekran)
          </button>
        )}
        {hata && <p className="hata">Bu tarih Terabithia kapısını açmıyor…</p>}
        <p className="not">🔒 Fotolar (191 sn), sesler (1 dinleme) ve yazılar (40 sn) hiçbir yere kaydedilmez.</p>
      </div>
    </div>
  );
}

// ───────────────────────────── EFEKTLER
function Efektler({ liste }) {
  return (
    <div className="efektler" aria-hidden>
      {liste.map((e) => {
        if (e.tur === 'opucuk') {
          return Array.from({ length: e.uzun ? 7 : 1 }, (_, i) => (
            <span
              key={`${e.id}-${i}`}
              className={`opucuk ${e.uzun ? 'uzun' : ''}`}
              style={{
                left: `${e.x + (i ? rnd(-30, 30) : 0)}%`,
                top: `${e.y + (i ? rnd(-25, 25) : 0)}%`,
                '--don': `${rnd(-25, 25)}deg`,
                animationDelay: `${i * 0.18}s`,
              }}
            >
              💋
            </span>
          ));
        }
        if (e.tur === 'emoji') {
          return Array.from({ length: 14 }, (_, i) => (
            <span
              key={`${e.id}-${i}`}
              className="yagmur"
              style={{
                left: `${rnd(4, 92)}%`,
                animationDelay: `${rnd(0, 1.2)}s`,
                fontSize: `${rnd(26, 48)}px`,
                '--kay': `${rnd(-40, 40)}px`,
              }}
            >
              {e.veri}
            </span>
          ));
        }
        if (e.tur === 'patlama') {
          return Array.from({ length: 28 }, (_, i) => (
            <span
              key={`${e.id}-${i}`}
              className="patlama"
              style={{
                '--aci': `${(i / 28) * 360}deg`,
                '--uzak': `${rnd(120, 270)}px`,
                animationDelay: `${rnd(0, 0.3)}s`,
              }}
            >
              {['💞', '❤️‍🔥', '✨', '💋', '🚀', '🌸'][i % 6]}
            </span>
          ));
        }
        if (e.tur === 'nabiz') return <div key={e.id} className="nabiz-ekran" />;
        return null;
      })}
    </div>
  );
}

// ───────────────────────────── ANLIK FOTOĞRAF (191 SN · KÜÇÜLTÜP DÖNEBİLİR · İKİ EKRANDA SİLİNEBİLİR)
function AnlikFotoKatmani({ foto, kucuk, onKucult, onBuyut, onSil }) {
  if (!foto) return null;
  const yuzde = Math.max(0, Math.min(100, (foto.kalan / FOTO_SURE_SN) * 100));

  // Küçültülmüş mod: mesajlara bakarken üstte yüzen hap olarak kalır, basınca tekrar büyür!
  if (kucuk && !foto.kapaniyor) {
    return (
      <div className="foto-mini-hap" onContextMenu={(e) => e.preventDefault()}>
        <button type="button" className="foto-mini-ac" onClick={onBuyut}>
          <img
            src={foto.src}
            alt=""
            draggable={false}
            onContextMenu={(e) => e.preventDefault()}
            className="foto-mini-img"
          />
          <div className="foto-mini-bilgi">
            <strong>📸 Fotoğrafa Dön 🔍</strong>
            <span>⏳ {sureBicimle(foto.kalan)} ({foto.kalan} sn kaldı)</span>
          </div>
        </button>
        <button
          type="button"
          className="foto-mini-sil"
          onClick={onSil}
          title="Fotoğrafı iki ekrandan da sil"
        >
          🗑️
        </button>
      </div>
    );
  }

  return (
    <div
      className={`foto-katman ${foto.kapaniyor ? 'foto-silin' : 'foto-acil'}`}
      onContextMenu={(e) => e.preventDefault()}
      onClick={foto.kapaniyor ? undefined : onKucult}
    >
      <div className="foto-kart" onClick={(e) => e.stopPropagation()}>
        <div className="foto-ust">
          <span className="foto-kim">
            📸 {foto.benden ? 'Senin anlık fotoğrafın' : `${foto.kimdenAd} anlık fotoğraf attı`}
          </span>
          <span className="foto-sayac">
            {foto.kapaniyor ? '✨ Ağır çekimde siliniyor…' : `⏳ ${sureBicimle(foto.kalan)} (${foto.kalan} sn)`}
          </span>
        </div>
        <div className="foto-cerceve">
          <img
            src={foto.src}
            alt="Anlık fotoğraf"
            draggable={false}
            onContextMenu={(e) => e.preventDefault()}
            className="foto-img"
          />
          <div className="foto-koruma-perde" aria-hidden />
        </div>
        <div className="foto-cubuk-dis">
          <div className="foto-cubuk-ic" style={{ width: `${yuzde}%` }} />
        </div>
        <div className="foto-alt-aksiyonlar">
          <button
            type="button"
            className="foto-btn kucult"
            disabled={foto.kapaniyor}
            onClick={onKucult}
          >
            💬 Küçült · Mesaja Bak
          </button>
          <button
            type="button"
            className="foto-btn sil"
            disabled={foto.kapaniyor}
            onClick={onSil}
          >
            🗑️ Fotoyu Sil
          </button>
        </div>
        <span className="foto-not" style={{ textAlign: 'center', display: 'block' }}>
          🔒 Kaydedilmez · Küçültüp mesajlara bakıp tekrar dönebilirsin (191 sn)
        </span>
      </div>
    </div>
  );
}

// ───────────────────────────── ANLIK SES KAPSÜLÜ (1 KEZ DİNLEME HAKKI)
function AnlikSesKapsulu({ ses, onDinle }) {
  if (!ses) return null;
  return (
    <div className={`ses-kapsul ${ses.durum === 'siliniyor' ? 'ses-silin' : ''}`}>
      <div className="ses-sol">
        <button
          type="button"
          className={`ses-oynat ${ses.durum === 'caliyor' ? 'caliyor' : ''}`}
          disabled={ses.durum !== 'bekliyor' || ses.benden}
          onClick={onDinle}
          aria-label="Sesi 1 kez dinle"
        >
          {ses.benden ? '🎙️' : ses.durum === 'caliyor' ? '🔊' : ses.durum === 'siliniyor' ? '🔇' : '▶'}
        </button>
        <div className="ses-bilgi">
          <strong>
            {ses.benden
              ? `Sesin gönderildi (${ses.sure || 1} sn)`
              : ses.durum === 'caliyor'
              ? `${ses.kimdenAd} konuşuyor…`
              : ses.durum === 'siliniyor'
              ? 'Ses dinlendi ve silindi'
              : `${ses.kimdenAd} anlık ses attı (${ses.sure || 1} sn)`}
          </strong>
          <span>
            {ses.benden
              ? '🔒 1 kez dinlenince anında silinecek'
              : ses.durum === 'bekliyor'
              ? '🔥 Yalnızca 1 dinleme hakkı · Dokun'
              : ses.durum === 'caliyor'
              ? '⏳ Bitince kendiliğinden yok olacak'
              : '✨ İz bırakmadan silindi'}
          </span>
        </div>
      </div>
      <div className={`ses-dalga ${ses.durum === 'caliyor' ? 'aktif' : ''}`} aria-hidden>
        {Array.from({ length: 9 }, (_, i) => (
          <span key={i} style={{ animationDelay: `${i * 0.11}s` }} />
        ))}
      </div>
    </div>
  );
}

// ───────────────────────────── KOCAMAN 2 EKRANLI SENKRON AŞK ÇARKI
function DevCarkKatmani({
  acik,
  aci,
  donuyor,
  sonuc,
  siradakiSlot,
  benimYer,
  adlar,
  onCevir,
  onKapat,
  onHizliFoto,
  onHizliSes,
}) {
  if (!acik) return null;
  const n = CARK_DILIMLERI.length;
  const dilimAci = 360 / n;
  const siraErkek = siradakiSlot === 'a';
  const siraAdi = (adlar && adlar[siradakiSlot]) || (siraErkek ? 'Samet' : 'Melike');
  const siraBende = siradakiSlot === benimYer;

  const dilimYolu = (i) => {
    const startDeg = i * dilimAci - 90;
    const endDeg = startDeg + dilimAci;
    const rad = (deg) => (deg * Math.PI) / 180;
    const r = 160;
    const cx = 170;
    const cy = 170;
    const x1 = cx + r * Math.cos(rad(startDeg));
    const y1 = cy + r * Math.sin(rad(startDeg));
    const x2 = cx + r * Math.cos(rad(endDeg));
    const y2 = cy + r * Math.sin(rad(endDeg));
    return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z`;
  };

  return (
    <div className="dev-cark-katman" onClick={donuyor ? undefined : onKapat}>
      <div className="dev-cark-kutu" onClick={(e) => e.stopPropagation()}>
        <div className="dev-cark-ust">
          <div>
            <div className="istek-ust">🎡 TERABITHIA AŞK ÇARKI</div>
            <div className="cark-sira-etiket">
              {siraErkek ? '👨 Erkek Sırası' : '👩 Kadın Sırası'} · <strong>{siraAdi}</strong>
              {siraBende ? ' (Senin Sıran!)' : ''}
            </div>
          </div>
          {!donuyor && (
            <button type="button" className="kapat-x" onClick={onKapat} aria-label="Çarkı kapat">
              ✕
            </button>
          )}
        </div>

        {/* Kocaman SVG Çark */}
        <div className="dev-cark-sahne">
          <div className="dev-cark-ibresi" aria-hidden>▼</div>
          <div
            className="dev-cark-teker"
            style={{ transform: `rotate(${aci}deg)` }}
          >
            <svg viewBox="0 0 340 340" className="dev-cark-svg">
              <circle cx="170" cy="170" r="166" fill="#1b071e" stroke="#f5cf87" strokeWidth="5" />
              {CARK_DILIMLERI.map((d, i) => {
                const ortaDeg = i * dilimAci + dilimAci / 2;
                return (
                  <g key={d.id}>
                    <path d={dilimYolu(i)} fill={d.renk} stroke="rgba(255,255,255,0.3)" strokeWidth="2" />
                    <g transform={`translate(170,170) rotate(${ortaDeg}) translate(0,-108)`}>
                      <text textAnchor="middle" y="-6" fontSize="24">
                        {d.ikon}
                      </text>
                      <text
                        textAnchor="middle"
                        y="14"
                        fill="#ffffff"
                        fontSize="11.5"
                        fontWeight="800"
                        fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
                      >
                        {d.kisa}
                      </text>
                    </g>
                  </g>
                );
              })}
              <circle cx="170" cy="170" r="30" fill="#19051c" stroke="#f5cf87" strokeWidth="4" />
              <text x="170" y="177" textAnchor="middle" fontSize="22">
                ❤️‍🔥
              </text>
            </svg>
          </div>
        </div>

        {/* Çark Sonucu veya Çevirme Düğmesi */}
        {sonuc && !donuyor ? (
          <div className="dev-cark-sonuc">
            <div className="sonuc-kim">
              🎯 Görev: <strong>{sonuc.kimeAdi}</strong> ({sonuc.kimeSlot === 'a' ? '👨 Erkek' : '👩 Kadın'})
            </div>
            <p className="sonuc-metin">{sonuc.dilim.metin}</p>
            <div className="istek-dugmeler">
              {sonuc.kimeSlot === benimYer && sonuc.dilim.aksiyon === 'foto' && (
                <button
                  type="button"
                  className="dugme altin"
                  onClick={() => {
                    onKapat();
                    onHizliFoto();
                  }}
                >
                  📸 Anlık Foto Çek &amp; Gönder (191 sn)
                </button>
              )}
              {sonuc.kimeSlot === benimYer && sonuc.dilim.aksiyon === 'ses' && (
                <button
                  type="button"
                  className="dugme altin"
                  onClick={() => {
                    onKapat();
                    onHizliSes();
                  }}
                >
                  🎙️ Anlık Ses Kaydet
                </button>
              )}
              <button
                type="button"
                className="dugme mor-btn"
                onClick={onCevir}
              >
                🎡 Sıradaki Tur ({siraErkek ? '👨 Erkek' : '👩 Kadın'})
              </button>
              <button type="button" className="dugme sade" onClick={onKapat}>
                Kapat
              </button>
            </div>
          </div>
        ) : (
          <div className="dev-cark-alt">
            <button
              type="button"
              className="dugme altin dev-cevir-btn"
              disabled={donuyor}
              onClick={onCevir}
            >
              {donuyor
                ? '✨ Çark İki Ekranda Dönüyor…'
                : `🎡 Çarkı Çevir (${siraErkek ? '👨 ' : '👩 '}${siraAdi})`}
            </button>
            <p className="cekmece-not">
              Kadın ↔ Erkek sırayla gider; basılınca ikinizin ekranında aynı anda kocaman döner.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// ───────────────────────────── TERABITHIA ODASI
export function Oda({ uid, kim, oda, onDegistir, onKilitle, pwa }) {
  const ben = uid;
  const benimYer = kim.slot;
  const onunYer = benimYer === 'a' ? 'b' : 'a';
  const onun = (oda.uyeler || {})[onunYer] || null;
  const onunAdi = (oda.adlar && oda.adlar[onunYer]) || (onunYer === 'a' ? 'Samet' : 'Melike');

  const temaId = TEMALAR[oda.tema] ? oda.tema : 'pembe';
  const fontId = FONTLAR[oda.font] ? oda.font : 'modern';
  const aktifFont = FONTLAR[fontId];
  const paket = PAKETLER[oda.paket] ? oda.paket : 'atesli';
  const barometre = Math.max(0, Math.min(100, Number(oda.barometre || 0)));
  const carkSiradaki = oda.carkSira === 'b' ? 'b' : 'a';

  const [efekt, setEfekt] = useState([]);
  const [mesajlar, setMesajlar] = useState([]); // 40 sn dengeli okunabilir mesajlar + çıkartmalar
  const [aktifFoto, setAktifFoto] = useState(null); // 191 sn anlık foto
  const [fotoKucuk, setFotoKucuk] = useState(false); // Küçültüp mesajlara bakıp geri dönme durumu
  const [aktifSes, setAktifSes] = useState(null); // 1 kez dinlenebilen anlık ses
  const [kayitDurum, setKayitDurum] = useState(null);
  const [fotoYukleniyor, setFotoYukleniyor] = useState(false);

  // Dev 2 Ekranlı Aşk Çarkı durumu
  const [carkAcik, setCarkAcik] = useState(false);
  const [carkDonuyor, setCarkDonuyor] = useState(false);
  const [carkAci, setCarkAci] = useState(0);
  const [carkSonuc, setCarkSonuc] = useState(null);

  // Birlikte Boyama Modülü durumu
  const [boyamaAcik, setBoyamaAcik] = useState(false);
  const [boyamaDavet, setBoyamaDavet] = useState('');
  const [boyamaHamleler, setBoyamaHamleler] = useState([]);

  const [istek, setIstek] = useState(null);
  const [cekmece, setCekmece] = useState(null); // null | 'ayar' | 'cikartma' | 'oyun'
  const [oyunSekme, setOyunSekme] = useState('teklif'); // 'teklif' | 'baro'
  const [ozelTeklif, setOzelTeklif] = useState('');

  const [yazi, setYazi] = useState('');
  const [bildirim, setBildirim] = useState('');
  const [kamera, setKamera] = useState(false);
  const [yerel, setYerel] = useState(null);
  const [uzak, setUzak] = useState(null);
  const [durum, setDurum] = useState('');
  const [sadeceBiz, setSadeceBiz] = useState(false);
  const [sesKapali, setSesKapali] = useState(false);

  const islenen = useRef(new Set());
  const yerelVid = useRef(null);
  const uzakVid = useRef(null);
  const fotoInput = useRef(null);
  const basili = useRef(0);
  const mediaRecRef = useRef(null);
  const recChunksRef = useRef([]);
  const recTimerRef = useRef(null);
  const recSureRef = useRef(0);
  const sesAudioRef = useRef(null);
  const fotoTimerRef = useRef(null);

  const uyariVer = useCallback((metin, ms = 3000) => {
    setBildirim(metin);
    setTimeout(() => setBildirim((x) => (x === metin ? '' : x)), ms);
  }, []);

  const efektEkle = useCallback((e, sure = 4200) => {
    const id = Math.random().toString(36).slice(2);
    setEfekt((l) => [...l, { ...e, id }]);
    setTimeout(() => setEfekt((l) => l.filter((x) => x.id !== id)), sure);
  }, []);

  const gonder = useCallback(
    (tip, veri = '', ek = {}) =>
      addDoc(OLAY, {
        tip,
        veri,
        kimden: ben,
        ad: kim.ad,
        kapiAnahtar: KAPI_ANAHTAR,
        ts: serverTimestamp(),
        yerelTs: Date.now(),
        ...ek,
      })
        .then((ref) => {
          const ttl =
            tip === 'foto'
              ? 198000
              : tip === 'ses'
              ? 95000
              : tip === 'fisilti' || tip === 'cikartma'
              ? 48000
              : tip === 'boya_cizgi' || tip === 'boya_doldur'
              ? 900000
              : 24000;
          setTimeout(() => {
            deleteDoc(ref).catch(() => {});
          }, ttl);
          return ref;
        })
        .catch(() => null),
    [ben, kim.ad]
  );

  // Dengeli 40 saniyelik geçici mesaj / çıkartma ekleyici
  const mesajEkle = useCallback((item) => {
    setMesajlar((l) => [...l.slice(-5), { ...item, siliniyor: false }]);
    // 38 sn tam okunabilir kalır, son 2 sn ağır çekim silinir (toplam 40 sn)
    setTimeout(() => {
      setMesajlar((l) => l.map((x) => (x.id === item.id ? { ...x, siliniyor: true } : x)));
    }, MESAJ_SURE_MS - 2000);
    setTimeout(() => {
      setMesajlar((l) => l.filter((x) => x.id !== item.id));
    }, MESAJ_SURE_MS);
  }, []);

  // Fotoğraf 191 sn geri sayım + son 3 sn ağır çekim siliniş (küçültülüp dönülebilir ve iki taraftan da silinebilir)
  const fotoBaslat = useCallback((yeniFoto) => {
    if (fotoTimerRef.current) clearInterval(fotoTimerRef.current);
    setFotoKucuk(false);
    setAktifFoto({ ...yeniFoto, kalan: FOTO_SURE_SN, kapaniyor: false });
    const baslangic = Date.now();
    fotoTimerRef.current = setInterval(() => {
      const gecen = Math.floor((Date.now() - baslangic) / 1000);
      const kalan = Math.max(0, FOTO_SURE_SN - gecen);
      if (kalan <= 3 && kalan > 0) {
        setFotoKucuk(false);
        setAktifFoto((f) => (f && f.id === yeniFoto.id ? { ...f, kalan, kapaniyor: true } : f));
      } else if (kalan === 0) {
        clearInterval(fotoTimerRef.current);
        fotoTimerRef.current = null;
        setAktifFoto((f) => (f && f.id === yeniFoto.id ? null : f));
        deleteDoc(doc(OLAY, yeniFoto.id)).catch(() => {});
      } else {
        setAktifFoto((f) => (f && f.id === yeniFoto.id ? { ...f, kalan } : f));
      }
    }, 500);
  }, []);

  const fotoYavasSil = useCallback((hedefId) => {
    if (fotoTimerRef.current) {
      clearInterval(fotoTimerRef.current);
      fotoTimerRef.current = null;
    }
    setFotoKucuk(false);
    setAktifFoto((f) => {
      if (!f || (hedefId && f.id !== hedefId)) return f;
      return { ...f, kapaniyor: true, kalan: 0 };
    });
    if (hedefId) deleteDoc(doc(OLAY, hedefId)).catch(() => {});
    setTimeout(() => {
      setAktifFoto((f) => (!f || !hedefId || f.id === hedefId ? null : f));
    }, 2200);
  }, []);

  const fotoHerkestenSil = useCallback(() => {
    if (!aktifFoto) return;
    const hedefId = aktifFoto.id;
    gonder('foto_sil', hedefId);
    fotoYavasSil(hedefId);
  }, [aktifFoto, gonder, fotoYavasSil]);

  useEffect(() => {
    return () => {
      if (fotoTimerRef.current) clearInterval(fotoTimerRef.current);
      if (recTimerRef.current) clearInterval(recTimerRef.current);
      if (sesAudioRef.current) {
        try {
          sesAudioRef.current.pause();
        } catch {
          /* ignore */
        }
      }
    };
  }, []);

  // Çevrimiçi kalp atışı
  useEffect(() => {
    const yaz = () => updateDoc(ODA, { [`gorulme.${benimYer}`]: Date.now(), kapiAnahtar: KAPI_ANAHTAR }).catch(() => {});
    yaz();
    const z = setInterval(yaz, 25000);
    return () => clearInterval(z);
  }, [benimYer]);
  const cevrimici = onun && oda.gorulme && Date.now() - (oda.gorulme[onunYer] || 0) < 75000;

  // Canlı olay dinleyicisi
  useEffect(() => {
    const q = query(OLAY, orderBy('yerelTs', 'desc'), limit(80));
    return onSnapshot(q, (snap) => {
      snap.docChanges().forEach((ch) => {
        if (ch.type !== 'added') return;
        const d = ch.doc.data();
        const id = ch.doc.id;
        if (islenen.current.has(id)) return;

        // Boyama hamlelerini oturum içindeyken al (son 15 dk)
        if (d.tip === 'boya_cizgi' || d.tip === 'boya_doldur') {
          islenen.current.add(id);
          setBoyamaHamleler((prev) => [...prev.slice(-250), { ...d, id }]);
          return;
        }

        if ((d.yerelTs || 0) < ACILIS - 4000) return;
        islenen.current.add(id);
        const benden = d.kimden === ben;
        const gonderenAd = d.ad || (benden ? kim.ad : onunAdi);

        if (d.tip === 'fisilti') {
          mesajEkle({ id, tur: 'yazi', metin: d.veri, benden, ad: gonderenAd });
          if (!benden) uyariVer(`💬 ${gonderenAd}: ${String(d.veri || '').slice(0, 46)}`);
          return;
        }
        if (d.tip === 'cikartma') {
          mesajEkle({ id, tur: 'cikartma', cikartmaId: d.veri, benden, ad: gonderenAd });
          if (d.veri === 'roket' || d.veri === 'ates') efektEkle({ tur: 'nabiz' }, 1500);
          return;
        }
        if (d.tip === 'foto' && d.veri) {
          fotoBaslat({ id, src: d.veri, kimdenAd: gonderenAd, benden });
          return;
        }
        if (d.tip === 'foto_sil') {
          fotoYavasSil(d.veri);
          if (!benden) uyariVer(`🗑️ ${gonderenAd} fotoğrafı sildi`);
          return;
        }
        if (d.tip === 'ses' && d.veri) {
          setAktifSes({ id, src: d.veri, sure: d.sure || 3, kimdenAd: gonderenAd, benden, durum: 'bekliyor' });
          setTimeout(() => {
            setAktifSes((s) => (s && s.id === id && s.durum === 'bekliyor' ? null : s));
            deleteDoc(doc(OLAY, id)).catch(() => {});
          }, 90000);
          return;
        }
        if (d.tip === 'ses_dinlendi') {
          setAktifSes((s) => (s && s.id === d.veri ? { ...s, durum: 'siliniyor' } : s));
          setTimeout(() => setAktifSes((s) => (s && s.id === d.veri ? null : s)), 1600);
          if (!benden) uyariVer('🔇 Sesin 1 kez dinlendi ve silindi');
          return;
        }
        if (d.tip === 'cark') {
          const idx = Number(d.indeks || 0) % CARK_DILIMLERI.length;
          const dilim = CARK_DILIMLERI[idx];
          const kimeSlot = d.kimeSlot === 'b' ? 'b' : 'a';
          const kimeAdi = d.kimeAdi || (kimeSlot === 'a' ? 'Samet' : 'Melike');
          const dilimAci = 360 / CARK_DILIMLERI.length;
          // İbre üstte (0°): seçili dilimin ortasını tam üst ibrenin altına getir
          const hedefMod = (360 - (idx * dilimAci + dilimAci / 2)) % 360;
          setCarkAcik(true);
          setCarkSonuc(null);
          setCarkDonuyor(true);
          setCarkAci((prev) => {
            const taban = Math.ceil(prev / 360) * 360 + 1800; // 5 tam tur
            return taban + hedefMod;
          });
          setTimeout(() => {
            setCarkDonuyor(false);
            setCarkSonuc({ dilim, kimeSlot, kimeAdi });
            efektEkle({ tur: 'patlama' }, 2600);
          }, 3600);
          return;
        }
        if (d.tip === 'boyama_ac' && !benden) {
          setBoyamaDavet(`${gonderenAd} Birlikte Boyama açtı! 🎨`);
          setTimeout(() => setBoyamaDavet(''), 12000);
          return;
        }
        if (d.tip === 'ayar_bilgi' && !benden) {
          uyariVer(d.veri);
          return;
        }

        if (benden) return;

        if (d.tip === 'opucuk') {
          efektEkle({ tur: 'opucuk', uzun: !!d.uzun, x: rnd(15, 75), y: rnd(20, 65) }, d.uzun ? 5200 : 3600);
          if (d.uzun) efektEkle({ tur: 'nabiz' }, 2400);
        }
        if (d.tip === 'emoji') efektEkle({ tur: 'emoji', veri: d.veri }, 4400);
        if (d.tip === 'kalp') {
          efektEkle({ tur: 'nabiz' }, 2600);
          try {
            navigator.vibrate && navigator.vibrate([90, 140, 90, 500, 90, 140, 90]);
          } catch {
            /* */
          }
        }
        if (d.tip === 'istek') setIstek({ id, metin: d.veri, kimdenAd: gonderenAd });
        if (d.tip === 'cevap') {
          if (d.veri === 'evet') {
            efektEkle({ tur: 'patlama' }, 3400);
            uyariVer(`${onunAdi}: Evet ❤️‍🔥`);
          } else if (d.veri === 'naz') {
            efektEkle({ tur: 'emoji', veri: '😏' }, 3000);
            uyariVer(`${onunAdi}: Biraz nazlanıyor 😏`);
          } else {
            uyariVer(`${onunAdi}: Şimdi değil 🌙`);
          }
        }
      });
    });
  }, [ben, kim.ad, onunAdi, efektEkle, mesajEkle, fotoBaslat, fotoYavasSil, uyariVer]);

  // Katı sıfır-kayıt temizleyici
  useEffect(() => {
    const temizle = async () => {
      try {
        const s = await getDocs(query(OLAY, limit(100)));
        const simdi = Date.now();
        s.forEach((belge) => {
          const d = belge.data();
          const yas = simdi - (d.yerelTs || 0);
          const limitMs =
            d.tip === 'foto'
              ? 202000
              : d.tip === 'ses'
              ? 100000
              : d.tip === 'fisilti' || d.tip === 'cikartma'
              ? 52000
              : d.tip === 'boya_cizgi' || d.tip === 'boya_doldur'
              ? 900000
              : 30000;
          if (yas > limitMs) {
            deleteDoc(belge.ref).catch(() => {});
          }
        });
      } catch {
        /* ignore */
      }
    };
    temizle();
    const z = setInterval(temizle, 25000);
    return () => clearInterval(z);
  }, []);

  // Kamera bağlantısı
  useEffect(() => {
    if (!kamera) return undefined;
    let bag = null;
    let akis = null;
    let iptal = false;
    yerelAkis()
      .then((s) => {
        if (iptal) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        akis = s;
        setYerel(s);
        bag = baglan({
          gizli: oda.gizli || 'bizim-oda-s9m4k',
          benim: benimYer,
          onun: onunYer,
          akis: s,
          onUzak: setUzak,
          onDurum: setDurum,
        });
      })
      .catch(() => {
        setDurum('kamera izni yok');
        setKamera(false);
      });
    return () => {
      iptal = true;
      if (bag) bag.kapat();
      if (akis) akis.getTracks().forEach((t) => t.stop());
      setYerel(null);
      setUzak(null);
      setDurum('');
    };
  }, [kamera, benimYer, onunYer, oda.gizli]);

  useEffect(() => {
    if (yerelVid.current) yerelVid.current.srcObject = yerel;
  }, [yerel, sadeceBiz]);
  useEffect(() => {
    if (uzakVid.current) uzakVid.current.srcObject = uzak;
  }, [uzak, sadeceBiz]);
  useEffect(() => {
    if (yerel) {
      yerel.getAudioTracks().forEach((t) => {
        t.enabled = !sesKapali;
      });
    }
  }, [sesKapali, yerel]);

  // ── Tema & Font Senkron Değiştirici
  const temaDegistir = (yeniTema) => {
    updateDoc(ODA, { tema: yeniTema, kapiAnahtar: KAPI_ANAHTAR }).catch(() => {});
    const t = TEMALAR[yeniTema];
    if (t) gonder('ayar_bilgi', `${t.emoji} ${kim.ad} oda temasını ${t.ad} yaptı`);
  };

  const fontDegistir = (yeniFont) => {
    updateDoc(ODA, { font: yeniFont, kapiAnahtar: KAPI_ANAHTAR }).catch(() => {});
    const f = FONTLAR[yeniFont];
    if (f) gonder('ayar_bilgi', `✍️ ${kim.ad} yazı stilini ${f.ad} yaptı`);
  };

  // ── Mesaj Gönder (40 sn okunabilir kalır)
  const fisilda = () => {
    const t = yazi.trim();
    if (!t) return;
    setYazi('');
    gonder('fisilti', t.slice(0, 260));
  };

  // ── Çıkartma Gönder
  const cikartmaGonder = (cikId) => {
    gonder('cikartma', cikId);
    setCekmece(null);
    try {
      navigator.vibrate && navigator.vibrate(25);
    } catch {
      /* */
    }
  };

  // ── Anlık Fotoğraf (191 sn, silinemez)
  const fotoSecildi = async (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!f) return;
    setFotoYukleniyor(true);
    try {
      const dataUrl = await fotoSikistir(f);
      await gonder('foto', dataUrl);
      uyariVer('📸 Anlık foto gönderildi (191 sn açık kalacak)');
    } catch {
      uyariVer('Fotoğraf hazırlanamadı, tekrar dene.');
    } finally {
      setFotoYukleniyor(false);
    }
  };

  // ── Anlık Ses Kaydı (1 Kez Dinleme Hakkı)
  const sesKayitBaslat = async () => {
    if (kayitDurum) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime =
        typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
          ? 'audio/webm;codecs=opus'
          : typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported('audio/mp4')
          ? 'audio/mp4'
          : '';
      const rec = mime ? new MediaRecorder(stream, { mimeType: mime, audioBitsPerSecond: 32000 }) : new MediaRecorder(stream);
      recChunksRef.current = [];
      recSureRef.current = 0;

      rec.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) recChunksRef.current.push(ev.data);
      };

      mediaRecRef.current = { rec, stream, iptal: false };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const iptalEdildi = mediaRecRef.current && mediaRecRef.current.iptal;
        mediaRecRef.current = null;
        if (iptalEdildi || recChunksRef.current.length === 0) return;
        const blob = new Blob(recChunksRef.current, { type: rec.mimeType || 'audio/webm' });
        const sure = Math.max(1, recSureRef.current);
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === 'string' && reader.result.length < 750000) {
            gonder('ses', reader.result, { sure });
          } else {
            uyariVer('Ses kaydı çok uzun oldu, biraz daha kısa dene.');
          }
        };
        reader.readAsDataURL(blob);
      };

      rec.start();
      setKayitDurum({ sure: 0 });
      recTimerRef.current = setInterval(() => {
        recSureRef.current += 1;
        setKayitDurum({ sure: recSureRef.current });
        if (recSureRef.current >= 40) sesKayitBitir(false);
      }, 1000);
    } catch {
      uyariVer('Mikrofon izni verilmedi.');
    }
  };

  const sesKayitBitir = (iptal = false) => {
    if (recTimerRef.current) {
      clearInterval(recTimerRef.current);
      recTimerRef.current = null;
    }
    setKayitDurum(null);
    if (mediaRecRef.current) {
      mediaRecRef.current.iptal = iptal;
      try {
        if (mediaRecRef.current.rec.state !== 'inactive') mediaRecRef.current.rec.stop();
      } catch {
        /* ignore */
      }
    }
  };

  const sesiBirKezDinle = () => {
    if (!aktifSes || aktifSes.durum !== 'bekliyor' || aktifSes.benden) return;
    const hedefId = aktifSes.id;
    const src = aktifSes.src;
    setAktifSes((s) => (s && s.id === hedefId ? { ...s, durum: 'caliyor' } : s));

    const bitirVeSil = () => {
      setAktifSes((s) => (s && s.id === hedefId ? { ...s, durum: 'siliniyor' } : s));
      deleteDoc(doc(OLAY, hedefId)).catch(() => {});
      gonder('ses_dinlendi', hedefId);
      setTimeout(() => {
        setAktifSes((s) => (s && s.id === hedefId ? null : s));
      }, 1600);
    };

    try {
      const audio = new Audio(src);
      sesAudioRef.current = audio;
      audio.onended = bitirVeSil;
      audio.onerror = bitirVeSil;
      audio.play().catch(bitirVeSil);
    } catch {
      bitirVeSil();
    }
  };

  // ── Dev Ortak Aşk Çarkını Çevir (Erkek ↔ Kadın sırayla gider!)
  const devCarkiCevir = () => {
    if (carkDonuyor) return;
    const kimeSlot = carkSiradaki; // 'a' (Erkek) veya 'b' (Kadın)
    const sonrakiSlot = kimeSlot === 'a' ? 'b' : 'a';
    const kimeAdi = (oda.adlar && oda.adlar[kimeSlot]) || (kimeSlot === 'a' ? 'Samet' : 'Melike');
    const indeks = Math.floor(Math.random() * CARK_DILIMLERI.length);
    setCekmece(null);
    updateDoc(ODA, { carkSira: sonrakiSlot, kapiAnahtar: KAPI_ANAHTAR }).catch(() => {});
    gonder('cark', '', { indeks, kimeSlot, kimeAdi });
  };

  // ── Birlikte Boyama Yardımcıları
  const boyamayiAc = () => {
    setCekmece(null);
    setBoyamaDavet('');
    setBoyamaAcik(true);
    gonder('boyama_ac', '');
  };

  const boyamaAyarGuncelle = (alanlar) => {
    updateDoc(ODA, { ...alanlar, kapiAnahtar: KAPI_ANAHTAR }).catch(() => {});
  };

  const boyamaHamleGonder = (tip, veriObj) => {
    gonder(tip, '', veriObj);
  };

  const boyamayiTemizle = () => {
    setBoyamaHamleler([]);
    updateDoc(ODA, { boyamaTemizleTs: Date.now(), kapiAnahtar: KAPI_ANAHTAR }).catch(() => {});
  };

  const atesiYukselt = () => {
    const yeni = Math.min(100, barometre + 14);
    updateDoc(ODA, { barometre: yeni, kapiAnahtar: KAPI_ANAHTAR }).catch(() => {});
    efektEkle({ tur: 'nabiz' }, 900);
    try {
      navigator.vibrate && navigator.vibrate(25);
    } catch {
      /* */
    }
    if (yeni >= 100) {
      gonder('cevap', 'evet');
      efektEkle({ tur: 'patlama' }, 3600);
      setTimeout(() => {
        updateDoc(ODA, { barometre: 0, kapiAnahtar: KAPI_ANAHTAR }).catch(() => {});
      }, 4200);
    }
  };

  // ── Onu (Melike / Samet) Davet Et Yardımcıları
  const davetLinki = `${window.location.origin}/?s=${onunYer}&ad=${encodeURIComponent(onunAdi)}`;
  const davetMetni = `${onunAdi}, seni Bizim Terabithiamız'a çağırıyorum ✨❤️‍🔥\n${davetLinki}`;

  const davetKopyala = async () => {
    try {
      await navigator.clipboard.writeText(davetLinki);
      uyariVer(`🔗 ${onunAdi} için davet bağlantısı kopyalandı!`);
      setCekmece(null);
    } catch {
      uyariVer(davetLinki, 5000);
    }
  };

  const davetPaylas = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Terabithia Odası ✨',
          text: `${onunAdi}, seni Bizim Terabithiamız'a çağırıyorum ✨❤️‍🔥`,
          url: davetLinki,
        });
        setCekmece(null);
        return;
      }
    } catch {
      /* vazgeçildi */
    }
    davetKopyala();
  };

  const davetWhatsapp = () => {
    const waUrl = `https://wa.me/?text=${encodeURIComponent(davetMetni)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    setCekmece(null);
  };

  const odayaCagirTitret = () => {
    gonder('kalp');
    gonder('ayar_bilgi', `🔔 ${kim.ad} seni Terabithia Odası'nda bekliyor! ❤️‍🔥`);
    uyariVer(`🔔 ${onunAdi} için çağrı ve kalp titreşimi gönderildi!`);
    setCekmece(null);
  };

  const opucukBas = () => {
    basili.current = Date.now();
  };
  const opucukBirak = () => {
    const uzun = Date.now() - basili.current > 550;
    gonder('opucuk', '', { uzun });
    efektEkle({ tur: 'opucuk', uzun: false, x: 78, y: 70 }, 1800);
  };

  return (
    <div
      className={`oda tema-${temaId} font-${fontId}`}
      style={{ '--secili-font': aktifFont.family }}
    >
      {/* Arka Plan Ambiyansı */}
      <div className="arka" aria-hidden>
        {Array.from({ length: 14 }, (_, i) => (
          <span
            key={i}
            className="yaprak"
            style={{
              left: `${(i * 37) % 100}%`,
              animationDelay: `${-i * 1.9}s`,
              animationDuration: `${13 + (i % 5) * 3}s`,
            }}
          />
        ))}
        {Array.from({ length: 10 }, (_, i) => (
          <span
            key={`b${i}`}
            className="bokeh"
            style={{
              left: `${(i * 53) % 100}%`,
              top: `${(i * 31) % 100}%`,
              animationDelay: `${-i * 2}s`,
            }}
          />
        ))}
      </div>

      {/* Üst Başlık */}
      <header className="ust">
        <div className="ust-sol">
          <div className="baslik">Terabithia Odası</div>
          <div className="kim">
            <span className={`nokta ${cevrimici ? 'acik' : ''}`} />
            <span>
              {kim.ad} &amp; {onunAdi} · {cevrimici ? 'Burada' : 'Bekleniyor'}
            </span>
          </div>
        </div>
        <div className="ust-dugmeler">
          <button
            className={`kucuk ${cekmece === 'davet' ? 'secili' : ''}`}
            onClick={() => setCekmece((c) => (c === 'davet' ? null : 'davet'))}
            title={`${onunAdi}'yi Davet Et`}
          >
            💌
          </button>
          <button
            className={`kucuk ${carkAcik ? 'secili' : ''}`}
            onClick={() => {
              setCarkSonuc(null);
              setCarkAcik(true);
            }}
            title="Dev Aşk Çarkı"
          >
            🎡
          </button>
          <button
            className={`kucuk ${boyamaAcik ? 'secili' : ''}`}
            onClick={boyamayiAc}
            title="Birlikte Boyama"
          >
            🖌️
          </button>
          <button
            className={`kucuk ${cekmece === 'ayar' ? 'secili' : ''}`}
            onClick={() => setCekmece((c) => (c === 'ayar' ? null : 'ayar'))}
            title="Tema & Font Ayarı"
          >
            🎨
          </button>
          <button
            className={`kucuk ${kamera ? 'secili' : ''}`}
            onClick={() => setKamera((k) => !k)}
            title="Kamera"
          >
            🎥
          </button>
          {kamera && (
            <button
              className={`kucuk ${sadeceBiz ? 'secili' : ''}`}
              onClick={() => setSadeceBiz((s) => !s)}
              title="Yan Yana"
            >
              🕯️
            </button>
          )}
          {kamera && (
            <button className="kucuk" onClick={() => setSesKapali((s) => !s)} title="Mikrofon">
              {sesKapali ? '🔇' : '🎙️'}
            </button>
          )}
          {pwa && !pwa.standalone && (
            <button className="kucuk" onClick={pwa.indirBaslat} title="Uygulamayı İndir (Tam Ekran)">
              📲
            </button>
          )}
          <button className="kucuk" onClick={onDegistir} title="Samet / Melike değiştir">
            ⇄
          </button>
          <button className="kucuk" onClick={onKilitle} title="Odayı Kilitle">
            🔒
          </button>
        </div>
      </header>

      {/* Gizli Fotoğraf Girişi */}
      <input
        ref={fotoInput}
        type="file"
        accept="image/*"
        onChange={fotoSecildi}
        style={{ display: 'none' }}
      />

      {/* Birlikte Boyama Davet Şeridi */}
      {boyamaDavet && !boyamaAcik && (
        <button type="button" className="boyama-davet-hap" onClick={boyamayiAc}>
          <span>{boyamaDavet}</span>
          <strong>Katıl 🖌️</strong>
        </button>
      )}

      {/* Orta Sahne */}
      <main className={`sahne ${sadeceBiz ? 'sadece' : ''}`}>
        {kamera ? (
          <div className={`kameralar ${sadeceBiz ? 'yan' : ''}`}>
            <div className="kare uzak">
              <video ref={uzakVid} autoPlay playsInline />
              {!uzak && (
                <div className="bekle">
                  {durum === 'kamera izni yok' ? 'Kamera izni verilmedi' : `${onunAdi} bekleniyor…`}
                </div>
              )}
            </div>
            <div className="kare yerel">
              <video ref={yerelVid} autoPlay playsInline muted />
            </div>
            {sadeceBiz && (
              <div className="kalp-cerceve" aria-hidden>
                ❤
              </div>
            )}
          </div>
        ) : (
          <div className="bos">
            <div className="buyuk-kalp">{temaId === 'mor' ? '✨' : temaId === 'siyah' ? '🖤' : '❤️‍🔥'}</div>
            <p className="bos-alt">Bizim Terabithiamız · Yazılar 40 sn · Fotolar 191 sn</p>
            {!cevrimici && (
              <button
                type="button"
                className="bos-davet-btn"
                onClick={() => setCekmece('davet')}
              >
                <span>💌</span>
                <span>{onunAdi}&apos;yi Terabithia&apos;ya Davet Et</span>
              </button>
            )}
          </div>
        )}

        {/* Anlık Fotoğraf Katmanı (191 sn · Küçültüp mesajlara bakıp dönülebilir · İki taraftan silinebilir) */}
        <AnlikFotoKatmani
          foto={aktifFoto}
          kucuk={fotoKucuk}
          onKucult={() => setFotoKucuk(true)}
          onBuyut={() => setFotoKucuk(false)}
          onSil={fotoHerkestenSil}
        />

        {/* Anlık 1 Kez Dinlenebilen Ses Kapsülü */}
        <AnlikSesKapsulu ses={aktifSes} onDinle={sesiBirKezDinle} />

        {/* Dengeli 40 Saniyelik Okunabilir Mesaj & Çıkartma Akışı */}
        <div className="mesaj-akisi" aria-live="polite">
          {mesajlar.map((m) => (
            <div
              key={m.id}
              className={`mesaj-satir ${m.benden ? 'sag' : 'sol'} ${m.siliniyor ? 'mesaj-silin' : ''}`}
            >
              {m.tur === 'cikartma' ? (
                <div className="cikartma-balon">
                  <span className="mesaj-ad">{m.ad}</span>
                  <div className={`cikartma-kutu ${(CIKARTMALAR.find((c) => c.id === m.cikartmaId) || {}).anim || ''}`}>
                    <CikartmaSvg id={m.cikartmaId} size={120} />
                  </div>
                </div>
              ) : (
                <div className={`mesaj-balon ${m.benden ? 'benden' : 'ondan'}`}>
                  <span className="mesaj-ad">{m.ad}</span>
                  <p className="mesaj-metin">{m.metin}</p>
                  <span className="mesaj-sure-cubuk" aria-hidden />
                </div>
              )}
            </div>
          ))}
        </div>
      </main>

      <Efektler liste={efekt} />

      {/* Kocaman 2 Ekranlı Senkron Aşk Çarkı Katmanı */}
      <DevCarkKatmani
        acik={carkAcik}
        aci={carkAci}
        donuyor={carkDonuyor}
        sonuc={carkSonuc}
        siradakiSlot={carkSiradaki}
        benimYer={benimYer}
        adlar={oda.adlar}
        onCevir={devCarkiCevir}
        onKapat={() => setCarkAcik(false)}
        onHizliFoto={() => fotoInput.current && fotoInput.current.click()}
        onHizliSes={sesKayitBaslat}
      />

      {/* 🎨 BİRLİKTE BOYAMA MODÜLÜ */}
      {boyamaAcik && (
        <BoyamaModulu
          benimYer={benimYer}
          onunYer={onunYer}
          kimAdi={kim.ad}
          onunAdi={onunAdi}
          oda={oda}
          hamleler={boyamaHamleler}
          onHamleGonder={boyamaHamleGonder}
          onAyarGuncelle={boyamaAyarGuncelle}
          onTemizle={boyamayiTemizle}
          onKapat={() => setBoyamaAcik(false)}
        />
      )}

      {/* Bildirim Hapı */}
      {bildirim && <div className="bildirim-hap">{bildirim}</div>}

      {/* Gelen Teklif Kartı */}
      {istek && (
        <div className="istek-kart">
          <div className="istek-ust">💌 {istek.kimdenAd || onunAdi} teklif ediyor</div>
          <p>{istek.metin}</p>
          <div className="istek-dugmeler">
            <button
              className="dugme altin"
              onClick={() => {
                gonder('cevap', 'evet');
                efektEkle({ tur: 'patlama' }, 3400);
                setIstek(null);
              }}
            >
              Evet ❤️‍🔥
            </button>
            <button
              className="dugme mor-btn"
              onClick={() => {
                gonder('cevap', 'naz');
                efektEkle({ tur: 'emoji', veri: '😏' }, 2400);
                setIstek(null);
              }}
            >
              Nazlanıyorum 😏
            </button>
            <button
              className="dugme sade"
              onClick={() => {
                gonder('cevap', 'sonra');
                setIstek(null);
              }}
            >
              Şimdi değil 🌙
            </button>
          </div>
        </div>
      )}

      {/* 💌 MELİKE / PARTNER DAVET ÇEKMECESİ */}
      {cekmece === 'davet' && (
        <div className="sayfa" onClick={() => setCekmece(null)}>
          <div className="sayfa-ic" onClick={(e) => e.stopPropagation()}>
            <div className="cekmece-ust">
              <div className="istek-ust">💌 {onunAdi}&apos;yi Terabithia&apos;ya Davet Et</div>
              <button type="button" className="kapat-x" onClick={() => setCekmece(null)}>✕</button>
            </div>
            <p className="cekmece-not">
              Bu özel bağlantı doğrudan <strong>{onunAdi}</strong> adına açılır — tarih şifresini (20.08.2026) girince otomatik yanına gelir.
            </p>
            <div className="davet-kutu-link">{davetLinki}</div>
            <div className="davet-aksiyonlar">
              <button type="button" className="dugme wa-btn" onClick={davetWhatsapp}>
                💬 WhatsApp ile Gönder
              </button>
              <button type="button" className="dugme altin" onClick={davetPaylas}>
                📤 Paylaş / Gönder
              </button>
              <button type="button" className="dugme mor-btn" onClick={davetKopyala}>
                🔗 Bağlantıyı Kopyala
              </button>
              <button type="button" className="dugme sade" onClick={odayaCagirTitret}>
                🔔 Uygulama Açıksa Titreşim &amp; Çağrı Gönder
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🎨 TEMA & FONT ÇEKMECESİ */}
      {cekmece === 'ayar' && (
        <div className="sayfa" onClick={() => setCekmece(null)}>
          <div className="sayfa-ic" onClick={(e) => e.stopPropagation()}>
            <div className="cekmece-ust">
              <div className="istek-ust">🎨 Ortak Tema &amp; Yazı Stili</div>
              <button className="kapat-x" onClick={() => setCekmece(null)}>✕</button>
            </div>
            <p className="cekmece-not">Biri değiştirdiğinde ikinizin ekranı da anında güncellenir.</p>

            <div className="ayar-grup">
              <span className="ayar-baslik">Oda Teması</span>
              <div className="tema-grid">
                {Object.values(TEMALAR).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className={`tema-sec ${temaId === t.id ? 'secili' : ''}`}
                    style={{ background: t.onizleme }}
                    onClick={() => temaDegistir(t.id)}
                  >
                    <span>{t.emoji}</span>
                    <strong>{t.ad}</strong>
                  </button>
                ))}
              </div>
            </div>

            <div className="ayar-grup">
              <span className="ayar-baslik">Beyaz Yazı Fontu</span>
              <div className="font-grid">
                {Object.values(FONTLAR).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    className={`font-sec ${fontId === f.id ? 'secili' : ''}`}
                    style={{ fontFamily: f.family }}
                    onClick={() => fontDegistir(f.id)}
                  >
                    <strong>{f.ad}</strong>
                    <span>{f.ornek}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ✨ ÇIKARTMA ÇEKMECESİ */}
      {cekmece === 'cikartma' && (
        <div className="sayfa" onClick={() => setCekmece(null)}>
          <div className="sayfa-ic" onClick={(e) => e.stopPropagation()}>
            <div className="cekmece-ust">
              <div className="istek-ust">✨ Terabithia Çıkartmaları (40 sn kalır)</div>
              <button className="kapat-x" onClick={() => setCekmece(null)}>✕</button>
            </div>
            <div className="cikartma-grid">
              {CIKARTMALAR.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className="cikartma-sec"
                  onClick={() => cikartmaGonder(c.id)}
                >
                  <CikartmaSvg id={c.id} size={74} />
                  <span>{c.ad}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 🎲 OYUNLAR, DEV AŞK ÇARKI, BİRLİKTE BOYAMA & TEKLİFLER ÇEKMECESİ (Doğruluk/Cesaret YOK) */}
      {cekmece === 'oyun' && (
        <div className="sayfa" onClick={() => setCekmece(null)}>
          <div className="sayfa-ic oyun-cekmece" onClick={(e) => e.stopPropagation()}>
            <div className="cekmece-ust">
              <div className="istek-ust">🎲 Terabithia Oyunları &amp; Teklifler</div>
              <button className="kapat-x" onClick={() => setCekmece(null)}>✕</button>
            </div>

            {/* Hızlı Büyük Oyun Kısayolları */}
            <div className="hizli-oyun-kartlar">
              <button
                type="button"
                className="hizli-oyun-btn cark-btn"
                onClick={() => {
                  setCekmece(null);
                  setCarkSonuc(null);
                  setCarkAcik(true);
                }}
              >
                <span>🎡</span>
                <div>
                  <strong>Dev Aşk Çarkı</strong>
                  <small>Kadın ↔ Erkek sırayla · İki ekranda döner</small>
                </div>
              </button>
              <button type="button" className="hizli-oyun-btn boya-btn" onClick={boyamayiAc}>
                <span>🖌️</span>
                <div>
                  <strong>Birlikte Boyama</strong>
                  <small>Araba, Manzara, Çiçek, Doğa &amp; Foto Boya</small>
                </div>
              </button>
            </div>

            <div className="oyun-sekmeler">
              {[
                ['teklif', '💌 Teklifler'],
                ['baro', '🔥 Ateş Ölçer'],
              ].map(([k, ad]) => (
                <button
                  key={k}
                  type="button"
                  className={`paket ${oyunSekme === k ? 'secili' : ''}`}
                  onClick={() => setOyunSekme(k)}
                >
                  {ad}
                </button>
              ))}
            </div>

            {oyunSekme === 'teklif' && (
              <div className="teklif-liste">
                <div className="ozel-teklif-satir">
                  <input
                    className="fisilti-girdi"
                    placeholder="Kendi özel teklifini yaz…"
                    value={ozelTeklif}
                    maxLength={140}
                    onChange={(e) => setOzelTeklif(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && ozelTeklif.trim()) {
                        gonder('istek', ozelTeklif.trim());
                        setOzelTeklif('');
                        setCekmece(null);
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="eylem gonder"
                    onClick={() => {
                      if (!ozelTeklif.trim()) return;
                      gonder('istek', ozelTeklif.trim());
                      setOzelTeklif('');
                      setCekmece(null);
                    }}
                  >
                    ➤
                  </button>
                </div>
                {ISTEKLER.map((m) => (
                  <button
                    key={m}
                    type="button"
                    className="secenek"
                    onClick={() => {
                      gonder('istek', m);
                      setCekmece(null);
                      uyariVer('💌 Teklif gönderildi');
                    }}
                  >
                    {m}
                  </button>
                ))}
              </div>
            )}

            {oyunSekme === 'baro' && (
              <div className="baro-alan">
                <div className="baro-yuzde">🔥 %{barometre}</div>
                <div className="baro-cubuk-dis">
                  <div className="baro-cubuk-ic" style={{ width: `${barometre}%` }} />
                </div>
                <p className="cekmece-not">İkiniz birlikte dokunup %100 yapın — Terabithia patlaması başlasın!</p>
                <button type="button" className="dugme altin" onClick={atesiYukselt}>
                  ❤️‍🔥 Ateşi Yükselt (+%14)
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Alt Kontrol Çubuğu */}
      <footer className="alt">
        <div className="paketler">
          {Object.entries(PAKETLER).map(([k, p]) => (
            <button
              key={k}
              className={`paket ${paket === k ? 'secili' : ''}`}
              onClick={() => updateDoc(ODA, { paket: k, kapiAnahtar: KAPI_ANAHTAR }).catch(() => {})}
            >
              {p.ad}
            </button>
          ))}
        </div>
        <div className="emojiler">
          {PAKETLER[paket].emojiler.map((e) => (
            <button
              key={e}
              className="emoji"
              onClick={() => {
                gonder('emoji', e);
                efektEkle({ tur: 'emoji', veri: e }, 3000);
              }}
            >
              {e}
            </button>
          ))}
        </div>

        {/* Canlı Ses Kayıt Çubuğu */}
        {kayitDurum ? (
          <div className="kayit-bar">
            <span className="kayit-nokta" />
            <span className="kayit-sure">
              Ses kaydediliyor · 0:{String(kayitDurum.sure).padStart(2, '0')} (1 kez dinlenecek)
            </span>
            <button type="button" className="kayit-iptal" onClick={() => sesKayitBitir(true)}>
              İptal
            </button>
            <button type="button" className="eylem gonder" onClick={() => sesKayitBitir(false)} title="Gönder">
              ➤
            </button>
          </div>
        ) : (
          <div className="eylemler">
            <button
              className="eylem opucuk-dugme"
              onPointerDown={opucukBas}
              onPointerUp={opucukBirak}
              title="Öpücük (basılı tut: uzun öpücük)"
            >
              💋
            </button>
            <button
              className="eylem"
              disabled={fotoYukleniyor}
              onClick={() => fotoInput.current && fotoInput.current.click()}
              title="Anlık Fotoğraf At (191 sn)"
            >
              {fotoYukleniyor ? '⏳' : '📸'}
            </button>
            <button
              className="eylem"
              onClick={sesKayitBaslat}
              title="Anlık Ses Kaydı (1 kez dinlenir)"
            >
              🎙️
            </button>
            <button
              className={`eylem ${cekmece === 'cikartma' ? 'secili-eylem' : ''}`}
              onClick={() => setCekmece((c) => (c === 'cikartma' ? null : 'cikartma'))}
              title="Çıkartmalar"
            >
              ✨
            </button>
            <button
              className={`eylem ${cekmece === 'oyun' ? 'secili-eylem' : ''}`}
              onClick={() => setCekmece((c) => (c === 'oyun' ? null : 'oyun'))}
              title="Oyunlar, Çark, Boyama & Teklifler"
            >
              🎲
            </button>
            <input
              className="fisilti-girdi"
              placeholder="Fısılda (40 sn)…"
              value={yazi}
              maxLength={260}
              onChange={(e) => setYazi(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') fisilda();
              }}
            />
            <button className="eylem gonder" onClick={fisilda} title="Gönder">
              ➤
            </button>
          </div>
        )}
      </footer>
    </div>
  );
}

// ───────────────────────────── UYGULAMA KÖKÜ
export default function App() {
  const pwa = usePwaInstall();
  const [kilitAcik, setKilitAcik] = useState(() => {
    try {
      return sessionStorage.getItem('terabithia_kilit_acik') === '1';
    } catch {
      return false;
    }
  });
  const [uid, setUid] = useState(() => cihazKimligi());
  const [kim, setKim] = useState(() => baslangicKimlik());
  const [oda, setOda] = useState(null);
  const [hazir, setHazir] = useState(false);

  useEffect(() => {
    signInAnonymously(auth)
      .then((res) => {
        if (res && res.user && res.user.uid) setUid(res.user.uid);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!kilitAcik || !kim || !uid) return undefined;
    let iptal = false;
    (async () => {
      try {
        const snap = await getDoc(ODA);
        if (!snap.exists()) {
          await setDoc(ODA, {
            kapiAnahtar: KAPI_ANAHTAR,
            uyeler: { [kim.slot]: uid },
            adlar: { a: kim.slot === 'a' ? kim.ad : 'Samet', b: kim.slot === 'b' ? kim.ad : 'Melike' },
            mod: 'ask',
            tema: 'pembe',
            font: 'modern',
            paket: 'atesli',
            barometre: 0,
            carkSira: 'a',
            boyamaSablon: 'araba',
            boyamaSira: 'a',
            boyamaMod: 'sira',
            anahtar: 'sex',
            gizli: 'bizim-oda-s9m4k',
            gorulme: { [kim.slot]: Date.now() },
            olusturma: serverTimestamp(),
          });
        } else {
          await updateDoc(ODA, {
            kapiAnahtar: KAPI_ANAHTAR,
            [`uyeler.${kim.slot}`]: uid,
            [`adlar.${kim.slot}`]: kim.ad,
            [`gorulme.${kim.slot}`]: Date.now(),
          });
        }
      } catch {
        /* dinleyici aşağıda yedekler */
      }
      if (!iptal) setHazir(true);
    })();

    const unsub = onSnapshot(
      ODA,
      (s) => {
        if (s.exists()) setOda(s.data());
        setHazir(true);
      },
      () => setHazir(true)
    );
    return () => {
      iptal = true;
      unsub();
    };
  }, [kilitAcik, kim, uid]);

  const sec = (slot, ad) => {
    const k = { slot, ad };
    try {
      localStorage.setItem('bizim_oda_kim', JSON.stringify(k));
    } catch {
      /* ignore */
    }
    setKim(k);
  };

  const kisiDegistir = () => {
    if (!kim) return;
    const yeniSlot = kim.slot === 'a' ? 'b' : 'a';
    const yeniAd = yeniSlot === 'a' ? 'Samet' : 'Melike';
    sec(yeniSlot, yeniAd);
  };

  const kilitle = () => {
    try {
      sessionStorage.removeItem('terabithia_kilit_acik');
    } catch {
      /* ignore */
    }
    setKilitAcik(false);
  };

  if (!kilitAcik) {
    return (
      <>
        <SifreKapisi onAcildi={() => setKilitAcik(true)} pwa={pwa} />
        <UygulamaIndirModali
          acik={pwa.rehberAcik}
          isIos={pwa.isIos}
          onKapat={() => pwa.setRehberAcik(false)}
        />
      </>
    );
  }

  if (!kim) {
    return (
      <>
        <div className="kapi">
          <div className="kapi-kart">
            <div className="kapi-kalp">✨</div>
            <div className="kapi-etiket">BİZİM TERABITHIAMIZ</div>
            <h1>Terabithia Odası</h1>
            <p>Tek dokunuşla gir; bir daha sorulmaz.</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%', maxWidth: 300, margin: '8px auto 0' }}>
              <button className="dugme altin" onClick={() => sec('a', 'Samet')}>
                Samet olarak gir
              </button>
              <button className="dugme sade" onClick={() => sec('b', 'Melike')}>
                Melike olarak gir
              </button>
              {!pwa.standalone && (
                <button type="button" className="dugme mor-btn" onClick={pwa.indirBaslat}>
                  📲 Uygulamayı İndir (Tam Ekran)
                </button>
              )}
            </div>
          </div>
        </div>
        <UygulamaIndirModali
          acik={pwa.rehberAcik}
          isIos={pwa.isIos}
          onKapat={() => pwa.setRehberAcik(false)}
        />
      </>
    );
  }

  if (!hazir && !oda) {
    return (
      <div className="kapi">
        <div className="kapi-kalp">✨</div>
      </div>
    );
  }

  const varsayilanOda = oda || {
    uyeler: { [kim.slot]: uid },
    adlar: { a: 'Samet', b: 'Melike' },
    mod: 'ask',
    tema: 'pembe',
    font: 'modern',
    paket: 'atesli',
    barometre: 0,
    carkSira: 'a',
    boyamaSablon: 'araba',
    boyamaSira: 'a',
    boyamaMod: 'sira',
    anahtar: 'sex',
    gizli: 'bizim-oda-s9m4k',
  };

  return (
    <>
      <Oda uid={uid} kim={kim} oda={varsayilanOda} onDegistir={kisiDegistir} onKilitle={kilitle} pwa={pwa} />
      <UygulamaIndirModali
        acik={pwa.rehberAcik}
        isIos={pwa.isIos}
        onKapat={() => pwa.setRehberAcik(false)}
      />
    </>
  );
}
