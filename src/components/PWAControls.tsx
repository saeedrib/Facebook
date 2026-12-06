import { useState } from 'react';
import { Check, Download, Share2 } from 'lucide-react';
import { TRANSLATIONS } from '../lib/i18n';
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
  const { isInstalled } = usePWAInstall();
  const [copied, setCopied] = useState(false);

  const shareUrl = getShareableAppUrl();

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

  return variant === 'header' ? (
    <a
      href={APK_DOWNLOAD_URL}
      download="All In One.apk"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1877F2]/10 hover:bg-[#1877F2]/20 text-[#1877F2] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
    >
      <Download className="w-3.5 h-3.5 shrink-0" />
      <span>{t.downloadAppBtn}</span>
    </a>
  ) : (
    <div className="flex flex-wrap items-center gap-2 pt-1">
      <a
        href={APK_DOWNLOAD_URL}
        download="All In One.apk"
        rel="noopener noreferrer"
        className="flex-1 min-h-[42px] px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
      >
        <Download className="w-4 h-4 text-[#1877F2] shrink-0" />
        <span>{t.downloadAppBtn}</span>
      </a>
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
