// 🎨 SİYER RENKLERİ — tasarım dili: "derin zemin + altın + parşömen".
// Prototipteki zümrüt/altın/parşömen düzeni AKTİF TEMADAN türetilir (tema politikası):
//   · derin  → temanın koyu ana renginden üretilen gece tonu (stüdyo, dönem şeridi, hikmet kutusu). Her temada koyudur,
//              böylece altın yazı her temada okunur; ama rengi temaya göre değişir (Ravza'da çam, Huşu'da lacivert, Sevgi'de gül kurusu…).
//   · kâğıt  → okuma alanı her temada sıcak parşömendir (okunabilirlik); mürekkep ve süs rengi temadan gelir.
//   · hub    → zemin, kart ve yazılar doğrudan temanın kendi renkleridir.
import { alfa, karistir } from '../../styles/renk';

export function siyerRenk(theme) {
  const ana = theme.primaryDark || theme.primary || '#1E5A44';
  const derin = karistir(ana, '#0A0E0C', 0.55);
  const derinKoyu = karistir(derin, '#000000', 0.32);
  const derinAcik = karistir(derin, theme.gold || '#C8A55A', 0.1);
  const altinParlak = karistir(theme.goldLight || theme.gold, '#FFFFFF', 0.12);
  const k = theme.isDark;
  return {
    k,
    // hub (tema renkleri)
    zemin: theme.bg,
    kart: theme.cardBg || theme.surface,
    kart2: theme.surfaceLight || theme.surface,
    kenar: theme.cardBorder || alfa(theme.textPrimary, 0.1),
    metin: theme.textPrimary,
    ikinci: theme.textSecondary,
    soluk: theme.textMuted,
    vurgu: k ? karistir(theme.primaryLight || theme.primary, '#FFFFFF', 0.38) : (theme.primary || ana),
    altin: theme.gold,
    // açık temada altın yazı biraz koyulaşır (okunurluk)
    altinYazi: k ? theme.gold : karistir(theme.gold, '#000000', 0.32),
    // derin bölgeler (stüdyo, dönem şeridi, hikmet)
    derin,
    derinKoyu,
    derinAcik,
    derinKenar: alfa(theme.gold, 0.35),
    derinCizgi: alfa('#FFFFFF', 0.09),
    derinYazi: '#F3EEE2',
    derinSoluk: 'rgba(243,238,226,0.66)',
    derinVurgu: karistir(theme.primaryLight || theme.primary, '#FFFFFF', 0.45),
    altinParlak,
    // parşömen
    kagit: '#F5F2EB',
    kagit2: '#EAE4D7',
    kagitNuzul1: '#EFECE2',
    kagitNuzul2: '#E6E0D0',
    murekkep: karistir('#1A2420', derin, 0.25),
    murekkepSoluk: alfa(karistir('#1A2420', derin, 0.25), 0.72),
    kagitCizgi: alfa('#1A2420', 0.14),
    kagitAltin: karistir(theme.gold, '#5A4510', 0.25),
    // gölge
    hale: `0 14px 44px -14px ${alfa(theme.gold, 0.28)}`,
  };
}

/** Dönem şeridi ve kartlar için noktalı geometrik doku (CSS değişkenleri). */
export function geoDoku(r) {
  return {
    '--syr-nokta': alfa(r.altin, 0.12),
    '--syr-nokta2': alfa(r.altin, 0.05),
  };
}
