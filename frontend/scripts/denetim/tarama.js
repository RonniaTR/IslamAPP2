#!/usr/bin/env node
// EKRAN TARAMASI — bütün ekranları 3 dilde (tr, en, ar) ve 3 temada (açık, koyu, yumuşak) açar.
//
// Her açılışta ölçülen:
//   • sayfa hatası (yakalanmamış JS hatası)      → HATA (yayını durdurur)
//   • boş ekran (görünür metin yok)              → HATA
//   • yatay taşma (sayfa ekrandan geniş)         → uyarı
//   • İngilizce/Arapça arayüzde kalan Türkçe satır → uyarı (--sıkı ile HATA)
// Dış ağ kapalıdır (Firebase, sunucu, API'ler): ekranlar bağlantısız da çökmeden açılmalı.
//
// Kurulum (bir kez, frontend klasöründe):  npm i -D playwright && npx playwright install chromium
// Kullanım:  npm run build  →  node scripts/denetim/tarama.js [--hizli] [--sıkı] [--rota /hadith]
//   --hizli : yalnız açık temada üç dil (temalar atlanır)
//   --sıkı  : İngilizce/Arapça arayüzde Türkçe satır da hata sayılır (Aşama 3 bitince varsayılan olacak)
// Çıktı: scripts/denetim/tarama.json
const fs = require('fs');
const path = require('path');
const http = require('http');

const KOK = path.resolve(__dirname, '../..');
const BUILD = path.join(KOK, 'build');
const ARG = process.argv.slice(2);
const HIZLI = ARG.includes('--hizli');
const SIKI = ARG.includes('--sıkı') || ARG.includes('--siki');
const TEK = ARG.includes('--rota') ? ARG[ARG.indexOf('--rota') + 1] : null;
const ISCI = 4;

let chromium;
try { ({ chromium } = require('playwright')); } catch {
  console.error('playwright yok. Kur: npm i -D playwright && npx playwright install chromium');
  process.exit(2);
}
if (!fs.existsSync(path.join(BUILD, 'index.html'))) { console.error('build yok: önce npm run build'); process.exit(2); }

// ── Rotalar: App.js'ten; parametreli olanlar örnek kimliklerle ──
const ORNEK = {
  '/content/:type/:slug': [], // içerik sunucudan gelir; bağlantısız taranmaz
  '/dhikr/:id': ['/dhikr/serbest'],
  '/donus/bolum/:id': ['/donus/bolum/ilk'],
  '/donus/gun/:day': ['/donus/gun/1', '/donus/gun/21', '/donus/gun/40'],
  '/donus/perde/:day': ['/donus/perde/1', '/donus/perde/15'],
  '/donus/dinle/:day': ['/donus/dinle/1'],
  '/donus/temeller/:id': ['/donus/temeller/dua', '/donus/temeller/namaz'],
  '/hazine/:section': ['/hazine/dualar', '/hazine/tesbihat', '/hazine/tarih', '/hazine/esma'],
  '/kids/story/:id': ['/kids/story/nuh'],
  '/kids/surah/:id': ['/kids/surah/1'],
  '/knowledge/:cardId': [],
  '/mushaf/:page': ['/mushaf/1'],
  '/oda/:id': [],
  '/quran/:surahNumber': ['/quran/1'],
  '/siyer/:pid/:sid': ['/siyer/p1/fil'],
  '/siyer/sesli/:bid': ['/siyer/sesli/p1-b1', '/siyer/sesli/p1-b3'],
  '/yol/gun/:day': ['/yol/gun/1'],
};
const app = fs.readFileSync(path.join(KOK, 'src', 'App.js'), 'utf8');
const ham = [...new Set([...app.matchAll(/path="([^"]+)"/g)].map((m) => m[1]))].filter((r) => !r.includes('*'));
const rotalar = TEK ? [TEK] : ham.flatMap((r) => (r.includes(':') ? (ORNEK[r] || (console.warn(`örneği yok: ${r}`), [])) : [r])).sort();

const DILLER = ['tr', 'en', 'ar'];
const TEMALAR = HIZLI ? ['light'] : ['light', 'dark', 'yumusak'];
const TR_HARF = /[çğışöüÇĞİŞÖÜ]/;
const DIS_AG = ['onrender.com', 'aladhan', 'googleapis.com', 'firestore', 'identitytoolkit', 'securetoken', 'quranenc', 'alquran', 'islamic.network', 'mp3quran', 'youtube', 'hadeethenc', 'gstatic'];

// ── Basit SPA sunucusu (build klasörü) ──
const TUR = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg' };
const sunucu = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  let p = path.join(BUILD, u);
  if (!p.startsWith(BUILD) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) p = path.join(BUILD, 'index.html');
  res.writeHead(200, { 'Content-Type': TUR[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});

const BASLANGIC = (dil, tema) => `
  localStorage.setItem('app_lang', '${dil}');
  localStorage.setItem('app_theme', '${tema}');
  localStorage.setItem('islamapp_guest', JSON.stringify({ id: 'anonymous', name: 'Deneme', isGuest: true, xp: 0, level: 1 }));
  localStorage.setItem('nur_onboarding_done', 'true');
  localStorage.setItem('nur_app_mode', 'adult');
  localStorage.setItem('nur_kapi_acildi', new Date().toISOString());
  localStorage.setItem('acilis_son_gun', new Date().toISOString().slice(0, 10));
  localStorage.setItem('bildirim_tercih_v1', JSON.stringify({ izin: 'reddedildi' }));
  localStorage.setItem('erisim_gorulen', '99999');
  localStorage.setItem('nur_profile', JSON.stringify({ answers: {}, mode: 'donus', startedAt: '2026-01-01' }));
  localStorage.setItem('donus_state', JSON.stringify({ startedAt: '2026-01-01', lastSeen: new Date().toISOString().slice(0, 10), mercy: 3 }));
  sessionStorage.setItem('donus_gate_seen', '1');
  sessionStorage.setItem('gun_karti_gosterildi', '1');
`;

async function tara(tarayici, port, dil, tema, liste, sonuc) {
  const ctx = await tarayici.newContext({ viewport: { width: 390, height: 844 }, locale: dil });
  await ctx.route('**/*', (r) => (DIS_AG.some((h) => r.request().url().includes(h)) ? r.abort() : r.continue()));
  await ctx.addInitScript(BASLANGIC(dil, tema));
  const pg = await ctx.newPage();
  let hatalar = [];
  pg.on('pageerror', (e) => hatalar.push(String(e.message || e).slice(0, 200)));
  for (const r of liste) {
    hatalar = [];
    let olcum = { metin: '', tasma: 0 };
    try {
      await pg.goto(`http://localhost:${port}${r}`, { waitUntil: 'domcontentloaded', timeout: 20000 });
      const olc = () => pg.evaluate(() => ({
        metin: (document.querySelector('main') || document.body).innerText || '',
        tasma: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
      }));
      await pg.waitForTimeout(1200);
      olcum = await olc();
      // Ağır, tembel yüklenen ekranlar (ör. Çeviri Masası) geç açılabilir: boş görünürse 4 sn'ye kadar bekleyip yeniden ölç.
      for (let i = 0; i < 4 && olcum.metin.split('\n').filter((s) => s.trim()).length < 2; i++) {
        await pg.waitForTimeout(1000);
        olcum = await olc();
      }
    } catch (e) { hatalar.push(`yüklenmedi: ${String(e.message).slice(0, 120)}`); }
    const satirlar = olcum.metin.split('\n').map((s) => s.trim()).filter(Boolean);
    const k = { rota: r, dil, tema, hata: [...hatalar], bos: satirlar.length < 2, tasma: olcum.tasma > 2 ? olcum.tasma : 0 };
    if (dil !== 'tr' && !/^\/(admin|seed)/.test(r)) { /* yönetici ekranları Türkçedir */ const tr = satirlar.filter((s) => TR_HARF.test(s)); k.turkce = tr.length; k.ornek = tr.slice(0, 3); if (process.env.TARAMA_TUM) k.tum = tr; }
    sonuc.push(k);
  }
  await ctx.close();
}

(async () => {
  await new Promise((ok) => sunucu.listen(0, ok));
  const port = sunucu.address().port;
  const tarayici = await chromium.launch();
  const isler = [];
  for (const dil of DILLER) for (const tema of TEMALAR) isler.push([dil, tema]);
  const sonuc = [];
  const bas = Date.now();
  // İşler ISCI kadar paralel yürür
  let i = 0;
  await Promise.all(Array.from({ length: ISCI }, async () => {
    while (i < isler.length) { const [dil, tema] = isler[i]; i += 1; await tara(tarayici, port, dil, tema, rotalar, sonuc); process.stdout.write(`  ${dil}/${tema} tamam\n`); }
  }));
  await tarayici.close(); sunucu.close();

  const hata = sonuc.filter((x) => x.hata.length || x.bos);
  const tasma = sonuc.filter((x) => x.tasma);
  const turkce = sonuc.filter((x) => x.turkce);
  const toplamTr = (d) => sonuc.filter((x) => x.dil === d && x.tema === 'light').reduce((t, x) => t + (x.turkce || 0), 0);
  fs.writeFileSync(path.join(__dirname, 'tarama.json'), JSON.stringify({ tarih: new Date().toISOString(), rotaSayisi: rotalar.length, acilis: sonuc.length, hata, tasma, turkce: turkce.filter((x) => x.tema === 'light').sort((a, b) => b.turkce - a.turkce) }, null, 1));

  console.log(`\n${rotalar.length} rota × ${DILLER.length} dil × ${TEMALAR.length} tema = ${sonuc.length} açılış (${Math.round((Date.now() - bas) / 1000)} sn)`);
  console.log(`Hata ya da boş ekran: ${hata.length}`);
  hata.slice(0, 40).forEach((x) => console.log(`  ✗ ${x.rota} [${x.dil}/${x.tema}] ${x.bos ? 'BOŞ EKRAN ' : ''}${x.hata[0] || ''}`));
  console.log(`Yatay taşma: ${tasma.length}${tasma.length ? ' — ' + [...new Set(tasma.map((x) => `${x.rota} (${x.tasma}px)`))].slice(0, 12).join(', ') : ''}`);
  console.log(`Türkçe kalan satır — en: ${toplamTr('en')}, ar: ${toplamTr('ar')}`);
  turkce.filter((x) => x.dil === 'en' && x.tema === 'light').sort((a, b) => b.turkce - a.turkce).slice(0, 10).forEach((x) => console.log(`  · ${x.rota}: ${x.turkce}  ör. "${(x.ornek[0] || '').slice(0, 60)}"`));
  if (hata.length || (SIKI && turkce.length)) process.exit(1);
  console.log('Ekran taraması: geçti.');
})().catch((e) => { console.error(e); process.exit(1); });
