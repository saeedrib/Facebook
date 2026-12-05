import { useEffect, useState } from 'react';
import { Check, Download, ImageOff, X } from 'lucide-react';

interface AvatarProps {
  src?: string | null;
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'w-7 h-7',
  sm: 'w-9 h-9',
  md: 'w-10 h-10',
  lg: 'w-14 h-14',
  xl: 'w-28 h-28',
};

const ICON_SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'w-4 h-4',
  sm: 'w-5 h-5',
  md: 'w-6 h-6',
  lg: 'w-8 h-8',
  xl: 'w-16 h-16',
};

export function Avatar({ src, name, size = 'md', className = '' }: AvatarProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`${SIZE_CLASSES[size]} rounded-full bg-[#E4E6EB] dark:bg-slate-700 text-[#65676B] dark:text-slate-300 flex items-center justify-center shrink-0 select-none overflow-hidden ${className}`}
        aria-label={name}
        title={name}
      >
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          className={ICON_SIZE_CLASSES[size]}
        >
          <path d="M12 12c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5Zm0 2c-4.42 0-8 2.69-8 6v1h16v-1c0-3.31-3.58-6-8-6Z" />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${SIZE_CLASSES[size]} rounded-full object-cover shrink-0 bg-slate-200 dark:bg-slate-800 ${className}`}
    />
  );
}

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({ src, alt, className = '', fallbackLabel }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 text-slate-500 dark:text-slate-400 p-6 ${className}`}
      >
        <ImageOff className="w-6 h-6 opacity-70" />
        <span className="text-xs font-medium text-center max-w-xs truncate">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

interface VerifiedBadgeProps {
  verified?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  label?: string;
}

export function VerifiedBadge({
  verified,
  size = 'sm',
  label = 'Verified Account',
}: VerifiedBadgeProps) {
  if (!verified) return null;
  const dims =
    size === 'lg'
      ? 'w-6 h-6'
      : size === 'md'
        ? 'w-5 h-5'
        : size === 'xs'
          ? 'w-3.5 h-3.5'
          : 'w-4 h-4';
  return (
    <span
      title={label}
      aria-label={label}
      className="inline-flex items-center justify-center shrink-0 align-middle"
    >
      <svg viewBox="0 0 24 24" className={dims} aria-hidden="true">
        <path
          fill="#0866FF"
          d="M12 1.5l2.18 1.53 2.66-.27 1.15 2.41 2.41 1.15-.27 2.66L21.5 12l-1.53 2.18.27 2.66-2.41 1.15-1.15 2.41-2.66-.27L12 22.5l-2.18-1.53-2.66.27-1.15-2.41-2.41-1.15.27-2.66L2.5 12l1.53-2.18-.27-2.66 2.41-1.15 1.15-2.41 2.66.27L12 1.5z"
        />
        <path
          d="M8.3 12.2l2.45 2.45 5.05-5.25"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.35"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

interface ImageLightboxProps {
  src: string;
  alt: string;
  authorName?: string;
  authorAvatar?: string;
  saveLabel: string;
  savingLabel: string;
  savedLabel: string;
  closeLabel: string;
  onClose: () => void;
}

export function ImageLightbox({
  src,
  alt,
  authorName,
  authorAvatar,
  saveLabel,
  savingLabel,
  savedLabel,
  closeLabel,
  onClose,
}: ImageLightboxProps) {
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const triggerDownload = (href: string, filename: string) => {
    const link = document.createElement('a');
    link.href = href;
    link.download = filename;
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSavePhoto = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (saveState === 'saving') return;
    setSaveState('saving');

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const extMatch = src.match(/^data:image\/(png|jpeg|jpg|webp)/i) || src.match(/\.(png|jpe?g|webp)(\?|$)/i);
    const ext = extMatch?.[1]?.toLowerCase() === 'jpeg' ? 'jpg' : extMatch?.[1]?.toLowerCase() || 'jpg';
    const filename = `all-in-one-${timestamp}.${ext}`;

    try {
      if (src.startsWith('data:image/')) {
        triggerDownload(src, filename);
      } else {
        try {
          const response = await fetch(src, { mode: 'cors' });
          if (!response.ok) throw new Error('Fetch failed');
          const blob = await response.blob();
          const objectUrl = URL.createObjectURL(blob);
          triggerDownload(objectUrl, filename);
          setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
        } catch {
          triggerDownload(src, filename);
        }
      }
      setSaveState('saved');
      setTimeout(() => setSaveState('idle'), 2400);
    } catch {
      setSaveState('idle');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={alt}
      className="fixed inset-0 z-50 bg-black/95 flex flex-col justify-between"
      onClick={onClose}
    >
      {/* Top Bar */}
      <div
        className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6 bg-gradient-to-b from-black/80 to-transparent"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {authorName && (
            <>
              <Avatar src={authorAvatar} name={authorName} size="sm" />
              <span className="text-sm sm:text-base font-semibold text-white truncate">
                {authorName}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleSavePhoto}
            disabled={saveState === 'saving'}
            className={`px-3.5 py-2 rounded-full text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
              saveState === 'saved'
                ? 'bg-emerald-600 text-white'
                : 'bg-[#1877F2] hover:bg-[#166FE5] text-white'
            }`}
          >
            {saveState === 'saved' ? (
              <Check className="w-4 h-4 shrink-0" />
            ) : (
              <Download className="w-4 h-4 shrink-0" />
            )}
            <span>
              {saveState === 'saved'
                ? savedLabel
                : saveState === 'saving'
                  ? savingLabel
                  : saveLabel}
            </span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Image Stage */}
      <div className="flex-1 flex items-center justify-center p-3 sm:p-6 overflow-hidden">
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onClick={(e) => e.stopPropagation()}
          className="max-h-[82dvh] max-w-full w-auto h-auto object-contain rounded-lg select-none shadow-2xl"
        />
      </div>

      {/* Subtle Bottom Safe Spacer */}
      <div className="h-4 pb-[env(safe-area-inset-bottom)]" />
    </div>
  );
}
