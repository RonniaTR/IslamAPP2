import { useTx } from '../../i18n';
import React from 'react';
import { Link } from 'react-router-dom';
import LegalShell, { Bolum, KAGIT } from './LegalShell';
import { APP_NAME, SUPPORT_EMAIL, PRIVACY_UPDATED } from '../../config/brand';

// 📜 GİZLİLİK POLİTİKASI ve KVKK AYDINLATMA METNİ
// Mağazalar (Google Play "Veri güvenliği", App Store "Gizlilik etiketi") bu sayfanın web adresini ister: /gizlilik
// Metin, kodun BUGÜN yaptığını anlatır. Yeni bir veri akışı eklenirse (analitik, reklam, yeni sunucu) bu sayfa da
// aynı değişiklikte güncellenmelidir; yoksa mağaza beyanı ile uygulama çelişir.
// Hukuki uygunluk için bir avukata okutulması önerilir.

const li = { margin: '4px 0' };
const tablo = { width: '100%', borderCollapse: 'collapse', fontSize: 14, margin: '8px 0' };
const td = { borderTop: `1px solid ${KAGIT.border}`, padding: '8px 6px', verticalAlign: 'top' };
const th = { ...td, textAlign: 'start', color: KAGIT.muted, fontWeight: 700, borderTop: 'none' };

export default function GizlilikPage() {
  const tt = useTx();
  const iletisim = SUPPORT_EMAIL
    ? <a href={`mailto:${SUPPORT_EMAIL}`} style={{ color: KAGIT.gold, fontWeight: 700 }}>{SUPPORT_EMAIL}</a>
    : <span>{tt("uygulama içindeki Ayarlar → Hesap ve gizlilik bölümü")}</span>;

  return (
    <LegalShell title={tt("Gizlilik Politikası ve Aydınlatma Metni")} testid="gizlilik-page">
      <p style={{ color: KAGIT.muted, fontSize: 14, margin: 0 }}>{tt("Yürürlük:")} {PRIVACY_UPDATED}</p>

      <div style={{ marginTop: 16, padding: 16, borderRadius: 18, background: KAGIT.card, border: `1px solid ${KAGIT.border}`, fontSize: 15.5, lineHeight: 1.65 }}>
        <strong>{tt("Kısaca:")}</strong> {APP_NAME} {tt("reklam göstermez, seni izlemez, verini satmaz. Misafir olarak kullanırsan hiçbir kişisel bilgin sunucumuza gelmez; her şey telefonunda kalır. Google ya da Apple ile girersen yalnız ilerlemeni yedeklemek için gereken bilgileri saklarız ve hesabını dilediğin an uygulamanın içinden silebilirsin.")}
      </div>

      <Bolum id="kim" title={tt("1. Veri sorumlusu")}>
        <p>{APP_NAME} {tt("uygulaması ve")} <code>islamapp-5942a.web.app</code> {tt("web sürümü bu metnin konusudur. Sorularını ve taleplerini")} {iletisim} {tt("üzerinden iletebilirsin.")}</p>
      </Bolum>

      <Bolum id="hangi" title={tt("2. Hangi bilgiler, nerede, neden?")}>
        <table style={tablo}>
          <thead><tr><th style={th}>{tt("Bilgi")}</th><th style={th}>{tt("Nerede tutulur")}</th><th style={th}>{tt("Neden")}</th></tr></thead>
          <tbody>
            <tr><td style={td}>{tt("Ad, e-posta, profil fotoğrafı adresi, hesap kimliği (yalnız Google/Apple ile girersen)")}</td><td style={td}>{tt("Google Firebase (Authentication, Firestore)")}</td><td style={td}>{tt("Seni tanımak, ilerlemeni cihazlar arasında korumak")}</td></tr>
            <tr><td style={td}>{tt("Puan, seviye, rozetler, son giriş zamanı")}</td><td style={td}>{tt("Firebase Firestore")}</td><td style={td}>{tt("Oyun ve ilerleme özellikleri")}</td></tr>
            <tr><td style={td}>{tt("Okuma geçmişi, yer imleri, hedefler")}</td><td style={td}>{tt("Firebase Firestore")}</td><td style={td}>{tt("Kaldığın yerden devam etmek")}</td></tr>
            <tr><td style={td}>{tt("Dönüş yolunun yedeği (gün, okunan bölümler)")}</td><td style={td}>{tt("Firebase Firestore")}</td><td style={td}>{tt("Telefon değişse de yolun kaybolmaması.")} <em>{tt("Emanet mektubun yedeklenmez, cihazdan çıkmaz.")}</em></td></tr>
            <tr><td style={td}>{tt("Tercihler, notlar, günlük, mektup, çocuk ilerlemesi, indirilen mealler")}</td><td style={td}>{tt("Yalnız telefonun")}</td><td style={td}>{tt("Uygulamanın çalışması; sunucuya gönderilmez")}</td></tr>
            <tr><td style={td}>{tt("Konum (izin verirsen)")}</td><td style={td}>{tt("Telefonun; vakit hesabı için yaklaşık konum AlAdhan servisine gider")}</td><td style={td}>{tt("Namaz vakitleri ve kıble yönü")}</td></tr>
            <tr><td style={td}>{tt("Yapay zekâ asistanına yazdığın sorular")}</td><td style={td}>{tt("Sunucumuz (Render) ve yapay zekâ hizmet sağlayıcıları")}</td><td style={td}>{tt("Cevap üretmek. Hesap kimliğin gönderilmez.")}</td></tr>
            <tr><td style={td}>{tt("\"Bu cevabı bildir\" ile gönderdiğin soru-cevap")}</td><td style={td}>{tt("Firebase Firestore")}</td><td style={td}>{tt("Hatalı ya da uygunsuz cevapları düzeltmek. Kimlik içermez.")}</td></tr>
            <tr><td style={td}>{tt("Kandil gecesi \"ışık yak\" sayacı")}</td><td style={td}>{tt("Firebase Firestore")}</td><td style={td}>{tt("İl başına anonim sayı; kimseyle eşleşmez")}</td></tr>
          </tbody>
        </table>
      </Bolum>

      <Bolum id="toplamayiz" title={tt("3. Toplamadıklarımız")}>
        <ul style={{ paddingInlineStart: 22, margin: 0, listStyle: 'disc' }}>
          <li style={li}>{tt("Reklam kimliği, reklam ya da izleme (tracking) yazılımı yok.")}</li>
          <li style={li}>{tt("Üçüncü taraf analitik yok. Hata ve kullanım kaydı yalnız telefonunda tutulur; sen paylaşmadıkça bize gelmez.")}</li>
          <li style={li}>{tt("Rehber, fotoğraf, mikrofon kaydı toplanmaz. Sesli soru özelliği telefonunun kendi ses tanımasını kullanır.")}</li>
          <li style={li}>{tt("Ödeme bilgisi alınmaz; uygulama ücretsizdir.")}</li>
        </ul>
      </Bolum>

      <Bolum id="cocuk" title={tt("4. Çocuklar")}>
        <p>{tt("Çocuk modu bir hesap açtırmaz. Çocuğun adı, simgesi, yıldızları ve ilerlemesi yalnız o telefonda saklanır, hiçbir sunucuya gönderilmez. Çocuk modunda reklam, sohbet, yapay zekâ asistanı ve yabancılarla iletişim yoktur. Çocuk bölümünden çıkış ve aile ayarları bir ebeveyn sorusuyla korunur. 13 yaşından küçükler hesapla giriş yapmamalıdır; hesabı ebeveyn açar ve yönetir.")}</p>
      </Bolum>

      <Bolum id="paylasim" title={tt("5. Kimlerle paylaşılır, yurt dışına aktarım")}>
        <p>{tt("Verin satılmaz ve reklam amacıyla paylaşılmaz. Uygulamayı çalıştırmak için şu hizmet sağlayıcılar kullanılır:")}</p>
        <ul style={{ paddingInlineStart: 22, margin: 0, listStyle: 'disc' }}>
          <li style={li}><strong>{tt("Google Firebase")}</strong> {tt("(Google LLC): giriş, veritabanı, web barındırma.")}</li>
          <li style={li}><strong>{tt("Render")}</strong>{tt(": arama ve yapay zekâ asistanının sunucusu.")}</li>
          <li style={li}><strong>{tt("Yapay zekâ sağlayıcıları")}</strong> {tt("(ör. Google Gemini, Groq): yalnız asistana yazdığın metin.")}</li>
          <li style={li}><strong>{tt("İçerik servisleri")}</strong>{tt(": AlAdhan (vakitler), AlQuran Cloud ve Islamic Network (Kur'an metni ve tilavet), QuranEnc (mealler), Unsplash (görseller), Google Fonts (yazı tipleri). Bu servisler, her internet isteğinde olduğu gibi cihazının IP adresini görür.")}</li>
        </ul>
        <p>{tt("Bu sağlayıcıların sunucuları Türkiye dışında olabilir. Hesapla giriş yaptığında verilerin, 6698 sayılı KVKK'nın yurt dışına aktarım hükümlerine uygun olarak bu sağlayıcılarda işlenir. Misafir kullanımda kişisel veri aktarımı yapılmaz.")}</p>
      </Bolum>

      <Bolum id="hukuki" title={tt("6. Hukuki sebep ve saklama süresi")}>
        <p>{tt("Hesapla girişte verilerin, seninle kurulan kullanım ilişkisinin ifası ve meşru menfaat (hizmetin güvenli çalışması) hukuki sebeplerine dayanarak işlenir. Hesabın açık kaldıkça saklanır; hesabını sildiğinde sunucudaki bütün verilerin derhal silinir. Yedekleme sistemlerindeki kopyalar sağlayıcının olağan döngüsünde (en geç 30 gün) kendiliğinden yok olur.")}</p>
      </Bolum>

      <Bolum id="haklar" title={tt("7. Hakların")}>
        <p>{tt("KVKK'nın 11. maddesi ve GDPR uyarınca verilerinin işlenip işlenmediğini öğrenme, bilgi isteme, düzeltilmesini ya da silinmesini isteme, itiraz etme ve zararın giderilmesini talep etme hakların vardır. Taleplerini")} {iletisim} {tt("üzerinden iletebilirsin; en geç 30 gün içinde cevaplanır.")}</p>
      </Bolum>

      <Bolum id="silme" title={tt("8. Hesabını ve verilerini silme")}>
        <p>{tt("Uygulamada")} <strong>{tt("Ayarlar → Hesap ve gizlilik → Hesabımı sil")}</strong> {tt("yolunu izle. Uygulamaya erişemiyorsan")}{' '}
          <Link to="/hesap-sil" style={{ color: KAGIT.gold, fontWeight: 700 }}>{tt("hesap silme sayfasından")}</Link> {tt("aynı işlemi web'de yapabilirsin. Silme geri alınamaz; profilin, puanın, geçmişin, yer imlerin, hedeflerin ve yol yedeğin silinir. Telefonundaki veriler için uygulamayı kaldırman ya da aynı ekrandaki \"cihazdaki verileri de sil\" seçeneği yeterlidir.")}</p>
      </Bolum>

      <Bolum id="guvenlik" title={tt("9. Güvenlik")}>
        <p>{tt("Bağlantılar şifrelidir (HTTPS). Veritabanı kuralları, bir kullanıcının yalnız kendi verisine erişmesine izin verir.")}</p>
      </Bolum>

      <Bolum id="degisiklik" title={tt("10. Değişiklikler")}>
        <p>{tt("Bu metin değişirse yürürlük tarihi güncellenir; önemli değişiklikleri uygulama içinde duyururuz.")}</p>
      </Bolum>
    </LegalShell>
  );
}
