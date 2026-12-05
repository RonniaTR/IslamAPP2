import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './oda.css';

// Android / Chrome yerel PWA yükleme olayını React açılmadan önce yakala
window.__terabithiaInstallPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  window.__terabithiaInstallPrompt = e;
  window.dispatchEvent(new Event('terabithia-install-ready'));
});

// Service Worker kaydı (Android tam ekran PWA kurulumu için şart)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

createRoot(document.getElementById('root')).render(<App />);
