import { useEffect, useState } from 'react';
import { isNativeApp, Network } from './nativeAndroid';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export const SHARED_APP_URL = 'https://facebook-virid-eight.vercel.app';
export const APK_DOWNLOAD_URL =
  'https://drive.usercontent.google.com/download?id=1kGJmcMAN5pw2icRJZKuRwrHjes1TUNxn&export=download&confirm=t';

export function getDownloadPageUrl(): string {
  return `${SHARED_APP_URL}/download.html`;
}

export function getShareableAppUrl(): string {
  if (typeof window === 'undefined') return SHARED_APP_URL;
  if (isNativeApp()) return SHARED_APP_URL;
  const host = window.location.hostname;
  if (
    host.includes('-dev-') ||
    host.includes('-pre-') ||
    host === 'localhost' ||
    host === '127.0.0.1'
  ) {
    return SHARED_APP_URL;
  }
  return window.location.origin;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(isNativeApp);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const isStandalone =
      isNativeApp() ||
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    if (isNativeApp()) return;

    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIOSDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIOSDevice);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isIOS,
    install,
  };
}

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    let removeNativeListener: (() => void) | undefined;
    if (isNativeApp()) {
      Network.getStatus()
        .then((status) => setIsOnline(status.connected))
        .catch(() => {});
      Network.addListener('networkStatusChange', (status) => {
        setIsOnline(status.connected);
      })
        .then((handle) => {
          removeNativeListener = () => {
            void handle.remove();
          };
        })
        .catch(() => {});
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      removeNativeListener?.();
    };
  }, []);

  return isOnline;
}
