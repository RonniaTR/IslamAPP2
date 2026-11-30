import { T } from '../i18n';
import React from 'react';
import { logError } from '../services/diagnostics';
import { parcaHatasiMi, birKezYenile } from '../services/lazyRetry';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMsg: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, errorMsg: error?.message || String(error) };
  }

  componentDidCatch(error, info) {
    // Yeni sürüm yayımlandıktan sonra eski sayfa parçası bulunamadıysa: hata ekranı yerine bir kez yenile.
    if (parcaHatasiMi(error) && birKezYenile()) return;
    console.error('App Error:', error, info);
    logError(error && error.message, 'ErrorBoundary');
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[var(--bg-primary)] flex flex-col items-center justify-center max-w-[430px] mx-auto px-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-red-500/15 flex items-center justify-center mb-4">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
          </div>
          <h2 className="text-lg font-bold text-[color:var(--text-primary)] mb-2"><T>Bir hata oluştu</T></h2>
          <p className="text-sm text-[color:var(--text-secondary)] mb-2"><T>Uygulama beklenmedik bir hata ile karşılaştı.</T></p>
          {this.state.errorMsg && <p className="text-xs text-red-400/70 mb-4 break-all max-w-xs">{this.state.errorMsg}</p>}
          <button
            onClick={async () => {
              try {
                // Clear all caches
                const keys = await caches.keys();
                await Promise.all(keys.map(k => caches.delete(k)));
                // Unregister service workers
                const regs = await navigator.serviceWorker?.getRegistrations();
                if (regs) await Promise.all(regs.map(r => r.unregister()));
              } catch {}
              window.location.replace('/');
            }}
            className="px-6 py-3 rounded-xl text-sm font-bold text-[color:var(--bg-primary)]"
            style={{ background: 'linear-gradient(135deg, #D4AF37, #B8860B)' }}
            data-testid="error-retry">
            <T>Yeniden Başlat</T>
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
