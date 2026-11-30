// 🗂️ ÇEVİRİ MASASI (/admin/ceviri) — uygulamanın kendi eserlerinin İngilizcesini gözden geçirip onaylama paneli.
//
// Solda Türkçe asıl, sağda İngilizce. Her parça için otomatik kontroller (sayı, sözlük, Türkçe harf, vurgu,
// uzunluk, kutsal metin uyarısı) çalışır. Durumlar: Taslak → Gözden geçirildi → Onaylı.
// Değişiklikler bu cihazda saklanır; "Dışa aktar" düğmesi src/data/ceviri/en/<küme>.json dosyasını indirir.
// O dosya depoya girince İngilizce arayüz onaylı metinleri gösterir.
// Erişim: geliştirme sürümünde ve yerel makinede (localhost) herkes; yayında yalnız REACT_APP_YONETICI_EPOSTALARI listesindeki hesaplar.
import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { YAYINLAR } from '../../data/muslumanOlmak';
import { useAuth } from '../../contexts/AuthContext';
import {
  KUMELER, DURUMLAR, SOZLUK, bolutle, denetle, ozet, kumeCevirileri, yerelKaydet, yerelSil, disaAktar,
} from '../../services/ceviriMasasi';

const R = { kagit: '#FBF7EE', murekkep: '#1F2A24', soluk: '#6B6455', cizgi: '#E3DACA', yesil: '#0F4A3A', altin: '#9A7B2F' };

function yoneticiMi(user) {
  if (process.env.NODE_ENV !== 'production') return true;
  // Yerel geliştirme makinesi (Capacitor uygulaması da localhost'ta çalışır; o sayılmaz)
  try { if (['localhost', '127.0.0.1'].includes(window.location.hostname) && !(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform())) return true; } catch { /* yok */ }
  const liste = (process.env.REACT_APP_YONETICI_EPOSTALARI || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
  return !!(user && user.email && liste.includes(user.email.toLowerCase()));
}

function indir(ad, metin) {
  const url = URL.createObjectURL(new Blob([metin], { type: 'application/json' }));
  const a = document.createElement('a'); a.href = url; a.download = ad; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function CeviriMasasi() {
  const navigate = useNavigate();
  const { user } = useAuth() || {};
  const [kumeId, setKumeId] = useState('kitap');
  const [filtre, setFiltre] = useState('hepsi');
  const [ara, setAra] = useState('');
  const [surum, setSurum] = useState(0); // yerel kayıttan sonra yeniden hesapla
  const [sozlukAcik, setSozlukAcik] = useState(false);

  const kume = KUMELER.find((k) => k.id === kumeId);
  const parcalar = useMemo(() => bolutle(YAYINLAR[kume.yayin]), [kume]);
  const ceviriler = useMemo(() => kumeCevirileri(kumeId), [kumeId, surum]); // eslint bilinçli

  const satirlar = useMemo(() => parcalar.map((p) => {
    const c = ceviriler[p.id] || { en: '', durum: 'taslak' };
    const eskimis = !!c.en && c.ozet && c.ozet !== ozet(p.tr);
    const uyari = denetle(p, c.en);
    return { p, c, eskimis, uyari, durum: eskimis ? 'taslak' : (c.durum || 'taslak') };
  }), [parcalar, ceviriler]);

  const sayac = useMemo(() => {
    const s = { toplam: satirlar.length, taslak: 0, gozden: 0, onayli: 0, bos: 0, uyarili: 0, eskimis: 0 };
    satirlar.forEach((x) => { s[x.durum] += 1; if (!x.c.en) s.bos += 1; if (x.uyari.length) s.uyarili += 1; if (x.eskimis) s.eskimis += 1; });
    return s;
  }, [satirlar]);

  const gorunen = satirlar.filter((x) => {
    if (filtre === 'uyarili' && !x.uyari.length) return false;
    if (filtre === 'bos' && x.c.en) return false;
    if (['taslak', 'gozden', 'onayli'].includes(filtre) && x.durum !== filtre) return false;
    if (ara) { const q = ara.toLocaleLowerCase('tr'); return x.p.tr.toLocaleLowerCase('tr').includes(q) || (x.c.en || '').toLowerCase().includes(q) || x.p.id.includes(q); }
    return true;
  });

  const kaydet = (p, degisim) => {
    const eski = ceviriler[p.id] || {};
    yerelKaydet(kumeId, p.id, { ...eski, ...degisim, ozet: ozet(p.tr), kaynak: degisim.en !== undefined && degisim.en !== eski.en ? 'insan' : (eski.kaynak || 'insan') });
    setSurum((v) => v + 1);
  };
  const topluOnay = () => {
    const aday = gorunen.filter((x) => x.durum === 'gozden' && !x.uyari.length && x.c.en);
    if (!aday.length) { window.alert('Onaylanacak uygun parça yok: yalnız "Gözden geçirildi" durumundaki ve uyarısı olmayan parçalar toplu onaylanır.'); return; }
    if (!window.confirm(`${aday.length} parça onaylanacak. Emin misin?`)) return;
    aday.forEach((x) => yerelKaydet(kumeId, x.p.id, { ...x.c, durum: 'onayli', ozet: ozet(x.p.tr) }));
    setSurum((v) => v + 1);
  };
  const aktar = () => {
    const tum = kumeCevirileri(kumeId);
    const temiz = {};
    parcalar.forEach((p) => { if (tum[p.id]) temiz[p.id] = tum[p.id]; });
    indir(`${kumeId}.json`, disaAktar(kumeId, temiz));
  };

  if (!yoneticiMi(user)) {
    return <div style={{ padding: 40, textAlign: 'center', color: R.soluk }}>Bu sayfa yalnız yöneticiler içindir.</div>;
  }

  const yuzde = Math.round((sayac.onayli / Math.max(1, sayac.toplam)) * 100);
  const cip = (on) => ({ height: 32, padding: '0 12px', borderRadius: 16, border: `1px solid ${on ? R.yesil : R.cizgi}`, background: on ? R.yesil : '#fff', color: on ? '#fff' : R.murekkep, fontSize: 12.5, fontWeight: 700, cursor: 'pointer' });

  return (
    <div data-testid="ceviri-masasi" style={{ minHeight: '100vh', background: R.kagit, color: R.murekkep, paddingBottom: 80 }}>
      <header style={{ position: 'sticky', top: 0, zIndex: 5, background: R.kagit, borderBottom: `1px solid ${R.cizgi}`, padding: '14px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" onClick={() => navigate(-1)} style={cip(false)}>← Geri</button>
          <h1 style={{ margin: 0, fontSize: 20, fontFamily: 'var(--font-heading)' }}>Çeviri Masası · İngilizce</h1>
          <span style={{ marginInlineStart: 'auto', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button type="button" onClick={() => setSozlukAcik(!sozlukAcik)} style={cip(sozlukAcik)}>Sözlük</button>
            <button type="button" onClick={topluOnay} style={cip(false)}>Görünenleri onayla</button>
            <button type="button" onClick={aktar} style={{ ...cip(true), background: R.altin, borderColor: R.altin }}>Dışa aktar ({kumeId}.json)</button>
          </span>
        </div>
        <div style={{ display: 'flex', gap: 6, marginTop: 10, flexWrap: 'wrap' }}>
          {KUMELER.map((k) => <button key={k.id} type="button" onClick={() => setKumeId(k.id)} style={cip(k.id === kumeId)}>{k.ad}</button>)}
        </div>
        <div style={{ marginTop: 10, height: 8, borderRadius: 4, background: R.cizgi, overflow: 'hidden' }}>
          <div style={{ width: `${yuzde}%`, height: '100%', background: DURUMLAR.onayli.renk }} />
        </div>
        <p style={{ margin: '6px 0 0', fontSize: 12.5, color: R.soluk }}>
          {sayac.toplam} parça · onaylı {sayac.onayli} (%{yuzde}) · gözden geçirildi {sayac.gozden} · taslak {sayac.taslak} · boş {sayac.bos} · uyarılı {sayac.uyarili}{sayac.eskimis ? ` · eskimiş ${sayac.eskimis}` : ''}
        </p>
        <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          {[['hepsi', 'Hepsi'], ['taslak', 'Taslak'], ['gozden', 'Gözden geçirildi'], ['onayli', 'Onaylı'], ['uyarili', 'Uyarılı'], ['bos', 'Boş']].map(([id, ad]) => (
            <button key={id} type="button" onClick={() => setFiltre(id)} style={cip(filtre === id)}>{ad}</button>
          ))}
          <input value={ara} onChange={(e) => setAra(e.target.value)} placeholder="Ara (TR, EN ya da kimlik)" style={{ flex: 1, minWidth: 160, height: 32, borderRadius: 16, border: `1px solid ${R.cizgi}`, padding: '0 12px' }} />
          <button type="button" onClick={() => { if (window.confirm('Bu kümedeki yerel değişiklikler silinsin mi? (Dosyadaki çeviriler kalır.)')) { yerelSil(kumeId); setSurum((v) => v + 1); } }} style={cip(false)}>Yereli sıfırla</button>
        </div>
      </header>

      {sozlukAcik && (
        <section style={{ margin: 16, padding: 14, borderRadius: 14, background: '#fff', border: `1px solid ${R.cizgi}`, fontSize: 13 }}>
          <b>Sözlük</b> — Türkçe terim geçiyorsa İngilizcede şu karşılıklardan biri bulunmalı:
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 4, marginTop: 8 }}>
            {SOZLUK.map(([t, k]) => <span key={t}>{t} → <i>{k.join(' / ')}</i></span>)}
          </div>
          <p style={{ margin: '8px 0 0', color: R.soluk }}>Âyet, hadis ve Arapça dua çevrilmez: âyet Rowwad'dan, hadis HadeethEnc'ten gelir. Hadis anlatan parçalar insan çevirisi ve hoca onayı ister.</p>
        </section>
      )}

      <main style={{ padding: '8px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {gorunen.map(({ p, c, durum, uyari, eskimis }) => (
          <Satir key={p.id} p={p} c={c} durum={durum} uyari={uyari} eskimis={eskimis} kaydet={kaydet} />
        ))}
        {!gorunen.length && <p style={{ textAlign: 'center', color: R.soluk, padding: 30 }}>Bu filtreye uyan parça yok.</p>}
      </main>
    </div>
  );
}

function Satir({ p, c, durum, uyari, eskimis, kaydet }) {
  const [en, setEn] = useState(c.en || '');
  const degisti = en !== (c.en || '');
  const d = DURUMLAR[durum];
  const dug = (renk) => ({ height: 30, padding: '0 10px', borderRadius: 15, border: `1px solid ${renk}`, background: '#fff', color: renk, fontSize: 12, fontWeight: 700, cursor: 'pointer' });
  return (
    <article data-testid={`parca-${p.id}`} style={{ background: '#fff', border: `1px solid ${R.cizgi}`, borderInlineStart: `4px solid ${d.renk}`, borderRadius: 14, padding: 12 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', fontSize: 11.5 }}>
        <code style={{ color: R.soluk }}>{p.id}</code>
        <span style={{ padding: '2px 8px', borderRadius: 10, background: `${d.renk}18`, color: d.renk, fontWeight: 700 }}>{d.ad}</span>
        {eskimis && <span style={{ color: '#C53030', fontWeight: 700 }}>Türkçe asıl değişti: yeniden onay gerekir</span>}
        {p.kutsalYakin && <span style={{ color: '#975A16', fontWeight: 700 }}>Hadis içerir</span>}
        {c.kaynak && <span style={{ color: R.soluk }}>· {c.kaynak === 'claude-taslak' ? 'yapay zekâ taslağı' : c.kaynak === 'insan' ? 'insan' : c.kaynak}</span>}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 10, marginTop: 8 }}>
        <p style={{ margin: 0, fontSize: 14, lineHeight: 1.55, whiteSpace: 'pre-wrap' }}>{p.tr}</p>
        <textarea value={en} onChange={(e) => setEn(e.target.value)} rows={Math.min(8, Math.max(2, Math.ceil(Math.max(en.length, p.tr.length) / 70)))}
          aria-label={`İngilizce: ${p.id}`} style={{ width: '100%', fontSize: 14, lineHeight: 1.55, borderRadius: 10, border: `1px solid ${degisti ? R.altin : R.cizgi}`, padding: 8, resize: 'vertical', fontFamily: 'inherit' }} />
      </div>
      {c.not && <p style={{ margin: '6px 0 0', fontSize: 12, color: '#975A16' }}>{c.not}</p>}
      {uyari.length > 0 && (
        <ul style={{ margin: '6px 0 0', paddingInlineStart: 18, fontSize: 12, color: '#C05621', listStyleType: 'disc' }}>
          {uyari.map((u) => <li key={u}>{u}</li>)}
        </ul>
      )}
      <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
        {degisti && <button type="button" onClick={() => kaydet(p, { en, durum: 'taslak' })} style={dug(R.altin)}>Kaydet (taslak)</button>}
        <button type="button" onClick={() => kaydet(p, { en, durum: 'gozden' })} style={dug(DURUMLAR.gozden.renk)}>Gözden geçirildi</button>
        <button type="button" disabled={!en.trim()} onClick={() => { if (uyari.length && !window.confirm(`Uyarılar var:\n• ${uyari.join('\n• ')}\nYine de onaylansın mı?`)) return; kaydet(p, { en, durum: 'onayli' }); }} style={dug(DURUMLAR.onayli.renk)}>Onayla</button>
        {durum !== 'taslak' && <button type="button" onClick={() => kaydet(p, { en, durum: 'taslak' })} style={dug(R.soluk)}>Taslağa al</button>}
      </div>
    </article>
  );
}
