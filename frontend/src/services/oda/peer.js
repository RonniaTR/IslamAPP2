// 🎬 ODA BAĞLANTISI (PeerJS) — Firebase ayarı GEREKMEZ.
//
// HarmonyOS (Huawei), Android, Apple (iPhone/iPad/Mac Safari) ve Windows PC için
// çok aşamalı (progressive fallback) Mikrofon + Kamera + Sahne (Video/Ekran) sistemi:
// 1) Ana medya çağrısı (kind: 'stage'): sahne görüntüsü (film/ekran) + içerik sesi + mikrofon yedeği.
// 2) Özel ses çağrısı (kind: 'mic'): mobil tarayıcıların çoklu ses izi kısıtlamasına takılmayan tek izli mikrofon akışı.
// 3) Özel kamera çağrısı (kind: 'cam'): film veya YouTube izlerken aynı anda birbirinizi görebilmeniz için bağımsız kamera akışı.
import Peer from 'peerjs';
import { doc, setDoc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';

const PREFIX = 'dusbahcesi-v1-';
export const hostId = (code) => `${PREFIX}${code}`;

const ICE = [
  { urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] },
  { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478'], username: 'peerjs', credential: 'peerjsp' },
];
if (process.env.REACT_APP_TURN_URLS) {
  ICE.push({
    urls: process.env.REACT_APP_TURN_URLS.split(',').map((u) => u.trim()),
    username: process.env.REACT_APP_TURN_USER,
    credential: process.env.REACT_APP_TURN_PASS,
  });
}

function peerOptions() {
  const o = { debug: 1, config: { iceServers: ICE } };
  if (process.env.REACT_APP_PEER_HOST) {
    Object.assign(o, {
      host: process.env.REACT_APP_PEER_HOST,
      port: Number(process.env.REACT_APP_PEER_PORT || 443),
      path: process.env.REACT_APP_PEER_PATH || '/',
      secure: process.env.REACT_APP_PEER_SECURE !== 'false',
    });
  }
  return o;
}

export const canShareScreen = () =>
  typeof navigator !== 'undefined' &&
  !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) &&
  !/Android|iPhone|iPad|iPod|HarmonyOS/i.test(navigator.userAgent);

export const canStreamFile = () =>
  typeof HTMLMediaElement !== 'undefined' &&
  !!(HTMLMediaElement.prototype.captureStream || HTMLMediaElement.prototype.mozCaptureStream);

/** HarmonyOS, Android, iOS Safari ve PC için geriye uyumlu getUserMedia çağrısı. */
async function rawGetUserMedia(constraints) {
  if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
    return navigator.mediaDevices.getUserMedia(constraints);
  }
  const legacy =
    navigator.getUserMedia ||
    navigator.webkitGetUserMedia ||
    navigator.mozGetUserMedia ||
    navigator.msGetUserMedia;
  if (legacy) {
    return new Promise((resolve, reject) => {
      legacy.call(navigator, constraints, resolve, reject);
    });
  }
  const err = new Error('Tarayıcı mikrofon/kamera erişimini desteklemiyor.');
  err.name = 'NotSupportedError';
  throw err;
}

/**
 * HarmonyOS / Android / iOS Safari / PC için kademeli mikrofon izni ve akışı alma.
 * İlk gelişmiş kısıtlamalar reddedilirse (OverconstrainedError vb.) saf { audio: true } ile tekrar dener.
 */
export async function acquireMicrophoneStream(deviceId) {
  const attempts = [];
  if (deviceId) {
    attempts.push({
      audio: {
        deviceId: { ideal: deviceId },
        echoCancellation: { ideal: true },
        noiseSuppression: { ideal: true },
        autoGainControl: { ideal: true },
      },
      video: false,
    });
  }
  attempts.push(
    {
      audio: {
        echoCancellation: { ideal: true },
        noiseSuppression: { ideal: true },
        autoGainControl: { ideal: true },
      },
      video: false,
    },
    { audio: true, video: false }
  );

  let lastErr = null;
  for (const c of attempts) {
    try {
      return await rawGetUserMedia(c);
    } catch (e) {
      lastErr = e;
      const name = (e && e.name) || '';
      // Kullanıcı veya tarayıcı politikası izni reddettiyse diğer kısıtlamaları denemeye gerek yok
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
        throw e;
      }
    }
  }
  throw lastErr || new Error('Mikrofon açılamadı.');
}

/**
 * HarmonyOS / Android / iOS Safari / PC için Full HD (1080p) ve 4K (2160p) destekli kademeli kamera akışı alma.
 */
export async function acquireCameraStream({ facingMode = 'user', deviceId = '', res = '4k' } = {}) {
  const attempts = [];
  const base = deviceId ? { deviceId: { ideal: deviceId } } : { facingMode: { ideal: facingMode } };
  if (res === '4k') {
    attempts.push({
      video: {
        ...base,
        width: { ideal: 3840 },
        height: { ideal: 2160 },
        frameRate: { ideal: 30, max: 60 },
      },
      audio: false,
    });
  }
  if (res === '4k' || res === '1080p') {
    attempts.push({
      video: {
        ...base,
        width: { ideal: 1920 },
        height: { ideal: 1080 },
        frameRate: { ideal: 30, max: 60 },
      },
      audio: false,
    });
  }
  attempts.push(
    {
      video: {
        ...base,
        width: { ideal: 1280 },
        height: { ideal: 720 },
        frameRate: { ideal: 30 },
      },
      audio: false,
    },
    {
      video: {
        ...base,
        width: { ideal: 640 },
        height: { ideal: 480 },
      },
      audio: false,
    },
    {
      video: { facingMode },
      audio: false,
    },
    { video: true, audio: false }
  );

  let lastErr = null;
  for (const c of attempts) {
    try {
      const stream = await rawGetUserMedia(c);
      const vt = stream.getVideoTracks()[0];
      if (vt) {
        try { vt.contentHint = 'detail'; } catch { /* ignore */ }
      }
      return stream;
    } catch (e) {
      lastErr = e;
      const name = (e && e.name) || '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
        throw e;
      }
    }
  }
  throw lastErr || new Error('Kamera açılamadı.');
}

/** Hata nedenini kullanıcıya anlaşılır Türkçe mesaj ve çözüm adımı olarak döndürür. */
export function describeMediaError(err, label = 'Mikrofon') {
  const name = (err && err.name) || '';
  const msg = (err && err.message) || '';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
    if (/ policy|Permissions-Policy|Feature-Policy/i.test(msg)) {
      return {
        denied: true,
        text: `${label} izni eski sayfa önbelleği tarafından engellendi. Sayfayı yenileyip tekrar dokun.`,
      };
    }
    return {
      denied: true,
      text: `${label} izni tarayıcıda kapalı görünüyor. Adres çubuğundaki kilit (🔒) veya ayar simgesine dokunup "${label} → İzin Ver" seç, ardından tekrar dene.`,
    };
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return {
      denied: false,
      text: `Cihazında kullanılabilir bir ${label.toLowerCase()} bulunamadı.`,
    };
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return {
      denied: false,
      text: `${label} şu an başka bir uygulama veya sekme tarafından kullanılıyor. Diğer uygulamayı kapatıp tekrar dene.`,
    };
  }
  return {
    denied: false,
    text: `${label} açılamadı (${name || 'Bilinmeyen hata'}). Lütfen izinleri kontrol edip tekrar dene.`,
  };
}

export async function listAudioInputs() {
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return [];
    const devs = await navigator.mediaDevices.enumerateDevices();
    return devs.filter((d) => d.kind === 'audioinput');
  } catch {
    return [];
  }
}

export async function listVideoInputs() {
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return [];
    const devs = await navigator.mediaDevices.enumerateDevices();
    return devs.filter((d) => d.kind === 'videoinput');
  } catch {
    return [];
  }
}

export function newCode() {
  const a = new Uint8Array(10);
  crypto.getRandomValues(a);
  return Array.from(a, (b) => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
}

/** Sessiz/siyah yer tutucu izler. */
function placeholders() {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 360;
  const g = c.getContext('2d');
  if (g) {
    g.fillStyle = '#05040C';
    g.fillRect(0, 0, 640, 360);
  }
  const cap = c.captureStream ? c.captureStream(2) : c.mozCaptureStream ? c.mozCaptureStream(2) : null;
  const v = cap ? cap.getVideoTracks()[0] : null;
  const tick = setInterval(() => {
    if (g) {
      g.fillStyle = '#05040C';
      g.fillRect(0, 0, 640, 360);
    }
  }, 1000);

  let ac = null;
  let a1 = null;
  let a2 = null;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) {
      ac = new AC();
      a1 = ac.createMediaStreamDestination().stream.getAudioTracks()[0];
      a2 = ac.createMediaStreamDestination().stream.getAudioTracks()[0];
    }
  } catch {
    /* AudioContext engellendiyse */
  }
  const tracks = [v, a1, a2].filter(Boolean);
  return { v, a1, a2, ac, tick, stream: new MediaStream(tracks) };
}

/** Ses seviyesi ölçer (konuşurken fener/mikrofon halkasını parlatmak için). */
export function watchVoiceLevel(stream, onLevel) {
  if (!stream || !stream.getAudioTracks || stream.getAudioTracks().length === 0) return () => {};
  let ac = null;
  let raf = null;
  let stopped = false;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return () => {};
    ac = new AC();
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    const src = ac.createMediaStreamSource(stream);
    const analyser = ac.createAnalyser();
    analyser.fftSize = 256;
    src.connect(analyser);
    const data = new Uint8Array(analyser.frequencyBinCount);
    let last = 0;
    const loop = () => {
      if (stopped) return;
      analyser.getByteFrequencyData(data);
      let sum = 0;
      for (let i = 0; i < data.length; i += 1) sum += data[i];
      const avg = sum / data.length;
      const lvl = Math.min(1, avg / 42);
      if (Math.abs(lvl - last) > 0.04 || (lvl === 0 && last !== 0)) {
        last = lvl;
        onLevel(lvl);
      }
      raf = setTimeout(loop, 110);
    };
    loop();
  } catch {
    return () => {};
  }
  return () => {
    stopped = true;
    clearTimeout(raf);
    onLevel(0);
    try {
      if (ac) ac.close();
    } catch {
      /* kapalı */
    }
  };
}

const RELAY_TYPES = new Set(['chat', 'kalp', 'mola', 'yt', 'filmUrl', 'cagri', 'cinemaLights', 'mode']);

export function startSession(o) {
  let peer = null;
  let closed = false;
  let retry = null;
  let connecting = false;
  const peers = new Map(); // peerId -> per-peer connection/media state (host: N guests, guest: 1 host)
  const ph = placeholders();

  let screen = null;
  let micStream = null;
  let camStream = null;
  let fileStream = null;
  let liveSourcePeerId = null; // Bir misafir sahne yayını yapıyorsa onun peerId'si
  let lastState = '';

  const QUALITY_PRESETS = {
    ultra: { bps: 8000000, fps: 60, w: 1920, h: 1080 },
    hd: { bps: 4500000, fps: 30, w: 1920, h: 1080 },
    akici: { bps: 2500000, fps: 30, w: 1280, h: 720 },
  };
  let currentQuality = 'ultra';

  // Çoklu katılımcıda (3+ kişi) her misafire kendi sesi hariç diğer herkesin sesini iletmek için Web Audio karıştırıcı
  let mixAc = null;
  const ensureMixAc = () => {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!mixAc || mixAc.state === 'closed') mixAc = new AC();
      if (mixAc.state === 'suspended') mixAc.resume().catch(() => {});
      return mixAc;
    } catch {
      return null;
    }
  };

  const state = (s) => {
    if (!closed && s !== lastState) {
      lastState = s;
      o.onState(s);
    }
  };

  const hasOpenConn = () => {
    for (const p of peers.values()) {
      if (p.conn && p.conn.open) return true;
    }
    return false;
  };

  const normName = (s) => (s || '').trim().toLocaleLowerCase('tr');

  const getOrCreatePeer = (peerId) => {
    let p = peers.get(peerId);
    if (!p) {
      p = {
        peerId,
        deviceId: '',
        lastSeen: Date.now(),
        conn: null,
        call: null,
        micCall: null,
        camCall: null,
        senders: {},
        mids: null,
        remoteStream: null,
        dedicatedMicStream: null,
        dedicatedCamStream: null,
        name: '',
        mic: false,
        cam: false,
        mixDest: null,
        mixNodes: [],
      };
      peers.set(peerId, p);
    }
    return p;
  };

  // Aynı tarayıcı (deviceId) veya aynı isim yeniden bağlandığında eski hayalet bağlantıyı sessizce sil
  const removeDuplicatePeers = (keepPeerId, deviceId, peerNameStr) => {
    const targetNorm = normName(peerNameStr);
    const toRemove = [];
    for (const other of peers.values()) {
      if (other.peerId === keepPeerId) continue;
      const sameDevice = !!(deviceId && other.deviceId && other.deviceId === deviceId);
      const sameName = !!(targetNorm && other.name && normName(other.name) === targetNorm);
      if (sameDevice || sameName) {
        toRemove.push(other.peerId);
      }
    }
    toRemove.forEach((oldId) => {
      const old = peers.get(oldId);
      if (!old) return;
      if (liveSourcePeerId === oldId) liveSourcePeerId = null;
      if (old.mixNodes && old.mixNodes.length) {
        old.mixNodes.forEach((n) => {
          try {
            n.disconnect();
          } catch {
            /* ignore */
          }
        });
      }
      // Eski bağlantının close olayının yeni oturumu bozmaması için önce haritadan çıkar
      peers.delete(oldId);
      [old.micCall, old.camCall, old.call, old.conn].forEach((x) => {
        try {
          if (x) x.close();
        } catch {
          /* kapalı */
        }
      });
    });
    return toRemove.length > 0;
  };

  const sendTo = (peerId, m) => {
    const p = peers.get(peerId);
    if (p && p.conn && p.conn.open) {
      try {
        p.conn.send(m);
      } catch {
        /* kapalı */
      }
    }
  };

  const send = (m, excludePeerId = null) => {
    for (const p of peers.values()) {
      if (excludePeerId && p.peerId === excludePeerId) continue;
      if (p.conn && p.conn.open) {
        try {
          p.conn.send(m);
        } catch {
          /* kapalı */
        }
      }
    }
  };

  const buildRoster = () => {
    const hostNorm = normName(o.name);
    const list = [
      {
        id: 'host',
        name: o.name || 'Ev Sahibi',
        role: 'host',
        mic: !!micStream,
        cam: !!camStream,
        connected: true,
      },
    ];
    const seenKeys = new Set();
    for (const p of peers.values()) {
      if (!p.conn || !p.conn.open) continue;
      // Henüz el sıkışmamış (hello göndermemiş) boş bağlantıyı listeye doldurma
      if (!p.name && !p.deviceId) continue;
      const pNorm = normName(p.name);
      if (pNorm && pNorm === hostNorm && !p.deviceId) continue;
      const dedupeKey = p.deviceId ? `d:${p.deviceId}` : `n:${pNorm || p.peerId}`;
      if (seenKeys.has(dedupeKey)) continue;
      seenKeys.add(dedupeKey);
      list.push({
        id: p.deviceId || p.peerId,
        name: p.name || 'Katılımcı',
        role: 'guest',
        mic: !!p.mic,
        cam: !!p.cam,
        connected: true,
      });
    }
    return list;
  };

  const emitParticipants = (overrideList = null) => {
    if (closed) return;
    if (overrideList) {
      if (o.onParticipants) o.onParticipants(overrideList);
      return;
    }
    if (o.role === 'host') {
      const list = buildRoster();
      if (o.onParticipants) o.onParticipants(list);
      send({ t: 'roster', list });
    }
  };

  const getPeerMicTracks = (p) => {
    if (p.dedicatedMicStream && p.dedicatedMicStream.getAudioTracks().length) {
      return p.dedicatedMicStream.getAudioTracks();
    }
    const pc = p.call && p.call.peerConnection;
    const byMid = (mid) => {
      if (!pc || !mid) return null;
      const t = pc.getTransceivers().find((x) => x.mid === mid);
      return t && t.receiver && t.receiver.track;
    };
    const fallbackMic = p.mids ? byMid(p.mids.mic) : p.remoteStream ? p.remoteStream.getAudioTracks()[1] : null;
    return [fallbackMic].filter(Boolean);
  };

  const getPeerStageTracks = (p) => {
    const pc = p.call && p.call.peerConnection;
    const byMid = (mid) => {
      if (!pc || !mid) return null;
      const t = pc.getTransceivers().find((x) => x.mid === mid);
      return t && t.receiver && t.receiver.track;
    };
    const video = p.remoteStream ? p.remoteStream.getVideoTracks()[0] : null;
    const content = p.mids ? byMid(p.mids.content) : p.remoteStream ? p.remoteStream.getAudioTracks()[0] : null;
    return [video, content].filter(Boolean);
  };

  const emitRemote = () => {
    if (closed) return;
    const openPeers = Array.from(peers.values()).filter((p) => p.conn || p.call || p.micCall || p.camCall);

    // Sahne (film/ekran) akışı: aktif yayın yapan misafir varsa öncelikli, yoksa ilk bağlı eş
    const stagePeer =
      (liveSourcePeerId && peers.get(liveSourcePeerId)) ||
      openPeers.find((p) => p.remoteStream) ||
      openPeers[0] ||
      null;
    const stageTracks = stagePeer ? getPeerStageTracks(stagePeer) : [];

    // Tüm bağlı katılımcıların ayrı ayrı mikrofon ve kamera akışları
    const mics = [];
    const cams = [];
    for (const p of openPeers) {
      const mTracks = getPeerMicTracks(p);
      if (mTracks.length) {
        mics.push({ id: p.peerId, name: p.name || 'Katılımcı', stream: new MediaStream(mTracks) });
      }
      if (p.dedicatedCamStream && p.dedicatedCamStream.getVideoTracks().length) {
        cams.push({
          id: p.peerId,
          name: p.name || 'Katılımcı',
          stream: new MediaStream(p.dedicatedCamStream.getVideoTracks()),
        });
      }
    }

    o.onRemote({
      stage: new MediaStream(stageTracks),
      mic: mics[0] ? mics[0].stream : new MediaStream([]),
      mics,
      cam: cams[0] ? cams[0].stream : null,
      cams,
    });
  };

  const sendMidsTo = (p) => {
    const pc = p.call && p.call.peerConnection;
    if (!pc || !p.senders.content) return;
    const mid = (sd) => {
      const t = pc.getTransceivers().find((x) => x.sender === sd);
      return t && t.mid;
    };
    sendTo(p.peerId, { t: 'mids', content: mid(p.senders.content), mic: mid(p.senders.mic) });
  };

  const tune = async (sender, bps, fps = 60, pref = 'maintain-framerate') => {
    try {
      const p = sender.getParameters();
      p.encodings = p.encodings && p.encodings.length ? p.encodings : [{}];
      p.encodings[0].maxBitrate = bps;
      p.encodings[0].maxFramerate = fps;
      p.encodings[0].scaleResolutionDownBy = 1.0;
      p.degradationPreference = pref;
      await sender.setParameters(p);
    } catch {
      /* desteklenmiyor */
    }
  };

  const tuneCamCall = async (c) => {
    try {
      const pc = c && c.peerConnection;
      if (!pc) return;
      const vs = pc.getSenders().find((sd) => sd.track && sd.track.kind === 'video');
      if (vs) await tune(vs, 6000000, 30, 'maintain-resolution');
    } catch {
      /* ignore */
    }
  };

  const applyContentToPeer = async (p, stream, preset = currentQuality) => {
    const q = QUALITY_PRESETS[preset] || QUALITY_PRESETS.ultra;
    const v = stream ? stream.getVideoTracks()[0] : null;
    const a = stream ? stream.getAudioTracks()[0] : null;
    if (v) {
      try {
        v.contentHint = 'motion';
      } catch {
        /* ignore */
      }
    }
    if (p.senders.video) {
      try {
        await p.senders.video.replaceTrack(v || ph.v);
        if (v) await tune(p.senders.video, q.bps, q.fps, 'maintain-framerate');
      } catch {
        /* kapalı */
      }
    }
    if (a) {
      try {
        a.contentHint = 'music';
      } catch {
        /* ignore */
      }
    }
    if (p.senders.content) {
      try {
        await p.senders.content.replaceTrack(a || ph.a1);
        if (a) {
          const params = p.senders.content.getParameters();
          params.encodings = params.encodings && params.encodings.length ? params.encodings : [{}];
          params.encodings[0].maxBitrate = 192000;
          params.encodings[0].priority = 'high';
          await p.senders.content.setParameters(params);
        }
      } catch {
        /* desteklenmiyor */
      }
    }
  };

  async function setContent(stream, preset = currentQuality, excludePeerId = null) {
    currentQuality = preset || 'ultra';
    const tasks = [];
    for (const p of peers.values()) {
      if (excludePeerId && p.peerId === excludePeerId) continue;
      tasks.push(applyContentToPeer(p, stream, currentQuality));
    }
    await Promise.allSettled(tasks);
  }

  // 3+ kişide ev sahibi her misafire kendi sesi hariç (N-1) diğer katılımcıların sesini birleştirip gönderir
  const getOutboundMicForPeer = (target) => {
    if (o.role !== 'host' || peers.size <= 1) {
      return micStream;
    }
    const sources = [];
    if (micStream && micStream.getAudioTracks().length) sources.push(micStream);
    for (const other of peers.values()) {
      if (other.peerId === target.peerId) continue;
      const tracks = getPeerMicTracks(other);
      if (tracks.length && other.mic) {
        sources.push(new MediaStream(tracks));
      }
    }
    if (sources.length === 0) return null;
    if (sources.length === 1) return sources[0];
    const ac = ensureMixAc();
    if (!ac) return micStream || sources[0];
    // Eski düğümleri temizle
    if (target.mixNodes && target.mixNodes.length) {
      target.mixNodes.forEach((n) => {
        try {
          n.disconnect();
        } catch {
          /* ignore */
        }
      });
      target.mixNodes = [];
    }
    if (!target.mixDest) target.mixDest = ac.createMediaStreamDestination();
    for (const st of sources) {
      try {
        const src = ac.createMediaStreamSource(st);
        src.connect(target.mixDest);
        target.mixNodes.push(src);
      } catch {
        /* ignore */
      }
    }
    return target.mixDest.stream;
  };

  const syncHostVoiceRelays = () => {
    if (o.role !== 'host' || !peer || peer.destroyed) return;
    for (const p of peers.values()) {
      if (!p.conn || !p.conn.open) continue;
      const outStream = getOutboundMicForPeer(p);
      const track = outStream && outStream.getAudioTracks()[0];
      if (track) {
        if (p.senders.mic) {
          p.senders.mic.replaceTrack(track).catch(() => {});
        }
        if (p.micCall && p.micCall.peerConnection) {
          const audioSender = p.micCall.peerConnection
            .getSenders()
            .find((sd) => sd.track && sd.track.kind === 'audio');
          if (audioSender) {
            audioSender.replaceTrack(track).catch(() => {});
            continue;
          }
        }
        try {
          wireMicCall(peer.call(p.peerId, outStream, { metadata: { kind: 'mic' } }), p.peerId);
        } catch {
          /* yedek */
        }
      } else if (p.senders.mic && ph.a2) {
        p.senders.mic.replaceTrack(ph.a2).catch(() => {});
      }
    }
  };

  function cleanupPeer(peerId) {
    const p = peers.get(peerId);
    if (!p) return;
    if (liveSourcePeerId === peerId) {
      liveSourcePeerId = null;
      if (!screen && !fileStream) setContent(null).catch(() => {});
    }
    if (p.mixNodes && p.mixNodes.length) {
      p.mixNodes.forEach((n) => {
        try {
          n.disconnect();
        } catch {
          /* ignore */
        }
      });
    }
    [p.micCall, p.camCall, p.call, p.conn].forEach((x) => {
      try {
        if (x) x.close();
      } catch {
        /* kapalı */
      }
    });
    peers.delete(peerId);
    emitRemote();
    if (o.role === 'host') {
      emitParticipants();
      syncHostVoiceRelays();
      state(hasOpenConn() ? 'bagli' : 'bekliyor');
    } else {
      state('koptu');
    }
  }

  function wireMicCall(c, peerIdArg) {
    const pid = peerIdArg || c.peer;
    if (!pid) return;
    const p = getOrCreatePeer(pid);
    if (p.micCall && p.micCall !== c) {
      try {
        p.micCall.close();
      } catch {
        /* kapalı */
      }
    }
    p.micCall = c;
    c.on('stream', (s) => {
      p.dedicatedMicStream = s;
      emitRemote();
      if (o.role === 'host' && peers.size >= 2) syncHostVoiceRelays();
    });
    c.on('close', () => {
      if (p.micCall === c) {
        p.dedicatedMicStream = null;
        p.micCall = null;
        emitRemote();
        if (o.role === 'host' && peers.size >= 2) syncHostVoiceRelays();
      }
    });
    c.on('error', () => {
      if (p.micCall === c) {
        p.dedicatedMicStream = null;
        p.micCall = null;
      }
    });
  }

  function wireCamCall(c, peerIdArg) {
    const pid = peerIdArg || c.peer;
    if (!pid) return;
    const p = getOrCreatePeer(pid);
    if (p.camCall && p.camCall !== c) {
      try {
        p.camCall.close();
      } catch {
        /* kapalı */
      }
    }
    p.camCall = c;
    c.on('stream', (s) => {
      p.dedicatedCamStream = s;
      emitRemote();
    });
    c.on('close', () => {
      if (p.camCall === c) {
        p.dedicatedCamStream = null;
        p.camCall = null;
        emitRemote();
      }
    });
    c.on('error', () => {
      if (p.camCall === c) {
        p.dedicatedCamStream = null;
        p.camCall = null;
      }
    });
  }

  function wireCall(c, peerIdArg) {
    const pid = peerIdArg || c.peer;
    if (c && c.metadata && c.metadata.kind === 'mic') {
      wireMicCall(c, pid);
      return;
    }
    if (c && c.metadata && c.metadata.kind === 'cam') {
      wireCamCall(c, pid);
      return;
    }
    if (!pid) return;
    const p = getOrCreatePeer(pid);
    if (p.call && p.call !== c) {
      const old = p.call;
      p.call = null;
      try {
        old.close();
      } catch {
        /* kapalı */
      }
    }
    p.call = c;
    p.senders = {};
    p.mids = null;

    c.on('stream', (s) => {
      p.remoteStream = s;
      const pc = c.peerConnection;
      if (pc) {
        pc.getSenders().forEach((sd) => {
          if (ph.v && sd.track === ph.v) p.senders.video = sd;
          if (ph.a1 && sd.track === ph.a1) p.senders.content = sd;
          if (ph.a2 && sd.track === ph.a2) p.senders.mic = sd;
        });
      }
      // Aktif ekran paylaşımı veya video yayını varsa yeni katılan kişiye anında bağla (mevcut yayın kopmaz!)
      const activeStageOut =
        screen ||
        fileStream ||
        (liveSourcePeerId && liveSourcePeerId !== pid && peers.get(liveSourcePeerId)?.remoteStream) ||
        null;
      if (activeStageOut) {
        applyContentToPeer(p, activeStageOut, currentQuality).catch(() => {});
      }
      // Eğer bu kişi zaten aktif yayın yapan kaynaksa, diğer misafirlere de aktar
      if (o.role === 'host' && liveSourcePeerId === pid) {
        setContent(s, currentQuality, pid).catch(() => {});
      }
      sendMidsTo(p);
      emitRemote();
      state('bagli');
      if (o.role === 'host' && peers.size >= 2) syncHostVoiceRelays();
    });
    c.on('close', () => {
      if (p.call === c) {
        p.call = null;
        p.remoteStream = null;
        if (o.role === 'guest') {
          state('koptu');
        } else if (!hasOpenConn()) {
          state('bekliyor');
        }
        emitRemote();
      }
    });
    c.on('error', () => {
      if (p.call === c && o.role === 'guest') state('koptu');
    });
  }

  function wireConn(c) {
    const pid = c.peer || (o.role === 'guest' ? hostId(o.code) : null);
    if (!pid) return;
    const p = getOrCreatePeer(pid);
    // Sadece AYNI peerId'nin eski bağlantısını kapat; diğer misafirlere ASLA dokunma!
    if (p.conn && p.conn !== c) {
      const oldConn = p.conn;
      p.conn = null;
      try {
        oldConn.close();
      } catch {
        /* kapalı */
      }
    }
    p.conn = c;

    c.on('open', () => {
      connecting = false;
      p.lastSeen = Date.now();
      sendTo(pid, {
        t: 'hello',
        name: o.name,
        deviceId: getDeviceId(),
        room: o.role === 'host' ? o.room : undefined,
      });
      if (o.role === 'guest') {
        try {
          wireCall(peer.call(hostId(o.code), ph.stream, { metadata: { kind: 'stage' } }), pid);
        } catch {
          /* yedek */
        }
      }
      const outMic = o.role === 'host' ? getOutboundMicForPeer(p) : micStream;
      if (outMic && outMic.getAudioTracks().length) {
        if (micStream) sendTo(pid, { t: 'mic', on: true });
        try {
          wireMicCall(peer.call(pid, outMic, { metadata: { kind: 'mic' } }), pid);
        } catch {
          /* yedek */
        }
      }
      if (camStream && camStream.getVideoTracks().length) {
        sendTo(pid, { t: 'cam', on: true });
        try {
          const camC = peer.call(pid, camStream, { metadata: { kind: 'cam' } });
          wireCamCall(camC, pid);
          setTimeout(() => tuneCamCall(camC), 800);
        } catch {
          /* yedek */
        }
      }
      if (o.role === 'host') {
        state('bagli');
      }
    });

    c.on('data', (m) => {
      if (!m || typeof m !== 'object') return;
      p.lastSeen = Date.now();
      if (m.t === 'hb') {
        sendTo(pid, { t: 'hba' });
        return;
      }
      if (m.t === 'hba') {
        return;
      }
      if (m.t === 'bye') {
        cleanupPeer(pid);
        return;
      }
      if (m.t === 'mids') {
        p.mids = m;
        emitRemote();
        return;
      }
      if (m.t === 'roster' && o.role === 'guest') {
        emitParticipants(m.list || []);
        return;
      }
      let wasReconnect = false;
      if (m.t === 'hello') {
        if (m.name) p.name = m.name;
        if (m.deviceId) p.deviceId = m.deviceId;
        if (o.role === 'host') {
          // Aynı tarayıcı veya aynı isimle girmiş eski hayalet bağlantıları anında temizle (asla 2., 12., 13. kopya olmaz!)
          wasReconnect = removeDuplicatePeers(pid, p.deviceId, p.name);
        }
        sendMidsTo(p);
        if (o.role === 'host') {
          emitParticipants();
          emitRemote();
        }
      }
      if (m.t === 'mic') {
        p.mic = !!m.on;
        if (o.role === 'host') {
          emitParticipants();
          syncHostVoiceRelays();
        }
      }
      if (m.t === 'cam') {
        p.cam = !!m.on;
        if (o.role === 'host') emitParticipants();
      }
      if (m.t === 'live' && o.role === 'host') {
        liveSourcePeerId = m.on ? pid : null;
        if (m.on && p.remoteStream) {
          setContent(p.remoteStream, currentQuality, pid).catch(() => {});
        } else if (!m.on && !screen && !fileStream) {
          setContent(null).catch(() => {});
        }
        send({ ...m, _from: p.name || 'Katılımcı', _fromId: pid }, pid);
      } else if (o.role === 'host' && RELAY_TYPES.has(m.t)) {
        // Ev sahibi mesajları / tepkileri / YouTube kontrolünü odadaki diğer tüm misafirlere iletir
        send({ ...m, _from: m._from || p.name || 'Katılımcı', _fromId: pid }, pid);
      }

      const enriched = { ...m, _from: m._from || p.name || '', _fromId: m._fromId || pid, _reconnected: wasReconnect };
      o.onMessage(enriched, pid);
    });

    c.on('close', () => {
      if (p.conn !== c) return;
      cleanupPeer(pid);
      if (o.role === 'guest' && !closed) scheduleGuest(3000);
    });

    c.on('error', () => {
      if (p.conn !== c) return;
      cleanupPeer(pid);
      if (o.role === 'guest' && !closed) scheduleGuest(3000);
    });
  }

  function scheduleGuest(ms) {
    clearTimeout(retry);
    retry = setTimeout(() => {
      if (!closed && !connecting && peer && !peer.destroyed && !hasOpenConn()) {
        connecting = true;
        wireConn(peer.connect(hostId(o.code), { reliable: true }));
      }
    }, ms);
  }

  function open() {
    state('hazirlaniyor');
    peer = o.role === 'host' ? new Peer(hostId(o.code), peerOptions()) : new Peer(peerOptions());
    peer.on('open', () => {
      if (o.role === 'host') {
        state('bekliyor');
        emitParticipants();
      } else {
        state('baglaniyor');
        connecting = true;
        wireConn(peer.connect(hostId(o.code), { reliable: true }));
      }
    });
    peer.on('connection', (c) => {
      if (o.role === 'host') wireConn(c);
    });
    peer.on('call', (c) => {
      const pid = c.peer;
      if (c.metadata && c.metadata.kind === 'mic') {
        const p = getOrCreatePeer(pid);
        const answerStream =
          (o.role === 'host' ? getOutboundMicForPeer(p) : micStream) || new MediaStream([ph.a2].filter(Boolean));
        c.answer(answerStream);
        wireMicCall(c, pid);
        return;
      }
      if (c.metadata && c.metadata.kind === 'cam') {
        c.answer(camStream || new MediaStream([ph.v].filter(Boolean)));
        wireCamCall(c, pid);
        return;
      }
      if (o.role === 'host') {
        c.answer(ph.stream);
        wireCall(c, pid);
      }
    });
    peer.on('disconnected', () => {
      if (!closed && !peer.destroyed) {
        setTimeout(() => {
          try {
            peer.reconnect();
          } catch {
            /* yeniden */
          }
        }, 1500);
      }
    });
    peer.on('error', (e) => {
      const t = e && e.type;
      connecting = false;
      if (t === 'peer-unavailable') {
        state('evsahibiyok');
        scheduleGuest(3500);
        return;
      }
      if (t === 'unavailable-id') {
        state('hata:acik');
        clearTimeout(retry);
        retry = setTimeout(() => {
          if (!closed) {
            peer.destroy();
            open();
          }
        }, 4500);
        return;
      }
      if (t === 'browser-incompatible') {
        state('hata:tarayici');
        return;
      }
      if (['network', 'server-error', 'socket-error', 'socket-closed'].includes(t)) {
        state('hata:ag');
        clearTimeout(retry);
        retry = setTimeout(() => {
          if (!closed) {
            peer.destroy();
            open();
          }
        }, 3500);
        return;
      }
      state(`hata:${t || 'bilinmiyor'}`);
    });
  }
  open();

  // 4 saniyede bir canlılık kontrolü: kopan veya tarayıcıyı kapatan hayalet katılımcıları anında temizle
  const hbTimer = setInterval(() => {
    if (closed) return;
    const now = Date.now();
    if (o.role === 'host') {
      const deadIds = [];
      for (const p of peers.values()) {
        const iceState = p.conn && p.conn.peerConnection && p.conn.peerConnection.iceConnectionState;
        const stale = now - (p.lastSeen || 0) > 12000;
        const closedConn = !p.conn || !p.conn.open;
        const iceFailed = iceState === 'failed' || iceState === 'closed';
        if (stale || closedConn || iceFailed) {
          deadIds.push(p.peerId);
        } else {
          sendTo(p.peerId, { t: 'hb' });
        }
      }
      deadIds.forEach((id) => cleanupPeer(id));
    } else {
      // Misafir tarafında ev sahibine canlılık nabzı gönder
      send({ t: 'hba' });
    }
  }, 4000);

  // Sekme kapanırken veya yenilenirken karşı tarafa anında 'bye' gönder ki ekranda hayalet kalmasın
  const onPageExit = () => {
    try {
      send({ t: 'bye' });
    } catch {
      /* ignore */
    }
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('pagehide', onPageExit);
    window.addEventListener('beforeunload', onPageExit);
  }

  return {
    send,
    sendTo,
    isConnected: () => hasOpenConn(),
    getPeerCount: () => Array.from(peers.values()).filter((p) => p.conn && p.conn.open).length,
    getMicStream: () => micStream,
    getCamStream: () => camStream,
    async setStreamQuality(preset = 'ultra') {
      currentQuality = preset;
      const q = QUALITY_PRESETS[preset] || QUALITY_PRESETS.ultra;
      for (const p of peers.values()) {
        if (p.senders.video) {
          await tune(p.senders.video, q.bps, q.fps, 'maintain-framerate');
        }
      }
    },
    async shareScreen(preset = 'ultra') {
      currentQuality = preset;
      const q = QUALITY_PRESETS[preset] || QUALITY_PRESETS.ultra;
      const istek = {
        video: {
          width: { ideal: q.w, max: 2560 },
          height: { ideal: q.h, max: 1440 },
          frameRate: { ideal: q.fps, max: 60 },
        },
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
          channelCount: 2,
          sampleRate: 48000,
          suppressLocalAudioPlayback: false,
          restrictOwnAudio: true,
        },
        systemAudio: 'include',
        windowAudio: 'system',
        surfaceSwitching: 'include',
        selfBrowserSurface: 'exclude',
      };
      try {
        screen = await navigator.mediaDevices.getDisplayMedia(istek);
      } catch (e) {
        if (e && (e.name === 'NotAllowedError' || e.name === 'AbortError')) throw e;
        screen = await navigator.mediaDevices.getDisplayMedia({ video: istek.video, audio: true });
      }
      await setContent(screen, preset);
      return screen;
    },
    async stopScreen() {
      if (screen) screen.getTracks().forEach((t) => t.stop());
      screen = null;
      await setContent(null);
    },
    async streamVideo(el, preset = 'ultra') {
      currentQuality = preset;
      fileStream = el.captureStream ? el.captureStream() : el.mozCaptureStream();
      const apply = () => setContent(fileStream, currentQuality);
      fileStream.onaddtrack = apply;
      await apply();
    },
    async stopVideo() {
      fileStream = null;
      await setContent(null);
    },
    async setMic(on, deviceId) {
      if (ph.ac && ph.ac.state === 'suspended') ph.ac.resume().catch(() => {});
      if (on) {
        if (micStream) {
          micStream.getTracks().forEach((t) => t.stop());
          micStream = null;
        }
        micStream = await acquireMicrophoneStream(deviceId);
        micStream.getAudioTracks().forEach((t) => {
          t.enabled = true;
        });
        if (o.role === 'host') {
          syncHostVoiceRelays();
          emitParticipants();
        } else {
          for (const p of peers.values()) {
            if (p.senders.mic) {
              p.senders.mic.replaceTrack(micStream.getAudioTracks()[0]).catch(() => {});
            }
            if (peer && !peer.destroyed && p.peerId) {
              try {
                wireMicCall(peer.call(p.peerId, micStream, { metadata: { kind: 'mic' } }), p.peerId);
              } catch {
                /* ana iz devrede */
              }
            }
          }
        }
        send({ t: 'mic', on: true });
        return true;
      }
      if (micStream) {
        micStream.getAudioTracks().forEach((t) => {
          t.enabled = false;
          t.stop();
        });
        micStream = null;
      }
      if (o.role === 'host') {
        syncHostVoiceRelays();
        emitParticipants();
      } else {
        for (const p of peers.values()) {
          if (p.senders.mic && ph.a2) {
            p.senders.mic.replaceTrack(ph.a2).catch(() => {});
          }
          if (p.micCall) {
            try {
              p.micCall.close();
            } catch {
              /* kapalı */
            }
            p.micCall = null;
          }
        }
      }
      send({ t: 'mic', on: false });
      return false;
    },
    async setCamera(on, opts = {}) {
      if (on) {
        if (camStream) {
          camStream.getTracks().forEach((t) => t.stop());
          camStream = null;
        }
        camStream = await acquireCameraStream(opts);
        if (peer && !peer.destroyed) {
          for (const p of peers.values()) {
            if (!p.conn || !p.conn.open) continue;
            try {
              const c = peer.call(p.peerId, camStream, { metadata: { kind: 'cam' } });
              wireCamCall(c, p.peerId);
              setTimeout(() => tuneCamCall(c), 800);
            } catch {
              /* bağlantı kurulunca wireConn içinde gönderilir */
            }
          }
        }
        if (o.role === 'host') emitParticipants();
        send({ t: 'cam', on: true });
        return camStream;
      }
      if (camStream) {
        camStream.getTracks().forEach((t) => {
          t.enabled = false;
          t.stop();
        });
        camStream = null;
      }
      for (const p of peers.values()) {
        if (p.camCall) {
          try {
            p.camCall.close();
          } catch {
            /* kapalı */
          }
          p.camCall = null;
        }
      }
      if (o.role === 'host') emitParticipants();
      send({ t: 'cam', on: false });
      return null;
    },
    close() {
      if (!closed) {
        try {
          send({ t: 'bye' });
        } catch {
          /* ignore */
        }
      }
      closed = true;
      clearTimeout(retry);
      clearInterval(hbTimer);
      if (typeof window !== 'undefined') {
        window.removeEventListener('pagehide', onPageExit);
        window.removeEventListener('beforeunload', onPageExit);
      }
      [screen, micStream, camStream].forEach((m) => m && m.getTracks().forEach((t) => t.stop()));
      for (const p of peers.values()) {
        [p.micCall, p.camCall, p.call, p.conn].forEach((x) => {
          try {
            if (x) x.close();
          } catch {
            /* kapalı */
          }
        });
      }
      peers.clear();
      try {
        if (peer) peer.destroy();
      } catch {
        /* kapalı */
      }
      try {
        if (mixAc) mixAc.close();
      } catch {
        /* kapalı */
      }
      try {
        if (ph.ac) ph.ac.close();
      } catch {
        /* kapalı */
      }
      clearInterval(ph.tick);
    },
  };
}

// ── Bildirim Sesleri (Film izlerken, kamerada konuşurken veya odaya girişte) ──
let odaAudioCtx = null;
export function playOdaSound(kind = 'mesaj') {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!odaAudioCtx || odaAudioCtx.state === 'closed') odaAudioCtx = new AC();
    if (odaAudioCtx.state === 'suspended') odaAudioCtx.resume().catch(() => {});
    const now = odaAudioCtx.currentTime;
    const notes =
      kind === 'giris'
        ? [
            { f: 523.25, t: 0, d: 0.22, g: 0.14 },
            { f: 659.25, t: 0.12, d: 0.24, g: 0.15 },
            { f: 783.99, t: 0.24, d: 0.35, g: 0.16 },
          ]
        : kind === 'cagri'
        ? [
            { f: 587.33, t: 0, d: 0.2, g: 0.16 },
            { f: 880, t: 0.14, d: 0.28, g: 0.18 },
            { f: 1174.66, t: 0.3, d: 0.38, g: 0.16 },
          ]
        : [
            // 'mesaj': film veya kamera sırasında rahatsız etmeyen berrak kristal bildirim tınısı
            { f: 783.99, t: 0, d: 0.14, g: 0.15 },
            { f: 1046.5, t: 0.09, d: 0.22, g: 0.16 },
          ];
    notes.forEach(({ f, t, d, g }) => {
      const osc = odaAudioCtx.createOscillator();
      const gain = odaAudioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + t);
      gain.gain.setValueAtTime(0.0001, now + t);
      gain.gain.exponentialRampToValueAtTime(g, now + t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + t + d);
      osc.connect(gain);
      gain.connect(odaAudioCtx.destination);
      osc.start(now + t);
      osc.stop(now + t + d + 0.02);
    });
  } catch {
    /* ses kapalı */
  }
}

// ── PWA / Telefon Bildirimi Gönderme (Diğer kullanıcı odaya girdiğinde veya mesaj yazdığında) ──
export async function requestOdaNotificationPermission() {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (window.Notification.permission === 'granted') return true;
  try {
    const p = await window.Notification.requestPermission();
    return p === 'granted';
  } catch {
    return false;
  }
}

export async function sendOdaPwaNotification(title, body, url = '/oda') {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (window.Notification.permission !== 'granted') return false;
  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && reg.showNotification) {
        await reg.showNotification(title, {
          body,
          icon: '/favicon.ico',
          badge: '/favicon.ico',
          vibrate: [160, 80, 160],
          tag: `oda-${Date.now()}`,
          data: { url },
        });
        return true;
      }
    }
    const n = new window.Notification(title, { body, icon: '/favicon.ico' });
    n.onclick = () => {
      window.focus();
      if (url && window.location.pathname !== url) window.location.assign(url);
    };
    return true;
  } catch {
    return false;
  }
}

// ── Firestore Anlık Oda Varlık & PWA Çağrı Sinyali (Odaya giriş, çağrı ve çevrimdışı bildirim) ──
const SESSION_CLIENT_ID = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export async function publishOdaPresence(code, { actor = '', target = '', event = 'entered', text = '', role = 'host' } = {}) {
  if (!code || code.length < 6 || !db) return false;
  try {
    await setDoc(doc(db, 'oda_presence', code), {
      actor: String(actor || '').slice(0, 40),
      target: String(target || '').slice(0, 40),
      event: String(event || 'entered').slice(0, 24),
      text: String(text || '').slice(0, 220),
      role: String(role || 'host').slice(0, 12),
      clientId: SESSION_CLIENT_ID,
      ts: Date.now(),
    });
    return true;
  } catch {
    return false;
  }
}

export function subscribeOdaPresence(code, myRole, onEvent) {
  if (!code || code.length < 6 || !db) return () => {};
  const openedAt = Date.now();
  let lastTs = 0;
  try {
    return onSnapshot(
      doc(db, 'oda_presence', code),
      (snap) => {
        if (!snap.exists()) return;
        const d = snap.data();
        if (!d || !d.ts || d.ts <= lastTs) return;
        lastTs = d.ts;
        // Kendi gönderdiğimiz sinyali yoksay; diğer herkesin (ev sahibi, 2. veya 3. kişi) sinyallerini bildir
        const isSelf = d.clientId ? d.clientId === SESSION_CLIENT_ID : d.role === myRole;
        if (!isSelf && d.ts >= openedAt - 8000) {
          onEvent(d);
        }
      },
      () => {}
    );
  } catch {
    return () => {};
  }
}

// ── yerel oda kayıtları (ev sahibinin cihazında) ──
const KEY = 'dusbahcesi_odalar';
export const loadRooms = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
};
export function saveRoom(code, room) {
  const all = loadRooms();
  all[code] = { ...all[code], ...room };
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* kota */
  }
  return all[code];
}
// ── Tarayıcıya Kilitli Kalıcı Kimlik (localStorage + Cookie + IndexedDB üçlü yedek) ──
// Önbellek veya yerel depo temizlense bile cihaz kimliği ve kullanıcı adı diğer katmanlardan geri yüklenir.
const IDB_NAME = 'dusbahcesi_kimlik_db';
const IDB_STORE = 'kv';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365 * 2; // 2 yıl

function readCookie(name) {
  try {
    if (typeof document === 'undefined' || !document.cookie) return '';
    const prefix = `${name}=`;
    const parts = document.cookie.split(';');
    for (let i = 0; i < parts.length; i += 1) {
      const part = parts[i].trim();
      if (part.startsWith(prefix)) {
        return decodeURIComponent(part.slice(prefix.length));
      }
    }
    return '';
  } catch {
    return '';
  }
}

function writeCookie(name, value) {
  try {
    if (typeof document === 'undefined') return;
    const secure = typeof window !== 'undefined' && window.location && window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${name}=${encodeURIComponent(value)}; max-age=${COOKIE_MAX_AGE}; path=/; SameSite=Lax${secure}`;
  } catch {
    /* ignore */
  }
}

function openIdb() {
  return new Promise((resolve) => {
    try {
      if (typeof indexedDB === 'undefined') {
        resolve(null);
        return;
      }
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const dbInst = req.result;
        if (!dbInst.objectStoreNames.contains(IDB_STORE)) {
          dbInst.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbGet(key) {
  const dbInst = await openIdb();
  if (!dbInst) return '';
  return new Promise((resolve) => {
    try {
      const tx = dbInst.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(key);
      req.onsuccess = () => resolve(typeof req.result === 'string' ? req.result : '');
      req.onerror = () => resolve('');
    } catch {
      resolve('');
    }
  });
}

async function idbSet(key, val) {
  const dbInst = await openIdb();
  if (!dbInst) return;
  try {
    const tx = dbInst.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).put(val, key);
  } catch {
    /* ignore */
  }
}

export function getDeviceId() {
  let id = '';
  try {
    id = localStorage.getItem('dusbahcesi_cihaz_id') || '';
  } catch {
    /* ignore */
  }
  if (!id) id = readCookie('dusbahcesi_cid');
  if (!id) {
    id = `dev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
  try {
    localStorage.setItem('dusbahcesi_cihaz_id', id);
  } catch {
    /* ignore */
  }
  writeCookie('dusbahcesi_cid', id);
  idbSet('cid', id);
  return id;
}

export const myName = () => {
  let n = '';
  try {
    n = localStorage.getItem('dusbahcesi_adim') || '';
  } catch {
    /* ignore */
  }
  if (!n) {
    n = readCookie('dusbahcesi_adim') || '';
    if (n) {
      try {
        localStorage.setItem('dusbahcesi_adim', n);
      } catch {
        /* ignore */
      }
    }
  }
  return n;
};

export const setMyName = (raw) => {
  const n = (raw || '').trim().slice(0, 24);
  if (!n) return;
  try {
    localStorage.setItem('dusbahcesi_adim', n);
  } catch {
    /* ignore */
  }
  writeCookie('dusbahcesi_adim', n);
  idbSet('adim', n);
};

/** Önbellek / localStorage silinmiş olsa bile IndexedDB veya Cookie üzerinden kilitli isim ve cihaz kimliğini geri yükler. */
export async function hydrateIdentity() {
  let name = myName();
  if (!name) {
    const fromIdb = await idbGet('adim');
    if (fromIdb) {
      name = fromIdb;
      setMyName(fromIdb);
    }
  } else {
    idbSet('adim', name);
    writeCookie('dusbahcesi_adim', name);
  }

  let cid = '';
  try {
    cid = localStorage.getItem('dusbahcesi_cihaz_id') || '';
  } catch {
    /* ignore */
  }
  if (!cid) cid = readCookie('dusbahcesi_cid');
  if (!cid) {
    const fromIdbCid = await idbGet('cid');
    if (fromIdbCid) {
      cid = fromIdbCid;
      try {
        localStorage.setItem('dusbahcesi_cihaz_id', cid);
      } catch {
        /* ignore */
      }
      writeCookie('dusbahcesi_cid', cid);
    } else {
      cid = getDeviceId();
    }
  } else {
    idbSet('cid', cid);
    writeCookie('dusbahcesi_cid', cid);
  }
  return { name, deviceId: cid };
}
