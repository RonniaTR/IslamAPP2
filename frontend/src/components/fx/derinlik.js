import { useEffect } from 'react';
import './fx.css';

// 🌌 DERİNLİK — bir öğeye --px/--py (−1…1) yazar; içindeki .fx-derin katmanları farklı
// mesafelerde kayarak gerçek bir derinlik hissi verir.
// Kaynak: masaüstünde fare, Android'de cihaz eğimi (izin istemeden gelen deviceorientation).
// iOS'ta eğim izin ister; orada yalnız dokunma konumu kullanılır. rAF ile tek yazım, React render yok.

export function useDerinlik(ref, { guc = 1 } = {}) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let az = false;
    try { az = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { /* yok */ }
    if (az) return undefined;
    let raf = 0; let x = 0; let y = 0;
    const yaz = () => { raf = 0; el.style.setProperty('--px', (x * guc).toFixed(3)); el.style.setProperty('--py', (y * guc).toFixed(3)); };
    const iste = () => { if (!raf) raf = requestAnimationFrame(yaz); };
    const fare = (e) => {
      x = Math.max(-1, Math.min(1, (e.clientX / window.innerWidth) * 2 - 1));
      y = Math.max(-1, Math.min(1, (e.clientY / window.innerHeight) * 2 - 1));
      iste();
    };
    const egim = (e) => {
      if (e.gamma == null || e.beta == null) return;
      x = Math.max(-1, Math.min(1, e.gamma / 25));
      y = Math.max(-1, Math.min(1, (e.beta - 45) / 25));
      iste();
    };
    window.addEventListener('pointermove', fare, { passive: true });
    window.addEventListener('deviceorientation', egim, { passive: true });
    return () => {
      window.removeEventListener('pointermove', fare);
      window.removeEventListener('deviceorientation', egim);
      cancelAnimationFrame(raf);
    };
  }, [ref, guc]);
}

export default useDerinlik;
