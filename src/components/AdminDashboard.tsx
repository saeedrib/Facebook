import { useEffect, useMemo, useState } from 'react';
import {
  BadgeCheck,
  Check,
  Eye,
  EyeOff,
  Search,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import {
  deletePost,
  setProfileVerified,
  setProfileVisibility,
  subscribeAllProfilesForAdmin,
  subscribeAllUserPrivatesForAdmin,
} from '../lib/firestoreService';
import { TRANSLATIONS } from '../lib/i18n';
import { formatRelativeTime } from '../lib/timeFormat';
import type {
  LanguageCode,
  Post,
  PublicProfile,
  Story,
  UserPrivate,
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
  const [loaded, setLoaded] = useState(false);
  const [memberSearch, setMemberSearch] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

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

    return () => {
      unsubProfiles();
      unsubPrivates();
    };
  }, []);

  const privateByUid = useMemo(() => {
    return new Map(allPrivates.map((p) => [p.uid, p]));
  }, [allPrivates]);

  const profileMap = useMemo(() => {
    return new Map(allProfiles.map((p) => [p.uid, p]));
  }, [allProfiles]);

  const postCountByUid = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of posts) {
      counts.set(p.authorId, (counts.get(p.authorId) ?? 0) + 1);
    }
    return counts;
  }, [posts]);

  const newTodayCount = useMemo(() => {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const cutoff = startOfToday.getTime();
    return allProfiles.filter((p) => (p.createdAt?.toMillis() ?? 0) >= cutoff).length;
  }, [allProfiles]);

  const filteredMembers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    if (!q) return allProfiles;
    return allProfiles.filter((p) => {
      const priv = privateByUid.get(p.uid);
      return (
        p.displayName.toLowerCase().includes(q) ||
        p.handle.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        (priv?.phoneNumber.toLowerCase().includes(q) ?? false) ||
        (priv?.email.toLowerCase().includes(q) ?? false)
      );
    });
  }, [allProfiles, privateByUid, memberSearch]);

  const formatGenderLabel = (gender?: PublicProfile['gender']) => {
    if (gender === 'male') return t.genderMale;
    if (gender === 'female') return t.genderFemale;
    if (gender === 'other') return t.genderOther;
    return '—';
  };

  const formatJoinedDate = (p: PublicProfile) => {
    if (!p.createdAt) return t.justNow;
    return p.createdAt.toDate().toLocaleString(language === 'ha' ? 'en-NG' : 'en-US', {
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
            {allProfiles.length}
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

      {/* Incoming Members Table */}
      <section className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">
            {t.incomingUsersTitle} (<span className="tabular-nums">{filteredMembers.length}</span>)
          </h2>

          <div className="relative w-full sm:w-72">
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
                            onClick={() =>
                              setProfileVerified(member.uid, !member.isVerified)
                            }
                            className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1 cursor-pointer ${
                              member.isVerified
                                ? 'border-[#1877F2]/40 bg-[#1877F2]/10 text-[#1877F2] hover:bg-[#1877F2]/15'
                                : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            <BadgeCheck className="w-3.5 h-3.5" />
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
            {posts.slice(0, 25).map((post) => {
              const liveAuthor = profileMap.get(post.authorId);
              const authorName = liveAuthor?.displayName || post.authorName;
              const authorAvatar = liveAuthor ? liveAuthor.avatarUrl : post.authorAvatar;
              return (
              <div
                key={post.id}
                className="px-5 py-3 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/40"
              >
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

                <div className="shrink-0">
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
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
