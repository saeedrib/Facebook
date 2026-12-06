import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BadgeDollarSign,
  CheckCircle2,
  Clock,
  Crown,
  Film,
  Landmark,
  Loader2,
  Lock,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  Video,
  Wallet,
  XCircle,
} from 'lucide-react';
import {
  createPayoutRequest,
  requestMonetizationReview,
  saveMonetizationProfile,
  subscribeMonetizationProfile,
  subscribeUserPayoutRequests,
} from '../lib/firestoreService';
import { TRANSLATIONS } from '../lib/i18n';
import { formatRelativeTime } from '../lib/timeFormat';
import {
  SCHEMA_LIMITS,
  type Friendship,
  type LanguageCode,
  type MonetizationProfile,
  type PayoutCurrency,
  type PayoutMethodType,
  type PayoutRequest,
  type Post,
  type PublicProfile,
  type Story,
} from '../types';
import { Avatar, VerifiedBadge } from './MediaPrimitives';

interface MonetizeViewProps {
  currentUser: PublicProfile;
  posts: Post[];
  stories: Story[];
  friendships: Friendship[];
  language: LanguageCode;
  canGoBack: boolean;
  onBack: () => void;
}

type ToolKey =
  | 'starsEnabled'
  | 'reelsAdsEnabled'
  | 'inStreamAdsEnabled'
  | 'bonusEnabled'
  | 'subscriptionsEnabled';

const NGN_PER_USD = 1500;
const NGN_PER_STAR = 15;

export function MonetizeView({
  currentUser,
  posts,
  stories,
  friendships,
  language,
  canGoBack,
  onBack,
}: MonetizeViewProps) {
  const t = TRANSLATIONS[language];
  const [monetization, setMonetization] = useState<MonetizationProfile | null>(null);
  const [payoutRequests, setPayoutRequests] = useState<PayoutRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const [starsEnabled, setStarsEnabled] = useState(false);
  const [reelsAdsEnabled, setReelsAdsEnabled] = useState(false);
  const [inStreamAdsEnabled, setInStreamAdsEnabled] = useState(false);
  const [bonusEnabled, setBonusEnabled] = useState(false);
  const [subscriptionsEnabled, setSubscriptionsEnabled] = useState(false);

  const [payoutMethod, setPayoutMethod] = useState<PayoutMethodType>('bank');
  const [currency, setCurrency] = useState<PayoutCurrency>('NGN');
  const [bankOrProvider, setBankOrProvider] = useState('');
  const [accountName, setAccountName] = useState(currentUser.displayName);
  const [accountNumber, setAccountNumber] = useState('');

  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [submittingPayout, setSubmittingPayout] = useState(false);
  const [requestingReview, setRequestingReview] = useState(false);

  const [saving, setSaving] = useState(false);
  const [togglingKey, setTogglingKey] = useState<ToolKey | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [payoutMessage, setPayoutMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    const unsubProfile = subscribeMonetizationProfile(currentUser.uid, (data) => {
      setMonetization(data);
      if (data) {
        setStarsEnabled(data.starsEnabled);
        setReelsAdsEnabled(data.reelsAdsEnabled);
        setInStreamAdsEnabled(data.inStreamAdsEnabled);
        setBonusEnabled(data.bonusEnabled);
        setSubscriptionsEnabled(data.subscriptionsEnabled);
        setPayoutMethod(data.payoutMethod);
        setCurrency(data.currency);
        setBankOrProvider(data.bankOrProvider);
        setAccountName(data.accountName || currentUser.displayName);
        setAccountNumber(data.accountNumber);
      }
      setLoading(false);
    });

    const unsubPayouts = subscribeUserPayoutRequests(currentUser.uid, setPayoutRequests);
    return () => {
      unsubProfile();
      unsubPayouts();
    };
  }, [currentUser.uid, currentUser.displayName]);

  const isAdminApproved = Boolean(
    monetization?.adminApproved || currentUser.monetizationApproved
  );
  const approvalRequested = Boolean(monetization?.approvalRequested);

  const metrics = useMemo(() => {
    const myPosts = posts.filter((p) => p.authorId === currentUser.uid);
    const myStories = stories.filter((s) => s.authorId === currentUser.uid);
    const acceptedFriends = friendships.filter((f) => f.status === 'accepted').length;
    const totalLikes = myPosts.reduce((sum, p) => sum + (p.likesCount || 0), 0);
    const totalComments = myPosts.reduce((sum, p) => sum + (p.commentsCount || 0), 0);
    const totalShares = myPosts.reduce((sum, p) => sum + (p.sharesCount || 0), 0);
    const totalStars = myPosts.reduce((sum, p) => sum + (p.starsCount || 0), 0);
    const totalEngagement = totalLikes + totalComments + totalShares;
    const videoPostsCount = myPosts.filter((p) => Boolean(p.videoUrl)).length;

    return {
      postsCount: myPosts.length,
      storiesCount: myStories.length,
      videoPostsCount,
      friendsCount: acceptedFriends,
      totalLikes,
      totalComments,
      totalShares,
      totalStars,
      totalEngagement,
    };
  }, [posts, stories, friendships, currentUser.uid]);

  const activeProgramsCount = [
    starsEnabled,
    reelsAdsEnabled,
    inStreamAdsEnabled,
    bonusEnabled,
    subscriptionsEnabled,
  ].filter(Boolean).length;

  interface ProgramCriterion {
    label: string;
    current: number;
    target: number;
  }

  interface ProgramConfig {
    key: ToolKey;
    stage: number;
    title: string;
    description: string;
    icon: typeof Star;
    accent: string;
    enabled: boolean;
    criteria: ProgramCriterion[];
    nextTierHint?: string;
  }

  const programs: ProgramConfig[] = [
    {
      key: 'starsEnabled',
      stage: 1,
      title: t.starsTitle,
      description: t.starsDesc,
      icon: Star,
      accent: 'text-amber-600 dark:text-amber-400 bg-amber-500/12',
      enabled: starsEnabled,
      criteria: [
        { label: t.criteriaPostsLabel, current: metrics.postsCount, target: 15 },
        { label: t.criteriaFriendsLabel, current: metrics.friendsCount, target: 10 },
        { label: t.criteriaEngagementLabel, current: metrics.totalEngagement, target: 500 },
      ],
    },
    {
      key: 'reelsAdsEnabled',
      stage: 2,
      title: t.reelsAdsTitle,
      description: t.reelsAdsDesc,
      icon: Film,
      accent: 'text-rose-600 dark:text-rose-400 bg-rose-500/12',
      enabled: reelsAdsEnabled,
      criteria: [
        { label: t.criteriaPostsLabel, current: metrics.postsCount, target: 25 },
        {
          label: t.criteriaVideosStoriesLabel,
          current: metrics.videoPostsCount + metrics.storiesCount,
          target: 10,
        },
        { label: t.criteriaEngagementLabel, current: metrics.totalEngagement, target: 2000 },
        { label: t.criteriaFriendsLabel, current: metrics.friendsCount, target: 15 },
      ],
    },
    {
      key: 'bonusEnabled',
      stage: 3,
      title: t.bonusTitle,
      description: t.bonusDesc,
      icon: Sparkles,
      accent: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/12',
      enabled: bonusEnabled,
      criteria: [
        { label: t.criteriaPostsLabel, current: metrics.postsCount, target: 35 },
        { label: t.criteriaEngagementLabel, current: metrics.totalEngagement, target: 5000 },
        { label: t.criteriaFriendsLabel, current: metrics.friendsCount, target: 25 },
      ],
      nextTierHint:
        metrics.postsCount >= 75 && metrics.totalEngagement >= 25000 && metrics.friendsCount >= 50
          ? `${t.eliteTierLabel}: ${metrics.postsCount}/150 ${t.criteriaPostsLabel} · ${metrics.totalEngagement.toLocaleString()}/75,000 ${t.criteriaEngagementLabel}`
          : `${t.tier2BonusLabel}: ${metrics.postsCount}/75 ${t.criteriaPostsLabel} · ${metrics.totalEngagement.toLocaleString()}/25,000 ${t.criteriaEngagementLabel} · ${metrics.friendsCount}/50 ${t.criteriaFriendsLabel}`,
    },
    {
      key: 'inStreamAdsEnabled',
      stage: 4,
      title: t.inStreamAdsTitle,
      description: t.inStreamAdsDesc,
      icon: Video,
      accent: 'text-[#1877F2] bg-[#1877F2]/12',
      enabled: inStreamAdsEnabled,
      criteria: [
        { label: t.criteriaPostsLabel, current: metrics.postsCount, target: 50 },
        { label: t.criteriaVideoPostsLabel, current: metrics.videoPostsCount, target: 15 },
        { label: t.criteriaEngagementLabel, current: metrics.totalEngagement, target: 12000 },
        { label: t.criteriaFriendsLabel, current: metrics.friendsCount, target: 35 },
      ],
    },
    {
      key: 'subscriptionsEnabled',
      stage: 5,
      title: t.subscriptionsTitle,
      description: t.subscriptionsDesc,
      icon: Crown,
      accent: 'text-purple-600 dark:text-purple-400 bg-purple-500/12',
      enabled: subscriptionsEnabled,
      criteria: [
        { label: t.criteriaPostsLabel, current: metrics.postsCount, target: 80 },
        { label: t.criteriaEngagementLabel, current: metrics.totalEngagement, target: 30000 },
        { label: t.criteriaFriendsLabel, current: metrics.friendsCount, target: 60 },
      ],
    },
  ];

  const eligibleStagesCount = programs.filter((p) =>
    p.criteria.every((c) => c.current >= c.target)
  ).length;

  const creatorTier = useMemo(() => {
    if (eligibleStagesCount >= 5) {
      return {
        label: t.levelPartner,
        multiplier: 2.0,
        nextTarget: `${t.eliteTierLabel}: 150 ${t.criteriaPostsLabel} · 75,000 ${t.criteriaEngagementLabel}`,
      };
    }
    if (eligibleStagesCount >= 3) {
      return {
        label: t.levelPro,
        multiplier: 1.5,
        nextTarget: `80 ${t.criteriaPostsLabel} · 30,000 ${t.criteriaEngagementLabel} · 60 ${t.criteriaFriendsLabel}`,
      };
    }
    if (eligibleStagesCount >= 1) {
      return {
        label: t.levelPublisher,
        multiplier: 1.25,
        nextTarget: `35 ${t.criteriaPostsLabel} · 5,000 ${t.criteriaEngagementLabel} · 25 ${t.criteriaFriendsLabel}`,
      };
    }
    return {
      label: t.levelRising,
      multiplier: 1.0,
      nextTarget: `15 ${t.criteriaPostsLabel} · 500 ${t.criteriaEngagementLabel} · 10 ${t.criteriaFriendsLabel}`,
    };
  }, [eligibleStagesCount, t]);

  const financials = useMemo(() => {
    const starsEarnedNgn = metrics.totalStars * NGN_PER_STAR;
    const engagementBaseNgn =
      activeProgramsCount === 0
        ? 0
        : Math.round(
            (metrics.totalEngagement * 18 +
              metrics.postsCount * 150 +
              metrics.storiesCount * 100 +
              metrics.friendsCount * 80) *
              (activeProgramsCount * 0.3) *
              creatorTier.multiplier
          );
    const totalEarnedNgn = starsEarnedNgn + engagementBaseNgn;

    const lockedOrPaidNgn = payoutRequests.reduce((sum, req) => {
      if (req.status === 'rejected') return sum;
      const ngnVal = req.currency === 'USD' ? req.amount * NGN_PER_USD : req.amount;
      return sum + ngnVal;
    }, 0);

    const availableNgn = Math.max(0, totalEarnedNgn - lockedOrPaidNgn);

    const convert = (ngnVal: number) =>
      currency === 'USD' ? Number((ngnVal / NGN_PER_USD).toFixed(2)) : Math.round(ngnVal);

    return {
      totalEarned: convert(totalEarnedNgn),
      starsRevenue: convert(starsEarnedNgn),
      lockedOrPaid: convert(lockedOrPaidNgn),
      availableBalance: convert(availableNgn),
    };
  }, [activeProgramsCount, metrics, payoutRequests, currency, creatorTier.multiplier]);

  const formatMoney = (amount: number, targetCurrency: PayoutCurrency = currency) => {
    try {
      return new Intl.NumberFormat(targetCurrency === 'NGN' ? 'en-NG' : 'en-US', {
        style: 'currency',
        currency: targetCurrency,
        maximumFractionDigits: targetCurrency === 'NGN' ? 0 : 2,
      }).format(amount);
    } catch {
      return `${targetCurrency === 'NGN' ? '₦' : '$'}${amount.toLocaleString()}`;
    }
  };

  const minPayoutAmount = currency === 'NGN' ? 5000 : 5;
  const hasSavedAccount = Boolean(
    monetization?.bankOrProvider?.trim() &&
      monetization?.accountName?.trim() &&
      monetization?.accountNumber?.trim()
  );

  const persistState = async (overrides?: Partial<Record<ToolKey, boolean>>) => {
    await saveMonetizationProfile(currentUser.uid, {
      starsEnabled: overrides?.starsEnabled ?? starsEnabled,
      reelsAdsEnabled: overrides?.reelsAdsEnabled ?? reelsAdsEnabled,
      inStreamAdsEnabled: overrides?.inStreamAdsEnabled ?? inStreamAdsEnabled,
      bonusEnabled: overrides?.bonusEnabled ?? bonusEnabled,
      subscriptionsEnabled: overrides?.subscriptionsEnabled ?? subscriptionsEnabled,
      payoutMethod,
      bankOrProvider,
      accountName,
      accountNumber,
      currency,
    });
  };

  const handleToggleProgram = async (
    key: ToolKey,
    currentVal: boolean,
    canEnable: boolean
  ) => {
    if (togglingKey || saving) return;
    const nextVal = !currentVal;
    if (nextVal && !canEnable) {
      setErrorMessage(t.completeMilestonesHint);
      return;
    }
    setErrorMessage(null);
    setSaveMessage(null);
    setTogglingKey(key);

    if (key === 'starsEnabled') setStarsEnabled(nextVal);
    if (key === 'reelsAdsEnabled') setReelsAdsEnabled(nextVal);
    if (key === 'inStreamAdsEnabled') setInStreamAdsEnabled(nextVal);
    if (key === 'bonusEnabled') setBonusEnabled(nextVal);
    if (key === 'subscriptionsEnabled') setSubscriptionsEnabled(nextVal);

    try {
      await persistState({ [key]: nextVal });
    } catch (err) {
      if (key === 'starsEnabled') setStarsEnabled(currentVal);
      if (key === 'reelsAdsEnabled') setReelsAdsEnabled(currentVal);
      if (key === 'inStreamAdsEnabled') setInStreamAdsEnabled(currentVal);
      if (key === 'bonusEnabled') setBonusEnabled(currentVal);
      if (key === 'subscriptionsEnabled') setSubscriptionsEnabled(currentVal);
      setErrorMessage(err instanceof Error ? err.message : 'Unable to save program setting.');
    } finally {
      setTogglingKey(null);
    }
  };

  const handleRequestReview = async () => {
    if (requestingReview || isAdminApproved) return;
    setErrorMessage(null);
    setSaveMessage(null);
    setRequestingReview(true);
    try {
      await requestMonetizationReview(currentUser.uid, currentUser.displayName);
      setSaveMessage(t.reviewRequestedStatus);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to request review.');
    } finally {
      setRequestingReview(false);
    }
  };

  const handleSavePayout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setErrorMessage(null);
    setSaveMessage(null);
    setSaving(true);
    try {
      await persistState();
      setSaveMessage(t.payoutSavedMsg);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to save payout details.');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitPayoutRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingPayout) return;
    setErrorMessage(null);
    setPayoutMessage(null);

    if (!hasSavedAccount || !monetization) {
      setErrorMessage(t.payoutNeedAccountErr);
      return;
    }

    const parsed = Number(withdrawAmount);
    if (!Number.isFinite(parsed) || parsed < minPayoutAmount) {
      setErrorMessage(t.payoutMinErr);
      return;
    }
    if (parsed > financials.availableBalance) {
      setErrorMessage(t.payoutInsufficientErr);
      return;
    }

    setSubmittingPayout(true);
    try {
      await createPayoutRequest(currentUser, {
        amount: parsed,
        currency,
        payoutMethod: monetization.payoutMethod,
        bankOrProvider: monetization.bankOrProvider,
        accountName: monetization.accountName,
        accountNumber: monetization.accountNumber,
      });
      setWithdrawAmount('');
      setPayoutMessage(t.payoutSubmittedMsg);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to submit payout request.');
    } finally {
      setSubmittingPayout(false);
    }
  };


  const getStatusDisplay = (status: PayoutRequest['status']) => {
    if (status === 'paid') {
      return {
        label: t.payoutStatusPaid,
        icon: CheckCircle2,
        color: 'text-emerald-600 dark:text-emerald-400',
      };
    }
    if (status === 'approved') {
      return {
        label: t.payoutStatusApproved,
        icon: ShieldCheck,
        color: 'text-[#1877F2]',
      };
    }
    if (status === 'rejected') {
      return {
        label: t.payoutStatusRejected,
        icon: XCircle,
        color: 'text-red-600 dark:text-red-400',
      };
    }
    return {
      label: t.payoutStatusPending,
      icon: Clock,
      color: 'text-amber-600 dark:text-amber-400',
    };
  };

  return (
    <div className="max-w-[960px] mx-auto space-y-5 pb-6">
      {/* Header & Financial KPI Strip */}
      <div className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {canGoBack && (
              <button
                type="button"
                onClick={onBack}
                aria-label={t.backToList}
                className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div className="w-11 h-11 rounded-2xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <BadgeDollarSign className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display font-extrabold text-xl sm:text-2xl text-slate-900 dark:text-white tracking-tight truncate">
                {t.monetizeTitle}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {t.monetizeSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shrink-0">
            <Avatar src={currentUser.avatarUrl} name={currentUser.displayName} size="xs" />
            <span className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-1">
              <span>{currentUser.displayName}</span>
              <VerifiedBadge verified={currentUser.isVerified} label={t.verifiedAccount} />
            </span>
          </div>
        </div>

        {/* 4-Column Financial KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-xl bg-gradient-to-br from-emerald-500/12 to-teal-500/5 border border-emerald-500/20 p-4 space-y-1">
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 uppercase tracking-wide flex items-center gap-1.5">
              <Wallet className="w-3.5 h-3.5" />
              <span>{t.availableBalanceLabel}</span>
            </p>
            <p className="font-display font-extrabold text-2xl text-slate-900 dark:text-white tabular-nums">
              {formatMoney(financials.availableBalance)}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {t.estimatedEarnings}: {formatMoney(financials.totalEarned)}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-4 space-y-1">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
              {t.totalPaidPendingLabel}
            </p>
            <p className="font-display font-extrabold text-2xl text-slate-900 dark:text-white tabular-nums">
              {formatMoney(financials.lockedOrPaid)}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {payoutRequests.length} {t.payoutHistoryTitle.toLowerCase()}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-4 space-y-1">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
              <span>{t.starsRevenueLabel}</span>
            </p>
            <p className="font-display font-extrabold text-2xl text-slate-900 dark:text-white tabular-nums">
              {metrics.totalStars.toLocaleString()}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {formatMoney(financials.starsRevenue)} · {metrics.totalEngagement.toLocaleString()} {t.criteriaEngagementLabel}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-4 space-y-1">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-[#1877F2]" />
              <span>{t.activeToolsLabel}</span>
            </p>
            <p className="font-display font-extrabold text-2xl text-slate-900 dark:text-white tabular-nums">
              {activeProgramsCount} / 5
            </p>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {isAdminApproved
                ? t.adminApprovedStatus
                : approvalRequested
                  ? t.reviewRequestedStatus
                  : `${metrics.postsCount} ${t.criteriaPostsLabel} · ${metrics.friendsCount} ${t.criteriaFriendsLabel}`}
            </p>
          </div>
        </div>
      </div>

      {/* Global Inline Banners */}
      {errorMessage && (
        <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-xs font-medium text-red-700 dark:text-red-300">
          {errorMessage}
        </div>
      )}
      {saveMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{saveMessage}</span>
        </div>
      )}

      {/* Monetization Programs with Facebook-Style Strict Criteria + Creator Levels */}
      <section className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                {t.monetizeToolsHeading}
              </h2>
              {loading && <Loader2 className="w-4 h-4 animate-spin text-[#1877F2]" />}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isAdminApproved ? t.adminApprovedStatus : t.allCriteriaRequiredHint}
            </p>
          </div>

          {!isAdminApproved && (
            <button
              type="button"
              disabled={approvalRequested || requestingReview}
              onClick={handleRequestReview}
              className={`px-4 py-2 min-h-[44px] rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:cursor-default ${
                approvalRequested
                  ? 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                  : 'border border-[#1877F2] text-[#1877F2] hover:bg-[#1877F2]/10'
              }`}
            >
              {requestingReview ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ShieldCheck className="w-4 h-4" />
              )}
              <span>
                {approvalRequested ? t.reviewRequestedStatus : t.requestReviewBtn}
              </span>
            </button>
          )}
        </div>

        {/* Creator Level Progression Banner */}
        <div className="rounded-xl bg-gradient-to-r from-[#1877F2]/10 via-indigo-500/8 to-emerald-500/10 border border-[#1877F2]/25 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#1877F2]">
              {t.creatorLevelLabel}
            </p>
            <p className="font-display font-extrabold text-base sm:text-lg text-slate-900 dark:text-white">
              {creatorTier.label}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
              {t.nextHarderStageLabel}: {creatorTier.nextTarget}
            </p>
          </div>
          <div className="shrink-0 text-left sm:text-right">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t.bonusMultiplierLabel}
            </p>
            <p className="font-display font-extrabold text-xl text-emerald-600 dark:text-emerald-400 tabular-nums">
              {creatorTier.multiplier.toFixed(2)}x
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {programs.map((item) => {
            const Icon = item.icon;
            const busy = togglingKey === item.key;
            const isEligible = item.criteria.every((c) => c.current >= c.target);
            const rawPct = Math.round(
              (item.criteria.reduce((acc, c) => acc + Math.min(1, c.current / c.target), 0) /
                item.criteria.length) *
                100
            );
            const progressPct = isEligible ? 100 : Math.min(99, rawPct);
            const canEnable = isEligible || isAdminApproved;
            const locked = !item.enabled && !canEnable;

            return (
              <div
                key={item.key}
                className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/60 dark:bg-slate-900/40"
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${item.accent}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="text-xs font-bold text-slate-500 dark:text-slate-400 tabular-nums">
                        #{item.stage}
                      </span>
                      <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                        {item.title}
                      </h3>
                      <span aria-hidden="true" className="text-slate-400">·</span>
                      <span
                        className={`text-xs font-bold ${
                          item.enabled
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : canEnable
                              ? 'text-[#1877F2]'
                              : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {item.enabled
                          ? t.activeLabel
                          : isEligible
                            ? t.eligibleLabel
                            : isAdminApproved
                              ? t.adminApprovedStatus
                              : t.inProgressLabel}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-snug">
                      {item.description}
                    </p>

                    {/* Overall Progress Bar */}
                    <div className="space-y-1">
                      <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            item.enabled || isEligible ? 'bg-emerald-500' : 'bg-[#1877F2]'
                          }`}
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>

                      {/* Strict Per-Criterion Checklist */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                        {item.criteria.map((crit) => {
                          const met = crit.current >= crit.target;
                          return (
                            <div
                              key={crit.label}
                              className={`flex items-center justify-between gap-2 text-xs px-2.5 py-1.5 rounded-lg border tabular-nums ${
                                met
                                  ? 'bg-emerald-500/8 border-emerald-500/25 text-emerald-700 dark:text-emerald-300 font-semibold'
                                  : 'bg-white dark:bg-slate-900/70 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                              }`}
                            >
                              <span className="inline-flex items-center gap-1.5 truncate">
                                <CheckCircle2
                                  className={`w-3.5 h-3.5 shrink-0 ${
                                    met ? 'text-emerald-500' : 'text-slate-300 dark:text-slate-600'
                                  }`}
                                />
                                <span className="truncate">{crit.label}</span>
                              </span>
                              <span className="shrink-0 font-bold">
                                {crit.current.toLocaleString()}/{crit.target.toLocaleString()}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      {item.nextTierHint && (isEligible || item.enabled) && (
                        <p className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 pt-0.5 tabular-nums">
                          {item.nextTierHint}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={busy || saving || locked}
                  onClick={() => handleToggleProgram(item.key, item.enabled, canEnable)}
                  className={`px-4 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold transition-colors shrink-0 inline-flex items-center justify-center gap-1.5 ${
                    locked
                      ? 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 cursor-not-allowed'
                      : item.enabled
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer disabled:opacity-60'
                        : 'bg-[#1877F2] hover:bg-[#166FE5] text-white cursor-pointer disabled:opacity-60'
                  }`}
                >
                  {busy ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : locked ? (
                    <Lock className="w-4 h-4" />
                  ) : item.enabled ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : null}
                  <span>
                    {locked
                      ? t.lockedUntilEligible
                      : item.enabled
                        ? t.disableToolBtn
                        : t.enableToolBtn}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Payout Request Card + Payout Account Setup */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Request Payout */}
        <section className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                {t.requestPayoutTitle}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 tabular-nums">
                {t.availableBalanceLabel}: {formatMoney(financials.availableBalance)}
              </p>
            </div>
          </div>

          {payoutMessage && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{payoutMessage}</span>
            </div>
          )}

          <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-3.5 text-xs space-y-1">
            <p className="font-semibold text-slate-700 dark:text-slate-200">
              {hasSavedAccount && monetization
                ? `${monetization.payoutMethod.toUpperCase()} · ${monetization.bankOrProvider}`
                : t.payoutNeedAccountErr}
            </p>
            {hasSavedAccount && monetization && (
              <p className="text-slate-500 dark:text-slate-400 tabular-nums">
                {monetization.accountName} · {monetization.accountNumber}
              </p>
            )}
          </div>

          <form onSubmit={handleSubmitPayoutRequest} className="space-y-3.5">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {t.withdrawAmountLabel} ({currency})
                </label>
                {financials.availableBalance >= minPayoutAmount && (
                  <button
                    type="button"
                    onClick={() => setWithdrawAmount(String(financials.availableBalance))}
                    className="text-xs font-semibold text-[#1877F2] hover:underline cursor-pointer tabular-nums"
                  >
                    Max ({formatMoney(financials.availableBalance)})
                  </button>
                )}
              </div>
              <input
                type="number"
                min={minPayoutAmount}
                step={currency === 'USD' ? '0.01' : '1'}
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                placeholder={currency === 'NGN' ? '5000' : '5.00'}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2] tabular-nums"
              />
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                {t.payoutMinErr}
              </p>
            </div>

            <button
              type="submit"
              disabled={submittingPayout || !hasSavedAccount}
              className="w-full px-5 py-2.5 min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {submittingPayout && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{t.submitPayoutBtn}</span>
            </button>
          </form>
        </section>

        {/* Payout Account Setup */}
        <section className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#1877F2]/10 text-[#1877F2] flex items-center justify-center shrink-0">
              <Landmark className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                {t.payoutSetupTitle}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {t.payoutSetupSubtitle}
              </p>
            </div>
          </div>

          <form onSubmit={handleSavePayout} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  {t.payoutMethodLabel}
                </label>
                <select
                  value={payoutMethod}
                  onChange={(e) => setPayoutMethod(e.target.value as PayoutMethodType)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                >
                  <option value="bank">Bank Transfer</option>
                  <option value="opay">OPay Wallet</option>
                  <option value="palmpay">PalmPay Wallet</option>
                  <option value="paypal">PayPal</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  {t.payoutCurrencyLabel}
                </label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as PayoutCurrency)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                >
                  <option value="NGN">NGN (₦ Nigerian Naira)</option>
                  <option value="USD">USD ($ US Dollar)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                {t.payoutProviderLabel}
              </label>
              <input
                type="text"
                value={bankOrProvider}
                onChange={(e) => setBankOrProvider(e.target.value)}
                maxLength={SCHEMA_LIMITS.PAYOUT_PROVIDER_MAX}
                placeholder="e.g. Access Bank, OPay"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  {t.payoutAccountNameLabel}
                </label>
                <input
                  type="text"
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  maxLength={SCHEMA_LIMITS.PAYOUT_ACCOUNT_NAME_MAX}
                  placeholder={currentUser.displayName}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  {t.payoutAccountNumberLabel}
                </label>
                <input
                  type="text"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  maxLength={SCHEMA_LIMITS.PAYOUT_ACCOUNT_NUMBER_MAX}
                  placeholder="0123456789 / email"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full px-5 py-2.5 min-h-[44px] rounded-xl bg-[#1877F2] hover:bg-[#166FE5] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{t.savePayoutBtn}</span>
            </button>
          </form>
        </section>
      </div>

      {/* Payout Requests History */}
      <section className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
          <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">
            {t.payoutHistoryTitle} (<span className="tabular-nums">{payoutRequests.length}</span>)
          </h2>
        </div>

        {payoutRequests.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            {t.noPayoutsYet}
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {payoutRequests.map((req) => {
              const statusUi = getStatusDisplay(req.status);
              const StatusIcon = statusUi.icon;
              return (
                <div
                  key={req.id}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 text-sm">
                      <span className="font-display font-bold text-slate-900 dark:text-white tabular-nums">
                        {formatMoney(req.amount, req.currency)}
                      </span>
                      <span aria-hidden="true" className="text-slate-400">·</span>
                      <span className="text-slate-600 dark:text-slate-300 truncate">
                        {req.payoutMethod.toUpperCase()} · {req.bankOrProvider} ({req.accountNumber})
                      </span>
                    </div>
                    {req.adminNote && (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {req.adminNote}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-3 shrink-0 text-xs">
                    <span className={`font-bold inline-flex items-center gap-1 ${statusUi.color}`}>
                      <StatusIcon className="w-3.5 h-3.5" />
                      <span>{statusUi.label}</span>
                    </span>
                    <span aria-hidden="true" className="text-slate-400">·</span>
                    <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                      {formatRelativeTime(req.createdAt, language)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
