import { useEffect, useRef, useState } from 'react';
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
import { TRANSLATIONS } from '../lib/i18n';
import { useBackNavigation } from '../lib/BackNavigationContext';
import { formatRelativeTime } from '../lib/timeFormat';
import { getShareableAppUrl } from '../lib/usePWAInstall';
import type { AppNotification, LanguageCode, NavTab, PublicProfile } from '../types';
import { Avatar } from './MediaPrimitives';
import { PWAInstallButton } from './PWAControls';

interface TopNavProps {
  profile: PublicProfile;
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

  const navItems: { id: NavTab; label: string; count?: number }[] = [
    { id: 'feed', label: t.navHome },
    { id: 'friends', label: t.navFriends, count: pendingRequestsCount },
    { id: 'pages', label: t.navPages },
    { id: 'groups', label: t.navGroups },
    { id: 'messages', label: t.navMessages },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white dark:bg-[#181F29] border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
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

        {/* Zone 2: Primary Navigation Links */}
        <nav className="hidden md:flex items-center gap-6 h-full">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative h-full px-1 flex items-center gap-1.5 text-[15px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#1877F2]'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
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
                    notifications.slice(0, 15).map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          if (!n.read) onMarkNotificationRead(n.id);
                          const targetTab: NavTab =
                            n.type === 'friend_request' || n.type === 'friend_accept'
                              ? 'friends'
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
                        <Avatar src={n.actorAvatar} name={n.actorName} size="sm" />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs text-slate-800 dark:text-slate-200 leading-snug">
                            {n.message}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                            {formatRelativeTime(n.createdAt, language)}
                          </p>
                        </div>
                      </button>
                    ))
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
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {profile.displayName}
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

                  <button
                    type="button"
                    onClick={() => {
                      onToggleLanguage(language === 'ha' ? 'en' : 'ha');
                      setMenu(false);
                    }}
                    className="w-full px-3 py-2 rounded-lg text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between gap-2.5 cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5">
                      <Languages className="w-4 h-4" />
                      <span>{t.languageLabel}</span>
                    </span>
                    <span className="text-xs font-semibold text-[#1877F2]">
                      {language === 'ha' ? 'HA' : 'EN'}
                    </span>
                  </button>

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

      {/* Mobile Navigation Bar (Compact single row, <= 15% viewport height combined) */}
      <nav className="md:hidden flex items-center justify-between gap-1 overflow-x-auto border-t border-slate-100 dark:border-slate-800 px-2 py-1.5 bg-white dark:bg-[#181F29]">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#1877F2]/10 text-[#1877F2]'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {item.label}
              {item.count !== undefined && item.count > 0 ? ` (${item.count})` : ''}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
