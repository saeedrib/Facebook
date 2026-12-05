import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

let refreshing = false;
if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (refreshing) return;
    refreshing = true;
    window.location.reload();
  });
}

const updateSW = registerSW({
  immediate: true,
  onNeedRefresh() {
    updateSW(true);
  },
  onRegisteredSW(_swUrl, registration) {
    if (registration) {
      let lastCheck = 0;
      const checkUpdate = () => {
        const now = Date.now();
        if (now - lastCheck < 10_000) return;
        lastCheck = now;
        registration.update().catch(() => {});
      };
      checkUpdate();
      setInterval(() => {
        registration.update().catch(() => {});
      }, 5 * 60 * 1000);
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          checkUpdate();
        }
      });
      window.addEventListener('focus', checkUpdate);
    }
  },
});

createRoot(document.getElementById('root')!).render(<App />);
