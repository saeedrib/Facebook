import { useState } from 'react';
import {
  BadgeDollarSign,
  Briefcase,
  CalendarDays,
  Check,
  Download,
  Eye,
  Flag,
  Home,
  Layers,
  MessageCircle,
  Share2,
  Shield,
  Store,
  User as UserIcon,
  Users,
  Wrench,
} from 'lucide-react';
import { GENERATED_ASSETS } from '../lib/assets';
import { TRANSLATIONS } from '../lib/i18n';
import type { LanguageCode, NavTab, PublicProfile } from '../types';
import { Avatar, ImageLightbox, VerifiedBadge } from './MediaPrimitives';

interface ToolsHubViewProps {
  profile: PublicProfile;
  language: LanguageCode;
  isAdmin: boolean;
  counts: {
    market: number;
    services: number;
    jobs: number;
    events: number;
    pages: number;
    groups: number;
    pendingFriends: number;
  };
  onSelectTab: (tab: NavTab) => void;
}

export function ToolsHubView({
  profile,
  language,
  isAdmin,
  counts,
  onSelectTab,
}: ToolsHubViewProps) {
  const t = TRANSLATIONS[language];
  const [posterOpen, setPosterOpen] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const handleDownloadPoster = async () => {
    try {
      const response = await fetch(GENERATED_ASSETS.appPoster);
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = 'all-in-one-poster.jpg';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
    } catch {
      const link = document.createElement('a');
      link.href = GENERATED_ASSETS.appPoster;
      link.download = 'all-in-one-poster.jpg';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2400);
  };

  const handleSharePoster = async () => {
    const shareUrl = window.location.origin;
    try {
      if (navigator.share) {
        const res = await fetch(GENERATED_ASSETS.appPoster);
        const blob = await res.blob();
        const file = new File([blob], 'all-in-one-poster.jpg', {
          type: blob.type || 'image/jpeg',
        });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: 'All In One',
            text: `${t.tagline} ${shareUrl}`,
            files: [file],
          });
          return;
        }
        await navigator.share({
          title: 'All In One',
          text: t.tagline,
          url: shareUrl,
        });
        return;
      }
    } catch {
      // User dismissed or share with file unsupported; fallback to download
    }
    await handleDownloadPoster();
  };

  const tiles: {
    id: NavTab;
    label: string;
    icon: typeof Home;
    accent: string;
    count?: number;
  }[] = [
    {
      id: 'feed',
      label: t.navHome,
      icon: Home,
      accent: 'text-[#1877F2] bg-[#1877F2]/10',
    },
    {
      id: 'groups',
      label: t.navGroups,
      icon: Layers,
      accent: 'text-violet-600 dark:text-violet-400 bg-violet-500/12',
      count: counts.groups,
    },
    {
      id: 'monetize',
      label: t.navMonetize,
      icon: BadgeDollarSign,
      accent: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/12',
    },
    {
      id: 'market',
      label: t.navMarket,
      icon: Store,
      accent: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10',
      count: counts.market,
    },
    {
      id: 'services',
      label: t.navServices,
      icon: Wrench,
      accent: 'text-amber-600 dark:text-amber-400 bg-amber-500/10',
      count: counts.services,
    },
    {
      id: 'jobs',
      label: t.navJobs,
      icon: Briefcase,
      accent: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10',
      count: counts.jobs,
    },
    {
      id: 'events',
      label: t.navEvents,
      icon: CalendarDays,
      accent: 'text-rose-600 dark:text-rose-400 bg-rose-500/10',
      count: counts.events,
    },
    {
      id: 'pages',
      label: t.navPages,
      icon: Flag,
      accent: 'text-orange-600 dark:text-orange-400 bg-orange-500/10',
      count: counts.pages,
    },
    {
      id: 'friends',
      label: t.navFriends,
      icon: Users,
      accent: 'text-[#1877F2] bg-[#1877F2]/10',
      count: counts.pendingFriends,
    },
    {
      id: 'messages',
      label: t.navMessages,
      icon: MessageCircle,
      accent: 'text-cyan-600 dark:text-cyan-400 bg-cyan-500/10',
    },
    {
      id: 'profile',
      label: t.navProfile,
      icon: UserIcon,
      accent: 'text-slate-700 dark:text-slate-200 bg-slate-500/10',
    },
  ];

  if (isAdmin) {
    tiles.push({
      id: 'admin',
      label: t.navAdmin,
      icon: Shield,
      accent: 'text-[#1877F2] bg-[#1877F2]/10',
    });
  }

  return (
    <div className="max-w-[920px] mx-auto space-y-6">
      {/* Header Banner */}
      <section className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-[28px] font-extrabold tracking-tight text-slate-900 dark:text-white">
            {t.toolsTitle}
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-400 max-w-xl">
            {t.toolsSubtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onSelectTab('profile')}
          className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 hover:border-[#1877F2] transition-colors text-left cursor-pointer shrink-0"
        >
          <Avatar src={profile.avatarUrl} name={profile.displayName} size="sm" />
          <div className="min-w-0">
            <p className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-1 truncate">
              <span className="truncate">{profile.displayName}</span>
              <VerifiedBadge verified={profile.isVerified} label={t.verifiedAccount} />
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 truncate">
              @{profile.handle}
            </p>
          </div>
        </button>
      </section>

      {/* Clean Responsive Launcher Grid */}
      <section className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-4">
        {tiles.map((tile) => {
          const Icon = tile.icon;
          return (
            <button
              key={tile.id}
              type="button"
              onClick={() => onSelectTab(tile.id)}
              className="group relative bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 hover:border-[#1877F2] dark:hover:border-[#1877F2] rounded-2xl p-5 flex flex-col items-center justify-center gap-3 text-center transition-all cursor-pointer active:scale-[0.98]"
            >
              {tile.count !== undefined && tile.count > 0 && (
                <span className="absolute top-3 right-3 text-sm font-bold tabular-nums text-[#1877F2]">
                  {tile.count}
                </span>
              )}
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-105 ${tile.accent}`}
              >
                <Icon className="w-7 h-7" />
              </div>
              <span className="font-display font-bold text-base sm:text-[17px] text-slate-900 dark:text-white">
                {tile.label}
              </span>
            </button>
          );
        })}
      </section>

      {/* Promotional App Poster Card */}
      <section className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-5">
        <button
          type="button"
          onClick={() => setPosterOpen(true)}
          aria-label={t.viewPosterBtn}
          className="group relative w-36 sm:w-40 aspect-[3/4] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 shrink-0 shadow-md cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
        >
          <img
            src={GENERATED_ASSETS.appPoster}
            alt="All In One Poster"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <span className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
            <Eye className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow" />
          </span>
        </button>

        <div className="flex-1 min-w-0 text-center sm:text-left space-y-3">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
              {t.promoPosterTitle}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
              {t.promoPosterSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
            <button
              type="button"
              onClick={() => setPosterOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-semibold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Eye className="w-4 h-4 shrink-0" />
              <span>{t.viewPosterBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => void handleDownloadPoster()}
              className={`px-4 py-2.5 rounded-xl font-semibold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer ${
                downloaded
                  ? 'bg-emerald-600 text-white'
                  : 'bg-[#1877F2] hover:bg-[#166FE5] text-white'
              }`}
            >
              {downloaded ? (
                <Check className="w-4 h-4 shrink-0" />
              ) : (
                <Download className="w-4 h-4 shrink-0" />
              )}
              <span>{downloaded ? t.posterDownloadedMsg : t.downloadPosterBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => void handleSharePoster()}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#1877F2] text-slate-800 dark:text-slate-200 font-semibold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Share2 className="w-4 h-4 shrink-0" />
              <span>{t.sharePosterBtn}</span>
            </button>
          </div>
        </div>
      </section>

      {posterOpen && (
        <ImageLightbox
          src={GENERATED_ASSETS.appPoster}
          alt="All In One Poster"
          authorName={t.brandName}
          saveLabel={t.downloadPosterBtn}
          savingLabel={t.savingPhoto}
          savedLabel={t.posterDownloadedMsg}
          closeLabel={t.close}
          onClose={() => setPosterOpen(false)}
        />
      )}
    </div>
  );
}
