import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Headphones, Play, CheckCircle2 } from 'lucide-react';
import { SESLI_PERDELER, tahminiSn } from '../../data/siyer/bolumler';
import { ANLATICI } from '../../data/siyer/perdeler';
import { alfa } from '../../styles/renk';

// 🎙️ SESLİ SİYER VİTRİNİ — Siyer ana sayfasında yeni anlatımın girişi (perde başına bölüm kartları).

const dk = (sn) => `${Math.max(1, Math.round(sn / 60))} dk`;
const tamamlar = () => { try { return JSON.parse(localStorage.getItem('sesli_siyer_tamam')) || {}; } catch { return {}; } };

export default function SesliVitrin({ r, tt, dar }) {
  const navigate = useNavigate();
  const tamam = tamamlar();
  return (
    <section data-testid="sesli-vitrin" className="gir-yukari" style={{ '--s': 1, borderRadius: 24, overflow: 'hidden', border: `1px solid ${alfa(r.altin, 0.4)}`, background: `linear-gradient(160deg, ${r.derinAcik}, ${r.derin} 55%, ${r.derinKoyu})`, color: r.derinYazi, boxShadow: r.hale }}>
      <div style={{ padding: dar ? '18px 16px 6px' : '22px 22px 8px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 10.5, fontWeight: 800, letterSpacing: '0.16em', textTransform: 'uppercase', color: r.altinParlak }}>
            <Headphones size={14} /> {tt('Yeni · Sesli Siyer')}
          </div>
          <h2 style={{ margin: '6px 0 0', fontFamily: "'Playfair Display', serif", fontSize: dar ? 24 : 28, lineHeight: 1.15, color: '#FFF8E6' }}>{tt('Dinle, gözünü kapat, o çağa yürü.')}</h2>
          <p style={{ margin: '6px 0 0', fontSize: 12.5, color: r.derinSoluk }}>{tt('Anlatım')}: {ANLATICI} · {tt('her bölüm yaklaşık 5 dakika')}</p>
        </div>
      </div>
      {SESLI_PERDELER.map((p) => (
        <div key={p.id} style={{ padding: dar ? '8px 16px 16px' : '8px 22px 20px' }}>
          <div style={{ fontSize: 11.5, fontWeight: 800, color: alfa(r.altinParlak, 0.9), margin: '6px 0 10px' }}>{p.no} · {p.baslik} <span style={{ fontWeight: 600, color: r.derinSoluk }}>— {p.alt}</span></div>
          <div className="syr-yatay" style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 4 }}>
            {p.bolumler.map((b) => (
              <button key={b.id} type="button" onClick={() => navigate(`/siyer/sesli/${b.id}`)} data-testid={`sesli-${b.id}`}
                style={{ flex: '0 0 auto', width: dar ? 220 : 250, textAlign: 'start', padding: 14, borderRadius: 18, cursor: 'pointer', background: alfa('#FFFFFF', 0.06), border: `1px solid ${alfa('#FFFFFF', 0.12)}`, color: r.derinYazi }}>
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: 11, fontWeight: 800, color: r.altinParlak }}>{tt('Bölüm')} {b.no}</span>
                  {tamam[b.id] ? <CheckCircle2 size={16} color={r.altinParlak} /> : <span style={{ fontSize: 11, color: r.derinSoluk }}>{dk(tahminiSn(b))}</span>}
                </span>
                <span dir="auto" style={{ display: 'block', marginTop: 8, fontFamily: "'Playfair Display', serif", fontSize: 16, lineHeight: 1.3, fontWeight: 700, color: '#FFF8E6', minHeight: 42 }}>{b.baslik}</span>
                <span style={{ marginTop: 10, display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11.5, fontWeight: 800, color: b.ses ? r.altinParlak : r.derinSoluk }}>
                  {b.ses ? <><Play size={13} fill="currentColor" /> {tt('Dinle')}</> : tt('Oku · ses yakında')}
                </span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
