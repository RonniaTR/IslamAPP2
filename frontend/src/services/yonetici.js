// 🔑 YÖNETİCİ — yalnız içerik araçlarını (Çeviri Masası, Sesli Siyer zamanlama) açmak için.
// Geliştirmede herkes yöneticidir; yayında yerel makine (Capacitor uygulaması hariç) ya da
// REACT_APP_YONETICI_EPOSTALARI listesindeki e-postalar.

export function yoneticiMi(user) {
  if (process.env.NODE_ENV !== 'production') return true;
  // Yerel geliştirme makinesi (Capacitor uygulaması da localhost'ta çalışır; o sayılmaz)
  try {
    const yerel = ['localhost', '127.0.0.1'].includes(window.location.hostname);
    const yerli = window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform();
    if (yerel && !yerli) return true;
  } catch { /* yok */ }
  const liste = (process.env.REACT_APP_YONETICI_EPOSTALARI || 'sdurak2021@gmail.com').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
  return !!(user && user.email && liste.includes(user.email.toLowerCase()));
}
