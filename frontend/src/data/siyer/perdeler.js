// 🌙 SİYER-İ NEBÎ — PERDE & SAHNE VERİ MODELİ
//
// Yapı: 6 PERDE (dönem) → her perdede SAHNELER. İki sahne türü vardır:
//   · 'tam'  → atmosfer anlatımı (p1) · sahneyle ilişkili ayet · nüzul bağlamı · devamı (p2) · Kalbe Düşen Hikmet · kaynak
//   · 'kisa' → yalnız kısa anlatım (mevcut siyerData konuları; ileride 'tam'a çevrilecek)
//
// AYET KURALI (Kurul ilkesi): Burada Arapça ayet metni ve meal YAZILMAZ. Yalnız referans durur (sure, ayet aralığı);
// Arapça metin Mushaf'la aynı kaynaktan (Tanzil / alquran.cloud), meal Rowad'dan (QuranEnc) değiştirilmeden gelir.
//
// AYET–OLAY İLİŞKİSİ (tarih doğruluğu): "O An İnen Vahiy" etiketi yalnız ayet gerçekten o anda indiyse kullanılır.
//   iliski: 'nazil'  → olay anında indi            (ör. Hira'da Alak 1-5)
//           'anlatir'→ olayı anlatır, sonra indi    (ör. Sevr'i anlatan Tevbe 40 → H. 9'da indi)
//           'isik'   → sahneye ışık tutar, başka zamanda indi (ör. Enbiyâ 107)
//   nuzul: ayetin ne zaman indiğini söyleyen kısa not (ekranda görünür).
//
// SES: ses: { url, sure } verilirse o kayıt çalar (anlatıcı: ANLATICI). Yoksa cihazın Türkçe sesiyle okunur.
//   Kayıt adı önerisi: public/sesler/siyer/<perdeId>-<sahneId>.mp3 (ya da Firebase Storage adresi).
//
// DOĞRULAMA: dogrulama: 'bekliyor' olan metinler yayından önce bir hocaya okutulmalıdır (rivayet sıhhati, tarih, kaynak sayfası).
// Telif: anlatımlar uygulamaya özgüdür; kısa sahneler data/siyerData.js'ten gelir (oradaki telif notu geçerli).

import { SIYER_UNITS } from '../siyerData';

export const ANLATICI = 'Samet';

const konu = (birim, i) => {
  const u = SIYER_UNITS.find((x) => x.id === birim);
  return u ? u.topics[i] : null;
};

/** Mevcut siyerData konusundan kısa sahne üretir. */
function kisa(id, birim, i, ek = {}) {
  const k = konu(birim, i);
  if (!k) return null;
  return {
    id,
    tur: 'kisa',
    baslik: k.title.replace(/^[a-zçğıöşü]\)\s*/i, ''),
    p1: k.content,
    kaynak: 'Uygulamaya özgü özet anlatım (konu sırası: O. Keskioğlu, Siyer-i Nebî)',
    dogrulama: 'bekliyor',
    ...ek,
  };
}

export const PERDELER = [
  {
    id: 'p1',
    no: 'PERDE I',
    amblem: 'kabe',
    baslik: 'Karanlıktan Nura Doğuş',
    altBaslik: 'Cahiliye Çağı ve Fil Vakası',
    donem: 'Miladi 570 – 610',
    iklim: 'Bekleyiş ve Fıtrat Arayışı',
    ruh: 'Yeryüzünde merhametin unutulduğu, kabile gururunun vicdanları susturduğu bir çağda; Kâbe’yi korumaya gelen ilâhî kudret ve insanlığın beklediği Kutlu Doğum.',
    sartlar: ['Kabile Taassubu & Putperestlik', 'Haniflerin Sessiz Bekleyişi', 'Fil Vakası & Kutlu Doğum'],
    testler: ['mekke-oncesi', 'cocukluk-genclik'],
    sahneler: [
      kisa('araplar', 'mekke-oncesi', 0, { etiket: 'Çağın Hâli', tarih: 'VI. yüzyıl', yer: 'Arabistan Yarımadası' }),
      kisa('kabe', 'mekke-oncesi', 1, { etiket: 'Kutsal Şehir', tarih: 'Hz. İbrahim’den beri', yer: 'Mekke' }),
      kisa('vazifeler', 'mekke-oncesi', 2, { etiket: 'Kâbe’nin Hizmeti', tarih: 'Cahiliye dönemi', yer: 'Mekke · Kâbe' }),
      kisa('zemzem', 'mekke-oncesi', 3, { etiket: 'Kaybolan Kuyu', tarih: 'Abdülmuttalib dönemi', yer: 'Mekke · Zemzem' }),
      {
        id: 'fil',
        tur: 'tam',
        etiket: 'Mucizevi Koruma',
        baslik: 'Kâbe’nin Sahibi Var: Ebrehe’nin Ordusu ve Fil Vakası',
        tarih: 'Miladi 571',
        yer: 'Mekke · Muhassir Vadisi',
        iklim: ['Kuşatma Altında Mekke', 'Tevekkül Zirvesi', 'İlâhî Müdahale'],
        p1: 'Yemen valisi Ebrehe, San’a’da inşa ettirdiği görkemli tapınağa ilgi çekmek için Kâbe’yi yıkmaya ant içmişti. Önünde Mahmud adlı dev cüsseli bir fil olduğu hâlde Mekke kapılarına dayandı. Kureyş’in ileri gelenlerinden Abdülmuttalib, ordugâha gidip el konulan iki yüz devesini istediğinde Ebrehe şaşkınlıkla “Ben Kâbe’yi yıkmaya geldim, sen develerinin derdindesin” dedi. Abdülmuttalib tarihe geçen o vakur cevabı verdi: “Ben develerin sahibiyim; Kâbe’nin ise onu koruyacak bir Rabbi vardır.”',
        ayet: { s: 105, a: [1, 5], iliski: 'anlatir', nuzul: 'Mekke döneminde, peygamberlikten sonra indi; Kureyş’in kendi gözüyle gördüğü bu olayı onlara hatırlatır.' },
        baglam: 'Sure, Kâbe’yi koruyan Rabbin, elçisini de koruyacağını Kureyş’e hatırlatır. Olayı yaşayanların çoğu ayet indiğinde hayattaydı.',
        p2: 'Sabah olup ordu Kâbe’ye yöneldiğinde kılavuz fil Mahmud yere çöktü ve bir adım bile atmadı. Tam o sırada deniz tarafından gökyüzünü kaplayan Ebâbil kuşları belirdi. Gagalarında ve pençelerinde taşıdıkları pişmiş çamurdan taşları ordunun üzerine bıraktılar. Yenilmez sanılan ordu, bir anda yenik düşmüş ekin yapraklarına döndü. Bu hadise, kısa süre sonra dünyaya teşrif edecek Son Peygamber’in (s.a.v.) gelişini müjdeleyen ilâhî bir işaretti.',
        hikmet: 'Sebeplerin tükendiği ve beşerî güçlerin yetmediği yerde, Beytullah’ın Rabbi olan Allah’ın yardımı mutlaka yetişir.',
        kaynak: 'İbn Hişâm, es-Sîre, I/43-56 • TDV İslâm Ansiklopedisi, “Fil Vak‘ası”',
        dogrulama: 'bekliyor',
      },
      kisa('dogum', 'cocukluk-genclik', 0, { etiket: 'Kutlu Doğum', tarih: 'Miladi 571 · Rebîülevvel', yer: 'Mekke' }),
      kisa('halime', 'cocukluk-genclik', 1, { etiket: 'Çölde Çocukluk', tarih: 'Miladi 571 – 577', yer: 'Benî Sa‘d yurdu · Ebvâ' }),
      kisa('ebutalib', 'cocukluk-genclik', 2, { etiket: 'Himaye ve Yolculuk', tarih: 'Miladi 579 – 583', yer: 'Mekke · Busrâ' }),
      {
        id: 'hilf',
        tur: 'tam',
        etiket: 'Vicdanların İttifakı',
        baslik: 'Cahiliye Karanlığında Erdemliler Yemini: Hilfü’l-Fudûl',
        tarih: 'Miladi 590 civarı · Gençlik yılları',
        yer: 'Mekke · Abdullah b. Cüd‘ân’ın evi',
        iklim: ['Adalet Arayışı', 'El-Emîn Sıfatı', 'Mazlumun Yanında'],
        p1: 'Mekke’de güçlünün zayıfı ezdiği, dışarıdan gelen tüccarların mallarına el konulduğu bir dönemde Yemenli bir tüccar Ebû Kubeys tepesine çıkıp feryat etti. Bu haksızlığa dayanamayan Mekke’nin vicdan sahibi insanları bir araya geldi ve “Mekke’de yerli ya da yabancı kim zulme uğrarsa, hakkı alınıncaya kadar onun yanında tek vücut olacağız” diye yemin ettiler.',
        ayet: { s: 21, a: [107, 107], iliski: 'isik', nuzul: 'Mekke döneminde, bu olaydan yıllar sonra indi.' },
        baglam: 'Risalet görevi verilmeden yıllar önce bile Efendimiz’in (s.a.v.) fıtratı adalet ve merhamet üzerine yoğrulmuştu; âlemlere rahmet oluşunun ilk izleri bu yeminde görülür.',
        p2: 'Henüz yirmi yaşlarında bu meclise katılan Hz. Muhammed (s.a.v.), peygamberlik yıllarında o günü anarak şöyle buyurmuştur: “Abdullah b. Cüd‘ân’ın evinde öyle bir antlaşmaya şahit oldum ki onu kızıl develere bile değişmem; bugün İslâm döneminde de böyle bir yemine çağrılsam hemen icabet ederim.”',
        hikmet: 'İman, yalnız ibadet anında değil; haksızlığın karşısında mazlumun elinden tuttuğumuz her an hayat bulur.',
        kaynak: 'İbn Hişâm, es-Sîre, I/133-135 • İbn Sa‘d, et-Tabakât, I/128-129',
        dogrulama: 'bekliyor',
      },
      kisa('hatice', 'cocukluk-genclik', 3, { etiket: 'Muhammedü’l-Emîn', tarih: 'Miladi 595', yer: 'Mekke' }),
      kisa('hakem', 'cocukluk-genclik', 4, { etiket: 'Hacerü’l-Esved', tarih: 'Miladi 605', yer: 'Mekke · Kâbe' }),
    ],
  },
  {
    id: 'p2',
    no: 'PERDE II',
    amblem: 'dag',
    baslik: 'Hira’da Gelen İlk Ses',
    altBaslik: 'Nübüvvet ve Gizli Davet',
    donem: 'Miladi 610 – 613',
    iklim: 'Tefekkür, Vahiy ve İlk Sadakat',
    ruh: 'Nur Dağı’nın zirvesinde sessizliği yaran “Oku!” emriyle başlayan ilâhî sorumluluk ve Hz. Hatice’nin sarsılmaz desteğiyle filizlenen ilk iman halkası.',
    sartlar: ['Hira’da Uzlet ve Tefekkür', 'İlk Vahyin Ağır Sorumluluğu', 'Gizli Davet ve İlk Müslümanlar'],
    testler: ['vahiy-mekke'],
    sahneler: [
      {
        id: 'hira',
        tur: 'tam',
        etiket: 'Göklerin Kapısı Açılıyor',
        baslik: 'Nur Dağı’nda İlk Vahiy: “Yaratan Rabbinin Adıyla Oku!”',
        tarih: 'Miladi 610 · Ramazan',
        yer: 'Nur Dağı · Hira Mağarası',
        iklim: ['Kadir Gecesi Sükûneti', 'Cebrâil’in Gelişi', 'İlimle Başlayan Medeniyet'],
        p1: 'Kırk yaşına yaklaştığında gönlüne yalnızlık sevdirilen Hz. Muhammed (s.a.v.), Ramazan gecelerinde Nur Dağı’ndaki Hira Mağarası’na çekilip tefekkür ediyordu. Bir gece vahiy meleği Cebrâil (a.s.) geldi ve “Oku!” dedi. Efendimiz (s.a.v.) “Ben okuma bilmem” dedikçe melek onu kucaklayıp sıktı ve üçüncü seferde insanlık tarihini değiştiren ayetleri okudu.',
        ayet: { s: 96, a: [1, 5], iliski: 'nazil', nuzul: 'Kur’ân’ın ilk inen ayetleri: o gece, Hira’da.' },
        baglam: 'Vahiy, “Oku!” emriyle ve Rabbin adıyla başladı. İlim, kalem ve tefekkür, yeni çağın ilk kelimeleri oldu.',
        p2: 'Yüreği titreyerek evine dönen Efendimiz (s.a.v.) “Beni örtün, beni örtün!” buyurdu. Hz. Hatice validemiz onu şefkatle sarıp tarihe geçen o iman dolu teselliyi verdi: “Hayır, asla! Allah seni hiçbir zaman utandırmaz. Çünkü sen akrabayı gözetirsin, düşküne kol kanat gerersin, yoksulu kazandırırsın, misafiri ağırlarsın, hak yolunda başa gelen sıkıntılarda insanlara yardım edersin.”',
        hikmet: 'İslâm medeniyeti bir kılıçla değil; Yaratan’ın adıyla başlayan “Oku!” emriyle ve hikmetle doğmuştur.',
        kaynak: 'Sahîh-i Buhârî, Bed’ü’l-vahy, 3',
        dogrulama: 'bekliyor',
      },
      kisa('ilkler', 'vahiy-mekke', 1, { etiket: 'İlk İman Halkası', tarih: 'Miladi 610 – 613', yer: 'Mekke · Dârü’l-Erkam' }),
    ],
  },
  {
    id: 'p3',
    no: 'PERDE III',
    amblem: 'hilal',
    baslik: 'Sabır ve Boykot Yılları',
    altBaslik: 'Dârü’l-Erkam’dan Hüzün Yılı’na',
    donem: 'Miladi 613 – 621',
    iklim: 'Kuşatma, Sadakat ve Mi‘rac Tesellisi',
    ruh: 'Açık davetle birlikte başlayan ağır işkenceler, üç yıl süren boykot, Hz. Hatice ve Ebû Tâlib’in vefatıyla gelen Hüzün Yılı ve semalara yükselen Mi‘rac.',
    sartlar: ['Şi‘b-i Ebî Tâlib Boykotu', 'Tâif Yolculuğu ve Duası', 'İsrâ ve Mi‘rac'],
    testler: ['vahiy-mekke'],
    sahneler: [
      kisa('acik-davet', 'vahiy-mekke', 2, { etiket: 'Safâ’dan Çağrı', tarih: 'Miladi 613', yer: 'Mekke · Safâ tepesi' }),
      kisa('habesistan', 'vahiy-mekke', 3, { etiket: 'Necâşî’nin Ülkesi', tarih: 'Miladi 615 – 619', yer: 'Habeşistan · Mekke' }),
      {
        id: 'taif',
        tur: 'tam',
        etiket: 'Sıkıntıdan Sonra Ferahlık',
        baslik: 'Boykot, Tâif ve Ardından Gelen İlâhî Teselli',
        tarih: 'Nübüvvetin 10. yılı (Miladi 619 – 620)',
        yer: 'Mekke · Tâif yolu',
        iklim: ['Hüzün Yılı (Âmü’l-Hüzn)', 'Sabır İmtihanı', 'İlâhî İnşirah'],
        p1: 'Üç yıl süren boykottan yeni çıkılmışken Efendimiz (s.a.v.), en büyük destekçisi Hz. Hatice’yi ve hamisi amcası Ebû Tâlib’i peş peşe kaybetti. Yeni bir kapı umuduyla gittiği Tâif’te ise taşlanarak ayakları kanlar içinde bırakıldı. Bir bağın duvarı dibine sığınıp ellerini açtı: “Rabbim, bana öfkeli değilsen hiçbir şeye aldırmam.”',
        ayet: { s: 94, a: [1, 8], iliski: 'isik', nuzul: 'Mekke’nin ilk yıllarında inmişti; bu sahnede o vaadin yaşanışını görürüz.' },
        baglam: 'İnşirâh, Mekke’nin ilk yıllarında Efendimiz’in gönlünü ferahlatmak için inmişti. “Her zorlukla beraber bir kolaylık” vaadi, Hüzün Yılı’nın ardından İsrâ ve Mi‘rac ile tecelli etti.',
        p2: 'Bu büyük sabrın ardından Allah, sevgili elçisini İsrâ ve Mi‘rac gecesiyle onurlandırdı. Yeryüzünde kapılar kapandığında göklerin kapıları Resûlullah’a (s.a.v.) açıldı ve ümmete göz aydınlığı olarak beş vakit namaz hediye edildi.',
        hikmet: 'Daraldığın her an bil ki; zorluk tekildir, ama Allah’ın vaadi olan kolaylık çift gelir.',
        kaynak: 'İbn Hişâm, es-Sîre, II/60-64',
        dogrulama: 'bekliyor',
      },
    ],
  },
  {
    id: 'p4',
    no: 'PERDE IV',
    amblem: 'yol',
    baslik: 'Yesrib’den Medine’ye',
    altBaslik: 'Hicret ve Kardeşlik Ahdi',
    donem: 'Miladi 622 · H. 1',
    iklim: 'Tevekkül, Dostluk ve Yeni Yurt',
    ruh: 'Suikast gecesinde yatağını emanet edip Sevr Mağarası’na sığınan iki sadık dost; “Allah bizimledir” sırrıyla aydınlanan hicret yolu ve Ensar–Muhacir kardeşliği.',
    sartlar: ['Sevr Mağarası Kuşatması', 'Mescid-i Nebevî’nin İnşası', 'Ensar ve Muhacir Kardeşliği'],
    testler: ['hicret-medine'],
    sahneler: [
      kisa('akabe', 'hicret-medine', 0, { etiket: 'Akabe’deki Söz', tarih: 'Miladi 621 – 622', yer: 'Mina · Akabe' }),
      {
        id: 'sevr',
        tur: 'tam',
        etiket: 'Mağaradaki Sır',
        baslik: 'Sevr Mağarası: “Üzülme, Allah Bizimledir!”',
        tarih: 'Hicri 1 · Safer',
        yer: 'Sevr Dağı · Mekke',
        iklim: ['Ölüm Kuşatması', 'Sadâkat Zirvesi', 'Sekînet İnmesi'],
        p1: 'Müşriklerin her kabileden seçtiği suikastçılar evi sarmışken Efendimiz (s.a.v.), emanetleri sahiplerine teslim etmesi için Hz. Ali’yi yatağında bıraktı ve sadık dostu Hz. Ebû Bekir ile Sevr Mağarası’na yöneldi. İz sürücüler mağaranın ağzına kadar gelmiş, ayak sesleri içeriden duyulur olmuştu. Hz. Ebû Bekir yalnız Resûlullah’a bir zarar gelmesi endişesiyle fısıldadı: “Ey Allah’ın Resûlü, biri ayaklarının altına baksa bizi görür!”',
        ayet: { s: 9, a: [40, 40], iliski: 'anlatir', nuzul: 'Hicretin 9. yılında, Tebük Seferi’ne çağrı sırasında indi; Sevr’deki o anı anlatır.' },
        baglam: 'Hz. Ebû Bekir’in “arkadaşı” sıfatıyla Kur’ân’da anıldığı ve ilâhî yardımın görünmez ordularla geldiğini bildiren ayettir.',
        p2: 'Efendimiz (s.a.v.) sarsılmaz bir imanla şöyle buyurdu: “Üçüncüsü Allah olan iki kişi hakkında ne düşünürsün ey Ebû Bekir?” Rivayete göre mağaranın ağzına ağ ören bir örümcek ve yuva yapan bir güvercin, iz sürenleri geri çevirdi. Üç gün sonra başlayan yolculuk, Yesrib’i nurlu Medine’ye dönüştürdü.',
        hikmet: 'Gerçek dostluk zor zamanda omuz omuza durmak; gerçek tevekkül ise kuşatılmışken bile “Allah bizimledir” diyebilmektir.',
        kaynak: 'Sahîh-i Buhârî, Fezâilü ashâbi’n-Nebî, 2 • İbn Hişâm, es-Sîre, II/130',
        dogrulama: 'bekliyor',
      },
      kisa('mescid', 'hicret-medine', 1, { etiket: 'Yeni Yurt', tarih: 'Hicri 1', yer: 'Kubâ · Medine' }),
    ],
  },
  {
    id: 'p5',
    no: 'PERDE V',
    amblem: 'sancak',
    baslik: 'Hak ile Bâtılın İmtihanı',
    altBaslik: 'Bedir’den Hudeybiye’ye',
    donem: 'Hicri 2 – 6',
    iklim: 'Dua, İtaat ve Stratejik Sabır',
    ruh: '313 kişilik bir avuç müminin duasıyla kazanılan Bedir zaferi, Uhud’da itaatin bedeli, Hendek’te sabır ve Hudeybiye’de “apaçık fetih” müjdesi.',
    sartlar: ['Bedir’de Gelen Yardım', 'Uhud ve Hendek İmtihanları', 'Hudeybiye Antlaşması'],
    testler: ['hicret-medine'],
    sahneler: [
      {
        id: 'bedir',
        tur: 'tam',
        etiket: 'Furkan Günü',
        baslik: 'Bedir Gecesi: Arşı Titreten Dua ve Yardım Melekleri',
        tarih: 'Hicri 2 · 17 Ramazan (Miladi 624)',
        yer: 'Bedir kuyuları',
        iklim: ['313 Sahabe', 'Gece Boyu Yakarış', 'Furkan Günü'],
        p1: 'Kendilerinden üç kat kalabalık ve tam teçhizatlı Kureyş ordusunun karşısında duran sahabe uykuya dalmışken Resûlullah (s.a.v.) ellerini semaya açıp yakardı: “Allah’ım! Bana vaat ettiğini yerine getir. Eğer şu bir avuç Müslüman topluluğu helâk olursa yeryüzünde sana ibadet edilmez.” Öyle içten dua ediyordu ki omuzlarındaki ridâsı yere düştü.',
        ayet: { s: 8, a: [9, 9], iliski: 'anlatir', nuzul: 'Bedir’den sonra indi; o gecenin yakarışını ve gelen yardımı anlatır.' },
        baglam: 'Bedir gecesi Resûlullah’ın (s.a.v.) yakarışına ilâhî icabeti ve müminlerin kalbine verilen güveni anlatan Enfâl ayetlerindendir.',
        p2: 'Gece yağan yağmur müminlerin bastığı kumu sertleştirdi ve kalplerine huzur verdi. Ertesi gün kazanılan zafer, hakkın bâtıldan kesin olarak ayrıldığı “Furkan Günü” olarak tarihe geçti.',
        hikmet: 'Zafer sayıların ve silahların çokluğunda değil; samimi duada, sadakatte ve Allah’ın yardımına layık olmaktadır.',
        kaynak: 'Sahîh-i Müslim, Cihâd ve’s-siyer, 58',
        dogrulama: 'bekliyor',
      },
      kisa('uhud-hendek', 'hicret-medine', 2, { etiket: 'İmtihan Yılları', tarih: 'Hicri 2 – 5', yer: 'Bedir · Uhud · Medine' }),
      kisa('hudeybiye', 'hicret-medine', 3, { etiket: 'Apaçık Fetih', tarih: 'Hicri 6 – 8', yer: 'Hudeybiye · Mekke' }),
    ],
  },
  {
    id: 'p6',
    no: 'PERDE VI',
    amblem: 'minare',
    baslik: 'Gönüllerin Fethi ve Veda',
    altBaslik: 'Mekke’nin Fethi ve Evrensel Çağrı',
    donem: 'Hicri 8 – 11',
    iklim: 'Tevazu, Genel Af ve Emanetin Teslimi',
    ruh: 'Kan dökülmeden fethedilen Mekke’de ilan edilen eşsiz af, Kâbe’nin putlardan arınması ve Veda Hutbesi ile insanlığa bırakılan ebedî emanetler.',
    sartlar: ['Mekke’de Genel Af', 'Veda Haccı ve Hutbesi', 'Refîk-i A‘lâ’ya Yükseliş'],
    testler: ['hicret-medine'],
    sahneler: [
      {
        id: 'fetih',
        tur: 'tam',
        etiket: 'Tevazuyla Gelen Zafer',
        baslik: 'Mekke’nin Fethi: “Bugün Size Kınama Yoktur!”',
        tarih: 'Hicri 8 · 20 Ramazan (Miladi 630)',
        yer: 'Mekke-i Mükerreme · Kâbe',
        iklim: ['On Bin Sahabe', 'Tevazu ve Şükür', 'Büyük Genel Af'],
        p1: 'Sekiz yıl önce hicrete zorlandığı memleketine on bin sahabesiyle giren Hz. Peygamber (s.a.v.), muzaffer bir komutanın kibriyle değil; devesinin üzerinde başı neredeyse eğere değecek kadar derin bir tevazu ve şükürle şehre girdi. Kâbe’nin avlusunda korkuyla bekleyen eski düşmanlarına dönüp “Bugün size kınama yoktur; gidin, hepiniz serbestsiniz!” diyerek tarihin en büyük affını ilan etti.',
        ayet: { s: 110, a: [1, 3], iliski: 'isik', nuzul: 'Yaygın rivayete göre Veda Haccı’nda (H. 10) indi; fethin ve insanların bölük bölük gelişinin anlamını öğretir.' },
        baglam: 'Zafer anında bile kulluğu, hamdi ve istiğfarı öğreten suredir; Efendimiz’in (s.a.v.) vazifesinin tamamlanmaya yaklaştığına da işaret ettiği nakledilir.',
        p2: 'Kâbe’deki üç yüz altmış put tek tek devrilirken Efendimiz (s.a.v.) “Hak geldi, bâtıl yok oldu” (İsrâ, 81) ayetini okuyordu. Ardından Bilâl-i Habeşî (r.a.) Kâbe’nin damına çıkarak tevhidin ezanını Mekke semalarına yükseltti.',
        hikmet: 'Güç eline geçtiğinde intikam almak yerine affedebilmek, peygamber ahlakının en yüce zirvesidir.',
        kaynak: 'Sahîh-i Buhârî, Meğâzî, 48 • İbn Hişâm, es-Sîre, II/411-412 • TDV İslâm Ansiklopedisi, “Mekke”',
        dogrulama: 'bekliyor',
      },
      kisa('veda', 'hicret-medine', 4, { etiket: 'Emanetin Teslimi', tarih: 'Hicri 10 – 11 (Miladi 632)', yer: 'Arafat · Medine' }),
    ],
  },
].map((p) => ({ ...p, sahneler: p.sahneler.filter(Boolean) }));

// ─── Yardımcılar ───────────────────────────────────────────

/** Bütün sahneler, sırayla: { perde, sahne, pi, si, sira } */
export const TUM_SAHNELER = PERDELER.flatMap((p, pi) => p.sahneler.map((s, si) => ({ perde: p, sahne: s, pi, si })))
  .map((x, sira) => ({ ...x, sira }));

export function perdeBul(pid) { return PERDELER.find((p) => p.id === pid) || null; }

export function sahneBul(pid, sid) {
  return TUM_SAHNELER.find((x) => x.perde.id === pid && x.sahne.id === sid) || null;
}

/** Önceki/sonraki sahne (perdeler arası geçer). yon: -1 | 1 */
export function komsuSahne(pid, sid, yon) {
  const x = sahneBul(pid, sid);
  if (!x) return null;
  return TUM_SAHNELER[x.sira + yon] || null;
}

/** "3. Sahne · Mucizevi Koruma" */
export function sahneEtiketi(si, sahne, tt = (s) => s) {
  return `${si + 1}. ${tt('Sahne')}${sahne.etiket ? ` · ${sahne.etiket}` : ''}`;
}

// Sesli anlatım için metin: kısaltmalar açılır (TTS "s.a.v."yi harf harf okumasın), cümlelere bölünür.
function sesliYaz(t) {
  return String(t || '')
    .replace(/\(s\.a\.v\.?\)/gi, 'sallallahu aleyhi vesellem')
    .replace(/\(a\.s\.?\)/gi, 'aleyhisselam')
    .replace(/\(r\.a\.?\)/gi, 'radıyallahu anh')
    .replace(/\bHz\./g, 'Hazreti')
    .replace(/ b\. /g, ' bin ')
    .replace(/\s*•\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Anlatılacak cümleler (sırayla). Ayet meali okunmaz; ekranda kaynağıyla durur. */
export function anlatiCumleleri(sahne, tt = (s) => s) {
  const parcalar = [/[.!?…”"]$/.test(sahne.baslik) ? sahne.baslik : `${sahne.baslik}.`, sahne.p1];
  if (sahne.p2) parcalar.push(sahne.p2);
  if (sahne.hikmet) parcalar.push(`${tt('Kalbe düşen hikmet')}: ${sahne.hikmet}`);
  const out = [];
  parcalar.forEach((p) => {
    // (Geriye bakan regex eski iOS Safari'de çalışmaz; bu yüzden ayraç ekleyip bölüyoruz.)
    sesliYaz(p)
      .replace(/([.!?…][”"]?)\s+(?=[A-ZÇĞİÖŞÜÂÎÛ“"(])/g, '$1\u0001')
      .split('\u0001')
      .map((c) => c.trim())
      .filter(Boolean)
      .forEach((c) => out.push(c));
  });
  return out;
}

/** Cihaz sesiyle tahmini süre (sn). Türkçe TTS ≈ 14 harf/sn. */
export function tahminiSure(sahne, hiz = 1) {
  if (sahne.ses && sahne.ses.sure) return sahne.ses.sure / hiz;
  const harf = anlatiCumleleri(sahne).reduce((t, c) => t + c.length, 0);
  return Math.max(20, Math.round(harf / 14 / hiz));
}

export function sureYaz(sn) {
  const s = Math.max(0, Math.round(sn || 0));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

// ─── Kullanıcı durumu (cihazda) ────────────────────────────
const OKUNAN = 'siyer_okunan_v1';     // { 'p1/fil': ts }
const KAYITLI = 'siyer_kayitli_v1';   // ['p1/fil', ...]
const SON = 'siyer_son_v1';           // { pid, sid, baslik, ts }

const oku = (k, v) => { try { return JSON.parse(localStorage.getItem(k)) ?? v; } catch { return v; } };
const yaz = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* kota */ } };

export const anahtar = (pid, sid) => `${pid}/${sid}`;
export function okunanlar() { return oku(OKUNAN, {}); }
export function okunduIsaretle(pid, sid) {
  const o = okunanlar();
  const k = anahtar(pid, sid);
  if (o[k]) return false;
  o[k] = Date.now();
  yaz(OKUNAN, o);
  return true;
}
export function kayitlilar() { return oku(KAYITLI, []); }
export function kayitDegistir(pid, sid) {
  const k = anahtar(pid, sid);
  const l = kayitlilar();
  const yeni = l.includes(k) ? l.filter((x) => x !== k) : [...l, k];
  yaz(KAYITLI, yeni);
  return yeni.includes(k);
}
export function sonSahne() { return oku(SON, null); }
export function sonSahneYaz(pid, sid, baslik) { yaz(SON, { pid, sid, baslik, ts: Date.now() }); }
