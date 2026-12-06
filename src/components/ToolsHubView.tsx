import {
  BadgeDollarSign,
  Briefcase,
  CalendarDays,
  Flag,
  Home,
  Layers,
  MessageCircle,
  Shield,
  Store,
  User as UserIcon,
  Users,
  Wrench,
} from 'lucide-react';
import { TRANSLATIONS } from '../lib/i18n';
import type { LanguageCode, NavTab, PublicProfile } from '../types';
import { Avatar, VerifiedBadge } from './MediaPrimitives';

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

      {/* Clean 3x3 Responsive Launcher Grid */}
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
    </div>
  );
}
