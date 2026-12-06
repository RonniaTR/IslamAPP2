import EN from './returnPath.en';
import { ayet, meal, kaynakVeKunye, adres } from './kuran';
// frontend/src/data/returnPath.js
// 🕯️ GERİ DÖNÜŞ — KIRK GÜNLÜK MÜFREDAT
//
// Uzun süre ara vermiş, dönmek isteyen kişi için gün gün yazılmış yol.
// Her gün beş parçadan oluşur:
//   reading  — 2-3 paragraflık kısa okuma (özgün ifade, telifsiz)
//   source   — o günün ayeti veya hadisi + kaynağı
//   dua      — Arapça metin + meal + kaynak
//   step     — o gün yapılacak SOMUT tek adım
//   question — akşama bırakılan tefekkür sorusu
//
// TON KURALI (ReturnIntro.jsx ile aynı):
//   "Bu cümleyi 5 yıl namaz kılmamış birinin yüzüne söyleyebilir miyim?"
// "Geride kaldın", "kaçırdın", "telafi et", "kaybettiğin yıllar" gibi
// ifadeler bu dosyada KULLANILMAZ. Suçlama yok; kapı ve davet var.
//
// KAYNAK KURALI: Ayet mealleri özgün ifadeyle verilmiştir (hazır meal
// kopyalanmaz), sûre ve âyet numarası belirtilir. Hadisler kaynak
// külliyatı ve bâbıyla anılır. Duaların Arapçası ya Kur'an metnidir ya
// da meşhur me'sûr dualardır.

export const RETURN_PHASES = [
  { id: 'kapi',  emoji: '🚪', name: 'Kapı',     from: 1,  to: 7,
    desc: 'Dönüşün kendisi — niyet, ümit ve ilk adım' },
  { id: 'temel', emoji: '🕌', name: 'Temel',    from: 8,  to: 16,
    desc: 'Namaz yeniden — abdestten ilk vakte' },
  { id: 'bag',   emoji: '📖', name: 'Bağ',      from: 17, to: 26,
    desc: "Kur'an ve zikir — dilin ve kalbin bağı" },
  { id: 'ahlak', emoji: '🌿', name: 'Ahlak',    from: 27, to: 34,
    desc: 'Amelin insana dönüşmesi' },
  { id: 'kok',   emoji: '🌳', name: 'Kökleşme', from: 35, to: 40,
    desc: 'Kırk günden sonrası' },
];

export const RETURN_DAYS = [
  // ───────────────────────── FAZ 1 · KAPI (1-7) ─────────────────────────
  {
    day: 1, phase: 'kapi',
    title: `Kapı hep açıktı`,
    lead: `Bugün geldin. Başlangıç bu.`,
    reading: [
      `Bir kapı düşün. Yıllardır açık duruyor; ne bir kilit vurulmuş ne bir tabela asılmış. Sen uzaktaydın, kapı yerindeydi. Rüzgâr esti, mevsimler döndü, sen başka yollarda yürüdün; o hep aynı yerde, aynı açıklıkla bekledi. Bugün eşikten içeri adım attın. Bu satırları okuyor, bu sesi dinliyor olman o adımın ta kendisi.`,
      `Geri dönenlerin çoğu ilk günü bir hesaplaşmayla geçirir: Kaç yıl oldu? Ne kadarını kaçırdım? Neden bu kadar uzak kaldım? Bu yol öyle başlamıyor. Çünkü Allah kendi kitabında, kendi aleyhine en çok ileri gitmiş kullarına sesleniyor ve onlara tek bir şey söylüyor: Rahmetimden ümit kesmeyin. Bu çağrı bir istisna değil; kapının kendisi.`,
      `Dikkat et, âyet "Ey kullarım" diye başlıyor. Uzak kalana bile "kulum" diye sesleniliyor. Yani aradaki bağ hiç kopmamış; sadece bir süre unutulmuş. Bugün yapılan iş yeni bir bağ kurmak değil, var olanı hatırlamak.`,
      `Bugün senden tek bir şey isteniyor: kalmak. Yarını düşünme, dünü hesaplama. Ne kadar ilerleyeceğini bilmek zorunda değilsin. Sadece bugün buradasın ve bugün için bu yeter.`,
    ],
    source: {
      ayet: adres('39:53'),
    },
    dua: {
      okunus: `Rabbenâ zalemnâ enfusenâ, ve in lem tağfir lenâ ve terhamnâ, lenekûnenne mine'l-hâsirîn.`,
      ayet: adres('7:23#2-12'),
      ek: `Hz. Âdem'in duası`,
    },
    step: {
      title: `Bir cümle söyle`,
      desc: `Sesli ya da içinden, tek bir cümle kur: "Döndüm." Kimseye anlatmana gerek yok. Başlangıç ilan edilmez, yapılır.`,
    },
    question: `Bugün buraya gelmene ne sebep oldu?`,
  },
  {
    day: 2, phase: 'kapi',
    title: `Tövbe "dönmek" demektir`,
    lead: `Bir ceza değil, bir yön değişikliği.`,
    reading: [
      `Tövbe kelimesi Arapçada "dönmek" demektir. Bir suçun itirafından çok bir yönün değişmesidir. Yolda ters istikamete gidiyordun; durdun, arkanı döndün ve yeniden yürümeye başladın. Yapılan iş bu kadar sadedir. Kur'an aynı kökten bir kelimeyi Allah için de kullanır: Tevvâb, yani tövbeleri çokça kabul eden, kuluna tekrar tekrar dönen. Sen dönersin, O da sana döner.`,
      `Çoğu insan tövbeyi ağır bir tören sanır: uzun formüller, gözyaşları, bitmeyen bir liste. Oysa tövbenin şartları üçtür ve üçü de kalbe aittir: yaptığından pişman olmak, o işi bırakmak, bir daha dönmemeye niyet etmek. Eğer işin içinde bir başkasının hakkı varsa dördüncüsü eklenir: hakkı sahibine iade etmek ya da helallik istemek.`,
      `Bu şartların hiçbiri bir aracı, bir mekân ya da bir vakit istemez. Tövbe için bir kapı çalmana, birine anlatmana gerek yoktur. Kul ile Rabbi arasındadır ve şu an, olduğun yerde yapılabilir.`,
      `Bugün bir liste yapma. Sadece yönünü değiştirdiğini kabul et. Liste, yolda ilerledikçe kendiliğinden kısalır.`,
    ],
    source: {
      ayet: adres('4:110'),
    },
    dua: {
      okunus: `Estağfirullâhe'l-azîm, ellezî lâ ilâhe illâ hüve'l-hayye'l-kayyûme ve etûbü ileyh.`,
      ar: `أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ الَّذِي لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ وَأَتُوبُ إِلَيْهِ`,
      tr: `Kendisinden başka ilah olmayan, diri ve her şeyi ayakta tutan yüce Allah'tan bağışlanma diler ve O'na yönelirim.`,
      ref: `Ebû Dâvûd, Vitr 26`,
    },
    step: {
      title: `Üç kez istiğfar`,
      desc: `Yukarıdaki istiğfarı üç kez oku. Anlamını bilerek okumak, yüz kez düşünmeden okumaktan hayırlıdır.`,
    },
    question: `Tövbeyi bugüne kadar neden ağır bir şey sandın?`,
  },
  {
    day: 3, phase: 'kapi',
    title: `Sana taşıyamayacağın yük verilmedi`,
    lead: `Din kolaylık üzerine kuruludur.`,
    reading: [
      `Geri dönenlerin en büyük korkusu şudur: "Ben bunların hepsini yapamam." Namaz, oruç, Kur'an, ahlak... Hepsi bir anda gözünün önüne gelir ve dağ gibi görünür. Bu korku samimidir, ama yanlış bir varsayıma dayanır. Kimse senden bir günde her şeyi yapmanı beklemiyor.`,
      `Kur'an bu konuda çok net bir ölçü koyar: Allah hiç kimseye gücünün üstünde bir sorumluluk yüklemez. Bu cümle bir teselli değil, bir ölçüdür. Yapabildiğin kadarı, senden istenen kadardır. Bugün gücün az ise istenen de azdır; gücün arttıkça yol da genişler.`,
      `Bu âyetin ardından gelen dua da dikkat çekicidir. Mü'minlere şöyle dua etmeleri öğretilir: Rabbimiz, unutursak ya da hata edersek bizi sorumlu tutma. Yani unutmak ve hata etmek, daha baştan hesaba katılmıştır. Kusursuz bir kul beklenmiyor; dönen bir kul bekleniyor.`,
      `Peygamber Efendimiz de din öğretirken hep aynı şeyi söylerdi: Kolaylaştırın, zorlaştırmayın; müjdeleyin, nefret ettirmeyin. Bu söz başkalarına olduğu kadar insanın kendine karşı da geçerlidir. Bugün kendine karşı kolaylaştıran ol.`,
    ],
    source: {
      ayet: adres('2:286'),
    },
    dua: {
      okunus: `Rabbenâ lâ tüâhiznâ in nesînâ ev ahta'nâ.`,
      ayet: adres('2:286#13-19'),
    },
    step: {
      title: `Bir şeyi eksilt`,
      desc: `Kafanda kurduğun "yapmam gereken şeyler" listesinden bir maddeyi bugünlük çıkar. Yükü hafifletmek de bir ibadet usulüdür.`,
    },
    question: `Kendinden hangi konuda gereğinden fazlasını istiyorsun?`,
  },
  {
    day: 4, phase: 'kapi',
    title: `Az ama devamlı`,
    lead: `Yolun tek kuralı bu.`,
    reading: [
      `Bu yolun tamamı tek bir hadise dayanır: Allah'a en sevimli amel, az da olsa devamlı olanıdır. Bir gün elli, sonra otuz gün hiç değil; her gün bir. Peygamber Efendimizin hanımı Hz. Âişe, onun bir ameli başladığında onu sürdürdüğünü anlatır.`,
      `Damlanın taşı delmesi gibi düşün. Taşı delen damlanın gücü değil, sürekliliğidir. Tek bir sağanak taşı ıslatır geçer; ama aynı noktaya yıllarca düşen damla orada bir iz bırakır. Kalp de böyledir.`,
      `Kesintili yoğunluk insanı yorar ve ardında suçluluk bırakır: "O kadar başlamıştım, yine bıraktım." Küçük ama düzenli amel ise kalpte bir yer açar. O yer zamanla kendiliğinden genişler; sen zorlamadan, alışkanlık seni taşımaya başlar.`,
      `Bu yüzden ilk günlerde sana tek bir görev veriliyor. Az bulman iyiye işaret. Yapabileceğin kadarı, sürdürebileceğin kadardır.`,
    ],
    source: {
      text: `Allah'a amellerin en sevimlisi, az da olsa devamlı olanıdır.`,
      ref: `Buhârî, Rikāk 18; Müslim, Müsâfirîn 216`,
    },
    dua: {
      okunus: `Allâhümme e'innî alâ zikrike ve şükrike ve husni ibâdetik.`,
      ar: `اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ`,
      tr: `Allahım! Seni anmak, sana şükretmek ve sana güzelce kulluk etmek konusunda bana yardım et.`,
      ref: `Ebû Dâvûd, Vitr 26`,
    },
    step: {
      title: `Bir vakit belirle`,
      desc: `Günün hangi diliminde bu uygulamayı açacağını seç — sabah kahvesi, öğle arası, yatmadan önce. Saat değil, çapa seçiyorsun.`,
    },
    question: `Hangi alışkanlığın yanına bunu iliştirebilirsin?`,
  },
  {
    day: 5, phase: 'kapi',
    title: `Niyet, amelin kendisidir`,
    lead: `Yapamadığın iyilik bile yazılır.`,
    reading: [
      `İslam'da bir amelin değerini belirleyen şey miktarı değil, niyetidir. Aynı işi iki kişi yapar; biri sevap kazanır, öbürü kazanmaz. Fark, dışarıdan görünmeyen bir yerde, kalpteki yöneliştedir. Buhârî'nin büyük hadis kitabının bu hadisle açılması tesadüf değildir: Her şey niyetle başlar.`,
      `Bu ölçü geri dönen biri için özellikle değerlidir. Çünkü henüz yapabildiğin şey azdır, ama niyetin geniştir. Niyet de kendi başına yazılan bir ameldir. Peygamber Efendimiz, bir iyiliği yapmaya niyet edip de yapamayan kişiye bile bir iyilik yazıldığını haber verir.`,
      `Yani bugün yapamadıkların boşa gitmiyor. "Keşke yapabilsem" dediğin her şey, samimiysen, zaten yolun içinde.`,
      `Bugün elinden geleni yap, geri kalanı niyetine emanet et. Niyet bir vaat değil, bir yöndür. Yönün doğruysa adımlar yetişir.`,
    ],
    source: {
      text: `Ameller ancak niyetlere göredir ve herkese niyet ettiği şey vardır.`,
      ref: `Buhârî, Bedü'l-Vahy 1; Müslim, İmâre 155`,
    },
    dua: {
      okunus: `Allâhümme innî es'elüke ilmen nâfi'an, ve rizkan tayyiben, ve amelen mütekabbelâ.`,
      ar: `اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا وَرِزْقًا طَيِّبًا وَعَمَلًا مُتَقَبَّلًا`,
      tr: `Allahım! Senden faydalı ilim, temiz rızık ve kabul edilmiş amel isterim.`,
      ref: `İbn Mâce, İkāmet 32`,
    },
    step: {
      title: `Niyetini söyle`,
      desc: `"Bu kırk günü Allah rızası için yürüyeceğim" de. Niyet dille söylenince kalpte netleşir.`,
    },
    question: `Bu yola çıkarken asıl niyetin ne?`,
  },
  {
    day: 6, phase: 'kapi',
    title: `Devesini bulan adam`,
    lead: `Dönüşüne kimse senden çok sevinmiyor.`,
    reading: [
      `Peygamber Efendimiz bir kulun tövbesine Allah'ın ne kadar sevindiğini anlatırken bir tablo çizer. Issız bir çölde bir adamın devesi kaçar; yiyeceği de suyu da devenin sırtındadır. Adam her yeri arar, bulamaz. Sonunda umudunu keser ve ölümü beklemek için bir ağacın gölgesine uzanır.`,
      `Gözünü açtığında deve karşısında durmaktadır, yükü de üzerindedir. Adam yularına yapışır. Sevinci öyle büyüktür ki şaşkınlıktan dili sürçer. Bu insanın yaşayabileceği en büyük sevinçlerden biridir: ölümü beklerken hayatı geri bulmak.`,
      `Ve Peygamber Efendimiz şöyle der: Allah, kulunun tövbesine bu adamın sevincinden daha çok sevinir. Anlatının gücü, sevincin kime ait olduğundadır.`,
      `Bu, geri dönen için kabul etmesi en zor fikirdir: Dönüşünle önce sen değil, O seviniyor. Seni karşılayan bir hesap masası değil, bir sevinç. Utanç değil, karşılanma var.`,
    ],
    source: {
      text: `Allah, kulunun tövbesine, çölde devesini kaybedip sonra onu bulan kimsenin sevincinden daha çok sevinir.`,
      ref: `Buhârî, Deavât 4; Müslim, Tevbe 7`,
    },
    dua: {
      okunus: `Allâhümme ente Rabbî, lâ ilâhe illâ ente, halaktenî ve ene abdük.`,
      ar: `اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ خَلَقْتَنِي وَأَنَا عَبْدُكَ`,
      tr: `Allahım! Sen benim Rabbimsin, senden başka ilah yoktur. Beni sen yarattın, ben senin kulunum.`,
      ref: `Seyyidü'l-İstiğfar'dan — Buhârî, Deavât 2`,
    },
    step: {
      title: `Bugünü utançsız geçir`,
      desc: `Aklına geçmişten bir sahne geldiğinde onunla tartışma; "o kapı kapandı" de ve bugüne dön. Bu bir kaçış değil, bir sınır.`,
    },
    question: `Kendini affetmen neden başkasını affetmenden zor?`,
  },
  {
    day: 7, phase: 'kapi',
    title: `İlk hafta`,
    lead: `Geriye bak — hesap için değil, şükür için.`,
    reading: [
      `Yedi gün önce bu satırların olacağını belki bilmiyordun. Şimdi bir haftalık bir yolun var. Bu hafta kaç günü tam yaptın, kaçını atladın; bugün önemli olan bu değil.`,
      `Önemli olan şu: Bir hafta önce bu yol yoktu, şimdi var. Yoktan var olan her şey gibi bu da korunmayı hak ediyor. Bir fidan düşün; ilk haftasında boyuna bakılmaz, tuttu mu tutmadı mı ona bakılır. Senin fidanın tuttu.`,
      `Kur'an şükür hakkında bir kanun koyar: Şükrederseniz, size olan nimetimi artırırım. Şükür sadece "elhamdülillah" demek değildir; elindekini görmek, onu küçümsememek ve korumaktır. Bu haftayı görmek de bir şükürdür.`,
      `İkinci hafta namazla başlıyor. Korkma; oraya da tek bir adımla giriyoruz.`,
    ],
    source: {
      ayet: adres('14:7'),
    },
    dua: {
      okunus: `Elhamdü lillâhillezî bi ni'metihî tetimmu's-sâlihât.`,
      ar: `الْحَمْدُ لِلَّهِ الَّذِي بِنِعْمَتِهِ تَتِمُّ الصَّالِحَاتُ`,
      tr: `Nimetiyle iyiliklerin tamamlandığı Allah'a hamd olsun.`,
      ref: `İbn Mâce, Edeb 55`,
    },
    step: {
      title: `Bir hafta yaz`,
      desc: `Amel Defteri'ne tek bir cümle yaz: bu hafta senin için ne değişti. Uzun olmasın; bir cümle yeter.`,
    },
    question: `Bu hafta seni en çok ne şaşırttı?`,
  },

  // ──────────────────────── FAZ 2 · TEMEL (8-16) ────────────────────────
  {
    day: 8, phase: 'temel',
    title: `Abdest: bedenin niyeti`,
    lead: `Namazdan önce gelen sessiz hazırlık.`,
    reading: [
      `Abdest sadece bir temizlik değil, bir geçiştir. Ellerini, yüzünü, kollarını yıkarken günün tozunu olduğu kadar dağınıklığını da bırakırsın. Namaza girmeden önce beden niyetini alır, su insanı bir yerden başka bir yere taşır.`,
      `Peygamber Efendimiz, abdest alan kişinin yüzünü yıkadığında gözüyle işlediği hataların, ellerini yıkadığında eliyle işlediklerinin suyla birlikte döküldüğünü anlatır. Yani abdest bir yıkanmadan fazlasıdır; her damla bir şey götürür.`,
      `Sırası basittir: Besmeleyle başlarsın; ellerini yıkar, ağzına ve burnuna su verirsin. Yüzünü yıkar, kollarını dirseklerle birlikte yıkarsın. Başını mesheder, kulaklarını silersin. Son olarak ayaklarını topuklarla birlikte yıkarsın. Unutursan telaşlanma; öğrenmek de yolun parçası.`,
      `Abdestin ardından okunan kısa bir şehadet duası vardır. Onu öğrenmek abdesti bir alışkanlıktan bir ana çevirir.`,
    ],
    source: {
      text: `Temizlik imanın yarısıdır.`,
      ref: `Müslim, Tahâret 1`,
    },
    dua: {
      okunus: `Eşhedü en lâ ilâhe illallâhu vahdehû lâ şerîke leh, ve eşhedü enne Muhammeden abdühû ve rasûlüh.`,
      ar: `أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ`,
      tr: `Şahitlik ederim ki Allah'tan başka ilah yoktur, O tektir, ortağı yoktur; ve şahitlik ederim ki Muhammed O'nun kulu ve elçisidir.`,
      ref: `Abdest sonrası duası — Müslim, Tahâret 17`,
    },
    step: {
      title: `Bir kez abdest al`,
      desc: `Bugün bir kez, acele etmeden abdest al. Namaz kılmayacak olsan bile. Bedenin hafızası kalbinkinden güçlüdür.`,
    },
    question: `Abdest aldığında ne hissettin?`,
  },
  {
    day: 9, phase: 'temel',
    title: `Namaz nedir`,
    lead: `Bir borç değil, günde beş randevu.`,
    reading: [
      `Namazı çoğu zaman bir yükümlülük olarak öğreniriz: kılınması gereken, kılınmazsa borç yazılan bir şey. Bu doğrudur; namaz farzdır. Ama Kur'an onu yalnızca bir emir olarak değil, bir sonuçla da tarif eder: Namaz insanı hayâsızlıktan ve kötülükten alıkoyar.`,
      `Yani namaz sadece ödenen bir borç değil, insanı koruyan bir çerçevedir. Günde beş kez durursun, yönünü hatırlarsın, sonra hayatına dönersin. Aradaki saatler o duraklarla biçimlenir. Bir gemi düşün: Pusulaya günde beş kez bakan kaptan rotadan uzun süre sapmaz.`,
      `Peygamber Efendimiz namazı evin önünden akan bir ırmağa benzetir: Günde beş kez o ırmakta yıkanan birinin üzerinde kir kalır mı? Namaz insanı her gün yeniden yıkar.`,
      `Bu yüzden "kaç vakit kaçırdım" sorusundan önce "bugün hangi vakti tutabilirim" sorusunu sormak daha doğru bir başlangıçtır. Namaz, bugünü ayakta tutmak için gelir.`,
    ],
    source: {
      ayet: adres('29:45'),
    },
    dua: {
      okunus: `Rabbic'alnî mukîme's-salâti ve min zürriyyetî.`,
      ayet: adres('14:40#1-6'),
    },
    step: {
      title: `Vakitleri öğren`,
      desc: `Bulunduğun yerin bugünkü beş vakit saatine bak. Kılmak zorunda değilsin; sadece gün içinde nerede durduklarını gör.`,
    },
    question: `Günün hangi vakti sana en müsait görünüyor?`,
  },
  {
    day: 10, phase: 'temel',
    title: `Tek bir vakitle başla`,
    lead: `Beşi birden değil. Biri.`,
    reading: [
      `Uzun ara vermiş biri "yarından itibaren beş vakit" diye başlarsa çoğu zaman üçüncü günde yorulur. Bu bir irade zayıflığı değil, bir yükleme hatasıdır. Ağır bir yükü bir anda kaldırmaya çalışan kas incinir; aynı yükü parça parça taşıyan ise varır.`,
      `Bunun yerine tek bir vakit seç. Sana en kolay geleni seç; çoğu insan için bu akşam ya da yatsıdır, çünkü günün telaşı bitmiştir. O vakti yerine getirdiğinde günün omurgası kurulmuş olur.`,
      `Diğer vakitler de farzdır ve hedef beş vakittir; burada vazgeçilen bir şey yok, sadece bir sıra var. Bir vakit yerleştiğinde ikincisi kendiliğinden yanına gelir. Sırayı zorla sen kurmazsın; alışkanlık kurar.`,
      `Hz. Mûsâ, Firavun'un karşısına çıkmak gibi ağır bir görev aldığında ilk olarak bunu istedi: Rabbim, gönlüme ferahlık ver, işimi kolaylaştır. Bugün sen de aynı duayla başla.`,
    ],
    source: {
      text: `Kolaylaştırınız, zorlaştırmayınız; müjdeleyiniz, nefret ettirmeyiniz.`,
      ref: `Buhârî, İlim 11; Müslim, Cihâd 6`,
    },
    dua: {
      okunus: `Rabbişrah lî sadrî, ve yessir lî emrî.`,
      ayet: adres('20:25#2-26#3'),
    },
    step: {
      title: `Bir vakti kıl`,
      desc: `Seçtiğin tek vakti bugün kıl. Rekât sayısını ya da duaları tam bilmiyorsan İbadet bölümündeki rehbere bak — bilmemek bir engel değil.`,
    },
    question: `Hangi vakti seçtin ve neden?`,
  },
  {
    day: 11, phase: 'temel',
    title: `Geçmiş vakitler`,
    lead: `Endişeyi bırak, bugünü kur.`,
    reading: [
      `Uzun ara vermiş herkesin aklına aynı soru gelir: "Kılmadığım onca namaz ne olacak?" Bu soru samimidir ve önemlidir. Ama çoğu zaman yanlış zamanda sorulur; henüz bugünün namazı yerine oturmamışken.`,
      `Fıkıhta bunun bir karşılığı vardır: kaza namazı. Vaktinde kılınamayan farz namazlar sonradan kılınabilir. Bu konuda acele etmeden, bir âlime ya da müftülüğe danışarak, kendine uygun bir düzen kurabilirsin. Bu bir ceza değil, bir telafi imkânıdır.`,
      `Ama sıra önemlidir. Bugünün namazını kılabilen kişi geçmişin namazını da zamanla toplar. Bugünü geçmişin ağırlığıyla ezersen ikisi de olmaz. Önce bugünkü vakti sağlamlaştır; kaza, sağlam bir zeminin üstüne kurulur.`,
      `Kur'an şöyle der: Kim zerre ağırlığınca bir hayır işlerse onu görür. Bugün kıldığın tek bir namaz da o zerrelerdendir ve hiçbiri kaybolmaz.`,
    ],
    source: {
      ayet: adres('99:7'),
    },
    dua: {
      okunus: `Rabbenâ lâ tüziğ kulûbenâ ba'de iz hedeytenâ ve heb lenâ min ledünke rahmeh.`,
      ayet: adres('3:8#1-12'),
    },
    step: {
      title: `Endişeyi ertele`,
      desc: `Geçmiş namazlar meselesini bugün düşünme. Bir kâğıda ya da not defterine "sonra" yaz ve kapat. Sıra ona da gelecek.`,
    },
    question: `Geçmişin ağırlığı bugünü ne kadar zorlaştırıyor?`,
  },
  {
    day: 12, phase: 'temel',
    title: `Fâtiha'yı anlamak`,
    lead: `Günde en az kırk kez söylediğin cümleler.`,
    reading: [
      `Fâtiha namazın her rekâtında okunur. Beş vakti farzları ve sünnetleriyle kılan biri onu günde kırk kez okur. Anlamını bilmeden söylenen kırk tekrar ile bilerek söylenen kırk tekrar aynı şey değildir.`,
      `Sûre bir övgüyle başlar: Hamd âlemlerin Rabbine aittir; O Rahmân'dır, Rahîm'dir, din gününün sahibidir. Sonra bir sözleşme gelir: "Yalnız sana kulluk eder, yalnız senden yardım dileriz." Bu cümle sûrenin tam ortasındadır; kul ile Rab arasındaki sözdür.`,
      `Bir kudsî hadiste Allah'ın Fâtiha'yı kendisiyle kulu arasında ikiye böldüğü anlatılır. Kul her âyeti okudukça Allah ona karşılık verir. Yani Fâtiha bir ezber değil, bir konuşmadır.`,
      `Ardından tek bir istek gelir: "Bizi doğru yola ilet." Fâtiha'da istenen tek şey budur; sağlık, rızık ya da güven değil, yön. Çünkü yön doğru olunca gerisi o yolda bulunur.`,
    ],
    source: {
      ayet: adres('1:5-6'),
    },
    dua: {
      okunus: `İhdine's-sırâta'l-müstakîm.`,
      ayet: adres('1:6'),
    },
    step: {
      title: `Mealiyle oku`,
      desc: `Fâtiha'yı bir kez Arapçasıyla, bir kez mealiyle oku. Kur'an bölümünden birinci sûreyi açman yeterli.`,
    },
    question: `Fâtiha'da hangi cümle sana en çok dokundu?`,
  },
  {
    day: 13, phase: 'temel',
    title: `Rükû ve secde`,
    lead: `Bedenin duası.`,
    reading: [
      `Namazda söylenenler kadar yapılanlar da anlam taşır. Kıyamda ayakta durursun, bir kulun huzura çıkışı gibi. Rükûda belin bükülür; bu bir saygı duruşudur. Secdede ise alnın yere değer. İnsanın en değerli yeri, en alçak yere.`,
      `Ve tuhaf olan şu: İnsan en çok eğildiği yerde en çok yükselir. Peygamber Efendimiz, kulun Rabbine en yakın olduğu anın secde anı olduğunu söyler ve orada çokça dua edilmesini ister. Yani secde bir bitiş değil, bir kapıdır.`,
      `Secdede söylenen tesbih de bunu anlatır: "Sübhâne Rabbiye'l-a'lâ", yani en yüce olan Rabbimi tenzih ederim. Sen en aşağıdasın, O en yücedir; arada hiçbir engel yoktur.`,
      `Namazın zor geldiği günlerde bile secde ayrı durur. Bir şey söyleyemiyorsan bile alnını koy. O duruş kendi başına bir cümledir.`,
    ],
    source: {
      text: `Kulun Rabbine en yakın olduğu an secde hâlidir; öyleyse secdede çokça dua edin.`,
      ref: `Müslim, Salât 215`,
    },
    dua: {
      okunus: `Sübhâne Rabbiye'l-a'lâ.`,
      ar: `سُبْحَانَ رَبِّيَ الْأَعْلَى`,
      tr: `En yüce olan Rabbimi tenzih ederim.`,
      ref: `Secde tesbihi — Müslim, Müsâfirîn 203`,
    },
    step: {
      title: `Secdede bir dua`,
      desc: `Bugün namazının bir secdesinde, Arapça bilmesen de kendi dilinle tek bir cümle dua et. Dua için izin istemene gerek yok.`,
    },
    question: `Secdede ne söylemek istedin?`,
  },
  {
    day: 14, phase: 'temel',
    title: `Aklın kaçması normaldir`,
    lead: `Huşû bir yetenek değil, bir yolculuk.`,
    reading: [
      `Namaza duruyorsun ve üç saniye sonra aklın bir yerlere gitmiş: yarınki iş, söylenmiş bir söz, alınacak bir şey. Bu imanının zayıflığı değil; insan zihninin çalışma şekli. Sahâbe de aynı şeyi yaşadı. Osman b. Ebi'l-Âs, Peygamber Efendimize gelip şeytanın namazına ve okuyuşuna karıştığını söyledi.`,
      `Aldığı cevap şuydu: Bu vesvese şeytandandır. Onu hissedince Allah'a sığın ve namazına devam et. Yani çözüm namazı bırakmak değil; dağılınca geri dönmek.`,
      `Bunu bir yürüyüş gibi düşün. Yolda yüz kez gözün etrafa kayabilir; önemli olan her seferinde yine yola bakmandır. Huşû, hiç dağılmamak değil, her dağılışta geri gelebilmektir.`,
      `Huşû bir günde kazanılan bir hâl değil, tekrar tekrar geri dönerek biriken bir hâldir. Her geri dönüş huşûnun kendisidir.`,
    ],
    source: {
      text: `Şeytan namazda insanın aklını dağıtır; ondan Allah'a sığının.`,
      ref: `Müslim, Selâm 68 anlamınca`,
    },
    dua: {
      okunus: `E'ûzü billâhi mine'ş-şeytâni'r-racîm.`,
      ar: `أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ`,
      tr: `Kovulmuş şeytandan Allah'a sığınırım.`,
      ref: `İstiâze — Nahl sûresi 98'deki "Allah'a sığın" emrine uyularak okunur`,
    },
    step: {
      title: `Bir rekâtta kal`,
      desc: `Bugün namazının sadece BİR rekâtında ne dediğine dikkat etmeyi dene. Tamamına değil, birine.`,
    },
    question: `Aklın en çok nereye kaçıyor?`,
  },
  {
    day: 15, phase: 'temel',
    title: `Ezan`,
    lead: `Günde beş kez gelen davet.`,
    reading: [
      `Ezan bir duyuru değil, bir davettir. "Haydi namaza, haydi kurtuluşa" der. Dikkat et: Bir davet varsa, gelmeni bekleyen de vardır. Günde beş kez aynı kapıdan aynı sesle çağrılıyorsun.`,
      `Ezanın ilk cümlesi "Allâhu ekber"dir: Allah en büyüktür. O an ne yapıyorsan, ne düşünüyorsan, ondan daha büyük olan birinin seni çağırdığını hatırlatır. Sonra şehadet gelir, sonra davet, sonra yine tekbir ve tevhid.`,
      `Uzun süre uzak kalmış biri için ezan bazen rahatsız edici gelebilir; çünkü hatırlatır. Ama hatırlatma bir suçlama değildir. Kapının hâlâ açık olduğunu söyleyen bir sestir.`,
      `Ezanı duyduğunda müezzinin söylediklerini tekrar etmek sünnettir. O vakit kılamayacak olsan bile tekrar et. Cevap vermek de bir bağdır.`,
    ],
    source: {
      text: `Ezanı işittiğinizde müezzinin söylediği gibi söyleyin.`,
      ref: `Buhârî, Ezân 7; Müslim, Salât 10`,
    },
    dua: {
      okunus: `Allâhümme Rabbe hâzihi'd-da'veti't-tâmmeti ve's-salâti'l-kâimeh, âti Muhammeden el-vesîlete ve'l-fadîleh.`,
      ar: `اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ وَالصَّلَاةِ الْقَائِمَةِ آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ`,
      tr: `Bu eksiksiz davetin ve kılınacak namazın Rabbi olan Allahım! Muhammed'e vesîleyi ve fazileti ver.`,
      ref: `Ezan duası — Buhârî, Ezân 8`,
    },
    step: {
      title: `Bir ezana cevap ver`,
      desc: `Bugün duyduğun bir ezanda müezzini takip et. Duymuyorsan uygulamadaki vakit bildirimini aç.`,
    },
    question: `Ezanı duyduğunda içinden ne geçiyor?`,
  },
  {
    day: 16, phase: 'temel',
    title: `İki hafta oldu`,
    lead: `Namaz artık bir yer tutuyor.`,
    reading: [
      `On altı gün önce namaz uzak bir kavramdı. Şimdi günün içinde en azından bir yeri var. Belki her gün değil, ama bir yeri var. Bu küçümsenecek bir şey değil.`,
      `Bu aşamada iki tuzak vardır. Birincisi hızlanmak: "Artık beşe geçebilirim" deyip birkaç günde tükenmek. İkincisi yavaşlamak: Bir gün atlayınca "demek ki olmuyor" deyip bırakmak. İkisi de aynı yere çıkar.`,
      `İkisinin de panzehiri aynıdır: bugüne bakmak. Peygamber Efendimiz, çocuğunun kabri başında ağlayan bir kadına "sabırlı ol" demişti. Kadın onu tanımadan sert karşılık verdi. Sonra kim olduğunu öğrenip özür dilemeye geldiğinde şu cevabı aldı: Asıl sabır, ilk sarsıntı anındadır. Bir gün atladığında, o ilk anda yeniden başlamak sabrın ta kendisidir.`,
      `Yarının kararını yarın verirsin. Bugün, bugünün vaktini koru.`,
    ],
    source: {
      text: `Sabır, ilk sarsıntı anındadır.`,
      ref: `Buhârî, Cenâiz 32; Müslim, Cenâiz 15`,
    },
    dua: {
      okunus: `Yâ mukallibe'l-kulûb, sebbit kalbî alâ dînik.`,
      ar: `يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَى دِينِكَ`,
      tr: `Ey kalpleri evirip çeviren! Kalbimi dinin üzere sabit kıl.`,
      ref: `Tirmizî, Deavât 89`,
    },
    step: {
      title: `İkinci vakit`,
      desc: `Yerleşen vaktinin yanına ikinci bir vakit eklemeyi düşün. Hazır değilsen ekleme — bu bir teklif, emir değil.`,
    },
    question: `İkinci vakti eklemeye hazır mısın, yoksa birinciyi sağlamlaştırmak mı gerekiyor?`,
  },

  // ───────────────────────── FAZ 3 · BAĞ (17-26) ─────────────────────────
  {
    day: 17, phase: 'bag',
    title: `Kur'an'la yeniden tanışmak`,
    lead: `Onu okumak için âlim olmak gerekmiyor.`,
    reading: [
      `Kur'an'dan uzak kalanların çoğu onu bir uzmanlık alanı sanır: önce Arapça, sonra tefsir, sonra usul... Ama Kur'an kendisi hakkında şöyle der: Biz onu öğüt alınsın diye kolaylaştırdık; öğüt alan yok mu? Bu soru Kamer sûresinde dört kez tekrarlanır, sanki kapı tekrar tekrar çalınır.`,
      `Kolaylaştırılmış bir kitabı zorlaştıran biz oluruz. Bir sayfa aç, bir sayfa oku. Anlamadığın yerler olacak; olsun. Anladığın tek bir cümle bile o günü değiştirebilir.`,
      `Kur'an ilk indiğinde onu dinleyenlerin çoğu âlim değildi. Çobanlar, tüccarlar, köleler, çocuklar vardı. Kitap onlara indi ve onları değiştirdi. Bugün de aynı kitap aynı şekilde konuşuyor.`,
      `Bugünden itibaren Kur'an bu yolun sabit parçası. Ama yine aynı ölçüyle: az ama devamlı.`,
    ],
    source: {
      ayet: adres('54:17'),
    },
    dua: {
      okunus: `Allâhümme'c'ali'l-Kur'âne rabî'a kalbî ve nûra sadrî.`,
      ar: `اللَّهُمَّ اجْعَلِ الْقُرْآنَ رَبِيعَ قَلْبِي وَنُورَ صَدْرِي`,
      tr: `Allahım! Kur'an'ı kalbimin baharı ve göğsümün nuru kıl.`,
      ref: `Ahmed b. Hanbel, Müsned I, 391`,
    },
    step: {
      title: `Bir sayfa aç`,
      desc: `Kur'an bölümünden herhangi bir sûreyi aç ve mealinden birkaç âyet oku. Baştan başlamak zorunda değilsin.`,
    },
    question: `Okuduğun âyetlerden hangisi aklında kaldı?`,
  },
  {
    day: 18, phase: 'bag',
    title: `Harfleri bilmiyorsan`,
    lead: `Zorlanarak okuyana iki kat karşılık var.`,
    reading: [
      `Bazı insanlar Kur'an'a hiç yaklaşmaz, çünkü harfleri bilmez ve bundan utanır. Bu utanç, bir hadiste açıkça karşılanmıştır.`,
      `Peygamber Efendimiz, Kur'an'ı güzel ve akıcı okuyanın kıymetli ve itaatkâr meleklerle beraber olduğunu söyler. Sonra ekler: Kur'an'ı zorlanarak, kekeleyerek okuyan kişiye ise iki kat ecir vardır. Biri okuyuşun, biri zorluğun ecri. Zorluk bir eksiklik değil, bir karşılık sebebidir.`,
      `Sahâbe arasında okuma yazma bilmeyenler çoktu ve birçoğu Kur'an'ı ilerleyen yaşlarında öğrendi. Öğrenmenin yaşı yoktur; sadece bir başlangıç günü vardır.`,
      `Elif Ba öğrenmek de yaşa bağlı değildir. Günde birkaç dakika, birkaç hafta içinde harfleri tanıtır. Bugün o başlangıç günü olabilir.`,
    ],
    source: {
      text: `Kur'an'ı zorlanarak, kekeleyerek okuyan kimseye iki kat ecir vardır.`,
      ref: `Buhârî, Tefsîr 80; Müslim, Müsâfirîn 244`,
    },
    dua: {
      okunus: `Rabbi zidnî ilmâ.`,
      ayet: adres('20:114#15-17'),
    },
    step: {
      title: `Bir harf öğren`,
      desc: `Elif Ba bölümünü aç ve bir dersi bitir. Harfleri biliyorsan bir sayfa yüzünden okumayı dene.`,
    },
    question: `Öğrenmekten seni alıkoyan şey neydi?`,
  },
  {
    day: 19, phase: 'bag',
    title: `Yedi âyet`,
    lead: `Fâtiha, sana verilen tekrarlanan yedidir.`,
    reading: [
      `Kur'an, Fâtiha'yı "tekrarlanan yedi âyet" diye anar ve onu büyük Kur'an'ın yanında ayrıca zikreder: Sana tekrarlanan yediyi ve yüce Kur'an'ı verdik. Yedi âyetlik bir sûrenin bu kadar öne çıkması tesadüf değil.`,
      `Çünkü Fâtiha bir özettir: hamd, rahmet, hesap günü, kulluk, yardım dileme ve yön isteği. İnsanın Rabbiyle kurabileceği ilişkinin tamamı yedi cümlede toplanır. Bu yüzden ona "Ümmü'l-Kur'an", yani Kur'an'ın anası da denir.`,
      `Bir hadiste Fâtiha'nın, ne Tevrat'ta ne İncil'de ne de Kur'an'ın geri kalanında bir benzeri olmayan sûre olduğu bildirilir. Her gün dilinden geçen yedi âyet, aslında elinin altındaki en büyük hazinelerden biri.`,
      `Ezberinde yoksa bugün başla; yedi âyet bir haftaya rahatça sığar. Ezberindeyse bugün onu bir kez de anlamını düşünerek oku.`,
    ],
    source: {
      ayet: adres('15:87'),
    },
    dua: {
      okunus: `Elhamdü lillâhi Rabbi'l-âlemîn.`,
      ayet: adres('1:2'),
    },
    step: {
      title: `Fâtiha'yı tekrarla`,
      desc: `Ezber bölümünden Fâtiha'yı çalış. Biliyorsan bir kez mealine bakarak oku.`,
    },
    question: `Fâtiha'yı ezbere biliyor musun — emin misin?`,
  },
  {
    day: 20, phase: 'bag',
    title: `İhlâs sûresi`,
    lead: `Dört âyet, Kur'an'ın üçte biri.`,
    reading: [
      `İhlâs sûresi dört âyettir ve Allah'ın kim olduğunu anlatır: O birdir. Her şey O'na muhtaçtır, O hiçbir şeye muhtaç değildir. Doğurmamış ve doğmamıştır. Hiçbir şey O'nun dengi değildir.`,
      `Peygamber Efendimiz bu sûrenin Kur'an'ın üçte birine denk olduğunu söyler. Âlimlerin bir açıklamasına göre bunun sebebi şudur: Kur'an'ın ana konuları tevhid, hükümler ve kıssalardır; İhlâs ise tevhidin özüdür.`,
      `Sahâbeden biri namazlarında her seferinde bu sûreyi okurdu. Sebebi sorulduğunda "Çünkü o Rahmân'ın sıfatıdır, onu okumayı seviyorum" dedi. Peygamber Efendimiz de şöyle buyurdu: Ona haber verin, Allah da onu seviyor.`,
      `Kısa olması onu kolay kılar, içeriği onu ağır kılar. Namazda Fâtiha'dan sonra okunabilecek en sağlam başlangıçtır.`,
    ],
    source: {
      text: `İhlâs sûresi Kur'an'ın üçte birine denktir.`,
      ref: `Buhârî, Fedâilü'l-Kur'ân 13; Müslim, Müsâfirîn 259`,
    },
    dua: {
      okunus: `Kul hüvallâhü ehad.`,
      ayet: adres('112:1'),
    },
    step: {
      title: `İhlâs'ı ezberle`,
      desc: `Ezber bölümünden İhlâs sûresini çalış. Dört âyet, bir oturuşta yerleşir.`,
    },
    question: `Namazda hangi sûreyi okuyabiliyorsun?`,
  },
  {
    day: 21, phase: 'bag',
    title: `Meal okumak da Kur'an'la olmaktır`,
    lead: `Anlamadan geçmek yerine anlayarak durmak.`,
    reading: [
      `Kur'an'ın Arapça metnini okumak başlı başına bir ibadettir; anlamını bilmesen bile her harfi bir iyiliktir. Ama Kur'an kendi iniş sebebini de söyler: Âyetleri üzerinde düşünsünler ve akıl sahipleri öğüt alsınlar diye indirildi.`,
      `Düşünmek için anlamak gerekir. Bu yüzden meal okumak Arapça okumanın rakibi değil, tamamlayıcısıdır. Biri dili, öbürü kalbi besler. İkisini birlikte yapabilenler en çok yol alanlardır.`,
      `Bir mektup düşün. Sevdiğin birinden gelmiş ama bilmediğin bir dilde. Sesli okumak seni ona bağlar, ama ne dediğini öğrenmek istersin. Kur'an da böyle bir mektuptur.`,
      `Bir sayfayı yüzünden oku, sonra aynı sayfanın mealini oku. Aynı metin iki kez, iki farklı kapıdan içeri girer.`,
    ],
    source: {
      ayet: adres('38:29'),
    },
    dua: {
      okunus: `Rabbenâ âtinâ min ledünke rahmeten ve heyyi' lenâ min emrinâ raşedâ.`,
      ayet: adres('18:10#7-16'),
      ek: `Ashâb-ı Kehf'in duası`,
    },
    step: {
      title: `Bir sayfa, iki kez`,
      desc: `Seçtiğin bir sayfayı önce yüzünden (ya da sadece mealinden) oku, sonra üzerinde bir dakika dur.`,
    },
    question: `Bugün okuduğun âyet sana neyi sordu?`,
  },
  {
    day: 22, phase: 'bag',
    title: `Zikir`,
    lead: `Dilin en ucuz, kalbin en pahalı işi.`,
    reading: [
      `Zikir, Allah'ı anmaktır. Belirli bir vakit, belirli bir yer gerektirmez. Yolda, işte, sırada beklerken, yatağa uzanmışken yapılabilir. Kur'an akıl sahiplerini "ayaktayken, otururken ve yanları üzerine yatarken Allah'ı ananlar" diye tarif eder.`,
      `Kur'an zikrin sonucunu da açıkça söyler: Bilesiniz ki kalpler ancak Allah'ı anmakla huzur bulur. Bu bir vaat olduğu kadar bir tariftir. Huzursuzluğun kaynağı çoğu zaman kalbin boş kalmasıdır; boş kalan kalp her sese açılır.`,
      `Peygamber Efendimiz Rabbini anan ile anmayanı, diri ile ölüye benzetir. Zikir kalbin nefes almasıdır.`,
      `Geri dönen biri için zikir en erişilebilir ibadettir; çünkü ne bilgi ister ne hazırlık. Sadece dil ve niyet yeter.`,
    ],
    source: {
      ayet: adres('13:28'),
    },
    dua: {
      okunus: `Lâ ilâhe illallâhu vahdehû lâ şerîke leh.`,
      ar: `لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ`,
      tr: `Allah'tan başka ilah yoktur; O tektir, ortağı yoktur.`,
      ref: `Buhârî, Deavât 64`,
    },
    step: {
      title: `Otuz üç kez`,
      desc: `Tesbihat bölümünü aç, herhangi bir zikri otuz üç kez çek. Yürürken de olur.`,
    },
    question: `Zikir çekerken zihnin nasıldı?`,
  },
  {
    day: 23, phase: 'bag',
    title: `Ağır basan iki kelime`,
    lead: `Sübhânallâhi ve bihamdihî.`,
    reading: [
      `Peygamber Efendimiz iki cümleden bahseder: dile hafif, mizanda ağır, Rahmân'a sevimli. Bu cümleler şunlardır: "Sübhânallâhi ve bihamdihî, sübhânallâhi'l-azîm." İmam Buhârî, koca hadis kitabını bu hadisle bitirir.`,
      `Anlamı şudur: Allah'ı hamdiyle birlikte tenzih ederim; yüce Allah'ı tenzih ederim. Yani O'nu her türlü eksiklikten uzak tutarım ve aynı anda O'na şükrederim. İki kelimede hem tanıma hem teşekkür vardır.`,
      `Mizan, âhirette amellerin tartıldığı terazidir. Dilde birkaç saniye süren bir söz, o terazide ağır gelir. Bu, Allah'ın küçük emeğe büyük karşılık veren cömertliğinin bir işaretidir.`,
      `Bu cümlenin gücü uzunluğunda değil, sürekliliğindedir. Günde yüz kez söylemek sadece birkaç dakika sürer.`,
    ],
    source: {
      text: `Dile hafif, mizanda ağır, Rahmân'a sevimli iki cümle: Sübhânallâhi ve bihamdihî, sübhânallâhi'l-azîm.`,
      ref: `Buhârî, Deavât 65; Müslim, Zikir 31`,
    },
    dua: {
      okunus: `Sübhânallâhi ve bihamdihî, sübhânallâhi'l-azîm.`,
      ar: `سُبْحَانَ اللَّهِ وَبِحَمْدِهِ سُبْحَانَ اللَّهِ الْعَظِيمِ`,
      tr: `Allah'ı hamdiyle tenzih ederim; yüce Allah'ı tenzih ederim.`,
      ref: `Buhârî, Deavât 65`,
    },
    step: {
      title: `Yüz kez`,
      desc: `Bu cümleyi gün içinde yüze tamamla. Tek seferde olmak zorunda değil.`,
    },
    question: `Gün içinde bunu nerelerde söyleyebildin?`,
  },
  {
    day: 24, phase: 'bag',
    title: `İstiğfar`,
    lead: `Kapalı görünen kapıları açan söz.`,
    reading: [
      `Hz. Nûh kavmini yıllarca davet etti ve onlara istiğfarı öğretti: Rabbinizden bağışlanma dileyin, çünkü O çok bağışlayıcıdır. Ardından şaşırtıcı bir liste saydı: gökten bol yağmur, mal ve evlat, bahçeler ve ırmaklar.`,
      `Yani istiğfar sadece günahı silmez; sıkışmış hayatı da açar. Hasan-ı Basrî'ye kuraklıktan, yoksulluktan, çocuksuzluktan şikâyet eden herkese "istiğfar et" dediği, sebebi sorulunca da bu âyetleri okuduğu anlatılır.`,
      `Peygamber Efendimiz günde yetmiş defadan fazla Allah'tan bağışlanma dilediğini ve O'na yöneldiğini söyler. Böyle biri bunu yapıyorsa, istiğfar bir ceza değil, bir hâldir; kulun Rabbine her an dönük durmasıdır.`,
      `"Estağfirullah" demek, "Rabbim, ben buradayım, sana dönüyorum" demektir. Bugün bunu yüz kez söyle.`,
    ],
    source: {
      ayet: adres('71:10-12'),
    },
    dua: {
      okunus: `Rabbiğfir lî ve tüb aleyye, inneke ente't-Tevvâbü'r-Rahîm.`,
      ar: `رَبِّ اغْفِرْ لِي وَتُبْ عَلَيَّ إِنَّكَ أَنْتَ التَّوَّابُ الرَّحِيمُ`,
      tr: `Rabbim! Beni bağışla ve tövbemi kabul et. Şüphesiz sen tövbeleri çokça kabul eden, çok merhamet edensin.`,
      ref: `Ebû Dâvûd, Vitr 26`,
    },
    step: {
      title: `Yüz istiğfar`,
      desc: `Gün içinde yüz kez istiğfar et. Sayacı Tesbihat bölümünden kullanabilirsin.`,
    },
    question: `İstiğfar ederken aklına ilk ne geldi?`,
  },
  {
    day: 25, phase: 'bag',
    title: `Salavât`,
    lead: `Karşılığı peşin olan tek dua.`,
    reading: [
      `Kur'an'da eşsiz bir âyet vardır: Allah ve melekleri Peygambere salât ederler. Ey iman edenler, siz de ona salât edin ve tam bir teslimiyetle selam verin. Bu, kulun tek başına yaptığı bir iş değildir; Allah'ın ve meleklerin yaptığı bir işe katılmaktır.`,
      `Salavâtın karşılığı gecikmez. Peygamber Efendimiz, kendisine bir kez salavât getirene Allah'ın on kez rahmet ettiğini bildirir. Bir verip on almak gibi.`,
      `Salavât aynı zamanda bir vefadır. Bize bu dini ulaştırmak için zorluklara katlanan, ümmeti için gecelerce dua eden birine teşekkürdür.`,
      `Söylemesi kısadır: "Allâhümme salli alâ Muhammed." Zor günlerde dilin en kolay tutunduğu cümledir.`,
    ],
    source: {
      ayet: adres('33:56'),
    },
    dua: {
      okunus: `Allâhümme salli alâ Muhammedin ve alâ âli Muhammed.`,
      ar: `اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ`,
      tr: `Allahım! Muhammed'e ve Muhammed'in ailesine rahmet et.`,
      ref: `Buhârî, Enbiyâ 10`,
    },
    step: {
      title: `Kırk salavât`,
      desc: `Gün içinde kırk kez salavât getir. Cuma günüyse sayıyı artır.`,
    },
    question: `Salavât getirirken ne hissediyorsun?`,
  },
  {
    day: 26, phase: 'bag',
    title: `Yirmi altı gün`,
    lead: `Bağ kuruldu — şimdi karakter.`,
    reading: [
      `Buraya kadar üç şey yaptın: Kapıdan girdin, namazla bir temel kurdun, Kur'an ve zikirle bir bağ örmeye başladın. Bu, yirmi altı gün önce hayal bile edilmeyen bir yol.`,
      `Bundan sonraki bölüm farklı, çünkü ölçüsü artık yalnız sen değilsin. İbadetin gerçek imtihanı seccadede değil, insanlar arasında görülür: evde, işte, trafikte, bir tartışmanın ortasında.`,
      `Peygamber Efendimiz kendisinin güzel ahlakı tamamlamak için gönderildiğini söyler ve en hayırlımızın ahlakı en güzel olanımız olduğunu bildirir. Ahlak dinin süsü değil, meyvesidir.`,
      `Namaz kötülükten alıkoyuyorsa, kılan kişinin dilinde ve elinde bir fark oluşmalı. Önümüzdeki sekiz gün bunu konuşacağız.`,
    ],
    source: {
      text: `Sizin en hayırlınız ahlâkı en güzel olanınızdır.`,
      ref: `Buhârî, Menâkıb 23; Müslim, Fedâil 68`,
    },
    dua: {
      okunus: `Allâhümme'hdinî li ahseni'l-ahlâk, lâ yehdî li ahsenihâ illâ ent.`,
      ar: `اللَّهُمَّ اهْدِنِي لِأَحْسَنِ الْأَخْلَاقِ لَا يَهْدِي لِأَحْسَنِهَا إِلَّا أَنْتَ`,
      tr: `Allahım! Beni ahlâkın en güzeline ilet; ona senden başkası iletemez.`,
      ref: `Müslim, Müsâfirîn 201`,
    },
    step: {
      title: `Bir söz ver`,
      desc: `Önümüzdeki hafta için tek bir ahlâkî hedef belirle — dilini tutmak, birini aramak, bir borcu ödemek gibi.`,
    },
    question: `İbadetin senin davranışında ne değiştirdi?`,
  },

  // ──────────────────────── FAZ 4 · AHLAK (27-34) ────────────────────────
  {
    day: 27, phase: 'ahlak',
    title: `Namaz insanı değiştirir`,
    lead: `Değiştirmiyorsa soru sormak gerekir.`,
    reading: [
      `Kur'an namazı bir sonuçla tarif eder: hayâsızlıktan ve kötülükten alıkoyar. Bu bir ölçüdür. Kılınan namaz insanın dilinde, elinde ve öfkesinde bir iz bırakmalıdır.`,
      `Selef âlimlerinden bazıları bu âyeti şöyle açıklardı: Namazın seni kötülükten alıkoymuyorsa, namazına bak. Sert bir cümle gibi görünse de suçlayıcı değildir; bir teşhis davetidir. Namazı bırakmak değil, onu derinleştirmek gerekir.`,
      `Âyetin devamında şu cümle vardır: Allah'ı anmak elbette en büyüktür. Namazın özü de budur; Allah'ı anmak. Namazda anılan Allah, namazdan sonra da anılınca davranış değişir.`,
      `Bugünden itibaren ölçüyü kaç rekât kıldığında değil, kıldıktan sonra nasıl davrandığında ara.`,
    ],
    source: {
      ayet: adres('29:45'),
    },
    dua: {
      okunus: `Allâhümme âti nefsî takvâhâ, ve zekkihâ ente hayru men zekkâhâ, ente veliyyühâ ve mevlâhâ.`,
      ar: `اللَّهُمَّ آتِ نَفْسِي تَقْوَاهَا وَزَكِّهَا أَنْتَ خَيْرُ مَنْ زَكَّاهَا أَنْتَ وَلِيُّهَا وَمَوْلَاهَا`,
      tr: `Allahım! Nefsime takvasını ver; onu arındır, sen onu arındıranların en hayırlısısın. Onun velisi ve mevlâsı sensin.`,
      ref: `Müslim, Zikir 73`,
    },
    step: {
      title: `Bir davranışı seç`,
      desc: `Bugün bırakmak istediğin küçük bir davranış belirle — bir söz, bir alışkanlık. Bugünlük bırak; yarını yarın konuşuruz.`,
    },
    question: `Namaz seni bugün neyden alıkoydu?`,
  },
  {
    day: 28, phase: 'ahlak',
    title: `Dil`,
    lead: `En çok günahı en küçük organ işler.`,
    reading: [
      `Peygamber Efendimiz iman ile dil arasında doğrudan bir bağ kurar: Allah'a ve âhiret gününe iman eden ya hayır söylesin ya da sussun. Üçüncü bir seçenek verilmemiştir.`,
      `Gıybet, yalan, alay, kırıcı şaka... Bunların hiçbiri küçük değildir, çünkü hepsi başkasında iz bırakır. Kur'an gıybeti ölmüş kardeşinin etini yemeye benzetir; insanın tiksinerek uzak duracağı bir tablo.`,
      `Muâz b. Cebel'e İslam'ın temellerini anlatan Peygamber Efendimiz, sonunda kendi dilini tutup "Şunu koru" dedi. Muâz şaşırınca da insanları en çok dillerinin ürettiği şeylerin yüzüstü düşürdüğünü söyledi. Dil küçüktür ama taşıdığı yük büyüktür.`,
      `Susmak bir eksiklik değil, bir tercihtir. Bugün bir defa, söylemek üzere olduğun bir sözü yut. O sessizlik de bir ibadettir.`,
    ],
    source: {
      text: `Kim Allah'a ve âhiret gününe iman ediyorsa ya hayır söylesin ya sussun.`,
      ref: `Buhârî, Rikāk 23; Müslim, Îmân 74`,
    },
    dua: {
      okunus: `Allâhümme innî e'ûzü bike min şerri sem'î, ve min şerri basarî, ve min şerri lisânî.`,
      ar: `اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ شَرِّ سَمْعِي وَمِنْ شَرِّ بَصَرِي وَمِنْ شَرِّ لِسَانِي`,
      tr: `Allahım! Kulağımın, gözümün ve dilimin şerrinden sana sığınırım.`,
      ref: `Ebû Dâvûd, Vitr 32`,
    },
    step: {
      title: `Bir gıybeti kes`,
      desc: `Bugün bir konuşma gıybete dönerse ya konuyu değiştir ya da sus. Kimseyi uyarmana gerek yok.`,
    },
    question: `Bugün söylemediğin şey neydi?`,
  },
  {
    day: 29, phase: 'ahlak',
    title: `Anne baba`,
    lead: `Kapının en yakın olduğu yer.`,
    reading: [
      `Kur'an Allah'a kulluk emrinin hemen ardından anne babaya iyiliği getirir: Rabbin, kendisinden başkasına ibadet etmemenizi ve anne babaya iyilik etmenizi emretti. İki emrin yan yana gelmesi tesadüf değildir.`,
      `Âyet çok ince bir sınır çizer: Onlar yanında yaşlanırsa onlara "öf" bile deme. Öfke değil, bir iç çekiş, bir bıkkınlık sesi bile yasaklanmıştır. Ardından onlara karşı merhametle tevazu kanadını germek istenir; bir kuşun yavrusunu kanatlarının altına alması gibi.`,
      `Ve sonra şu dua öğretilir: Rabbim, onlar beni küçükken nasıl büyüttülerse sen de onlara öyle merhamet et. Bir zamanlar seni taşıyanlar için şimdi sen el açarsın.`,
      `Uzak kalan biri için anne babaya dönmek, çoğu zaman Allah'a dönmenin en somut hâlidir. Hayattalarsa bir telefon, değillerse bir dua yeter.`,
    ],
    source: {
      ayet: adres('17:23'),
    },
    dua: {
      okunus: `Rabbirhamhümâ kemâ rabbeyânî sağîrâ.`,
      ayet: adres('17:24#8-12'),
    },
    step: {
      title: `Ara ya da dua et`,
      desc: `Anne baban hayattaysa bugün birini ara. Değillerse yukarıdaki duayı onlar için oku.`,
    },
    question: `En son ne zaman sadece hâl hatır sormak için aradın?`,
  },
  {
    day: 30, phase: 'ahlak',
    title: `Komşu`,
    lead: `İmanın en yakındaki sınavı.`,
    reading: [
      `Peygamber Efendimiz, Cebrâil'in komşu hakkını o kadar çok tavsiye ettiğini söyler ki, neredeyse komşuyu komşuya mirasçı kılacağını zannettiğini belirtir. Bu cümle, komşuluğun İslam'daki yerini gösterir.`,
      `Komşu hakkı zarar vermemekle başlar, iyilik etmekle devam eder. Peygamber Efendimiz, komşusu kendisinin kötülüğünden emin olmayan kişinin gerçek anlamda iman etmiş olmayacağını söyler. Gürültü, dedikodu, kayıtsızlık; hepsi bu hakkın içindedir.`,
      `Bir başka hadiste çorba pişirildiğinde suyunun biraz çoğaltılması ve komşuya da verilmesi tavsiye edilir. Komşuluk büyük fedakârlıklardan çok, küçük paylaşımlarla kurulur.`,
      `İbadet insanı yalnızlaştırmaz; en yakınındaki kapıyla ilişkisini düzeltir.`,
    ],
    source: {
      text: `Cebrail bana komşu hakkında o kadar çok tavsiyede bulundu ki, neredeyse komşuyu komşuya mirasçı kılacak sandım.`,
      ref: `Buhârî, Edeb 28; Müslim, Birr 140`,
    },
    dua: {
      okunus: `Allâhümme ahsin âkıbetenâ fi'l-umûri küllihâ.`,
      ar: `اللَّهُمَّ أَحْسِنْ عَاقِبَتَنَا فِي الْأُمُورِ كُلِّهَا`,
      tr: `Allahım! Bütün işlerimizin sonunu hayırlı eyle.`,
      ref: `Ahmed b. Hanbel, Müsned IV, 181`,
    },
    step: {
      title: `Bir selam`,
      desc: `Bugün bir komşuna selam ver ya da uzun süredir konuşmadığın birine kısa bir mesaj at.`,
    },
    question: `Komşularından kaçının adını biliyorsun?`,
  },
  {
    day: 31, phase: 'ahlak',
    title: `Helal lokma`,
    lead: `Duanın önündeki en sessiz engel.`,
    reading: [
      `Kur'an insanlara "yeryüzündeki helal ve temiz şeylerden yiyin" der. Emir sadece "yiyin" değildir; "helal ve temiz olandan" diye bir kayıt vardır.`,
      `Peygamber Efendimiz uzun bir yolculuğa çıkmış, saçı başı dağınık, toza toprağa bulanmış bir adamı anlatır. Adam ellerini göğe kaldırıp "Yâ Rab, yâ Rab" diye yalvarır. Sonra Peygamber Efendimiz sorar: Yediği haram, içtiği haram, giydiği haram, haramla beslenmiş; böyle birinin duası nasıl kabul edilsin?`,
      `Bu söz korkutmak için değil, duanın yolunu açmak için söylenmiştir. Kazanç ile dua arasında bir bağ vardır. Temiz kazanç, duanın önündeki yolu temizler.`,
      `Kazancına bakmak ibadetin bir parçasıdır. Mükemmel olmak zorunda değilsin; bakmaya başlamak yeter.`,
    ],
    source: {
      ayet: adres('2:168'),
    },
    dua: {
      okunus: `Allâhümme'kfinî bi halâlike an harâmik, ve ağninî bi fadlike ammen sivâk.`,
      ar: `اللَّهُمَّ اكْفِنِي بِحَلَالِكَ عَنْ حَرَامِكَ وَأَغْنِنِي بِفَضْلِكَ عَمَّنْ سِوَاكَ`,
      tr: `Allahım! Helâlinle yetindirip haramına muhtaç etme; lütfunla senden başkasına muhtaç bırakma.`,
      ref: `Tirmizî, Deavât 110`,
    },
    step: {
      title: `Bir kalemi gözden geçir`,
      desc: `Gelirinin ya da harcamanın bir kalemine bak; şüpheli bir yer varsa not al. Bugün değiştirmek zorunda değilsin, görmen yeter.`,
    },
    question: `Kazancında rahat olmadığın bir yer var mı?`,
  },
  {
    day: 32, phase: 'ahlak',
    title: `Öfke`,
    lead: `Bir adam üç kez sordu, cevap hep aynıydı.`,
    reading: [
      `Bir adam Peygamber Efendimize gelip "Bana tavsiyede bulun" dedi. Peygamber Efendimiz "Öfkelenme" buyurdu. Adam isteğini birkaç kez tekrarladı; her seferinde aynı cevabı aldı: Öfkelenme.`,
      `Çünkü öfke tek bir kusur değil, bir kapıdır. Dil oradan kayar, el oradan kalkar, bağ oradan kopar. Öfkeyi tutan çok şeyi tutmuş olur.`,
      `Bir gün iki adam Peygamber Efendimizin yanında tartışıyordu; birinin yüzü öfkeden kızarmıştı. Peygamber Efendimiz, onun bir söz söylese öfkesinin geçeceğini belirtti: "E'ûzü billâhi mine'ş-şeytâni'r-racîm." Öfkeye karşı ilk ilaç, Allah'a sığınmaktır.`,
      `Peygamber Efendimiz güçlülüğü de yeniden tanımlar: Güçlü olan güreşte rakibini yenen değil, öfke anında kendine hâkim olandır.`,
    ],
    source: {
      text: `Pehlivan, güreşte rakibini yenen değildir; asıl pehlivan öfke anında kendine hâkim olandır.`,
      ref: `Buhârî, Edeb 76; Müslim, Birr 107`,
    },
    dua: {
      okunus: `E'ûzü billâhi mine'ş-şeytâni'r-racîm.`,
      ar: `أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ`,
      tr: `Kovulmuş şeytandan Allah'a sığınırım.`,
      ref: `Öfke anında okunması tavsiye edilmiştir — Buhârî, Edeb 76`,
    },
    step: {
      title: `Üç saniye`,
      desc: `Bugün öfkelendiğin ilk anda üç saniye bekle ve eûzü çek. Sonra istediğini söyle. Genellikle söyleyeceğin değişir.`,
    },
    question: `Öfken en çok kime zarar veriyor?`,
  },
  {
    day: 33, phase: 'ahlak',
    title: `Affetmek`,
    lead: `Sana yapılanı bırakmak, sana yapılacak için.`,
    reading: [
      `Hz. Âişe'ye iftira atıldığında, iftirayı yayanlardan biri Hz. Ebû Bekir'in akrabası Mistah'tı. Hz. Ebû Bekir ona yıllardır geçimini sağlayacak kadar yardım ediyordu. Kızına yapılan bu haksızlıktan sonra, bir daha ona yardım etmeyeceğine yemin etti.`,
      `Bunun üzerine bir âyet indi: Faziletli ve imkân sahibi olanlar akrabalarına vermeyeceklerine yemin etmesinler; affetsinler, hoş görsünler. Allah'ın sizi bağışlamasını sevmez misiniz? Hz. Ebû Bekir âyeti duyunca "Elbette, Allah'ın beni bağışlamasını severim" dedi ve yardımı yeniden başlattı.`,
      `Bu soru bütün affetme meselesini tek cümlede toplar. Affetmek, karşındakine yapılan bir iyilik olmadan önce, kendi bağışlanma isteğinle tutarlı olmaktır. Bağışlanmak isteyen bağışlar.`,
      `Affetmek unutmak değildir; hesabı Allah'a bırakmaktır. Bu ikisi karıştırıldığı için affetmek imkânsız görünür. Hatırlayabilirsin, ama artık taşımazsın.`,
    ],
    source: {
      ayet: adres('24:22'),
    },
    dua: {
      okunus: `Allâhümme inneke afüvvün tuhibbü'l-afve fa'fu annî.`,
      ar: `اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي`,
      tr: `Allahım! Sen çok affedicisin, affetmeyi seversin; beni de affet.`,
      ref: `Tirmizî, Deavât 84`,
    },
    step: {
      title: `Bir hesabı kapat`,
      desc: `İçinde tuttuğun bir kırgınlığı bugün "bıraktım" diyerek kapat. Karşı tarafa haber vermene gerek yok.`,
    },
    question: `Kimi affetmek en zoru?`,
  },
  {
    day: 34, phase: 'ahlak',
    title: `Sadaka`,
    lead: `Gülümsemen bile sayılır.`,
    reading: [
      `Sadaka denince akla para gelir ve eli dar olan kendini bu kapının dışında hisseder. Peygamber Efendimiz bu kapıyı genişletir: Kardeşine gülümsemen bir sadakadır.`,
      `Aynı hadiste iyiliği emretmek, kötülükten sakındırmak, yolunu kaybetmiş birine yol göstermek, yoldan taş, diken, kemik gibi bir engeli kaldırmak, kendi kovandan kardeşinin kovasına su boşaltmak da sadaka sayılır. Yani sadaka bir servet işi değil, bir yöneliş işidir.`,
      `Hz. İbrâhîm ile oğlu İsmâil Kâbe'nin temellerini yükseltirken şöyle dua ettiler: Rabbimiz, bizden kabul et. Dünyanın en büyük işlerinden birini yaparken bile istedikleri tek şey kabuldü. Sadakanın büyüğü küçüğü yoktur; kabul edileni vardır.`,
      `Her gün bir sadaka kalbi katılıktan korur. En küçük olanından başla.`,
    ],
    source: {
      text: `Kardeşine gülümsemen senin için bir sadakadır.`,
      ref: `Tirmizî, Birr 36`,
    },
    dua: {
      okunus: `Rabbenâ tekabbel minnâ, inneke ente's-Semî'u'l-Alîm.`,
      ayet: adres('2:127#8-14'),
      ek: `Hz. İbrâhîm ile Hz. İsmâil'in duası`,
    },
    step: {
      title: `Bir sadaka`,
      desc: `Bugün bir sadaka ver: para, yardım, bir iyi söz ya da yoldan bir engeli kaldırmak.`,
    },
    question: `Bugünkü sadakan ne oldu?`,
  },

  // ─────────────────────── FAZ 5 · KÖKLEŞME (35-40) ───────────────────────
  {
    day: 35, phase: 'kok',
    title: `Yeniden düşersen`,
    lead: `Bu ihtimali bugünden konuşuyoruz.`,
    reading: [
      `Bir gün bu yolu yine bırakabilirsin. Bir hafta, belki bir ay. Bunu şimdi söylüyoruz ki o gün geldiğinde hazırlıksız yakalanmayasın.`,
      `Peygamber Efendimiz insanın tabiatını şöyle tarif eder: Her âdemoğlu hata eder; hata edenlerin en hayırlısı ise tövbe edenlerdir. Yani hata bir istisna değil, insanın bir parçasıdır. Belirleyici olan, sonrasında ne yaptığındır.`,
      `Bir başka hadiste Allah'ın, gündüz hata edenin tövbe etmesi için geceleyin, gece hata edenin tövbe etmesi için gündüzün elini açtığı anlatılır. Kapı yalnızca bir kez açılmıyor; her gün, her gece yeniden açılıyor.`,
      `O gün geldiğinde tek bir şey yap: uygulamayı aç. Tek bir görev bile olsa yap. Yolun kırılma noktası düşmek değil, düştükten sonra kalkmamaktır.`,
    ],
    source: {
      text: `Her âdemoğlu hata eder; hata edenlerin en hayırlısı tövbe edenlerdir.`,
      ref: `Tirmizî, Kıyâme 49; İbn Mâce, Zühd 30`,
    },
    dua: {
      okunus: `Yâ Hayyu yâ Kayyûm, bi rahmetike esteğîs.`,
      ar: `يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ`,
      tr: `Ey diri ve her şeyi ayakta tutan! Rahmetinle senden yardım diliyorum.`,
      ref: `Tirmizî, Deavât 91`,
    },
    step: {
      title: `Bir plan yaz`,
      desc: `"Bir hafta ara verirsem şunu yapacağım" diye tek cümlelik bir plan yaz. Amel Defteri iyi bir yer.`,
    },
    question: `Geçen sefer neden bırakmıştın?`,
  },
  {
    day: 36, phase: 'kok',
    title: `Gece`,
    lead: `Kimsenin görmediği iki rekât.`,
    reading: [
      `Gece namazı Kur'an'da Peygamber Efendimize ayrıca emredilir ve "senin için fazladan bir ibadettir" denir. Bizim için farz değildir, ama ayrı bir yeri vardır.`,
      `Peygamber Efendimiz, Rabbimizin her gece, gecenin son üçte birinde dünya semasına tecelli ettiğini ve şöyle seslendiğini haber verir: Bana dua eden yok mu, ona icabet edeyim? Benden isteyen yok mu, ona vereyim? Benden bağışlanma dileyen yok mu, onu bağışlayayım?`,
      `Gecenin kıymeti gizliliğindedir. Kimse görmez, kimse bilmez; gösteriş ihtimalinin en düşük olduğu ibadettir. İhlâsın en kolay bulunduğu vakit odur.`,
      `İki rekât yeter. Uykundan çok bir şey çalmak gerekmez; yatmadan önce kılınan iki rekât da bir başlangıçtır.`,
    ],
    source: {
      ayet: adres('17:79'),
    },
    dua: {
      okunus: `Allâhümme leke'l-hamd, ente nûru's-semâvâti ve'l-ard.`,
      ar: `اللَّهُمَّ لَكَ الْحَمْدُ أَنْتَ نُورُ السَّمَاوَاتِ وَالْأَرْضِ`,
      tr: `Allahım! Hamd sana mahsustur; sen göklerin ve yerin nurusun.`,
      ref: `Teheccüd duasından — Buhârî, Teheccüd 1`,
    },
    step: {
      title: `İki rekât`,
      desc: `Bugün yatmadan önce iki rekât nafile kıl. Kısa sûrelerle, aceleye getirmeden.`,
    },
    question: `Kimsenin görmediği bir ibadet sana nasıl geldi?`,
  },
  {
    day: 37, phase: 'kok',
    title: `Cuma`,
    lead: `Haftanın çapası.`,
    reading: [
      `Cuma haftalık bir duraktır. Kur'an, cuma namazı için çağrı yapıldığında alışverişin bırakılıp Allah'ı anmaya koşulmasını emreder. Emrin kendisi kadar sırası da anlamlıdır: İş durur, zikir başlar.`,
      `Cuma günü için tavsiye edilen bir demet amel vardır: gusül abdesti almak, temiz elbise giymek, güzel koku sürünmek, namaza erken gitmek, Kehf sûresini okumak, çokça salavât getirmek.`,
      `Peygamber Efendimiz cuma gününde öyle bir an olduğunu bildirir ki, o ana denk gelip Allah'tan hayırlı bir şey isteyen Müslümana Allah mutlaka verir. Bu an saklıdır; bu yüzden bütün gün değerlidir.`,
      `Haftada bir gün yolun tazelendiği gündür. Diğer altı gün zayıf geçse bile cuma bir düğüm atar.`,
    ],
    source: {
      ayet: adres('62:9'),
    },
    dua: {
      okunus: `Allâhümme salli ve sellim alâ nebiyyinâ Muhammed.`,
      ar: `اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ`,
      tr: `Allahım! Peygamberimiz Muhammed'e salât ve selam eyle.`,
      ref: `Cuma günü çokça salavât — Ebû Dâvûd, Salât 201`,
    },
    step: {
      title: `Cumayı işaretle`,
      desc: `Bu haftanın cumasında ne yapacağını şimdi belirle: cuma namazı, Kehf'ten bir bölüm ya da çokça salavât.`,
    },
    question: `Cuma senin için neyi ifade ediyor?`,
  },
  {
    day: 38, phase: 'kok',
    title: `Yol arkadaşı`,
    lead: `Tek başına yürünen yol uzun sürmez.`,
    reading: [
      `Kur'an Peygamber Efendimize şöyle der: Sabah akşam Rablerinin rızasını dileyerek O'na dua edenlerle beraber sabret; gözlerini onlardan ayırma. Yani çevre bir ayrıntı değil, bir emirdir.`,
      `Peygamber Efendimiz iyi arkadaşı misk taşıyana benzetir: Ondan bir şey alamasan da güzel kokusu sana siner. Kötü arkadaşı ise körük çekene benzetir: Elbiseni yakmasa da dumanı sana bulaşır. İnsan, yanında durduğu kişinin kokusunu alır.`,
      `Geri dönenlerin en büyük tehlikelerinden biri yalnızlıktır. Kimseye anlatmadan yürünen yol ilk zorlukta sessizce biter, çünkü kimse fark etmez.`,
      `Bir kişi yeter. Ne yaptığını bilen, sormasa bile varlığıyla hatırlatan tek bir kişi.`,
    ],
    source: {
      ayet: adres('18:28'),
    },
    dua: {
      okunus: `Rabbi heb lî hukmen ve elhıknî bi's-sâlihîn.`,
      ayet: adres('26:83'),
      ek: `Hz. İbrâhîm'in duası`,
    },
    step: {
      title: `Birine söyle`,
      desc: `Güvendiğin bir kişiye bu kırk günden bahset. Övünmek için değil; görülmek için.`,
    },
    question: `Bu yolda seni kim tutabilir?`,
  },
  {
    day: 39, phase: 'kok',
    title: `Kırk günden sonrası`,
    lead: `Yarın bu ekran bitiyor. Yol bitmiyor.`,
    reading: [
      `Yarın kırkıncı gün. Sonrasında bu müfredat biter ve karar sana kalır. Bu yüzden planı bugünden yapıyoruz; çünkü yarın duygusal bir gün olacak, plan yapmak için uygun değil.`,
      `Üç soruya cevap ver: Hangi ibadet bu kırk günde yerleşti? Hangisi hâlâ zorlanıyor? Önümüzdeki kırk günde hangi tek şeyi ekleyeceksin?`,
      `Cevapların uzun olmasın. Yerleşen şeyi koru, zorlananı zorlama, ekleyeceğin şey tek olsun. Sonra kararını ver ve Allah'a dayan. Kur'an bunu şöyle öğretir: Karar verdiğinde Allah'a tevekkül et.`,
      `Peygamber Efendimiz, ashabına bir işe karar verirken istihare etmeyi Kur'an'dan bir sûre öğretir gibi öğretirdi. Bugünkü dua o istihare duasının başıdır: Rabbim, ilminle hayırlısını, kudretinle güç istiyorum.`,
    ],
    source: {
      ayet: adres('3:159'),
    },
    dua: {
      okunus: `Allâhümme innî estehîruke bi ilmik, ve estakdiruke bi kudretik.`,
      ar: `اللَّهُمَّ إِنِّي أَسْتَخِيرُكَ بِعِلْمِكَ وَأَسْتَقْدِرُكَ بِقُدْرَتِكَ`,
      tr: `Allahım! Senin ilminle hayırlısını ister, kudretinle güç dilerim.`,
      ref: `İstihâre duasından — Buhârî, Deavât 48`,
    },
    step: {
      title: `Üç cevap yaz`,
      desc: `Yukarıdaki üç soruyu Amel Defteri'ne yaz. Kısa cümlelerle.`,
    },
    question: `Bu kırk günde neyi yerleştirdin?`,
  },
  {
    day: 40, phase: 'kok',
    title: `Yol artık senin`,
    lead: `Kırk gün önce bir kapı vardı. Şimdi bir yol var.`,
    reading: [
      `Kırk gün önce buraya, ne kadar ara verdiğini düşünerek geldin. Bugün kırk günlük bir yolun var. Aradaki fark bir mucize değil; her gün geri gelmenin toplamı.`,
      `Kırk sayısı bu geleneğin içinde hep bir olgunlaşma süresi olarak anıldı. Hz. Mûsâ Rabbiyle buluşmak için kırk gece bekledi. Peygamber Efendimize vahiy kırk yaşında geldi. Sen de kırk gün yürüdün. Bu bir son değil, bir eşik.`,
      `Bu ekranın söyleyeceği yeni bir şey kalmadı. Bundan sonra yol, senin uyandığın saatte, işe giderken durduğun vakitte, kimsenin bakmadığı secdede devam edecek. Kur'an şöyle der: Bizim uğrumuzda çaba gösterenleri yollarımıza iletiriz.`,
      `Bir şeyi hatırla: Kapı hâlâ açık. Yarın gelmezsen de, bir ay sonra gelirsen de aynı yerde duruyor. Nur Yolu seni bekliyor; bu sefer kendi hızınla yürüyebilirsin. Bugünün duası da mü'minlerin âhirette nurlarıyla yürürken edecekleri duadır: Rabbimiz, nurumuzu tamamla.`,
    ],
    source: {
      ayet: adres('29:69'),
    },
    dua: {
      okunus: `Rabbenâ etmim lenâ nûranâ ve'ğfir lenâ, inneke alâ külli şey'in kadîr.`,
      ayet: adres('66:8#35-45'),
      ek: `Mü'minlerin nur duası`,
    },
    step: {
      title: `Kırkıncı günü mühürle`,
      desc: `Bugünü Amel Defteri'ne yaz. Bir gün geri dönüp okuyacaksın.`,
    },
    question: `Kırk gün önceki kendine ne söylerdin?`,
  },
];

// ─── Yardımcılar ───


// Dil katmanları. Türkçe daima kanonik; eksik dil İngilizce'ye, o da yoksa
// Türkçe'ye düşer (uygulamanın genel içerik zinciriyle aynı davranış).
const OVERLAYS = { en: EN };

/**
 * Kur'an alıntısı olan kaynak ve dualar adresle tutulur ({ ayet: '2:286', ek }); metin, meal ve
 * künye burada resmî veriden doldurulur (data/kuran). Meal Türkçede Rowad, İngilizcede Rowwad'dır.
 */
function kuranCoz(o, lang) {
  if (!o || !o.ayet) return o;
  const dil = lang === 'tr' ? 'tr' : 'en';
  const m = meal(o.ayet, dil);
  return { ...o, ar: ayet(o.ayet), text: m, tr: m, ref: kaynakVeKunye(o.ayet, dil, o.ek) };
}

/**
 * Bir günün içeriğini istenen dilde döndürür.
 * Arapça dua metni (dua.ar) dile bağlı değildir; her zaman Türkçe kayıttan
 * gelir. Arapça arayüzde henüz overlay yok — İngilizce'ye düşer.
 */
function localize(base, lang) {
  if (!base) return base;
  if (!lang || lang === 'tr') return { ...base, source: kuranCoz(base.source, 'tr'), dua: kuranCoz(base.dua, 'tr') };
  const ov = (OVERLAYS[lang] || OVERLAYS.en || {})[base.day];
  const src = ov && ov.source ? { ...base.source, ...ov.source } : base.source;
  const dua = ov && ov.dua ? { ...base.dua, ...ov.dua, ar: base.dua.ar } : base.dua;
  if (!ov) return { ...base, source: kuranCoz(src, lang), dua: kuranCoz(dua, lang) };
  return {
    ...base,
    title: ov.title || base.title,
    lead: ov.lead || base.lead,
    reading: Array.isArray(ov.reading) && ov.reading.length ? ov.reading : base.reading,
    // Kur'an alıntısında meal ve künye adresten gelir; overlay yalnız "ek" notunu çevirir
    source: kuranCoz(src, lang),
    dua: kuranCoz(dua, lang),
    step: ov.step ? { ...base.step, ...ov.step } : base.step,
    question: ov.question || base.question,
  };
}

/** Belirli bir günün içeriği (1..40). Sınır dışı ise en yakın gün döner. */
export function getDayContent(day, lang = 'tr') {
  const n = Number.isFinite(day) ? day : 1;
  const idx = Math.min(RETURN_DAYS.length, Math.max(1, Math.round(n))) - 1;
  return localize(RETURN_DAYS[idx], lang);
}

/** Günün ait olduğu faz. */
export function getPhase(day) {
  const d = Math.max(1, Math.round(day || 1));
  return RETURN_PHASES.find(p => d >= p.from && d <= p.to) || RETURN_PHASES[RETURN_PHASES.length - 1];
}

/** Müfredatın son günü geçildi mi? */
export const LAST_DAY = RETURN_DAYS.length;

export default RETURN_DAYS;
