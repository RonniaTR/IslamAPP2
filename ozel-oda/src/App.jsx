import React, { useCallback, useEffect, useRef, useState } from 'react';
import { signInAnonymously } from 'firebase/auth';
import {
  doc, collection, onSnapshot, setDoc, updateDoc, addDoc, deleteDoc, query, orderBy, limit,
  serverTimestamp, getDocs, getDoc, where,
} from 'firebase/firestore';
import { auth, db } from './firebase';
import { yerelAkis, baglan } from './kamera';

// 💞 BİZİM ODA — Oda kurma / davet kodu YOK.
// Gizli Kapı'dan (sex yazarak, 💞 dokunarak veya kalp çizerek) geçince doğrudan otomatik içeri girer!

const ODA = doc(db, 'ask_odasi', 'biz');
const OLAY = collection(db, 'ask_odasi', 'biz', 'olaylar');
const KAPI_ANAHTAR = 's9m4k-bizim-oda-2026';

const PAKETLER = {
  tatli: { ad: 'Tatlı', emojiler: ['💗', '🌸', '🍓', '🧸', '✨', '💞', '🍫', '🎀'] },
  atesli: { ad: 'Ateşli', emojiler: ['💋', '🔥', '❤️‍🔥', '🍒', '🌶️', '🫦', '🍷', '💘'] },
  ozlem: { ad: 'Özlem', emojiler: ['🌙', '💌', '🌹', '🕯️', '⏳', '🌌', '🤍', '🕊️'] },
};
const ISTEKLER = [
  'Öpüşelim mi? 💋',
  'Yanıma gel, özledim 🌙',
  'Bu gece sadece biz olalım mı? 🕯️',
  'Seni istiyorum 🔥',
  'Gözlerini kapat, birlikte hayal edelim mi? ✨',
  'Kameranı açar mısın? 🎥',
];
const ACILIS = Date.now();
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
      // Adres çubuğunu temizle
      if (window.history && window.history.replaceState) {
        window.history.replaceState({}, '', window.location.pathname);
      }
      return sonuc;
    }
    const kayit = JSON.parse(localStorage.getItem('bizim_oda_kim') || 'null');
    if (kayit && (kayit.slot === 'a' || kayit.slot === 'b')) return kayit;
  } catch { /* ignore */ }
  return null;
}

// ───────────────────────────── EFEKTLER
function Efektler({ liste }) {
  return (
    <div className="efektler" aria-hidden>
      {liste.map((e) => {
        if (e.tur === 'opucuk') {
          return Array.from({ length: e.uzun ? 7 : 1 }, (_, i) => (
            <span key={`${e.id}-${i}`} className={`opucuk ${e.uzun ? 'uzun' : ''}`}
              style={{ left: `${e.x + (i ? rnd(-30, 30) : 0)}%`, top: `${e.y + (i ? rnd(-25, 25) : 0)}%`, '--don': `${rnd(-25, 25)}deg`, animationDelay: `${i * 0.18}s` }}>💋</span>
          ));
        }
        if (e.tur === 'emoji') {
          return Array.from({ length: 14 }, (_, i) => (
            <span key={`${e.id}-${i}`} className="yagmur" style={{ left: `${rnd(4, 92)}%`, animationDelay: `${rnd(0, 1.2)}s`, fontSize: `${rnd(26, 52)}px`, '--kay': `${rnd(-40, 40)}px` }}>{e.veri}</span>
          ));
        }
        if (e.tur === 'patlama') {
          return Array.from({ length: 26 }, (_, i) => (
            <span key={`${e.id}-${i}`} className="patlama" style={{ '--aci': `${(i / 26) * 360}deg`, '--uzak': `${rnd(120, 260)}px`, animationDelay: `${rnd(0, 0.3)}s` }}>{['💞', '❤️‍🔥', '✨', '💋', '🌹'][i % 5]}</span>
          ));
        }
        if (e.tur === 'nabiz') return <div key={e.id} className="nabiz-ekran" />;
        return null;
      })}
    </div>
  );
}

// ───────────────────────────── ODA
export function Oda({ uid, kim, oda, onDegistir }) {
  const ben = uid;
  const benimYer = kim.slot;
  const onunYer = benimYer === 'a' ? 'b' : 'a';
  const onun = (oda.uyeler || {})[onunYer] || null;
  const onunAdi = (oda.adlar && oda.adlar[onunYer]) || (onunYer === 'a' ? 'Samet' : 'Melike');
  const ask = oda.mod === 'ask';
  const paket = PAKETLER[oda.paket] ? oda.paket : 'tatli';

  const [efekt, setEfekt] = useState([]);
  const [fisiltilar, setFisiltilar] = useState([]);
  const [istek, setIstek] = useState(null);
  const [istekAc, setIstekAc] = useState(false);
  const [yazi, setYazi] = useState('');
  const [kamera, setKamera] = useState(false);
  const [yerel, setYerel] = useState(null);
  const [uzak, setUzak] = useState(null);
  const [durum, setDurum] = useState('');
  const [sadeceBiz, setSadeceBiz] = useState(false);
  const [sesKapali, setSesKapali] = useState(false);
  const islenen = useRef(new Set());
  const yerelVid = useRef(null);
  const uzakVid = useRef(null);
  const basili = useRef(0);

  const efektEkle = useCallback((e, sure = 4200) => {
    const id = Math.random().toString(36).slice(2);
    setEfekt((l) => [...l, { ...e, id }]);
    setTimeout(() => setEfekt((l) => l.filter((x) => x.id !== id)), sure);
  }, []);

  const gonder = useCallback(
    (tip, veri = '', ek = {}) =>
      addDoc(OLAY, { tip, veri, kimden: ben, kapiAnahtar: KAPI_ANAHTAR, ts: serverTimestamp(), yerelTs: Date.now(), ...ek }).catch(() => {}),
    [ben]
  );

  // görülme bilgisi (çevrimiçi noktası)
  useEffect(() => {
    const yaz = () => updateDoc(ODA, { [`gorulme.${benimYer}`]: Date.now(), kapiAnahtar: KAPI_ANAHTAR }).catch(() => {});
    yaz();
    const z = setInterval(yaz, 25000);
    return () => clearInterval(z);
  }, [benimYer]);
  const cevrimici = onun && oda.gorulme && Date.now() - (oda.gorulme[onunYer] || 0) < 75000;

  // olaylar
  useEffect(() => {
    const q = query(OLAY, orderBy('yerelTs', 'desc'), limit(40));
    return onSnapshot(q, (snap) => {
      snap.docChanges().forEach((ch) => {
        if (ch.type !== 'added') return;
        const d = ch.doc.data(); const id = ch.doc.id;
        if (islenen.current.has(id) || (d.yerelTs || 0) < ACILIS - 4000) return;
        islenen.current.add(id);
        const benden = d.kimden === ben;
        if (d.tip === 'fisilti') {
          const f = { id, metin: d.veri, benden, x: rnd(10, 60), y: rnd(18, 58) };
          setFisiltilar((l) => [...l.slice(-4), f]);
          setTimeout(() => setFisiltilar((l) => l.filter((x) => x.id !== id)), 9000);
        }
        if (benden) return;
        if (d.tip === 'opucuk') { efektEkle({ tur: 'opucuk', uzun: !!d.uzun, x: rnd(15, 75), y: rnd(20, 65) }, d.uzun ? 5200 : 3600); if (d.uzun) efektEkle({ tur: 'nabiz' }, 2400); }
        if (d.tip === 'emoji') efektEkle({ tur: 'emoji', veri: d.veri }, 4600);
        if (d.tip === 'kalp') { efektEkle({ tur: 'nabiz' }, 2600); try { navigator.vibrate && navigator.vibrate([90, 140, 90, 700, 90, 140, 90]); } catch { /* */ } }
        if (d.tip === 'istek') setIstek({ id, metin: d.veri });
        if (d.tip === 'cevap' && d.veri === 'evet') { efektEkle({ tur: 'patlama' }, 3200); }
      });
    });
  }, [ben, efektEkle]);

  // eski olaylarımı temizle (3 dk)
  useEffect(() => {
    const temizle = async () => {
      try {
        const s = await getDocs(query(OLAY, where('kimden', '==', ben)));
        s.forEach((d) => { if (Date.now() - (d.data().yerelTs || 0) > 180000) deleteDoc(d.ref).catch(() => {}); });
      } catch { /* */ }
    };
    temizle();
    const z = setInterval(temizle, 60000);
    return () => clearInterval(z);
  }, [ben]);

  // kameralar
  useEffect(() => {
    if (!kamera) return undefined;
    let bag = null; let akis = null; let iptal = false;
    yerelAkis().then((s) => {
      if (iptal) { s.getTracks().forEach((t) => t.stop()); return; }
      akis = s; setYerel(s);
      bag = baglan({ gizli: oda.gizli || 'bizim-oda-s9m4k', benim: benimYer, onun: onunYer, akis: s, onUzak: setUzak, onDurum: setDurum });
    }).catch(() => { setDurum('kamera izni yok'); setKamera(false); });
    return () => { iptal = true; if (bag) bag.kapat(); if (akis) akis.getTracks().forEach((t) => t.stop()); setYerel(null); setUzak(null); setDurum(''); };
  }, [kamera, benimYer, onunYer, oda.gizli]);
  useEffect(() => { if (yerelVid.current) yerelVid.current.srcObject = yerel; }, [yerel, sadeceBiz]);
  useEffect(() => { if (uzakVid.current) uzakVid.current.srcObject = uzak; }, [uzak, sadeceBiz]);
  useEffect(() => { if (yerel) yerel.getAudioTracks().forEach((t) => { t.enabled = !sesKapali; }); }, [sesKapali, yerel]);

  // eylemler
  const modDegistir = (yeniMod) => updateDoc(ODA, { mod: yeniMod, kapiAnahtar: KAPI_ANAHTAR }).catch(() => {});

  const fisilda = async () => {
    const t = yazi.trim(); if (!t) return;
    setYazi('');
    const kucuk = t.toLocaleLowerCase('tr');
    if (kucuk === 'sex' || (oda.anahtar && kucuk === oda.anahtar)) {
      await modDegistir(ask ? 'normal' : 'ask');
      if (!ask) { efektEkle({ tur: 'patlama' }, 3200); gonder('cevap', 'evet'); }
      return;
    }
    gonder('fisilti', t.slice(0, 280));
  };
  const opucukBas = () => { basili.current = Date.now(); };
  const opucukBirak = () => {
    const uzun = Date.now() - basili.current > 600;
    gonder('opucuk', '', { uzun });
    efektEkle({ tur: 'opucuk', uzun: false, x: 78, y: 70 }, 1800);
  };

  return (
    <div className={`oda ${ask ? 'ask' : 'normal'}`}>
      <div className="arka" aria-hidden>
        {ask && Array.from({ length: 18 }, (_, i) => <span key={i} className="yaprak" style={{ left: `${(i * 37) % 100}%`, animationDelay: `${-i * 1.7}s`, animationDuration: `${12 + (i % 5) * 3}s` }} />)}
        {Array.from({ length: 14 }, (_, i) => <span key={`b${i}`} className="bokeh" style={{ left: `${(i * 53) % 100}%`, top: `${(i * 31) % 100}%`, animationDelay: `${-i * 2}s` }} />)}
      </div>

      <header className="ust">
        <div>
          <div className="baslik">{ask ? 'Aşk Modu' : 'Bizim Oda'}</div>
          <div className="kim"><span className={`nokta ${cevrimici ? 'acik' : ''}`} /> {kim.ad} & {onunAdi}</div>
        </div>
        <div className="ust-dugmeler">
          <button className={`kucuk ${ask ? 'secili' : ''}`} onClick={() => { modDegistir(ask ? 'normal' : 'ask'); if (!ask) efektEkle({ tur: 'patlama' }, 3000); }} title={ask ? 'Normal moda dön' : 'Aşk Modu'}>
            {ask ? '🌙' : '❤️‍🔥'}
          </button>
          <button className={`kucuk ${kamera ? 'secili' : ''}`} onClick={() => setKamera((k) => !k)} title="Kamera">🎥</button>
          {kamera && <button className={`kucuk ${sadeceBiz ? 'secili' : ''}`} onClick={() => setSadeceBiz((s) => !s)} title="Sadece biz">🕯️</button>}
          {kamera && <button className="kucuk" onClick={() => setSesKapali((s) => !s)} title="Mikrofon">{sesKapali ? '🔇' : '🎙️'}</button>}
          <button className="kucuk" onClick={onDegistir} title="Samet / Melike değiştir">⇄</button>
        </div>
      </header>

      <main className={`sahne ${sadeceBiz ? 'sadece' : ''}`}>
        {kamera ? (
          <div className={`kameralar ${sadeceBiz ? 'yan' : ''}`}>
            <div className="kare uzak">
              <video ref={uzakVid} autoPlay playsInline />
              {!uzak && <div className="bekle">{durum === 'kamera izni yok' ? 'Kamera izni verilmedi' : `${onunAdi} bekleniyor…`}</div>}
            </div>
            <div className="kare yerel">
              <video ref={yerelVid} autoPlay playsInline muted />
            </div>
            {sadeceBiz && <div className="kalp-cerceve" aria-hidden>❤</div>}
          </div>
        ) : (
          <div className="bos">
            <div className="buyuk-kalp">{ask ? '❤️‍🔥' : '🌙'}</div>
            <p>{ask ? `${onunAdi} ile sadece siz…` : 'Fısılda, öp, bir emoji gönder.'}</p>
          </div>
        )}
        <div className="fisiltilar">
          {fisiltilar.map((f) => <p key={f.id} className={`fisilti ${f.benden ? 'benden' : ''}`} style={{ left: `${f.x}%`, top: `${f.y}%` }}>{f.metin}</p>)}
        </div>
      </main>

      <Efektler liste={efekt} />

      {istek && (
        <div className="istek-kart">
          <div className="istek-ust">{onunAdi} soruyor</div>
          <p>{istek.metin}</p>
          <div className="istek-dugmeler">
            <button className="dugme altin" onClick={() => { gonder('cevap', 'evet'); efektEkle({ tur: 'patlama' }, 3200); setIstek(null); }}>Evet ❤️‍🔥</button>
            <button className="dugme sade" onClick={() => { gonder('cevap', 'sonra'); setIstek(null); }}>Şimdi değil 🌙</button>
          </div>
        </div>
      )}

      {istekAc && (
        <div className="sayfa" onClick={() => setIstekAc(false)}>
          <div className="sayfa-ic" onClick={(e) => e.stopPropagation()}>
            <div className="istek-ust">Ona sor</div>
            {ISTEKLER.map((m) => <button key={m} className="secenek" onClick={() => { gonder('istek', m); setIstekAc(false); }}>{m}</button>)}
            <p className="not">O &quot;evet&quot; demeden hiçbir şey olmaz.</p>
          </div>
        </div>
      )}

      <footer className="alt">
        <div className="paketler">
          {Object.entries(PAKETLER).map(([k, p]) => (
            <button key={k} className={`paket ${paket === k ? 'secili' : ''}`} onClick={() => updateDoc(ODA, { paket: k, kapiAnahtar: KAPI_ANAHTAR }).catch(() => {})}>{p.ad}</button>
          ))}
        </div>
        <div className="emojiler">
          {PAKETLER[paket].emojiler.map((e) => (
            <button key={e} className="emoji" onClick={() => { gonder('emoji', e); efektEkle({ tur: 'emoji', veri: e }, 3000); }}>{e}</button>
          ))}
        </div>
        <div className="eylemler">
          <button className="eylem opucuk-dugme" onPointerDown={opucukBas} onPointerUp={opucukBirak} title="Öpücük (basılı tut: uzun öpücük)">💋</button>
          <button className="eylem" onClick={() => { gonder('kalp'); efektEkle({ tur: 'nabiz' }, 1600); }} title="Kalbim">💓</button>
          <button className="eylem" onClick={() => setIstekAc(true)} title="İstek">💌</button>
          <input className="fisilti-girdi" placeholder={ask ? 'Kulağına fısılda…' : 'Fısılda…'} value={yazi} maxLength={280}
            onChange={(e) => setYazi(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') fisilda(); }} />
          <button className="eylem gonder" onClick={fisilda}>➤</button>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  const [uid, setUid] = useState(() => cihazKimligi());
  const [kim, setKim] = useState(() => baslangicKimlik());
  const [oda, setOda] = useState(null);
  const [hazir, setHazir] = useState(false);

  // Anonim auth açıksa kullan, kapalıysa yerel cihaz kimliğiyle kesintisiz devam et
  useEffect(() => {
    signInAnonymously(auth)
      .then((res) => { if (res && res.user && res.user.uid) setUid(res.user.uid); })
      .catch(() => {});
  }, []);

  // Kimlik belli olunca (Oda'dan otomatik gelince veya 1 kez seçilince) odayı otomatik aç/katıl
  useEffect(() => {
    if (!kim || !uid) return undefined;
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
            paket: 'atesli',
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
      } catch { /* dinleyici aşağıda yedekler */ }
      if (!iptal) setHazir(true);
    })();

    const unsub = onSnapshot(ODA, (s) => {
      if (s.exists()) setOda(s.data());
      setHazir(true);
    }, () => setHazir(true));
    return () => { iptal = true; unsub(); };
  }, [kim, uid]);

  const sec = (slot, ad) => {
    const k = { slot, ad };
    try { localStorage.setItem('bizim_oda_kim', JSON.stringify(k)); } catch { /* ignore */ }
    setKim(k);
  };

  const kisiDegistir = () => {
    if (!kim) return;
    const yeniSlot = kim.slot === 'a' ? 'b' : 'a';
    const yeniAd = yeniSlot === 'a' ? 'Samet' : 'Melike';
    sec(yeniSlot, yeniAd);
  };

  // İlk kez doğrudan linkten açıldıysa sadece tek tık "Samet / Melike" seçimi (Oda kur / kod yok!)
  if (!kim) {
    return (
      <div className="kapi">
        <div className="kapi-kalp">❤️‍🔥</div>
        <h1>Bizim Oda</h1>
        <p>Tek dokunuşla gir; bir daha sorulmaz.</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%', maxWidth: 300 }}>
          <button className="dugme altin" onClick={() => sec('a', 'Samet')}>Samet olarak gir</button>
          <button className="dugme sade" onClick={() => sec('b', 'Melike')}>Melike olarak gir</button>
        </div>
      </div>
    );
  }

  if (!hazir && !oda) {
    return <div className="kapi"><div className="kapi-kalp">❤️‍🔥</div></div>;
  }

  const varsayilanOda = oda || {
    uyeler: { [kim.slot]: uid },
    adlar: { a: 'Samet', b: 'Melike' },
    mod: 'ask',
    paket: 'atesli',
    anahtar: 'sex',
    gizli: 'bizim-oda-s9m4k',
  };

  return <Oda uid={uid} kim={kim} oda={varsayilanOda} onDegistir={kisiDegistir} />;
}
