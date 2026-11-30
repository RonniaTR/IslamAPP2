#!/usr/bin/env node
// ARAYÜZ METİNLERİNİ ÇEVİRİYE BAĞLAR — JSX içinde düz yazılmış metinleri tt() / <T> ile sarar.
//
//   node scripts/i18n-bagla.js            → yalnız listeler (kuru çalışma), scripts/denetim/bagla.json yazar
//   node scripts/i18n-bagla.js --yaz      → dosyaları değiştirir
//
// Kurallar:
//  • JSX metni: bileşende tt varsa {tt("…")}; yoksa ve en yakın büyük harfli bileşenin gövdesi blok ise oraya
//    `const tt = useTx();` eklenir; o da olmazsa <T>…</T> kullanılır (hook kuralı bozulmasın diye).
//  • Nitelikler (placeholder, aria-label, title, alt, label, sub): yalnız tt erişilebilirse sarılır.
//  • Anahtar = boşlukları sadeleştirilmiş metin. Çeviriler src/i18n/en.js ve ar.js'e i18n-add.py ile girer.
//  • data/, i18n/, __tests__ ve üretilmiş dosyalara dokunulmaz; kutsal metin (Arapça) sarılmaz.
const fs = require('fs');
const path = require('path');
const parser = require('@babel/parser');
const traverse = require('@babel/traverse').default;

const SRC = path.resolve(__dirname, '..', 'src');
const YAZ = process.argv.includes('--yaz');
const NITELIK = new Set(['placeholder', 'aria-label', 'title', 'alt', 'label', 'sub']);
const ARAPCA = /[؀-ۿ]/;
const HARF = /[A-Za-zÇĞİÖŞÜçğıöşüÂÎÛâîû]{2,}/;
const ATLA = /(^|\/)(i18n|data|__tests__)\//;

const dosyalar = [];
(function gez(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) gez(p);
    else if (/\.(js|jsx)$/.test(f) && !f.endsWith('.generated.js') && !ATLA.test(path.relative(SRC, p).replace(/\\/g, '/') + '/')) dosyalar.push(p);
  }
}(SRC));

const sade = (s) => s.replace(/\s+/g, ' ').trim();
const bilesenAdi = (fp) => {
  const n = fp.node;
  if (n.id && n.id.name) return n.id.name;
  if (fp.parentPath && fp.parentPath.isVariableDeclarator() && fp.parentPath.node.id.name) return fp.parentPath.node.id.name;
  if (fp.parentPath && fp.parentPath.isExportDefaultDeclaration()) return 'Default';
  return '';
};

const rapor = [];
let toplam = 0;
for (const f of dosyalar) {
  const kod = fs.readFileSync(f, 'utf8');
  if (!/<[A-Za-z]/.test(kod)) continue;
  let ast;
  try { ast = parser.parse(kod, { sourceType: 'module', plugins: ['jsx', 'classProperties', 'optionalChaining', 'nullishCoalescingOperator', 'objectRestSpread', 'dynamicImport'] }); } catch (e) { console.warn('ayrıştırılamadı:', path.relative(SRC, f), e.message); continue; }
  const duzelt = []; // { bas, son, metin }
  const hookEkle = new Map(); // gövde başlangıcı → true
  let tKullan = false; let ttKullan = false;

  const ttErisim = (p) => {
    if (p.scope.hasBinding('tt')) return 'var';
    let fp = p.getFunctionParent();
    while (fp) {
      const ad = bilesenAdi(fp);
      if (/^[A-Z]/.test(ad) && fp.node.body && fp.node.body.type === 'BlockStatement') return fp;
      fp = fp.parentPath && fp.parentPath.getFunctionParent();
    }
    return null;
  };

  traverse(ast, {
    JSXText(p) {
      const ham = p.node.extra ? p.node.extra.raw : p.node.value;
      const s = sade(p.node.value);
      if (!s || !HARF.test(s) || ARAPCA.test(s)) return;
      const ust = p.parentPath.node.openingElement && p.parentPath.node.openingElement.name;
      const ustAd = ust && ust.name;
      if (ustAd === 'T' || ustAd === 'code' || ustAd === 'pre') return;
      const bas = ham.match(/^\s*/)[0]; const son = ham.match(/\s*$/)[0];
      const kenar = (w) => (/\n/.test(w) ? w : w); // boşluk aynen korunur
      const e = ttErisim(p);
      let ifade;
      if (e === 'var') { ifade = `{tt(${JSON.stringify(s)})}`; ttKullan = true; }
      else if (e) { hookEkle.set(e.node.body.start, true); ifade = `{tt(${JSON.stringify(s)})}`; ttKullan = true; }
      else if (ustAd === 'option' || ustAd === 'textarea') return;
      else { ifade = `<T>${s}</T>`; tKullan = true; if (/[{}<>]/.test(s)) return; }
      duzelt.push({ bas: p.node.start, son: p.node.end, metin: kenar(bas) + ifade + kenar(son) });
      rapor.push({ f: path.relative(SRC, f), s, tur: e === 'var' ? 'tt' : e ? 'tt+hook' : 'T' });
    },
    JSXAttribute(p) {
      const ad = p.node.name && p.node.name.name;
      if (!NITELIK.has(ad) || !p.node.value || p.node.value.type !== 'StringLiteral') return;
      const s = sade(p.node.value.value);
      if (!s || !HARF.test(s) || ARAPCA.test(s)) return;
      const e = ttErisim(p);
      if (!e) return;
      if (e !== 'var') hookEkle.set(e.node.body.start, true);
      ttKullan = true;
      duzelt.push({ bas: p.node.value.start, son: p.node.value.end, metin: `{tt(${JSON.stringify(s)})}` });
      rapor.push({ f: path.relative(SRC, f), s, tur: 'nitelik' });
    },
  });
  if (!duzelt.length) continue;
  toplam += duzelt.length;
  if (!YAZ) continue;

  let yeni = kod;
  const hepsi = [...duzelt, ...[...hookEkle.keys()].map((b) => ({ bas: b + 1, son: b + 1, metin: '\n  const tt = useTx();' }))];
  hepsi.sort((a, b) => b.bas - a.bas).forEach((d) => { yeni = yeni.slice(0, d.bas) + d.metin + yeni.slice(d.son); });
  // içe aktarım
  const rel = path.relative(path.dirname(f), path.join(SRC, 'i18n')).replace(/\\/g, '/');
  const yol = rel.startsWith('.') ? rel : `./${rel}`;
  const gerek = [];
  if (hookEkle.size && !/\buseTx\b/.test(kod)) gerek.push('useTx');
  if (tKullan && !/\bT\b[^\n]*from ['"][./]*i18n['"]/.test(kod)) gerek.push('T');
  if (gerek.length) {
    const re = new RegExp(`import \\{([^}]*)\\} from ['"]${yol.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}['"];`);
    const m = yeni.match(re);
    if (m) yeni = yeni.replace(m[0], `import {${m[1].replace(/\s*$/, '')}, ${gerek.join(', ')} } from '${yol}';`);
    else {
      const ilk = yeni.search(/^import /m);
      const satir = `import { ${gerek.join(', ')} } from '${yol}';\n`;
      yeni = ilk >= 0 ? yeni.slice(0, ilk) + satir + yeni.slice(ilk) : satir + yeni;
    }
  }
  fs.writeFileSync(f, yeni);
}
fs.writeFileSync(path.join(__dirname, 'denetim', 'bagla.json'), JSON.stringify(rapor, null, 1));
const anahtar = [...new Set(rapor.map((x) => x.s))];
console.log(`${YAZ ? 'Sarıldı' : 'Sarılacak'}: ${toplam} yer, ${anahtar.length} farklı metin, ${new Set(rapor.map((x) => x.f)).size} dosya`);
console.log('türler:', rapor.reduce((a, x) => { a[x.tur] = (a[x.tur] || 0) + 1; return a; }, {}));
