// 🎙️ SESLİ SİYER — Perde/bölüm verisi (yeni anlatım, Samet'in sesiyle).
//
// Yapı: SESLI_PERDELER → bölümler → parçalar. Parça türleri:
//   anlatim : seslendirilen metin (metin), ekranda büyük görünen kısa vurgu (vurgu, metinden birebir), tarih/yer rozeti (rozet)
//   ayet    : ref ile Kur'an kapısından gelir (Arapça Tanzil, meal Rowad — DEĞİŞTİRİLMEDEN); giris = seslendirilen giriş cümlesi
//   soz     : tarihî söz (kaynaklı)      hikmet : bölümün "Kalbe Düşen" cümlesi
// t: parçanın sesteki başlangıç saniyesi (ses varsa). Zamanlar yönetici ekranındaki "Zamanla" ile düzeltilebilir.
// Olaylar Diyanet yayınlarından (Avcı–İdris 2025; Keskioğlu) alınmıştır; anlatım uygulamaya özgüdür.
// Ses dosyası: public/sesler/siyer/<bölüm>.mp3 (ElevenLabs, Samet'in sesinden üretilmiş yapay ses).

import { adres } from '../kuran';

export const ANLATICI = 'Samet Durak';

// Yol haritası: sesli bölümleri gelecek perdeler (tanıtım alanı ve bölüm şeridinde "yakında" görünür)
export const PERDE_PLANI = [
  { no: 'PERDE II', baslik: 'Yetim İnci', alt: 'Halime, Ebvâ, Bahîrâ, Hilfü’l-Fudûl', sahne: 'issiz-vadi' },
  { no: 'PERDE III', baslik: 'Hira’dan Yükselen Ses', alt: 'İlk vahiy ve ilk kalpler', sahne: 'hira' },
  { no: 'PERDE IV', baslik: 'Çile Yılları', alt: 'Safa, Habeşistan, boykot, Tâif', sahne: 'kum-sir' },
  { no: 'PERDE V', baslik: 'Gök Kapısı ve Yol', alt: 'Mi‘rac, Akabe, Hicret', sahne: 'kabe-yalniz' },
  { no: 'PERDE VI', baslik: 'Kardeşlik Şehri', alt: 'Medine, ezan, kıble', sahne: 'medine' },
  { no: 'PERDE VII', baslik: 'İmtihan Meydanları', alt: 'Bedir, Uhud, Hendek', sahne: 'ordu-yuruyus' },
  { no: 'PERDE VIII', baslik: 'Fetih', alt: 'Hudeybiye ve Mekke’nin fethi', sahne: 'fil-yili' },
  { no: 'PERDE IX', baslik: 'Veda', alt: 'Veda Haccı ve Refîk-i A‘lâ', sahne: 'kabe-nur' },
];

export const SESLI_PERDELER = [
  {
    id: 'p1',
    no: 'PERDE I',
    baslik: 'Bekleyen Dünya',
    alt: 'Kâbe, Zemzem ve Fil Yılı',
    sahne: 'kabe-insa',
    bolumler: [
      {
        id: "p1-b1",
        no: 1,
        baslik: "Taştan Bir Ev, Unutulmuş Bir Söz",
        ses: {
          url: "/sesler/siyer/p1-b1.mp3",
          sure: 298
        },
        kaynaklar: [
          "Casim Avcı – Mevlâna İdris, Hz. Muhammed'in Hayatı (DİB, 2025), s. 8–16",
          "Osman Keskioğlu, Siyer-i Nebî (DİB), s. 13–15"
        ],
        parcalar: [
          {
            sahne: "harita",
            tip: "anlatim",
            metin: "Bir haritayı önüne aç. Asya, Afrika ve Avrupa; üç kıta birbirine bir düğüm gibi bağlanır. Düğümün tam ortasında, güneşin altında kavrulan bir yarımada yatar: Arabistan.\nBatısında, denizden seksen kilometre kadar içeride, kayalık dağların kucakladığı dar bir vadi vardır. O toprakta tek bir başak bitmez. Tek bir ırmak akmaz. Ve yine de bütün yollar oraya çıkar.\nBu vadinin adı Mekke'dir.",
            vurgu: "Bu vadinin adı Mekke'dir.",
            t: 0
          },
          {
            sahne: "kabe-insa",
            tip: "anlatim",
            metin: "Neden mi? Çünkü vadinin ortasında, taştan yapılmış sade bir ev durur. Ne sarayların ihtişamı vardır onda ne tapınakların süsü. Onu bir baba ile oğul yükseltmişti: Hazreti İbrahim ile Hazreti İsmail. Taşı taş üstüne, yalnız Allah'a kulluk edilsin diye koymuşlardı.",
            vurgu: "Yalnız Allah'a kulluk edilsin diye…",
            t: 29.4
          },
          {
            sahne: "kabe-insa",
            tip: "ayet",
            ref: adres('2:127'),
            giris: "Rabbimiz Kur'ân-ı Kerîm'de şöyle buyurur:",
            t: 48.1
          },
          {
            sahne: "putlar",
            tip: "anlatim",
            metin: "Yüzyıllar geçti. Rüzgâr çölde izleri nasıl silerse, zaman da insanların hafızasından o babanın sözünü öyle sildi.\nÖnce bir put girdi Kâbe'nin avlusuna. Sonra bir tane daha. Sonunda Kâbe'nin içi ve çevresi üç yüz altmış putla doldu. En büyükleri Hubel'di: Suriye'den getirilmiş, kırmızı akikten oyulmuş, insan biçiminde bir put.\nİnsanlar putların önünde secdeye kapanıyor, kurban kesiyor, fal okları çekiyordu. Ok istedikleri cevabı vermeyince putuna kızanlar vardı. Helvadan put yapıp ona tapan, acıkınca da tanrısını yiyenler vardı.\nBir an düşün: İnsan, açlığını bastırmak için yediği şeye nasıl secde eder?",
            vurgu: "İnsan, açlığını bastırmak için yediği şeye nasıl secde eder?",
            t: 70.5
          },
          {
            sahne: "kabile",
            tip: "anlatim",
            metin: "Garip olan şuydu: Bu insanlar Allah'ı tanıyordu. O'nun adıyla yemin ediyor, başları darda kalınca O'na yalvarıyorlardı. Ama sıkıntı geçince O'nu unutuyor, yanına ortaklar koşuyorlardı.\nBu topraklarda devlet yoktu; kabile vardı. Kabile insanın hem kalesi hem zindanıydı. Kabileden birine dokunan, bütün kabileyi karşısında bulurdu; kimse haklı mı haksız mı diye sormazdı. Bir otlak, bir kuyu başı, bir sürü yüzünden kılıçlar çekilir, kan davaları yıllarca sürerdi. Herkesin ezberinde aynı kural vardı: \"Kan ancak kanla temizlenir.\"\nYılda yalnız dört ay, Zilkade, Zilhicce, Muharrem ve Receb'de kılıçlar kınında beklerdi. Bunlara haram aylar denirdi.",
            vurgu: "Kan ancak kanla temizlenir.",
            rozet: "Haram aylar: Zilkade · Zilhicce · Muharrem · Receb",
            t: 112.9
          },
          {
            sahne: "ukaz",
            tip: "anlatim",
            metin: "O aylarda çöl, bir pazar yerine dönerdi. Ukaz panayırında her milletten tüccar buluşur, anlaşmalar yapılır, kavgalar çözülürdü. Ama Ukaz'ın asıl yıldızları şairlerdi. Araplar söze öyle düşkündü ki şiirle yapılan bir meydan okuma, gerçek bir savaş kadar heyecan uyandırırdı. En beğenilen şiirler Kâbe'nin duvarına asılırdı.\nMekke, Yemen ile Suriye arasındaki büyük ticaret yolunun üzerindeydi. Kâbe'ye hizmet etmek, anahtarlarını taşımak, hacılara su vermek, onları ağırlamak birer şeref sayılırdı. Ve bu şereflerin hepsi, ileride doğacak bir çocuğun atalarının elindeydi.",
            vurgu: "Bu şereflerin hepsi, ileride doğacak bir çocuğun atalarının elindeydi.",
            t: 157.3
          },
          {
            sahne: "kum-sir",
            tip: "anlatim",
            metin: "Ama bu çağın en karanlık sırrı, toprağın altındaydı.\nErkek çocuk, kabilenin geleceği sayılırdı. Kız çocuğu ise bir utanç. Bazıları daha da ileri gider, kızını diri diri toprağa gömerdi.\nKum, o küçük sesleri yuttu. Ama o sesler unutulmadı.",
            vurgu: "Kum, o küçük sesleri yuttu. Ama o sesler unutulmadı.",
            t: 198.0
          },
          {
            sahne: "kum-sir",
            tip: "ayet",
            ref: adres('81:8-9'),
            giris: "Rabbimiz Kur'ân-ı Kerîm'de şöyle buyurur:",
            t: 215.7
          },
          {
            sahne: "hanif",
            tip: "anlatim",
            metin: "Yine de karanlığın içinde, sönmeye yüz tutmuş birkaç kandil vardı. Onlara hanif denirdi. Putlara tapmayan, Hazreti İbrahim'in dinini arayan, tek Allah'a inanan insanlar. Okuryazardılar ama yalnızdılar; ne bir toplulukları vardı ne bir ibadet biçimleri.\nUkaz panayırında Kuss bin Sâide adında bir hatip, kalabalığa Allah'ın birliğini ve yakında gelecek bir peygamberi anlatırdı. Yıllar sonra o kalabalığın içinde onu dinleyen genç bir adam olacaktı. Ama bu, hikâyenin ilerisinde.\nYarımadanın her yanına yayılmış bir fısıltı da vardı. Yahudi ve Hristiyan bilginlerinin dilinde, kervanların sohbetinde aynı bekleyiş: İnsanı kötülükten çekip doğru yola çağıracak bir peygamber gelecekti.\nNe zaman? Kimse bilmiyordu.",
            vurgu: "Ne zaman? Kimse bilmiyordu.",
            t: 231.1
          },
          {
            sahne: "ruya",
            tip: "anlatim",
            metin: "Kâbe'nin gölgesinde, Kureyş'in saygın adamlarından biri bir gece bir rüya gördü. Rüyada ona, yüzyıllardır kayıp olan bir şeyin yeri gösterildi.\nAdamın adı Abdülmuttalib'di. Ve kaybolan şey, bu vadinin ilk mucizesiydi.",
            vurgu: "Adamın adı Abdülmuttalib'di.",
            t: 278.6
          },
          {
            sahne: "ruya",
            tip: "hikmet",
            metin: "Unutulan söz kaybolmaz; toprağın altında vaktini bekler.",
            t: 293.9
          }
        ]
      },
      {
        id: "p1-b2",
        no: 2,
        baslik: "Kumların Altındaki Su",
        ses: {
          url: "/sesler/siyer/p1-b2.mp3",
          sure: 270
        },
        kaynaklar: [
          "Avcı – İdris, Hz. Muhammed'in Hayatı, s. 17",
          "Keskioğlu, Siyer-i Nebî, s. 15",
          "Buhârî, Enbiyâ, 9 (Hacer ile İsmail)"
        ],
        parcalar: [
          {
            t: 0,
            sahne: "col-susuz",
            tip: "anlatim",
            metin: "Çölde altının değeri yoktur. Çölde altın, sudur.\nBir kervan, kuyusu kuruyan bir vahada üç gün bekleyemez. Bir hacı kafilesi, susuz bir şehirde konaklayamaz. Ve Mekke, her yıl hacıları ağırlayan Mekke, tam da bu dertle boğuşuyordu: Su yoktu.\nHacı kafileleri şehre bitkin varırdı; dudakları çatlamış, develeri yorgun. Onlara su yetiştirmek, Mekke'nin hem en büyük şerefi hem en ağır yüküydü.\nHacılara içirilecek her damla, şehrin dışındaki kuyulardan, develerle, testilerle taşınıyordu.",
            vurgu: "Çölde altın, sudur."
          },
          {
            t: 40.5,
            sahne: "issiz-vadi",
            tip: "anlatim",
            metin: "Oysa bu vadi bir zamanlar suyla doğmuştu.\nZamanı geriye sar. Hazreti İbrahim, Allah'ın emriyle eşi Hacer'i ve kucağındaki bebek İsmail'i bu ıssız vadiye bırakmıştı. Ne bir insan vardı ne bir damla su. Ayrılırken ellerini açıp dua etmişti.",
            vurgu: "Oysa bu vadi bir zamanlar suyla doğmuştu."
          },
          {
            t: 58.3,
            sahne: "issiz-vadi",
            tip: "ayet",
            ref: adres('14:37'),
            giris: "Rabbimiz Kur'ân-ı Kerîm'de şöyle buyurur:"
          },
          {
            t: 89.3,
            sahne: "hacer",
            tip: "anlatim",
            metin: "Azık bitti. Su bitti. Bebek susuzluktan kıvranıyordu.\nGüneş tepedeydi, taşlar kızgındı. Hacer, Safa tepesine koştu. Gözleriyle ufku taradı; belki bir kervan, belki bir insan… Kimse yoktu. Vadiye indi, Merve tepesine çıktı. Kimse yoktu. Bir daha. Bir daha. Yedi kez.\nVe sonunda, İsmail'in yanında, bir meleğin kazdığı yerden su fışkırdı. O su Zemzem'di. Hacılar bugün Safa ile Merve arasında yürürken, bir annenin o yedi koşusunun izini sürer.",
            vurgu: "Bir daha. Bir daha. Yedi kez.",
            dipnot: "Buhârî, Enbiyâ, 9"
          },
          {
            t: 122.2,
            sahne: "curhum",
            tip: "anlatim",
            metin: "Su, insanı çeker. Zemzem'in başına Cürhüm kabilesi yerleşti, vadi bir şehre dönüştü.\nAma yıllar sonra Cürhümlüler Mekke'den ayrılırken değerli eşyalarını kuyuya attılar, üzerini taşla toprakla doldurup yerini belirsiz ettiler.\nBir kuyu nasıl kaybolur? Önce üstü örtülür. Sonra adı unutulur. Sonra unutulduğu da unutulur.",
            vurgu: "Sonra unutulduğu da unutulur."
          },
          {
            t: 144.9,
            sahne: "ruya",
            tip: "anlatim",
            metin: "Yıllar geçti. Hâşimoğulları'nın başına Abdülmuttalib geçti. Mekkeliler onu tanır, sever, sayardı. Hacılara su ve yemek yetiştirme görevi de ona kalmıştı. Her hac mevsimi, aynı yorucu telaş: kuyulardan taşınan su, susuz kalan hacılar.\nDerken o gece rüyasında, Zemzem'in yeri ona gösterildi.",
            vurgu: "Derken o gece rüyasında, Zemzem'in yeri ona gösterildi."
          },
          {
            t: 166.7,
            sahne: "kazi",
            tip: "anlatim",
            metin: "Sabah olunca Abdülmuttalib eline kazmayı aldı. Yanında oğlu Hâris vardı. Rüyada gösterilen yeri kazmaya başladılar.\nToprak kazdıkça değişti. Önce taşlar çıktı. Sonra Cürhümlülerin yüzyıllar önce gömdüğü hazineler: kılıçlar, zırhlar, altından yapılmış geyik heykelleri.\nAma Abdülmuttalib'in aradığı altın değildi. Kazmaya devam etti.\nVe sonra… toprak nemlendi. Taşların arasından su sızdı. Sızıntı bir pınara, pınar bir kaynağa döndü. Zemzem, yüzyıllık uykusundan uyanmış, yeniden gürül gürül akıyordu.",
            vurgu: "Zemzem, yeniden gürül gürül akıyordu."
          },
          {
            t: 205.0,
            sahne: "zemzem-uyanis",
            tip: "anlatim",
            metin: "Bu hizmet Abdülmuttalib'in adını Mekke'de bir kat daha yüceltti. Artık hacılara su taşıyan develer yoktu; Kâbe'nin dibinden fışkıran Zemzem vardı. Ve o suyu hacılara sunma şerefi, Abdülmuttalib'in ailesindeydi.\nAbdülmuttalib'in zamanla on üç oğlu oldu. Beşinin adını tarih unutmadı: Ebû Tâlib, Abdullah, Hamza, Abbas ve Ebû Leheb.\nBu isimleri aklında tut. Biri, yetim kalacak bir çocuğun babası olacak. Biri, o çocuğu bağrına basıp büyütecek. Biri, ileride onun yanında bir aslan gibi duracak. Ve biri de ona en büyük düşmanlığı yapacak.",
            vurgu: "Bu isimleri aklında tut."
          },
          {
            t: 245.7,
            sahne: "ogullar",
            tip: "anlatim",
            metin: "Mekke yeniden suya kavuşmuştu. Kervanlar geliyor, hacılar doyuyor, şehir büyüyordu.\nAma Mekke henüz bilmiyordu. Güneyde, Yemen'de, bir vali bu taştan eve kin besliyordu. Ve bu kin, kalabalık bir orduya, ordunun en önünde de dev bir file dönüşmek üzereydi.",
            vurgu: "Güneyde, Yemen'de, bir vali bu taştan eve kin besliyordu."
          },
          {
            t: 265.7,
            sahne: "yemen-tehdit",
            tip: "hikmet",
            metin: "Bir annenin yedi koşusuna verilen cevap, asırlarca kurumadan akar."
          }
        ]
      },
      {
        id: "p1-b3",
        no: 3,
        baslik: "Fil Yılı",
        ses: {
          url: "/sesler/siyer/p1-b3.mp3",
          sure: 272
        },
        kaynaklar: [
          "Avcı – İdris, Hz. Muhammed'in Hayatı, s. 17–21",
          "Keskioğlu, Siyer-i Nebî, s. 16–18"
        ],
        parcalar: [
          {
            t: 0,
            sahne: "sana",
            tip: "anlatim",
            metin: "Yemen'in başkenti San'a'da, Habeş Krallığı'nın valisi Ebrehe, göz kamaştırıcı bir kilise yaptırmıştı. Bir hayali vardı: Araplar artık Kâbe'ye değil, onun kilisesine gelecekti. Mekke'nin hem dinî hem ticari gücü, San'a'ya akacaktı.\nAma Araplar o kiliseyi ciddiye bile almadı. Hac mevsimi geldiğinde yine Mekke'ye, yine o taştan eve yürüdüler.\nEbrehe'nin öfkesi bir karara dönüştü: Kâbe yıkılacaktı.",
            vurgu: "Kâbe yıkılacaktı."
          },
          {
            t: 26.0,
            sahne: "ordu-yuruyus",
            tip: "anlatim",
            metin: "Büyük bir ordu kuzeye doğru yola çıktı. Ordunun en önünde dev bir fil yürüyordu.\nYol üstündeki bazı Arap grupları karşı koymak istedi. Dayanamadılar; esir düştüler.\nOrdu Mekke'nin yakınında konakladı. Öncü süvariler şehrin otlaklarına daldı, sürüleri sürüp götürdü. Sürülerin arasında Abdülmuttalib'in iki yüz devesi de vardı.",
            vurgu: "Ordunun en önünde dev bir fil yürüyordu.",
            rozet: "Miladi 571 · Mekke yakınları"
          },
          {
            t: 49.6,
            sahne: "karargah",
            tip: "anlatim",
            metin: "Ebrehe Mekke'ye bir elçi gönderdi. Mesaj açıktı: Hedef yalnızca Kâbe'ydi; Mekkeliler buna razı olursa kimseye dokunulmayacaktı. Ebrehe ayrıca Mekke'nin lideriyle görüşmek istiyordu.\nMekke'yi temsilen Abdülmuttalib gitti.\nEbrehe onu saygıyla karşıladı. Niyetini anlattı ve onun ne isteyeceğini bekledi. Belki bir pazarlık, belki bir yalvarış…",
            vurgu: "Belki bir pazarlık, belki bir yalvarış…"
          },
          {
            t: 75.8,
            sahne: "karargah",
            tip: "anlatim",
            metin: "Abdülmuttalib yalnızca develerini istedi.\nEbrehe'nin yüzü değişti. \"Ben Kâbe'yi yıkmaktan söz ediyorum, sen develerinden bahsediyorsun! Sana başta saygı duymuştum ama senin hakkında yanılmışım.\"\nAbdülmuttalib'in cevabı, bir kılıç gibi keskin, bir dağ gibi sakindi:",
            vurgu: "Abdülmuttalib yalnızca develerini istedi."
          },
          {
            t: 89.9,
            sahne: "kabe-yalniz",
            tip: "soz",
            metin: "Kâbe'nin sahibi Allah'tır; onu koruyacak olan da O'dur. Bense yalnızca develerin sahibiyim ve senden develerimi istiyorum.",
            kim: "Abdülmuttalib",
            kaynak: "Avcı – İdris, Hz. Muhammed'in Hayatı, s. 20"
          },
          {
            t: 98.3,
            sahne: "daglar-izleyen",
            tip: "anlatim",
            metin: "Develer geri verildi. Abdülmuttalib Mekke'ye döndü. Mekkeliler şehri boşaltıp çevredeki dağlara çekildi. Aşağıda, savunmasız, yalnız Kâbe kalmıştı.\nDağlardan aşağı bakan gözler, vadinin ağzında bekleyen orduyu, ordunun önündeki o devasa gölgeyi izliyordu.\nO gece Mekke'nin dağlarında kimse uyuyabildi mi? Kim bilir.\nSabah oldu. Ebrehe hücum emrini verdi.",
            vurgu: "O gece Mekke'nin dağlarında kimse uyuyabildi mi?"
          },
          {
            t: 125.5,
            sahne: "fil-cok",
            tip: "anlatim",
            metin: "Ordunun önündeki fil… bir adım bile atmadı.\nNe yaptılarsa yerinden kıpırdatamadılar.\nVe tam o sırada, Kızıldeniz tarafından gökyüzü karardı. Sürü sürü kuşlar belirdi. Her kuş üç taş taşıyordu: biri gagasında, ikisi ayaklarında. Nohut, mercimek büyüklüğünde taşlar.\nKuşlar taşlarını ordunun üzerine bıraktı. Yenilmez sanılan ordu bir anda dağıldı. Ebrehe canını zor kurtardı; Yemen'e dönebildi ama orada öldü.\nMekkeliler bütün bunları dağların tepesinden izledi. Allah, evini korumuştu.",
            vurgu: "Allah, evini korumuştu."
          },
          {
            t: 156.5,
            sahne: "fil-cok",
            tip: "ayet",
            ref: adres('105:1-5'),
            giris: "Rabbimiz Kur'ân-ı Kerîm'de şöyle buyurur:"
          },
          {
            t: 184.5,
            sahne: "fil-yili",
            tip: "anlatim",
            metin: "O günden sonra Araplar Kâbe'ye başka bir gözle baktı. Kâbe'nin, Mekke'nin ve Kureyş'in itibarı bütün yarımadada yükseldi.\nArapların bir takvimi yoktu. Zamanı büyük olaylarla ölçerlerdi. Bu yıla bir ad verdiler: Fil Yılı. Artık \"Fil Yılından önce\" ya da \"Fil Yılından sonra\" diyeceklerdi.",
            vurgu: "Fil Yılı"
          },
          {
            t: 204.5,
            sahne: "dogum",
            tip: "anlatim",
            metin: "Ama o yılı asıl unutulmaz kılan, fil değildi.\nAbdülmuttalib'in oğlu Abdullah, Âmine ile evlendikten birkaç ay sonra ticaret için Suriye'ye gitmişti. Dönüş yolunda Yesrib'de hastalandı, orada vefat etti ve oraya defnedildi. Henüz doğmamış bir çocuğu vardı.\nFil Vakası'ndan elli, elli beş gün sonra, Rebîülevvel ayının on ikinci günü, bir pazartesi, sabaha karşı Mekke'deki Hâşimoğulları mahallesinde bir çocuk dünyaya geldi. Babasını hiç görmeyecekti.",
            vurgu: "Babasını hiç görmeyecekti.",
            rozet: "12 Rebîülevvel, Pazartesi · 20 Nisan 571"
          },
          {
            t: 234.2,
            sahne: "kabe-nur",
            tip: "anlatim",
            metin: "Âmine haberi kayınpederine gönderdi. Abdülmuttalib sevinçle geldi, torununu kucağına aldı ve onu Kâbe'ye götürdü. Birkaç hafta önce \"Kâbe'nin sahibi var\" diyen adam, şimdi kucağında bir bebekle o evin önünde duruyor, Allah'a şükrediyordu.\nÂmine'nin rüyasında duyduğu iki isimden birini seçti: Muhammed. Rivayete göre neden bu adı seçtiğini soranlara, \"Gökte Hak, yerde halk onu övsün diye\" diye cevap verdi.\nKâbe'yi koruyan kudret, şimdi bir yetimin üzerine kanat geriyordu: Muhammed, sallallâhu aleyhi ve sellem.",
            vurgu: "Muhammed, sallallâhu aleyhi ve sellem."
          },
          {
            t: 268.2,
            sahne: "kabe-nur",
            tip: "hikmet",
            metin: "Sebepler tükendiğinde, Kâbe'nin Sahibi yetişir."
          }
        ]
      }
    ],
  },
];

export const TUM_BOLUMLER = SESLI_PERDELER.flatMap((p) => p.bolumler.map((b) => ({ ...b, perde: p })));

export function bolumBul(id) {
  return TUM_BOLUMLER.find((b) => b.id === id) || null;
}

export function komsuBolum(id, yon) {
  const i = TUM_BOLUMLER.findIndex((b) => b.id === id);
  return i < 0 ? null : TUM_BOLUMLER[i + yon] || null;
}

/** Sesi olmayan bölümün tahmini dinleme süresi (sn) — kelime sayısından. */
export function tahminiSn(b) {
  if (b.ses && b.ses.sure) return b.ses.sure;
  const k = b.parcalar.reduce((n, p) => n + ((p.metin || '').split(/\s+/).length), 0);
  return Math.round((k / 115) * 60);
}
