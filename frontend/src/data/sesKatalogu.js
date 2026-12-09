// 🎧 SES KAYDI KATALOĞU — Samet'in kendi sesiyle okuduğu bölümler.
//
// Bir kayıt eklemek için bir satır yeter. Anahtar biçimi:
//   'siyer:<perdeId>/<sahneId>'   ör. 'siyer:p1/fil'
//   'kitap:<bolumId>'             ör. 'kitap:dil'     (Müslüman Olmak bâbları)
//   'mecmua:<bolumId>'            ör. 'mecmua:biruni'
//   'kissa:<kissaId>'             ör. 'kissa:yusuf'
//
// Alanlar:
//   url            → '/sesler/siyer/p1-fil.mp3' (public/ altında) ya da Firebase Storage adresi
//   sure           → saniye (oynatıcı yüklenmeden önce süreyi göstermek için)
//   herkeseAcilis  → 'YYYY-MM-DD'. Bu tarihe kadar kayıt yalnız "erken dinleyici" paketini açmış kullanıcılara çalar;
//                    diğerleri o arada cihaz sesiyle dinler. Boş bırakılırsa kayıt herkese açıktır.
//   paket          → erken dinleme paketi: 'ses_siyer' (Siyer & Kıssa) | 'ses_kitap' (Kitap & Mecmua)
//
// Örnek (kayıt hazır olunca yorumdan çıkar):
//   'siyer:p1/fil': { url: '/sesler/siyer/p1-fil.mp3', sure: 255, herkeseAcilis: '2027-01-15', paket: 'ses_siyer' },
//   'kitap:dil':    { url: '/sesler/kitap/dil.mp3',    sure: 1260, herkeseAcilis: '2027-02-01', paket: 'ses_kitap' },

export const SES_KAYITLARI = {
  // Kıssalar — Anlatım: Melike Dursun (müzik eşlikli). Herkese açık.
  'kissa:kandil':       { url: '/sesler/kissa/kandil.mp3',       sure: 101 },
  'kissa:yasli-fidan':  { url: '/sesler/kissa/yasli-fidan.mp3',  sure: 119 },
  'kissa:catlak-testi': { url: '/sesler/kissa/catlak-testi.mp3', sure: 118 },
  'kissa:tuz':          { url: '/sesler/kissa/tuz.mp3',          sure: 116 },
};
