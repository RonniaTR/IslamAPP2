// frontend/src/data/kelimeMeal.js
// 🔤 KELİME KELİME AÇIKLAMALI MEAL
// İbare (kelime grubu) bazlı Türkçe karşılıklar; ezber ve anlama desteği için.
// Arapça ibareler ELLE YAZILMAZ: ayet('sure:ayet#ilk-son') Tanzil Osmanî hattından kelime aralığını verir
// (data/kuran). Türkçe karşılıklar uygulamaya özgüdür ve hoca kontrolünden geçmeden yayımlanmaz
// (docs/ICERIK_KALITE_PLANI.md). Âyetin bütün meali için meal('sure:ayet') (Rowad) kullanılır.
// Kapsam: en çok okunan kısa sureler + Âyetel Kürsî (zamanla genişletilir).
// Yapı: WORD_MEAL[sureNo][ayetNo] = [{ ar, tr, q? }]
//   ar: Arapça ibare · tr: Türkçe karşılık · q: küçük açıklama/soru notu

import { ayet } from './kuran';

export const WORD_MEAL = {
  // ─── 1 · FÂTİHA ───
  1: {
    1: [
      { ar: ayet('1:1#1-2'), tr: "Allah'ın adıyla", q: '(Kimin adıyla?)' },
      { ar: ayet('1:1#3-3'), tr: 'Rahmân olan' },
      { ar: ayet('1:1#4-4'), tr: 'Rahîm olan' },
    ],
    2: [
      { ar: ayet('1:2#1-1'), tr: 'Bütün hamdler' },
      { ar: ayet('1:2#2-2'), tr: "Allah'a mahsustur", q: '(Kime?)' },
      { ar: ayet('1:2#3-4'), tr: 'âlemlerin Rabbi olan' },
    ],
    3: [
      { ar: ayet('1:3#1-1'), tr: 'O Rahmân’dır', q: '(rahmeti her şeyi kuşatan)' },
      { ar: ayet('1:3#2-2'), tr: 'Rahîm’dir', q: '(müminlere çok merhametli)' },
    ],
    4: [
      { ar: ayet('1:4#1-1'), tr: 'sahibidir' },
      { ar: ayet('1:4#2-3'), tr: 'hesap gününün', q: '(Neyin sahibi?)' },
    ],
    5: [
      { ar: ayet('1:5#1-2'), tr: 'yalnız Sana kulluk ederiz' },
      { ar: ayet('1:5#3-4'), tr: 've yalnız Senden yardım dileriz' },
    ],
    6: [
      { ar: ayet('1:6#1-1'), tr: 'bizi ilet' },
      { ar: ayet('1:6#2-3'), tr: 'dosdoğru yola', q: '(Nereye?)' },
    ],
    7: [
      { ar: ayet('1:7#1-2'), tr: 'yoluna, o kimselerin ki' },
      { ar: ayet('1:7#3-4'), tr: 'kendilerine nimet verdin' },
      { ar: ayet('1:7#5-7'), tr: 'gazaba uğrayanların yoluna değil' },
      { ar: ayet('1:7#8-9'), tr: 've sapmışların da değil' },
    ],
  },

  // ─── 2 · BAKARA (Âyetel Kürsî) ───
  2: {
    255: [
      { ar: ayet('2:255#1-5'), tr: "Allah — O'ndan başka hiçbir ilâh yoktur" },
      { ar: ayet('2:255#6-6'), tr: 'diridir', q: '(hayatı ezelî ve ebedî)' },
      { ar: ayet('2:255#7-7'), tr: 'her şeyi ayakta tutandır' },
      { ar: ayet('2:255#8-12'), tr: "O'nu ne uyuklama tutar ne de uyku" },
      { ar: ayet('2:255#13-19'), tr: 'göklerde ve yerde ne varsa O’nundur' },
      { ar: ayet('2:255#20-26'), tr: 'izni olmadan katında kim şefaat edebilir?' },
      { ar: ayet('2:255#27-32'), tr: 'onların önlerindekini de arkalarındakini de bilir' },
      { ar: ayet('2:255#33-37'), tr: "O'nun ilminden hiçbir şeyi kavrayamazlar" },
      { ar: ayet('2:255#38-40'), tr: 'O’nun dilediği müstesna' },
      { ar: ayet('2:255#41-44'), tr: 'Kürsüsü gökleri ve yeri kuşatmıştır' },
      { ar: ayet('2:255#45-47'), tr: 'o ikisini korumak O’na ağır gelmez' },
      { ar: ayet('2:255#48-50'), tr: 'O yücedir, azamet sahibidir' },
    ],
  },

  // ─── 103 · ASR ───
  103: {
    1: [{ ar: ayet('103:1#1-1'), tr: 'Asra (zamana) yemin olsun' }],
    2: [
      { ar: ayet('103:2#1-2'), tr: 'şüphesiz insan' },
      { ar: ayet('103:2#3-4'), tr: 'kesinlikle ziyandadır', q: '(Kim?)' },
    ],
    3: [
      { ar: ayet('103:3#1-3'), tr: 'ancak iman edenler' },
      { ar: ayet('103:3#4-5'), tr: 've salih ameller işleyenler' },
      { ar: ayet('103:3#6-7'), tr: 've birbirine hakkı tavsiye edenler' },
      { ar: ayet('103:3#8-9'), tr: 've birbirine sabrı tavsiye edenler', q: '(müstesna)' },
    ],
  },

  // ─── 105 · FÎL ───
  105: {
    1: [
      { ar: ayet('105:1#1-2'), tr: 'görmedin mi?' },
      { ar: ayet('105:1#3-5'), tr: 'Rabbin nasıl yaptı' },
      { ar: ayet('105:1#6-7'), tr: 'fil sahiplerine', q: '(Kime?)' },
    ],
    2: [
      { ar: ayet('105:2#1-2'), tr: 'kılmadı mı?' },
      { ar: ayet('105:2#3-3'), tr: 'onların tuzağını' },
      { ar: ayet('105:2#4-5'), tr: 'boşa çıkmış', q: '(Ne hâlde?)' },
    ],
    3: [
      { ar: ayet('105:3#1-2'), tr: 've üzerlerine gönderdi' },
      { ar: ayet('105:3#3-4'), tr: 'sürü sürü kuşlar' },
    ],
    4: [
      { ar: ayet('105:4#1-1'), tr: 'onlara atıyorlardı' },
      { ar: ayet('105:4#2-2'), tr: 'taşlar', q: '(Ne ile?)' },
      { ar: ayet('105:4#3-4'), tr: 'pişmiş çamurdan' },
    ],
    5: [
      { ar: ayet('105:5#1-1'), tr: 'böylece onları çevirdi' },
      { ar: ayet('105:5#2-3'), tr: 'yenmiş ekin yaprağı gibi', q: '(Neye?)' },
    ],
  },

  // ─── 106 · KUREYŞ ───
  106: {
    1: [{ ar: ayet('106:1#1-2'), tr: "Kureyş'in (emniyete) alıştırılması için" }],
    2: [
      { ar: ayet('106:2#1-1'), tr: 'onların alıştırılması' },
      { ar: ayet('106:2#2-4'), tr: 'kış ve yaz yolculuğuna' },
    ],
    3: [
      { ar: ayet('106:3#1-1'), tr: 'öyleyse kulluk etsinler' },
      { ar: ayet('106:3#2-4'), tr: "bu Ev'in (Kâbe'nin) Rabbine", q: '(Kime?)' },
    ],
    4: [
      { ar: ayet('106:4#1-2'), tr: 'O ki onları doyurdu' },
      { ar: ayet('106:4#3-4'), tr: 'açlıktan' },
      { ar: ayet('106:4#5-5'), tr: 've onları güvene kavuşturdu' },
      { ar: ayet('106:4#6-7'), tr: 'korkudan' },
    ],
  },

  // ─── 107 · MÂÛN ───
  107: {
    1: [
      { ar: ayet('107:1#1-1'), tr: 'gördün mü?' },
      { ar: ayet('107:1#2-3'), tr: 'o yalanlayanı' },
      { ar: ayet('107:1#4-4'), tr: 'hesap gününü', q: '(Neyi?)' },
    ],
    2: [
      { ar: ayet('107:2#1-2'), tr: 'işte o kimse' },
      { ar: ayet('107:2#3-4'), tr: 'yetimi itip kakar' },
    ],
    3: [
      { ar: ayet('107:3#1-2'), tr: 've teşvik etmez' },
      { ar: ayet('107:3#3-5'), tr: 'yoksulu doyurmaya', q: '(Neye?)' },
    ],
    4: [{ ar: ayet('107:4#1-2'), tr: 'vay hâline o namaz kılanların' }],
    5: [
      { ar: ayet('107:5#1-2'), tr: 'ki onlar' },
      { ar: ayet('107:5#3-5'), tr: 'namazlarından gafildirler' },
    ],
    6: [{ ar: ayet('107:6#1-3'), tr: 'onlar gösteriş yaparlar' }],
    7: [{ ar: ayet('107:7#1-2'), tr: 've en küçük yardımı bile esirgerler' }],
  },

  // ─── 108 · KEVSER ───
  108: {
    1: [
      { ar: ayet('108:1#1-2'), tr: 'şüphesiz Biz sana verdik' },
      { ar: ayet('108:1#3-3'), tr: "Kevser'i", q: '(Neyi?)' },
    ],
    2: [
      { ar: ayet('108:2#1-2'), tr: 'öyleyse Rabbin için namaz kıl' },
      { ar: ayet('108:2#3-3'), tr: 've kurban kes' },
    ],
    3: [
      { ar: ayet('108:3#1-2'), tr: 'doğrusu sana kin besleyen' },
      { ar: ayet('108:3#3-4'), tr: 'asıl soyu kesik olanın ta kendisidir' },
    ],
  },

  // ─── 109 · KÂFİRÛN ───
  109: {
    1: [
      { ar: ayet('109:1#1-1'), tr: 'de ki' },
      { ar: ayet('109:1#2-3'), tr: 'ey kâfirler' },
    ],
    2: [
      { ar: ayet('109:2#1-2'), tr: 'ben ibadet etmem' },
      { ar: ayet('109:2#3-4'), tr: 'sizin taptıklarınıza', q: '(Neye?)' },
    ],
    3: [
      { ar: ayet('109:3#1-3'), tr: 'siz de ibadet ediciler değilsiniz' },
      { ar: ayet('109:3#4-5'), tr: 'benim ibadet ettiğime' },
    ],
    4: [
      { ar: ayet('109:4#1-3'), tr: 'ben de ibadet edici değilim' },
      { ar: ayet('109:4#4-5'), tr: 'sizin taptıklarınıza' },
    ],
    5: [
      { ar: ayet('109:5#1-3'), tr: 'siz de ibadet edecek değilsiniz' },
      { ar: ayet('109:5#4-5'), tr: 'benim ibadet ettiğime' },
    ],
    6: [
      { ar: ayet('109:6#1-2'), tr: 'sizin dininiz size' },
      { ar: ayet('109:6#3-4'), tr: 'benim dinim banadır' },
    ],
  },

  // ─── 110 · NASR ───
  110: {
    1: [
      { ar: ayet('110:1#1-2'), tr: 'geldiği zaman' },
      { ar: ayet('110:1#3-4'), tr: "Allah'ın yardımı" },
      { ar: ayet('110:1#5-5'), tr: 've fetih' },
    ],
    2: [
      { ar: ayet('110:2#1-2'), tr: 've insanları gördüğünde' },
      { ar: ayet('110:2#3-3'), tr: 'girerlerken' },
      { ar: ayet('110:2#4-6'), tr: "Allah'ın dinine", q: '(Nereye?)' },
      { ar: ayet('110:2#7-7'), tr: 'bölük bölük' },
    ],
    3: [
      { ar: ayet('110:3#1-3'), tr: 'Rabbini hamd ile tesbih et' },
      { ar: ayet('110:3#4-4'), tr: "ve O'ndan bağışlanma dile" },
      { ar: ayet('110:3#5-7'), tr: 'şüphesiz O, tevbeleri çok kabul edendir' },
    ],
  },

  // ─── 111 · TEBBET ───
  111: {
    1: [
      { ar: ayet('111:1#1-4'), tr: "Ebû Leheb'in iki eli kurusun" },
      { ar: ayet('111:1#5-5'), tr: 'kurudu da' },
    ],
    2: [
      { ar: ayet('111:2#1-4'), tr: 'malı ona fayda vermedi' },
      { ar: ayet('111:2#5-6'), tr: 'kazandıkları da' },
    ],
    3: [
      { ar: ayet('111:3#1-2'), tr: 'yakında bir ateşe girecek' },
      { ar: ayet('111:3#3-4'), tr: 'alev alev yanan', q: '(Nasıl bir ateş?)' },
    ],
    4: [
      { ar: ayet('111:4#1-1'), tr: 'karısı da' },
      { ar: ayet('111:4#2-3'), tr: 'odun taşıyıcısı olarak' },
    ],
    5: [
      { ar: ayet('111:5#1-2'), tr: 'boynunda' },
      { ar: ayet('111:5#3-5'), tr: 'bükülmüş liften bir ip olduğu hâlde' },
    ],
  },

  // ─── 112 · İHLÂS ───
  112: {
    1: [
      { ar: ayet('112:1#1-1'), tr: 'de ki' },
      { ar: ayet('112:1#2-3'), tr: 'O Allah' },
      { ar: ayet('112:1#4-4'), tr: 'birdir, tektir' },
    ],
    2: [
      { ar: ayet('112:2#1-2'), tr: "Allah Samed'dir", q: '(her şey O’na muhtaç, O hiçbir şeye muhtaç değil)' },
    ],
    3: [
      { ar: ayet('112:3#1-2'), tr: 'doğurmamıştır' },
      { ar: ayet('112:3#3-4'), tr: 've doğurulmamıştır' },
    ],
    4: [
      { ar: ayet('112:4#1-3'), tr: "ve O'na olmamıştır" },
      { ar: ayet('112:4#4-5'), tr: 'hiçbir denk', q: '(Kim denk olabilir? Hiç kimse)' },
    ],
  },

  // ─── 113 · FELÂK ───
  113: {
    1: [
      { ar: ayet('113:1#1-2'), tr: 'de ki: sığınırım' },
      { ar: ayet('113:1#3-4'), tr: 'sabahın Rabbine', q: '(Kime?)' },
    ],
    2: [
      { ar: ayet('113:2#1-2'), tr: 'şerrinden' },
      { ar: ayet('113:2#3-4'), tr: 'yarattığı şeylerin', q: '(Neyin şerrinden?)' },
    ],
    3: [
      { ar: ayet('113:3#1-3'), tr: 've karanlığın şerrinden' },
      { ar: ayet('113:3#4-5'), tr: 'çöktüğü zaman' },
    ],
    4: [
      { ar: ayet('113:4#1-3'), tr: 've üfleyenlerin şerrinden' },
      { ar: ayet('113:4#4-5'), tr: 'düğümlere', q: '(Nereye üfleyen?)' },
    ],
    5: [
      { ar: ayet('113:5#1-3'), tr: 've hasetçinin şerrinden' },
      { ar: ayet('113:5#4-5'), tr: 'haset ettiği zaman' },
    ],
  },

  // ─── 114 · NÂS ───
  114: {
    1: [
      { ar: ayet('114:1#1-2'), tr: 'de ki: sığınırım' },
      { ar: ayet('114:1#3-4'), tr: 'insanların Rabbine' },
    ],
    2: [{ ar: ayet('114:2#1-2'), tr: 'insanların Melik’ine (hükümdarına)' }],
    3: [{ ar: ayet('114:3#1-2'), tr: 'insanların İlâh’ına' }],
    4: [
      { ar: ayet('114:4#1-3'), tr: 'vesvesecinin şerrinden' },
      { ar: ayet('114:4#4-4'), tr: 'sinsice geri çekilen', q: '(Nasıl bir vesveseci?)' },
    ],
    5: [
      { ar: ayet('114:5#1-2'), tr: 'o ki vesvese verir' },
      { ar: ayet('114:5#3-5'), tr: 'insanların göğüslerine', q: '(Nereye?)' },
    ],
    6: [
      { ar: ayet('114:6#1-2'), tr: 'cinlerden' },
      { ar: ayet('114:6#3-3'), tr: 've insanlardan', q: '(Kimlerden olan?)' },
    ],
  },
};

// Sure için kelime meal var mı?
export const hasWordMeal = (surahNo) => !!WORD_MEAL[Number(surahNo)];
// Ayet için ibare listesi (yoksa null)
export const getWordMeal = (surahNo, verseNo) => WORD_MEAL[Number(surahNo)]?.[Number(verseNo)] || null;

export default WORD_MEAL;
