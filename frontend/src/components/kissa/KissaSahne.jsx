import React, { useEffect, useMemo, useRef } from 'react';
import { KISSA_GORSEL, kapakUrl, katmanUrl } from '../../data/kissaGorsel';
import { useEgim } from './kissaTema';
import './kissa.css';

// 🎨 Kıssa sahnesi — koddan çizilmiş resim, iki katman (arka + saydam ön) ile derinlik.
//  mod="kart"   → tek kapak resmi (liste), istenirse yavaş Ken Burns (canli)
//  mod="hero"   → iki katman, nefes alan kamera + sayfa kaydırınca paralaks (kaydir)
//  mod="sinema" → iki katman; kamera, zamanRef.current (0–1) ile ses boyunca odaktan geriye çekilir
//  mod="derin"  → iki katman, kart içinde (sesli şerit) — eğince ön katman öne çıkar
//  tema        → renk tonu katmanı, gece yıldızları, minyatür tezhip çerçevesi
//  egim        → fare / telefon eğimiyle katmanlar ayrışır (derinlik)
// Işık noktaları ve parçacıklar resmin koordinatına oturur (tuval resmin "cover" kutusudur).

function tohum(str) { let h = 2166136261; for (let i = 0; i < str.length; i += 1) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; }; }

function parcaUret(id, g, adet) {
  const r = tohum(`${id}-p`);
  const tur = g.parca || 'toz';
  return Array.from({ length: adet }, (_, i) => {
    let x; let y; let boy = 4 + r() * 6;
    if (tur === 'damla' && g.damla) { x = g.damla[0] + (r() - 0.5) * 0.01; y = g.damla[1]; boy = 4 + r() * 2; }
    else if (tur === 'parilti' && g.parilti) { x = g.parilti[0] + (r() - 0.5) * 0.5; y = g.parilti[1] + r() * 0.3; boy = 5 + r() * 9; }
    else if (tur === 'kor' && g.isik?.[0]) { x = g.isik[0][0] + (r() - 0.5) * 0.3; y = g.isik[0][1] + (r() - 0.3) * 0.2; boy = 3 + r() * 4; }
    else if (tur === 'yaprak') { x = 0.05 + r() * 1; y = -0.02 + r() * 0.5; boy = 7 + r() * 6; }
    else { x = r(); y = 0.35 + r() * 0.6; }
    const sure = tur === 'damla' ? 1.6 + r() * 0.8 : tur === 'parilti' ? 1.8 + r() * 2.4 : 6 + r() * 8;
    return { k: i, tur, x, y, boy, sure, gecik: -r() * sure, dx: (r() - 0.5) * 60, o: 0.45 + r() * 0.5 };
  });
}

function TemaKatmani({ tema, id }) {
  if (!tema) return null;
  const r = tohum(`${id}-y`);
  return (
    <>
      <div aria-hidden className="ks-ton" style={tema.ton} />
      {tema.isik && <div aria-hidden className="ks-ton" style={tema.isik} />}
      {tema.yildiz && <div aria-hidden className="ks-yildizlar">{Array.from({ length: 14 }, (_, i) => <span key={i} style={{ left: `${r() * 100}%`, top: `${r() * 34}%`, '--t': `${2 + r() * 3}s`, '--g': `${-r() * 4}s`, width: 2 + r() * 2.5, height: 2 + r() * 2.5 }} />)}</div>}
      {tema.cerceve && <div aria-hidden className="ks-cerceve"><i /><i /><i /><i /></div>}
    </>
  );
}

export default function KissaSahne({ id, mod = 'kart', canli = false, kaydir = false, zamanRef, aktif = false, parcaSayi, className = '', style, children, alt = '', tema, egim = false }) {
  const g = KISSA_GORSEL[id];
  const kutu = useRef(null);
  const tuval = useRef(null);
  const kArka = useRef(null);
  const kOn = useRef(null);
  const ox = g ? g.odak[0] : 0.5;
  const oy = g ? g.odak[1] : 0.6;
  const parcalar = useMemo(() => (g ? parcaUret(id, g, parcaSayi ?? (mod === 'kart' ? 0 : mod === 'derin' ? 6 : g.parca === 'damla' ? 4 : 16)) : []), [id, g, mod, parcaSayi]);
  useEgim(kutu, { aktif: egim && mod !== 'kart' });

  // Tuvali resmin "cover" kutusuna oturt: ışık ve parçacıklar resimle birlikte durur.
  useEffect(() => {
    if (mod === 'kart' || !kutu.current || !tuval.current) return undefined;
    const yerles = () => {
      const el = kutu.current; const t = tuval.current; if (!el || !t) return;
      const w = el.clientWidth, h = el.clientHeight; const s = Math.max(w / 900, h / 1200);
      const tw = 900 * s, th = 1200 * s;
      t.style.width = `${tw}px`; t.style.height = `${th}px`;
      t.style.left = `${(w - tw) * ox}px`; t.style.top = `${(h - th) * Math.min(1, oy * 1.05)}px`;
    };
    yerles();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(yerles) : null;
    ro?.observe(kutu.current);
    window.addEventListener('resize', yerles);
    return () => { ro?.disconnect(); window.removeEventListener('resize', yerles); };
  }, [mod, ox, oy]);

  // Sayfa kaydırınca paralaks (ön katman arkadan daha hızlı kayar → derinlik).
  useEffect(() => {
    if (!kaydir || mod !== 'hero') return undefined;
    const kap = document.querySelector('main') || window;
    let raf = 0;
    const ciz = () => {
      raf = 0;
      const y = kap === window ? window.scrollY : kap.scrollTop;
      if (y > 1400) return;
      if (kArka.current) kArka.current.style.transform = `translate3d(0, ${(y * 0.42).toFixed(1)}px, 0)`;
      if (kOn.current) kOn.current.style.transform = `translate3d(0, ${(y * 0.22).toFixed(1)}px, 0)`;
    };
    const dinle = () => { if (!raf) raf = requestAnimationFrame(ciz); };
    kap.addEventListener('scroll', dinle, { passive: true });
    ciz();
    return () => { kap.removeEventListener('scroll', dinle); if (raf) cancelAnimationFrame(raf); };
  }, [kaydir, mod]);

  // Sinema kamerası: odaktan başlar, hikâye ilerledikçe geri çekilip sahnenin tamamını açar.
  useEffect(() => {
    if (mod !== 'sinema') return undefined;
    let raf = 0; let son = -1;
    const yumusak = (t) => 1 - Math.pow(1 - t, 2.2);
    const ciz = () => {
      const t = Math.max(0, Math.min(1, zamanRef?.current ?? 0));
      if (Math.abs(t - son) > 0.0004) {
        son = t; const e = yumusak(t);
        const kay = Math.sin(t * Math.PI) * 1.6;
        if (kArka.current) kArka.current.style.transform = `scale(${(1.2 - 0.15 * e).toFixed(4)}) translate3d(${(-kay * 0.6).toFixed(2)}%, 0, 0)`;
        if (kOn.current) kOn.current.style.transform = `scale(${(1.3 - 0.23 * e).toFixed(4)}) translate3d(${(kay).toFixed(2)}%, ${(e * 1.2).toFixed(2)}%, 0)`;
      }
      if (aktif) raf = requestAnimationFrame(ciz);
    };
    ciz();
    return () => { if (raf) cancelAnimationFrame(raf); };
  }, [mod, aktif, zamanRef]);

  if (!g) return <div className={`ks ${className}`} style={style}>{children}</div>;
  const cssVar = { '--ox': `${ox * 100}%`, '--oy': `${oy * 100}%`, ...style };

  if (mod === 'kart') {
    return (
      <div className={`ks ${className}`} style={cssVar}>
        <img className={`ks-kapak ${canli ? 'ks-kb' : ''}`} src={kapakUrl(id)} alt={alt} loading="lazy" decoding="async" draggable="false" />
        <TemaKatmani tema={tema} id={id} />
        {children}
      </div>
    );
  }

  const isiklar = g.isik.map(([x, y, renk, guc], i) => {
    const boy = 70 + guc * 320;
    return <span key={i} className="ks-isik" style={{ left: `${x * 100}%`, top: `${y * 100}%`, width: boy, height: boy, background: `radial-gradient(circle, ${renk} 0%, ${renk}55 28%, transparent 68%)`, '--o1': (0.35 + guc * 0.5).toFixed(2), '--o2': Math.min(1, 0.65 + guc).toFixed(2), '--t': `${2.6 + i * 0.9}s`, '--g': `${-i * 0.7}s` }} />;
  });

  return (
    <div ref={kutu} className={`ks ${(mod === 'hero' || mod === 'derin') && canli ? 'ks-canli' : ''} ${egim ? 'ks-egim' : ''} ${className}`} style={cssVar}>
      <div ref={tuval} className="ks-tuval">
        <div ref={mod === 'hero' ? kArka : null} style={{ position: 'absolute', inset: 0 }}>
          <div className="ks-ea"><div ref={mod === 'sinema' ? kArka : null} className="ks-k ks-arka"><img src={katmanUrl(id, 'arka')} alt={alt} decoding="async" draggable="false" loading={mod === 'derin' ? 'lazy' : undefined} /></div></div>
        </div>
        <div ref={mod === 'hero' ? kOn : null} style={{ position: 'absolute', inset: 0 }}>
          <div className="ks-eo"><div ref={mod === 'sinema' ? kOn : null} className="ks-k ks-on">
            <img src={katmanUrl(id, 'on')} alt="" decoding="async" draggable="false" loading={mod === 'derin' ? 'lazy' : undefined} />
            {isiklar}
            <div className="ks-parcalar" aria-hidden>
              {parcalar.map((p) => (
                <span key={p.k} className={`ks-p ${p.tur}`} style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%`, width: p.boy, height: p.tur === 'damla' ? p.boy * 1.4 : p.boy, '--t': `${p.sure.toFixed(2)}s`, '--g': `${p.gecik.toFixed(2)}s`, '--dx': `${p.dx.toFixed(0)}px`, '--o': p.o.toFixed(2) }} />
              ))}
            </div>
          </div></div>
        </div>
      </div>
      <TemaKatmani tema={tema} id={id} />
      {children}
    </div>
  );
}
