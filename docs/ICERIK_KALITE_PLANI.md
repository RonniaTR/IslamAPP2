# İçerik Kalitesi ve Tam İngilizce Planı (ilk çıkış öncesi)

Hedef: Kur'an'da, hadiste ve çeviride sıfır hata. Ekranlar arasındaki geçişlerde sıfır kırık bağlantı. İngilizce sürüm baştan sona İngilizce olacak.
Bu belge 29 Kasım 2026 denetiminin sonuçlarını, yol haritasını ve aşamaların durumunu içerir (bkz. 6. bölüm). Denetim araçları `frontend/scripts/denetim/` klasöründe; hiçbir dosyayı değiştirmezler.

## 0. Denetim sonuçları (29.11.2026)

| Alan | Sonuç | Değerlendirme |
|---|---|---|
| Rotalar | 120 rota, koddaki 224 iç bağlantı | **Kırık bağlantı yok.** |
| Çalışma hatası | 98 parametresiz ekran, Türkçe ve İngilizce açıldı | Tek hata vardı: `/halvet` (ambient.play yoktu). **Düzeltildi.** |
| Arayüz çevirisi | 738 `tt()` anahtarının hepsinin İngilizce ve Arapça karşılığı var | Ama **499 düz Türkçe metin** `tt()` dışında kalmış. İngilizce arayüzde **727 satır Türkçe** görünüyor (en çok: hatim, hadis, ayet tablosu, keşfet, oyunlar, gizlilik, ana sayfa). |
| Kur'an referansları | 27 sure/ayet referansı | Hepsi geçerli aralıkta. |
| Koda gömülü Kur'an | 77 harekeli metin doğrulanmış Kur'an metniyle (QuranEnc Uthmani) eşleşiyor | **Sorun:** Bu metinler elle yazılmış, harekeleri doğrulanamıyor. Bir de **gerçek hata** bulundu: `donusPerde.js` "Fâtiha (İlk Ayetler)" 4. ayeti (Mâliki yevmiddîn) atlıyor ama kesintisiz gibi gösteriyor. |
| Hadis veri seti | 500 Buhârî hadisi | Türkçe çevirinin kaynağı belirsiz (`sources.json` "doğrulanma aşamasında" diyor). **500 kaydın 500'ünde İngilizce boş.** **`explanation` alanı kalıp cümle** ("Bu rivayet X başlığında rehberlik sunar…"), açıklama gibi gösterilmemeli. `narrator` alanında râvi yerine kitap adı yazıyor. Bir kayıtta numara "402.2". |
| Dua ve zikir Arapçası | 147 harekeli metin Kur'an'da yok (dua/hadis) | Hoca kontrolü gerekiyor (zaten planda vardı). |

## 1. İlke: kutsal metin asla elle yazılmaz, asla yapay zekâyla çevrilmez

- **Kur'an Arapçası:** Yalnız doğrulanmış kaynaktan gelir (QuranEnc / Tanzil Uthmani). Koddaki 77 elle yazılmış ayet, derleme anında üretilen tek bir dosyaya taşınacak: `data/kuranAyetleri.generated.js`. Bu dosya `sure:ayet` → resmî metin eşlemesi tutar; ekranlar ayeti bu dosyadan referansla çeker. Böylece harf ve hareke hatası imkânsız hale gelir. Bu metinler de `QURAN_PUBLIC` kuralına bağlanacak.
- **Kur'an meali:**
  - Türkçe: Rowad (QuranEnc `turkish_rwwad`).
  - İngilizce: aynı ailenin İngilizcesi (QuranEnc `english_rwwad`) ya da Saheeh International (`english_saheeh`). Tek kelimesi değiştirilmez, künyesi yazılır.
- **Hadis:** HadeethEnc.com (Rowad'ın hadis ansiklopedisi; meal kaynağıyla aynı kurum). Sağladıkları:
  - Arapça metin, Türkçe ve İngilizce resmî çeviri;
  - **gerçek şerh** (açıklama) ve kaynak ile derece bilgisi;
  - açık bir API (`hadeethenc.com/api/v1`).

  Mevcut 500 kayıtlık setin kalıp "explanation" alanı kaldırılır; kaynağı doğrulanamayan Türkçe çeviriler HadeethEnc karşılıklarıyla değiştirilir. HadeethEnc'te karşılığı olmayan hadis yayından çıkar ya da "çevirisi inceleniyor" diye işaretlenir.
- **Dua ve zikir:** Her biri kaynaklı, hoca onaylı. Onaylanınca `dogrulama: 'onaylandi'` yapılır.

## 2. Bağlantı ve test güvencesi ("sıfır hata")

- **`node scripts/denetim/statik.js`:** rota/bağlantı, çeviri kapsamı, Kur'an referans aralığı, hadis alanları. Çıktı `rapor.json`.
- **`node scripts/denetim/kuran.js <quran.json>`:** koda gömülü bütün Arapçayı doğrulanmış Kur'an metniyle karşılaştırır.
- **Eklenecekler:**
  1. **Tarama testi:** Bütün rotalar (parametreli olanlar örnek kimliklerle) TR, EN ve AR'de ve 3 temada açılır. Sayfa hatası, boş ekran ve EN'de Türkçe satır sayılır.
  2. **Mantık testleri:** erişim puanı, paket eşikleri, ödül sınırları, kilitli bâb dizgisi, kandil gecesi hesabı.
  3. **Yayın öncesi kapı:** Denetim kırmızı verirse (kırık bağlantı, eşleşmeyen ayet, eksik çeviri) yayın durur. Antigravity bunu `npm run denetim` ile çalıştırır.

## 3. "Çeviri Masası": tam İngilizce için zekâ paneli

Uygulamanın kendi eserleri yapay zekâ destekli, insan onaylı bir akışla çevrilir. Bu eserler: Müslüman Olmak kitabı, Hikmet Mecmuası, Siyer sahneleri, kıssalar, Dönüş Odası, rehber, oyun soruları ve bütün arayüz.

1. **Bölütleme:** Her içerik dosyası çevrilebilir parçalara ayrılır (paragraf, başlık, hikmet, soru, seçenek). Her parçanın kalıcı bir kimliği olur. Kutsal metinler (ayet, hadis, dua Arapçası) **çeviriye girmez**; kaynaktan bağlanır.
2. **Terim sözlüğü:** Örnekler:
   - Bâb → Chapter; Kıssa → Story; Siyer → Seerah; Sevap Points → Sevap Points;
   - Hikmet Mecmuası → Hikmet Magazine; Kandil → Holy Night;
   - "Hz." → "the Prophet ﷺ" / "(may Allah be pleased with him)" kuralları;
   - isim yazımları: Ebû Bekir → Abu Bakr, Hira → Hira.
3. **Yapay zekâ taslağı:** Çeviriyi ben (Claude) sözlük ve üslup kurallarıyla, parti parti yapıyorum. Her parça için otomatik kontroller çalışır:
   - sayı ve tarih tutarlılığı, isim ve sözlük uyumu;
   - Türkçe karakter kalmış mı;
   - uzunluk oranı;
   - ayet/hadis referansının birebir korunması.
4. **Panel** (`/admin/ceviri`, yalnız yönetici): Solda Türkçe, sağda İngilizce. Durumlar: `taslak` → `gözden geçirildi` → `onaylı`. Uyarılar, yorum alanı, sözlük ihlali vurgusu, toplu onay. Bölüm bölüm ilerleme yüzdesi gösterilir.
5. **Dışa aktarım:** Onaylı parçalar `*.en.js` dosyalarına yazılır (`donusPerde.en.js`, `returnPath.en.js` örneği zaten var). İngilizce arayüzde onaysız parça gösterilmez; yerine "Translation coming soon" yazar.
6. **Arapça arayüz:** Aynı masa Arapça için de kullanılır. Öncelik İngilizcede.

## 4. İçeriği derinleştirme (Samet yazar, Claude ekler)

- **Müslüman Olmak:** Bâb bâb genişletme. Her bâba şunlar eklenir:
  - kaynaklı âyet ve hadis blokları (referansla);
  - "Bugün sen" amelleri, kavram kartı, "Düşün" sorusu.

  Metin Samet'ten gelir; ben dizgiye, bloklara ve referans doğrulamasına yerleştiririm.
- **Hikmet Mecmuası Sayı 3** ve sonrası: aynı kalıp.
- **Siyer:** 17 kısa sahne tam sahneye çevrilir. Her biri şunları alır: ayet ve ilişki türü, hikmet, kaynak sayfası.
- **Kıssalar:** kaynaklı kıssa listesi, ses kaydı planı.
- **Ses kayıtları:** `data/sesKatalogu.js`, bölüm başına bir satır.

## 5. Sıra

1. **Aşama 1 — Kur'an ve hadis temizliği:** Kur'an tamamlandı. Hadiste altyapı hazır; veri Antigravity indirince devreye girer (bkz. 6. bölüm).
   - Gömülü ayetler üretilmiş dosyaya taşınır; Fâtiha hatası düzeltilir.
   - Hadis veri seti HadeethEnc'e geçirilir; kalıp açıklamalar kaldırılır.
2. **Aşama 2 — Test güvencesi:** tarama testi, mantık testleri, `npm run denetim`.
3. **Aşama 3 — Arayüz çevirisi:** 499 düz metin `tt()`'ye alınır; İngilizce ve Arapça sözlükler tamamlanır.
4. **Aşama 4 — Çeviri Masası:** panel kurulur; ilk olarak Müslüman Olmak ve Siyer çevrilir.
5. **Aşama 5 — İçerik derinleştirme:** Samet'in metinleri girilir. Bu aşama, öbür aşamalarla paralel sürer.

## 6. Aşama 1 durumu (30.11.2026)

### Kur'an — tamamlandı

- **Tek kapı:** `src/data/kuran/index.js`. Kod âyeti yalnız adresiyle çağırır:
  - `ayet('2:255')`: Arapça (Tanzil, Osmanî hat);
  - `meal('2:255')`: Rowad Türkçe; `meal('2:255', 'en')`: Rowwad İngilizce;
  - `kaynak()`, `kaynakVeKunye()`: "Bakara 255 · Meal: Rowad Tercüme Merkezi (QuranEnc.com)".
  - Âyet bölümü için kelime aralığı: `ayet('20:25#2-28#2')`. Meal her zaman âyetin tamamıdır (QuranEnc şartı: kırpma yok). Bölüm alıntılarında künye bunu söyler.
- **Üretilmiş veri:** `src/data/kuran/ayetler.generated.js`. `npm run kuran` (`node scripts/kuran-uret.js`) koddaki çağrıları tarar ve yalnız geçen âyetleri `backend/data/quran_arabic.json` ile `backend/data/translations/*.json` dosyalarından yazar. Elle düzenlenmez. Şu an 238 adres, 163 âyet, 56 sure.
- **Taşınan elle yazılmış Kur'an:**
  - Arapça: 75 metin ve Kelime Koçu'ndaki 137 ibare;
  - meal: 56 yapılı alıntı (makaleler, hikâyeler, Nur Hazine mucizeleri, haftalık temalar) ve 8 satır içi alıntı.
  - Kullanılmayan `quranContent.js` âyet/meal/tefsir satırları silindi.
- **Bulunan ve düzeltilen gerçek hatalar:**
  1. Dönüş Perdesi 11. gün: "Fâtiha (İlk Ayetler)" 4. âyeti atlıyordu. Artık 2-5. âyetler tam; okunuşa "Mâliki yevmid-dîn" eklendi.
  2. Dönüş Perdesi 14. gün: "İnşirah Sûresi" 4. âyeti atlıyordu, sûrenin yarısını gösteriyordu. Artık sûrenin tamamı (1-8).
  3. Dönüş Perdesi 15. gün: "Âyetel Kürsî" başlığı altında âyetin yalnız ilk cümlesi vardı. Artık âyetin tamamı.
  4. Dönüş Yolu 14. gün: istiâze kalıbı "Nahl 98" diye âyet gibi gösteriliyordu. Kalıp âyet metni değildir; kaynak "Nahl 98'deki emre uyularak okunur" olarak düzeltildi.
  5. Uydurma ya da "esinle" yazılmış üç Arapça dua Kur'an duasıyla değiştirildi:
     - 21. gün: "Buhârî, İlim 17'den esinle" → Kehf 10 (Ashâb-ı Kehf'in duası);
     - 34. gün: "Bakara 262 anlamınca" → Bakara 127 ("Rabbenâ tekabbel minnâ");
     - 38. gün: "Kehf 28 anlamınca" → Şuarâ 83 (Hz. İbrâhîm'in duası).
  6. Başarı ekranındaki "Talâk 7" diye verilen cümle âyetin meali değildi. İnşirah 5'in Rowad meali konuldu.
- **İngilizce:** Kur'an alıntılarının İngilizcesi artık elle değil, Rowwad'dan gelir. Dönüş Yolu, Dönüş Perdesi, Temeller, Hidayet Duaları ve haftalık tema bunu kullanıyor. `.en.js` dosyalarındaki elle çevrilmiş mealler silindi.
- **Kapı:** `node scripts/denetim/kuran.js` (`npm run denetim` ve `npm run verify` içinde) dört şeyi denetler. Biri bile varsa yayın durur:
  - koda elle yazılmış Kur'an Arapçası;
  - adresi tek başına âyet olan elle yazılmış meal alıntısı;
  - geçersiz âyet adresi;
  - güncel olmayan üretilmiş veri.

### Hadis — altyapı hazır, veri Antigravity'de

- `backend/scripts/fetch_hadeethenc.py`: HadeethEnc API'sinden Türkçe ve İngilizce çevirisi olan bütün hadisleri indirir. Her hadis Arapça asıl, çeviri, derece, tahrîc, şerh ve faydalarla gelir. Yarıda kalırsa kaldığı yerden sürer. Çıktısı `backend/data/hadeethenc/hadeethenc.json`.
- `python3 frontend/scripts/build-packs.py`: `public/packs/hadis_tr.json` ve `hadis_en.json` paketlerini üretir. Bunlar Çevrimdışı Paketler sayfasında da görünür.
- `services/hadisKaynagi.js` paketi okur. Hadis sayfası, Ana sayfa ve Keşfet'teki günün hadisi paketten gelir.
- Paket yoksa eski seçki görünür; Türkçe çevirisinin kaynağının doğrulanmadığı ekranda yazılır. Kalıp "explanation" alanı hiçbir yerde gösterilmez.
- **Yapay zekâ hadis şerhi** ("Bu hadisi açıkla") ve **yapay zekâ râvi değerlendirmesi** ("Râvileri çıkar": sika/sadûk notları) kaldırıldı. Şerh yalnız HadeethEnc'ten gelir.
- HadeethEnc şartları gereği hadis ve meal ekranlarında ara reklam yok (`ARA_YASAK`: /hadith, /hadis, /ayet-tablosu, /siyer, /kelime). Hadis çevirileri hiçbir kilidin arkasında değil.

### Antigravity'nin yapacakları (sırayla)

1. `cd backend && python scripts/fetch_hadeethenc.py` (ağ gerekir; binlerce istek, 30-60 dk sürebilir; yarıda kalırsa yeniden çalıştır).
2. `python3 frontend/scripts/build-packs.py`. Mealler ve hadis paketleri `public/packs/` klasörüne yazılır.
3. `cd frontend && npm run kuran && npm run denetim`. İkisi de yeşil olmalı.
4. Derle ve yayınla. Hadis sayfasının üstünde "… · HADEETHENC.COM" yazmalı.

### Hoca kontrolüne kalanlar

- Okunuşlar (Latin harfli): özellikle bu turda tamamlanan Âyetel Kürsî, İnşirah ve Fâtiha okunuşları.
- Kelime Koçu'nun Türkçe kelime karşılıkları. Arapçası artık kaynaktan geliyor, karşılıklar uygulamaya özgü.
- Dua ve zikirlerin Arapçası (Kur'an dışı; kaynakları hadis).
- Hikâye, makale ve Dönüş Perdesi anlatımlarındaki satır içi âyet anlatımları. Bunlar alıntı değil, anlatıcının sözü; tırnak içinde âyet gibi verilenler Aşama 5'te Rowad metnine bağlanacak ya da dolaylı anlatıma çevrilecek.

## 7. Aşama 2-4 durumu (30.11.2026)

### Aşama 2 — Test güvencesi: tamamlandı

- **Ekran taraması** (`npm run tarama`, `scripts/denetim/tarama.js`):
  - 117 rotanın tamamı (parametreli olanlar örnek kimliklerle) 3 dilde (tr, en, ar) ve 3 temada (açık, koyu, yumuşak) açılır: 1.053 açılış.
  - Dış ağ kapalıdır. Sayfa hatası ya da boş ekran yayını durdurur. Yatay taşma ve İngilizce/Arapça arayüzde kalan Türkçe satırlar raporlanır.
  - `--sıkı`: Türkçe satır da hata sayılır. `--hizli`: yalnız açık tema.
  - Kurulum (bir kez): `npm i -D playwright && npx playwright install chromium`.
- **Mantık testleri** (`npm run mantik`, `src/__tests__/`), 35 test:
  - erişim eşikleri ve puan kuralları: puan azalmaz, kilit açmak harcatmaz, Ödül Puanı Sevap Points'e karışmaz;
  - ödüllü reklam politikası: yarım reklam ödül vermez, günlük sınır, 12 saat reklamsız, ara reklam yasak ekranları, "destek ol" dili yok;
  - Kur'an tek kapısı;
  - 40 günlük Dönüş Yolu her dilde eksiksiz; Perde ve Temeller;
  - Kelime Koçu; kandil geceleri ve temaları;
  - Çeviri Masası kuralları.
- **Yayın öncesi kapı:**
  - `npm run denetim`: Kur'an kapısı, statik denetim (kırık bağlantı ya da geçersiz âyet referansında durur) ve mantık testleri.
  - `npm run yayin-oncesi`: denetim, derleme ve ekran taraması. `npm run verify` da bunları içerir.

### Aşama 3 — Arayüz çevirisi: tamamlandı

- `scripts/i18n-bagla.js` JSX içindeki bütün düz metinleri `tt()` ile sardı: 1.184 yer, 1.027 metin, 130 dosya.
  - Bileşende `tt` yoksa `const tt = useTx();` eklendi; hook kullanılamayan yerlerde `<T>` kullanıldı.
- 1.700 anahtarın hepsinin İngilizce ve Arapça karşılığı var (eksik: 0).
- `src/i18n/CeviriAgi.jsx`: modül düzeyindeki listelerden ekrana basılan sabit metinleri (kategori, tema, oyun adları) İngilizce/Arapça arayüzde birebir eşleşmeyle çevirir. Son güvencedir; asıl yol `tt()`'dir.
- Tarih ve sayı biçimi dile göre: `yerel()`. Arapçada miladi takvim ve Latin rakam kullanılır.
- İngilizce arayüzde kalan Türkçe satır 1.443'ten 858'e indi. Kalanların neredeyse tamamı **içerik**: Esmâ anlamları, peygamberler, ilim tarihi, kütüphane makaleleri, siyer, hikâyeler. Bunlar Çeviri Masası'na girecek.
- **Bu turda düzeltilen içerik hataları:**
  - Odak (Pomodoro) ekranında Peygamberimize nispet edilen uydurma ya da sabit olmayan sözler vardı: "Beşikten mezara kadar ilim…", "İlim Çin'de de olsa…", "Bir saat tefekkür…", "Ya öğreten ol…". Hepsi kaldırıldı; yerine Rowad mealiyle beş âyet geldi.
  - Ramazan sayfasında kaynaksız bir "hadis" vardı; yerine Bakara 261 meali konuldu.
  - Halvet, Cennet Kapısı ve Müslüman Olmak sayfalarındaki âyet parçaları Rowad metnine birebir eşitlendi.

### Aşama 4 — Çeviri Masası: kuruldu, ilk taslaklar girdi

- **Panel** (`/admin/ceviri`, `pages/admin/CeviriMasasi.jsx`):
  - Solda Türkçe, sağda İngilizce. Durumlar: Taslak → Gözden geçirildi → Onaylı.
  - Filtreler, arama, ilerleme çubuğu, sözlük, toplu onay (yalnız uyarısız ve gözden geçirilmiş parçalar).
  - "Dışa aktar" düğmesi `src/data/ceviri/en/<küme>.json` dosyasını indirir.
  - Yayında yalnız `REACT_APP_YONETICI_EPOSTALARI` listesindeki hesaplar açabilir.
- **Altyapı** (`services/ceviriMasasi.js`):
  - Bölütleme; her parçanın kalıcı kimliği ve özeti (Türkçe değişince çeviri "eskimiş" olur).
  - Sözlük (40 terim) ve otomatik kontroller: sayı, sözlük, Türkçe harf, vurgu işareti, uzunluk oranı, hadis uyarısı.
- **Kutsal metin çeviriye girmez:** âyet blokları Rowwad'dan, hadis blokları HadeethEnc'ten gelir. Hadis anlatan 28 parçaya yapay zekâ taslağı yazılmadı; insan çevirisi ve hoca onayı bekler.
- **İngilizce arayüzde yalnız onaylı çeviri görünür.** Bir bölümün bir parçası bile onaysızsa o bölüm "Translation coming soon" sayfasıyla yer değiştirir. Kitaptaki âyetler İngilizce arayüzde Rowwad mealiyle gelir.
- **İlk parti (Claude taslağı, durum: taslak):**
  - Müslüman Olmak: 165 / 193 parça;
  - Mecmua Sayı 1: 110 / 110;
  - Mecmua Sayı 2: 59 / 59.
- **Sıradaki kümeler:** Siyer sahneleri, kıssalar, Esmâ anlamları, peygamberler, ilim tarihi, kütüphane makaleleri, Dönüş Yolu okumaları.

### Aşama 5 — İçerik derinleştirme (sürüyor)

Samet metni yazar (bâb, sahne, kıssa ya da mecmua yazısı). Claude veriye ve dizgiye yerleştirir, âyetleri `adres()`/`meal()` ile kaynağa bağlar, hadisleri HadeethEnc kimliğiyle eşler. Ardından Çeviri Masası'na yeni parçalar düşer.

### Kaynak kontrolüne kalanlar (bu tur bulundu)

- Mecmua 2, Zehrâvî yazısı: *"Anatomi bilmeyen ve hastasına şefkat duymayan el, bıçağa uzanmamalıdır."* sözünün et-Tasrîf'teki aslı doğrulanmalı.
- Müslüman Olmak'taki hadis metinleri (`t:'hadis'`) Türkçe kısa çeviridir. HadeethEnc paketi gelince karşılıkları eşlenmeli.
- Ortak Salavat sayfasındaki hadisin (Müslim 408) Türkçesi ve İngilizcesi HadeethEnc metniyle değiştirilmeli.
- Kişisel Oda (Şakayık Bahçesi) ekranlarında bir kişi adı varsayılan değer olarak duruyor. Yer tutucular genele çevrildi; varsayılan değeri sen değiştir.
