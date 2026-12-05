// ✨ TERABITHIA ODASI — Temalar, Fontlar, Teklifler ve Özel Aşk Çarkı

export const TERABITHIA_SIFRE = '20.08.2026';

export const TEMALAR = {
  pembe: {
    id: 'pembe',
    ad: 'Pembe',
    emoji: '🌸',
    onizleme: 'linear-gradient(135deg, #ff5e9c, #5c0c34)',
  },
  mor: {
    id: 'mor',
    ad: 'Mor',
    emoji: '💜',
    onizleme: 'linear-gradient(135deg, #a855f7, #270b47)',
  },
  siyah: {
    id: 'siyah',
    ad: 'Siyah',
    emoji: '🖤',
    onizleme: 'linear-gradient(135deg, #272730, #050507)',
  },
};

export const FONTLAR = {
  modern: {
    id: 'modern',
    ad: 'Modern Beyaz',
    ornek: 'Aa · Net',
    family: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
  },
  zarif: {
    id: 'zarif',
    ad: 'Zarif Serif',
    ornek: 'Aa · Klasik',
    family: "'Playfair Display', Georgia, serif",
  },
  el: {
    id: 'el',
    ad: 'El Yazısı',
    ornek: 'Aa · Romantik',
    family: "'Caveat', cursive",
  },
  masal: {
    id: 'masal',
    ad: 'Terabithia',
    ornek: 'Aa · Masalsı',
    family: "'Cormorant Garamond', Georgia, serif",
  },
};

export const PAKETLER = {
  atesli: { ad: 'Ateşli', emojiler: ['💋', '🔥', '❤️‍🔥', '🫦', '🚀', '👅', '🍑', '🌶️'] },
  tatli: { ad: 'Tatlı', emojiler: ['💗', '🌸', '🍓', '🧸', '✨', '💞', '🍭', '🎀'] },
  terabithia: { ad: 'Terabithia', emojiler: ['🌙', '🪄', '🕯️', '🌹', '🌌', '🦋', '🤍', '👑'] },
};

export const ISTEKLER = [
  'Yalar mısın? 🍭👅',
  'Öpüşelim mi, uzun uzun? 💋',
  'Dudaklarını ısırsam ne yaparsın? 🫦',
  'Roket kalktı, acil iniş izni var mı? 🚀🔥',
  'Anlık bir fotoğraf atar mısın? (191 sn) 📸✨',
  'Kulağıma fısıltıyla 1 kere dinlenecek ses atar mısın? 🎙️',
  'Bu gece tamamen benim olur musun? 🕯️❤️‍🔥',
  'Kameranı açıp bana bakar mısın? 🎥',
  'Hadi birlikte boyama yapalım mı? 🎨',
  'Şu an tam yanımdaymış gibi bir şey fısılda… 💌',
];

// 🎡 ÖZEL AŞK ÇARKI DİLİMLERİ — Erkek ↔ Kadın sırayla döner, iki ekranda kocaman görünür
export const CARK_DILIMLERI = [
  {
    id: 'kalca',
    ikon: '🍑',
    kisa: 'Kalça Pozu',
    renk: '#db2777',
    metin: '🍑 Kalçanı sık ve oranın anlık fotoğrafını yolla! (191 sn)',
    aksiyon: 'foto',
  },
  {
    id: 'dil_tukur',
    ikon: '👅',
    kisa: 'Dil & Tükür',
    renk: '#7c3aed',
    metin: '👅 Dilini çıkarıp tükürür gibi ateşli bir anlık poz / video gönder!',
    aksiyon: 'foto',
  },
  {
    id: 'koltuk_alti',
    ikon: '🙋',
    kisa: 'Koltuk Altı',
    renk: '#e11d48',
    metin: '🙋 Kollarını kaldırıp koltuk altını açarak anlık poz yolla!',
    aksiyon: 'foto',
  },
  {
    id: 'kas',
    ikon: '💪',
    kisa: 'Kas Göster',
    renk: '#6d28d9',
    metin: '💪 Kaslarını sıkıp en çekici pozunu göster ve anlık foto at!',
    aksiyon: 'foto',
  },
  {
    id: 'dudak_isir',
    ikon: '🫦',
    kisa: 'Dudak Isır',
    renk: '#be185d',
    metin: '🫦 Dudaklarını ısırarak gözlerinin içine bakar gibi poz ver ve gönder!',
    aksiyon: 'foto',
  },
  {
    id: 'ahegao',
    ikon: '🤪',
    kisa: 'Ahegao Pozu',
    renk: '#9333ea',
    metin: '🤪 Ahegao pozu! Gözlerini şaşı yapıp dilini çıkararak anlık poz yolla!',
    aksiyon: 'foto',
  },
  {
    id: 'fisilti_ses',
    ikon: '🎙️',
    kisa: 'Ateşli Ses',
    renk: '#c026d3',
    metin: '🎙️ 1 kere dinlenecek en ateşli fısıltılı ses kaydını şimdi gönder!',
    aksiyon: 'ses',
  },
  {
    id: 'ozel_emir',
    ikon: '👑',
    kisa: 'Özel Emir',
    renk: '#9f1239',
    metin: '👑 Bu tur karşı tarafın istediği özel pozu / görevi hemen yap!',
    aksiyon: 'foto',
  },
];
