// 🎨 TERABITHIA BİRLİKTE BOYAMA — Beyaz Zeminli Siyah Çizim Şablonları
// Araba, Manzara, Çiçek, Doğa ve Boş Beyaz Tuval + Kendi Fotoğrafını Boyama Sayfasına Çevirme

export const BOYAMA_W = 640;
export const BOYAMA_H = 480;

export const BOYAMA_SABLONLARI = [
  { id: 'araba', ad: 'Araba', emoji: '🚗' },
  { id: 'manzara', ad: 'Manzara', emoji: '🏔️' },
  { id: 'cicek', ad: 'Çiçek', emoji: '🌸' },
  { id: 'doga', ad: 'Doğa', emoji: '🦋' },
  { id: 'bos', ad: 'Beyaz Sayfa', emoji: '📄' },
];

export const BOYAMA_RENKLERI = [
  '#ef4444', // kırmızı
  '#ff5e9c', // pembe
  '#a855f7', // mor
  '#3b82f6', // mavi
  '#06b6d4', // turkuaz
  '#22c55e', // yeşil
  '#eab308', // sarı
  '#f97316', // turuncu
  '#92400e', // kahverengi
  '#f5cf87', // altın
  '#111827', // siyah
  '#ffffff', // beyaz
];

/** Seçili şablonun siyah çizgilerini şeffaf üst tuvale (lineCanvas) çizer. */
export function sablonCiz(ctx, sablonId) {
  ctx.clearRect(0, 0, BOYAMA_W, BOYAMA_H);
  if (sablonId === 'bos' || sablonId === 'foto') return;

  ctx.save();
  ctx.strokeStyle = '#14141f';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const circle = (x, y, r) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
  };

  if (sablonId === 'araba') {
    // Gökyüzü güneşi & bulutlar
    circle(545, 76, 34);
    for (let i = 0; i < 8; i += 1) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(545 + Math.cos(a) * 42, 76 + Math.sin(a) * 42);
      ctx.lineTo(545 + Math.cos(a) * 54, 76 + Math.sin(a) * 54);
      ctx.stroke();
    }
    // Bulut 1
    ctx.beginPath();
    ctx.moveTo(75, 110);
    ctx.bezierCurveTo(60, 110, 58, 86, 80, 82);
    ctx.bezierCurveTo(88, 60, 126, 58, 138, 78);
    ctx.bezierCurveTo(162, 76, 174, 96, 158, 110);
    ctx.closePath();
    ctx.stroke();
    // Bulut 2
    ctx.beginPath();
    ctx.moveTo(270, 92);
    ctx.bezierCurveTo(256, 92, 256, 72, 276, 69);
    ctx.bezierCurveTo(286, 52, 318, 52, 328, 68);
    ctx.bezierCurveTo(348, 68, 354, 86, 340, 92);
    ctx.closePath();
    ctx.stroke();

    // Uzak tepeler & yol çizgisi
    ctx.beginPath();
    ctx.moveTo(0, 310);
    ctx.quadraticCurveTo(110, 235, 220, 295);
    ctx.quadraticCurveTo(340, 220, 480, 295);
    ctx.quadraticCurveTo(560, 250, 640, 295);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 382);
    ctx.lineTo(640, 382);
    ctx.stroke();
    // Yol şeritleri
    [40, 175, 310, 445, 560].forEach((x) => {
      ctx.strokeRect(x, 422, 65, 16);
    });

    // Spor Araba Gövdesi
    ctx.beginPath();
    ctx.moveTo(92, 345);
    ctx.lineTo(84, 300);
    ctx.quadraticCurveTo(96, 265, 168, 254);
    ctx.lineTo(232, 186);
    ctx.quadraticCurveTo(325, 174, 418, 192);
    ctx.lineTo(488, 254);
    ctx.quadraticCurveTo(552, 262, 562, 305);
    ctx.lineTo(556, 345);
    ctx.closePath();
    ctx.stroke();

    // Arka spoyler
    ctx.beginPath();
    ctx.moveTo(96, 276);
    ctx.lineTo(74, 244);
    ctx.lineTo(106, 244);
    ctx.lineTo(118, 268);
    ctx.closePath();
    ctx.stroke();

    // Camlar (ön ve arka ayrı boyanabilir kapalı alanlar)
    ctx.beginPath();
    ctx.moveTo(242, 200);
    ctx.lineTo(322, 196);
    ctx.lineTo(322, 254);
    ctx.lineTo(192, 254);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(338, 196);
    ctx.lineTo(410, 204);
    ctx.lineTo(468, 254);
    ctx.lineTo(338, 254);
    ctx.closePath();
    ctx.stroke();

    // Kapı çizgisi + kapı kolu + yan şerit
    ctx.beginPath();
    ctx.moveTo(328, 254);
    ctx.lineTo(328, 345);
    ctx.stroke();
    ctx.strokeRect(348, 274, 34, 10);

    // Ön far ve arka stop lambası
    ctx.beginPath();
    ctx.ellipse(534, 294, 20, 11, -0.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(104, 296, 15, 10, 0.2, 0, Math.PI * 2);
    ctx.stroke();

    // Tekerlek yuvaları + lastik + jant
    [194, 464].forEach((cx) => {
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx, 352, 54, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      circle(cx, 352, 50);
      circle(cx, 352, 28);
      circle(cx, 352, 10);
      for (let k = 0; k < 5; k += 1) {
        const a = (k * Math.PI * 2) / 5;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 10, 352 + Math.sin(a) * 10);
        ctx.lineTo(cx + Math.cos(a) * 28, 352 + Math.sin(a) * 28);
        ctx.stroke();
      }
    });
  } else if (sablonId === 'manzara') {
    // Güneş
    circle(320, 120, 44);
    // Bulutlar
    [
      [110, 96],
      [510, 90],
    ].forEach(([bx, by]) => {
      ctx.beginPath();
      ctx.moveTo(bx - 42, by + 16);
      ctx.bezierCurveTo(bx - 56, by + 16, bx - 54, by - 6, bx - 32, by - 10);
      ctx.bezierCurveTo(bx - 22, by - 32, bx + 16, by - 32, bx + 26, by - 12);
      ctx.bezierCurveTo(bx + 52, by - 12, bx + 58, by + 12, bx + 42, by + 16);
      ctx.closePath();
      ctx.stroke();
    });

    // 3 Büyük Dağ + kar zirveleri
    ctx.beginPath();
    ctx.moveTo(0, 295);
    ctx.lineTo(140, 128);
    ctx.lineTo(275, 295);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(97, 179);
    ctx.lineTo(122, 194);
    ctx.lineTo(142, 174);
    ctx.lineTo(164, 194);
    ctx.lineTo(183, 180);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(215, 295);
    ctx.lineTo(365, 106);
    ctx.lineTo(525, 295);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(316, 168);
    ctx.lineTo(346, 188);
    ctx.lineTo(368, 162);
    ctx.lineTo(395, 188);
    ctx.lineTo(418, 168);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(430, 295);
    ctx.lineTo(558, 146);
    ctx.lineTo(640, 250);
    ctx.lineTo(640, 295);
    ctx.closePath();
    ctx.stroke();

    // Göl ufuk çizgisi & kıyı
    ctx.beginPath();
    ctx.moveTo(0, 295);
    ctx.lineTo(640, 295);
    ctx.stroke();

    // Sol kıyıda sevimli kulübe + çam ağaçları
    ctx.beginPath();
    ctx.moveTo(0, 355);
    ctx.quadraticCurveTo(130, 330, 210, 385);
    ctx.quadraticCurveTo(130, 425, 0, 435);
    ctx.closePath();
    ctx.stroke();

    // Kulübe
    ctx.strokeRect(52, 295, 76, 56);
    ctx.beginPath();
    ctx.moveTo(40, 295);
    ctx.lineTo(90, 252);
    ctx.lineTo(140, 295);
    ctx.closePath();
    ctx.stroke();
    ctx.strokeRect(78, 320, 22, 31);
    circle(90, 278, 8);

    // Çam ağacı (sağ kıyı)
    ctx.beginPath();
    ctx.moveTo(640, 340);
    ctx.quadraticCurveTo(510, 330, 468, 400);
    ctx.quadraticCurveTo(535, 440, 640, 445);
    ctx.closePath();
    ctx.stroke();

    [548, 598].forEach((tx, idx) => {
      const topY = idx === 0 ? 255 : 275;
      ctx.strokeRect(tx - 7, 344, 14, 24);
      ctx.beginPath();
      ctx.moveTo(tx, topY);
      ctx.lineTo(tx - 32, topY + 46);
      ctx.lineTo(tx + 32, topY + 46);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(tx, topY + 26);
      ctx.lineTo(tx - 38, topY + 76);
      ctx.lineTo(tx + 38, topY + 76);
      ctx.closePath();
      ctx.stroke();
    });

    // Gölde yelkenli tekne
    ctx.beginPath();
    ctx.moveTo(270, 382);
    ctx.lineTo(390, 382);
    ctx.lineTo(368, 412);
    ctx.lineTo(290, 412);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(330, 382);
    ctx.lineTo(330, 310);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(330, 312);
    ctx.lineTo(382, 374);
    ctx.lineTo(330, 374);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(324, 324);
    ctx.lineTo(286, 374);
    ctx.lineTo(324, 374);
    ctx.closePath();
    ctx.stroke();
  } else if (sablonId === 'cicek') {
    // Büyük katmerli Şakayık & Çiçek Buketi + Kelebek
    const drawFlower = (cx, cy, rOuter, petals) => {
      for (let i = 0; i < petals; i += 1) {
        const a = (i * Math.PI * 2) / petals;
        const px = cx + Math.cos(a) * (rOuter * 0.68);
        const py = cy + Math.sin(a) * (rOuter * 0.68);
        ctx.beginPath();
        ctx.ellipse(px, py, rOuter * 0.56, rOuter * 0.36, a, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx, cy, rOuter * 0.38, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      circle(cx, cy, rOuter * 0.38);
      circle(cx, cy, rOuter * 0.16);
    };

    // Saplar & Vazo
    ctx.beginPath();
    ctx.moveTo(235, 310);
    ctx.quadraticCurveTo(210, 380, 245, 456);
    ctx.lineTo(395, 456);
    ctx.quadraticCurveTo(430, 380, 405, 310);
    ctx.closePath();
    ctx.stroke();
    // Vazo üzerindeki kalp
    ctx.beginPath();
    ctx.moveTo(320, 366);
    ctx.bezierCurveTo(300, 342, 266, 366, 320, 412);
    ctx.bezierCurveTo(374, 366, 340, 342, 320, 366);
    ctx.closePath();
    ctx.stroke();

    // Yapraklar
    [
      [182, 294, -0.5],
      [458, 294, 0.5],
      [230, 270, -0.9],
      [410, 270, 0.9],
    ].forEach(([lx, ly, rot]) => {
      ctx.beginPath();
      ctx.ellipse(lx, ly, 48, 22, rot, 0, Math.PI * 2);
      ctx.stroke();
    });

    // 3 Büyük Çiçek
    drawFlower(320, 152, 82, 8);
    drawFlower(186, 212, 62, 7);
    drawFlower(454, 212, 62, 7);

    // Köşede kelebek
    const bx = 548;
    const by = 88;
    ctx.beginPath();
    ctx.ellipse(bx - 22, by - 12, 26, 18, -0.4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(bx + 22, by - 12, 26, 18, 0.4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(bx - 16, by + 14, 18, 13, 0.4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(bx + 16, by + 14, 18, 13, -0.4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(bx, by, 5, 22, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (sablonId === 'doga') {
    // Terabithia Büyülü Orman: Ağaç + Dere + Mantarlar + Kelebek + Hilal Ay
    // Hilal Ay & Yıldızlar
    ctx.beginPath();
    ctx.arc(535, 84, 38, 0.4, Math.PI * 1.75);
    ctx.quadraticCurveTo(514, 86, 566, 100);
    ctx.closePath();
    ctx.stroke();

    // Zemin tepeleri & kıvrılan dere
    ctx.beginPath();
    ctx.moveTo(0, 322);
    ctx.quadraticCurveTo(180, 286, 330, 326);
    ctx.quadraticCurveTo(490, 290, 640, 324);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(270, 314);
    ctx.bezierCurveTo(220, 365, 360, 410, 295, 480);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(355, 322);
    ctx.bezierCurveTo(320, 370, 445, 412, 405, 480);
    ctx.stroke();

    // Sol büyük Terabithia ağacı
    ctx.beginPath();
    ctx.moveTo(106, 345);
    ctx.quadraticCurveTo(116, 260, 108, 200);
    ctx.lineTo(156, 200);
    ctx.quadraticCurveTo(150, 265, 168, 345);
    ctx.closePath();
    ctx.stroke();

    // Ağaç yaprak bulutları
    circle(132, 132, 66);
    circle(78, 168, 48);
    circle(188, 168, 50);

    // Mantarlar
    [
      [485, 388, 36],
      [554, 414, 26],
      [96, 412, 30],
    ].forEach(([mx, my, r]) => {
      ctx.strokeRect(mx - r * 0.28, my, r * 0.56, r * 0.8);
      ctx.beginPath();
      ctx.arc(mx, my, r, Math.PI, 0);
      ctx.closePath();
      ctx.stroke();
      circle(mx - r * 0.35, my - r * 0.35, r * 0.16);
      circle(mx + r * 0.32, my - r * 0.42, r * 0.14);
      circle(mx, my - r * 0.62, r * 0.12);
    });

    // Ortada büyük kelebek
    const kx = 365;
    const ky = 172;
    ctx.beginPath();
    ctx.ellipse(kx - 36, ky - 18, 40, 26, -0.35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(kx + 36, ky - 18, 40, 26, 0.35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(kx - 28, ky + 20, 28, 20, 0.4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(kx + 28, ky + 20, 28, 20, -0.4, 0, Math.PI * 2);
    ctx.stroke();
    circle(kx - 38, ky - 18, 11);
    circle(kx + 38, ky - 18, 11);
    ctx.beginPath();
    ctx.ellipse(kx, ky, 7, 32, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Yüklenen fotoğrafı boyama tuvaline hazırlar.
 * eskiz=true: Beyaz zeminli siyah-beyaz boyama sayfası (kenar çizimi) üretir!
 * eskiz=false: Temiz sıkıştırılmış renkli fotoğraf döndürür (üstüne boyama yapılır).
 */
export function fotoBoyamayaHazirla(file, eskiz = true) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('okunamadi'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('gecersiz'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = BOYAMA_W;
        canvas.height = BOYAMA_H;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, BOYAMA_W, BOYAMA_H);

        // Resmi beyaz tuvale ortalayarak sığdır
        const scale = Math.min(BOYAMA_W / img.width, BOYAMA_H / img.height);
        const dw = Math.round(img.width * scale);
        const dh = Math.round(img.height * scale);
        const dx = Math.round((BOYAMA_W - dw) / 2);
        const dy = Math.round((BOYAMA_H - dh) / 2);
        ctx.drawImage(img, dx, dy, dw, dh);

        if (eskiz) {
          // Beyaz zeminli siyah çizim (Sobel kenar filtresi -> boyama kitabı efekti!)
          const src = ctx.getImageData(0, 0, BOYAMA_W, BOYAMA_H);
          const d = src.data;
          const gray = new Uint8Array(BOYAMA_W * BOYAMA_H);
          for (let i = 0; i < gray.length; i += 1) {
            const p = i * 4;
            gray[i] = (d[p] * 77 + d[p + 1] * 150 + d[p + 2] * 29) >> 8;
          }
          const out = ctx.createImageData(BOYAMA_W, BOYAMA_H);
          const od = out.data;
          for (let y = 1; y < BOYAMA_H - 1; y += 1) {
            for (let x = 1; x < BOYAMA_W - 1; x += 1) {
              const i = y * BOYAMA_W + x;
              const gx =
                -gray[i - BOYAMA_W - 1] +
                gray[i - BOYAMA_W + 1] -
                2 * gray[i - 1] +
                2 * gray[i + 1] -
                gray[i + BOYAMA_W - 1] +
                gray[i + BOYAMA_W + 1];
              const gy =
                -gray[i - BOYAMA_W - 1] -
                2 * gray[i - BOYAMA_W] -
                gray[i - BOYAMA_W + 1] +
                gray[i + BOYAMA_W - 1] +
                2 * gray[i + BOYAMA_W] +
                gray[i + BOYAMA_W + 1];
              const mag = Math.min(255, Math.sqrt(gx * gx + gy * gy));
              const v = mag > 42 ? Math.max(20, 255 - mag * 2.2) : 255;
              const p = i * 4;
              od[p] = v;
              od[p + 1] = v;
              od[p + 2] = v;
              od[p + 3] = 255;
            }
          }
          // Kenar pikselleri beyaz bırak
          for (let x = 0; x < BOYAMA_W; x += 1) {
            const t = x * 4;
            const b = ((BOYAMA_H - 1) * BOYAMA_W + x) * 4;
            od[t] = od[t + 1] = od[t + 2] = od[t + 3] = 255;
            od[b] = od[b + 1] = od[b + 2] = od[b + 3] = 255;
          }
          ctx.putImageData(out, 0, 0);
        }

        let url = canvas.toDataURL('image/jpeg', 0.68);
        if (url.length > 480000) url = canvas.toDataURL('image/jpeg', 0.48);
        resolve(url);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

/** İki tuval (paint + çizgi sınırı) üzerinde hızlı kova doldurma (flood-fill). */
export function kovaDoldur(paintCtx, lineCtx, nx, ny, hexRenk) {
  const sx = Math.max(0, Math.min(BOYAMA_W - 1, Math.round(nx * BOYAMA_W)));
  const sy = Math.max(0, Math.min(BOYAMA_H - 1, Math.round(ny * BOYAMA_H)));

  const paintImg = paintCtx.getImageData(0, 0, BOYAMA_W, BOYAMA_H);
  const lineImg = lineCtx.getImageData(0, 0, BOYAMA_W, BOYAMA_H);
  const pd = paintImg.data;
  const ld = lineImg.data;

  // Seçilen nokta siyah çizginin üzerindeyse doldurma
  const startIdx = (sy * BOYAMA_W + sx) * 4;
  if (ld[startIdx + 3] > 100 && ld[startIdx] < 120 && ld[startIdx + 1] < 120 && ld[startIdx + 2] < 120) {
    return;
  }

  const rNew = parseInt(hexRenk.slice(1, 3), 16);
  const gNew = parseInt(hexRenk.slice(3, 5), 16);
  const bNew = parseInt(hexRenk.slice(5, 7), 16);

  const r0 = pd[startIdx];
  const g0 = pd[startIdx + 1];
  const b0 = pd[startIdx + 2];
  if (Math.abs(r0 - rNew) < 10 && Math.abs(g0 - gNew) < 10 && Math.abs(b0 - bNew) < 10) return;

  const isBoundary = (i) => ld[i + 3] > 90 && ld[i] < 140 && ld[i + 1] < 140 && ld[i + 2] < 140;
  const matchesTarget = (i) =>
    Math.abs(pd[i] - r0) < 38 && Math.abs(pd[i + 1] - g0) < 38 && Math.abs(pd[i + 2] - b0) < 38;

  const visited = new Uint8Array(BOYAMA_W * BOYAMA_H);
  const stack = [sx, sy];

  while (stack.length > 0) {
    const y = stack.pop();
    const x = stack.pop();
    const pix = y * BOYAMA_W + x;
    if (visited[pix]) continue;
    const i = pix * 4;
    if (isBoundary(i) || !matchesTarget(i)) continue;
    visited[pix] = 1;
    pd[i] = rNew;
    pd[i + 1] = gNew;
    pd[i + 2] = bNew;
    pd[i + 3] = 255;

    if (x > 0) stack.push(x - 1, y);
    if (x < BOYAMA_W - 1) stack.push(x + 1, y);
    if (y > 0) stack.push(x, y - 1);
    if (y < BOYAMA_H - 1) stack.push(x, y + 1);
  }

  paintCtx.putImageData(paintImg, 0, 0);
}
