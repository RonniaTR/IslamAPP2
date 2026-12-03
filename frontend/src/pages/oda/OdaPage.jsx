import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  RefreshCw,
  Heart,
  MessageCircle,
  Feather,
  Link2,
  Maximize2,
  Minimize2,
  Volume2,
  VolumeX,
  Tv,
  Film,
  MonitorUp,
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  X,
  Send,
  Sliders,
  AlertCircle,
  Bell,
  BellRing,
  Sparkles,
  Palette,
  Eye,
  Popcorn,
  Gauge,
  Users,
} from 'lucide-react';
import {
  startSession,
  loadRooms,
  saveRoom,
  myName,
  setMyName,
  hydrateIdentity,
  canShareScreen,
  canStreamFile,
  listAudioInputs,
  listVideoInputs,
  watchVoiceLevel,
  describeMediaError,
  playOdaSound,
  requestOdaNotificationPermission,
  sendOdaPwaNotification,
  publishOdaPresence,
  subscribeOdaPresence,
} from '../../services/oda/peer';
import { parseYouTube } from '../../services/oda/youtube';
import {
  Backdrop,
  Lanterns,
  ArkadasBaslik,
  Hearts,
  Sakayik,
  ODA_TEMALARI,
  ARKADAS_TEMALARI,
  OZEL_TEMALARI,
  BEAUTY_MODES,
  OdaBeautyDefs,
} from './DusBahcesi';
import OdaKur, { field, goldBtn, ghostBtn, glass, serif } from './OdaKur';
import YTStage from './YTStage';
import GizliKapi from './GizliKapi';

// 🎬 ODA — /oda (kur) · /oda/:kod (gir). Menülerde yoktur; yalnız bağlantıyla açılır.
const initial = (s) => (s || '').trim().charAt(0).toLocaleUpperCase('tr') || '·';
const EMOJI = ['❤️', '🌙', '✨', '🌸', '🤍'];

const STREAM_PRESETS = [
  { id: 'ultra', ad: 'Ultra 60 FPS · Sıfır Kasma', kisa: '60 FPS Ultra', desc: 'İnternet iyiyken 1080p/1440p 60 FPS 8 Mbps sinema akışı' },
  { id: 'hd', ad: 'Full HD 1080p · Dengeli', kisa: '1080p HD', desc: '1080p 30 FPS 4.5 Mbps dengeli sinema akışı' },
  { id: 'akici', ad: 'Akıcı Kip · Düşük Gecikme', kisa: 'Akıcı 720p', desc: 'Mobil veri veya zayıf bağlantıda takılmayan akış' },
];

function useViewport() {
  const [vp, setVp] = useState(() => {
    if (typeof window === 'undefined') return { wide: false, compact: false };
    return {
      wide: window.matchMedia('(min-width: 1024px)').matches,
      compact: window.matchMedia('(max-width: 520px)').matches,
    };
  });
  useEffect(() => {
    const mqWide = window.matchMedia('(min-width: 1024px)');
    const mqCompact = window.matchMedia('(max-width: 520px)');
    const update = () => setVp({ wide: mqWide.matches, compact: mqCompact.matches });
    mqWide.addEventListener('change', update);
    mqCompact.addEventListener('change', update);
    return () => {
      mqWide.removeEventListener('change', update);
      mqCompact.removeEventListener('change', update);
    };
  }, []);
  return vp;
}

function statusText(s, role, onun, count = 0) {
  if (s === 'bagli') return count >= 3 ? `${count} kişi bağlı` : 'birliktesiniz';
  if (s === 'bekliyor') return onun ? `${onun} bekleniyor` : 'davet bekleniyor';
  if (s === 'evsahibiyok') return `${onun || 'Ev sahibi'} henüz odada değil`;
  if (s === 'baglaniyor' || s === 'hazirlaniyor') return 'bağlanıyor…';
  if (s === 'koptu') return 'bağlantı koptu, yeniden deneniyor';
  if (s === 'hata:acik') return 'oda başka bir sekmede açık';
  if (s === 'hata:ag') return 'sunucuya bağlanılıyor, lütfen bekle…';
  if (s === 'hata:tarayici') return 'bu tarayıcı desteklemiyor';
  return 'bağlanıyor…';
}

function RemoteAudioPlayer({ stream, muted, volume, onBlocked }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.srcObject = stream || null;
    el.muted = !!muted;
    el.volume = typeof volume === 'number' ? volume : 1;
    if (stream) {
      el.play().catch(() => onBlocked && onBlocked());
    }
  }, [stream, muted, volume, onBlocked]);
  return <audio ref={ref} autoPlay playsInline />;
}

function RemoteVideoTile({ stream, label, filter, activeTema, onClick }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.srcObject = stream || null;
    if (stream) el.play().catch(() => {});
  }, [stream]);
  return (
    <div
      style={{
        position: 'relative',
        borderRadius: 20,
        overflow: 'hidden',
        aspectRatio: '16 / 9',
        maxHeight: 210,
        background: '#080614',
        border: `1px solid ${activeTema.border}`,
        boxShadow: '0 12px 28px -12px rgba(0,0,0,0.8)',
      }}
    >
      <video
        ref={ref}
        autoPlay
        playsInline
        onClick={onClick}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
          cursor: onClick ? 'pointer' : 'default',
          filter,
        }}
      />
      <span
        style={{
          position: 'absolute',
          left: 10,
          bottom: 8,
          padding: '3px 10px',
          borderRadius: 99,
          background: 'rgba(10,8,24,0.76)',
          color: activeTema.gold,
          fontSize: 12,
          fontWeight: 700,
        }}
      >
        🎬 {label}
      </span>
    </div>
  );
}

export default function OdaPage() {
  const { id } = useParams();
  return <OdaInner key={id || 'kur'} code={id} />;
}

function OdaInner({ code }) {
  const navigate = useNavigate();
  const { wide, compact } = useViewport();
  const local = code ? loadRooms()[code] : null;
  const role = local ? 'host' : 'guest';
  const urlParams = (() => {
    try {
      const sp = new URLSearchParams(window.location.search);
      return {
        kimden: (sp.get('k') || '').slice(0, 24),
        arkadas: sp.get('m') === 'arkadas',
      };
    } catch {
      return { kimden: '', arkadas: false };
    }
  })();
  const kimden = urlParams.kimden;

  // 🎬 Arkadaş & Sinema Modu (romantik öğeler + GizliKapi tamamen gizlenir)
  const [arkadasModu, setArkadasModu] = useState(() =>
    role === 'host' ? !!(local && local.tur === 'arkadas') : urlParams.arkadas
  );
  const [kurPreview, setKurPreview] = useState({ arkadas: false, temaId: null });

  const [entered, setEntered] = useState(false);
  const [name, setName] = useState(role === 'host' ? local.benim : myName());
  const [lockedName, setLockedName] = useState(role === 'guest' ? myName() : '');
  const [room, setRoom] = useState(local);

  // Önbellek / localStorage silinmiş olsa bile tarayıcıya kilitli ismi IndexedDB + Cookie'den geri yükle
  useEffect(() => {
    let alive = true;
    hydrateIdentity().then(({ name: saved }) => {
      if (!alive || !saved) return;
      if (role === 'guest') {
        setLockedName(saved);
        setName((prev) => prev || saved);
      }
    });
    return () => {
      alive = false;
    };
  }, [role]);
  const [peerName, setPeerName] = useState(role === 'host' ? (local && local.onun) || '' : '');
  const [participants, setParticipants] = useState([]);
  const [st, setSt] = useState('hazirlaniyor');
  const [remote, setRemote] = useState(null);
  const [remoteLive, setRemoteLive] = useState(null);
  const [mode, setModeState] = useState('yt');
  const [vid, setVid] = useState(null);
  const [link, setLink] = useState('');
  const [file, setFile] = useState(null);
  const [filmUrl, setFilmUrl] = useState('');
  const [kind, setKind] = useState(canStreamFile() ? 'yayin' : 'ayni');
  const [peerFile, setPeerFile] = useState(null);
  const [sharing, setSharing] = useState(false);

  // 🎨 Tema Paketleri (Özel 7 tema + Arkadaş & Sinema 4 tema)
  const [temaId, setTemaId] = useState(() => {
    if (local && local.temaId) return local.temaId;
    if (role === 'host' ? !!(local && local.tur === 'arkadas') : urlParams.arkadas) return 'imax';
    try {
      return localStorage.getItem('dusbahcesi_tema') || 'sakayik';
    } catch {
      return 'sakayik';
    }
  });
  const lastOzelTemaRef = useRef(
    (() => {
      try {
        const saved = localStorage.getItem('dusbahcesi_tema') || 'sakayik';
        const found = ODA_TEMALARI.find((t) => t.id === saved);
        return found && !found.arkadas ? saved : 'sakayik';
      } catch {
        return 'sakayik';
      }
    })()
  );
  const [showThemePicker, setShowThemePicker] = useState(false);
  const activeTema = ODA_TEMALARI.find((t) => t.id === temaId) || ODA_TEMALARI[0];

  // 🔔 PWA Bildirim İzni & Mesaj Sesleri
  const [notifPerm, setNotifPerm] = useState(() =>
    typeof window !== 'undefined' && 'Notification' in window ? window.Notification.permission : 'default'
  );
  const [msgSoundOn, setMsgSoundOn] = useState(true);

  // Mikrofon, Kamera (4K/Full HD), Güzelleştirme Modeli ve Tam Ekran İzleme
  const [mic, setMic] = useState(false);
  const [peerMic, setPeerMic] = useState(false);
  const [cam, setCam] = useState(false);
  const [peerCam, setPeerCam] = useState(false);
  const [camFacing, setCamFacing] = useState('user');
  const [camRes, setCamRes] = useState('4k'); // '4k' | '1080p'
  const [beautyId, setBeautyId] = useState('dogal'); // 'dogal' | 'ipeksi' | 'net4k' | 'kapali'
  const [peerBeautyId, setPeerBeautyId] = useState('dogal');
  const [fullCam, setFullCam] = useState(null); // 'peer' | 'me' | null
  const [onlyPeerInFull, setOnlyPeerInFull] = useState(true); // Tam ekranda sadece o kullanıcı izlensin
  const [fullCamFit, setFullCamFit] = useState('cover'); // 'cover' | 'contain'
  const [myCamStream, setMyCamStream] = useState(null);
  const [myLevel, setMyLevel] = useState(0);
  const [peerLevel, setPeerLevel] = useState(0);
  const [speakerMuted, setSpeakerMuted] = useState(false);
  const [speakerVol, setSpeakerVol] = useState(1);
  const [audioDevices, setAudioDevices] = useState([]);
  const [videoDevices, setVideoDevices] = useState([]);
  const [selectedMicId, setSelectedMicId] = useState('');
  const [selectedCamId, setSelectedCamId] = useState('');
  const [showAudioSettings, setShowAudioSettings] = useState(false);
  const [permHelp, setPermHelp] = useState(null);

  // 🎬 Melike & Samet Sinema Paneli (Sıfır Kasma 60 FPS + Loş Salon + Film Listesi + Tam Ekran Sinema)
  const [streamQuality, setStreamQuality] = useState('ultra');
  const [cinemaLightsOff, setCinemaLightsOff] = useState(false);
  const [cinemaFull, setCinemaFull] = useState(false);
  const [newMovieTitle, setNewMovieTitle] = useState('');

  // 💬 Tam Ekranda veya Film İzlerken Önümüze Düşen Yüzen Mesaj Balonu
  const [chat, setChat] = useState([]);
  const [msg, setMsg] = useState('');
  const [floatingMsg, setFloatingMsg] = useState(null); // { id, sender, text }
  const [quickReply, setQuickReply] = useState('');
  const [panel, setPanel] = useState('sohbet');
  const [hearts, setHearts] = useState([]);
  const [needTap, setNeedTap] = useState(false);
  const [toast, setToast] = useState('');
  const [newPoem, setNewPoem] = useState({ baslik: '', metin: '' });

  const s = useRef(null);
  const yt = useRef(null);
  const stage = useRef(null);
  const vStage = useRef(null);
  const aMic = useRef(null);
  const vLocal = useRef(null);
  const vMyCam = useRef(null);
  const vPeerCam = useRef(null);
  const vFullCam = useRef(null);
  const vFullSelfPip = useRef(null);
  const panelRef = useRef(null);
  const hid = useRef(0);
  const applying = useRef(0);
  const streaming = useRef(false);
  const sharingRef = useRef(false);
  const fileRef = useRef(null);
  sharingRef.current = sharing;
  fileRef.current = file;
  const stopLocalWatch = useRef(null);
  const floatingTimer = useRef(null);
  const handler = useRef(() => {});

  const myBeauty = BEAUTY_MODES.find((b) => b.id === beautyId) || BEAUTY_MODES[0];
  const peerBeauty = BEAUTY_MODES.find((b) => b.id === peerBeautyId) || BEAUTY_MODES[0];

  const say = (t, ms = 3100) => {
    setToast(t);
    setTimeout(() => setToast((x) => (x === t ? '' : x)), ms);
  };
  const heart = useCallback((e, mine) => {
    const k = ++hid.current;
    setHearts((h) => [...h, { id: k, e, mine, dx: (Math.random() - 0.5) * 90 }]);
    setTimeout(() => setHearts((h) => h.filter((x) => x.id !== k)), e === 'peony' ? 3500 : 2700);
  }, []);
  const send = (m) => s.current && s.current.send(m);
  const sendTo = (pid, m) => s.current && (s.current.sendTo ? s.current.sendTo(pid, m) : s.current.send(m));
  const quiet = (ms = 700) => {
    applying.current = Date.now() + ms;
  };
  const isQuiet = () => Date.now() < applying.current;

  const showFloatingMessage = useCallback((sender, text) => {
    if (floatingTimer.current) clearTimeout(floatingTimer.current);
    setFloatingMsg({ id: Date.now(), sender, text });
    floatingTimer.current = setTimeout(() => {
      setFloatingMsg(null);
    }, 8000);
  }, []);

  const changeTema = (id, broadcast = true) => {
    setTemaId(id);
    const found = ODA_TEMALARI.find((t) => t.id === id);
    if (found && !found.arkadas) {
      lastOzelTemaRef.current = id;
    }
    try {
      localStorage.setItem('dusbahcesi_tema', id);
    } catch {
      /* ignore */
    }
    if (role === 'host' && code) {
      const updated = saveRoom(code, { temaId: id });
      setRoom(updated);
    }
    if (broadcast) send({ t: 'tema', temaId: id });
  };

  // 🎬 Arkadaş & Sinema Modunu tek tuşla aç / kapat (karşı tarafa anında yansır)
  const toggleArkadasModu = () => {
    const next = !arkadasModu;
    const currentFound = ODA_TEMALARI.find((t) => t.id === temaId);
    let nextTema = temaId;
    if (next) {
      if (currentFound && !currentFound.arkadas) {
        lastOzelTemaRef.current = temaId;
      }
      if (!currentFound || !currentFound.arkadas) {
        nextTema = 'imax';
      }
    } else if (currentFound && currentFound.arkadas) {
      nextTema = lastOzelTemaRef.current || 'sakayik';
    }
    setArkadasModu(next);
    setTemaId(nextTema);
    if (role === 'host' && code) {
      const updated = saveRoom(code, { tur: next ? 'arkadas' : 'ozel', temaId: nextTema });
      setRoom(updated);
    }
    send({ t: 'arkadas', on: next, temaId: nextTema });
    say(
      next
        ? '🎬 Arkadaş & Sinema Modu açıldı — özel öğeler gizlendi'
        : '🌸 Özel Oda Moduna dönüldü'
    );
  };

  const changeBeauty = (id) => {
    setBeautyId(id);
    send({ t: 'beauty', beautyId: id });
    const found = BEAUTY_MODES.find((b) => b.id === id);
    if (found) say(`Kamera modeli: ${found.ad} ✨`);
  };

  const changeStreamPreset = async (presetId) => {
    setStreamQuality(presetId);
    if (s.current && s.current.setStreamQuality) {
      await s.current.setStreamQuality(presetId);
    }
    const found = STREAM_PRESETS.find((p) => p.id === presetId);
    if (found) say(`Yayın kalitesi: ${found.ad} 🎬`);
  };

  const setMode = (m, broadcast = true) => {
    setModeState(m);
    if (broadcast) send({ t: 'mode', mode: m });
  };

  // PWA Bildirim izni iste
  const enablePwaNotifications = async () => {
    const ok = await requestOdaNotificationPermission();
    setNotifPerm(typeof window !== 'undefined' && 'Notification' in window ? window.Notification.permission : 'default');
    if (ok) {
      playOdaSound('giris');
      say('Telefon & PWA bildirimleri açıldı! Odaya girdiğinde veya yazdığında bildirim gelecek 🔔');
      await sendOdaPwaNotification(
        arkadasModu ? '🎬 Sinema Odası Bildirimleri Aktif' : '🌸 Şakayık Bahçesi Bildirimleri Aktif',
        `${peerName || (room && room.onun) || (arkadasModu ? 'Arkadaşın' : 'Melike')} odaya girdiğinde veya mesaj yazdığında anında bildirim alacaksın.`,
        `/oda/${code || ''}`
      );
    } else {
      say('Bildirim izni kapalı. Tarayıcı ayarlarından bildirimlere izin verebilirsin.');
    }
  };

  // Karşı tarafa özel çağrı/bildirim gönder
  const ringPartner = async () => {
    const bAd = role === 'host' ? (room && room.benim) || name : name;
    const oAd = peerName || (role === 'host' ? room && room.onun : room && room.benim) || (arkadasModu ? 'Arkadaşın' : 'Melike');
    playOdaSound('cagri');
    send({ t: 'cagri', from: bAd });
    await publishOdaPresence(code, {
      actor: bAd,
      target: oAd,
      event: 'calling',
      text: arkadasModu
        ? `${bAd} seni film gecesi odasına çağırıyor 🎬🍿`
        : `${bAd} seni Şakayık Bahçesi odasında film ve sohbete çağırıyor 🌸🎬`,
      role,
    });
    say(`${oAd} için odaya davet bildirimi gönderildi 🔔`);
  };

  // Gelen mesajlar (çoklu katılımcı destekli)
  handler.current = (m, fromPeerId) => {
    const defaultPeer = arkadasModu ? 'Arkadaşın' : 'Melike';
    if (m.t === 'hello') {
      const incomingArkadas = role === 'guest' && m.room ? m.room.tur === 'arkadas' : arkadasModu;
      const gelenAd =
        m.name || (role === 'host' ? room && room.onun : room && room.benim) || (incomingArkadas ? 'Arkadaşın' : 'Melike');
      if (!peerName || role === 'guest') setPeerName(gelenAd);
      if (role === 'guest' && m.room) {
        setRoom(m.room);
        if (m.room.tur) setArkadasModu(m.room.tur === 'arkadas');
        if (m.room.temaId) setTemaId(m.room.temaId);
      }
      const reply = (payload) => (fromPeerId ? sendTo(fromPeerId, payload) : send(payload));
      if (role === 'host') {
        reply({ t: 'mode', mode, vid });
        reply({ t: 'arkadas', on: arkadasModu, temaId });
        reply({ t: 'cinemaLights', off: cinemaLightsOff });
        // Aktif canlı ekran paylaşımı veya video yayını varsa 3. kişiye anında aktar (mevcut yayın kopmaz)
        if (sharingRef.current) {
          reply({ t: 'live', on: true, kind: 'ekran', by: (room && room.benim) || name });
        } else if (streaming.current) {
          reply({ t: 'live', on: true, kind: 'video', ad: fileRef.current && fileRef.current.ad, by: (room && room.benim) || name });
        } else if (mode === 'video' && fileRef.current && fileRef.current.isDirectUrl) {
          reply({ t: 'filmUrl', url: fileRef.current.url, ad: fileRef.current.ad });
        }
      }
      if (mic) reply({ t: 'mic', on: true });
      if (cam) reply({ t: 'cam', on: true });
      reply({ t: 'beauty', beautyId });
      reply({ t: 'tema', temaId });
      if (!m._reconnected) {
        if (msgSoundOn) playOdaSound('giris');
        say(`${incomingArkadas ? '🎬' : '🌸'} ${gelenAd} odaya girdi!`);
        sendOdaPwaNotification(
          `${incomingArkadas ? '🎬' : '🌸'} ${gelenAd} Odaya Girdi!`,
          `${(room && room.ad) || (incomingArkadas ? 'Sinema Salonu' : 'Şakayık Bahçesi')} odasında şu an seninle birlikte.`,
          `/oda/${code}`
        );
      }
    }
    if (m.t === 'arkadas') {
      const nextOn = !!m.on;
      setArkadasModu(nextOn);
      if (m.temaId) setTemaId(m.temaId);
      say(nextOn ? '🎬 Arkadaş & Sinema Moduna geçildi' : '🌸 Özel Oda Moduna geçildi');
    }
    if (m.t === 'cagri') {
      const kim = m.from || m._from || peerName || defaultPeer;
      if (msgSoundOn) playOdaSound('cagri');
      showFloatingMessage(kim, arkadasModu ? 'Seni film odasına çağırıyor! 🔔🎬' : 'Seni odaya çağırıyor! 🔔🌸');
      sendOdaPwaNotification(
        `🔔 ${kim} Seni Çağırıyor!`,
        arkadasModu ? 'Film gecesi odasında seni bekliyor.' : 'Şakayık Bahçesi odasında seni bekliyor.',
        `/oda/${code}`
      );
    }
    if (m.t === 'tema' && m.temaId) {
      setTemaId(m.temaId);
    }
    if (m.t === 'beauty' && m.beautyId) {
      setPeerBeautyId(m.beautyId);
    }
    if (m.t === 'cinemaLights') {
      setCinemaLightsOff(!!m.off);
    }
    if (m.t === 'mola') {
      if (msgSoundOn) playOdaSound('mesaj');
      showFloatingMessage(m.from || m._from || peerName || defaultPeer, m.text || '🍿 Mısır & Çay molası verdi!');
      say(m.text || '🍿 Mısır & Çay molası!');
    }
    if (m.t === 'room' && role === 'guest') {
      setRoom(m.room);
      if (m.room && m.room.tur) setArkadasModu(m.room.tur === 'arkadas');
    }
    if (m.t === 'chat') {
      const sender = m._from || peerName || (role === 'host' ? room && room.onun : room && room.benim) || defaultPeer;
      setChat((c) => [...c.slice(-100), { me: false, sender, m: m.m, at: Date.now() + Math.random() }]);
      // Video/Film izlerken, kamerada konuşurken veya tam ekranda her zaman bildirim sesi + yüzen mesaj kartı
      if (msgSoundOn) playOdaSound('mesaj');
      showFloatingMessage(sender, m.m);
      if (typeof document !== 'undefined' && document.hidden) {
        sendOdaPwaNotification(`💬 ${sender}`, m.m, `/oda/${code}`);
      }
    }
    if (m.t === 'kalp') heart(m.e || '❤️', false);
    if (m.t === 'mic') {
      setPeerMic(!!m.on);
      if (!m.on) setPeerLevel(0);
      if (m.on && aMic.current) {
        aMic.current.play().catch(() => setNeedTap(true));
      }
    }
    if (m.t === 'cam') {
      setPeerCam(!!m.on);
    }
    if (m.t === 'mode') {
      setModeState(m.mode);
      if (m.vid && m.vid !== vid) {
        setVid(m.vid);
        if (yt.current) yt.current.load(m.vid);
      }
    }
    if (m.t === 'yt' && yt.current) {
      if (m.a === 'load') {
        setVid(m.vid);
        setModeState('yt');
        yt.current.load(m.vid);
      }
      if (m.a === 'play') yt.current.play(m.time);
      if (m.a === 'pause') yt.current.pause(m.time);
      if (m.a === 'saat') yt.current.drift(m.time);
    }
    if (m.t === 'filmUrl' && m.url) {
      setFile({ url: m.url, ad: m.ad || 'Sinema Filmi', isDirectUrl: true });
      setKind('ayni');
      setModeState('video');
      say(`🎬 ${m.ad || 'Film'} birlikte açıldı!`);
    }
    if (m.t === 'live') setRemoteLive(m.on ? { kind: m.kind, ad: m.ad, by: m.by || m._from || '' } : null);
    const v = vLocal.current;
    if (m.t === 'uzak' && v && streaming.current) {
      if (m.a === 'play') v.play().catch(() => {});
      if (m.a === 'pause') v.pause();
      if (m.a === 'geri') v.currentTime = Math.max(0, v.currentTime - 10);
      if (m.a === 'ileri') v.currentTime = Math.min(v.duration || 1e9, v.currentTime + 10);
    }
    if (m.t === 'dosya') setPeerFile({ ad: m.ad, sure: m.sure });
    if (m.t === 'izle' && v && kind === 'ayni') {
      quiet();
      if (typeof m.time === 'number' && Math.abs(v.currentTime - m.time) > 0.5) v.currentTime = m.time;
      if (m.a === 'play') v.play().catch(() => setNeedTap(true));
      if (m.a === 'pause') v.pause();
    }
    if (m.t === 'saat' && v && kind === 'ayni' && !v.paused && Math.abs(v.currentTime - m.time) > 0.8) {
      quiet();
      v.currentTime = m.time;
    }
  };

  // Firestore üzerinden odaya giriş ve çağrı dinleyicisi (Diğer kullanıcı uygulamaya/odaya girdiğinde telefona PWA bildirimi düşürür)
  useEffect(() => {
    if (!code) return undefined;
    const unsub = subscribeOdaPresence(code, role, (d) => {
      const kim =
        d.actor || peerName || (role === 'host' ? room && room.onun : room && room.benim) || (arkadasModu ? 'Arkadaşın' : 'Melike');
      if (d.event === 'entered') {
        if (msgSoundOn) playOdaSound('giris');
        say(`${arkadasModu ? '🎬' : '🌸'} ${kim} odaya giriş yaptı!`);
        sendOdaPwaNotification(
          `${arkadasModu ? '🎬' : '🌸'} ${kim} Odaya Girdi!`,
          d.text || `${(room && room.ad) || (arkadasModu ? 'Sinema Odası' : 'Şakayık Bahçesi')} odasına katıldı.`,
          `/oda/${code}`
        );
      } else if (d.event === 'calling') {
        if (msgSoundOn) playOdaSound('cagri');
        showFloatingMessage(kim, d.text || 'Seni odaya çağırıyor! 🔔');
        sendOdaPwaNotification(
          `🔔 ${kim} Seni Odaya Çağırıyor!`,
          d.text || (arkadasModu ? 'Film gecesi odasında seni bekliyor.' : 'Şakayık Bahçesi odasında seni bekliyor.'),
          `/oda/${code}`
        );
      } else if (d.event === 'chat' && typeof document !== 'undefined' && document.hidden) {
        sendOdaPwaNotification(`💬 ${kim}`, d.text || 'Yeni bir mesaj gönderdi.', `/oda/${code}`);
      }
    });
    return () => unsub();
  }, [code, role, peerName, room, msgSoundOn, showFloatingMessage, arkadasModu]);

  // Oturum başlatma
  useEffect(() => {
    if (!entered || !code) return undefined;
    const bAd = role === 'host' ? (room && room.benim) || name : name;
    const oAd =
      peerName || (role === 'host' ? room && room.onun : room && room.benim) || (arkadasModu ? 'Arkadaşın' : 'Melike');
    publishOdaPresence(code, {
      actor: bAd,
      target: oAd,
      event: 'entered',
      text: arkadasModu ? `${bAd} film odasına girdi 🎬` : `${bAd} Şakayık Bahçesi odasına girdi 🌸`,
      role,
    });
    const pub = room
      ? {
          ad: room.ad,
          benim: room.benim,
          onun: room.onun,
          cumle: room.cumle,
          siirler: room.siirler || [],
          filmler: room.filmler || [],
          tur: room.tur || (arkadasModu ? 'arkadas' : 'ozel'),
          temaId: room.temaId || temaId,
        }
      : undefined;
    const sess = startSession({
      role,
      code,
      name,
      room: pub,
      onState: setSt,
      onMessage: (m, pid) => handler.current(m, pid),
      onRemote: setRemote,
      onParticipants: setParticipants,
    });
    s.current = sess;
    return () => {
      if (stopLocalWatch.current) {
        stopLocalWatch.current();
        stopLocalWatch.current = null;
      }
      sess.close();
      s.current = null;
    };
  }, [entered, code]);

  // Kendi kamera görüntümü video öğesine bağla
  useEffect(() => {
    if (vMyCam.current) {
      vMyCam.current.srcObject = myCamStream || null;
      if (myCamStream) vMyCam.current.play().catch(() => {});
    }
    if (vFullSelfPip.current) {
      vFullSelfPip.current.srcObject = myCamStream || null;
      if (myCamStream) vFullSelfPip.current.play().catch(() => {});
    }
    if (fullCam === 'me' && vFullCam.current) {
      vFullCam.current.srcObject = myCamStream || null;
      if (myCamStream) vFullCam.current.play().catch(() => {});
    }
  }, [myCamStream, cam, mode, fullCam, onlyPeerInFull]);

  // Karşıdan gelen ses, sahne ve kamera akışlarını bağla
  useEffect(() => {
    if (!remote) return undefined;
    if (vStage.current && remote.stage) {
      vStage.current.srcObject = remote.stage;
      vStage.current.muted = false;
      vStage.current.play().catch(() => setNeedTap(true));
    }
    if (aMic.current && remote.mic) {
      aMic.current.srcObject = remote.mic;
      aMic.current.muted = speakerMuted;
      aMic.current.volume = speakerVol;
      aMic.current.play().catch(() => setNeedTap(true));
    }
    if (vPeerCam.current) {
      vPeerCam.current.srcObject = remote.cam || null;
      if (remote.cam) {
        setPeerCam(true);
        vPeerCam.current.play().catch(() => {});
      }
    }
    if (fullCam === 'peer' && vFullCam.current) {
      vFullCam.current.srcObject = (remote && remote.cam) || null;
      if (remote && remote.cam) vFullCam.current.play().catch(() => {});
    }
    const stopWatch = remote.mic ? watchVoiceLevel(remote.mic, setPeerLevel) : () => {};
    return () => stopWatch();
  }, [remote, peerCam, mode, fullCam]);

  useEffect(() => {
    if (aMic.current) {
      aMic.current.muted = speakerMuted;
      aMic.current.volume = speakerVol;
    }
  }, [speakerMuted, speakerVol]);

  useEffect(() => {
    if (st !== 'bagli') {
      setRemoteLive(null);
      setPeerMic(false);
      setPeerCam(false);
      setPeerLevel(0);
    }
  }, [st]);

  // Ev sahibi saat senkronu
  useEffect(() => {
    if (role !== 'host') return undefined;
    const t = setInterval(() => {
      if (mode === 'yt' && yt.current && yt.current.playing()) {
        send({ t: 'yt', a: 'saat', time: yt.current.time() });
      }
      const v = vLocal.current;
      if (mode === 'video' && kind === 'ayni' && v && !v.paused) {
        send({ t: 'saat', time: v.currentTime });
      }
    }, 4000);
    return () => clearInterval(t);
  });

  const openYT = () => {
    const id = parseYouTube(link);
    if (!id) {
      say('Bu bir YouTube bağlantısına benzemiyor.');
      return;
    }
    setVid(id);
    setMode('yt', false);
    if (yt.current) yt.current.load(id);
    send({ t: 'yt', a: 'load', vid: id });
    setLink('');
  };

  const openDirectFilmUrl = () => {
    const u = filmUrl.trim();
    if (!u) return;
    const ytId = parseYouTube(u);
    if (ytId) {
      setVid(ytId);
      setMode('yt', false);
      if (yt.current) yt.current.load(ytId);
      send({ t: 'yt', a: 'load', vid: ytId });
      setFilmUrl('');
      return;
    }
    if (file && !file.isDirectUrl) URL.revokeObjectURL(file.url);
    const ad = u.split('/').pop()?.split('?')[0] || 'Sinema Filmi';
    setFile({ url: u, ad, isDirectUrl: true });
    setKind('ayni');
    setMode('video');
    send({ t: 'filmUrl', url: u, ad });
    setFilmUrl('');
    say('🎬 Film bağlantısı ikinizde de senkron açıldı!');
  };

  const pickFile = async (f) => {
    if (!f) return;
    if (streaming.current && s.current) {
      await s.current.stopVideo();
      streaming.current = false;
      send({ t: 'live', on: false });
    }
    if (file && !file.isDirectUrl) URL.revokeObjectURL(file.url);
    setFile({ url: URL.createObjectURL(f), ad: f.name, isDirectUrl: false });
    setMode('video');
  };

  const onLocalPlaying = async () => {
    if (kind !== 'yayin' || streaming.current || !s.current || !vLocal.current) return;
    try {
      await s.current.streamVideo(vLocal.current, streamQuality);
      streaming.current = true;
      send({ t: 'live', on: true, kind: 'video', ad: file && file.ad });
    } catch {
      say('Bu tarayıcı videoyu yayınlayamıyor; “İkimizde de var”ı seç.');
    }
  };

  const stopFile = async () => {
    if (streaming.current && s.current) {
      await s.current.stopVideo();
      send({ t: 'live', on: false });
    }
    streaming.current = false;
    if (file && !file.isDirectUrl) URL.revokeObjectURL(file.url);
    setFile(null);
  };

  const toggleScreen = async () => {
    try {
      if (sharing) {
        await s.current.stopScreen();
        setSharing(false);
        send({ t: 'live', on: false });
        return;
      }
      const mobil = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
      const scr = await s.current.shareScreen(streamQuality);
      setSharing(true);
      setMode('ekran');
      send({ t: 'live', on: true, kind: 'ekran' });
      if (scr.getAudioTracks().length) {
        say('Ekran ve sesi karşıya gidiyor 🔊');
      } else if (mobil) {
        say('Telefonda ekran paylaşımı ses taşımıyor. Videoyu sesiyle göndermek için "Video" ile dosyayı aç.', 8000);
      } else {
        say('Görüntü gidiyor ama SES GİTMİYOR. Durdurup yeniden paylaş: "Sekme" ya da "Tüm ekran" seç ve alttaki "Sesi de paylaş" kutusunu işaretle. (Pencere seçince ses gitmez.)', 10000);
      }
      scr.getVideoTracks()[0].addEventListener('ended', async () => {
        if (s.current) await s.current.stopScreen();
        setSharing(false);
        send({ t: 'live', on: false });
      });
    } catch {
      /* vazgeçti */
    }
  };

  // Mikrofon Aç / Kapat
  const toggleMic = async (forceDeviceId) => {
    if (!s.current) return;
    setPermHelp(null);
    try {
      if (stopLocalWatch.current) {
        stopLocalWatch.current();
        stopLocalWatch.current = null;
      }
      const nextState = typeof forceDeviceId === 'string' ? true : !mic;
      const devId = typeof forceDeviceId === 'string' ? forceDeviceId : selectedMicId || undefined;
      const active = await s.current.setMic(nextState, devId);
      setMic(active);
      if (active) {
        const stream = s.current.getMicStream();
        stopLocalWatch.current = watchVoiceLevel(stream, setMyLevel);
        const inputs = await listAudioInputs();
        setAudioDevices(inputs);
        if (aMic.current) aMic.current.play().catch(() => {});
        say('Mikrofon açıldı, sesin karşıya gidiyor 🎤');
      } else {
        setMyLevel(0);
        say('Mikrofon kapatıldı.');
      }
    } catch (err) {
      const info = describeMediaError(err, 'Mikrofon');
      setPermHelp({ label: 'Mikrofon', text: info.text });
      say(info.text);
    }
  };

  // Kamera Aç / Kapat / Çevir (4K / Full HD 1080p)
  const toggleCam = async (opts = {}) => {
    if (!s.current) return;
    setPermHelp(null);
    try {
      const wantOn = opts.forceOn !== undefined ? opts.forceOn : !cam;
      const facing = opts.facingMode || camFacing;
      const deviceId = opts.deviceId !== undefined ? opts.deviceId : selectedCamId;
      const res = opts.res || camRes;
      const stream = await s.current.setCamera(wantOn, { facingMode: facing, deviceId, res });
      if (stream) {
        setCam(true);
        setMyCamStream(stream);
        const cams = await listVideoInputs();
        setVideoDevices(cams);
        send({ t: 'beauty', beautyId });
        say(`Kamera açıldı (${res === '4k' ? '4K Ultra HD' : 'Full HD 1080p'} · ${myBeauty.ad}) 📷`);
      } else {
        setCam(false);
        setMyCamStream(null);
        if (fullCam === 'me') setFullCam(null);
        say('Kamera kapatıldı.');
      }
    } catch (err) {
      const info = describeMediaError(err, 'Kamera');
      setPermHelp({ label: 'Kamera', text: info.text });
      say(info.text);
    }
  };

  const flipCamera = async () => {
    const nextFacing = camFacing === 'user' ? 'environment' : 'user';
    setCamFacing(nextFacing);
    setSelectedCamId('');
    if (cam) {
      await toggleCam({ forceOn: true, facingMode: nextFacing, deviceId: '' });
    }
  };

  const changeCamResolution = async (nextRes) => {
    setCamRes(nextRes);
    if (cam) {
      await toggleCam({ forceOn: true, res: nextRes });
    } else {
      say(`Kamera çözünürlüğü ${nextRes === '4k' ? '4K Ultra HD' : 'Full HD 1080p'} olarak ayarlandı.`);
    }
  };

  const changeMicDevice = async (devId) => {
    setSelectedMicId(devId);
    if (mic) {
      await toggleMic(devId);
    }
  };

  const changeCamDevice = async (devId) => {
    setSelectedCamId(devId);
    if (cam) {
      await toggleCam({ forceOn: true, deviceId: devId });
    }
  };

  const sendChatText = (rawText) => {
    const m = (rawText || '').trim();
    if (!m) return;
    send({ t: 'chat', m });
    setChat((c) => [...c.slice(-100), { me: true, m, at: Date.now() }]);
    const bAd = role === 'host' ? (room && room.benim) || name : name;
    const oAd = peerName || (role === 'host' ? room && room.onun : room && room.benim) || 'Melike';
    publishOdaPresence(code, {
      actor: bAd,
      target: oAd,
      event: 'chat',
      text: m,
      role,
    });
  };

  const sendChat = () => {
    if (!msg.trim()) return;
    sendChatText(msg);
    setMsg('');
  };

  const sendQuickReply = () => {
    if (!quickReply.trim()) return;
    sendChatText(quickReply);
    setQuickReply('');
    setFloatingMsg(null);
    say('Mesajın gönderildi 💬');
  };

  const sendHeart = (e) => {
    send({ t: 'kalp', e });
    heart(e, true);
    try {
      if (navigator.vibrate) navigator.vibrate(e === 'peony' ? [15, 40, 20] : 12);
    } catch {
      /* yok */
    }
  };

  const invite = async () => {
    const qs = new URLSearchParams();
    if (room && room.benim) qs.set('k', room.benim);
    if (arkadasModu) qs.set('m', 'arkadas');
    const queryStr = qs.toString();
    const url = `${window.location.origin}/oda/${code}${queryStr ? `?${queryStr}` : ''}`;
    const text = arkadasModu
      ? 'Seni film gecemize çağırıyorum 🎬🍿'
      : `${room && room.onun ? `${room.onun}, ` : ''}seni şakayık bahçemize çağırıyorum 🌸🌙`;
    const copyMsg = arkadasModu ? 'Film gecesi davet bağlantısı kopyalandı 🎬' : 'Davet bağlantısı kopyalandı 🌸';
    try {
      if (navigator.share) {
        await navigator.share({
          title: (room && room.ad) || (arkadasModu ? 'Film & Sinema Odası' : 'Düş Bahçesi'),
          text,
          url,
        });
        return;
      }
      await navigator.clipboard.writeText(url);
      say(copyMsg);
    } catch {
      try {
        await navigator.clipboard.writeText(url);
        say(copyMsg);
      } catch {
        /* vazgeçti */
      }
    }
  };

  // Sinema / Video Tam Ekran (Yüzen mesajların görünmeye devam etmesi için özel tam ekran katmanı)
  const fullscreen = () => {
    setCinemaFull((prev) => !prev);
  };

  // Kamerayı Tam Ekran Aç (Sadece o kullanıcıyı veya kendi kameranı tam ekran izle)
  const openFullCamera = (target = 'peer', onlyTarget = true) => {
    setOnlyPeerInFull(onlyTarget);
    setFullCam(target);
  };

  const tapResume = () => {
    setNeedTap(false);
    [vStage.current, aMic.current, vPeerCam.current, vFullCam.current].forEach((x) => x && x.play().catch(() => {}));
    if (yt.current) yt.current.resume();
  };

  const addPoem = () => {
    if (!newPoem.metin.trim() || role !== 'host') return;
    const siirler = [...((room && room.siirler) || []), { baslik: newPoem.baslik.trim(), metin: newPoem.metin.trim() }];
    const r = saveRoom(code, { siirler });
    setRoom(r);
    setNewPoem({ baslik: '', metin: '' });
    send({
      t: 'room',
      room: {
        ad: r.ad,
        benim: r.benim,
        onun: r.onun,
        cumle: r.cumle,
        siirler,
        filmler: r.filmler || [],
        tur: arkadasModu ? 'arkadas' : 'ozel',
      },
    });
  };

  // 🎬 Ortak Film Listesi
  const addMovieToList = () => {
    const title = newMovieTitle.trim();
    if (!title) return;
    const filmler = [...((room && room.filmler) || []), { id: Date.now(), ad: title, izlendi: false }];
    const r = role === 'host' ? saveRoom(code, { filmler }) : { ...(room || {}), filmler };
    setRoom(r);
    setNewMovieTitle('');
    send({
      t: 'room',
      room: {
        ad: r.ad,
        benim: r.benim,
        onun: r.onun,
        cumle: r.cumle,
        siirler: r.siirler || [],
        filmler,
        tur: arkadasModu ? 'arkadas' : 'ozel',
      },
    });
  };

  const toggleMovieWatched = (id) => {
    const filmler = ((room && room.filmler) || []).map((f) => (f.id === id ? { ...f, izlendi: !f.izlendi } : f));
    const r = role === 'host' ? saveRoom(code, { filmler }) : { ...(room || {}), filmler };
    setRoom(r);
    send({
      t: 'room',
      room: {
        ad: r.ad,
        benim: r.benim,
        onun: r.onun,
        cumle: r.cumle,
        siirler: r.siirler || [],
        filmler,
        tur: arkadasModu ? 'arkadas' : 'ozel',
      },
    });
  };

  const triggerCinemaBreak = (text) => {
    const bAd = role === 'host' ? (room && room.benim) || name : name;
    send({ t: 'mola', from: bAd, text });
    if (vLocal.current && !vLocal.current.paused) vLocal.current.pause();
    if (yt.current && yt.current.playing()) yt.current.pause(yt.current.time());
    say(text);
  };

  const toggleCinemaLights = () => {
    const next = !cinemaLightsOff;
    setCinemaLightsOff(next);
    send({ t: 'cinemaLights', off: next });
    say(next ? '🍿 Sinema ışıkları kısıldı, iyi seyirler!' : 'Sinema ışıkları açıldı ✨');
  };

  const openMobileTab = (tabName) => {
    setPanel(tabName);
    if (!wide && panelRef.current) {
      setTimeout(() => {
        panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 60);
    }
  };

  const bagli = st === 'bagli';
  const benimAd = role === 'host' ? (room && room.benim) || name : name;
  const onunAd =
    peerName || (role === 'host' ? room && room.onun : room && room.benim) || (arkadasModu ? 'Arkadaşın' : 'Melike');
  const ayni = file && peerFile && file.ad === peerFile.ad;
  const peerCamReady = peerCam && remote && remote.cam;
  const anyCamOpen = cam || peerCamReady;
  const isPlayingMedia =
    !!remoteLive || anyCamOpen || (mode === 'video' && !!file) || (mode === 'yt' && !!vid) || sharing;

  const themedGlass = {
    ...glass,
    background: activeTema.glassBg,
    border: `1px solid ${activeTema.border}`,
  };

  const scrollShell = {
    height: '100dvh',
    width: '100%',
    overflowY: 'auto',
    overflowX: 'hidden',
    WebkitOverflowScrolling: 'touch',
    color: activeTema.text,
    fontFamily: "'Noto Sans', sans-serif",
    position: 'relative',
  };

  // ───────── 1) ODA KUR (/oda) ─────────
  if (!code) {
    const kurTema =
      kurPreview.arkadas && kurPreview.temaId
        ? ODA_TEMALARI.find((t) => t.id === kurPreview.temaId) || ARKADAS_TEMALARI[0]
        : activeTema;
    return (
      <div style={scrollShell}>
        <Backdrop tema={kurTema} arkadas={kurPreview.arkadas} />
        <div
          style={{
            position: 'relative',
            zIndex: 1,
            minHeight: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            padding: compact ? '12px 12px 36px' : '20px 18px 48px',
          }}
        >
          <OdaKur
            onOpen={(c) => navigate(`/oda/${c}`)}
            onModePreview={(isArk, tId) => setKurPreview({ arkadas: isArk, temaId: tId })}
          />
        </div>
        {!kurPreview.arkadas && <GizliKapi />}
      </div>
    );
  }

  // ───────── 2) GİRİŞ TÖRENİ (/oda/:id) ─────────
  if (!entered) {
    const a = role === 'host' ? room && room.benim : name || '?';
    const b = role === 'host' ? room && room.onun : kimden;
    return (
      <div style={scrollShell}>
        <Backdrop tema={activeTema} arkadas={arkadasModu} />
        <div
          style={{
            position: 'relative',
            zIndex: 1,
            minHeight: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: compact ? 14 : 20,
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7 }}
            style={{
              ...themedGlass,
              width: '100%',
              maxWidth: 440,
              textAlign: 'center',
              padding: compact ? '24px 18px' : '32px 24px',
            }}
          >
            {arkadasModu ? (
              <>
                <div
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 22,
                    margin: '0 auto 10px',
                    background: `${activeTema.accent}22`,
                    border: `1.5px solid ${activeTema.accent}66`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 32,
                  }}
                >
                  🎬
                </div>
                <span
                  style={{
                    display: 'inline-block',
                    fontSize: 11,
                    fontWeight: 800,
                    letterSpacing: 2.2,
                    color: activeTema.accent,
                    marginBottom: 6,
                  }}
                >
                  ARKADAŞ &amp; SİNEMA MODU
                </span>
                <h1 style={{ ...serif, fontSize: compact ? 24 : 28, margin: '4px 0 8px', color: activeTema.gold }}>
                  {role === 'host'
                    ? (room && room.ad) || 'Film & Sinema Odası'
                    : kimden
                    ? `${kimden} seni film gecesine çağırıyor`
                    : 'Film & Sinema Odasına Davet Edildin'}
                </h1>
              </>
            ) : (
              <>
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 6 }}>
                  <Sakayik size={50} glow pulse />
                </div>
                <motion.p
                  animate={{
                    textShadow: [
                      '0 0 12px rgba(255,210,122,0.3)',
                      '0 0 28px rgba(255,210,122,0.8)',
                      '0 0 12px rgba(255,210,122,0.3)',
                    ],
                  }}
                  transition={{ duration: 3, repeat: Infinity }}
                  style={{ ...serif, fontSize: compact ? 42 : 50, margin: 0, color: activeTema.gold }}
                >
                  {initial(a)}
                  <span style={{ color: activeTema.accent, margin: '0 10px', fontSize: compact ? 32 : 38 }}>♥</span>
                  {b ? initial(b) : '·'}
                </motion.p>
                <h1 style={{ ...serif, fontSize: compact ? 24 : 28, margin: '8px 0 6px', color: activeTema.gold }}>
                  {role === 'host'
                    ? room && room.ad
                    : kimden
                    ? `${kimden} seni şakayık bahçesine çağırıyor`
                    : 'Şakayık bahçesine davet edildin'}
                </h1>
              </>
            )}
            {role === 'host' && room && room.cumle && (
              <p style={{ margin: '0 0 8px', fontStyle: 'italic', color: '#E9E2FF', fontSize: 14.5 }}>
                “{room.cumle}”
              </p>
            )}
            <p style={{ margin: '0 0 16px', color: activeTema.muted, fontSize: 13.5, lineHeight: 1.5 }}>
              {arkadasModu
                ? '60 FPS kasmayan sinema akışı, sesli sohbet, 4K kamera ve sinema temalarıyla birlikte izleme odası.'
                : '4K / Full HD kamera, 60 FPS kasmayan sinema paneli, tema paketleri ve anlık PWA bildirimleriyle ikinize özel oda.'}
            </p>
            {role === 'guest' && (
              lockedName ? (
                <div
                  style={{
                    marginBottom: 12,
                    padding: '10px 14px',
                    borderRadius: 16,
                    background: 'rgba(255,255,255,0.07)',
                    border: `1px solid ${activeTema.border}`,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: activeTema.gold, fontWeight: 700, fontSize: 15 }}>
                    <span>🔒</span>
                    <span>{lockedName}</span>
                  </div>
                  <span style={{ fontSize: 11.5, color: activeTema.muted }}>
                    Bu tarayıcıya kilitli isim — girip çıksan da hep aynı isimle katılırsın.
                  </span>
                </div>
              ) : (
                <div style={{ marginBottom: 12 }}>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value.slice(0, 24))}
                    placeholder={arkadasModu ? 'Adın (örn. Ahmet)' : 'Adın (örn. Melike)'}
                    style={{ ...field, textAlign: 'center', marginBottom: 6 }}
                  />
                  <span style={{ display: 'block', fontSize: 11.5, color: activeTema.muted }}>
                    🔒 Girdiğin isim bu tarayıcıya kilitlenir; girip çıkınca hep aynı kişi olarak görünürsün.
                  </span>
                </div>
              )
            )}
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={async () => {
                const chosen = (lockedName || name).trim();
                if (!chosen) {
                  say('Lütfen adını yaz.');
                  return;
                }
                setName(chosen);
                setLockedName(chosen);
                setMyName(chosen);
                requestOdaNotificationPermission().then((ok) => {
                  if (ok) setNotifPerm('granted');
                });
                setEntered(true);
              }}
              style={{
                ...goldBtn,
                background: activeTema.btnGrad,
                color: activeTema.btnText,
                width: '100%',
                minHeight: 50,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              {arkadasModu ? (
                <>
                  <span>🍿</span> Sinema Salonuna Gir
                </>
              ) : (
                <>
                  <Sakayik size={22} glow={false} /> Bahçeye Gir
                </>
              )}
            </motion.button>
            {toast && (
              <p role="alert" style={{ margin: '12px 0 0', color: activeTema.accent, fontSize: 13.5 }}>
                {toast}
              </p>
            )}
          </motion.div>
        </div>
        {!arkadasModu && <GizliKapi />}
      </div>
    );
  }

  // ───────── 3) BAHÇE / ODA İÇİ ─────────
  const showRemote = !!remoteLive;
  const tab = (id, label, Icon, disabled) => (
    <button
      key={id}
      type="button"
      disabled={disabled}
      onClick={() => setMode(id)}
      aria-pressed={mode === id}
      style={{
        flex: 1,
        minWidth: 0,
        minHeight: 42,
        borderRadius: 21,
        border: 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        fontWeight: 700,
        fontSize: compact ? 12.5 : 14,
        padding: '0 8px',
        cursor: disabled ? 'not-allowed' : 'pointer',
        background: mode === id ? 'rgba(255,227,163,0.22)' : 'transparent',
        color: mode === id ? activeTema.gold : disabled ? '#5D5878' : activeTema.muted,
        transition: 'all .25s',
        whiteSpace: 'nowrap',
      }}
    >
      <Icon size={16} style={{ flexShrink: 0 }} />
      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{label}</span>
    </button>
  );

  // 💬 TAM EKRANDA VEYA FİLM/KAMERA SIRASINDA ÖNÜMÜZE DÜŞEN YÜZEN MESAJ BALONU
  const floatingMessageBanner = (
    <AnimatePresence>
      {floatingMsg && (
        <motion.div
          key={floatingMsg.id}
          initial={{ opacity: 0, y: -28, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          transition={{ duration: 0.25 }}
          style={{
            position: 'fixed',
            top: 14,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 10050,
            width: 'min(92vw, 440px)',
            padding: '11px 14px',
            borderRadius: 22,
            background: 'rgba(14, 10, 32, 0.92)',
            border: `1.5px solid ${activeTema.accent}`,
            boxShadow: '0 18px 42px rgba(0,0,0,0.85), 0 0 24px rgba(247,168,184,0.35)',
            backdropFilter: 'blur(14px)',
            color: '#FFF8FA',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0, flex: 1 }}>
              {arkadasModu ? <span style={{ fontSize: 22 }}>🎬</span> : <Sakayik size={24} glow={false} />}
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <strong style={{ fontSize: 13, color: activeTema.gold }}>{floatingMsg.sender}</strong>
                  <span style={{ fontSize: 11, color: activeTema.accent }}>şimdi yazdı 💬</span>
                </div>
                <p
                  style={{
                    margin: '2px 0 0',
                    fontSize: 14.5,
                    lineHeight: 1.4,
                    color: '#FFFFFF',
                    wordBreak: 'break-word',
                  }}
                >
                  {floatingMsg.text}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setFloatingMsg(null)}
              aria-label="Bildirimi kapat"
              style={{
                background: 'rgba(255,255,255,0.1)',
                border: 'none',
                color: '#FFE3A3',
                width: 28,
                height: 28,
                borderRadius: 14,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <X size={14} />
            </button>
          </div>
          {/* Tam ekrandan çıkmadan anında hızlı yanıt */}
          <div style={{ display: 'flex', gap: 6 }}>
            <input
              value={quickReply}
              onChange={(e) => {
                setQuickReply(e.target.value.slice(0, 300));
                if (floatingTimer.current) {
                  clearTimeout(floatingTimer.current);
                  floatingTimer.current = setTimeout(() => setFloatingMsg(null), 15000);
                }
              }}
              onKeyDown={(e) => e.key === 'Enter' && sendQuickReply()}
              placeholder={`${floatingMsg.sender}'e hemen yanıt yaz…`}
              style={{
                ...field,
                minHeight: 36,
                padding: '6px 12px',
                fontSize: 13,
                flex: 1,
                background: 'rgba(255,255,255,0.1)',
              }}
            />
            <button
              type="button"
              onClick={sendQuickReply}
              style={{
                ...goldBtn,
                background: activeTema.btnGrad,
                color: activeTema.btnText,
                minHeight: 36,
                padding: '0 12px',
                fontSize: 12.5,
                display: 'flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <Send size={13} /> Gönder
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  // 📷 TAM EKRAN KAMERA MODU ("Sadece O Kullanıcıyı Tam Ekran İzle" / 4K Güzelleştirme Filtreli)
  const fullScreenCameraModal = fullCam && (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9995,
        background: '#020106',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        overflow: 'hidden',
      }}
    >
      <video
        ref={vFullCam}
        autoPlay
        playsInline
        muted={fullCam === 'me'}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: fullCamFit,
          transform: fullCam === 'me' && camFacing === 'user' ? 'scaleX(-1)' : 'none',
          filter: fullCam === 'peer' ? peerBeauty.filter : myBeauty.filter,
          background: '#000',
        }}
      />

      {/* Üst Kontrol Çubuğu */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          padding: compact ? '12px 12px' : '16px 22px',
          background: 'linear-gradient(180deg, rgba(4,3,10,0.82) 0%, transparent 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {arkadasModu ? <span style={{ fontSize: 22 }}>🎬</span> : <Sakayik size={26} glow={false} />}
          <div>
            <strong style={{ color: activeTema.gold, fontSize: 15 }}>
              {fullCam === 'peer' ? `${onunAd} · Tam Ekran Kamera` : `${benimAd} (Sen) · Tam Ekran`}
            </strong>
            <div style={{ fontSize: 11.5, color: '#9FE3C8' }}>
              {camRes === '4k' ? '4K Ultra HD' : 'Full HD 1080p'} ·{' '}
              {fullCam === 'peer' ? peerBeauty.ad : myBeauty.ad}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {/* Sadece Onu İzle / Kendi Küçük Penceremi Göster-Gizle */}
          {fullCam === 'peer' && cam && (
            <button
              type="button"
              onClick={() => setOnlyPeerInFull((v) => !v)}
              style={{
                ...ghostBtn,
                minHeight: 38,
                padding: '0 12px',
                fontSize: 12.5,
                background: onlyPeerInFull ? 'rgba(247,168,184,0.28)' : 'rgba(10,8,24,0.75)',
                color: '#FFE9B8',
                border: '1px solid rgba(247,168,184,0.45)',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <Eye size={14} />
              <span>{onlyPeerInFull ? `Sadece ${onunAd} Açık` : 'Kendi Kameramı Gizle'}</span>
            </button>
          )}

          {/* Ekranı Doldur / Sığdır */}
          <button
            type="button"
            onClick={() => setFullCamFit((f) => (f === 'cover' ? 'contain' : 'cover'))}
            style={{
              ...ghostBtn,
              minHeight: 38,
              padding: '0 12px',
              fontSize: 12.5,
              background: 'rgba(10,8,24,0.75)',
              color: '#F6EFDD',
            }}
          >
            {fullCamFit === 'cover' ? 'Ekrana Sığdır' : 'Tam Doldur'}
          </button>

          {/* Tam Ekrandan Çık */}
          <button
            type="button"
            onClick={() => setFullCam(null)}
            style={{
              ...goldBtn,
              background: activeTema.btnGrad,
              color: activeTema.btnText,
              minHeight: 38,
              padding: '0 14px',
              fontSize: 13,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <Minimize2 size={15} /> Küçült
          </button>
        </div>
      </div>

      {/* Eğer "Sadece Onu İzle" kapalıysa sağ üst/alt köşede kendi küçük kamera önizlememiz */}
      {fullCam === 'peer' && !onlyPeerInFull && cam && (
        <div
          style={{
            position: 'absolute',
            right: 16,
            bottom: 86,
            width: compact ? 110 : 165,
            aspectRatio: '16 / 10',
            borderRadius: 16,
            overflow: 'hidden',
            border: '1.5px solid rgba(255,227,163,0.5)',
            boxShadow: '0 12px 28px rgba(0,0,0,0.85)',
            zIndex: 3,
            background: '#000',
          }}
        >
          <video
            ref={vFullSelfPip}
            autoPlay
            playsInline
            muted
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: camFacing === 'user' ? 'scaleX(-1)' : 'none',
              filter: myBeauty.filter,
            }}
          />
        </div>
      )}

      {/* Alt Hızlı Mesaj & Mikrofon & Kalp Çubuğu (Tam ekrandayken konuşup mesaj yazabilmek için) */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          padding: compact ? '10px 12px 16px' : '14px 22px 20px',
          background: 'linear-gradient(0deg, rgba(4,3,10,0.88) 0%, transparent 100%)',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          flexWrap: 'wrap',
        }}
      >
        <button
          type="button"
          onClick={() => toggleMic()}
          style={{
            ...ghostBtn,
            minHeight: 42,
            padding: '0 14px',
            background: mic ? 'rgba(247,168,184,0.32)' : 'rgba(10,8,24,0.75)',
            color: '#FFE9B8',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          {mic ? <Mic size={16} color="#F7A8B8" /> : <MicOff size={16} />}
          <span style={{ fontSize: 12.5 }}>{mic ? 'Mikrofon Açık' : 'Mikrofon'}</span>
        </button>

        {arkadasModu ? (
          <button
            type="button"
            onClick={() => sendHeart('🍿')}
            style={{
              ...ghostBtn,
              minHeight: 42,
              padding: '0 12px',
              background: `${activeTema.accent}24`,
              color: activeTema.gold,
              display: 'flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <span>🍿</span> Mısır
          </button>
        ) : (
          <button
            type="button"
            onClick={() => sendHeart('peony')}
            style={{
              ...ghostBtn,
              minHeight: 42,
              padding: '0 12px',
              background: 'rgba(247,168,184,0.22)',
              color: '#FFD6E2',
              display: 'flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <Sakayik size={18} glow={false} /> Şakayık
          </button>
        )}

        <div style={{ display: 'flex', gap: 6, flex: '1 1 200px' }}>
          <input
            value={msg}
            onChange={(e) => setMsg(e.target.value.slice(0, 500))}
            onKeyDown={(e) => e.key === 'Enter' && sendChat()}
            placeholder={bagli ? `${onunAd}'e tam ekranda mesaj yaz…` : 'Bağlanınca yazabilirsin…'}
            disabled={!bagli}
            style={{
              ...field,
              minHeight: 42,
              flex: 1,
              background: 'rgba(10,8,24,0.78)',
            }}
          />
          <button
            type="button"
            onClick={sendChat}
            disabled={!bagli}
            style={{
              ...goldBtn,
              background: activeTema.btnGrad,
              color: activeTema.btnText,
              minHeight: 42,
              width: 46,
              padding: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );

  // Mikrofon + Kamera + Güzelleştirme + Hoparlör + Şakayık Kontrol Kartı
  const voiceAndActionBar = (
    <div
      style={{
        ...themedGlass,
        padding: compact ? '10px 12px' : '12px 16px',
        borderRadius: 22,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          flexWrap: 'wrap',
        }}
      >
        {/* 1) MİKROFON AÇ / KAPAT */}
        <button
          type="button"
          onClick={() => toggleMic()}
          style={{
            minHeight: 44,
            padding: '0 14px',
            borderRadius: 22,
            border: mic ? `1.5px solid ${activeTema.accent}` : '1px solid rgba(255,233,184,0.2)',
            background: mic
              ? 'linear-gradient(135deg, rgba(247,168,184,0.34), rgba(255,227,163,0.25))'
              : 'rgba(255,255,255,0.08)',
            color: mic ? activeTema.gold : activeTema.text,
            fontWeight: 700,
            fontSize: 13,
            display: 'flex',
            alignItems: 'center',
            gap: 7,
            cursor: 'pointer',
            flex: '1 1 135px',
            justifyContent: 'center',
            boxShadow: mic ? '0 0 18px rgba(247,168,184,0.35)' : 'none',
          }}
        >
          {mic ? <Mic size={17} color={activeTema.accent} /> : <MicOff size={17} />}
          <span>{mic ? 'Mikrofon Açık' : 'Mikrofon Aç'}</span>
          {mic && (
            <span
              aria-hidden
              style={{
                width: 22,
                height: 6,
                borderRadius: 3,
                background: 'rgba(255,255,255,0.18)',
                overflow: 'hidden',
                display: 'inline-block',
              }}
            >
              <span
                style={{
                  display: 'block',
                  height: '100%',
                  width: `${Math.max(15, Math.round(myLevel * 100))}%`,
                  background: activeTema.accent,
                  transition: 'width 90ms',
                }}
              />
            </span>
          )}
        </button>

        {/* 2) KAMERA AÇ / KAPAT (4K / Full HD) */}
        <button
          type="button"
          onClick={() => toggleCam()}
          style={{
            minHeight: 44,
            padding: '0 14px',
            borderRadius: 22,
            border: cam ? `1.5px solid ${activeTema.gold}` : '1px solid rgba(255,233,184,0.2)',
            background: cam
              ? 'linear-gradient(135deg, rgba(255,227,163,0.32), rgba(247,168,184,0.24))'
              : 'rgba(255,255,255,0.08)',
            color: cam ? activeTema.gold : activeTema.text,
            fontWeight: 700,
            fontSize: 13,
            display: 'flex',
            alignItems: 'center',
            gap: 7,
            cursor: 'pointer',
            flex: '1 1 125px',
            justifyContent: 'center',
            boxShadow: cam ? '0 0 18px rgba(255,227,163,0.32)' : 'none',
          }}
        >
          {cam ? <Video size={17} color={activeTema.gold} /> : <VideoOff size={17} />}
          <span>{cam ? `Kamera (${camRes.toUpperCase()})` : '4K Kamera Aç'}</span>
        </button>

        {/* Ön / Arka Kamera Çevir */}
        {cam && (
          <button
            type="button"
            onClick={flipCamera}
            aria-label="Kamerayı çevir"
            title="Ön / Arka Kamera"
            style={{
              ...ghostBtn,
              minHeight: 44,
              padding: '0 11px',
              display: 'flex',
              alignItems: 'center',
              gap: 5,
              color: activeTema.gold,
            }}
          >
            <RefreshCw size={15} />
            <span style={{ fontSize: 12 }}>{camFacing === 'user' ? 'Ön' : 'Arka'}</span>
          </button>
        )}

        {/* 3) HOPARLÖR */}
        <button
          type="button"
          onClick={() => {
            const next = !speakerMuted;
            setSpeakerMuted(next);
            if (!next && aMic.current) aMic.current.play().catch(() => {});
          }}
          aria-label={speakerMuted ? 'Hoparlörü aç' : 'Hoparlörü kıs'}
          style={{
            ...ghostBtn,
            minHeight: 44,
            padding: '0 11px',
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            color: speakerMuted ? activeTema.accent : '#9FE3C8',
          }}
        >
          {speakerMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          <span style={{ fontSize: 12 }}>{speakerMuted ? 'Sessiz' : 'Ses'}</span>
        </button>

        {/* 4) CİHAZ, 4K KAMERA & GÜZELLEŞTİRME AYARLARI */}
        <button
          type="button"
          onClick={async () => {
            if (!showAudioSettings) {
              const [mics, cams] = await Promise.all([listAudioInputs(), listVideoInputs()]);
              setAudioDevices(mics);
              setVideoDevices(cams);
            }
            setShowAudioSettings(!showAudioSettings);
          }}
          aria-label="Ses, 4K Kamera ve Güzelleştirme ayarları"
          style={{
            ...ghostBtn,
            minHeight: 44,
            width: 44,
            padding: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: showAudioSettings ? 'rgba(255,227,163,0.2)' : ghostBtn.background,
          }}
        >
          <Sliders size={16} />
        </button>
      </div>

      {/* Kamera veya Karşı Kamera açıkken hızlı Güzelleştirme Modeli & "Sadece Onu Tam Ekran İzle" çubuğu */}
      {anyCamOpen && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 6,
            flexWrap: 'wrap',
            padding: '8px 10px',
            borderRadius: 16,
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,233,184,0.12)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
            <Sparkles size={14} color={activeTema.gold} />
            <span style={{ fontSize: 11.5, color: activeTema.muted, fontWeight: 600 }}>Güzelleştirme:</span>
            {BEAUTY_MODES.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => changeBeauty(b.id)}
                title={b.aciklama}
                style={{
                  border: beautyId === b.id ? `1px solid ${activeTema.gold}` : '1px solid rgba(255,255,255,0.12)',
                  background: beautyId === b.id ? 'rgba(255,227,163,0.22)' : 'rgba(255,255,255,0.05)',
                  color: beautyId === b.id ? activeTema.gold : activeTema.text,
                  borderRadius: 99,
                  padding: '3px 9px',
                  fontSize: 11.5,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {b.ad}
              </button>
            ))}
          </div>

          {peerCamReady && (
            <button
              type="button"
              onClick={() => openFullCamera('peer', true)}
              style={{
                ...goldBtn,
                background: activeTema.btnGrad,
                color: activeTema.btnText,
                minHeight: 32,
                padding: '0 11px',
                fontSize: 11.5,
                display: 'flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              <Maximize2 size={13} /> Sadece {onunAd}&apos;i Tam Ekran İzle
            </button>
          )}
        </div>
      )}

      {/* İzin Rehberi */}
      {permHelp && (
        <div
          role="alert"
          style={{
            padding: '10px 12px',
            borderRadius: 16,
            background: 'rgba(247,168,184,0.14)',
            border: '1px solid rgba(247,168,184,0.45)',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            fontSize: 12.5,
            color: '#FFE4EC',
            lineHeight: 1.5,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
            <AlertCircle size={17} color="#F7A8B8" style={{ flexShrink: 0, marginTop: 2 }} />
            <div style={{ flex: 1 }}>
              <strong style={{ color: '#FFE9B8' }}>
                {permHelp.label} İzni Nasıl Açılır? (HarmonyOS · Android · iPhone · PC)
              </strong>
              <p style={{ margin: '3px 0 0' }}>{permHelp.text}</p>
            </div>
            <button
              type="button"
              onClick={() => setPermHelp(null)}
              style={{ background: 'none', border: 'none', color: '#F7A8B8', cursor: 'pointer', fontSize: 16 }}
            >
              ×
            </button>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => (permHelp.label === 'Kamera' ? toggleCam({ forceOn: true }) : toggleMic())}
              style={{ ...goldBtn, minHeight: 36, padding: '0 14px', fontSize: 12.5 }}
            >
              Tekrar İzin İste
            </button>
          </div>
        </div>
      )}

      {/* Açılır Ses, 4K Çözünürlük, Bildirim Sesi ve Kamera Cihaz Ayarları */}
      {showAudioSettings && (
        <div
          style={{
            padding: '12px 14px',
            borderRadius: 16,
            background: 'rgba(10,8,26,0.78)',
            border: '1px solid rgba(255,233,184,0.18)',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            fontSize: 13,
          }}
        >
          {/* Kamera Çözünürlüğü: 4K Ultra HD / Full HD 1080p */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ color: activeTema.muted }}>Kamera Kalitesi:</span>
            <div style={{ display: 'flex', gap: 6 }}>
              {[
                ['4k', '4K Ultra HD (2160p)'],
                ['1080p', 'Full HD (1080p)'],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => changeCamResolution(id)}
                  style={{
                    border: camRes === id ? `1px solid ${activeTema.gold}` : '1px solid rgba(255,255,255,0.15)',
                    background: camRes === id ? 'rgba(255,227,163,0.22)' : 'rgba(255,255,255,0.06)',
                    color: camRes === id ? activeTema.gold : activeTema.text,
                    borderRadius: 99,
                    padding: '4px 10px',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Güzelleştirme Modeli */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            <span style={{ color: activeTema.muted }}>Doğal Yüz Güzelleştirme & Netlik Modeli:</span>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {BEAUTY_MODES.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => changeBeauty(b.id)}
                  style={{
                    border: beautyId === b.id ? `1px solid ${activeTema.gold}` : '1px solid rgba(255,255,255,0.15)',
                    background: beautyId === b.id ? 'rgba(255,227,163,0.22)' : 'rgba(255,255,255,0.06)',
                    color: beautyId === b.id ? activeTema.gold : activeTema.text,
                    borderRadius: 99,
                    padding: '4px 10px',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {b.ad}
                </button>
              ))}
            </div>
          </div>

          {/* Mesaj & Odaya Giriş Bildirim Sesi */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <span style={{ color: activeTema.muted }}>Filmde & Kamerada Mesaj Bildirim Sesi:</span>
            <button
              type="button"
              onClick={() => {
                const next = !msgSoundOn;
                setMsgSoundOn(next);
                if (next) playOdaSound('mesaj');
              }}
              style={{
                border: `1px solid ${msgSoundOn ? '#9FE3C8' : 'rgba(255,255,255,0.18)'}`,
                background: msgSoundOn ? 'rgba(159,227,200,0.18)' : 'rgba(255,255,255,0.06)',
                color: msgSoundOn ? '#9FE3C8' : activeTema.muted,
                borderRadius: 99,
                padding: '4px 12px',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {msgSoundOn ? '🔔 Ses Açık' : '🔕 Sessiz'}
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <span style={{ color: activeTema.muted }}>Karşı tarafın ses seviyesi:</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={speakerMuted ? 0 : speakerVol}
              onChange={(e) => {
                const v = Number(e.target.value);
                setSpeakerVol(v);
                if (v > 0 && speakerMuted) setSpeakerMuted(false);
              }}
              style={{ width: 130, accentColor: activeTema.accent }}
            />
          </div>
          {audioDevices.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ color: activeTema.muted }}>Mikrofon seçimi:</span>
              <select
                value={selectedMicId}
                onChange={(e) => changeMicDevice(e.target.value)}
                style={{ ...field, minHeight: 38, padding: '6px 10px', fontSize: 13 }}
              >
                <option value="" style={{ background: '#141030', color: '#F6EFDD' }}>
                  Varsayılan Mikrofon
                </option>
                {audioDevices.map((d, idx) => (
                  <option key={d.deviceId || idx} value={d.deviceId} style={{ background: '#141030', color: '#F6EFDD' }}>
                    {d.label || `Mikrofon ${idx + 1}`}
                  </option>
                ))}
              </select>
            </div>
          )}
          {videoDevices.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ color: activeTema.muted }}>Kamera seçimi:</span>
              <select
                value={selectedCamId}
                onChange={(e) => changeCamDevice(e.target.value)}
                style={{ ...field, minHeight: 38, padding: '6px 10px', fontSize: 13 }}
              >
                <option value="" style={{ background: '#141030', color: '#F6EFDD' }}>
                  Varsayılan Kamera ({camFacing === 'user' ? 'Ön' : 'Arka'})
                </option>
                {videoDevices.map((d, idx) => (
                  <option key={d.deviceId || idx} value={d.deviceId} style={{ background: '#141030', color: '#F6EFDD' }}>
                    {d.label || `Kamera ${idx + 1}`}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}

      {/* Tepki / Çağrı / Sekme Kısayolları */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          flexWrap: 'wrap',
        }}
      >
        {arkadasModu ? (
          <>
            <button
              type="button"
              onClick={() => sendHeart('🍿')}
              style={{
                minHeight: 42,
                padding: '0 14px',
                borderRadius: 21,
                border: `1px solid ${activeTema.accent}66`,
                background: `${activeTema.accent}24`,
                color: activeTema.gold,
                fontWeight: 700,
                fontSize: 13,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                cursor: 'pointer',
                flex: '1 1 auto',
                justifyContent: 'center',
              }}
            >
              <span>🍿</span>
              <span>Mısır</span>
            </button>

            <button
              type="button"
              onClick={() => sendHeart('👏')}
              aria-label="Alkış gönder"
              style={{
                ...ghostBtn,
                minHeight: 42,
                padding: '0 12px',
                display: 'flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              <span>👏</span>
              <span style={{ fontSize: 12.5 }}>Alkış</span>
            </button>

            <button
              type="button"
              onClick={ringPartner}
              title={`${onunAd} için bildirim ve çağrı gönder`}
              style={{
                ...ghostBtn,
                minHeight: 42,
                padding: '0 12px',
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                color: activeTema.gold,
                borderColor: activeTema.border,
              }}
            >
              <BellRing size={15} />
              <span style={{ fontSize: 12.5 }}>Çağır</span>
            </button>

            <button
              type="button"
              onClick={() => sendHeart(['😂', '🔥', '😮', '🎬'][Math.floor(Math.random() * 4)])}
              aria-label="Sinema tepkisi gönder"
              style={{
                ...ghostBtn,
                minHeight: 42,
                width: 42,
                padding: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 17,
              }}
            >
              🔥
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => sendHeart('peony')}
              style={{
                minHeight: 42,
                padding: '0 14px',
                borderRadius: 21,
                border: '1px solid rgba(247,168,184,0.45)',
                background: 'linear-gradient(135deg, rgba(247,168,184,0.24), rgba(201,74,114,0.18))',
                color: '#FFD6E2',
                fontWeight: 700,
                fontSize: 13,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                cursor: 'pointer',
                flex: '1 1 auto',
                justifyContent: 'center',
              }}
            >
              <Sakayik size={22} glow={false} />
              <span>Şakayık Gönder</span>
            </button>

            <button
              type="button"
              onClick={() => sendHeart('❤️')}
              aria-label="Kalp gönder"
              style={{
                ...ghostBtn,
                minHeight: 42,
                padding: '0 12px',
                display: 'flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              <Heart size={16} color="#F7A8B8" fill="#F7A8B8" />
              <span style={{ fontSize: 12.5 }}>Kalp</span>
            </button>

            <button
              type="button"
              onClick={ringPartner}
              title={`${onunAd}'e telefon bildirimi ve çağrı gönder`}
              style={{
                ...ghostBtn,
                minHeight: 42,
                padding: '0 12px',
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                color: activeTema.gold,
                borderColor: activeTema.border,
              }}
            >
              <BellRing size={15} />
              <span style={{ fontSize: 12.5 }}>Çağır</span>
            </button>

            <button
              type="button"
              onClick={() => sendHeart(EMOJI[1 + Math.floor(Math.random() * (EMOJI.length - 1))])}
              aria-label="Işık gönder"
              style={{
                ...ghostBtn,
                minHeight: 42,
                width: 42,
                padding: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 17,
              }}
            >
              🌙
            </button>
          </>
        )}

        {!wide && (
          <>
            <button
              type="button"
              onClick={() => openMobileTab('sohbet')}
              style={{
                ...ghostBtn,
                minHeight: 42,
                padding: '0 12px',
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                background: panel === 'sohbet' ? 'rgba(255,227,163,0.2)' : ghostBtn.background,
                color: panel === 'sohbet' ? activeTema.gold : activeTema.text,
              }}
            >
              <MessageCircle size={15} />
              <span style={{ fontSize: 12.5 }}>Sohbet {chat.length > 0 ? `(${chat.length})` : ''}</span>
            </button>
            <button
              type="button"
              onClick={() => openMobileTab('siir')}
              style={{
                ...ghostBtn,
                minHeight: 42,
                padding: '0 12px',
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                background: panel === 'siir' ? 'rgba(255,227,163,0.2)' : ghostBtn.background,
                color: panel === 'siir' ? activeTema.gold : activeTema.text,
              }}
            >
              {arkadasModu ? <Film size={15} /> : <Feather size={15} />}
              <span style={{ fontSize: 12.5 }}>{arkadasModu ? 'Filmler' : 'Şiir'}</span>
            </button>
          </>
        )}
      </div>
    </div>
  );

  // Canlı Kamera Kartları (Tam Ekran "Sadece Onu İzle" düğmeli ve doğal güzelleştirme filtreli)
  const cameraStrip = anyCamOpen && (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns:
          (cam ? 1 : 0) + (remote && remote.cams ? remote.cams.length : peerCamReady ? 1 : 0) >= 2
            ? 'repeat(auto-fit, minmax(220px, 1fr))'
            : 'minmax(0, 1fr)',
        gap: 10,
      }}
    >
      {peerCamReady && (
        <div
          style={{
            position: 'relative',
            borderRadius: 20,
            overflow: 'hidden',
            aspectRatio: mode === 'kamera' ? '16 / 10' : '16 / 9',
            maxHeight: mode === 'kamera' ? 380 : 210,
            background: '#080614',
            border: peerLevel > 0.06 ? `2px solid ${activeTema.accent}` : `1px solid ${activeTema.border}`,
            boxShadow: peerLevel > 0.06 ? '0 0 22px rgba(247,168,184,0.4)' : '0 12px 28px -12px rgba(0,0,0,0.8)',
          }}
        >
          <video
            ref={vPeerCam}
            autoPlay
            playsInline
            onClick={() => openFullCamera('peer', true)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
              cursor: 'pointer',
              filter: peerBeauty.filter,
            }}
          />
          <span
            style={{
              position: 'absolute',
              left: 10,
              bottom: 8,
              padding: '3px 10px',
              borderRadius: 99,
              background: 'rgba(10,8,24,0.76)',
              color: activeTema.gold,
              fontSize: 12,
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            {arkadasModu ? <span>🎬</span> : <Sakayik size={15} glow={false} />}{' '}
            {onunAd || (arkadasModu ? 'Arkadaşın' : 'Melike')} {peerLevel > 0.06 ? '🎤' : ''}
          </span>
          {/* Sadece O Kullanıcıyı Tam Ekran İzle Düğmesi */}
          <button
            type="button"
            onClick={() => openFullCamera('peer', true)}
            title={`Sadece ${onunAd}'i Tam Ekran İzle`}
            style={{
              position: 'absolute',
              right: 8,
              top: 8,
              padding: '5px 10px',
              borderRadius: 99,
              border: '1px solid rgba(255,227,163,0.4)',
              background: 'rgba(10,8,24,0.78)',
              color: '#FFE3A3',
              fontSize: 11.5,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: 5,
              cursor: 'pointer',
            }}
          >
            <Maximize2 size={13} />
            <span>Tam Ekran İzle</span>
          </button>
        </div>
      )}

      {cam && (
        <div
          style={{
            position: 'relative',
            borderRadius: 20,
            overflow: 'hidden',
            aspectRatio: mode === 'kamera' ? '16 / 10' : '16 / 9',
            maxHeight: mode === 'kamera' ? 380 : 210,
            background: '#080614',
            border: myLevel > 0.06 ? `2px solid ${activeTema.accent}` : `1px solid ${activeTema.border}`,
            boxShadow: myLevel > 0.06 ? '0 0 22px rgba(247,168,184,0.4)' : '0 12px 28px -12px rgba(0,0,0,0.8)',
          }}
        >
          <video
            ref={vMyCam}
            autoPlay
            playsInline
            muted
            onClick={() => openFullCamera('me', true)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
              cursor: 'pointer',
              transform: camFacing === 'user' ? 'scaleX(-1)' : 'none',
              filter: myBeauty.filter,
            }}
          />
          <span
            style={{
              position: 'absolute',
              left: 10,
              bottom: 8,
              padding: '3px 10px',
              borderRadius: 99,
              background: 'rgba(10,8,24,0.76)',
              color: activeTema.gold,
              fontSize: 12,
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            {benimAd} (Sen · {camRes.toUpperCase()}) {myLevel > 0.06 ? '🎤' : ''}
          </span>
          <div style={{ position: 'absolute', right: 8, top: 8, display: 'flex', gap: 6 }}>
            <button
              type="button"
              onClick={() => openFullCamera('me', true)}
              aria-label="Kendi kameranı tam ekran gör"
              title="Tam Ekran"
              style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                border: 'none',
                background: 'rgba(10,8,24,0.72)',
                color: '#FFE3A3',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <Maximize2 size={14} />
            </button>
            <button
              type="button"
              onClick={flipCamera}
              aria-label="Kamerayı çevir"
              style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                border: 'none',
                background: 'rgba(10,8,24,0.72)',
                color: '#FFE3A3',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <RefreshCw size={14} />
            </button>
          </div>
        </div>
      )}

      {/* 3. ve sonraki katılımcıların canlı kameraları */}
      {remote &&
        remote.cams &&
        remote.cams.slice(1).map((rc) => (
          <RemoteVideoTile
            key={rc.id}
            stream={rc.stream}
            label={rc.name || 'Katılımcı'}
            filter={peerBeauty.filter}
            activeTema={activeTema}
          />
        ))}
    </div>
  );

  // 🎬 MELİKE & SAMET ÖZEL SİNEMA VE FİLM PANELİ (Kasmayan 60 FPS + Loş Salon + Ortak Film Listesi)
  const cinemaControlBar = (mode === 'video' || mode === 'ekran' || mode === 'yt') && (
    <div
      style={{
        ...themedGlass,
        padding: '10px 14px',
        borderRadius: 20,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
        flexWrap: 'wrap',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
        <Gauge size={15} color={activeTema.gold} />
        <span style={{ fontSize: 12, color: activeTema.muted, fontWeight: 600 }}>Sinema Akışı:</span>
        {STREAM_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => changeStreamPreset(p.id)}
            title={p.desc}
            style={{
              border: streamQuality === p.id ? `1px solid ${activeTema.gold}` : '1px solid rgba(255,255,255,0.12)',
              background: streamQuality === p.id ? 'rgba(255,227,163,0.22)' : 'rgba(255,255,255,0.05)',
              color: streamQuality === p.id ? activeTema.gold : activeTema.text,
              borderRadius: 99,
              padding: '4px 10px',
              fontSize: 11.5,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {p.kisa}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={toggleCinemaLights}
          style={{
            border: `1px solid ${cinemaLightsOff ? activeTema.gold : 'rgba(255,255,255,0.14)'}`,
            background: cinemaLightsOff ? 'rgba(255,227,163,0.24)' : 'rgba(255,255,255,0.06)',
            color: cinemaLightsOff ? activeTema.gold : activeTema.text,
            borderRadius: 99,
            padding: '4px 11px',
            fontSize: 11.5,
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 5,
          }}
        >
          <Popcorn size={13} />
          <span>{cinemaLightsOff ? 'Işıklar Kapalı' : 'Sinema Işığı'}</span>
        </button>

        <button
          type="button"
          onClick={() => triggerCinemaBreak(`🍿 ${benimAd} mısır & çay molası istedi!`)}
          style={{
            border: '1px solid rgba(247,168,184,0.3)',
            background: 'rgba(247,168,184,0.14)',
            color: '#FFD6E2',
            borderRadius: 99,
            padding: '4px 11px',
            fontSize: 11.5,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          🍿 Mola Ver
        </button>
      </div>
    </div>
  );

  const chatBox = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, height: '100%', minHeight: 0 }}>
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
          minHeight: 150,
          maxHeight: wide ? 'none' : 240,
          paddingRight: 4,
        }}
      >
        {chat.length === 0 && (
          <p style={{ margin: 0, color: '#8F8AAE', fontSize: 13.5, lineHeight: 1.5 }}>
            Mesaj yazdığında film izlerken veya tam ekran kameradayken bile bildirim sesiyle ekranın üstünde zarifçe görünür.
          </p>
        )}
        {chat.map((c) => (
          <motion.p
            key={c.at}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              margin: 0,
              alignSelf: c.me ? 'flex-end' : 'flex-start',
              maxWidth: '84%',
              padding: '9px 13px',
              borderRadius: 18,
              background: c.me ? 'rgba(255,227,163,0.22)' : 'rgba(247,168,184,0.2)',
              fontSize: 14.5,
              lineHeight: 1.45,
              wordBreak: 'break-word',
            }}
          >
            {!c.me && c.sender && (participants.length >= 3 || arkadasModu) && (
              <span
                style={{
                  display: 'block',
                  fontSize: 11,
                  fontWeight: 700,
                  color: activeTema.gold,
                  marginBottom: 2,
                }}
              >
                {c.sender}
              </span>
            )}
            {c.m}
          </motion.p>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <input
          value={msg}
          onChange={(e) => setMsg(e.target.value.slice(0, 500))}
          onKeyDown={(e) => e.key === 'Enter' && sendChat()}
          placeholder={bagli ? 'Bir mesaj yaz…' : 'Karşı taraf bağlanınca yazabilirsin…'}
          disabled={!bagli}
          style={{ ...field, flex: 1, minHeight: 44 }}
        />
        <button
          type="button"
          onClick={sendChat}
          disabled={!bagli}
          aria-label="Gönder"
          style={{
            ...goldBtn,
            background: activeTema.btnGrad,
            color: activeTema.btnText,
            minHeight: 44,
            width: 48,
            padding: 0,
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Send size={17} />
        </button>
      </div>
    </div>
  );

  const poemBox = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, overflowY: 'auto', height: '100%' }}>
      {/* Melike & Samet Ortak Film Listemiz */}
      <div
        style={{
          padding: 12,
          borderRadius: 16,
          background: 'rgba(255,227,163,0.1)',
          border: `1px solid ${activeTema.border}`,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <Film size={16} color={activeTema.gold} />
          <strong style={{ fontSize: 13.5, color: activeTema.gold }}>
            {arkadasModu ? '🎬 Gecenin Film Listesi' : `🎬 ${onunAd} ile İzleyeceğimiz Filmler`}
          </strong>
        </div>
        {((room && room.filmler) || []).length === 0 && (
          <p style={{ margin: 0, fontSize: 12.5, color: activeTema.muted }}>
            Birlikte izlemek istediğiniz filmleri buraya not edebilirsiniz.
          </p>
        )}
        {((room && room.filmler) || []).map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => toggleMovieWatched(f.id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '7px 10px',
              borderRadius: 12,
              border: '1px solid rgba(255,255,255,0.12)',
              background: f.izlendi ? 'rgba(159,227,200,0.15)' : 'rgba(255,255,255,0.06)',
              color: f.izlendi ? '#9FE3C8' : activeTema.text,
              fontSize: 13,
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            <span style={{ textDecoration: f.izlendi ? 'line-through' : 'none' }}>
              {f.izlendi ? '✓ ' : '🍿 '}
              {f.ad}
            </span>
            <span style={{ fontSize: 11, opacity: 0.8 }}>{f.izlendi ? 'İzlendi' : 'Sırada'}</span>
          </button>
        ))}
        <div style={{ display: 'flex', gap: 6 }}>
          <input
            value={newMovieTitle}
            onChange={(e) => setNewMovieTitle(e.target.value.slice(0, 80))}
            onKeyDown={(e) => e.key === 'Enter' && addMovieToList()}
            placeholder="Film adı ekle (örn. Interstellar)…"
            style={{ ...field, minHeight: 36, padding: '6px 10px', fontSize: 12.5, flex: 1 }}
          />
          <button
            type="button"
            onClick={addMovieToList}
            style={{ ...ghostBtn, minHeight: 36, padding: '0 12px', fontSize: 12.5 }}
          >
            + Ekle
          </button>
        </div>
      </div>

      {!arkadasModu && (
        <>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 12px',
              borderRadius: 16,
              background: 'rgba(247,168,184,0.12)',
              border: '1px solid rgba(247,168,184,0.25)',
            }}
          >
            <Sakayik size={28} glow={false} />
            <span style={{ fontSize: 13, color: '#FFD6E2', lineHeight: 1.4 }}>
              Şakayık Köşesi · İkiniz için seçilen dizeler ve notlar
            </span>
          </div>
          {((room && room.siirler) || []).length === 0 && (
            <p style={{ margin: 0, color: '#8F8AAE', fontSize: 13.5 }}>Henüz şiir eklenmedi.</p>
          )}
          {((room && room.siirler) || []).map((p, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              style={{ padding: 14, borderRadius: 18, background: '#FBF8F0', color: '#2A2440' }}
            >
              {p.baslik && <p style={{ ...serif, margin: '0 0 6px', fontSize: 19 }}>{p.baslik}</p>}
              <p style={{ margin: 0, whiteSpace: 'pre-line', lineHeight: 1.65, fontSize: 15 }}>{p.metin}</p>
            </motion.div>
          ))}
          {role === 'host' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <input
                value={newPoem.baslik}
                onChange={(e) => setNewPoem({ ...newPoem, baslik: e.target.value.slice(0, 60) })}
                placeholder="Yeni şiirin başlığı"
                style={{ ...field, minHeight: 42 }}
              />
              <textarea
                value={newPoem.metin}
                onChange={(e) => setNewPoem({ ...newPoem, metin: e.target.value.slice(0, 3000) })}
                rows={3}
                placeholder="Şiir veya bir not…"
                style={{ ...field, resize: 'vertical', lineHeight: 1.5 }}
              />
              <button type="button" onClick={addPoem} style={ghostBtn}>
                + Ekle ve ona gönder
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );

  const themeGroups = arkadasModu
    ? [
        { baslik: '🎬 Arkadaş & Sinema Temaları', liste: ARKADAS_TEMALARI },
        { baslik: '🌸 Diğer Oda Temaları', liste: OZEL_TEMALARI },
      ]
    : [
        { baslik: '🌸 Özel Oda Temaları', liste: OZEL_TEMALARI },
        { baslik: '🎬 Arkadaş & Sinema Temaları', liste: ARKADAS_TEMALARI },
      ];

  return (
    <div style={scrollShell}>
      <style>{'.oda-yt iframe{width:100%;height:100%;border:0;display:block}'}</style>
      <OdaBeautyDefs />
      <Backdrop dim={isPlayingMedia || cinemaLightsOff} tema={activeTema} arkadas={arkadasModu} />
      {cinemaLightsOff && (
        <div
          aria-hidden
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 0,
            background: 'rgba(2, 1, 6, 0.72)',
            pointerEvents: 'none',
            transition: 'opacity .5s',
          }}
        />
      )}
      <Hearts list={hearts} />
      <audio ref={aMic} autoPlay playsInline />
      {remote &&
        remote.mics &&
        remote.mics.slice(1).map((rm) => (
          <RemoteAudioPlayer
            key={rm.id}
            stream={rm.stream}
            muted={speakerMuted}
            volume={speakerVol}
            onBlocked={() => setNeedTap(true)}
          />
        ))}

      {/* Yüzen Mesaj Balonu (Tam ekran kamerada, tam ekran filmde ve normal görünümde her zaman en üstte) */}
      {floatingMessageBanner}

      {/* Tam Ekran Kamera Katmanı ("Sadece Onu İzle") */}
      {fullScreenCameraModal}

      <div
        style={{
          position: 'relative',
          zIndex: 1,
          maxWidth: wide ? 1320 : 720,
          margin: '0 auto',
          padding: wide ? '18px 28px 36px' : compact ? '12px 10px 40px' : '16px 16px 48px',
          display: 'grid',
          gridTemplateColumns: wide ? 'minmax(0, 1fr) 370px' : 'minmax(0, 1fr)',
          gap: wide ? 20 : 12,
          alignItems: 'start',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0 }}>
          {/* ÜST BAŞLIK + ARKADAŞ MODU GEÇİŞİ + TEMA PAKETLERİ + PWA BİLDİRİM DÜĞMESİ */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: '1 1 200px' }}>
              {arkadasModu ? (
                <div
                  style={{
                    width: compact ? 36 : 42,
                    height: compact ? 36 : 42,
                    borderRadius: 14,
                    background: `${activeTema.accent}22`,
                    border: `1.5px solid ${activeTema.accent}66`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: compact ? 19 : 22,
                    flexShrink: 0,
                  }}
                >
                  🎬
                </div>
              ) : (
                <>
                  <Sakayik size={compact ? 32 : 36} glow />
                  <p style={{ ...serif, margin: 0, fontSize: compact ? 22 : 25, color: activeTema.gold, whiteSpace: 'nowrap' }}>
                    {initial(benimAd)}
                    <span style={{ color: activeTema.accent, margin: '0 5px', fontSize: compact ? 17 : 20 }}>♥</span>
                    {initial(onunAd)}
                  </p>
                </>
              )}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                  <p
                    style={{
                      ...serif,
                      margin: 0,
                      fontSize: compact ? 17 : 20,
                      color: activeTema.gold,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {arkadasModu
                      ? (room && room.tur === 'arkadas' && room.ad) || 'Film & Sinema Salonu'
                      : (room && room.ad) || 'Düş Bahçesi'}
                  </p>
                  {arkadasModu && (
                    <span
                      style={{
                        fontSize: 10.5,
                        fontWeight: 800,
                        padding: '2px 7px',
                        borderRadius: 99,
                        background: `${activeTema.accent}28`,
                        border: `1px solid ${activeTema.accent}66`,
                        color: activeTema.accent,
                        whiteSpace: 'nowrap',
                        flexShrink: 0,
                      }}
                    >
                      Arkadaş Modu
                    </span>
                  )}
                </div>
                <p
                  style={{
                    margin: 0,
                    fontSize: 12.5,
                    color: bagli ? '#9FE3C8' : activeTema.muted,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <motion.span
                    animate={{ opacity: bagli ? 1 : [0.3, 1, 0.3] }}
                    transition={{ duration: 1.4, repeat: bagli ? 0 : Infinity }}
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: 4,
                      background: bagli ? '#7FD1B0' : '#FFD27A',
                      display: 'inline-block',
                      flexShrink: 0,
                    }}
                  />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {statusText(st, role, onunAd, participants.length)}
                  </span>
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0, flexWrap: 'wrap' }}>
              {/* 🎬 ARKADAŞ & SİNEMA MODU TEK TUŞ GEÇİŞ DÜĞMESİ (Ev Sahibi) */}
              {role === 'host' && (
                <button
                  type="button"
                  onClick={toggleArkadasModu}
                  title={
                    arkadasModu
                      ? 'Özel Oda (İkimiz) moduna geri dön'
                      : 'Arkadaşlarınla film izlemek için Arkadaş & Sinema Modunu aç (özel öğeler gizlenir)'
                  }
                  style={{
                    ...ghostBtn,
                    minHeight: 38,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '0 12px',
                    fontSize: 12.5,
                    borderColor: arkadasModu ? activeTema.accent : 'rgba(56,189,248,0.45)',
                    background: arkadasModu ? `${activeTema.accent}28` : 'rgba(56,189,248,0.14)',
                    color: arkadasModu ? activeTema.gold : '#BAE6FD',
                  }}
                >
                  <Users size={14} />
                  <span>{arkadasModu ? '🌸 Özel Mod' : '🎬 Arkadaş Modu'}</span>
                </button>
              )}

              {/* PWA / Telefon Bildirimi Aç Düğmesi */}
              <button
                type="button"
                onClick={notifPerm === 'granted' ? ringPartner : enablePwaNotifications}
                title={
                  notifPerm === 'granted'
                    ? `${onunAd} için bildirim gönder`
                    : 'Diğer kullanıcı odaya girdiğinde telefonuna PWA bildirimi gelmesi için izin ver'
                }
                style={{
                  ...ghostBtn,
                  minHeight: 38,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '0 12px',
                  fontSize: 12.5,
                  borderColor: notifPerm === 'granted' ? 'rgba(159,227,200,0.4)' : activeTema.border,
                  color: notifPerm === 'granted' ? '#9FE3C8' : activeTema.gold,
                }}
              >
                {notifPerm === 'granted' ? <BellRing size={14} /> : <Bell size={14} />}
                <span>{notifPerm === 'granted' ? 'Çağrı Bildirimi' : 'Bildirim Aç'}</span>
              </button>

              {/* Tema Paketleri Seçici Düğmesi */}
              <button
                type="button"
                onClick={() => setShowThemePicker((v) => !v)}
                style={{
                  ...ghostBtn,
                  minHeight: 38,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '0 12px',
                  fontSize: 12.5,
                  borderColor: activeTema.border,
                  color: activeTema.gold,
                  background: showThemePicker ? 'rgba(255,227,163,0.2)' : ghostBtn.background,
                }}
              >
                <Palette size={14} />
                <span>{activeTema.emoji} Tema</span>
              </button>

              {role === 'host' && (
                <button
                  type="button"
                  onClick={invite}
                  style={{
                    ...ghostBtn,
                    minHeight: 38,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '0 12px',
                    fontSize: 12.5,
                    borderColor: activeTema.border,
                  }}
                >
                  <Link2 size={14} />
                  <span>Davet</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate('/oda')}
                style={{
                  ...ghostBtn,
                  minHeight: 38,
                  padding: '0 11px',
                  fontSize: 12.5,
                  color: activeTema.muted,
                }}
              >
                Odalar
              </button>
            </div>
          </div>

          {/* 🎨 TEMA PAKETLERİ SEÇİCİ ŞERİDİ (Arkadaş & Sinema + Özel Oda Temaları) */}
          {showThemePicker && (
            <div
              style={{
                ...themedGlass,
                padding: '12px 14px',
                borderRadius: 20,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 12.5, fontWeight: 700, color: activeTema.gold }}>
                  {arkadasModu
                    ? '🎨 Sinema & Arkadaş Tema Paketleri (Herkeste anında değişir)'
                    : '🎨 Oda Tema Paketleri (İkinizde de anında değişir)'}
                </span>
                <button
                  type="button"
                  onClick={() => setShowThemePicker(false)}
                  style={{ background: 'none', border: 'none', color: activeTema.muted, cursor: 'pointer' }}
                >
                  <X size={15} />
                </button>
              </div>
              {themeGroups.map((g) => (
                <div key={g.baslik} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <span style={{ fontSize: 11.5, fontWeight: 700, color: activeTema.muted }}>{g.baslik}</span>
                  <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
                    {g.liste.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => changeTema(t.id, true)}
                        style={{
                          flexShrink: 0,
                          padding: '8px 13px',
                          borderRadius: 16,
                          border: temaId === t.id ? `2px solid ${t.gold}` : '1px solid rgba(255,255,255,0.14)',
                          background: t.sky,
                          color: t.text,
                          fontSize: 12.5,
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                          boxShadow: temaId === t.id ? `0 0 16px ${t.accent}55` : 'none',
                        }}
                      >
                        <span>{t.emoji}</span>
                        <span>{t.ad}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* KATILIMCI & MİKROFON ŞERİDİ (Arkadaş Modu: 2, 3, 4+ Kişi Sinema Salonu Çubuğu · Özel Mod: Fenerler + 3.+ Bağlantı) */}
          {arkadasModu ? (
            <ArkadasBaslik
              benim={benimAd}
              onun={onunAd || 'Arkadaşın'}
              onunVar={bagli}
              bagli={bagli}
              durum={
                bagli
                  ? participants.length >= 3
                    ? `Sinema Salonu · ${participants.length} Kişi Canlı 🍿`
                    : 'Sinema Salonu Canlı 🍿'
                  : 'Katılımcı bekleniyor…'
              }
              myMic={mic}
              peerMic={peerMic}
              myLevel={myLevel}
              peerLevel={peerLevel}
              tema={activeTema}
              participants={participants}
              myRole={role}
            />
          ) : (
            <Lanterns
              benim={benimAd}
              onun={onunAd || 'Melike'}
              onunVar={bagli}
              bagli={bagli}
              durum={bagli ? (participants.length >= 3 ? `${participants.length} kişi bağlı 🌸` : 'aynı gecedesiniz 🌸') : 'bekleniyor…'}
              myMic={mic}
              peerMic={peerMic}
              myLevel={myLevel}
              peerLevel={peerLevel}
              participants={participants}
            />
          )}

          {room && room.cumle && (
            <p
              style={{
                textAlign: 'center',
                fontStyle: 'italic',
                color: '#E9E2FF',
                margin: 0,
                ...serif,
                fontWeight: 400,
                fontSize: compact ? 15.5 : 17.5,
              }}
            >
              “{room.cumle}”
            </p>
          )}

          {/* TELEFON & TABLET İÇİN MİKROFON / KAMERA / ŞAKAYIK KONTROL KARTI */}
          {!wide && voiceAndActionBar}

          {/* CANLI KAMERA ŞERİDİ (Kamera açıldığında hem film izlerken hem sohbette görünür + Tam ekran "Sadece Onu İzle") */}
          {cameraStrip}

          {/* KİP SEÇİCİ SEKMELER */}
          <div style={{ ...themedGlass, padding: 5, borderRadius: 26, display: 'flex', gap: 4 }}>
            {tab('yt', 'YouTube', Tv)}
            {tab('video', 'Sinema & Film', Film)}
            {tab('kamera', '4K Kamera', Video)}
            {tab('ekran', 'Ekran Paylaş', MonitorUp)}
          </div>

          {/* 🎬 SİNEMA AKICILIK VE MOLA PANELİ */}
          {cinemaControlBar}

          {/* 16:9 VİDEO / YOUTUBE / EKRAN SAHNESİ */}
          {mode !== 'kamera' ? (
            <div
              ref={stage}
              style={
                cinemaFull
                  ? {
                      position: 'fixed',
                      inset: 0,
                      zIndex: 9980,
                      width: '100vw',
                      height: '100dvh',
                      background: '#000',
                    }
                  : {
                      position: 'relative',
                      width: '100%',
                      aspectRatio: '16 / 9',
                      maxHeight: wide ? '64vh' : '50vh',
                      borderRadius: wide ? 28 : 20,
                      overflow: 'hidden',
                      background: '#04030A',
                      boxShadow: '0 30px 60px -30px rgba(0,0,0,0.95), 0 0 0 1px rgba(255,233,184,0.14)',
                    }
              }
            >
              <video
                ref={vStage}
                autoPlay
                playsInline
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  background: '#000',
                  opacity: showRemote ? 1 : 0,
                  pointerEvents: showRemote ? 'auto' : 'none',
                  transition: 'opacity .5s',
                }}
              />
              <div style={{ position: 'absolute', inset: 0, visibility: !showRemote && mode === 'yt' ? 'visible' : 'hidden' }}>
                <YTStage
                  ref={yt}
                  vid={vid}
                  onLocal={(a, time) => send({ t: 'yt', a, time })}
                  onBlocked={() => setNeedTap(true)}
                />
                {!vid && (
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                      background: activeTema.sky,
                      textAlign: 'center',
                      padding: 16,
                    }}
                  >
                    <Tv size={34} color={activeTema.gold} />
                    <p style={{ margin: 0, color: activeTema.muted, maxWidth: 380, fontSize: compact ? 13 : 14.5, lineHeight: 1.5 }}>
                      Aşağıya bir YouTube film veya müzik bağlantısı yapıştır; ikinizde aynı saniyede açılır.
                    </p>
                  </div>
                )}
              </div>

              {!showRemote && mode === 'video' && file && (
                <video
                  ref={vLocal}
                  src={file.url}
                  controls
                  playsInline
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', background: '#000' }}
                  onPlaying={onLocalPlaying}
                  onLoadedMetadata={(e) => send({ t: 'dosya', ad: file.ad, sure: e.currentTarget.duration })}
                  onPlay={(e) => {
                    if (kind === 'ayni' && !isQuiet()) send({ t: 'izle', a: 'play', time: e.currentTarget.currentTime });
                  }}
                  onPause={(e) => {
                    if (kind === 'ayni' && !isQuiet()) send({ t: 'izle', a: 'pause', time: e.currentTarget.currentTime });
                  }}
                  onSeeked={(e) => {
                    if (kind === 'ayni' && !isQuiet()) {
                      send({ t: 'izle', a: e.currentTarget.paused ? 'pause' : 'play', time: e.currentTarget.currentTime });
                    }
                  }}
                />
              )}

              {!showRemote && ((mode === 'video' && !file) || mode === 'ekran') && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 10,
                    background: activeTema.sky,
                    textAlign: 'center',
                    padding: 16,
                  }}
                >
                  {arkadasModu ? <span style={{ fontSize: 42 }}>🎬</span> : <Sakayik size={44} glow pulse />}
                  <p style={{ margin: 0, color: activeTema.muted, maxWidth: 400, fontSize: compact ? 13 : 14.5, lineHeight: 1.5 }}>
                    {mode === 'ekran'
                      ? sharing
                        ? `Ekranını ${streamQuality.toUpperCase()} 60 FPS kasmayan sinema kipinde paylaşıyorsun.`
                        : canShareScreen()
                        ? 'Film izlerken ekranını paylaştığında 60 FPS yüksek bit hızında kasmadan karşıya akar.'
                        : 'Telefon ve tablet ekran paylaşamaz; karşı taraf bilgisayardan paylaşınca burada sıfır kasma ile izlersin.'
                      : `${onunAd} ile film izlemek için bir video dosyası seç veya doğrudan film bağlantısı yapıştır.`}
                  </p>
                </div>
              )}

              {showRemote && remoteLive.kind === 'video' && (
                <div
                  style={{
                    position: 'absolute',
                    left: '50%',
                    bottom: 12,
                    transform: 'translateX(-50%)',
                    display: 'flex',
                    gap: 8,
                    padding: 6,
                    borderRadius: 999,
                    background: 'rgba(10,8,24,0.75)',
                    backdropFilter: 'blur(8px)',
                  }}
                >
                  {[
                    ['geri', RotateCcw, '10 sn geri'],
                    ['play', Play, 'Oynat'],
                    ['pause', Pause, 'Durdur'],
                    ['ileri', RotateCw, '10 sn ileri'],
                  ].map(([a, I, l]) => (
                    <button
                      key={a}
                      type="button"
                      aria-label={l}
                      onClick={() => send({ t: 'uzak', a })}
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 20,
                        border: 'none',
                        background: 'rgba(255,255,255,0.1)',
                        color: '#F6EFDD',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                      }}
                    >
                      <I size={17} />
                    </button>
                  ))}
                </div>
              )}

              {showRemote && (
                <p
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: 10,
                    margin: 0,
                    padding: '4px 10px',
                    borderRadius: 12,
                    background: 'rgba(10,8,24,0.7)',
                    fontSize: 12,
                    color: activeTema.gold,
                    maxWidth: 'calc(100% - 70px)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {remoteLive.kind === 'ekran'
                    ? `${remoteLive.by || onunAd} ekranını paylaşıyor (60 FPS Sinema)`
                    : `${remoteLive.by || onunAd} yayınlıyor${remoteLive.ad ? ` · ${remoteLive.ad}` : ''}`}
                </p>
              )}

              <button
                type="button"
                onClick={fullscreen}
                aria-label={cinemaFull ? 'Tam ekrandan çık' : 'Tam ekran'}
                style={{
                  position: 'absolute',
                  right: 10,
                  top: 10,
                  height: 38,
                  padding: '0 12px',
                  borderRadius: 19,
                  border: '1px solid rgba(255,227,163,0.3)',
                  background: 'rgba(10,8,24,0.75)',
                  color: '#FFE3A3',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {cinemaFull ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
                <span>{cinemaFull ? 'Küçült' : 'Tam Ekran'}</span>
              </button>

              {needTap && (
                <button
                  type="button"
                  onClick={tapResume}
                  style={{
                    ...goldBtn,
                    background: activeTema.btnGrad,
                    color: activeTema.btnText,
                    position: 'absolute',
                    left: '50%',
                    top: '50%',
                    transform: 'translate(-50%,-50%)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <Volume2 size={18} /> Sesi ve Görüntüyü Başlat
                </button>
              )}
            </div>
          ) : (
            !anyCamOpen && (
              <div
                style={{
                  ...themedGlass,
                  padding: '28px 20px',
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                {arkadasModu ? <span style={{ fontSize: 44 }}>🎬</span> : <Sakayik size={48} glow pulse />}
                <p style={{ margin: 0, color: activeTema.muted, maxWidth: 420, fontSize: 14, lineHeight: 1.55 }}>
                  4K Ultra HD / Full HD kamera ve doğal yüz güzelleştirme modeliyle görüntülü konuşmak için dokun. Kamera açıldığında tek tuşla sadece {onunAd}&apos;i tam ekran izleyebilirsin.
                </p>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!mic) await toggleMic();
                      if (!cam) await toggleCam({ forceOn: true });
                    }}
                    style={{
                      ...goldBtn,
                      background: activeTema.btnGrad,
                      color: activeTema.btnText,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <Video size={18} /> 4K Kamera ve Mikrofonu Aç
                  </button>
                </div>
              </div>
            )
          )}

          {/* KİP GİRİŞ PANELİ */}
          {mode === 'yt' && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <input
                value={link}
                onChange={(e) => setLink(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && openYT()}
                placeholder="YouTube bağlantısı yapıştır…"
                style={{ ...field, flex: '1 1 210px', minHeight: 46 }}
                inputMode="url"
              />
              <button
                type="button"
                onClick={openYT}
                disabled={!link.trim()}
                style={{
                  ...goldBtn,
                  background: activeTema.btnGrad,
                  color: activeTema.btnText,
                  opacity: link.trim() ? 1 : 0.5,
                  padding: '0 20px',
                  minHeight: 46,
                  flex: compact ? '1 1 100%' : '0 0 auto',
                }}
              >
                Birlikte Aç
              </button>
            </div>
          )}

          {mode === 'video' && !showRemote && (
            <div style={{ ...themedGlass, display: 'flex', flexDirection: 'column', gap: 10, padding: 14 }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {canStreamFile() && (
                  <button
                    type="button"
                    onClick={() => setKind('yayin')}
                    aria-pressed={kind === 'yayin'}
                    style={{
                      ...ghostBtn,
                      flex: '1 1 130px',
                      background: kind === 'yayin' ? 'rgba(255,227,163,0.2)' : ghostBtn.background,
                      color: kind === 'yayin' ? activeTema.gold : activeTema.text,
                    }}
                  >
                    60 FPS Ona Yayınla
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setKind('ayni')}
                  aria-pressed={kind === 'ayni'}
                  style={{
                    ...ghostBtn,
                    flex: '1 1 130px',
                    background: kind === 'ayni' ? 'rgba(255,227,163,0.2)' : ghostBtn.background,
                    color: kind === 'ayni' ? activeTema.gold : activeTema.text,
                  }}
                >
                  İkimizde de Var (Sıfır Kasma)
                </button>
              </div>
              <p style={{ margin: 0, fontSize: 12.5, color: activeTema.muted, lineHeight: 1.5 }}>
                {kind === 'yayin'
                  ? 'Dosya sende; 60 FPS Ultra sinema akışıyla görüntü ve stereo ses ona akar.'
                  : 'Aynı dosyayı ikiniz de seçin veya doğrudan film URL yapıştırın; sıfır gecikmeyle senkron oynar.'}
              </p>

              {/* Doğrudan Film / MP4 Bağlantısı ile Birlikte İzle */}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <input
                  value={filmUrl}
                  onChange={(e) => setFilmUrl(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && openDirectFilmUrl()}
                  placeholder="Doğrudan film / video linki (MP4, WebM veya YouTube) yapıştır…"
                  style={{ ...field, flex: '1 1 220px', minHeight: 42, fontSize: 13 }}
                  inputMode="url"
                />
                <button
                  type="button"
                  onClick={openDirectFilmUrl}
                  disabled={!filmUrl.trim()}
                  style={{
                    ...ghostBtn,
                    minHeight: 42,
                    padding: '0 14px',
                    opacity: filmUrl.trim() ? 1 : 0.5,
                    color: activeTema.gold,
                    borderColor: activeTema.border,
                  }}
                >
                  Linki Birlikte Aç
                </button>
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <label
                  style={{
                    ...goldBtn,
                    background: activeTema.btnGrad,
                    color: activeTema.btnText,
                    flex: 1,
                    minHeight: 46,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                  }}
                >
                  <Film size={17} /> {file ? 'Başka Film / Video Seç' : 'Cihazdan Film / Video Seç'}
                  <input
                    type="file"
                    accept="video/*"
                    onChange={(e) => {
                      pickFile(e.target.files && e.target.files[0]);
                      e.target.value = '';
                    }}
                    style={{ display: 'none' }}
                  />
                </label>
                {file && (
                  <button
                    type="button"
                    onClick={stopFile}
                    aria-label="Videoyu kapat"
                    style={{
                      ...ghostBtn,
                      width: 46,
                      padding: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <X size={17} />
                  </button>
                )}
              </div>
              {kind === 'ayni' && file && peerFile && (
                <p style={{ margin: 0, fontSize: 12.5, color: ayni ? '#9FE3C8' : activeTema.accent }}>
                  {ayni ? '✓ İkiniz de aynı filmi açtınız, senkron hazır.' : `Onda başka bir dosya açık: ${peerFile.ad}`}
                </p>
              )}
            </div>
          )}

          {mode === 'ekran' && canShareScreen() && (
            <button
              type="button"
              onClick={toggleScreen}
              disabled={!bagli && !sharing}
              style={{
                ...goldBtn,
                background: activeTema.btnGrad,
                color: activeTema.btnText,
                opacity: bagli || sharing ? 1 : 0.5,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              <MonitorUp size={18} />{' '}
              {sharing ? 'Ekran Paylaşımını Durdur' : `Ekranını Paylaş (${streamQuality.toUpperCase()} 60 FPS)`}
            </button>
          )}
          {mode === 'ekran' && (
            <p style={{ margin: 0, fontSize: 12.5, color: '#8F8AAE', lineHeight: 1.5 }}>
              Film sesinin de net gitmesi için paylaşırken “Sekme sesini paylaş” kutusunu işaretle. Arka plan animasyonları paylaşım sırasında otomatik durur, kasma yapmaz.
            </p>
          )}

          {/* TELEFON & TABLET: SOHBET VE ŞİİR & FİLM LİSTESİ KÖŞESİ */}
          {!wide && (
            <div ref={panelRef} style={{ ...themedGlass, display: 'flex', flexDirection: 'column', gap: 12, padding: 14 }}>
              <div style={{ display: 'flex', gap: 6, padding: 4, borderRadius: 20, background: 'rgba(255,255,255,0.05)' }}>
                {[
                  ['sohbet', `Sohbet ${chat.length ? `(${chat.length})` : ''}`],
                  ['siir', arkadasModu ? '🎬 Film Listesi' : 'Film Listemiz & Şiir'],
                ].map(([k, l]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setPanel(k)}
                    style={{
                      flex: 1,
                      minHeight: 38,
                      borderRadius: 16,
                      border: 'none',
                      fontWeight: 700,
                      fontSize: 13.5,
                      background: (panel || 'sohbet') === k ? 'rgba(255,227,163,0.2)' : 'transparent',
                      color: (panel || 'sohbet') === k ? activeTema.gold : activeTema.muted,
                      cursor: 'pointer',
                    }}
                  >
                    {l}
                  </button>
                ))}
              </div>
              <div style={{ minHeight: 190 }}>{(panel || 'sohbet') === 'sohbet' ? chatBox : poemBox}</div>
            </div>
          )}
        </div>

        {/* PC (≥1024px): SAĞ PANEL */}
        {wide && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
              height: 'calc(100dvh - 48px)',
              position: 'sticky',
              top: 18,
            }}
          >
            {voiceAndActionBar}
            <div style={{ ...themedGlass, flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', gap: 4, padding: 4, borderRadius: 20, background: 'rgba(255,255,255,0.05)' }}>
                {[
                  ['sohbet', 'Sohbet'],
                  ['siir', arkadasModu ? '🎬 Film Listesi' : 'Film Listemiz & Şiir'],
                ].map(([k, l]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setPanel(k)}
                    style={{
                      flex: 1,
                      minHeight: 38,
                      borderRadius: 16,
                      border: 'none',
                      fontWeight: 700,
                      fontSize: 13.5,
                      background: (panel || 'sohbet') === k ? 'rgba(255,227,163,0.2)' : 'transparent',
                      color: (panel || 'sohbet') === k ? activeTema.gold : activeTema.muted,
                      cursor: 'pointer',
                    }}
                  >
                    {l}
                  </button>
                ))}
              </div>
              <div style={{ flex: 1, minHeight: 0 }}>{(panel || 'sohbet') === 'sohbet' ? chatBox : poemBox}</div>
            </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {toast && (
          <motion.p
            role="status"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            style={{
              ...themedGlass,
              position: 'fixed',
              bottom: 18,
              insetInline: 0,
              width: 'fit-content',
              maxWidth: '92vw',
              zIndex: 10060,
              padding: '10px 18px',
              margin: '0 auto',
              fontSize: 13.5,
              borderRadius: 20,
              color: activeTema.gold,
              boxShadow: '0 14px 34px rgba(0,0,0,0.6)',
            }}
          >
            {toast}
          </motion.p>
        )}
      </AnimatePresence>
      {!arkadasModu && <GizliKapi />}
    </div>
  );
}
