import React, { useCallback, useEffect, useRef } from 'react';
import './fx.css';

// 🪟 TILT 3D — kartı parmağa / fareye doğru hafifçe eğen, üstünde ışık gezdiren sarmalayıcı.
//
// KASMAMASI İÇİN:
//   · Yalnız transform ve opacity değişir (GPU'da birleşir, sayfa yeniden dizilmez).
//   · React durumu kullanılmaz; değerler rAF ile doğrudan CSS değişkenine yazılır (yeniden çizim yok).
//   · Hareket bitince yay gibi yerine döner (CSS transition).
//   · "Hareketi azalt" açık cihazlarda ve dokunmatik kaydırma sırasında devre dışı.
//
// Kullanım: <Tilt3D max={8}><Kart /></Tilt3D>

const azHareket = () => {
  try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; }
};

export default function Tilt3D({ children, max = 7, parlama = true, olcek = 1.012, className = '', style, radius = 28 }) {
  const kok = useRef(null);
  const raf = useRef(0);
  const hedef = useRef({ x: 0, y: 0, a: 0 });

  const yaz = useCallback(() => {
    raf.current = 0;
    const el = kok.current;
    if (!el) return;
    const { x, y, a } = hedef.current;
    el.style.setProperty('--rx', `${(-y * max).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${(x * max).toFixed(2)}deg`);
    el.style.setProperty('--gx', `${((x + 1) * 50).toFixed(1)}%`);
    el.style.setProperty('--gy', `${((y + 1) * 50).toFixed(1)}%`);
    el.style.setProperty('--ga', a.toFixed(2));
    el.style.setProperty('--s', a ? olcek : 1);
  }, [max, olcek]);

  const iste = () => { if (!raf.current) raf.current = requestAnimationFrame(yaz); };

  const hareket = (e) => {
    if (azHareket() || e.pointerType === 'touch') return; // dokunmatikte kaydırmayı bozmasın
    const r = kok.current.getBoundingClientRect();
    hedef.current = {
      x: Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1)),
      y: Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1)),
      a: 1,
    };
    iste();
  };
  const birak = () => { hedef.current = { x: 0, y: 0, a: 0 }; iste(); };

  // Dokunmatikte: basılıyken hafif içe gömülme (tap geri bildirimi)
  const bas = (e) => {
    if (azHareket() || e.pointerType !== 'touch') return;
    const r = kok.current.getBoundingClientRect();
    hedef.current = {
      x: Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1)) * 0.6,
      y: Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1)) * 0.6,
      a: 0.6,
    };
    iste();
  };

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  return (
    <div ref={kok} className={`fx-tilt ${className}`} style={style}
      onPointerMove={hareket} onPointerLeave={birak} onPointerDown={bas} onPointerUp={birak} onPointerCancel={birak}>
      <div className="fx-tilt-ic" style={{ borderRadius: radius }}>
        {children}
        {parlama && <span className="fx-tilt-isik" style={{ borderRadius: radius }} aria-hidden />}
      </div>
    </div>
  );
}
