import Peer from 'peerjs';

// 🎥 İki kişilik görüntülü bağlantı (PeerJS).
// Her iki taraf da birbirini arar; ilk gelen akış kullanılır, fazlası kapatılır.

const ICE = [
  { urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] },
  { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478'], username: 'peerjs', credential: 'peerjsp' },
];
// Kimlik: oda belgesindeki gizli dizgi + yer (a/b). Gizli dizgiyi yalnız iki üye okuyabilir.
const kimlik = (gizli, yer) => `bizimoda-${gizli}-${yer}`;

export async function yerelAkis(on = true) {
  return navigator.mediaDevices.getUserMedia({
    video: { facingMode: on ? 'user' : 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
    audio: { echoCancellation: true, noiseSuppression: true },
  });
}

/**
 * @returns {{ kapat(): void }}
 * onUzak(stream|null) — karşı tarafın görüntüsü geldiğinde / gittiğinde
 * onDurum(metin) — bağlantı durumu
 */
export function baglan({ gizli, benim, onun, akis, onUzak, onDurum }) {
  let peer = null; let aktifCagri = null; let bitti = false; let zaman = null;

  const cagriBagla = (c) => {
    if (aktifCagri && aktifCagri !== c && aktifCagri.open) { try { c.close(); } catch { /* */ } return; }
    aktifCagri = c;
    c.on('stream', (s) => { onDurum('bağlandı'); onUzak(s); });
    c.on('close', () => { if (aktifCagri === c) { aktifCagri = null; onUzak(null); onDurum('bekleniyor'); dene(); } });
    c.on('error', () => { if (aktifCagri === c) aktifCagri = null; });
  };

  const dene = () => {
    clearTimeout(zaman);
    if (bitti || !peer || peer.destroyed) return;
    if (!aktifCagri) {
      try { const c = peer.call(kimlik(gizli, onun), akis); if (c) cagriBagla(c); } catch { /* karşı taraf yok */ }
    }
    zaman = setTimeout(dene, 5000);
  };

  const kur = () => {
    if (bitti) return;
    onDurum('hazırlanıyor');
    peer = new Peer(kimlik(gizli, benim), { debug: 1, config: { iceServers: ICE } });
    peer.on('open', () => { onDurum('bekleniyor'); dene(); });
    peer.on('call', (c) => {
      if (c.peer !== kimlik(gizli, onun)) { try { c.close(); } catch { /* */ } return; } // yalnız onu kabul et
      c.answer(akis); cagriBagla(c);
    });
    peer.on('error', (e) => {
      if (e && e.type === 'unavailable-id') { try { peer.destroy(); } catch { /* */ } setTimeout(kur, 3000); return; }
      if (e && e.type === 'peer-unavailable') return; // karşı taraf henüz açık değil; dene() tekrar arayacak
      onDurum('hata');
    });
    peer.on('disconnected', () => { if (!bitti) try { peer.reconnect(); } catch { /* */ } });
  };
  kur();

  return {
    kapat() {
      bitti = true; clearTimeout(zaman);
      try { if (aktifCagri) aktifCagri.close(); } catch { /* */ }
      try { if (peer) peer.destroy(); } catch { /* */ }
    },
  };
}
