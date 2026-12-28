import { useCallback, useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export interface UsePWAInstallResult {
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  isFirefox: boolean;
  isFirefoxAndroid: boolean;
  install: () => Promise<boolean>;
}

function detectStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const mediaMatch =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(display-mode: standalone)').matches;
  const navigatorStandalone =
    (window.navigator as unknown as { standalone?: boolean }).standalone === true;
  return Boolean(mediaMatch || navigatorStandalone);
}

function detectPlatform() {
  if (typeof window === 'undefined') {
    return { isIOS: false, isFirefox: false, isFirefoxAndroid: false };
  }
  const ua = window.navigator.userAgent.toLowerCase();
  const isIOS = /iphone|ipad|ipod/.test(ua);
  const isFirefox = /firefox|fxios/.test(ua);
  const isAndroid = /android/.test(ua);
  return {
    isIOS,
    isFirefox,
    isFirefoxAndroid: isFirefox && isAndroid,
  };
}

export function usePWAInstall(): UsePWAInstallResult {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(() => detectStandalone());
  const [platform, setPlatform] = useState(() => detectPlatform());

  useEffect(() => {
    setIsInstalled(detectStandalone());
    setPlatform(detectPlatform());

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    let cleanupMedia: (() => void) | undefined;
    if (typeof window.matchMedia === 'function') {
      const media = window.matchMedia('(display-mode: standalone)');
      const handleDisplayModeChange = (event: MediaQueryListEvent) => {
        if (event.matches) {
          setIsInstalled(true);
          setDeferredPrompt(null);
        }
      };
      if (typeof media.addEventListener === 'function') {
        media.addEventListener('change', handleDisplayModeChange);
        cleanupMedia = () => media.removeEventListener('change', handleDisplayModeChange);
      } else if (typeof media.addListener === 'function') {
        media.addListener(handleDisplayModeChange);
        cleanupMedia = () => media.removeListener(handleDisplayModeChange);
      }
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      cleanupMedia?.();
    };
  }, []);

  const install = useCallback(async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  }, [deferredPrompt]);

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isIOS: platform.isIOS,
    isFirefox: platform.isFirefox,
    isFirefoxAndroid: platform.isFirefoxAndroid,
    install,
  };
}
