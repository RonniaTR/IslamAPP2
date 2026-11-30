import React, { useEffect, useRef, useState } from 'react';
import { Play, Square } from 'lucide-react';
import { useTurkceSesler, seciliSesURI, sesSec, anlatimHizi, anlatimHiziYaz, konus, webSesiVar, enIyiTurkceSes } from '../../services/anlatim';

// 🎙️ Ayarlar → Sesli anlatım: Kitap, Kıssa ve Siyer'in "cihaz sesi" (ses kaydı olmayan bölümler) için ses ve hız.
const DENEME = 'Bismillahirrahmanirrahim. Kıssalar, Siyer sahneleri ve kitabın bâbları bu sesle okunur.';

export default function AnlatimAyari({ theme, tt }) {
  const sesler = useTurkceSesler();
  const [secili, setSecili] = useState(() => seciliSesURI());
  const [hiz, setHiz] = useState(() => anlatimHizi());
  const [caliyor, setCaliyor] = useState(false);
  const durdur = useRef(null);
  useEffect(() => () => { if (durdur.current) durdur.current(); }, []);

  if (!webSesiVar()) {
    return <p style={{ margin: 0, fontSize: 12.5, color: theme.textMuted }}>{tt('Bu cihaz sesli okumayı desteklemiyor')}</p>;
  }
  const otomatik = enIyiTurkceSes();
  const dene = () => {
    if (caliyor) { if (durdur.current) durdur.current(); setCaliyor(false); return; }
    setCaliyor(true);
    durdur.current = konus(DENEME, { onBitti: () => setCaliyor(false) });
  };
  const alan = { width: '100%', minHeight: 44, borderRadius: 12, border: `1px solid ${theme.cardBorder}`, background: theme.inputBg || 'transparent', color: theme.textPrimary, padding: '0 10px', fontSize: 14 };
  return (
    <div data-testid="anlatim-ayari" style={{ display: 'grid', gap: 12 }}>
      <label style={{ display: 'grid', gap: 6, fontSize: 12.5, color: theme.textSecondary, fontWeight: 700 }}>
        {tt('Ses')}
        <select value={secili} onChange={(e) => { setSecili(e.target.value); sesSec(e.target.value); }} style={alan} data-testid="anlatim-ses">
          <option value="">{tt('Otomatik (en doğal Türkçe ses)')}{otomatik && !secili ? ` · ${otomatik.name}` : ''}</option>
          {sesler.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{v.name}</option>)}
        </select>
        {!sesler.length && <span style={{ fontWeight: 400, color: theme.textMuted }}>{tt('Cihazda Türkçe ses bulunamadı; telefonun metin okuma ayarlarından Türkçe ses paketini indirebilirsin.')}</span>}
      </label>
      <label style={{ display: 'grid', gap: 6, fontSize: 12.5, color: theme.textSecondary, fontWeight: 700 }}>
        {tt('Okuma hızı')}: {hiz.toFixed(2)}x
        <input type="range" min="0.75" max="1.3" step="0.05" value={hiz} data-testid="anlatim-hiz"
          onChange={(e) => { const h = Number(e.target.value); setHiz(h); anlatimHiziYaz(h); }} style={{ accentColor: theme.gold }} />
      </label>
      <button type="button" onClick={dene} data-testid="anlatim-dene"
        style={{ height: 42, borderRadius: 12, border: 'none', background: theme.gold, color: '#1A1406', fontWeight: 800, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 7, cursor: 'pointer' }}>
        {caliyor ? <Square size={15} /> : <Play size={15} />} {caliyor ? tt('Durdur') : tt('Sesi dene')}
      </button>
      <p style={{ margin: 0, fontSize: 11.5, lineHeight: 1.5, color: theme.textMuted }}>
        {tt('Ses kaydı olan bölümlerde kayıt çalar; kaydı henüz olmayan bölümler bu sesle okunur.')}
      </p>
    </div>
  );
}
