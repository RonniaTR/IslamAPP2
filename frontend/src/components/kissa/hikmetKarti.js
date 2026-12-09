import { katmanUrl } from '../../data/kissaGorsel';

// 🖼️ HİKMET KARTI — kıssanın resmi + başlık + hikmet cümlesi, 1080×1350 paylaşılabilir görsel.
// Tarayıcıda çizilir (canvas); paylaşma desteklenmiyorsa indirilir.

const yukle = (src) => new Promise((ok, hata) => { const i = new Image(); i.onload = () => ok(i); i.onerror = hata; i.src = src; });

function satirla(ctx, metin, genislik) {
  const kel = metin.split(/\s+/); const sat = []; let s = '';
  for (const k of kel) { const d = s ? `${s} ${k}` : k; if (ctx.measureText(d).width > genislik && s) { sat.push(s); s = k; } else s = d; }
  if (s) sat.push(s);
  return sat;
}

export function hikmetCumlesi(story) {
  const ders = story.lesson || story.paragraphs?.[story.paragraphs.length - 1] || '';
  const cum = ders.match(/[^.!?…]+[.!?…]+/g) || [ders];
  let s = '';
  for (const c of cum) { if ((s + c).length > 190 && s) break; s += c; }
  return s.trim();
}

export async function hikmetKartiCiz(story, { anlatici, uygulama = 'İslami Yaşam', vurgu = '#f6d48a' } = {}) {
  const W = 1080, H = 1350;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  try { await document.fonts?.ready; } catch { /* yok */ }
  const [a, o] = await Promise.all([yukle(katmanUrl(story.id, 'arka')), yukle(katmanUrl(story.id, 'on'))]);
  // resim: üstte, kartın %70'i (cover)
  const ih = H * 0.74; const s = Math.max(W / a.width, ih / a.height);
  const dw = a.width * s, dh = a.height * s;
  x.drawImage(a, (W - dw) / 2, ih - dh, dw, dh); x.drawImage(o, (W - dw) / 2, ih - dh, dw, dh);
  const g = x.createLinearGradient(0, ih * 0.35, 0, H);
  g.addColorStop(0, 'rgba(10,8,18,0)'); g.addColorStop(0.45, 'rgba(10,8,18,0.82)'); g.addColorStop(0.62, '#0c0a16'); g.addColorStop(1, '#0c0a16');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  // ince altın çerçeve
  x.strokeStyle = 'rgba(246,212,138,0.55)'; x.lineWidth = 3; x.strokeRect(36, 36, W - 72, H - 72);
  x.textAlign = 'center';
  x.fillStyle = vurgu; x.font = '800 30px "Inter", system-ui, sans-serif';
  x.fillText('✦  KISSADAN HİSSE  ✦', W / 2, H * 0.6);
  x.fillStyle = '#fff8ea'; x.font = '800 76px "Fraunces", Georgia, serif';
  x.fillText(story.title, W / 2, H * 0.6 + 92);
  x.font = 'italic 38px "Fraunces", Georgia, serif'; x.fillStyle = 'rgba(255,244,222,0.92)';
  const sat = satirla(x, `“${hikmetCumlesi(story)}”`, W - 200).slice(0, 5);
  sat.forEach((l, i) => x.fillText(l, W / 2, H * 0.6 + 170 + i * 54));
  x.font = '600 26px "Inter", system-ui, sans-serif'; x.fillStyle = 'rgba(255,240,210,0.6)';
  x.fillText(`${uygulama} · Kıssalar${anlatici ? ` · Anlatım: ${anlatici}` : ''}`, W / 2, H - 70);
  return new Promise((ok) => c.toBlob((b) => ok(b), 'image/jpeg', 0.9));
}

export async function hikmetKartiPaylas(story, ops) {
  const blob = await hikmetKartiCiz(story, ops);
  const ad = `hikmet-${story.id}.jpg`;
  const dosya = typeof File !== 'undefined' ? new File([blob], ad, { type: 'image/jpeg' }) : null;
  try {
    if (dosya && navigator.canShare?.({ files: [dosya] })) { await navigator.share({ files: [dosya], title: story.title, text: hikmetCumlesi(story) }); return 'paylasildi'; }
  } catch (e) { if (e?.name === 'AbortError') return 'vazgecildi'; }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = ad; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return 'indirildi';
}
