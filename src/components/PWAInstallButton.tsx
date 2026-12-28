import React, { useEffect, useState } from 'react';
import { Download, MoreVertical, Share, Smartphone, X } from 'lucide-react';
import { useModalScrollLock } from '../hooks/useModalScrollLock';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'footer' | 'settings';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'footer',
}) => {
  const {
    isInstallable,
    isInstalled,
    isIOS,
    isFirefoxAndroid,
    install,
  } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (!showGuide) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuide(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showGuide]);

  useModalScrollLock(showGuide);

  if (isInstalled) {
    return null;
  }

  const canShowButton = isInstallable || isIOS || isFirefoxAndroid;
  if (!canShowButton) {
    return null;
  }

  const buttonLabel = isInstallable
    ? 'Install App'
    : isIOS
      ? 'Install on iOS'
      : 'Install App';

  const handleClick = () => {
    if (isInstallable) {
      void install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      {variant === 'settings' ? (
        <section className="p-4 bg-neutral-50 dark:bg-[#161E2E] border border-neutral-200 dark:border-[#263042] rounded-xl flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <Smartphone className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#111827] dark:text-[#F1F5F9]">
                Install Folio &amp; Canon as an app
              </p>
              <p className="text-xs text-[#6B7280] dark:text-[#94A3B8] mt-0.5">
                {isInstallable
                  ? 'Add to your home screen for a full-screen, offline-ready experience.'
                  : isIOS
                    ? 'Add to your Home Screen from Safari for quick standalone access.'
                    : 'Add to your Android home screen directly from Firefox.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClick}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#1D4ED8] dark:bg-[#2563EB] hover:bg-[#1E40AF] dark:hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            {buttonLabel}
          </button>
        </section>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          className="inline-flex items-center gap-1.5 font-medium text-[#4B5563] dark:text-[#CBD5E1] hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          {buttonLabel}
        </button>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 dark:bg-black/70 p-4 sm:p-6 overflow-hidden overscroll-contain"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-guide-heading"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowGuide(false);
          }}
        >
          <div className="w-full max-w-sm bg-white dark:bg-[#111827] border border-neutral-200 dark:border-[#263042] rounded-xl shadow-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-neutral-200 dark:border-[#263042] flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <Smartphone className="w-5 h-5 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0 mt-0.5" />
                <div>
                  <h2
                    id="pwa-install-guide-heading"
                    className="font-editorial text-lg font-semibold text-[#111827] dark:text-[#F1F5F9]"
                  >
                    {isIOS ? 'Install on iPhone / iPad' : 'Install on Android (Firefox)'}
                  </h2>
                  <p className="text-xs text-[#6B7280] dark:text-[#94A3B8] mt-0.5">
                    Run Folio &amp; Canon in its own app window
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install instructions"
                className="p-1.5 text-[#6B7280] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC] hover:bg-neutral-100 dark:hover:bg-[#263042] rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-sm text-[#374151] dark:text-[#CBD5E1] leading-relaxed">
              {isIOS ? (
                <ol className="space-y-2.5 list-decimal list-inside">
                  <li>
                    Tap the{' '}
                    <span className="inline-flex items-center gap-1 font-semibold text-[#111827] dark:text-[#F1F5F9]">
                      <Share className="w-3.5 h-3.5 inline" />
                      Share
                    </span>{' '}
                    button in the Safari toolbar.
                  </li>
                  <li>
                    Scroll down and tap{' '}
                    <strong className="text-[#111827] dark:text-[#F1F5F9]">
                      Add to Home Screen
                    </strong>
                    .
                  </li>
                  <li>
                    Confirm with{' '}
                    <strong className="text-[#111827] dark:text-[#F1F5F9]">Add</strong>.
                  </li>
                </ol>
              ) : (
                <ol className="space-y-2.5 list-decimal list-inside">
                  <li>
                    Tap Firefox&apos;s{' '}
                    <span className="inline-flex items-center gap-0.5 font-semibold text-[#111827] dark:text-[#F1F5F9]">
                      menu button (
                      <MoreVertical className="w-3.5 h-3.5 inline" />)
                    </span>{' '}
                    in the toolbar.
                  </li>
                  <li>
                    Tap{' '}
                    <strong className="text-[#111827] dark:text-[#F1F5F9]">
                      Install
                    </strong>{' '}
                    (or{' '}
                    <strong className="text-[#111827] dark:text-[#F1F5F9]">
                      Add to Home screen
                    </strong>
                    ).
                  </li>
                  <li>
                    Confirm to place{' '}
                    <strong className="text-[#111827] dark:text-[#F1F5F9]">
                      Folio Canon
                    </strong>{' '}
                    on your home screen.
                  </li>
                </ol>
              )}
            </div>

            <div className="px-5 py-3.5 border-t border-neutral-200 dark:border-[#263042] bg-neutral-50/60 dark:bg-[#0F172A] flex justify-end">
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="px-4 py-1.5 text-xs font-medium text-[#111827] dark:text-[#F1F5F9] bg-white dark:bg-[#111827] border border-neutral-300 dark:border-[#334155] hover:bg-neutral-50 dark:hover:bg-[#1E293B] rounded-lg transition-colors cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
