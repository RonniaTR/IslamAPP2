// 📜 SİYER KÖŞESİ — Siyer ana sayfasındaki tanıtım köşesi
// Kaynaklar: Casim Avcı – Mevlâna İdris, Hz. Muhammed'in Hayatı (DİB, 2025); Osman Keskioğlu, Siyer-i Nebî (DİB).
// Hadisler yalnız bu kitaplarda kaynağıyla geçtiği biçimde verilir; ayetler Kur'an kapısından (meal: Rowad, değiştirilmeden).
// ses: Samet'in tanıtım kaydı geldiğinde '/sesler/siyer/kose-<id>.mp3' yazılır.

import { adres } from '../kuran';

export const KIMLIK = [
  ['Adı', 'Muhammed (s.a.v.)'],
  ['Künyesi', 'Ebü’l-Kâsım (ilk oğlu Kâsım’dan dolayı)'],
  ['Lakabı', 'Muhammedü’l-Emîn — Güvenilir Muhammed'],
  ['Doğumu', '20 Nisan 571, Pazartesi · Mekke, Hâşimoğulları mahallesi'],
  ['Babası', 'Abdullah (o doğmadan Yesrib’de vefat etti)'],
  ['Annesi', 'Âmine (Benî Zühre) — o altı yaşındayken Ebvâ’da vefat etti'],
  ['Dedesi', 'Abdülmuttalib — Hâşimoğulları’nın başkanı'],
  ['Sütannesi', 'Halime (Sa‘d kabilesi)'],
  ['Hâmisi', 'Amcası Ebû Tâlib'],
  ['Soyu', 'Hz. İbrahim’in oğlu Hz. İsmail’e dayanır · Kureyş kabilesi, Hâşimoğulları kolu'],
  ['İlk eşi', 'Hz. Hatice — 25 yaşında evlendi; onun vefatına kadar başka evlilik yapmadı'],
  ['Peygamberlik', '610 · Ramazan ayı · 40 yaşında, Hira Mağarası’nda'],
  ['Hicret', '622 · Mekke’den Medine’ye'],
  ['Vefatı', '8 Haziran 632, Pazartesi · Medine · 63 yaşında'],
  ['Kabri', 'Medine — vefat ettiği odada, bugün Mescid-i Nebevî içinde'],
];

// Aile ağacı: düğüm = { ad, not?, nur?, alt?: [...] } — nur: Peygamber Efendimiz (figür değil, ışık)
export const AGAC = {
  ad: 'Kusay', not: 'Dârünnedve’yi kuran ata',
  alt: [{
    ad: 'Abdümenâf',
    alt: [{
      ad: 'Hâşim', not: 'Hâşimoğulları bu addan gelir',
      alt: [{
        ad: 'Abdülmuttalib', not: 'Zemzem’i yeniden açan dede',
        alt: [
          { ad: 'Ebû Tâlib', not: 'Onu büyüten amca', alt: [{ ad: 'Ali' }, { ad: 'Câfer' }] },
          {
            ad: 'Abdullah', not: '+ Âmine',
            alt: [{
              ad: 'Muhammed (s.a.v.)', nur: true, not: '+ Hz. Hatice · + Hz. Mâriye',
              alt: [
                { ad: 'Kâsım', not: 'küçükken vefat' },
                { ad: 'Zeyneb' },
                { ad: 'Rukıyye' },
                { ad: 'Ümmü Gülsüm' },
                { ad: 'Fâtıma', not: '+ Hz. Ali', alt: [{ ad: 'Hasan' }, { ad: 'Hüseyin' }] },
                { ad: 'Abdullah', not: 'bebekken vefat' },
                { ad: 'İbrahim', not: 'Hz. Mâriye’den · iki yaşında vefat' },
              ],
            }],
          },
          { ad: 'Hamza', not: 'Allah’ın aslanı' },
          { ad: 'Abbas' },
          { ad: 'Ebû Leheb', not: 'En sert düşmanı' },
        ],
      }],
    }],
  }],
};

export const ZAMAN_CIZELGESI = [
  ['571', 'Fil Yılı · Mekke’de doğum'],
  ['577', 'Annesi Âmine’nin vefatı (6 yaşında)'],
  ['579', 'Dedesi Abdülmuttalib’in vefatı (8 yaşında)'],
  ['596', 'Hz. Hatice ile evlilik (25 yaşında)'],
  ['610', 'Hira’da ilk vahiy (40 yaşında)'],
  ['613', 'Safa tepesinde açık davet'],
  ['615', 'Habeşistan’a ilk hicret'],
  ['619', 'Hüzün Yılı: Hz. Hatice ve Ebû Tâlib’in vefatı'],
  ['620', 'Tâif yolculuğu · İsrâ ve Mi‘rac'],
  ['622', 'Medine’ye hicret · hicrî takvimin başlangıcı'],
  ['624', 'Bedir Zaferi'],
  ['625', 'Uhud'],
  ['627', 'Hendek'],
  ['628', 'Hudeybiye Antlaşması'],
  ['630', 'Mekke’nin fethi'],
  ['632', 'Veda Haccı ve vefat'],
];

export const KOSE = [
  {
    id: 'nedir', baslik: 'Siyer nedir, ne değildir?', kisa: 'Bir hayatı doğru okumanın ilmi', ses: null, sahne: 'acilis',
    bolumler: [
      { tip: 'metin', metin: 'Siyer, Peygamber Efendimizin hayatını doğumundan vefatına kadar, zaman sırasıyla anlatan ilimdir. Kelime, "yol, gidiş, yaşayış biçimi" anlamındaki sîret kelimesinin çoğuludur. Yani siyer, yalnız olayları değil, bir insanın yürüdüğü yolu anlatır.' },
      { tip: 'metin', metin: 'Siyer bir masal derlemesi değildir. Kaynaklara dayanır; rivayetleri tartar, sağlam olanı zayıf olandan ayırır. Bu yüzden bu uygulamada zayıf rivayetler "rivayete göre" diye işaretlenir; olaylar Diyanet yayınlarından alınır.' },
      { tip: 'metin', metin: 'Siyer kuru bir tarih de değildir. Okuyan kişi geçmişi öğrenirken kendi hayatına bakar: bir yetimin nasıl güvenilir bir genç olduğunu, bir davetçinin nasıl sabrettiğini, bir liderin nasıl affettiğini görür.' },
      { tip: 'ayet', ref: adres('33:21') },
    ],
  },
  {
    id: 'peygamberlik', baslik: 'Peygamberlik nedir?', kisa: 'Allah ile insan arasındaki elçilik', ses: null, sahne: 'hira',
    bolumler: [
      { tip: 'metin', metin: 'Peygamber, Allah’ın insanlara doğru yolu göstermek için içlerinden seçtiği, kendisine vahiy gönderdiği elçidir. Peygamberler melek değil, insandır: yer, içer, çarşıda dolaşır, aile kurar. Onları diğer insanlardan ayıran, Allah’tan vahiy almaları ve onu eksiksiz bildirmeleridir.' },
      { tip: 'ayet', ref: adres('18:110') },
      { tip: 'metin', metin: 'Peygamber Efendimizin en temel vasfı, Allah’tan vahiy alan bir insan olmasıdır. Aile reisi, eğitimci, hâkim, komutan ve devlet başkanı oluşu bu görevi en iyi şekilde yerine getirmek ve insanlara her alanda örnek olmak içindir. O, devlet başkanlığını bir "kral-peygamber" olarak değil, bir "kul-peygamber" olarak yürütmüştür.' },
      { tip: 'metin', metin: 'İslam inancına göre peygamberlerde beş temel sıfat bulunur: Sıdk (doğruluk), emanet (güvenilirlik), tebliğ (vahyi eksiksiz bildirme), fetânet (akıl ve feraset) ve ismet (günahtan korunmuşluk).' },
      { tip: 'ayet', ref: adres('33:40') },
    ],
  },
  {
    id: 'kimlik', baslik: 'Peygamber Kimlik Kartı', kisa: 'Doğumdan vefata temel bilgiler', ses: null, sahne: 'dogum',
    bolumler: [
      { tip: 'kimlik' },
      { tip: 'ayet', ref: adres('21:107') },
    ],
  },
  {
    id: 'agac', baslik: 'Aile Ağacı', kisa: 'Kusay’dan torunlara', ses: null, sahne: 'kabe-nur',
    bolumler: [
      { tip: 'metin', metin: 'Araplar soy bağına büyük önem verdiği için Peygamber Efendimizin atalarından torunlarına kadar bütün akrabalık bağları ayrıntılı biçimde bilinir. Soyu, Hz. İbrahim’in oğlu Hz. İsmail’e dayanır.' },
      { tip: 'agac' },
      { tip: 'metin', metin: 'Çocuklarının İbrahim dışındakiler Hz. Hatice’dendir. Hz. Fâtıma dışındaki bütün çocukları kendisinden önce vefat etti; her birini kendi elleriyle toprağa verdi. Soyu, Hz. Hasan ve Hz. Hüseyin vasıtasıyla devam etmiştir.' },
    ],
  },
  {
    id: 'alacaklarimiz', baslik: 'Hayatından alacaklarımız', kisa: 'Evde, çarşıda, liderlikte bir örnek', ses: null, sahne: 'medine',
    bolumler: [
      { tip: 'metin', metin: 'Ev işlerine yardım ederdi: söküğünü kendisi diker, ayakkabısını tamir eder, koyun sağar, çarşıdan aldığını kendisi taşırdı. Eşlerine nazik ve güler yüzlü davranır; hiçbir kadına şiddet uygulamaz, eşine kötü davrananları ağır bir dille kınardı.' },
      { tip: 'soz', metin: 'Sizin en hayırlınız ailesi için hayırlı olandır.', kaynak: 'İbn Mâce, “Nikâh”, 50' },
      { tip: 'metin', metin: 'Doğan her çocuğu için, kız ya da erkek ayırmadan kurban keserdi; cahiliyenin kız-erkek ayrımını böyle yıktı. Torunlarını sırtında taşır, namazda omzuna tırmanmalarına izin verir, onlarla oyun oynardı.' },
      { tip: 'soz', metin: 'İman bakımından en mükemmel mü’min, ahlâkı en güzel olan ve aile fertlerine yumuşak davranandır.', kaynak: 'Ahmed b. Hanbel, Müsned, VI, 47' },
      { tip: 'metin', metin: 'Sade yaşadı. Vefat ettiğinde geride beyaz bir katır, silahları ve bir miktar arazi kalmıştı; elindeki son yedi dirhemin de fakirlere dağıtılmasını istemişti.' },
    ],
  },
  {
    id: 'bilmemiz', baslik: 'Bilmemiz gerekenler', kisa: '63 yılın dönüm noktaları', ses: null, sahne: 'harita',
    bolumler: [
      { tip: 'metin', metin: 'Peygamber Efendimiz 63 yıl yaşadı: 40 yılı peygamberlikten önce, 13 yılı peygamber olarak Mekke’de, son 10 yılı Medine’de geçti. Aşağıdaki çizelge bu yolun dönüm noktalarıdır; her birini Sesli Siyer’in bölümlerinde ayrıntısıyla dinleyeceksin.' },
      { tip: 'cizelge' },
    ],
  },
];

export const KOSE_KAYNAK = 'Avcı – İdris, Hz. Muhammed’in Hayatı (DİB, 2025) · Keskioğlu, Siyer-i Nebî (DİB)';
