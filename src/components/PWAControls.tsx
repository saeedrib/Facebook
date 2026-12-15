import { useState } from 'react';
import { Check, Download, Share2, Smartphone, X } from 'lucide-react';
import { TRANSLATIONS } from '../lib/i18n';
import { shareNativeContent } from '../lib/nativeAndroid';
import {
  APK_DOWNLOAD_URL,
  getShareableAppUrl,
  useOnlineStatus,
  usePWAInstall,
} from '../lib/usePWAInstall';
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
  const [copied, setCopied] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  const shareUrl = getShareableAppUrl();

  const handleShareOrCopy = async () => {
    const sharedNatively = await shareNativeContent({
      title: t.brandName,
      text: t.tagline,
      url: shareUrl,
      dialogTitle: t.shareAppLink,
    });
    if (sharedNatively) return;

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

  if (isInstalled) {
    return null;
  }

  const renderInstallControl = (isHeader: boolean) => {
    const className = isHeader
      ? 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1877F2]/10 hover:bg-[#1877F2]/20 text-[#1877F2] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer'
      : 'flex-1 min-h-[42px] px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer';

    if (isInstallable) {
      return (
        <button
          type="button"
          onClick={() => void install()}
          className={className}
        >
          <Download className={isHeader ? 'w-3.5 h-3.5 shrink-0' : 'w-4 h-4 text-[#1877F2] shrink-0'} />
          <span>{t.installAppShort}</span>
        </button>
      );
    }

    if (isIOS) {
      return (
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={className}
        >
          <Download className={isHeader ? 'w-3.5 h-3.5 shrink-0' : 'w-4 h-4 text-[#1877F2] shrink-0'} />
          <span>{t.installAppShort}</span>
        </button>
      );
    }

    return (
      <a
        href={APK_DOWNLOAD_URL}
        download="All In One.apk"
        rel="noopener noreferrer"
        className={className}
      >
        <Download className={isHeader ? 'w-3.5 h-3.5 shrink-0' : 'w-4 h-4 text-[#1877F2] shrink-0'} />
        <span>{t.downloadAppBtn}</span>
      </a>
    );
  };

  return (
    <>
      {variant === 'header' ? (
        renderInstallControl(true)
      ) : (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {renderInstallControl(false)}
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
      )}

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowIOSGuide(false);
          }}
        >
          <div className="w-full max-w-sm bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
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
                onClick={() => setShowIOSGuide(false)}
                aria-label={t.close}
                className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t.installGuideIos}
            </p>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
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
      className="fixed bottom-24 lg:bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg"
    >
      <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
      <span>{t.offlineBanner}</span>
    </div>
  );
}
