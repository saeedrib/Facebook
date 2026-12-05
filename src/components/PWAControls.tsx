import { useState } from 'react';
import { Check, Copy, Download, Share2, Smartphone, X } from 'lucide-react';
import { useBackNavigation } from '../lib/BackNavigationContext';
import { TRANSLATIONS } from '../lib/i18n';
import { getShareableAppUrl, useOnlineStatus, usePWAInstall } from '../lib/usePWAInstall';
import type { LanguageCode } from '../types';

export function PWAInstallButton({
  language,
  variant = 'header',
}: {
  language: LanguageCode;
  variant?: 'header' | 'landing';
}) {
  const t = TRANSLATIONS[language];
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { pushOverlay, dismissOverlay } = useBackNavigation();
  const [guideOpen, setGuideOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const shareUrl = getShareableAppUrl();

  const openGuide = () => {
    setGuideOpen(true);
    pushOverlay('pwa-install-guide', () => setGuideOpen(false));
  };

  const closeGuide = () => {
    setGuideOpen(false);
    dismissOverlay('pwa-install-guide');
  };

  const handleInstallClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (ok) return;
    }
    openGuide();
  };

  const handleShareOrCopy = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: t.brandName,
          text: t.tagline,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled or native share unsupported; fall back to clipboard copy
      }
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(shareUrl).catch(() => {});
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  if (isInstalled && variant === 'header') {
    return null;
  }

  return (
    <>
      {!isInstalled &&
        (variant === 'header' ? (
          <button
            type="button"
            onClick={handleInstallClick}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1877F2]/10 hover:bg-[#1877F2]/20 text-[#1877F2] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span>{t.installAppShort}</span>
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleInstallClick}
              className="flex-1 min-h-[42px] px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#1877F2] shrink-0" />
              <span>{t.installAppShort}</span>
            </button>
            <button
              type="button"
              onClick={handleShareOrCopy}
              className="flex-1 min-h-[42px] px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {copied ? (
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <Share2 className="w-4 h-4 text-[#1877F2] shrink-0" />
              )}
              <span>{copied ? t.appLinkCopied : t.shareAppLink}</span>
            </button>
          </div>
        ))}

      {guideOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeGuide();
          }}
        >
          <div className="w-full max-w-md bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#1877F2]/10 text-[#1877F2] flex items-center justify-center">
                  <Smartphone className="w-5 h-5" />
                </div>
                <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                  {t.installGuideTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeGuide}
                aria-label={t.close}
                className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              <p className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                {isIOS ? t.installGuideIos : t.installGuideAndroid}
              </p>
              {!isIOS && (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t.installGuideIos}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                <input
                  type="text"
                  readOnly
                  value={shareUrl}
                  onFocus={(e) => e.target.select()}
                  className="flex-1 min-w-0 bg-transparent text-xs text-slate-700 dark:text-slate-200 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleShareOrCopy}
                  className="px-3 py-1.5 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copied ? t.copiedDone : t.shareAppLink}</span>
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={closeGuide}
              className="w-full py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-sm font-semibold text-slate-800 dark:text-slate-100 cursor-pointer"
            >
              {t.close}
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineIndicator({ language }: { language: LanguageCode }) {
  const isOnline = useOnlineStatus();
  const t = TRANSLATIONS[language];

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-24 md:bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg"
    >
      <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
      <span>{t.offlineBanner}</span>
    </div>
  );
}
