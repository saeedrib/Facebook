import { useEffect, useMemo, useState } from 'react';
import {
  BadgeDollarSign,
  Check,
  CheckCircle2,
  Clock,
  Edit3,
  Eye,
  EyeOff,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  User as UserIcon,
  Wallet,
  XCircle,
} from 'lucide-react';
import {
  adminSetMonetizationApproval,
  clearStarterCommunityPosts,
  deletePost,
  publishStarterCommunityPosts,
  reviewPayoutRequest,
  setProfileVerified,
  setProfileVisibility,
  subscribeAllMonetizationProfilesForAdmin,
  subscribeAllPayoutRequestsForAdmin,
  subscribeAllProfilesForAdmin,
  subscribeAllUserPrivatesForAdmin,
  updatePost,
} from '../lib/firestoreService';
import { COMMUNITY_SEED_ENTRIES } from '../lib/communitySeed';
import { TRANSLATIONS } from '../lib/i18n';
import { formatRelativeTime } from '../lib/timeFormat';
import {
  SCHEMA_LIMITS,
  type LanguageCode,
  type MonetizationProfile,
  type PayoutCurrency,
  type PayoutRequest,
  type PayoutRequestStatus,
  type Post,
  type PostVisibility,
  type PublicProfile,
  type Story,
  type UserPrivate,
} from '../types';
import { Avatar, VerifiedBadge } from './MediaPrimitives';

interface AdminDashboardProps {
  currentUser: PublicProfile;
  posts: Post[];
  stories: Story[];
  pagesCount: number;
  groupsCount: number;
  language: LanguageCode;
  onOpenProfile: (uid: string) => void;
}

export function AdminDashboard({
  currentUser,
  posts,
  stories,
  pagesCount,
  groupsCount,
  language,
  onOpenProfile,
}: AdminDashboardProps) {
  const t = TRANSLATIONS[language];
  const [allProfiles, setAllProfiles] = useState<PublicProfile[]>([]);
  const [allPrivates, setAllPrivates] = useState<UserPrivate[]>([]);
  const [allMonetizations, setAllMonetizations] = useState<MonetizationProfile[]>([]);
  const [allPayoutRequests, setAllPayoutRequests] = useState<PayoutRequest[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [memberSearch, setMemberSearch] = useState('');
  const [memberFilter, setMemberFilter] = useState<'real' | 'all' | 'verified'>('real');
  const [payoutFilter, setPayoutFilter] = useState<'all' | PayoutRequestStatus>('all');
  const [payoutNotes, setPayoutNotes] = useState<Record<string, string>>({});
  const [payoutBusyId, setPayoutBusyId] = useState<string | null>(null);
  const [approvalBusyUid, setApprovalBusyUid] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editPostContent, setEditPostContent] = useState('');
  const [editPostLikes, setEditPostLikes] = useState('0');
  const [editPostVisibility, setEditPostVisibility] = useState<PostVisibility>('public');
  const [savingPostEdit, setSavingPostEdit] = useState(false);
  const [verifyBusyUid, setVerifyBusyUid] = useState<string | null>(null);
  const [seedBusy, setSeedBusy] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  useEffect(() => {
    let profilesReady = false;
    let privatesReady = false;

    const unsubProfiles = subscribeAllProfilesForAdmin((list) => {
      setAllProfiles(list);
      profilesReady = true;
      if (privatesReady) setLoaded(true);
    });

    const unsubPrivates = subscribeAllUserPrivatesForAdmin((list) => {
      setAllPrivates(list);
      privatesReady = true;
      if (profilesReady) setLoaded(true);
    });

    const unsubMonetize = subscribeAllMonetizationProfilesForAdmin(setAllMonetizations);
    const unsubPayouts = subscribeAllPayoutRequestsForAdmin(setAllPayoutRequests);

    return () => {
      unsubProfiles();
      unsubPrivates();
      unsubMonetize();
      unsubPayouts();
    };
  }, []);

  const privateByUid = useMemo(() => {
    return new Map(allPrivates.map((p) => [p.uid, p]));
  }, [allPrivates]);

  const profileMap = useMemo(() => {
    return new Map(allProfiles.map((p) => [p.uid, p]));
  }, [allProfiles]);

  const monetizeByUid = useMemo(() => {
    return new Map(allMonetizations.map((m) => [m.uid, m]));
  }, [allMonetizations]);

  const postCountByUid = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of posts) {
      counts.set(p.authorId, (counts.get(p.authorId) ?? 0) + 1);
    }
    return counts;
  }, [posts]);

  const starsCountByUid = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of posts) {
      if ((p.starsCount || 0) > 0) {
        counts.set(p.authorId, (counts.get(p.authorId) ?? 0) + (p.starsCount || 0));
      }
    }
    return counts;
  }, [posts]);

  const realProfiles = useMemo(
    () => allProfiles.filter((p) => !p.uid.startsWith('seed_author_')),
    [allProfiles]
  );

  const creatorMonetizeQueue = useMemo(() => {
    return realProfiles
      .map((member) => {
        const m = monetizeByUid.get(member.uid);
        const approved = Boolean(m?.adminApproved || member.monetizationApproved);
        const requested = Boolean(m?.approvalRequested) && !approved;
        const postsTotal = postCountByUid.get(member.uid) ?? 0;
        const starsTotal = starsCountByUid.get(member.uid) ?? 0;
        return {
          member,
          monetization: m,
          approved,
          requested,
          postsTotal,
          starsTotal,
        };
      })
      .filter((item) => item.requested || item.approved || item.monetization || item.postsTotal > 0)
      .sort((a, b) => {
        if (a.requested !== b.requested) return a.requested ? -1 : 1;
        if (a.approved !== b.approved) return a.approved ? -1 : 1;
        return b.postsTotal - a.postsTotal;
      });
  }, [realProfiles, monetizeByUid, postCountByUid, starsCountByUid]);

  const pendingPayoutCount = useMemo(
    () => allPayoutRequests.filter((r) => r.status === 'pending').length,
    [allPayoutRequests]
  );

  const filteredPayoutRequests = useMemo(() => {
    const list =
      payoutFilter === 'all'
        ? [...allPayoutRequests]
        : allPayoutRequests.filter((r) => r.status === payoutFilter);
    const rank: Record<PayoutRequestStatus, number> = {
      pending: 0,
      approved: 1,
      paid: 2,
      rejected: 3,
    };
    list.sort((a, b) => {
      if (payoutFilter === 'all' && rank[a.status] !== rank[b.status]) {
        return rank[a.status] - rank[b.status];
      }
      return (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0);
    });
    return list;
  }, [allPayoutRequests, payoutFilter]);

  const formatMoney = (amount: number, currency: PayoutCurrency) => {
    try {
      return new Intl.NumberFormat(currency === 'NGN' ? 'en-NG' : 'en-US', {
        style: 'currency',
        currency,
        maximumFractionDigits: currency === 'NGN' ? 0 : 2,
      }).format(amount);
    } catch {
      return `${currency === 'NGN' ? '₦' : '$'}${amount.toLocaleString()}`;
    }
  };

  const seededPostsCount = useMemo(
    () => posts.filter((p) => p.id.startsWith('seed_post_')).length,
    [posts]
  );

  const verifiedCount = useMemo(
    () => allProfiles.filter((p) => Boolean(p.isVerified)).length,
    [allProfiles]
  );

  const newTodayCount = useMemo(() => {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const cutoff = startOfToday.getTime();
    return realProfiles.filter((p) => (p.createdAt?.toMillis() ?? 0) >= cutoff).length;
  }, [realProfiles]);

  const filteredMembers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    const base =
      memberFilter === 'real'
        ? realProfiles
        : memberFilter === 'verified'
          ? allProfiles.filter((p) => Boolean(p.isVerified))
          : allProfiles;
    if (!q) return base;
    return base.filter((p) => {
      const priv = privateByUid.get(p.uid);
      return (
        p.displayName.toLowerCase().includes(q) ||
        p.handle.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        (priv?.phoneNumber.toLowerCase().includes(q) ?? false) ||
        (priv?.email.toLowerCase().includes(q) ?? false)
      );
    });
  }, [allProfiles, realProfiles, memberFilter, privateByUid, memberSearch]);

  const formatGenderLabel = (gender?: PublicProfile['gender']) => {
    if (gender === 'male') return t.genderMale;
    if (gender === 'female') return t.genderFemale;
    if (gender === 'other') return t.genderOther;
    return '—';
  };

  const formatJoinedDate = (p: PublicProfile) => {
    if (!p.createdAt) return t.justNow;
    const localeMap: Record<LanguageCode, string> = {
      en: 'en-US',
      ha: 'en-NG',
      yo: 'en-NG',
      ig: 'en-NG',
      hi: 'hi-IN',
      fr: 'fr-FR',
      es: 'es-ES',
      pt: 'pt-PT',
    };
    return p.createdAt.toDate().toLocaleString(localeMap[language] || 'en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="max-w-[1280px] mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            {t.adminTitle}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {t.adminSubtitle}
          </p>
        </div>
      </div>

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-1">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.totalMembers}
          </p>
          <p className="font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {realProfiles.length}
          </p>
        </div>

        <div className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-1">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.newToday}
          </p>
          <p className="font-display text-2xl font-bold text-[#1877F2] tabular-nums">
            {newTodayCount}
          </p>
        </div>

        <div className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-1">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.totalPosts}
          </p>
          <p className="font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {posts.length}
          </p>
        </div>

        <div className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-1">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.navPages} · {t.navGroups} · {t.totalStories}
          </p>
          <p className="font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {pagesCount} · {groupsCount} · {stories.length}
          </p>
        </div>
      </div>

      {/* Community Starter Feed (Diverse & Hausa News Posts) */}
      <section className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#0866FF]" />
            <span>Community Starter Posts ({COMMUNITY_SEED_ENTRIES.length} Diverse Authors)</span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {seededPostsCount >= COMMUNITY_SEED_ENTRIES.length
              ? `${seededPostsCount} starter community posts (including NELFUND Hausa & Politics updates) are live on the Home feed.`
              : `Publish ${COMMUNITY_SEED_ENTRIES.length} varied posts (including NELFUND Hausa & Nigerian Politics with photos, 1K–2K likes & comments).`}
          </p>
          {actionNotice && (
            <p className="text-xs font-semibold text-[#0866FF]">{actionNotice}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {seededPostsCount < COMMUNITY_SEED_ENTRIES.length && (
            <button
              type="button"
              disabled={seedBusy}
              onClick={async () => {
                setSeedBusy(true);
                setActionNotice(null);
                try {
                  const created = await publishStarterCommunityPosts(currentUser.uid);
                  setActionNotice(
                    created > 0
                      ? `Published ${created} community posts successfully.`
                      : `All ${COMMUNITY_SEED_ENTRIES.length} starter posts are already live.`
                  );
                } catch (err) {
                  setActionNotice(
                    err instanceof Error ? err.message : 'Unable to publish starter posts.'
                  );
                } finally {
                  setSeedBusy(false);
                }
              }}
              className="px-4 py-2 rounded-lg bg-[#0866FF] hover:bg-[#166FE5] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              {seedBusy ? 'Publishing...' : `Publish Missing Posts (${COMMUNITY_SEED_ENTRIES.length - seededPostsCount})`}
            </button>
          )}

          {seededPostsCount > 0 && (
            <button
              type="button"
              disabled={seedBusy}
              onClick={async () => {
                setSeedBusy(true);
                setActionNotice(null);
                try {
                  const removed = await clearStarterCommunityPosts();
                  setActionNotice(`Removed ${removed} starter posts.`);
                } catch (err) {
                  setActionNotice(
                    err instanceof Error ? err.message : 'Unable to clear starter posts.'
                  );
                } finally {
                  setSeedBusy(false);
                }
              }}
              className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-red-300 hover:text-red-600 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer disabled:opacity-60"
            >
              Clear Starter Posts ({seededPostsCount})
            </button>
          )}
        </div>
      </section>

      {/* Creator Monetization Approvals & Payout Requests Queue */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Creator Monetization Approvals */}
        <section className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
            <h2 className="font-display font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <BadgeDollarSign className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>
                {t.adminMonetizeQueueTitle} (<span className="tabular-nums">{creatorMonetizeQueue.length}</span>)
              </span>
            </h2>
          </div>

          {creatorMonetizeQueue.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              {t.noMembersFound}
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[420px] overflow-y-auto">
              {creatorMonetizeQueue.map(({ member, monetization, approved, requested, postsTotal, starsTotal }) => {
                const busy = approvalBusyUid === member.uid;
                return (
                  <div
                    key={member.uid}
                    className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar src={member.avatarUrl} name={member.displayName} size="xs" />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-1.5 text-xs">
                          <span className="font-semibold text-slate-900 dark:text-white truncate">
                            {member.displayName}
                          </span>
                          <VerifiedBadge verified={member.isVerified} label={t.verifiedAccount} />
                          <span aria-hidden="true" className="text-slate-400">·</span>
                          <span
                            className={`font-bold ${
                              approved
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : requested
                                  ? 'text-amber-600 dark:text-amber-400'
                                  : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {approved
                              ? t.monetizeApprovedBadge
                              : requested
                                ? t.monetizePendingBadge
                                : t.inProgressLabel}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums mt-0.5 flex items-center gap-1.5">
                          <span>{postsTotal} {t.criteriaPostsLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-0.5">
                            <Star className="w-3 h-3 text-amber-500 fill-amber-400" />
                            <span>{starsTotal.toLocaleString()} {t.starsCountLabel}</span>
                          </span>
                          {monetization?.starsEnabled && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                                {`${t.sendStarsBtn} ON`}
                              </span>
                            </>
                          )}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={async () => {
                        setApprovalBusyUid(member.uid);
                        setActionNotice(null);
                        try {
                          await adminSetMonetizationApproval(member.uid, !approved);
                          setActionNotice(
                            !approved
                              ? `${member.displayName}: ${t.monetizeApprovedBadge}`
                              : `${member.displayName}: ${t.revokeCreatorBtn}`
                          );
                        } catch (err) {
                          setActionNotice(
                            err instanceof Error ? err.message : 'Unable to update approval.'
                          );
                        } finally {
                          setApprovalBusyUid(null);
                        }
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-60 ${
                        approved
                          ? 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-red-300 hover:text-red-600'
                          : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      }`}
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>{approved ? t.revokeCreatorBtn : t.approveCreatorBtn}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Payout Requests Queue */}
        <section className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <Wallet className="w-4 h-4 text-[#1877F2]" />
              <span>
                {t.adminPayoutsTitle} (<span className="tabular-nums">{pendingPayoutCount}</span>)
              </span>
            </h2>

            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 text-[11px]">
              {(['all', 'pending', 'approved', 'paid', 'rejected'] as const).map((statusKey) => (
                <button
                  key={statusKey}
                  type="button"
                  onClick={() => setPayoutFilter(statusKey)}
                  className={`px-2 py-1 rounded-md font-semibold capitalize cursor-pointer ${
                    payoutFilter === statusKey
                      ? 'bg-white dark:bg-[#181F29] text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {statusKey === 'all'
                    ? 'All'
                    : statusKey === 'pending'
                      ? t.payoutStatusPending
                      : statusKey === 'approved'
                        ? t.payoutStatusApproved
                        : statusKey === 'paid'
                          ? t.payoutStatusPaid
                          : t.payoutStatusRejected}
                </button>
              ))}
            </div>
          </div>

          {filteredPayoutRequests.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              {t.noPayoutsYet}
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[420px] overflow-y-auto">
              {filteredPayoutRequests.map((req) => {
                const busy = payoutBusyId === req.id;
                const canReview = req.status === 'pending' || req.status === 'approved';
                const noteVal = payoutNotes[req.id] ?? req.adminNote ?? '';
                return (
                  <div key={req.id} className="px-5 py-3.5 space-y-2.5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-x-2 text-xs">
                          <span className="font-bold text-slate-900 dark:text-white">
                            {req.creatorName}
                          </span>
                          <span aria-hidden="true" className="text-slate-400">·</span>
                          <span className="font-display font-bold text-sm text-emerald-600 dark:text-emerald-400 tabular-nums">
                            {formatMoney(req.amount, req.currency)}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">
                          {req.payoutMethod.toUpperCase()} · {req.bankOrProvider} · {req.accountName} ({req.accountNumber})
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs shrink-0">
                        {req.status === 'paid' ? (
                          <span className="font-bold text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{t.payoutStatusPaid}</span>
                          </span>
                        ) : req.status === 'approved' ? (
                          <span className="font-bold text-[#1877F2] inline-flex items-center gap-1">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>{t.payoutStatusApproved}</span>
                          </span>
                        ) : req.status === 'rejected' ? (
                          <span className="font-bold text-red-600 dark:text-red-400 inline-flex items-center gap-1">
                            <XCircle className="w-3.5 h-3.5" />
                            <span>{t.payoutStatusRejected}</span>
                          </span>
                        ) : (
                          <span className="font-bold text-amber-600 dark:text-amber-400 inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{t.payoutStatusPending}</span>
                          </span>
                        )}
                        <span aria-hidden="true" className="text-slate-400">·</span>
                        <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                          {formatRelativeTime(req.createdAt, language)}
                        </span>
                      </div>
                    </div>

                    {req.adminNote && !canReview && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {req.adminNote}
                      </p>
                    )}

                    {canReview && (
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                        <input
                          type="text"
                          value={noteVal}
                          onChange={(e) =>
                            setPayoutNotes((prev) => ({ ...prev, [req.id]: e.target.value }))
                          }
                          maxLength={SCHEMA_LIMITS.PAYOUT_NOTE_MAX}
                          placeholder={t.adminNotePlaceholder}
                          className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                        />
                        <div className="flex items-center gap-1.5 shrink-0">
                          {req.status === 'pending' && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={async () => {
                                setPayoutBusyId(req.id);
                                try {
                                  await reviewPayoutRequest(
                                    req.id,
                                    'approved',
                                    currentUser.uid,
                                    noteVal
                                  );
                                } catch (err) {
                                  setActionNotice(
                                    err instanceof Error ? err.message : 'Unable to approve payout.'
                                  );
                                } finally {
                                  setPayoutBusyId(null);
                                }
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                            >
                              {t.approvePayoutBtn}
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={busy}
                            onClick={async () => {
                              setPayoutBusyId(req.id);
                              try {
                                await reviewPayoutRequest(
                                  req.id,
                                  'paid',
                                  currentUser.uid,
                                  noteVal
                                );
                              } catch (err) {
                                setActionNotice(
                                  err instanceof Error ? err.message : 'Unable to mark payout paid.'
                                );
                              } finally {
                                setPayoutBusyId(null);
                              }
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                          >
                            {t.markPaidBtn}
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={async () => {
                              setPayoutBusyId(req.id);
                              try {
                                await reviewPayoutRequest(
                                  req.id,
                                  'rejected',
                                  currentUser.uid,
                                  noteVal
                                );
                              } catch (err) {
                                setActionNotice(
                                  err instanceof Error ? err.message : 'Unable to reject payout.'
                                );
                              } finally {
                                setPayoutBusyId(null);
                              }
                            }}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-red-300 hover:text-red-600 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer disabled:opacity-60"
                          >
                            {t.rejectPayoutBtn}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Incoming Members Table */}
      <section className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">
              {t.incomingUsersTitle} (<span className="tabular-nums">{filteredMembers.length}</span>)
            </h2>

            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 text-xs">
              <button
                type="button"
                onClick={() => setMemberFilter('real')}
                className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                  memberFilter === 'real'
                    ? 'bg-white dark:bg-[#181F29] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Real ({realProfiles.length})
              </button>
              <button
                type="button"
                onClick={() => setMemberFilter('verified')}
                className={`px-2.5 py-1 rounded-md font-semibold inline-flex items-center gap-1 cursor-pointer ${
                  memberFilter === 'verified'
                    ? 'bg-white dark:bg-[#181F29] text-[#0866FF] shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <VerifiedBadge verified={true} size="xs" />
                <span>Verified ({verifiedCount})</span>
              </button>
              <button
                type="button"
                onClick={() => setMemberFilter('all')}
                className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                  memberFilter === 'all'
                    ? 'bg-white dark:bg-[#181F29] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                All ({allProfiles.length})
              </button>
            </div>
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={memberSearch}
              onChange={(e) => setMemberSearch(e.target.value)}
              placeholder={t.searchMembersPlaceholder}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
            />
          </div>
        </div>

        {!loaded ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map((row) => (
              <div
                key={row}
                className="h-10 rounded-lg bg-slate-100 dark:bg-slate-800/70"
              />
            ))}
          </div>
        ) : filteredMembers.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            {t.noMembersFound}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-50/80 dark:bg-slate-900/40">
                  <th className="py-3 px-4 whitespace-nowrap">{t.colMember}</th>
                  <th className="py-3 px-4 whitespace-nowrap">{t.colContact}</th>
                  <th className="py-3 px-4 whitespace-nowrap">{t.colLocation}</th>
                  <th className="py-3 px-4 whitespace-nowrap">{t.colGenderDob}</th>
                  <th className="py-3 px-4 whitespace-nowrap">{t.colJoined}</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">{t.colPosts}</th>
                  <th className="py-3 px-4 whitespace-nowrap">{t.colStatus}</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">{t.colActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {filteredMembers.map((member) => {
                  const priv = privateByUid.get(member.uid);
                  const count = postCountByUid.get(member.uid) ?? 0;
                  const isSelf = member.uid === currentUser.uid;
                  return (
                    <tr
                      key={member.uid}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-2.5 px-4">
                        <div className="flex items-center gap-2.5 min-w-[160px]">
                          <Avatar
                            src={member.avatarUrl}
                            name={member.displayName}
                            size="xs"
                          />
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 dark:text-white flex items-center gap-1 truncate">
                              <span className="truncate">{member.displayName}</span>
                              <VerifiedBadge verified={member.isVerified} label={t.verifiedAccount} />
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              @{member.handle}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 px-4 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        <div className="space-y-0.5">
                          {priv?.phoneNumber && (
                            <p className="font-semibold text-slate-900 dark:text-white tabular-nums">
                              {priv.phoneNumber}
                            </p>
                          )}
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {priv?.email || '—'}
                          </p>
                        </div>
                      </td>
                      <td className="py-2.5 px-4 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {member.location || '—'}
                      </td>
                      <td className="py-2.5 px-4 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        <div className="space-y-0.5">
                          <p className="font-medium text-slate-800 dark:text-slate-200">
                            {formatGenderLabel(member.gender)}
                          </p>
                          <p className="text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                            {priv?.dateOfBirth || '—'}
                          </p>
                        </div>
                      </td>
                      <td className="py-2.5 px-4 text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap">
                        {formatJoinedDate(member)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-semibold text-slate-900 dark:text-white tabular-nums whitespace-nowrap">
                        {count}
                      </td>
                      <td className="py-2.5 px-4 whitespace-nowrap">
                        <span
                          className={`font-medium ${
                            member.isPublic
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-amber-600 dark:text-amber-400'
                          }`}
                        >
                          {member.isPublic ? t.statusPublic : t.statusHidden}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={verifyBusyUid === member.uid}
                            onClick={async () => {
                              setVerifyBusyUid(member.uid);
                              try {
                                await setProfileVerified(member.uid, !member.isVerified);
                              } catch (err) {
                                setActionNotice(
                                  err instanceof Error
                                    ? err.message
                                    : 'Unable to update verification.'
                                );
                              } finally {
                                setVerifyBusyUid(null);
                              }
                            }}
                            className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 ${
                              member.isVerified
                                ? 'border-[#0866FF]/40 bg-[#0866FF]/10 text-[#0866FF] hover:bg-[#0866FF]/15'
                                : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            <VerifiedBadge verified={true} size="xs" />
                            <span>{member.isVerified ? t.unverifyMember : t.verifyMember}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onOpenProfile(member.uid)}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium inline-flex items-center gap-1 cursor-pointer"
                          >
                            <UserIcon className="w-3.5 h-3.5" />
                            <span>{t.viewProfile}</span>
                          </button>

                          {!isSelf && (
                            <button
                              type="button"
                              onClick={() =>
                                setProfileVisibility(member.uid, !member.isPublic)
                              }
                              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium inline-flex items-center gap-1 cursor-pointer"
                            >
                              {member.isPublic ? (
                                <>
                                  <EyeOff className="w-3.5 h-3.5" />
                                  <span>{t.hideProfile}</span>
                                </>
                              ) : (
                                <>
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>{t.showProfile}</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Content Moderation Table */}
      <section className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">
            {t.recentPostsTitle} (<span className="tabular-nums">{posts.length}</span>)
          </h2>
        </div>

        {posts.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            {t.noPostsYet}
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {posts.slice(0, 30).map((post) => {
              const liveAuthor = profileMap.get(post.authorId);
              const authorName = liveAuthor?.displayName || post.authorName;
              const authorAvatar = liveAuthor ? liveAuthor.avatarUrl : post.authorAvatar;
              const isEditingThis = editingPostId === post.id;
              return (
              <div
                key={post.id}
                className="px-5 py-3 space-y-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/40"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <Avatar src={authorAvatar} name={authorName} size="xs" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-semibold text-slate-900 dark:text-white truncate">
                          {authorName}
                        </span>
                        <span aria-hidden="true" className="text-slate-400">·</span>
                        <span className="text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                          {formatRelativeTime(post.createdAt, language)}
                        </span>
                        <span aria-hidden="true" className="text-slate-400">·</span>
                        <span className="text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                          {post.likesCount} {t.likesCount} · {post.commentsCount} {t.commentsCount}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 truncate mt-0.5">
                        {post.content}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (isEditingThis) {
                          setEditingPostId(null);
                        } else {
                          setEditingPostId(post.id);
                          setEditPostContent(post.content);
                          setEditPostLikes(String(post.likesCount ?? 0));
                          setEditPostVisibility(post.visibility);
                          setConfirmDeleteId(null);
                        }
                      }}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>{t.edit}</span>
                    </button>

                    {confirmDeleteId === post.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={async () => {
                            await deletePost(post.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>{t.delete}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 cursor-pointer"
                        >
                          {t.cancel}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(post.id)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-red-300 hover:text-red-600 text-xs font-medium text-slate-600 dark:text-slate-300 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{t.delete}</span>
                      </button>
                    )}
                  </div>
                </div>

                {isEditingThis && (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if ((!editPostContent.trim() && !post.imageUrl && !post.videoUrl) || savingPostEdit) {
                        return;
                      }
                      setSavingPostEdit(true);
                      try {
                        const parsedLikes = Number(editPostLikes);
                        await updatePost(post.id, {
                          content: editPostContent,
                          imageUrl: post.imageUrl,
                          videoUrl: post.videoUrl || '',
                          bgStyle: post.bgStyle || 'none',
                          visibility: editPostVisibility,
                          feeling: post.feeling,
                          location: post.location,
                          ...(Number.isFinite(parsedLikes) ? { likesCount: parsedLikes } : {}),
                        });
                        setEditingPostId(null);
                        setActionNotice('Post updated.');
                      } catch (err) {
                        setActionNotice(
                          err instanceof Error ? err.message : 'Unable to update post.'
                        );
                      } finally {
                        setSavingPostEdit(false);
                      }
                    }}
                    className="pl-9 space-y-2"
                  >
                    <textarea
                      value={editPostContent}
                      onChange={(e) => setEditPostContent(e.target.value)}
                      rows={3}
                      className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={0}
                          max={100000}
                          value={editPostLikes}
                          onChange={(e) => setEditPostLikes(e.target.value)}
                          aria-label={t.likesCount}
                          className="w-24 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1 text-xs font-semibold text-slate-900 dark:text-white tabular-nums"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setEditPostVisibility((v) => (v === 'public' ? 'private' : 'public'))
                          }
                          className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                        >
                          {editPostVisibility === 'public' ? t.publicLabel : t.privateLabel}
                        </button>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingPostId(null)}
                          className="px-2.5 py-1 rounded-lg text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          {t.cancel}
                        </button>
                        <button
                          type="submit"
                          disabled={savingPostEdit}
                          className="px-3 py-1 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                        >
                          {t.save}
                        </button>
                      </div>
                    </div>
                  </form>
                )}
              </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
