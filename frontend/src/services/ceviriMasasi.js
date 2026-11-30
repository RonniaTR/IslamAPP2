// 🗂️ ÇEVİRİ MASASI — uygulamanın kendi eserlerinin İngilizcesi: bölütleme, sözlük, otomatik kontrol, durum.
//
// Akış:  bölütle → yapay zekâ taslağı (Claude) → otomatik kontroller → panelde insan gözden geçirir → onaylar
//        → panelden dışa aktarılan JSON src/data/ceviri/en/<küme>.json olarak depoya girer.
// Durumlar: 'taslak' → 'gozden' (gözden geçirildi) → 'onayli'. İngilizce arayüzde YALNIZ onaylı metin görünür;
// bir bölümün bir parçası bile onaysızsa o bölüm "Translation coming soon" sayfasıyla yer değiştirir.
// Kaynak metin değişirse (özet/hash tutmaz) çeviri "eskimiş" sayılır ve yeniden onay ister.
//
// KUTSAL METİN ÇEVİRİYE GİRMEZ: âyet (Rowwad'dan gelir), hadis (HadeethEnc'ten gelir), Arapça dua.
// Hadis anlatan sahneler ve hadis alıntılı paragraflar çevrilir ama "kutsal-yakın" uyarısıyla insan onayı bekler.
import kitapEn from '../data/ceviri/en/kitap.json';
import mecmuaEn from '../data/ceviri/en/mecmua.json';
import mecmua2En from '../data/ceviri/en/mecmua2.json';

export const DURUMLAR = {
  taslak: { ad: 'Taslak', renk: '#B7791F' },
  gozden: { ad: 'Gözden geçirildi', renk: '#2B6CB0' },
  onayli: { ad: 'Onaylı', renk: '#2F855A' },
};

export const KUMELER = [
  { id: 'kitap', ad: 'Müslüman Olmak (kitap)', yayin: 'kitap', veri: kitapEn },
  { id: 'mecmua', ad: 'Hikmet Mecmuası · Sayı 1', yayin: 'mecmua', veri: mecmuaEn },
  { id: 'mecmua2', ad: 'Hikmet Mecmuası · Sayı 2', yayin: 'mecmua2', veri: mecmua2En },
];
export const kumeBul = (id) => KUMELER.find((k) => k.id === id) || null;

// ── Sözlük: Türkçe terim → kabul edilen İngilizce karşılıklar (biri metinde geçmeli) ──
export const SOZLUK = [
  ['bâb', ['chapter']], ['kıssa', ['story', 'stories']], ['siyer', ['seerah']], ['Hikmet Mecmuası', ['Hikmet Magazine']],
  ['Sevap Points', ['Sevap Points']], ['kandil', ['holy night']], ['Peygamberimiz', ['the Prophet', 'Prophet']],
  ['Peygamber Efendimiz', ['the Prophet', 'Prophet']], ['Resûlullah', ['Messenger of Allah', 'the Prophet']],
  ['Buhârî', ['Bukhari']], ['Müslim', ['Muslim']], ['Tirmizî', ['Tirmidhi']], ['Ebû Dâvûd', ['Abu Dawud']],
  ['Nesâî', ["Nasa'i", 'Nasai']], ['İbn Mâce', ['Ibn Majah']], ['Ebû Bekir', ['Abu Bakr']], ['Ömer', ['Umar']],
  ['Osman', ['Uthman']], ['Cebrail', ['Jibril', 'Gabriel']], ['abdest', ['wudu', 'ablution']],
  ['namaz', ['pray', 'salah']], ['oruç', ['fast']], ['zekât', ['zakat']], ['takva', ['taqwa', 'God-consciousness', 'mindfulness of Allah']],
  ['tevekkül', ['tawakkul', 'reliance', 'trust in Allah']], ['ihsan', ['ihsan', 'excellence']], ['sünnet', ['sunnah']],
  ['hadis', ['hadith']], ['âyet', ['verse', 'ayah']], ['Kur\'an', ["Qur'an"]], ['Kâbe', ['Kaaba']], ['Mekke', ['Mecca', 'Makkah']],
  ['Medine', ['Medina', 'Madinah']], ['Ensar', ['Ansar']], ['Muhâcir', ['Muhajir']], ['Bîrûnî', ['Biruni']],
  ['İbn Sînâ', ['Ibn Sina', 'Avicenna']], ['Harezmî', ['Khwarizmi']], ['Cezerî', ['Jazari']], ['Uluğ Bey', ['Ulugh Beg']],
];

const ALANLAR = ['baslik', 'alt', 'kisa', 'kisaAd', 'kicker', 'konu', 'gelecek', 'x', 'not', 'arkaSoz', 'soz', 'hukum', 'aciklama', 'dogrusu', 'kelime', 'kapakSatirlari'];
const KUTSAL_BLOK = new Set(['hadis', 'ayet', 'dua']);

/** Kısa, kararlı özet (FNV-1a): kaynak metin değişince çevirinin eskidiğini anlamak için. */
export function ozet(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i += 1) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(36);
}

/** Bir yayını çevrilebilir parçalara böler. Her parça: { id, yol, tr, tur, kutsalYakin } */
export function bolutle(yayin) {
  const out = [];
  const ekle = (id, yol, tr, tur, kutsalYakin = false) => { if (typeof tr === 'string' && tr.trim()) out.push({ id, yol, tr, tur, kutsalYakin }); };
  const alanlar = (o, onEk, tur, kutsalYakin) => ALANLAR.forEach((a) => {
    const v = o[a];
    if (Array.isArray(v)) v.forEach((s, i) => ekle(`${onEk}/${a}/${i}`, [...onEk.split('/'), a, i], s, tur, kutsalYakin));
    else ekle(`${onEk}/${a}`, [...onEk.split('/'), a], v, tur, kutsalYakin);
  });
  alanlar(yayin, 'yayin', 'yayin');
  if (yayin.acilisDuasi && yayin.acilisDuasi.not) ekle('yayin/acilisDuasi/not', ['yayin', 'acilisDuasi', 'not'], yayin.acilisDuasi.not, 'acilis');
  yayin.bolumler.forEach((b) => {
    alanlar(b, `b:${b.id}`, 'bolum');
    b.bloklar.forEach((blk, i) => {
      if (KUTSAL_BLOK.has(blk.t)) return;
      const hadisli = !!blk.k || (blk.t === 'yanlis');
      alanlar(blk, `b:${b.id}/${i}`, blk.t, hadisli);
    });
  });
  return out;
}

/** Otomatik kontroller → uyarı listesi (boşsa sorun yok). */
export function denetle(p, en) {
  const u = [];
  const tr = p.tr;
  if (!en || !en.trim()) return ['Çeviri boş'];
  if (/[çğışöüÇĞİŞÖÜ]/.test(en.replace(/\b(?:Şemse|Ümmiyye)\b/g, ''))) u.push('Türkçe harf kalmış');
  const sayi = (s) => (s.match(/\d+(?:[.,]\d+)?/g) || []).map((x) => x.replace(/[.,]/g, '')).sort().join(' ');
  if (sayi(tr) !== sayi(en)) u.push(`Sayılar tutmuyor (TR: ${sayi(tr) || '—'} · EN: ${sayi(en) || '—'})`);
  const yildiz = (s) => (s.match(/\*/g) || []).length;
  if (yildiz(tr) !== yildiz(en)) u.push('Vurgu işaretleri (*…*) eşit değil');
  const oran = en.length / Math.max(1, tr.length);
  if (tr.length > 40 && (oran < 0.55 || oran > 1.9)) u.push(`Uzunluk oranı olağandışı (${oran.toFixed(2)})`);
  // Kelime başı eşleşmesi (ör. "cömertliği" içindeki "ömer" sayılmaz); geriye bakan regex kullanılmaz (eski Safari)
  const sade = (x, yer) => ` ${x.toLocaleLowerCase(yer).replace(/[^a-zçğıöşüâîûéá0-9]+/g, ' ')}`;
  const trK = sade(tr, 'tr'); const enK = sade(en, 'en');
  SOZLUK.forEach(([t, karsilik]) => {
    // Özel adlar (büyük harfle başlayan) tam kelime, cins adlar kelime başı olarak aranır ("namazı" da "namaz" sayılır)
    const ozel = t[0] !== t[0].toLocaleLowerCase('tr');
    const aranan = ozel ? `${sade(t, 'tr').replace(/ $/, '')} ` : sade(t, 'tr').replace(/ $/, '');
    if (`${trK} `.includes(aranan) && !karsilik.some((k) => enK.includes(sade(k, 'en').replace(/ $/, '')))) u.push(`Sözlük: "${t}" → ${karsilik.join(' / ')}`);
  });
  if (p.kutsalYakin) u.push('Hadis anlatısı/alıntısı içeriyor: HadeethEnc çevirisiyle karşılaştır, hoca onayı gerekir');
  return u;
}

const YEREL = (k) => `ceviri_masasi_v1:${k}`;
/** Dosyadaki çeviriler + paneldeki yerel değişiklikler (panel için). */
export function kumeCevirileri(kumeId, { yerel = true } = {}) {
  const k = kumeBul(kumeId);
  const dosya = (k && k.veri && k.veri.segmentler) || {};
  if (!yerel) return { ...dosya };
  let y = {};
  try { y = JSON.parse(localStorage.getItem(YEREL(kumeId))) || {}; } catch { /* yok */ }
  return { ...dosya, ...y };
}
export function yerelKaydet(kumeId, id, kayit) {
  let y = {};
  try { y = JSON.parse(localStorage.getItem(YEREL(kumeId))) || {}; } catch { /* yok */ }
  y[id] = kayit;
  try { localStorage.setItem(YEREL(kumeId), JSON.stringify(y)); } catch { /* kota */ }
}
export function yerelSil(kumeId) { try { localStorage.removeItem(YEREL(kumeId)); } catch { /* yok */ } }

/** Dışa aktarılacak dosya içeriği (src/data/ceviri/en/<küme>.json). */
export function disaAktar(kumeId, segmentler) {
  return JSON.stringify({ _not: 'Çeviri Masası çıktısı (/admin/ceviri). Elle düzenleme yerine paneli kullan.', kume: kumeId, dil: 'en', guncelleme: new Date().toISOString().slice(0, 10), segmentler }, null, 1);
}

/** Bir parçanın İngilizce arayüzde gösterilebilir onaylı karşılığı (yoksa null). */
export function onayliCeviri(p, ceviriler) {
  const c = ceviriler[p.id];
  return c && c.durum === 'onayli' && c.ozet === ozet(p.tr) && c.en ? c.en : null;
}

/**
 * Yayının İngilizce hâli: onaylı parçalar yerine konur. Bir bölümde onaysız parça kalırsa bölümün içeriği
 * tek bir "Translation coming soon" notuyla değişir (onaysız metin İngilizce arayüzde asla görünmez).
 * Kutsal bloklardan âyet adresle kalır (meal dil paketinden gelir); hadis ve dua bloğu kaynak çevirisi gelene kadar
 * yalnız künyesiyle gösterilir.
 */
const onbellek = new Map();
export function cevrilmisYayin(yayin, kumeId, parcala) {
  const anahtar = `${kumeId}|${yayin.id}`;
  if (onbellek.has(anahtar)) return onbellek.get(anahtar);
  const cev = kumeCevirileri(kumeId, { yerel: false });
  const parcalar = bolutle(yayin);
  const y = JSON.parse(JSON.stringify(yayin, (k, v) => (k === '_tokens' || k === '_dizgi' ? undefined : v)));
  const koy = (yol, deger) => {
    let o; let kalan;
    if (yol[0] === 'yayin') { o = y; kalan = yol.slice(1); } else {
      o = y.bolumler.find((b) => `b:${b.id}` === yol[0]); kalan = yol.slice(1);
      if (/^\d+$/.test(String(kalan[0]))) { o = o.bloklar[Number(kalan[0])]; kalan = kalan.slice(1); }
    }
    for (let i = 0; i < kalan.length - 1; i += 1) o = o[kalan[i]];
    o[kalan[kalan.length - 1]] = deger;
  };
  const eksikBolum = new Set();
  parcalar.forEach((p) => {
    const en = onayliCeviri(p, cev);
    if (en) { try { koy(p.yol, en); } catch { eksikBolum.add(p.id.split('/')[0]); } } else if (p.id.startsWith('b:')) eksikBolum.add(p.id.split('/')[0]);
    else if (!/\/(baslik|kisaAd)$/.test(p.id)) { try { koy(p.yol, ''); } catch { /* yok */ } } // onaysız kapak/arka metni gösterilmez
  });
  y.bolumler = y.bolumler.map((b) => {
    if (eksikBolum.has(`b:${b.id}`)) {
      return { ...b, _ceviriYok: true, bloklar: [{ t: 'not', x: 'Translation coming soon. This chapter is being translated and reviewed; only approved translations are shown.' }] };
    }
    return { ...b, bloklar: b.bloklar.map((blk) => (blk.t === 'hadis' || blk.t === 'dua' ? { t: 'not', x: `Hadith ${blk.k ? `(${blk.k})` : ''}: translation from HadeethEnc coming soon.` } : blk)) };
  });
  if (parcala) y.bolumler.forEach((b) => b.bloklar.forEach((blk) => { if (blk.t === 'p') blk._tokens = parcala(blk.x); }));
  const sonuc = { yayin: y, eksikBolum: eksikBolum.size, toplamBolum: yayin.bolumler.length };
  onbellek.set(anahtar, sonuc);
  return sonuc;
}
