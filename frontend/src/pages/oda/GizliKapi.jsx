import React, { useEffect, useRef, useState } from 'react';
import { loadRooms, myName } from '../../services/oda/peer';

// 💞 GİZLİ KAPI — Oda'dan "Bizim Oda"ya (ayrı uygulama) otomatik geçiş
//   · Sol kenardaki küçük 💞 sekmesine dokun
//   · ya da Oda'da herhangi bir yere "sex" yaz (mesaj kutusu dahil; göndermene gerek yok)
//   · ya da ekranın ortasına parmağınla tek çizgide bir KALP çiz
// Ev sahibi/misafir ve ad bilgisi otomatik aktarılır; oda kurma/kod sormadan doğrudan içeri girer.

const ADRES = process.env.REACT_APP_BIZIM_ODA_URL || '';
const KELIME = 'sex';

function hedefAdres() {
  if (!ADRES) return '';
  try {
    const m = window.location.pathname.match(/^\/oda\/([^/?#]+)/);
    const kod = m ? m[1] : '';
    const oda = kod ? loadRooms()[kod] : null;
    const slot = oda ? 'a' : 'b';
    const ad = (oda && oda.benim) || myName() || (slot === 'a' ? 'Samet' : 'Melike');
    const sep = ADRES.includes('?') ? '&' : '?';
    return `${ADRES}${sep}s=${slot}&ad=${encodeURIComponent(ad)}`;
  } catch {
    return ADRES;
  }
}

// ── $1 tek çizgi tanıyıcı (kalp şablonlarıyla). Döndürme yok: kalbin yönü önemli.
const N = 64;
const yol = (p) => p.slice(1).reduce((t, q, i) => t + Math.hypot(q.x - p[i].x, q.y - p[i].y), 0);
function yenidenOrnekle(nokta) {
  const p = nokta.map((q) => ({ ...q }));
  const I = yol(p) / (N - 1); let D = 0; const yeni = [p[0]];
  for (let i = 1; i < p.length; i += 1) {
    const d = Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y);
    if (D + d >= I && d > 0) {
      const q = { x: p[i - 1].x + ((I - D) / d) * (p[i].x - p[i - 1].x), y: p[i - 1].y + ((I - D) / d) * (p[i].y - p[i - 1].y) };
      yeni.push(q); p.splice(i, 0, q); D = 0;
    } else D += d;
  }
  while (yeni.length < N) yeni.push(p[p.length - 1]);
  return yeni.slice(0, N);
}
function normalle(p) {
  const xs = p.map((q) => q.x); const ys = p.map((q) => q.y);
  const w = Math.max(...xs) - Math.min(...xs) || 1; const h = Math.max(...ys) - Math.min(...ys) || 1;
  const s = p.map((q) => ({ x: (q.x - Math.min(...xs)) * (250 / w), y: (q.y - Math.min(...ys)) * (250 / h) }));
  const cx = s.reduce((a, q) => a + q.x, 0) / N; const cy = s.reduce((a, q) => a + q.y, 0) / N;
  return s.map((q) => ({ x: q.x - cx, y: q.y - cy }));
}
const kalpNoktasi = (t) => ({ x: 16 * Math.sin(t) ** 3, y: -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) });
const SABLONLAR = [[0, 1], [0, -1], [Math.PI, 1], [Math.PI, -1]].map(([bas, yon]) =>
  normalle(yenidenOrnekle(Array.from({ length: 120 }, (_, i) => kalpNoktasi(bas + yon * (i / 119) * 2 * Math.PI)))));
export function kalpMi(ham) {
  if (ham.length < 12 || yol(ham) < 260) return false;
  const p = normalle(yenidenOrnekle(ham));
  const enIyi = Math.min(...SABLONLAR.map((s) => p.reduce((t, q, i) => t + Math.hypot(q.x - s[i].x, q.y - s[i].y), 0) / N));
  const kapali = Math.hypot(ham[0].x - ham[ham.length - 1].x, ham[0].y - ham[ham.length - 1].y) < yol(ham) * 0.18;
  return kapali && 1 - enIyi / (0.5 * Math.hypot(250, 250)) > 0.8;
}

export default function GizliKapi() {
  const [gec, setGec] = useState(false);
  const [iz, setIz] = useState([]);
  const tampon = useRef('');
  const cizim = useRef(null);

  const ac = () => {
    if (!ADRES || gec) return;
    setGec(true);
    const url = hedefAdres();
    setTimeout(() => window.location.assign(url), 420);
  };
  const acRef = useRef(ac); acRef.current = ac;

  useEffect(() => {
    if (!ADRES) return undefined;
    // 1) yazı: kutuların içinde (mobil klavyeler dahil) ve dışında
    const girdi = (e) => {
      const v = e.target && typeof e.target.value === 'string' ? e.target.value : '';
      if (v.trim().toLocaleLowerCase('tr').endsWith(KELIME)) acRef.current();
    };
    const tus = (e) => {
      if (e.target && /input|textarea/i.test(e.target.tagName)) return;
      if (!e.key || e.key.length !== 1) return;
      tampon.current = (tampon.current + e.key.toLocaleLowerCase('tr')).slice(-KELIME.length);
      if (tampon.current === KELIME) acRef.current();
    };
    // 2) çizim: ekranın ortasında başlayan tek parmak çizgisi
    const bas = (e) => {
      if (!e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return;
      if (e.target && /input|textarea|button|select|a/i.test(e.target.tagName)) return;
      const { innerWidth: W, innerHeight: H } = window;
      if (e.clientX < W * 0.15 || e.clientX > W * 0.85 || e.clientY < H * 0.15 || e.clientY > H * 0.85) return;
      cizim.current = [{ x: e.clientX, y: e.clientY }];
    };
    const hareket = (e) => {
      if (!cizim.current || !e.isPrimary) return;
      cizim.current.push({ x: e.clientX, y: e.clientY });
      if (cizim.current.length % 3 === 0 && yol(cizim.current) > 120) setIz(cizim.current.slice());
    };
    const birak = () => {
      const c = cizim.current; cizim.current = null;
      if (c && kalpMi(c)) acRef.current();
      setTimeout(() => setIz([]), 350);
    };
    document.addEventListener('input', girdi, true);
    window.addEventListener('keydown', tus);
    window.addEventListener('pointerdown', bas, { passive: true });
    window.addEventListener('pointermove', hareket, { passive: true });
    window.addEventListener('pointerup', birak, { passive: true });
    window.addEventListener('pointercancel', birak, { passive: true });
    return () => {
      document.removeEventListener('input', girdi, true);
      window.removeEventListener('keydown', tus);
      window.removeEventListener('pointerdown', bas);
      window.removeEventListener('pointermove', hareket);
      window.removeEventListener('pointerup', birak);
      window.removeEventListener('pointercancel', birak);
    };
  }, []);

  if (!ADRES) return null;
  return (
    <>
      <style>{`
        @keyframes gkKalp { 0% { transform: scale(.2); opacity: 0 } 40% { transform: scale(1.25); opacity: 1 } 100% { transform: scale(18); opacity: 0 } }
        @keyframes gkPerde { from { opacity: 0 } to { opacity: 1 } }
      `}</style>
      <button type="button" onClick={ac} aria-label="Bizim Oda" data-testid="gizli-kapi"
        style={{ position: 'fixed', left: 0, top: '46%', zIndex: 900, width: 26, height: 54, border: 'none', borderRadius: '0 14px 14px 0', background: 'rgba(120,20,50,.55)', backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)', fontSize: 14, cursor: 'pointer', opacity: 0.7 }}>
        💞
      </button>
      {iz.length > 1 && (
        <svg style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 901 }} aria-hidden>
          <polyline points={iz.map((q) => `${q.x},${q.y}`).join(' ')} fill="none" stroke="rgba(255,110,150,.65)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {gec && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'grid', placeItems: 'center', background: 'radial-gradient(circle, #6a0f2c, #12030a)', animation: 'gkPerde .35s ease both' }} aria-hidden>
          <span style={{ fontSize: 80, animation: 'gkKalp .8s ease-in both' }}>❤️‍🔥</span>
        </div>
      )}
    </>
  );
}
