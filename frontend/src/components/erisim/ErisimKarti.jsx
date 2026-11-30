import React from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, Lock, ChevronRight, BookOpen } from 'lucide-react';
import { useErisim, sonrakiKilit } from '../../services/erisim';
import { useTx } from '../../i18n';
import kitap from '../../data/muslumanOlmak/kitap';
import mecmua from '../../data/muslumanOlmak/mecmua';
import mecmua2 from '../../data/muslumanOlmak/mecmua2';

// 🔑 ERİŞİM KARTI — "Erişim puanı = Sevap Points + Ödül Puanı" ve sıradaki kilide kalan yol.
// Ödül Köşesi, Sevap Points sayfası ve Müslüman Olmak kütüphanesinde aynı kart kullanılır.
const YAYINLAR = [kitap, mecmua, mecmua2];
const YAYIN_ADI = { 'musluman-olmak': 'Müslüman Olmak', 'hikmet-mecmuasi-1': 'Hikmet Mecmuası · Sayı 1', 'hikmet-mecmuasi-2': 'Hikmet Mecmuası · Sayı 2' };

export default function ErisimKarti({ zemin = '#0F3B2F', zemin2 = '#071E18', altin = '#E2C27A', yazi = '#F4EBD6', soluk = 'rgba(244,235,214,0.68)', odulDugmesi = true, kompakt = false }) {
  const navigate = useNavigate();
  const tt = useTx();
  const p = useErisim();
  const sonraki = sonrakiKilit(YAYINLAR, p.toplam);
  const oran = sonraki ? Math.min(1, p.toplam / sonraki.esik) : 1;
  return (
    <section data-testid="erisim-karti" style={{ position: 'relative', overflow: 'hidden', borderRadius: 22, padding: kompakt ? 14 : 18, background: `linear-gradient(150deg, ${zemin}, ${zemin2})`, color: yazi, border: `1px solid ${altin}55` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ width: 40, height: 40, borderRadius: 13, display: 'grid', placeItems: 'center', background: `${altin}22`, color: altin, flexShrink: 0 }}><KeyRound size={20} /></span>
        <div style={{ minWidth: 0, flex: 1 }}>
          <span style={{ display: 'block', fontSize: 10.5, fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: altin }}>{tt('Erişim puanın')}</span>
          <span data-testid="erisim-puani" style={{ display: 'block', fontFamily: "'Playfair Display', serif", fontSize: 26, fontWeight: 800, lineHeight: 1.1 }}>{p.toplam}</span>
        </div>
        <span style={{ textAlign: 'right', fontSize: 11.5, lineHeight: 1.5, color: soluk }}>
          {p.sevap} {tt('Sevap Points')}<br />+ {p.odul} {tt('Ödül Puanı')}
        </span>
      </div>

      {sonraki ? (
        <div style={{ marginTop: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8, fontSize: 12.5 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
              <Lock size={13} color={altin} style={{ flexShrink: 0 }} />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                <strong>{sonraki.bolum.baslik}</strong> <span style={{ color: soluk }}>· {tt(YAYIN_ADI[sonraki.yayin.id] || sonraki.yayin.baslik)}</span>
              </span>
            </span>
            <span style={{ flexShrink: 0, fontWeight: 800, color: altin }}>{sonraki.kalan} {tt('puan kaldı')}</span>
          </div>
          <div style={{ height: 7, borderRadius: 7, marginTop: 8, background: 'rgba(255,255,255,0.1)', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${oran * 100}%`, borderRadius: 7, background: `linear-gradient(90deg, ${altin}AA, ${altin})`, transition: 'width .6s ease' }} />
          </div>
        </div>
      ) : (
        <p style={{ margin: '12px 0 0', display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, color: altin, fontWeight: 700 }}><BookOpen size={14} /> {tt('Bütün bâblar ve yazılar açık.')}</p>
      )}

      {!kompakt && (
        <p style={{ margin: '12px 0 0', fontSize: 11.5, lineHeight: 1.55, color: soluk }}>
          {tt('Uygulamayı kullandıkça ya da Ödül Köşesi’nde reklam izleyerek biriktirirsin. Puanın hiç azalmaz; kilit açmak puan harcatmaz.')}
        </p>
      )}
      {odulDugmesi && sonraki && (
        <button type="button" onClick={() => navigate('/odul?bicim=hazine&odul=anahtar')} data-testid="erisim-odul-git"
          style={{ marginTop: 12, width: '100%', height: 40, borderRadius: 13, border: `1px solid ${altin}66`, background: `${altin}1A`, color: altin, fontWeight: 800, fontSize: 13, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6, cursor: 'pointer' }}>
          {tt('Ödül Köşesi’nde puan kazan')} <ChevronRight size={15} />
        </button>
      )}
    </section>
  );
}
