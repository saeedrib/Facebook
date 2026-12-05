import type { Timestamp } from 'firebase/firestore';
import { TRANSLATIONS } from './i18n';
import type { LanguageCode } from '../types';

export function formatRelativeTime(
  ts: Timestamp | null | undefined,
  lang: LanguageCode
): string {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;
  if (!ts) return t.justNow;
  const ms = ts.toMillis();
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 60) return t.justNow;
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) {
    return lang === 'ha' ? `${t.minutesAgo} ${mins}` : `${mins}${t.minutesAgo}`;
  }
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) {
    return lang === 'ha' ? `${t.hoursAgo} ${hrs}` : `${hrs}${t.hoursAgo}`;
  }
  const days = Math.floor(hrs / 24);
  return lang === 'ha' ? `${t.daysAgo} ${days}` : `${days}${t.daysAgo}`;
}
