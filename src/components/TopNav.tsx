import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Bell,
  Check,
  CheckCheck,
  Languages,
  LogOut,
  Moon,
  Plus,
  Share2,
  Shield,
  Sun,
} from 'lucide-react';
import { LANGUAGE_OPTIONS, TRANSLATIONS } from '../lib/i18n';
import { useBackNavigation } from '../lib/BackNavigationContext';
import { formatRelativeTime } from '../lib/timeFormat';
import { getShareableAppUrl } from '../lib/usePWAInstall';
import type { AppNotification, LanguageCode, NavTab, PublicProfile } from '../types';
import { Avatar, VerifiedBadge } from './MediaPrimitives';
import { PWAInstallButton } from './PWAControls';

type PaintedNavId = 'feed' | 'friends' | 'videos' | 'messages' | 'tools';

function PaintedNavIcon({
  id,
  active,
  className = 'w-7 h-7',
}: {
  id: PaintedNavId;
  active: boolean;
  className?: string;
}) {
  const uid = useId().replace(/:/g, '');
  const opacityClass = active ? 'opacity-100 scale-105' : 'opacity-90';

  if (id === 'feed') {
    const gradId = `nav-home-${uid}`;
    return (
      <svg
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className={`${className} transition-transform duration-150 ${opacityClass}`}
      >
        <defs>
          <linearGradient id={gradId} x1="4" y1="3" x2="24" y2="25" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4F9CF9" />
            <stop offset="100%" stopColor="#1877F2" />
          </linearGradient>
        </defs>
        <path
          d="M14 3.2L3.5 11.7C2.9 12.2 3.25 13.2 4.05 13.2H6V22.8C6 23.9 6.9 24.8 8 24.8H20C21.1 24.8 22 23.9 22 22.8V13.2H23.95C24.75 13.2 25.1 12.2 24.5 11.7L14 3.2Z"
          fill={`url(#${gradId})`}
        />
        <path
          d="M11.2 24.8V17.4C11.2 16.5 11.9 15.8 12.8 15.8H15.2C16.1 15.8 16.8 16.5 16.8 17.4V24.8H11.2Z"
          fill="#FFFFFF"
        />
        <circle cx="14" cy="11.2" r="1.8" fill="#DBEAFE" />
      </svg>
    );
  }

  if (id === 'friends') {
    const gradFront = `nav-fr-f-${uid}`;
    const gradBack = `nav-fr-b-${uid}`;
    return (
      <svg
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className={`${className} transition-transform duration-150 ${opacityClass}`}
      >
        <defs>
          <linearGradient id={gradFront} x1="4" y1="4" x2="18" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
          <linearGradient id={gradBack} x1="14" y1="6" x2="25" y2="23" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#0284C7" />
          </linearGradient>
        </defs>
        <circle cx="19.2" cy="9.5" r="3.4" fill={`url(#${gradBack})`} />
        <path
          d="M15.8 22.8C15.8 19.3 18.2 16.8 21.1 16.8C23.5 16.8 25.5 18.6 25.8 21.4C25.9 22.1 25.3 22.8 24.5 22.8H15.8Z"
          fill={`url(#${gradBack})`}
        />
        <circle cx="10.4" cy="9.2" r="4.2" fill={`url(#${gradFront})`} />
        <path
          d="M3 22.2C3 17.9 6.3 14.8 10.4 14.8C14.5 14.8 17.8 17.9 17.8 22.2C17.8 23.1 17.1 23.8 16.2 23.8H4.6C3.7 23.8 3 23.1 3 22.2Z"
          fill={`url(#${gradFront})`}
        />
        <circle cx="9.1" cy="8.1" r="1.1" fill="#D1FAE5" opacity="0.7" />
      </svg>
    );
  }

  if (id === 'videos') {
    const gradId = `nav-vid-${uid}`;
    return (
      <svg
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className={`${className} transition-transform duration-150 ${opacityClass}`}
      >
        <defs>
          <linearGradient id={gradId} x1="3" y1="3" x2="25" y2="25" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#EC4899" />
            <stop offset="55%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#1877F2" />
          </linearGradient>
        </defs>
        <rect x="2.8" y="4" width="22.4" height="20" rx="5.5" fill={`url(#${gradId})`} />
        <path d="M2.8 9.2H25.2" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.4" />
        <path d="M9 4.2L7.2 9.2M14.8 4.2L13 9.2M20.6 4.2L18.8 9.2" stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="1.4" strokeLinecap="round" />
        <path
          d="M12.1 12.2C11.5 11.85 10.8 12.28 10.8 12.96V19.24C10.8 19.92 11.5 20.35 12.1 20L17.6 16.86C18.2 16.52 18.2 15.68 17.6 15.34L12.1 12.2Z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  if (id === 'messages') {
    const gradId = `nav-msg-${uid}`;
    return (
      <svg
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className={`${className} transition-transform duration-150 ${opacityClass}`}
      >
        <defs>
          <linearGradient id={gradId} x1="4" y1="3" x2="24" y2="25" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00C6FF" />
            <stop offset="100%" stopColor="#006AFF" />
          </linearGradient>
        </defs>
        <path
          d="M14 3C7.7 3 2.8 7.5 2.8 13.2C2.8 16.4 4.4 19.2 7 21.1V25L10.8 22.9C11.8 23.2 12.9 23.3 14 23.3C20.3 23.3 25.2 18.8 25.2 13.2C25.2 7.5 20.3 3 14 3Z"
          fill={`url(#${gradId})`}
        />
        <path
          d="M8.1 16.1L12.1 9.8L15.1 12.9L19.9 9.8L15.9 16.1L12.9 13L8.1 16.1Z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={`${className} transition-transform duration-150 ${opacityClass}`}
    >
      <rect x="3.5" y="3.5" width="9.5" height="9.5" rx="3" fill="#1877F2" />
      <rect x="15" y="3.5" width="9.5" height="9.5" rx="3" fill="#10B981" />
      <rect x="3.5" y="15" width="9.5" height="9.5" rx="3" fill="#F59E0B" />
      <rect x="15" y="15" width="9.5" height="9.5" rx="3" fill="#F43F5E" />
      <circle cx="8.25" cy="8.25" r="1.6" fill="#FFFFFF" opacity="0.85" />
      <circle cx="19.75" cy="8.25" r="1.6" fill="#FFFFFF" opacity="0.85" />
      <circle cx="8.25" cy="19.75" r="1.6" fill="#FFFFFF" opacity="0.85" />
      <circle cx="19.75" cy="19.75" r="1.6" fill="#FFFFFF" opacity="0.85" />
    </svg>
  );
}

interface TopNavProps {
  profile: PublicProfile;
  profiles?: PublicProfile[];
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenComposer: () => void;
  notifications: AppNotification[];
  onMarkNotificationRead: (id: string) => void;
  onMarkAllRead: () => void;
  pendingRequestsCount: number;
  isAdmin: boolean;
  language: LanguageCode;
  onToggleLanguage: (lang: LanguageCode) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onSignOut: () => void;
}

export function TopNav({
  profile,
  profiles = [],
  activeTab,
  onSelectTab,
  onOpenComposer,
  notifications,
  onMarkNotificationRead,
  onMarkAllRead,
  pendingRequestsCount,
  isAdmin,
  language,
  onToggleLanguage,
  darkMode,
  onToggleDarkMode,
  onSignOut,
}: TopNavProps) {
  const t = TRANSLATIONS[language];
  const { pushOverlay, dismissOverlay } = useBackNavigation();
  const profileMap = useMemo(
    () => new Map(profiles.map((p) => [p.uid, p])),
    [profiles]
  );
  const [notifOpen, setNotifOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [copiedAppLink, setCopiedAppLink] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const setNotif = (open: boolean) => {
    setNotifOpen(open);
    if (open) {
      pushOverlay('top-notif', () => setNotifOpen(false));
    } else {
      dismissOverlay('top-notif');
    }
  };

  const setMenu = (open: boolean) => {
    setMenuOpen(open);
    if (open) {
      pushOverlay('top-menu', () => setMenuOpen(false));
    } else {
      dismissOverlay('top-menu');
    }
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
        dismissOverlay('top-notif');
      }
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
        dismissOverlay('top-menu');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [dismissOverlay]);

  const isToolSubTab =
    activeTab === 'tools' ||
    activeTab === 'groups' ||
    activeTab === 'monetize' ||
    activeTab === 'market' ||
    activeTab === 'services' ||
    activeTab === 'jobs' ||
    activeTab === 'events' ||
    activeTab === 'pages';

  const navItems: {
    id: PaintedNavId;
    label: string;
    count?: number;
    activeMatch?: boolean;
  }[] = [
    { id: 'feed', label: t.navHome },
    { id: 'friends', label: t.navFriends, count: pendingRequestsCount },
    { id: 'videos', label: t.navVideos },
    { id: 'messages', label: t.navMessages },
    { id: 'tools', label: t.navTools, activeMatch: isToolSubTab },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-white dark:bg-[#181F29] border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-6">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => onSelectTab('feed')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1877F2] rounded-lg"
          >
            <span className="w-9 h-9 rounded-lg bg-[#1877F2] text-white font-display font-extrabold text-lg flex items-center justify-center">
              A
            </span>
            <span className="font-display font-bold text-lg sm:text-xl tracking-tight text-slate-900 dark:text-white">
              {t.brandName}
            </span>
          </button>

          {/* Zone 2: Desktop Primary Navigation Links */}
          <nav className="hidden lg:flex items-center gap-5 lg:gap-7 h-full">
            {navItems.map((item) => {
              const isActive = item.activeMatch ?? activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`relative h-full px-1 flex items-center gap-2 text-base font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#1877F2]'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <PaintedNavIcon id={item.id} active={isActive} className="w-5 h-5 shrink-0" />
                  <span>{item.label}</span>
                  {item.count !== undefined && item.count > 0 && (
                    <span className="tabular-nums text-xs font-bold text-[#1877F2]">
                      ({item.count})
                    </span>
                  )}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1877F2]" />
                  )}
                </button>
              );
            })}
          </nav>

        {/* Zone 3: Primary Action + Account Controls */}
        <div className="flex items-center gap-2.5 shrink-0">
          <PWAInstallButton language={language} variant="header" />

          <button
            type="button"
            onClick={onOpenComposer}
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>{t.createPostCta}</span>
          </button>

          {/* Notifications Dropdown */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => {
                const next = !notifOpen;
                setMenu(false);
                setNotif(next);
              }}
              aria-label={t.notificationsTitle}
              className="relative w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[11px] font-bold tabular-nums flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-lg z-50">
                <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white">
                    {t.notificationsTitle}
                  </h3>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={onMarkAllRead}
                      className="text-xs font-medium text-[#1877F2] hover:underline flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      <span>{t.markAllRead}</span>
                    </button>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                  {notifications.length === 0 ? (
                    <p className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                      {t.noNotifications}
                    </p>
                  ) : (
                    notifications.slice(0, 15).map((n) => {
                      const liveActor =
                        n.actorId === profile.uid ? profile : profileMap.get(n.actorId);
                      const actorName = liveActor?.displayName || n.actorName;
                      const actorAvatar = liveActor ? liveActor.avatarUrl : n.actorAvatar;
                      const displayMsg =
                        liveActor &&
                        n.actorName &&
                        liveActor.displayName !== n.actorName &&
                        n.message.startsWith(n.actorName)
                          ? `${liveActor.displayName}${n.message.slice(n.actorName.length)}`
                          : n.message;

                      return (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          if (!n.read) onMarkNotificationRead(n.id);
                          const targetTab: NavTab =
                            n.type === 'friend_request' || n.type === 'friend_accept'
                              ? 'friends'
                              : n.type === 'stars'
                                ? 'monetize'
                                : 'feed';
                          if (targetTab === activeTab) {
                            setNotif(false);
                          } else {
                            setNotifOpen(false);
                            onSelectTab(targetTab);
                          }
                        }}
                        className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors cursor-pointer ${
                          n.read
                            ? 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                            : 'bg-[#1877F2]/5 dark:bg-[#1877F2]/10 hover:bg-[#1877F2]/10'
                        }`}
                      >
                        <Avatar src={actorAvatar} name={actorName} size="sm" />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs text-slate-800 dark:text-slate-200 leading-snug">
                            {displayMsg}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                            {formatRelativeTime(n.createdAt, language)}
                          </p>
                        </div>
                      </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Account Menu */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => {
                const next = !menuOpen;
                setNotif(false);
                setMenu(next);
              }}
              aria-label="Account menu"
              className={`rounded-full focus-visible:outline-2 focus-visible:outline-[#1877F2] cursor-pointer ${
                activeTab === 'profile' || activeTab === 'admin'
                  ? 'ring-2 ring-[#1877F2] ring-offset-2 dark:ring-offset-[#181F29]'
                  : ''
              }`}
            >
              <Avatar src={profile.avatarUrl} name={profile.displayName} size="md" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-lg z-50">
                <button
                  type="button"
                  onClick={() => {
                    onSelectTab('profile');
                    setMenuOpen(false);
                  }}
                  className="w-full px-4 py-3 flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 border-b border-slate-100 dark:border-slate-800 text-left cursor-pointer"
                >
                  <Avatar src={profile.avatarUrl} name={profile.displayName} size="sm" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-1 truncate">
                      <span className="truncate">{profile.displayName}</span>
                      <VerifiedBadge verified={profile.isVerified} label={t.verifiedAccount} />
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {t.navProfile} · @{profile.handle}
                    </p>
                  </div>
                </button>

                <div className="p-1.5 space-y-0.5">
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        if (activeTab === 'admin') {
                          setMenu(false);
                        } else {
                          setMenuOpen(false);
                          onSelectTab('admin');
                        }
                      }}
                      className={`w-full px-3 py-2 rounded-lg text-sm flex items-center gap-2.5 cursor-pointer ${
                        activeTab === 'admin'
                          ? 'bg-[#1877F2]/10 text-[#1877F2] font-semibold'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Shield className="w-4 h-4 text-[#1877F2]" />
                      <span>{t.adminTitle}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      onToggleDarkMode();
                      setMenu(false);
                    }}
                    className="w-full px-3 py-2 rounded-lg text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5 cursor-pointer"
                  >
                    {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                    <span>{darkMode ? t.lightMode : t.darkMode}</span>
                  </button>

                  <div className="w-full px-3 py-2 rounded-lg text-sm text-slate-700 dark:text-slate-200 flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2.5 shrink-0">
                      <Languages className="w-4 h-4" />
                      <span>{t.languageLabel}</span>
                    </span>
                    <select
                      aria-label={t.languageLabel}
                      value={language}
                      onChange={(e) => {
                        onToggleLanguage(e.target.value as LanguageCode);
                        setMenu(false);
                      }}
                      className="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-1 text-xs font-semibold text-[#1877F2] focus:outline-none cursor-pointer"
                    >
                      {LANGUAGE_OPTIONS.map((opt) => (
                        <option
                          key={opt.code}
                          value={opt.code}
                          className="bg-white dark:bg-[#181F29] text-slate-900 dark:text-white"
                        >
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={async () => {
                      const shareUrl = getShareableAppUrl();
                      if (typeof navigator !== 'undefined' && navigator.share) {
                        try {
                          await navigator.share({
                            title: t.brandName,
                            text: t.tagline,
                            url: shareUrl,
                          });
                          setMenu(false);
                          return;
                        } catch {
                          // Fall back to copy
                        }
                      }
                      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
                        await navigator.clipboard.writeText(shareUrl).catch(() => {});
                        setCopiedAppLink(true);
                        setTimeout(() => setCopiedAppLink(false), 2000);
                      }
                    }}
                    className="w-full px-3 py-2 rounded-lg text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5 cursor-pointer"
                  >
                    {copiedAppLink ? (
                      <Check className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <Share2 className="w-4 h-4 text-[#1877F2]" />
                    )}
                    <span>{copiedAppLink ? t.appLinkCopied : t.shareAppLink}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onSignOut();
                    }}
                    className="w-full px-3 py-2 rounded-lg text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center gap-2.5 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>{t.signOut}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
        </div>
      </header>

      {/* Fixed Bottom Mobile Navigation Bar (Home, Friends, Videos, Messages, Tools) */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#181F29]/95 backdrop-blur border-t border-slate-200 dark:border-slate-800 pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_10px_rgba(15,23,42,0.06)]"
      >
        <div className="grid grid-cols-5 items-stretch px-1 py-1">
          {navItems.map((item) => {
            const isActive = item.activeMatch ?? activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl transition-colors cursor-pointer min-w-0 ${
                  isActive
                    ? 'text-[#1877F2] bg-[#1877F2]/8'
                    : 'text-slate-700 dark:text-slate-300 active:bg-slate-100 dark:active:bg-slate-800'
                }`}
              >
                {isActive && (
                  <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-[#1877F2]" />
                )}
                <div className="relative flex items-center justify-center">
                  <PaintedNavIcon id={item.id} active={isActive} className="w-[30px] h-[30px]" />
                  {item.count !== undefined && item.count > 0 && (
                    <span className="absolute -top-1 -right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[11px] font-bold tabular-nums flex items-center justify-center shadow-xs">
                      {item.count > 9 ? '9+' : item.count}
                    </span>
                  )}
                </div>
                <span className={`text-[11px] leading-tight truncate max-w-full ${isActive ? 'font-bold' : 'font-semibold'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
