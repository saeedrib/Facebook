import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from 'firebase/auth';
import {
  BadgeDollarSign,
  Briefcase,
  CalendarDays,
  Clapperboard,
  Flag,
  Grid3x3,
  Home,
  Layers,
  Loader2,
  MessageCircle,
  RefreshCw,
  Search,
  Shield,
  Sparkles,
  Store,
  User as UserIcon,
  UserPlus,
  Users,
  Wrench,
} from 'lucide-react';
import { AuthLanding } from './components/AuthLanding';
import { DownloadPage } from './components/DownloadPage';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PrivacyPolicyPage } from './components/PrivacyPolicyPage';
import { Avatar, VerifiedBadge } from './components/MediaPrimitives';
import { PostCard } from './components/PostCard';
import { PostComposer } from './components/PostComposer';
import { OfflineIndicator } from './components/PWAControls';
import { StoriesReel } from './components/StoriesReel';
import { TopNav } from './components/TopNav';
import { isDarkHexColor } from './lib/assets';
import { COMMUNITY_SEED_ENTRIES } from './lib/communitySeed';
import {
  BackNavigationProvider,
  INITIAL_ROUTE,
  useBackNavigation,
} from './lib/BackNavigationContext';
import { auth, googleProvider } from './lib/firebase';
import {
  acceptFriendRequest,
  createPost,
  createStory,
  deleteStory,
  ensureUserAccountDocs,
  fetchFreshFeedAndStories,
  getCommunitySeedStatus,
  isAdminAccount,
  markAllNotificationsRead,
  markNotificationRead,
  publishStarterCommunityPosts,
  removeFriendship,
  sendFriendRequest,
  setProfileVerified,
  subscribeConversations,
  subscribeFeedPosts,
  subscribeFriendships,
  subscribeGroups,
  subscribeMarketListings,
  subscribeNotifications,
  subscribeOpportunities,
  subscribePages,
  subscribePublicProfiles,
  subscribeStories,
  updatePublicProfile,
  updateUserLanguage,
} from './lib/firestoreService';
import {
  CapApp,
  hideNativeSplash,
  isNativeApp,
  syncNativeStatusBar,
  triggerLightHaptic,
} from './lib/nativeAndroid';
import { TRANSLATIONS } from './lib/i18n';
import type {
  AppNotification,
  Conversation,
  Friendship,
  LanguageCode,
  MarketListing,
  NavTab,
  OpportunityItem,
  Post,
  PublicProfile,
  SocialGroup,
  SocialPage,
  Story,
} from './types';

const AdminDashboard = lazy(() =>
  import('./components/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);
const FriendsView = lazy(() =>
  import('./components/FriendsView').then((m) => ({ default: m.FriendsView }))
);
const GroupsView = lazy(() =>
  import('./components/GroupsView').then((m) => ({ default: m.GroupsView }))
);
const MarketView = lazy(() =>
  import('./components/MarketView').then((m) => ({ default: m.MarketView }))
);
const MessagesView = lazy(() =>
  import('./components/MessagesView').then((m) => ({ default: m.MessagesView }))
);
const MonetizeView = lazy(() =>
  import('./components/MonetizeView').then((m) => ({ default: m.MonetizeView }))
);
const OpportunitiesView = lazy(() =>
  import('./components/OpportunitiesView').then((m) => ({ default: m.OpportunitiesView }))
);
const PagesView = lazy(() =>
  import('./components/PagesView').then((m) => ({ default: m.PagesView }))
);
const ProfileView = lazy(() =>
  import('./components/ProfileView').then((m) => ({ default: m.ProfileView }))
);
const ToolsHubView = lazy(() =>
  import('./components/ToolsHubView').then((m) => ({ default: m.ToolsHubView }))
);
const VideosView = lazy(() =>
  import('./components/VideosView').then((m) => ({ default: m.VideosView }))
);

const VALID_LANGUAGES: LanguageCode[] = ['en', 'ha', 'yo', 'ig', 'hi', 'fr', 'es', 'pt'];
const LANG_STORAGE_KEY = 'allinone_lang';
const PROFILE_CACHE_PREFIX = 'allinone_profile_cache_v1_';

function readInitialLanguage(): LanguageCode {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved && VALID_LANGUAGES.includes(saved as LanguageCode)) {
      return saved as LanguageCode;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'en';
}

function readCachedProfile(uid: string): PublicProfile | null {
  try {
    const raw = localStorage.getItem(`${PROFILE_CACHE_PREFIX}${uid}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PublicProfile;
    if (parsed && parsed.uid === uid && parsed.displayName) {
      return {
        ...parsed,
        createdAt: null,
        updatedAt: null,
      };
    }
  } catch {
    // Ignore storage access or parse errors
  }
  return null;
}

function writeCachedProfile(profile: PublicProfile): void {
  try {
    const { createdAt: _c, updatedAt: _u, ...rest } = profile;
    localStorage.setItem(`${PROFILE_CACHE_PREFIX}${profile.uid}`, JSON.stringify(rest));
  } catch {
    // Ignore storage quota or private mode errors
  }
}

function isDownloadRouteUrl(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.toLowerCase();
  if (path === '/download' || path === '/download.html') return true;
  return new URLSearchParams(window.location.search).get('download') === '1';
}

function isPrivacyRouteUrl(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.toLowerCase();
  if (path === '/privacy' || path === '/privacy.html') return true;
  return new URLSearchParams(window.location.search).get('privacy') === '1';
}

function AllInOneApp() {
  const [showDownloadPage, setShowDownloadPage] = useState<boolean>(isDownloadRouteUrl);
  const [showPrivacyPage, setShowPrivacyPage] = useState<boolean>(isPrivacyRouteUrl);
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [currentProfile, setCurrentProfile] = useState<PublicProfile | null>(null);
  const [language, setLanguage] = useState<LanguageCode>(readInitialLanguage);
  const [needsLanguageChoice, setNeedsLanguageChoice] = useState<boolean>(false);
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const { route, canGoBack, navigate, resetRoute, goBack } = useBackNavigation();
  const activeTab = route.tab;
  const viewedProfileUid = route.profileUid;
  const selectedPeerUid = route.peerUid;
  const selectedPageId = route.pageId;
  const selectedGroupId = route.groupId;

  const [profiles, setProfiles] = useState<PublicProfile[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [stories, setStories] = useState<Story[]>([]);
  const [pages, setPages] = useState<SocialPage[]>([]);
  const [groups, setGroups] = useState<SocialGroup[]>([]);
  const [friendships, setFriendships] = useState<Friendship[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [marketListings, setMarketListings] = useState<MarketListing[]>([]);
  const [opportunities, setOpportunities] = useState<OpportunityItem[]>([]);
  const [feedLoaded, setFeedLoaded] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [feedFilter, setFeedFilter] = useState<'all' | 'photos' | 'mine'>('all');
  const [visiblePostsLimit, setVisiblePostsLimit] = useState<number>(15);
  const [composerOpenSignal, setComposerOpenSignal] = useState(0);
  const [composerVideoSignal, setComposerVideoSignal] = useState(0);
  const [seedDone, setSeedDone] = useState<boolean>(true);
  const [seedingFeed, setSeedingFeed] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshingFeed, setIsRefreshingFeed] = useState(false);

  const composerRef = useRef<HTMLTextAreaElement | null>(null);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const languageRef = useRef<LanguageCode>(language);
  languageRef.current = language;
  const pickedPreAuthLangRef = useRef<boolean>(false);
  const isFirstAuthCheckRef = useRef(true);
  const prevAuthUidRef = useRef<string | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const canPullRef = useRef(false);
  const t = TRANSLATIONS[language];

  const customBgColor = currentProfile?.bgColor || '#F0F2F5';
  const effectiveDarkMode = darkMode || isDarkHexColor(customBgColor);

  useEffect(() => {
    const root = document.documentElement;
    if (effectiveDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    void syncNativeStatusBar(effectiveDarkMode);
  }, [effectiveDarkMode]);

  useEffect(() => {
    if (authReady) {
      void hideNativeSplash();
      return;
    }
    const fallbackTimer = window.setTimeout(() => {
      void hideNativeSplash();
    }, 2500);
    return () => window.clearTimeout(fallbackTimer);
  }, [authReady]);

  useEffect(() => {
    if (!isNativeApp()) return;
    getRedirectResult(auth).catch((err) => {
      if (err instanceof Error) {
        setAuthError(err.message);
      }
    });
  }, []);

  useEffect(() => {
    if (!isNativeApp()) return;
    let removeBackListener: (() => void) | undefined;
    CapApp.addListener('backButton', () => {
      if (canGoBack) {
        void triggerLightHaptic();
        goBack(INITIAL_ROUTE);
      } else if (activeTab !== 'feed') {
        void triggerLightHaptic();
        resetRoute(INITIAL_ROUTE);
      } else {
        void CapApp.minimizeApp();
      }
    })
      .then((handle) => {
        removeBackListener = () => {
          void handle.remove();
        };
      })
      .catch(() => {});

    return () => {
      removeBackListener?.();
    };
  }, [activeTab, canGoBack, goBack, resetRoute]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      const wasFirstCheck = isFirstAuthCheckRef.current;
      const prevUid = prevAuthUidRef.current;
      isFirstAuthCheckRef.current = false;
      prevAuthUidRef.current = user?.uid ?? null;

      setFirebaseUser(user);
      if (!user) {
        setCurrentProfile(null);
        setProfiles([]);
        setPosts([]);
        setStories([]);
        setPages([]);
        setGroups([]);
        setFriendships([]);
        setConversations([]);
        setNotifications([]);
        setMarketListings([]);
        setOpportunities([]);
        setFeedLoaded(false);
        resetRoute(INITIAL_ROUTE);
        setAuthReady(true);
        return;
      }

      if (!wasFirstCheck && prevUid === null) {
        resetRoute(INITIAL_ROUTE);
      }

      const cachedProfile = readCachedProfile(user.uid);
      if (cachedProfile) {
        setCurrentProfile(cachedProfile);
        setAuthReady(true);
      }

      try {
        const activeLang = languageRef.current;
        const { profile, priv } = await ensureUserAccountDocs(user, activeLang);
        setCurrentProfile(profile);
        writeCachedProfile(profile);
        setNeedsLanguageChoice(false);
        if (pickedPreAuthLangRef.current) {
          pickedPreAuthLangRef.current = false;
          if (priv.language !== activeLang) {
            updateUserLanguage(user.uid, activeLang).catch(() => {});
          }
        } else {
          const savedLang = priv.language || 'en';
          setLanguage(savedLang);
          try {
            localStorage.setItem(LANG_STORAGE_KEY, savedLang);
          } catch {
            // Ignore
          }
        }
      } catch (err) {
        if (!cachedProfile) {
          setAuthError(err instanceof Error ? err.message : 'Unable to load profile.');
        }
      } finally {
        setAuthReady(true);
      }
    });
    return () => unsub();
  }, [resetRoute]);

  useEffect(() => {
    if (!authReady || !firebaseUser || !currentProfile) return;

    const unsubProfiles = subscribePublicProfiles((list) => {
      setProfiles(list);
      const mine = list.find((p) => p.uid === firebaseUser.uid);
      if (mine) {
        setCurrentProfile(mine);
        writeCachedProfile(mine);
      }
    });
    const unsubPosts = subscribeFeedPosts(firebaseUser.uid, (list) => {
      setPosts(list);
      setFeedLoaded(true);
    });
    const unsubStories = subscribeStories(setStories);
    const unsubFriendships = subscribeFriendships(firebaseUser.uid, setFriendships);
    const unsubConversations = subscribeConversations(firebaseUser.uid, setConversations);
    const unsubNotifications = subscribeNotifications(firebaseUser.uid, setNotifications);

    let unsubPages: (() => void) | undefined;
    let unsubGroups: (() => void) | undefined;
    let unsubMarketListings: (() => void) | undefined;
    let unsubOpportunities: (() => void) | undefined;

    const secondaryTimer = window.setTimeout(() => {
      unsubPages = subscribePages(setPages);
      unsubGroups = subscribeGroups(firebaseUser.uid, setGroups);
      unsubMarketListings = subscribeMarketListings(setMarketListings);
      unsubOpportunities = subscribeOpportunities(setOpportunities);
    }, 350);

    return () => {
      window.clearTimeout(secondaryTimer);
      unsubProfiles();
      unsubPosts();
      unsubStories();
      unsubFriendships();
      unsubConversations();
      unsubNotifications();
      unsubPages?.();
      unsubGroups?.();
      unsubMarketListings?.();
      unsubOpportunities?.();
    };
  }, [authReady, firebaseUser, currentProfile?.uid]);

  useEffect(() => {
    if (!authReady || !firebaseUser || !isAdminAccount(firebaseUser)) {
      setSeedDone(true);
      return;
    }
    let active = true;
    getCommunitySeedStatus().then((done) => {
      if (active) setSeedDone(done);
    });
    return () => {
      active = false;
    };
  }, [authReady, firebaseUser]);

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (
        isNativeApp() &&
        (code === 'auth/popup-blocked' ||
          code === 'auth/operation-not-supported-in-this-environment' ||
          code === 'auth/cancelled-popup-request')
      ) {
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirectErr) {
          setAuthError(
            redirectErr instanceof Error
              ? redirectErr.message
              : 'Google Sign-In failed. Please try again.'
          );
          return;
        }
      }
      setAuthError(
        err instanceof Error ? err.message : 'Google Sign-In failed. Please try again.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    if (firebaseUser) {
      try {
        localStorage.removeItem(`${PROFILE_CACHE_PREFIX}${firebaseUser.uid}`);
      } catch {
        // Ignore storage error
      }
    }
    await signOut(auth);
    resetRoute(INITIAL_ROUTE);
  };

  const handleConfirmInitialLanguage = (nextLang: LanguageCode) => {
    setLanguage(nextLang);
    pickedPreAuthLangRef.current = true;
    setNeedsLanguageChoice(false);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // Ignore
    }
  };

  const handleLanguageChange = async (nextLang: LanguageCode) => {
    setLanguage(nextLang);
    setNeedsLanguageChoice(false);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // Ignore
    }
    if (firebaseUser) {
      await updateUserLanguage(firebaseUser.uid, nextLang);
    }
  };

  const handleRefreshFeed = useCallback(async () => {
    if (!firebaseUser || isRefreshingFeed) return;
    setIsRefreshingFeed(true);
    try {
      const fresh = await fetchFreshFeedAndStories(firebaseUser.uid);
      setPosts(fresh.posts);
      setStories(fresh.stories);
      setFeedLoaded(true);
    } catch {
      // Non-fatal; active Firestore listeners remain live
    } finally {
      setIsRefreshingFeed(false);
    }
  }, [firebaseUser, isRefreshingFeed]);

  const handleSelectTab = (tab: NavTab) => {
    void triggerLightHaptic();
    if (tab === 'feed' && activeTab === 'feed') {
      navigate(INITIAL_ROUTE);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      void handleRefreshFeed();
      return;
    }
    navigate({
      tab,
      profileUid: tab === 'profile' ? currentProfile?.uid || null : null,
      peerUid: null,
      pageId: null,
      groupId: null,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenProfile = (uid: string) => {
    navigate({
      tab: 'profile',
      profileUid: uid,
      peerUid: null,
      pageId: null,
      groupId: null,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartMessage = async (peerUid: string) => {
    navigate({
      tab: 'messages',
      profileUid: null,
      peerUid,
      pageId: null,
      groupId: null,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectPeerUid = (peerUid: string | null) => {
    if (peerUid === null) {
      goBack({
        tab: 'messages',
        profileUid: null,
        peerUid: null,
        pageId: null,
        groupId: null,
      });
    } else {
      navigate({
        tab: 'messages',
        profileUid: null,
        peerUid,
        pageId: null,
        groupId: null,
      });
    }
  };

  const handleSelectPageId = (pageId: string | null) => {
    if (pageId === null) {
      goBack({
        tab: 'pages',
        profileUid: null,
        peerUid: null,
        pageId: null,
        groupId: null,
      });
    } else {
      navigate({
        tab: 'pages',
        profileUid: null,
        peerUid: null,
        pageId,
        groupId: null,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSelectGroupId = (groupId: string | null) => {
    if (groupId === null) {
      goBack({
        tab: 'groups',
        profileUid: null,
        peerUid: null,
        pageId: null,
        groupId: null,
      });
    } else {
      navigate({
        tab: 'groups',
        profileUid: null,
        peerUid: null,
        pageId: null,
        groupId,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenComposer = () => {
    navigate(INITIAL_ROUTE);
    setComposerOpenSignal((n) => n + 1);
  };

  const handleOpenVideoComposer = () => {
    navigate(INITIAL_ROUTE);
    setComposerVideoSignal((n) => n + 1);
  };

  const pendingIncoming = useMemo(() => {
    if (!currentProfile) return [];
    return friendships.filter(
      (f) => f.status === 'pending' && f.recipientId === currentProfile.uid
    );
  }, [friendships, currentProfile]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const map = new Map(profiles.map((p) => [p.uid, p]));
    return posts.filter((post) => {
      if (feedFilter === 'photos' && !post.imageUrl && !post.videoUrl) return false;
      if (feedFilter === 'mine' && post.authorId !== currentProfile?.uid) return false;
      if (!q) return true;
      const liveAuthorName = map.get(post.authorId)?.displayName || post.authorName;
      return (
        post.content.toLowerCase().includes(q) ||
        liveAuthorName.toLowerCase().includes(q) ||
        post.location.toLowerCase().includes(q)
      );
    });
  }, [posts, profiles, feedFilter, searchQuery, currentProfile?.uid]);

  useEffect(() => {
    setVisiblePostsLimit(15);
  }, [feedFilter, searchQuery]);

  const displayedPosts = useMemo(
    () => filteredPosts.slice(0, visiblePostsLimit),
    [filteredPosts, visiblePostsLimit]
  );
  const hasMorePosts = visiblePostsLimit < filteredPosts.length;

  useEffect(() => {
    if (activeTab !== 'feed' || !hasMorePosts) return;
    const el = loadMoreRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisiblePostsLimit((prev) => prev + 15);
        }
      },
      { rootMargin: '250px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [activeTab, hasMorePosts]);

  const otherMembers = useMemo(() => {
    if (!currentProfile) return [];
    return profiles
      .filter((p) => p.uid !== currentProfile.uid)
      .sort((a, b) => {
        const aSeed = a.uid.startsWith('seed_author_') ? 1 : 0;
        const bSeed = b.uid.startsWith('seed_author_') ? 1 : 0;
        if (aSeed !== bSeed) return aSeed - bSeed;
        return a.displayName.localeCompare(b.displayName);
      });
  }, [profiles, currentProfile]);

  const acceptedFriendIds = useMemo(() => {
    const set = new Set<string>();
    if (!currentProfile) return set;
    for (const f of friendships) {
      if (f.status === 'accepted') {
        const other = f.participants.find((id) => id !== currentProfile.uid);
        if (other) set.add(other);
      }
    }
    return set;
  }, [friendships, currentProfile]);

  const friendContacts = useMemo(() => {
    return otherMembers.filter((p) => acceptedFriendIds.has(p.uid));
  }, [otherMembers, acceptedFriendIds]);

  const relationSet = useMemo(() => {
    if (!currentProfile) return new Set<string>();
    const set = new Set<string>();
    for (const f of friendships) {
      const other = f.participants.find((id) => id !== currentProfile.uid);
      if (other) set.add(other);
    }
    return set;
  }, [friendships, currentProfile]);

  const suggestedPeople = useMemo(() => {
    return otherMembers.filter((p) => !relationSet.has(p.uid)).slice(0, 4);
  }, [otherMembers, relationSet]);

  if (showPrivacyPage) {
    return (
      <PrivacyPolicyPage
        onBackToApp={() => {
          setShowPrivacyPage(false);
          if (typeof window !== 'undefined') {
            window.history.replaceState(null, '', '/');
          }
        }}
      />
    );
  }

  if (showDownloadPage) {
    return (
      <DownloadPage
        onOpenWebApp={() => {
          setShowDownloadPage(false);
          if (typeof window !== 'undefined') {
            window.history.replaceState(null, '', '/');
          }
        }}
      />
    );
  }

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F0F2F5] dark:bg-[#0F1419] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#1877F2] text-white font-display font-extrabold text-xl flex items-center justify-center">
            A
          </div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            All In One
          </p>
        </div>
      </div>
    );
  }

  if (!firebaseUser || !currentProfile) {
    return (
      <>
        <AuthLanding
          language={language}
          needsLanguageChoice={needsLanguageChoice}
          onConfirmInitialLanguage={handleConfirmInitialLanguage}
          onToggleLanguage={handleLanguageChange}
          onGoogleSignIn={handleGoogleSignIn}
          isSigningIn={signingIn}
          authError={authError}
        />
        <OfflineIndicator language={language} />
      </>
    );
  }

  const isAdmin = isAdminAccount(firebaseUser);
  const canChangePassword = firebaseUser.providerData.some(
    (p) => p.providerId === 'password'
  );
  const profileMap = new Map(profiles.map((p) => [p.uid, p]));
  const viewedProfile =
    (viewedProfileUid ? profileMap.get(viewedProfileUid) : undefined) || currentProfile;

  const activeProductsCount = marketListings.filter(
    (l) => l.kind === 'product' && l.status === 'active'
  ).length;
  const activeServicesCount = marketListings.filter(
    (l) => l.kind === 'service' && l.status === 'active'
  ).length;
  const openJobsCount = opportunities.filter(
    (o) => o.kind === 'job' && o.status === 'open'
  ).length;
  const openEventsCount = opportunities.filter(
    (o) => o.kind === 'event' && o.status === 'open'
  ).length;

  const activeCanvasBg = darkMode ? '#0F1419' : customBgColor;

  const handleToggleDarkMode = () => {
    if (effectiveDarkMode) {
      setDarkMode(false);
      if (isDarkHexColor(currentProfile.bgColor)) {
        updatePublicProfile(currentProfile.uid, {
          firstName: currentProfile.firstName,
          lastName: currentProfile.lastName,
          displayName: currentProfile.displayName,
          handle: currentProfile.handle,
          bio: currentProfile.bio,
          location: currentProfile.location,
          workplace: currentProfile.workplace,
          gender: currentProfile.gender,
          bgColor: '#F0F2F5',
          avatarUrl: currentProfile.avatarUrl,
          coverUrl: currentProfile.coverUrl,
        }).catch(() => {});
      }
    } else {
      setDarkMode(true);
    }
  };

  return (
    <div
      className="min-h-screen text-slate-900 dark:text-slate-100 transition-colors"
      style={{ backgroundColor: activeCanvasBg }}
    >
      <TopNav
        profile={currentProfile}
        profiles={profiles}
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onOpenComposer={handleOpenComposer}
        notifications={notifications}
        onMarkNotificationRead={markNotificationRead}
        onMarkAllRead={() => markAllNotificationsRead(notifications)}
        pendingRequestsCount={pendingIncoming.length}
        isAdmin={isAdmin}
        language={language}
        onToggleLanguage={handleLanguageChange}
        darkMode={effectiveDarkMode}
        onToggleDarkMode={handleToggleDarkMode}
        onSignOut={handleSignOut}
      />

      <main className="max-w-[1360px] mx-auto px-3 sm:px-6 pt-4 sm:py-6 pb-24 lg:pb-8">
        {activeTab === 'feed' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Sidebar */}
            <aside className="hidden lg:block lg:col-span-3 sticky top-22 space-y-5">
              <div className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 space-y-1">
                <button
                  type="button"
                  onClick={() => handleOpenProfile(currentProfile.uid)}
                  className="w-full px-3 py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-3 text-left cursor-pointer"
                >
                  <Avatar
                    src={currentProfile.avatarUrl}
                    name={currentProfile.displayName}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-1 truncate">
                      <span className="truncate">{currentProfile.displayName}</span>
                      <VerifiedBadge
                        verified={currentProfile.isVerified}
                        label={t.verifiedAccount}
                      />
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      @{currentProfile.handle}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectTab('feed')}
                  className="w-full px-3 py-2.5 rounded-lg bg-[#1877F2]/8 text-[#1877F2] text-sm font-semibold flex items-center gap-3 cursor-pointer"
                >
                  <Home className="w-4 h-4 shrink-0" />
                  <span>{t.navHome}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectTab('videos')}
                  className="w-full px-3 py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium flex items-center justify-between gap-3 cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <Clapperboard className="w-4 h-4 shrink-0 text-violet-600 dark:text-violet-400" />
                    <span>{t.navVideos}</span>
                  </span>
                  {posts.some((p) => Boolean(p.videoUrl?.trim())) && (
                    <span className="text-xs font-semibold text-slate-400 tabular-nums">
                      {posts.filter((p) => Boolean(p.videoUrl?.trim())).length}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectTab('tools')}
                  className="w-full px-3 py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium flex items-center gap-3 cursor-pointer"
                >
                  <Grid3x3 className="w-4 h-4 shrink-0 text-[#1877F2]" />
                  <span>{t.navTools}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectTab('monetize')}
                  className="w-full px-3 py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium flex items-center gap-3 cursor-pointer"
                >
                  <BadgeDollarSign className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>{t.navMonetize}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectTab('market')}
                  className="w-full px-3 py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium flex items-center justify-between gap-3 cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <Store className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span>{t.navMarket}</span>
                  </span>
                  {activeProductsCount > 0 && (
                    <span className="text-xs font-semibold text-slate-400 tabular-nums">
                      {activeProductsCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectTab('services')}
                  className="w-full px-3 py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium flex items-center justify-between gap-3 cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <Wrench className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
                    <span>{t.navServices}</span>
                  </span>
                  {activeServicesCount > 0 && (
                    <span className="text-xs font-semibold text-slate-400 tabular-nums">
                      {activeServicesCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectTab('jobs')}
                  className="w-full px-3 py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium flex items-center justify-between gap-3 cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <Briefcase className="w-4 h-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                    <span>{t.navJobs}</span>
                  </span>
                  {openJobsCount > 0 && (
                    <span className="text-xs font-semibold text-slate-400 tabular-nums">
                      {openJobsCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectTab('events')}
                  className="w-full px-3 py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium flex items-center justify-between gap-3 cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <CalendarDays className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
                    <span>{t.navEvents}</span>
                  </span>
                  {openEventsCount > 0 && (
                    <span className="text-xs font-semibold text-slate-400 tabular-nums">
                      {openEventsCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectTab('friends')}
                  className="w-full px-3 py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium flex items-center justify-between gap-3 cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <Users className="w-4 h-4 shrink-0 text-[#1877F2]" />
                    <span>{t.navFriends}</span>
                  </span>
                  {pendingIncoming.length > 0 && (
                    <span className="text-xs font-bold text-[#1877F2] tabular-nums">
                      {pendingIncoming.length}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectTab('pages')}
                  className="w-full px-3 py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium flex items-center justify-between gap-3 cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <Flag className="w-4 h-4 shrink-0 text-[#1877F2]" />
                    <span>{t.navPages}</span>
                  </span>
                  {pages.length > 0 && (
                    <span className="text-xs font-semibold text-slate-400 tabular-nums">
                      {pages.length}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectTab('groups')}
                  className="w-full px-3 py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium flex items-center justify-between gap-3 cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <Layers className="w-4 h-4 shrink-0 text-[#1877F2]" />
                    <span>{t.navGroups}</span>
                  </span>
                  {groups.length > 0 && (
                    <span className="text-xs font-semibold text-slate-400 tabular-nums">
                      {groups.length}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectTab('messages')}
                  className="w-full px-3 py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium flex items-center gap-3 cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 shrink-0 text-[#1877F2]" />
                  <span>{t.navMessages}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleOpenProfile(currentProfile.uid)}
                  className="w-full px-3 py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium flex items-center gap-3 cursor-pointer"
                >
                  <UserIcon className="w-4 h-4 shrink-0 text-[#1877F2]" />
                  <span>{t.navProfile}</span>
                </button>

                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => handleSelectTab('admin')}
                    className="w-full px-3 py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium flex items-center gap-3 cursor-pointer"
                  >
                    <Shield className="w-4 h-4 shrink-0 text-[#1877F2]" />
                    <span>{t.navAdmin}</span>
                  </button>
                )}
              </div>

              {/* Search & Filter */}
              <div className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 space-y-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  {([
                    { id: 'all', label: t.filterAll },
                    { id: 'photos', label: t.filterPhotos },
                    { id: 'mine', label: t.filterMine },
                  ] as const).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setFeedFilter(item.id)}
                      className={`px-3 py-2 rounded-lg text-left text-xs font-semibold transition-colors cursor-pointer ${
                        feedFilter === item.id
                          ? 'bg-[#1877F2] text-white'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </aside>

            {/* Center Feed */}
            <section
              className="lg:col-span-6 space-y-4"
              onTouchStart={(e) => {
                if (window.scrollY <= 2 && e.touches.length === 1 && !isRefreshingFeed) {
                  touchStartYRef.current = e.touches[0].clientY;
                  canPullRef.current = true;
                } else {
                  canPullRef.current = false;
                  touchStartYRef.current = null;
                }
              }}
              onTouchMove={(e) => {
                if (!canPullRef.current || touchStartYRef.current === null || e.touches.length !== 1) return;
                if (window.scrollY > 2) {
                  canPullRef.current = false;
                  setPullDistance(0);
                  return;
                }
                const delta = e.touches[0].clientY - touchStartYRef.current;
                if (delta > 0) {
                  setPullDistance(Math.min(84, Math.round(delta * 0.45)));
                } else {
                  setPullDistance(0);
                }
              }}
              onTouchEnd={() => {
                if (pullDistance >= 54 && !isRefreshingFeed) {
                  void handleRefreshFeed();
                }
                canPullRef.current = false;
                touchStartYRef.current = null;
                setPullDistance(0);
              }}
              onTouchCancel={() => {
                canPullRef.current = false;
                touchStartYRef.current = null;
                setPullDistance(0);
              }}
            >
              {(pullDistance > 14 || isRefreshingFeed) && (
                <div className="flex items-center justify-center py-1 transition-all">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 shadow-xs text-xs font-semibold text-[#1877F2]">
                    {isRefreshingFeed ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <RefreshCw
                        className="w-3.5 h-3.5 transition-transform"
                        style={{ transform: `rotate(${Math.min(180, pullDistance * 3)}deg)` }}
                      />
                    )}
                    <span>
                      {isRefreshingFeed
                        ? language === 'ha'
                          ? 'Ana sabuntawa...'
                          : 'Refreshing...'
                        : pullDistance >= 54
                        ? language === 'ha'
                          ? 'Saki don sabuntawa'
                          : 'Release to refresh'
                        : language === 'ha'
                        ? 'Ja don sabuntawa'
                        : 'Pull to refresh'}
                    </span>
                  </div>
                </div>
              )}

              {/* Mobile Search & Filter Bar */}
              <div className="lg:hidden bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-3 space-y-2.5">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                  />
                </div>
                <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg">
                  {([
                    { id: 'all', label: t.filterAll },
                    { id: 'photos', label: t.filterPhotos },
                    { id: 'mine', label: t.filterMine },
                  ] as const).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setFeedFilter(item.id)}
                      className={`flex-1 px-2.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        feedFilter === item.id
                          ? 'bg-white dark:bg-[#181F29] text-slate-900 dark:text-white'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {isAdmin && !seedDone && posts.filter((p) => p.id.startsWith('seed_post_')).length < COMMUNITY_SEED_ENTRIES.length && (
                <div className="bg-gradient-to-r from-[#0866FF]/10 via-[#1877F2]/5 to-white dark:from-[#0866FF]/20 dark:via-[#181F29] dark:to-[#181F29] border border-[#0866FF]/30 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5 min-w-0">
                    <p className="font-display font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-[#0866FF] shrink-0" />
                      <span>Publish {COMMUNITY_SEED_ENTRIES.length} Community &amp; Hausa News Posts</span>
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      Publish realistic posts from diverse authors including NELFUND Hausa &amp; Nigerian Politics updates with photos, 1K–2K likes, and comments.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={seedingFeed}
                    onClick={async () => {
                      setSeedingFeed(true);
                      try {
                        await publishStarterCommunityPosts(currentProfile.uid);
                        setSeedDone(true);
                      } finally {
                        setSeedingFeed(false);
                      }
                    }}
                    className="px-4 py-2 rounded-lg bg-[#0866FF] hover:bg-[#166FE5] text-white text-xs font-semibold shrink-0 cursor-pointer disabled:opacity-60"
                  >
                    {seedingFeed ? 'Publishing Posts...' : `Publish Posts (${COMMUNITY_SEED_ENTRIES.length})`}
                  </button>
                </div>
              )}

              <PostComposer
                profile={currentProfile}
                language={language}
                onSubmitPost={(payload) => createPost(currentProfile, payload)}
                inputRef={composerRef}
                openSignal={composerOpenSignal}
                onOpenSignalConsumed={() => setComposerOpenSignal(0)}
                openVideoSignal={composerVideoSignal}
                onOpenVideoSignalConsumed={() => setComposerVideoSignal(0)}
              />

              <StoriesReel
                stories={stories}
                currentUser={currentProfile}
                profiles={profiles}
                language={language}
                onCreateStory={(payload) => createStory(currentProfile, payload)}
                onDeleteStory={deleteStory}
              />

              {!feedLoaded ? (
                <div className="space-y-4">
                  {[1, 2].map((n) => (
                    <div
                      key={n}
                      className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800" />
                        <div className="space-y-1.5 flex-1">
                          <div className="h-3.5 w-36 bg-slate-200 dark:bg-slate-800 rounded" />
                          <div className="h-3 w-24 bg-slate-100 dark:bg-slate-800/60 rounded" />
                        </div>
                      </div>
                      <div className="h-16 bg-slate-100 dark:bg-slate-800/60 rounded-lg" />
                    </div>
                  ))}
                </div>
              ) : filteredPosts.length === 0 ? (
                <div className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center space-y-3">
                  <p className="font-display font-semibold text-lg text-slate-900 dark:text-white">
                    {t.noPostsYet}
                  </p>
                  <p className="text-base text-slate-500 dark:text-slate-400">
                    {t.emptyFeedHint}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setFeedFilter('all');
                      setComposerOpenSignal((n) => n + 1);
                    }}
                    className="px-4 py-2 rounded-lg bg-[#1877F2] text-white text-sm font-semibold hover:bg-[#166FE5] cursor-pointer"
                  >
                    {t.createPostCta}
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {displayedPosts.map((post) => (
                    <PostCard
                      key={post.id}
                      post={post}
                      profiles={profiles}
                      authorVerified={Boolean(profileMap.get(post.authorId)?.isVerified)}
                      isAdmin={isAdmin}
                      currentUser={currentProfile}
                      language={language}
                      onOpenProfile={handleOpenProfile}
                    />
                  ))}
                  {hasMorePosts && (
                    <div ref={loadMoreRef} className="pt-2 flex justify-center">
                      <button
                        type="button"
                        onClick={() => setVisiblePostsLimit((prev) => prev + 15)}
                        className="px-5 py-2.5 rounded-xl bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-semibold text-[#1877F2] shadow-xs cursor-pointer"
                      >
                        {t.loadMorePosts}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* Right Sidebar */}
            <aside className="hidden lg:block lg:col-span-3 sticky top-22 space-y-5">
              {/* Incoming Friend Requests */}
              {pendingIncoming.length > 0 && (
                <div className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display font-bold text-sm text-slate-900 dark:text-white">
                      {t.friendRequests}
                    </h2>
                    <button
                      type="button"
                      onClick={() => handleSelectTab('friends')}
                      className="text-xs font-medium text-[#1877F2] hover:underline cursor-pointer"
                    >
                      {t.navFriends}
                    </button>
                  </div>
                  <div className="space-y-3">
                    {pendingIncoming.slice(0, 3).map((req) => {
                      const sender = profileMap.get(req.requesterId);
                      if (!sender) return null;
                      return (
                        <div key={req.id} className="space-y-2">
                          <button
                            type="button"
                            onClick={() => handleOpenProfile(sender.uid)}
                            className="flex items-center gap-2.5 text-left cursor-pointer"
                          >
                            <Avatar
                              src={sender.avatarUrl}
                              name={sender.displayName}
                              size="sm"
                            />
                            <span className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1 truncate">
                              <span className="truncate">{sender.displayName}</span>
                              <VerifiedBadge
                                verified={sender.isVerified}
                                label={t.verifiedAccount}
                              />
                            </span>
                          </button>
                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              type="button"
                              onClick={() => acceptFriendRequest(req, currentProfile)}
                              className="px-2.5 py-1.5 rounded-lg bg-[#1877F2] text-white text-xs font-semibold hover:bg-[#166FE5] cursor-pointer"
                            >
                              {t.accept}
                            </button>
                            <button
                              type="button"
                              onClick={() => removeFriendship(req.id)}
                              className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
                            >
                              {t.decline}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Suggested People */}
              {suggestedPeople.length > 0 && (
                <div className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
                  <h2 className="font-display font-bold text-sm text-slate-900 dark:text-white">
                    {t.discoverPeople}
                  </h2>
                  <div className="space-y-3">
                    {suggestedPeople.map((person) => (
                      <div
                        key={person.uid}
                        className="flex items-center justify-between gap-2"
                      >
                        <button
                          type="button"
                          onClick={() => handleOpenProfile(person.uid)}
                          className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
                        >
                          <Avatar
                            src={person.avatarUrl}
                            name={person.displayName}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1 truncate">
                              <span className="truncate">{person.displayName}</span>
                              <VerifiedBadge
                                verified={person.isVerified}
                                label={t.verifiedAccount}
                              />
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              {person.location || `@${person.handle}`}
                            </p>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => sendFriendRequest(currentProfile, person.uid)}
                          aria-label={t.addFriend}
                          className="w-8 h-8 rounded-lg bg-[#1877F2]/10 hover:bg-[#1877F2]/20 text-[#1877F2] flex items-center justify-center shrink-0 cursor-pointer"
                        >
                          <UserPlus className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Friend Contacts */}
              <div className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-bold text-sm text-slate-900 dark:text-white">
                    {t.contactsTitle}
                  </h2>
                  {friendContacts.length > 0 && (
                    <span className="text-xs font-semibold text-slate-400 tabular-nums">
                      {friendContacts.length}
                    </span>
                  )}
                </div>
                {friendContacts.length === 0 ? (
                  <div className="space-y-2.5">
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {t.messengerFriendsOnlyHint}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleSelectTab('friends')}
                      className="text-xs font-semibold text-[#1877F2] hover:underline cursor-pointer"
                    >
                      {t.findFriendsBtn}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-1">
                    {friendContacts.slice(0, 8).map((member) => (
                      <button
                        key={member.uid}
                        type="button"
                        onClick={() => handleStartMessage(member.uid)}
                        className="w-full px-2 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5 text-left cursor-pointer"
                      >
                        <Avatar
                          src={member.avatarUrl}
                          name={member.displayName}
                          size="xs"
                        />
                        <span className="text-xs font-medium text-slate-800 dark:text-slate-200 flex items-center gap-1 truncate flex-1">
                          <span className="truncate">{member.displayName}</span>
                          <VerifiedBadge
                            verified={member.isVerified}
                            label={t.verifiedAccount}
                          />
                        </span>
                        <MessageCircle className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </aside>
          </div>
        )}

        <Suspense
          fallback={
            <div className="py-12 flex items-center justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-[#1877F2]" />
            </div>
          }
        >
        {activeTab === 'friends' && (
          <FriendsView
            currentUser={currentProfile}
            profiles={profiles}
            friendships={friendships}
            language={language}
            onSendRequest={(targetUid) => sendFriendRequest(currentProfile, targetUid)}
            onAcceptRequest={(req) => acceptFriendRequest(req, currentProfile)}
            onRemoveFriendship={removeFriendship}
            onStartMessage={handleStartMessage}
            onOpenProfile={handleOpenProfile}
          />
        )}

        {activeTab === 'videos' && (
          <VideosView
            currentUser={currentProfile}
            profiles={profiles}
            posts={posts}
            isAdmin={isAdmin}
            language={language}
            onOpenProfile={handleOpenProfile}
            onOpenVideoComposer={handleOpenVideoComposer}
          />
        )}

        {activeTab === 'tools' && (
          <ToolsHubView
            profile={currentProfile}
            language={language}
            isAdmin={isAdmin}
            counts={{
              market: activeProductsCount,
              services: activeServicesCount,
              jobs: openJobsCount,
              events: openEventsCount,
              pages: pages.length,
              groups: groups.length,
              pendingFriends: pendingIncoming.length,
            }}
            onSelectTab={handleSelectTab}
          />
        )}

        {(activeTab === 'market' || activeTab === 'services') && (
          <MarketView
            mode={activeTab}
            onSwitchMode={(m) => handleSelectTab(m)}
            currentUser={currentProfile}
            profiles={profiles}
            listings={marketListings}
            isAdmin={isAdmin}
            language={language}
            canGoBack={canGoBack}
            onBack={() =>
              goBack({
                tab: 'tools',
                profileUid: null,
                peerUid: null,
                pageId: null,
                groupId: null,
              })
            }
            onStartMessage={handleStartMessage}
            onOpenProfile={handleOpenProfile}
          />
        )}

        {(activeTab === 'jobs' || activeTab === 'events') && (
          <OpportunitiesView
            mode={activeTab}
            onSwitchMode={(m) => handleSelectTab(m)}
            currentUser={currentProfile}
            profiles={profiles}
            items={opportunities}
            isAdmin={isAdmin}
            language={language}
            canGoBack={canGoBack}
            onBack={() =>
              goBack({
                tab: 'tools',
                profileUid: null,
                peerUid: null,
                pageId: null,
                groupId: null,
              })
            }
            onStartMessage={handleStartMessage}
            onOpenProfile={handleOpenProfile}
          />
        )}

        {activeTab === 'pages' && (
          <PagesView
            currentUser={currentProfile}
            profiles={profiles}
            pages={pages}
            posts={posts}
            selectedPageId={selectedPageId}
            onSelectPageId={handleSelectPageId}
            isAdmin={isAdmin}
            language={language}
            onOpenProfile={handleOpenProfile}
          />
        )}

        {activeTab === 'groups' && (
          <GroupsView
            currentUser={currentProfile}
            profiles={profiles}
            groups={groups}
            posts={posts}
            selectedGroupId={selectedGroupId}
            onSelectGroupId={handleSelectGroupId}
            isAdmin={isAdmin}
            language={language}
            onOpenProfile={handleOpenProfile}
          />
        )}

        {activeTab === 'monetize' && (
          <MonetizeView
            currentUser={currentProfile}
            posts={posts}
            stories={stories}
            friendships={friendships}
            language={language}
            canGoBack={canGoBack}
            onBack={() =>
              goBack({
                tab: 'tools',
                profileUid: null,
                peerUid: null,
                pageId: null,
                groupId: null,
              })
            }
          />
        )}

        {activeTab === 'messages' && (
          <MessagesView
            currentUser={currentProfile}
            profiles={profiles}
            friendships={friendships}
            conversations={conversations}
            selectedPeerUid={selectedPeerUid}
            onSelectPeerUid={handleSelectPeerUid}
            language={language}
            onOpenProfile={handleOpenProfile}
            onOpenFriends={() => handleSelectTab('friends')}
            onSendFriendRequest={(targetUid) => sendFriendRequest(currentProfile, targetUid)}
            onAcceptFriendRequest={(req) => acceptFriendRequest(req, currentProfile)}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            viewedProfile={viewedProfile}
            currentUser={currentProfile}
            posts={posts}
            profiles={profiles}
            friendships={friendships}
            language={language}
            canChangePassword={canChangePassword}
            isAdmin={isAdmin}
            canGoBack={canGoBack}
            onBack={() => goBack(INITIAL_ROUTE)}
            onUpdateProfile={(updates) => updatePublicProfile(viewedProfile.uid, updates)}
            onToggleVerify={(uid, nextVerified) => setProfileVerified(uid, nextVerified)}
            onSendFriendRequest={(targetUid) =>
              sendFriendRequest(currentProfile, targetUid)
            }
            onAcceptFriendRequest={(req) => acceptFriendRequest(req, currentProfile)}
            onStartMessage={handleStartMessage}
            onOpenProfile={handleOpenProfile}
          />
        )}

        {activeTab === 'admin' && isAdmin && (
          <AdminDashboard
            currentUser={currentProfile}
            posts={posts}
            stories={stories}
            pagesCount={pages.length}
            groupsCount={groups.length}
            language={language}
            onOpenProfile={handleOpenProfile}
          />
        )}
        </Suspense>
      </main>
      <OfflineIndicator language={language} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BackNavigationProvider>
        <AllInOneApp />
      </BackNavigationProvider>
    </ErrorBoundary>
  );
}
