// İslamiApp içerik ve bağlantı denetimi (statik). Çalıştır: node scripts/denetim/statik.js
// Raporu scripts/denetim/rapor.json'a yazar. Hiçbir dosyayı değiştirmez.
const fs = require('fs');
const path = require('path');
const SRC = path.join(__dirname, '../../src');
const dosyalar = [];
(function gez(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); const s = fs.statSync(p); if (s.isDirectory()) gez(p); else if (/\.(js|jsx)$/.test(f)) dosyalar.push(p); } })(SRC);
const oku = (p) => fs.readFileSync(p, 'utf8');
const rapor = {};

// 1) Rotalar ve bağlantılar
const app = oku(path.join(SRC, 'App.js'));
const rotalar = [...app.matchAll(/path="([^"]+)"/g)].map((m) => m[1]);
const rotaRe = rotalar.map((r) => new RegExp('^' + r.replace(/:[^/]+\??/g, '[^/]+').replace(/\*/g, '.*') + '$'));
const hedefler = [];
for (const f of dosyalar) {
  const t = oku(f);
  for (const m of t.matchAll(/(?:navigate\(\s*|to=\{?\s*|yol:\s*|path:\s*|href=)['"`](\/[^'"`?#$]*)/g)) {
    hedefler.push({ hedef: m[1], dosya: path.relative(SRC, f) });
  }
}
const kirik = hedefler.filter((h) => !rotaRe.some((re) => re.test(h.hedef.replace(/\/$/, '') || '/')) && !h.hedef.startsWith('/packs') && !h.hedef.startsWith('/sesler') && !/\.(png|jpg|svg|json|mp3)$/.test(h.hedef));
rapor.rotalar = { rotaSayisi: rotalar.length, baglantiSayisi: hedefler.length, kirik };

// 2) Çeviri kapsamı
function sozluk(p) { let t = oku(p).replace(/export default \w+;?/, '').replace(/^const (\w+) =/m, 'module.exports ='); const m = { exports: {} }; new Function('module', 'exports', t)(m, m.exports); return m.exports; }
const en = sozluk(path.join(SRC, 'i18n/en.js')); const ar = sozluk(path.join(SRC, 'i18n/ar.js'));
const anahtarlar = new Map();
for (const f of dosyalar) {
  if (f.includes('/i18n/')) continue;
  const t = oku(f);
  for (const m of t.matchAll(/\btt\(\s*'((?:[^'\\]|\\.)+)'\s*\)|\btt\(\s*"((?:[^"\\]|\\.)+)"\s*\)/g)) {
    const k = (m[1] || m[2]).replace(/\\'/g, "'");
    if (!anahtarlar.has(k)) anahtarlar.set(k, path.relative(SRC, f));
  }
}
const enEksik = [...anahtarlar].filter(([k]) => !(k in en)).map(([k, f]) => ({ k, f }));
const arEksik = [...anahtarlar].filter(([k]) => !(k in ar) && !(k in en)).map(([k, f]) => ({ k, f }));
// tt() kullanılmayan, JSX içinde düz Türkçe metin (çevrilmeyecek yerler)
const duzMetin = [];
for (const f of dosyalar) {
  if (/i18n|data\//.test(f)) continue;
  const t = oku(f);
  if (!/\.jsx?$/.test(f)) continue;
  for (const m of t.matchAll(/>\s*([A-ZÇĞİÖŞÜa-zçğıöşü][^<>{}\n]*[çğıöşüÇĞİÖŞÜ][^<>{}\n]*)\s*</g)) {
    const s = m[1].trim(); if (s.length > 2) duzMetin.push({ s: s.slice(0, 80), f: path.relative(SRC, f) });
  }
}
rapor.ceviri = { ttAnahtar: anahtarlar.size, enSozluk: Object.keys(en).length, arSozluk: Object.keys(ar).length, enEksikSayi: enEksik.length, arEksikSayi: arEksik.length, enEksik, duzMetinSayi: duzMetin.length, duzMetinDosya: Object.entries(duzMetin.reduce((a, x) => { a[x.f] = (a[x.f] || 0) + 1; return a; }, {})).sort((a, b) => b[1] - a[1]) };

// 3) Kur'an referansları: sure/ayet aralığı geçerli mi
const surahSrc = oku(path.join(SRC, 'data/surahData.js'));
const ayetSay = {}; for (const m of surahSrc.matchAll(/n:\s*(\d+)[^}]*?ayahs:\s*(\d+)/g)) ayetSay[+m[1]] = +m[2];
const refHata = []; let refSayi = 0;
for (const f of dosyalar) {
  const t = oku(f);
  for (const m of t.matchAll(/\{\s*s:\s*(\d+)\s*,\s*a:\s*(\[\s*\d+\s*,\s*\d+\s*\]|\d+)/g)) {
    refSayi++;
    const s = +m[1]; const a = m[2].startsWith('[') ? JSON.parse(m[2]) : [+m[2], +m[2]];
    if (!ayetSay[s] || a[0] < 1 || a[1] > ayetSay[s] || a[0] > a[1]) refHata.push({ s, a, f: path.relative(SRC, f) });
  }
}
// elle yazılmış harekeli Arapça (Kur'an metni koda gömülmüş olabilir mi?)
const arapca = [];
for (const f of dosyalar) {
  const t = oku(f);
  for (const m of t.matchAll(/['"`]([^'"`\n]*[\u0600-\u06FF][^'"`\n]*)['"`]/g)) {
    const s = m[1]; const harf = (s.match(/[\u0621-\u064A]/g) || []).length; const hareke = (s.match(/[\u064B-\u0652\u0670\u06E1]/g) || []).length;
    if (harf > 25 && hareke > 10) arapca.push({ f: path.relative(SRC, f), bas: s.slice(0, 40) });
  }
}
rapor.kuran = { refSayi, refHata, harekeliArapcaDosya: Object.entries(arapca.reduce((a, x) => { a[x.f] = (a[x.f] || 0) + 1; return a; }, {})).sort((a, b) => b[1] - a[1]) };

// 4) Hadis kaynak denetimi
const h = JSON.parse(oku(path.join(SRC, 'data/hadiths.json')));
const liste = Array.isArray(h) ? h : (h.hadiths || Object.values(h));
const ornek = liste[0] || {};
const eksikNo = liste.filter((x) => !x.number && !x.no && !x.numara);
const eksikKaynak = liste.filter((x) => !x.source && !x.kaynak);
const dereceAlan = ['grade', 'derece', 'sihhat'].find((k) => k in ornek);
rapor.hadis = { sayi: liste.length, alanlar: Object.keys(ornek), eksikNumara: eksikNo.length, eksikKaynak: eksikKaynak.length, dereceAlani: dereceAlan || null,
  kaynakDagilimi: Object.entries(liste.reduce((a, x) => { const k = x.source || x.kaynak || '?'; a[k] = (a[k] || 0) + 1; return a; }, {})).sort((a, b) => b[1] - a[1]).slice(0, 25) };

fs.writeFileSync(path.join(__dirname, 'rapor.json'), JSON.stringify(rapor, null, 2));
console.log(JSON.stringify({
  rotalar: { ...rapor.rotalar, kirik: rapor.rotalar.kirik.length },
  ceviri: { ttAnahtar: rapor.ceviri.ttAnahtar, enEksik: rapor.ceviri.enEksikSayi, arEksik: rapor.ceviri.arEksikSayi, duzMetin: rapor.ceviri.duzMetinSayi },
  kuran: { refSayi, refHata: refHata.length, harekeliArapcaDosya: rapor.kuran.harekeliArapcaDosya.length },
  hadis: { sayi: rapor.hadis.sayi, eksikNumara: rapor.hadis.eksikNumara, eksikKaynak: rapor.hadis.eksikKaynak, derece: rapor.hadis.dereceAlani },
}, null, 1));

// Yayın kapısı: kırık iç bağlantı ya da geçersiz âyet referansı varsa durdur
if (rapor.rotalar.kirik.length || refHata.length) { console.error('STATİK DENETİM: kırık bağlantı ya da geçersiz âyet referansı var.'); process.exit(1); }
