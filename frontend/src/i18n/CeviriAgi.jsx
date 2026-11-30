// 🕸️ ÇEVİRİ AĞI — tt() ile bağlanmamış sabit arayüz metinleri için son güvence.
//
// Ana yol her zaman tt()/<T>'dir (scripts/i18n-bagla.js). Ama bazı metinler bileşen dışında, modül düzeyindeki
// listelerde durur (kategori adları, tema açıklamaları, oyun adları…) ve ekrana {x.ad} diye basılır.
// Bu bileşen İngilizce/Arapça arayüzde ekrandaki metin düğümlerine ve placeholder/aria-label/title niteliklerine
// bakar; değeri sözlükte BİREBİR anahtar olarak varsa karşılığıyla değiştirir.
//  • Yalnız tam eşleşme: cümle parçası, sayı içeren ya da kullanıcının yazdığı metin değişmez.
//  • Arapça metin (âyet, hadis, dua) hiçbir zaman sözlük anahtarı değildir; dokunulmaz.
//  • Türkçe arayüzde hiç çalışmaz. Dil Türkçeye dönünce asıl metinler geri yazılır.
import { useEffect } from 'react';
import { useLang } from '../contexts/LangContext';
import { ttFor } from './index';

const NITELIK = ['placeholder', 'aria-label', 'title'];
const ATLA = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'CODE', 'PRE']);

export default function CeviriAgi() {
  const { lang } = useLang() || {};

  useEffect(() => {
    if (!lang || lang === 'tr' || typeof MutationObserver === 'undefined') return undefined;
    const asil = new WeakMap(); // düğüm → Türkçe asıl (geri almak için)
    const asilNitelik = new WeakMap();

    const metinCevir = (n) => {
      const p = n.parentNode;
      if (!p || ATLA.has(p.nodeName) || (p.isContentEditable)) return;
      const ham = n.nodeValue;
      if (!ham || ham.length > 400) return;
      const s = ham.trim();
      if (s.length < 2) return;
      const k = ttFor(lang, s);
      if (k && k !== s) {
        if (!asil.has(n)) asil.set(n, ham);
        n.nodeValue = ham.replace(s, k);
      }
    };
    const nitelikCevir = (el) => {
      NITELIK.forEach((a) => {
        const v = el.getAttribute && el.getAttribute(a);
        if (!v) return;
        const k = ttFor(lang, v.trim());
        if (k && k !== v.trim()) {
          const m = asilNitelik.get(el) || {};
          if (!(a in m)) { m[a] = v; asilNitelik.set(el, m); }
          el.setAttribute(a, k);
        }
      });
    };
    const gez = (kok) => {
      if (!kok) return;
      if (kok.nodeType === 3) { metinCevir(kok); return; }
      if (kok.nodeType !== 1 || ATLA.has(kok.nodeName)) return;
      nitelikCevir(kok);
      const w = document.createTreeWalker(kok, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
      let n = w.nextNode();
      while (n) { if (n.nodeType === 3) metinCevir(n); else nitelikCevir(n); n = w.nextNode(); }
    };

    gez(document.body);
    const g = new MutationObserver((kayitlar) => {
      kayitlar.forEach((r) => {
        if (r.type === 'characterData') metinCevir(r.target);
        else if (r.type === 'attributes') nitelikCevir(r.target);
        else r.addedNodes.forEach(gez);
      });
    });
    g.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: NITELIK });
    return () => {
      g.disconnect();
      // Türkçeye dönülürse ekrandaki çevrilmiş metinler asıllarına döner
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
      let n = w.nextNode();
      while (n) {
        if (n.nodeType === 3 && asil.has(n)) n.nodeValue = asil.get(n);
        else if (n.nodeType === 1 && asilNitelik.has(n)) Object.entries(asilNitelik.get(n)).forEach(([a, v]) => n.setAttribute(a, v));
        n = w.nextNode();
      }
    };
  }, [lang]);

  return null;
}
