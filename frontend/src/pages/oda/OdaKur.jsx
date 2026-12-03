import { useTx } from '../../i18n';
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Trash2, ArrowRight, Sparkles, Film, Users } from 'lucide-react';
import { newCode, saveRoom, loadRooms, setMyName, myName } from '../../services/oda/peer';
import { Sakayik, ARKADAS_TEMALARI } from './DusBahcesi';

// ODA KUR — hesap, Firebase ayarı ya da giriş gerekmez. Oda bilgileri yalnız bu cihazda tutulur;
// misafir bağlanınca ona gönderilir.
export const field = {
  width: '100%',
  minHeight: 46,
  borderRadius: 16,
  border: '1px solid rgba(255,233,184,0.22)',
  background: 'rgba(255,255,255,0.07)',
  color: '#F6EFDD',
  padding: '10px 14px',
  fontSize: 15,
  fontFamily: 'inherit',
  boxSizing: 'border-box',
  outline: 'none',
};
export const goldBtn = {
  minHeight: 48,
  padding: '0 22px',
  borderRadius: 24,
  background: 'linear-gradient(135deg, #FFE3A3, #F2B860)',
  color: '#2A1E05',
  fontWeight: 800,
  fontSize: 15,
  border: 'none',
  cursor: 'pointer',
  boxShadow: '0 10px 28px -10px rgba(242,184,96,0.8)',
};
export const ghostBtn = {
  minHeight: 42,
  padding: '0 16px',
  borderRadius: 21,
  background: 'rgba(255,255,255,0.08)',
  color: '#F6EFDD',
  fontWeight: 700,
  fontSize: 14,
  border: '1px solid rgba(255,233,184,0.16)',
  cursor: 'pointer',
};
export const glass = {
  background: 'rgba(20,16,48,0.68)',
  border: '1px solid rgba(255,233,184,0.16)',
  borderRadius: 24,
  padding: 18,
  backdropFilter: 'blur(16px) saturate(1.3)',
  WebkitBackdropFilter: 'blur(16px) saturate(1.3)',
};
export const serif = {
  fontFamily: "'Fraunces', 'Playfair Display', Georgia, serif",
  fontWeight: 600,
  letterSpacing: -0.5,
};
const lbl = {
  fontSize: 13,
  color: '#D5CFE8',
  display: 'flex',
  flexDirection: 'column',
  gap: 5,
  flex: 1,
  minWidth: 0,
};

export default function OdaKur({ onOpen, onModePreview }) {
  const tt = useTx();
  const [tur, setTur] = useState('ozel'); // 'ozel' | 'arkadas'
  const [arkadasTemaId, setArkadasTemaId] = useState('imax');
  const [benim, setBenim] = useState(myName());
  const [onun, setOnun] = useState(() => {
    try {
      return localStorage.getItem('dusbahcesi_onun') || 'Melike';
    } catch {
      return 'Melike';
    }
  });
  const [odaAdi, setOdaAdi] = useState('');
  const [cumle, setCumle] = useState('');
  const [siirler, setSiirler] = useState([]);
  const [yeni, setYeni] = useState({ baslik: '', metin: '' });
  const [err, setErr] = useState('');
  const [rooms, setRooms] = useState(loadRooms);

  const isArkadas = tur === 'arkadas';
  const seciliTema = ARKADAS_TEMALARI.find((t) => t.id === arkadasTemaId) || ARKADAS_TEMALARI[0];

  const switchTur = (nextTur) => {
    setTur(nextTur);
    if (onModePreview) {
      onModePreview(nextTur === 'arkadas', nextTur === 'arkadas' ? arkadasTemaId : null);
    }
  };

  const selectArkadasTema = (id) => {
    setArkadasTemaId(id);
    if (onModePreview) onModePreview(true, id);
  };

  const addSiir = () => {
    if (!yeni.metin.trim()) return;
    setSiirler([...siirler, { baslik: yeni.baslik.trim(), metin: yeni.metin.trim() }]);
    setYeni({ baslik: '', metin: '' });
  };

  const kur = () => {
    const b = benim.trim();
    const o = onun.trim();
    if (!b) {
      setErr('Lütfen kendi adını yaz.');
      return;
    }
    const code = newCode();
    if (isArkadas) {
      saveRoom(code, {
        benim: b,
        onun: '',
        ad: odaAdi.trim() || `${b} · Film Gecesi`,
        cumle: cumle.trim(),
        siirler: [],
        filmler: [],
        tur: 'arkadas',
        temaId: arkadasTemaId,
        kuruldu: Date.now(),
      });
    } else {
      try {
        if (o) localStorage.setItem('dusbahcesi_onun', o);
      } catch {
        /* kota */
      }
      saveRoom(code, {
        benim: b,
        onun: o,
        ad: o ? `${b} & ${o}` : `${b}’in bahçesi`,
        cumle: cumle.trim(),
        siirler,
        tur: 'ozel',
        kuruldu: Date.now(),
      });
    }
    setMyName(b);
    onOpen(code);
  };

  const sil = (code) => {
    const all = loadRooms();
    delete all[code];
    try {
      localStorage.setItem('dusbahcesi_odalar', JSON.stringify(all));
    } catch {
      /* kota */
    }
    setRooms(all);
  };

  const list = Object.entries(rooms).sort((a, b) => (b[1].kuruldu || 0) - (a[1].kuruldu || 0));

  const cardStyle = isArkadas
    ? { ...glass, background: seciliTema.glassBg, border: `1px solid ${seciliTema.border}` }
    : glass;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 120, damping: 18 }}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        maxWidth: 540,
        width: '100%',
        margin: '0 auto',
      }}
    >
      <div style={{ textAlign: 'center', padding: '8px 4px 2px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        {isArkadas ? (
          <>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <span style={{ fontSize: 28 }}>🎬</span>
              <span style={{ fontSize: 11, letterSpacing: 3.2, color: seciliTema.accent, fontWeight: 800 }}>
                SİNEMA &amp; ARKADAŞ ODASI
              </span>
            </div>
            <h1
              style={{
                ...serif,
                fontSize: 'clamp(26px, 5.5vw, 40px)',
                margin: '2px 0 6px',
                color: seciliTema.gold,
                lineHeight: 1.12,
              }}
            >
              Birlikte Film &amp; Sohbet Gecesi
            </h1>
            <p style={{ margin: 0, color: seciliTema.muted, fontSize: 14, lineHeight: 1.5, maxWidth: 460 }}>
              Arkadaşlarınla 60 FPS kasmayan film, YouTube ve ekran paylaşımı. Şakayık, şiir ve özel öğeler olmadan sade sinema salonu.
            </p>
          </>
        ) : (
          <>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <Sakayik size={38} glow pulse />
              <span style={{ fontSize: 11, letterSpacing: 3.5, color: '#F7A8B8', fontWeight: 700 }}>{tt("DÜŞ BAHÇESİ · ŞAKAYIK")}</span>
            </div>
            <h1
              style={{
                ...serif,
                fontSize: 'clamp(26px, 5.5vw, 40px)',
                margin: '2px 0 6px',
                color: '#FFE9B8',
                lineHeight: 1.12,
              }}
            >
              {tt("Uzakta ama aynı gecede")}
            </h1>
            <p style={{ margin: 0, color: '#BDB6D8', fontSize: 14, lineHeight: 1.5, maxWidth: 460 }}>
              {tt("Mikrofonla sesli sohbet, birlikte YouTube, kendi videolarınız ya da ekran paylaşımı. Görüntü ve ses doğrudan ikinizin arasında akar.")}
            </p>
          </>
        )}
      </div>

      {/* MOD SEÇİCİ: ÖZEL ODA vs ARKADAŞ & SİNEMA MODU */}
      <div
        style={{
          ...cardStyle,
          padding: 6,
          borderRadius: 22,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 6,
        }}
      >
        <button
          type="button"
          onClick={() => switchTur('ozel')}
          style={{
            minHeight: 44,
            borderRadius: 17,
            border: !isArkadas ? '1.5px solid rgba(247,168,184,0.65)' : '1px solid transparent',
            background: !isArkadas
              ? 'linear-gradient(135deg, rgba(247,168,184,0.28), rgba(255,227,163,0.18))'
              : 'transparent',
            color: !isArkadas ? '#FFE9B8' : '#A9A2C8',
            fontWeight: 700,
            fontSize: 13.5,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
          }}
        >
          <span>🌸</span>
          <span>Özel Oda (İkimiz)</span>
        </button>
        <button
          type="button"
          onClick={() => switchTur('arkadas')}
          style={{
            minHeight: 44,
            borderRadius: 17,
            border: isArkadas ? `1.5px solid ${seciliTema.accent}` : '1px solid transparent',
            background: isArkadas ? `${seciliTema.accent}28` : 'transparent',
            color: isArkadas ? seciliTema.gold : '#A9A2C8',
            fontWeight: 700,
            fontSize: 13.5,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
          }}
        >
          <Users size={15} />
          <span>🎬 Arkadaş Modu</span>
        </button>
      </div>

      <div style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <p
            style={{
              margin: 0,
              fontWeight: 700,
              color: isArkadas ? seciliTema.gold : '#FFE9B8',
              fontSize: 16,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            {isArkadas ? <Film size={16} color={seciliTema.accent} /> : <Sparkles size={16} color="#F7A8B8" />}
            {isArkadas ? 'Yeni Film & Arkadaş Odası' : tt('Yeni Oda Kur')}
          </p>
          <span style={{ fontSize: 12, color: isArkadas ? seciliTema.accent : '#F7A8B8', fontWeight: 600 }}>
            {isArkadas ? `${seciliTema.emoji} ${seciliTema.ad}` : tt('Şakayık Bahçesi 🌸')}
          </span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: 10,
          }}
        >
          <label style={lbl}>
            {tt("Senin adın")}
            <input
              value={benim}
              onChange={(e) => {
                setBenim(e.target.value.slice(0, 24));
                if (err) setErr('');
              }}
              placeholder={tt("Adın")}
              autoComplete="given-name"
              style={field}
            />
          </label>
          {isArkadas ? (
            <label style={lbl}>
              Oda adı (film gecesi)
              <input
                value={odaAdi}
                onChange={(e) => setOdaAdi(e.target.value.slice(0, 36))}
                placeholder="örn. Cuma Film Gecesi 🍿"
                style={field}
              />
            </label>
          ) : (
            <label style={lbl}>
              {tt("Onun adı")}
              <input
                value={onun}
                onChange={(e) => setOnun(e.target.value.slice(0, 24))}
                placeholder={tt("Onun adı")}
                style={field}
              />
            </label>
          )}
        </div>

        {/* ARKADAŞ MODU SİNEMA TEMA SEÇİCİ */}
        {isArkadas && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontSize: 13, color: seciliTema.muted, fontWeight: 600 }}>
              🎨 Sinema &amp; Arkadaş Teması Seç
            </span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
              {ARKADAS_TEMALARI.map((t) => {
                const active = t.id === arkadasTemaId;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => selectArkadasTema(t.id)}
                    style={{
                      padding: '9px 12px',
                      borderRadius: 14,
                      border: active ? `2px solid ${t.accent}` : '1px solid rgba(255,255,255,0.12)',
                      background: t.sky,
                      color: t.text,
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 7,
                      boxShadow: active ? `0 0 16px ${t.accent}44` : 'none',
                    }}
                  >
                    <span>{t.emoji}</span>
                    <span>{t.ad}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <label style={lbl}>
          {isArkadas ? 'Gecenin notu (isteğe bağlı)' : tt('Bizim cümlemiz (isteğe bağlı)')}
          <input
            value={cumle}
            onChange={(e) => setCumle(e.target.value.slice(0, 120))}
            placeholder={
              isArkadas
                ? 'Mısırları hazırlayın, film birazdan başlıyor…'
                : tt('Şakayıklar açarken aynı gökyüzünün altındayız…')
            }
            style={field}
          />
        </label>

        {!isArkadas && (
          <details style={{ color: '#BDB6D8', borderRadius: 14, background: 'rgba(255,255,255,0.03)', padding: '6px 12px' }}>
            <summary style={{ cursor: 'pointer', fontSize: 13.5, padding: '4px 0', color: '#E9E2FF', fontWeight: 600 }}>
              {tt("Şiir köşesi")} {siirler.length ? `(${siirler.length})` : '(isteğe bağlı)'}
            </summary>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8, paddingBottom: 4 }}>
              {siirler.map((s, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '8px 12px',
                    borderRadius: 14,
                    background: 'rgba(255,255,255,0.05)',
                  }}
                >
                  <span style={{ flex: 1, fontSize: 13.5, color: '#F6EFDD' }}>
                    {s.baslik || s.metin.split('\n')[0].slice(0, 36)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSiirler(siirler.filter((_, k) => k !== i))}
                    aria-label={tt("Şiiri çıkar")}
                    style={{ color: '#F7A8B8', background: 'none', border: 'none', fontSize: 18, cursor: 'pointer' }}
                  >
                    ×
                  </button>
                </div>
              ))}
              <input
                value={yeni.baslik}
                onChange={(e) => setYeni({ ...yeni, baslik: e.target.value.slice(0, 60) })}
                placeholder={tt("Şiir başlığı")}
                style={field}
              />
              <textarea
                value={yeni.metin}
                onChange={(e) => setYeni({ ...yeni, metin: e.target.value.slice(0, 3000) })}
                rows={3}
                placeholder={tt("Şiirin…")}
                style={{ ...field, resize: 'vertical', lineHeight: 1.5 }}
              />
              <button type="button" onClick={addSiir} style={ghostBtn}>
                {tt("+ Şiiri ekle")}
              </button>
            </div>
          </details>
        )}

        {err && (
          <p role="alert" style={{ margin: 0, color: '#F7A8B8', fontSize: 14, fontWeight: 600 }}>
            {err}
          </p>
        )}

        <button
          type="button"
          onClick={kur}
          style={{
            ...goldBtn,
            background: isArkadas ? seciliTema.btnGrad : goldBtn.background,
            color: isArkadas ? seciliTema.btnText : goldBtn.color,
            boxShadow: isArkadas ? `0 10px 28px -10px ${seciliTema.accent}` : goldBtn.boxShadow,
            width: '100%',
            minHeight: 52,
            fontSize: 16,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          {isArkadas ? (
            <>
              <Film size={20} /> Sinema Odasını Kur ve Başla
            </>
          ) : (
            <>
              <Sakayik size={24} glow={false} /> {tt('Odayı Kur ve Bahçeye Geç')}
            </>
          )}
        </button>
      </div>

      {list.length > 0 && (
        <div style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: 8, padding: 16 }}>
          <p style={{ margin: 0, fontWeight: 700, color: isArkadas ? seciliTema.gold : '#FFE9B8', fontSize: 14 }}>
            {tt('Önceki Odaların')}
          </p>
          {list.map(([code, r]) => {
            const roomIsArkadas = r.tur === 'arkadas';
            return (
              <div key={code} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  type="button"
                  onClick={() => onOpen(code)}
                  style={{
                    ...ghostBtn,
                    flex: 1,
                    minWidth: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    textAlign: 'start',
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
                    <span
                      style={{
                        fontSize: 11,
                        padding: '2px 7px',
                        borderRadius: 99,
                        background: roomIsArkadas ? 'rgba(56,189,248,0.18)' : 'rgba(247,168,184,0.16)',
                        color: roomIsArkadas ? '#7DD3FC' : '#F7A8B8',
                        flexShrink: 0,
                      }}
                    >
                      {roomIsArkadas ? '🎬 Arkadaş' : '🌸 Özel'}
                    </span>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.ad}</span>
                  </span>
                  <ArrowRight size={17} style={{ flexShrink: 0 }} />
                </button>
                <button
                  type="button"
                  onClick={() => sil(code)}
                  aria-label={tt('Odayı sil')}
                  style={{
                    ...ghostBtn,
                    width: 42,
                    padding: 0,
                    flexShrink: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
