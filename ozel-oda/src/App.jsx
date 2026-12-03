import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInAnonymously } from 'firebase/auth';
import {
  doc, collection, onSnapshot, updateDoc, addDoc, deleteDoc, query, orderBy, limit,
  serverTimestamp, writeBatch, getDocs, where,
} from 'firebase/firestore';
import { auth, db } from './firebase';
import { yerelAkis, baglan } from './kamera';

// 💞 BİZİM ODA — yalnız iki kişilik özel oda (İslamiApp'ten tamamen ayrı uygulama)
//  · Giriş yok: cihaz kendiliğinden (anonim) tanınır. İlk açılışta bir kez "kimsin + davet kodu" sorulur; sonra o cihaz
//    her seferinde doğrudan odaya açılır. Telefon değişirse aynı kodla yeniden girilir (eski cihaz düşer).
//  · Gizli kelime: fısıltı kutusuna yazılınca iki ekran birden Aşk Moduna geçer (bir daha yazınca döner).
//  · Öpücük (basılı tut = uzun öpücük), emoji paketleri, kalp atışı (titreşim), istek kartları (kabul edilmeden hiçbir şey olmaz),
//    kameralar, "sadece biz" görünümü, birkaç saniyede kaybolan el yazısı fısıltılar. Olaylar 3 dakikada silinir; kayıt tutulmaz.

const ODA = doc(db, 'ask_odasi', 'biz');
const KOD = doc(db, 'ask_odasi_kod', 'biz');
const OLAY = collection(db, 'ask_odasi', 'biz', 'olaylar');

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

// ───────────────────────────── KURULUM
const SLOTLAR = { a: 'Ben (odayı kuran)', b: 'O (davet edilen)' };
const gizliUret = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(36)).join('').slice(0, 18);

function Kurulum({ user }) {
  const [sekme, setSekme] = useState('katil');
  const [slot, setSlot] = useState('b');
  const [kod, setKod] = useState('');
  const [kelime, setKelime] = useState('');
  const [ad, setAd] = useState('');
  const [hata, setHata] = useState('');
  const [bekle, setBekle] = useState(false);

  const kur = async () => {
    setHata('');
    if (kod.trim().length < 6) return setHata('Davet kodu en az 6 karakter olmalı.');
    if (kelime.trim().length < 3) return setHata('Gizli kelime en az 3 harf olmalı.');
    setBekle(true);
    try {
      const b = writeBatch(db);
      b.set(KOD, { kod: kod.trim() });
      b.set(ODA, {
        uyeler: { a: user.uid }, adlar: { a: ad.trim() || 'Ben', b: 'O' }, mod: 'normal', paket: 'tatli',
        anahtar: kelime.trim().toLocaleLowerCase('tr'), gizli: gizliUret(), olusturma: serverTimestamp(),
      });
      await b.commit();
    } catch (e) {
      setHata('Oda kurulamadı. Oda zaten kurulmuş olabilir; "Gir" sekmesini kullan.');
    }
    setBekle(false);
  };

  const katil = async () => {
    setHata('');
    setBekle(true);
    try {
      const veri = { [`uyeler.${slot}`]: user.uid, katilKodu: kod.trim() };
      if (ad.trim()) veri[`adlar.${slot}`] = ad.trim();
      await updateDoc(ODA, veri);
    } catch (e) {
      setHata('Giremedin: davet kodu yanlış olabilir.');
    }
    setBekle(false);
  };

  return (
    <div className="kapi">
      <div className="kapi-kalp">🗝️</div>
      <h1>Odamızın kapısı</h1>
      <p>Bu cihazda bir kez sorulur; sonra kapı kendiliğinden açılır.</p>
      <div className="sekmeler">
        <button className={sekme === 'katil' ? 'secili' : ''} onClick={() => setSekme('katil')}>Gir</button>
        <button className={sekme === 'kur' ? 'secili' : ''} onClick={() => setSekme('kur')}>Odayı kur</button>
      </div>
      {sekme === 'katil' && (
        <div className="sekmeler">
          {Object.entries(SLOTLAR).map(([k, v]) => <button key={k} className={slot === k ? 'secili' : ''} onClick={() => setSlot(k)}>{v}</button>)}
        </div>
      )}
      <input className="girdi" placeholder="Adın (ekranda görünür)" value={ad} onChange={(e) => setAd(e.target.value)} maxLength={24} />
      <input className="girdi" placeholder="Davet kodu" value={kod} onChange={(e) => setKod(e.target.value)} maxLength={40} type="password" />
      {sekme === 'kur' && (
        <>
          <input className="girdi" placeholder="Gizli kelime (Aşk Modunu açar)" value={kelime} onChange={(e) => setKelime(e.target.value)} maxLength={30} />
          <p className="not">Kodu yalnız ona söyle. Kod bilinmeden kimse giremez.</p>
        </>
      )}
      <button className="dugme altin" disabled={bekle} onClick={sekme === 'kur' ? kur : katil}>{sekme === 'kur' ? 'Odayı kur' : 'Gir'}</button>
      {hata && <p className="hata">{hata}</p>}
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
export function Oda({ user, oda }) {
  const ben = user.uid;
  const benimYer = Object.keys(oda.uyeler || {}).find((k) => oda.uyeler[k] === ben) || 'a';
  const onunYer = benimYer === 'a' ? 'b' : 'a';
  const onun = (oda.uyeler || {})[onunYer] || null;
  const onunAdi = (oda.adlar && oda.adlar[onunYer]) || 'O';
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

  const gonder = useCallback((tip, veri = '', ek = {}) => addDoc(OLAY, { tip, veri, kimden: ben, ts: serverTimestamp(), yerelTs: Date.now(), ...ek }).catch(() => {}), [ben]);

  // görülme bilgisi (çevrimiçi noktası)
  useEffect(() => {
    const yaz = () => updateDoc(ODA, { [`gorulme.${benimYer}`]: Date.now() }).catch(() => {});
    yaz();
    const z = setInterval(yaz, 30000);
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
    if (!kamera || !onun) return undefined;
    let bag = null; let akis = null; let iptal = false;
    yerelAkis().then((s) => {
      if (iptal) { s.getTracks().forEach((t) => t.stop()); return; }
      akis = s; setYerel(s);
      bag = baglan({ gizli: oda.gizli || 'oda', benim: benimYer, onun: onunYer, akis: s, onUzak: setUzak, onDurum: setDurum });
    }).catch(() => { setDurum('kamera izni yok'); setKamera(false); });
    return () => { iptal = true; if (bag) bag.kapat(); if (akis) akis.getTracks().forEach((t) => t.stop()); setYerel(null); setUzak(null); setDurum(''); };
  }, [kamera, benimYer, onunYer, onun, oda.gizli]);
  useEffect(() => { if (yerelVid.current) yerelVid.current.srcObject = yerel; }, [yerel, sadeceBiz]);
  useEffect(() => { if (uzakVid.current) uzakVid.current.srcObject = uzak; }, [uzak, sadeceBiz]);
  useEffect(() => { if (yerel) yerel.getAudioTracks().forEach((t) => { t.enabled = !sesKapali; }); }, [sesKapali, yerel]);

  // eylemler
  const fisilda = async () => {
    const t = yazi.trim(); if (!t) return;
    setYazi('');
    if (oda.anahtar && t.toLocaleLowerCase('tr') === oda.anahtar) {
      await updateDoc(ODA, { mod: ask ? 'normal' : 'ask' }).catch(() => {});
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
          <div className="kim"><span className={`nokta ${cevrimici ? 'acik' : ''}`} /> {onun ? onunAdi : 'Onu bekliyoruz…'}</div>
        </div>
        <div className="ust-dugmeler">
          {ask && <button className="kucuk" onClick={() => updateDoc(ODA, { mod: 'normal' })} title="Normal moda dön">🌙</button>}
          <button className={`kucuk ${kamera ? 'secili' : ''}`} onClick={() => setKamera((k) => !k)} title="Kamera" disabled={!onun}>🎥</button>
          {kamera && <button className={`kucuk ${sadeceBiz ? 'secili' : ''}`} onClick={() => setSadeceBiz((s) => !s)} title="Sadece biz">🕯️</button>}
          {kamera && <button className="kucuk" onClick={() => setSesKapali((s) => !s)} title="Mikrofon">{sesKapali ? '🔇' : '🎙️'}</button>}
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
            <p className="not">O "evet" demeden hiçbir şey olmaz.</p>
          </div>
        </div>
      )}

      <footer className="alt">
        <div className="paketler">
          {Object.entries(PAKETLER).map(([k, p]) => (
            <button key={k} className={`paket ${paket === k ? 'secili' : ''}`} onClick={() => updateDoc(ODA, { paket: k })}>{p.ad}</button>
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
  const [user, setUser] = useState(undefined);
  const [oda, setOda] = useState(undefined);
  const [hata, setHata] = useState('');

  useEffect(() => onAuthStateChanged(auth, (u) => {
    if (u) { setUser(u); return; }
    signInAnonymously(auth).catch(() => setHata('Bağlanılamadı. İnternetini kontrol et.'));
  }), []);
  useEffect(() => {
    if (!user) { setOda(undefined); return undefined; }
    return onSnapshot(ODA, (s) => {
      const d = s.exists() ? s.data() : null;
      setOda(d && Object.values(d.uyeler || {}).includes(user.uid) ? d : null);
    }, () => setOda(null));
  }, [user]);

  return useMemo(() => {
    if (hata) return <div className="kapi"><div className="kapi-kalp">💞</div><p className="hata">{hata}</p></div>;
    if (!user || oda === undefined) return <div className="kapi"><div className="kapi-kalp">💞</div></div>;
    if (!oda) return <Kurulum user={user} />;
    return <Oda user={user} oda={oda} />;
  }, [user, oda, hata]);
}
