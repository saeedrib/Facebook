import { useEffect, useState } from 'react';
import { BadgeCheck, ImageOff } from 'lucide-react';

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
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

interface VerifiedBadgeProps {
  verified?: boolean;
  size?: 'sm' | 'md';
  label?: string;
}

export function VerifiedBadge({
  verified,
  size = 'sm',
  label = 'Verified Account',
}: VerifiedBadgeProps) {
  if (!verified) return null;
  const dims = size === 'md' ? 'w-5 h-5' : 'w-4 h-4';
  return (
    <span
      title={label}
      aria-label={label}
      className="inline-flex items-center shrink-0"
    >
      <BadgeCheck
        className={`${dims} text-[#1877F2] fill-[#1877F2]/15`}
        aria-hidden="true"
      />
    </span>
  );
}
