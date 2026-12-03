# 💞 Bizim Oda

İki kişilik özel oda. **İslamiApp'ten tamamen ayrı** bir uygulamadır: ayrı klasör, ayrı derleme, ayrı adres.
İslamiApp'in koduna, menüsüne ya da mağaza sürümüne hiçbir şey eklemez.

## Neler var
- **Giriş yok:** Google hesabı sorulmaz. Cihaz kendiliğinden (anonim) tanınır. Her cihazda yalnız ilk açılışta bir kez "Ben / O + davet kodu" sorulur; sonra kapı doğrudan açılır. Telefon değişirse aynı kodla yeniden girilir, eski cihaz düşer.
- **Gizli kelime:** Fısıltı kutusuna yazılınca iki ekran birden **Aşk Modu**na geçer; tekrar yazınca ya da 🌙'ya basınca normal moda döner.
- **💋 Öpücük:** Dokun → onun ekranına öpücük izi düşer. **Basılı tut** → uzun öpücük (çoklu iz ve ekranın nabız gibi atması).
- **Emoji paketleri:** Tatlı · Ateşli · Özlem. Gönderilen emoji onun ekranında yağmur gibi yükselir.
- **💓 Kalbim:** Onun telefonu kalp atışı gibi titreşir, ekranı nabız atar.
- **💌 İstek kartları:** "Öpüşelim mi?", "Bu gece sadece biz olalım mı?"… O **evet** demeden hiçbir şey olmaz.
- **🎥 Kameralar** ve **🕯️ Sadece biz** görünümü: iki kamera yan yana, loş çerçeve, ortada atan kalp.
- **Fısıltılar:** El yazısıyla belirir, 9 saniyede kaybolur. Bütün olaylar 3 dakikada silinir; kayıt tutulmaz.

## Kurulum (Antigravity)
1. **Firestore kuralları** (kök klasörde, bir kez): `firebase deploy --only firestore:rules`
2. **Yeni barındırma sitesi** (bir kez): `firebase hosting:sites:create <site-adi>` — örn. `bizim-oda-7k2` (tahmin edilmesi zor bir ad seçin).
   Sonra `ozel-oda/firebase.json` içindeki `BURAYA-SITE-ADI` yerine bu adı yazın.
3. **Firebase Auth → Sign-in method → Anonymous:** açın (Etkinleştir).
4. **Yayın:**
   ```
   cd ozel-oda
   npm install
   npm run deploy
   ```
5. Adres: `https://<site-adi>.web.app` — arama motorlarına kapalıdır (noindex).

## Güvenlik
- Oda belgesini yalnız iki üye okuyup yazabilir; davet kodu hiçbir istemciye gönderilmez (yalnız kural içinde karşılaştırılır).
- Kod `.env` ya da gizli bilgi içermez; Firebase web yapılandırması zaten herkese açık türdendir.

## İslamiApp Oda'dan geçiş
İslamiApp'teki Oda ekranında soldaki 💞 sekmesi, ekrana **sex** yazmak ya da ekranın ortasına parmakla **kalp çizmek** buraya götürür.
Bunun için İslamiApp `frontend/.env` dosyasına bu uygulamanın adresini yazın:

```
REACT_APP_BIZIM_ODA_URL=https://<site-adi>.web.app
```
Adres yazılmazsa geçit hiç görünmez.
