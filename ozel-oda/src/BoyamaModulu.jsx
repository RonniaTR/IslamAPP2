import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BOYAMA_W,
  BOYAMA_H,
  BOYAMA_SABLONLARI,
  BOYAMA_RENKLERI,
  sablonCiz,
  fotoBoyamayaHazirla,
  kovaDoldur,
} from './boyamaSablonlari';

// 🎨 BİRLİKTE BOYAMA MODÜLÜ
// - Beyaz zeminli şablonlar (Araba, Manzara, Çiçek, Doğa, Beyaz Sayfa) + Kendi Fotoğrafını Ekle (Eskiz veya Orijinal)
// - İki katmanlı tuval: alt tuval renkleri tutar, üst tuval siyah çizgileri (multiply) korur → çizgiler asla bozulmaz!
// - Fırça, Kova (İçi Doldur), Silgi — kim ne yaparsa ANINDA iki ekrana birden işlenir!
// - Sıra Sende ↔ Sıra Ondan sırayla boyama (veya tek dokunuşla "Aynı Anda" serbest mod).

export default function BoyamaModulu({
  benimYer,
  onunYer,
  kimAdi,
  onunAdi,
  oda,
  hamleler,
  onHamleGonder,
  onAyarGuncelle,
  onTemizle,
  onKapat,
}) {
  const sablonId = oda.boyamaSablon || 'araba';
  const fotoSrc = oda.boyamaFoto || '';
  const fotoEskiz = oda.boyamaFotoEskiz !== false;
  const siraSlot = oda.boyamaSira || 'a';
  const siraModu = oda.boyamaMod || 'sira'; // 'sira' | 'serbest'
  const siraBende = siraModu === 'serbest' || siraSlot === benimYer;

  const [arac, setArac] = useState('kova'); // 'kova' | 'firca' | 'silgi'
  const [renk, setRenk] = useState('#ff5e9c');
  const [kalinlik, setKalinlik] = useState(10);
  const [eskizSecimi, setEskizSecimi] = useState(true);
  const [yukleniyor, setYukleniyor] = useState(false);

  const paintRef = useRef(null);
  const lineRef = useRef(null);
  const fotoInputRef = useRef(null);
  const ciziyorRef = useRef(false);
  const aktifNoktalarRef = useRef([]);
  const islenenHamlelerRef = useRef(new Set());

  // Çizgiyi alt tuvale çiz (normalize 0..1 koordinatlarla — telefon ve tablet birebir uyumlu)
  const cizgiUygula = useCallback((noktalar, cRenk, cKalin) => {
    const canvas = paintRef.current;
    if (!canvas || !noktalar || noktalar.length === 0) return;
    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.strokeStyle = cRenk;
    ctx.fillStyle = cRenk;
    ctx.lineWidth = cKalin;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (noktalar.length === 1) {
      ctx.beginPath();
      ctx.arc(noktalar[0][0] * BOYAMA_W, noktalar[0][1] * BOYAMA_H, cKalin / 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(noktalar[0][0] * BOYAMA_W, noktalar[0][1] * BOYAMA_H);
      for (let i = 1; i < noktalar.length; i += 1) {
        ctx.lineTo(noktalar[i][0] * BOYAMA_W, noktalar[i][1] * BOYAMA_H);
      }
      ctx.stroke();
    }
    ctx.restore();
  }, []);

  // Beyaz zemini + seçili şablonu/fotoğrafı yükle
  const tuvaliHazirla = useCallback(() => {
    const pCanvas = paintRef.current;
    const lCanvas = lineRef.current;
    if (!pCanvas || !lCanvas) return;
    const pCtx = pCanvas.getContext('2d');
    const lCtx = lCanvas.getContext('2d');

    pCtx.fillStyle = '#ffffff';
    pCtx.fillRect(0, 0, BOYAMA_W, BOYAMA_H);
    lCtx.clearRect(0, 0, BOYAMA_W, BOYAMA_H);

    if (sablonId === 'foto' && fotoSrc) {
      const img = new Image();
      img.onload = () => {
        if (fotoEskiz) {
          lCtx.clearRect(0, 0, BOYAMA_W, BOYAMA_H);
          lCtx.drawImage(img, 0, 0, BOYAMA_W, BOYAMA_H);
        } else {
          pCtx.drawImage(img, 0, 0, BOYAMA_W, BOYAMA_H);
        }
      };
      img.src = fotoSrc;
    } else {
      sablonCiz(lCtx, sablonId);
    }
  }, [sablonId, fotoSrc, fotoEskiz]);

  // Şablon veya temizleme sayacı değiştiğinde tuvali sıfırla ve mevcut hamleleri baştan oynat
  const temizleSayac = oda.boyamaTemizleTs || 0;
  useEffect(() => {
    islenenHamlelerRef.current = new Set();
    tuvaliHazirla();
  }, [tuvaliHazirla, temizleSayac]);

  // Gelen canlı boyama hamlelerini anında uygula
  useEffect(() => {
    const pCanvas = paintRef.current;
    const lCanvas = lineRef.current;
    if (!pCanvas || !lCanvas) return;
    const pCtx = pCanvas.getContext('2d');
    const lCtx = lCanvas.getContext('2d');

    hamleler.forEach((h) => {
      if ((h.yerelTs || 0) < temizleSayac) return;
      if (islenenHamlelerRef.current.has(h.id)) return;
      islenenHamlelerRef.current.add(h.id);
      if (h.tip === 'boya_cizgi' && Array.isArray(h.noktalar)) {
        cizgiUygula(h.noktalar, h.renk || '#ff5e9c', h.kalinlik || 10);
      } else if (h.tip === 'boya_doldur' && typeof h.x === 'number' && typeof h.y === 'number') {
        kovaDoldur(pCtx, lCtx, h.x, h.y, h.renk || '#ff5e9c');
      }
    });
  }, [hamleler, temizleSayac, cizgiUygula]);

  const koordinatAl = (e) => {
    const canvas = paintRef.current;
    if (!canvas) return [0, 0];
    const rect = canvas.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    return [Number(nx.toFixed(4)), Number(ny.toFixed(4))];
  };

  const onDown = (e) => {
    if (!siraBende) return;
    e.preventDefault();
    const [nx, ny] = koordinatAl(e);

    if (arac === 'kova') {
      const pCtx = paintRef.current.getContext('2d');
      const lCtx = lineRef.current.getContext('2d');
      kovaDoldur(pCtx, lCtx, nx, ny, renk);
      onHamleGonder('boya_doldur', { x: nx, y: ny, renk });
      // Sıra sıra modunda kova doldurunca sıra otomatik karşıya geçer!
      if (siraModu === 'sira') {
        onAyarGuncelle({ boyamaSira: onunYer });
      }
      return;
    }

    ciziyorRef.current = true;
    aktifNoktalarRef.current = [[nx, ny]];
    const cRenk = arac === 'silgi' ? '#ffffff' : renk;
    cizgiUygula([[nx, ny]], cRenk, kalinlik);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
  };

  const onMove = (e) => {
    if (!ciziyorRef.current || !siraBende) return;
    e.preventDefault();
    const [nx, ny] = koordinatAl(e);
    const arr = aktifNoktalarRef.current;
    const son = arr[arr.length - 1];
    if (son && Math.hypot(nx - son[0], ny - son[1]) < 0.005) return;
    arr.push([nx, ny]);
    const cRenk = arac === 'silgi' ? '#ffffff' : renk;
    cizgiUygula([son, [nx, ny]], cRenk, kalinlik);
  };

  const onUp = () => {
    if (!ciziyorRef.current) return;
    ciziyorRef.current = false;
    const ham = aktifNoktalarRef.current;
    aktifNoktalarRef.current = [];
    if (!ham.length) return;
    // Firestore boyutunu hafif tutmak için fazla noktaları seyrelt
    const adim = ham.length > 90 ? Math.ceil(ham.length / 90) : 1;
    const sade = ham.filter((_, idx) => idx % adim === 0 || idx === ham.length - 1);
    const cRenk = arac === 'silgi' ? '#ffffff' : renk;
    onHamleGonder('boya_cizgi', { noktalar: sade, renk: cRenk, kalinlik });
    // Sıra sıra modunda fırça hamlesi bitince sıra otomatik karşıya geçer!
    if (siraModu === 'sira') {
      onAyarGuncelle({ boyamaSira: onunYer });
    }
  };

  const fotoYukle = async (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!f) return;
    setYukleniyor(true);
    try {
      const dataUrl = await fotoBoyamayaHazirla(f, eskizSecimi);
      onAyarGuncelle({
        boyamaSablon: 'foto',
        boyamaFoto: dataUrl,
        boyamaFotoEskiz: eskizSecimi,
        boyamaTemizleTs: Date.now(),
        boyamaSira: benimYer,
      });
    } catch {
      /* ignore */
    } finally {
      setYukleniyor(false);
    }
  };

  return (
    <div className="boyama-kaplama">
      {/* Üst Başlık + Sıra Göstergesi */}
      <div className="boyama-ust">
        <div className="boyama-baslik">
          <strong>🎨 Birlikte Boyama</strong>
          <span className={`boyama-sira-hap ${siraBende ? 'bende' : 'onda'}`}>
            {siraModu === 'serbest'
              ? '⚡ İkiniz Aynı Anda'
              : siraBende
              ? `✨ Sıra Sende (${kimAdi})!`
              : `⏳ Sıra ${onunAdi}'de…`}
          </span>
        </div>
        <div className="boyama-ust-btn">
          <button
            type="button"
            className="boyama-mini-btn"
            onClick={() =>
              onAyarGuncelle({
                boyamaMod: siraModu === 'sira' ? 'serbest' : 'sira',
                boyamaSira: benimYer,
              })
            }
          >
            {siraModu === 'sira' ? '🔄 Sıra Sıra' : '⚡ Aynı Anda'}
          </button>
          {siraModu === 'sira' && (
            <button
              type="button"
              className="boyama-mini-btn altin-mini"
              onClick={() => onAyarGuncelle({ boyamaSira: siraBende ? onunYer : benimYer })}
            >
              {siraBende ? `Sırayı ${onunAdi}'e Ver ➡` : 'Sırayı Al ✨'}
            </button>
          )}
          <button type="button" className="kapat-x" onClick={onKapat} aria-label="Boyamayı Kapat">
            ✕
          </button>
        </div>
      </div>

      {/* Şablon Seçici + Kendi Fotoğrafını Ekle */}
      <div className="boyama-sablonlar">
        {BOYAMA_SABLONLARI.map((s) => (
          <button
            key={s.id}
            type="button"
            className={`paket ${sablonId === s.id ? 'secili' : ''}`}
            onClick={() =>
              onAyarGuncelle({
                boyamaSablon: s.id,
                boyamaFoto: '',
                boyamaTemizleTs: Date.now(),
              })
            }
          >
            {s.emoji} {s.ad}
          </button>
        ))}
        <button
          type="button"
          className={`paket ${sablonId === 'foto' ? 'secili' : ''}`}
          disabled={yukleniyor}
          onClick={() => fotoInputRef.current && fotoInputRef.current.click()}
        >
          {yukleniyor ? '⏳ Hazırlanıyor…' : `📸 Foto Ekle (${eskizSecimi ? 'Eskiz' : 'Renkli'})`}
        </button>
        <button
          type="button"
          className="paket"
          onClick={() => setEskizSecimi((v) => !v)}
          title="Fotoğraf yüklerken siyah-beyaz boyama çizimine çevrilsin mi?"
        >
          {eskizSecimi ? '✏️ Eskiz Açık' : '🖼️ Renkli Foto'}
        </button>
        <input
          ref={fotoInputRef}
          type="file"
          accept="image/*"
          onChange={fotoYukle}
          style={{ display: 'none' }}
        />
      </div>

      {/* Beyaz Boyama Tuvali (İki Katmanlı: Renkler + Üstte Siyah Çizgi Koruma) */}
      <div className="boyama-tuval-dis">
        <div className={`boyama-tuval-kutu ${!siraBende ? 'kilitli-tuval' : ''}`}>
          <canvas
            ref={paintRef}
            width={BOYAMA_W}
            height={BOYAMA_H}
            className="boyama-canvas"
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
          />
          <canvas
            ref={lineRef}
            width={BOYAMA_W}
            height={BOYAMA_H}
            className="boyama-canvas-cizgi"
            aria-hidden
          />
          {!siraBende && (
            <div className="boyama-bekle-serit">
              ⏳ Sıra {onunAdi}&apos;de — yaptığı boyamalar anında burada görünüyor…
            </div>
          )}
        </div>
      </div>

      {/* Alt Araçlar: Kova, Fırça, Silgi, Kalınlık, Renk Paleti, Temizle */}
      <div className="boyama-araclar">
        <div className="boyama-arac-ust">
          <div className="boyama-arac-grup">
            <button
              type="button"
              className={`paket ${arac === 'kova' ? 'secili' : ''}`}
              onClick={() => setArac('kova')}
            >
              🪣 İçi Doldur
            </button>
            <button
              type="button"
              className={`paket ${arac === 'firca' ? 'secili' : ''}`}
              onClick={() => setArac('firca')}
            >
              🖌️ Fırça
            </button>
            <button
              type="button"
              className={`paket ${arac === 'silgi' ? 'secili' : ''}`}
              onClick={() => setArac('silgi')}
            >
              🧽 Silgi
            </button>
          </div>
          <div className="boyama-arac-grup">
            {[
              [5, 'İnce'],
              [11, 'Orta'],
              [22, 'Kalın'],
            ].map(([k, l]) => (
              <button
                key={k}
                type="button"
                className={`paket ${kalinlik === k ? 'secili' : ''}`}
                onClick={() => setKalinlik(k)}
              >
                {l}
              </button>
            ))}
            <button type="button" className="paket" onClick={onTemizle}>
              🗑️ Temizle
            </button>
          </div>
        </div>

        <div className="boyama-renkler">
          {BOYAMA_RENKLERI.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={`Renk ${c}`}
              className={`renk-top ${renk === c && arac !== 'silgi' ? 'secili' : ''}`}
              style={{ background: c }}
              onClick={() => {
                setRenk(c);
                if (arac === 'silgi') setArac('firca');
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
