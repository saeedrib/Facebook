import { useEffect, useState } from 'react';
import { ArrowLeft, Check, Globe, Lock, Plus, Users, X } from 'lucide-react';
import { GALLERY_PRESETS, GENERATED_ASSETS } from '../lib/assets';
import {
  createPost,
  createSocialGroup,
  subscribeGroupMembers,
  toggleJoinGroup,
} from '../lib/firestoreService';
import { TRANSLATIONS } from '../lib/i18n';
import { useBackNavigation } from '../lib/BackNavigationContext';
import type { LanguageCode, Post, PublicProfile, SocialGroup } from '../types';
import { SafeImage } from './MediaPrimitives';
import { PostCard } from './PostCard';
import { PostComposer } from './PostComposer';

interface GroupsViewProps {
  currentUser: PublicProfile;
  profiles?: PublicProfile[];
  groups: SocialGroup[];
  posts: Post[];
  selectedGroupId: string | null;
  onSelectGroupId: (groupId: string | null) => void;
  isAdmin?: boolean;
  language: LanguageCode;
  onOpenProfile: (uid: string) => void;
}

export function GroupsView({
  currentUser,
  profiles = [],
  groups,
  posts,
  selectedGroupId,
  onSelectGroupId,
  isAdmin = false,
  language,
  onOpenProfile,
}: GroupsViewProps) {
  const t = TRANSLATIONS[language];
  const { pushOverlay, dismissOverlay } = useBackNavigation();
  const [memberIds, setMemberIds] = useState<Set<string>>(new Set());
  const [createOpen, setCreateOpen] = useState(false);

  const openCreateModal = () => {
    setCreateOpen(true);
    pushOverlay('create-group', () => setCreateOpen(false));
  };

  const closeCreateModal = () => {
    setCreateOpen(false);
    dismissOverlay('create-group');
  };

  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [privacy, setPrivacy] = useState<'public' | 'private'>('public');
  const [coverUrl, setCoverUrl] = useState<string>(GENERATED_ASSETS.communityCover);
  const [submitting, setSubmitting] = useState(false);

  const selectedGroup = groups.find((g) => g.id === selectedGroupId) || null;

  useEffect(() => {
    if (!selectedGroupId) {
      setMemberIds(new Set());
      return;
    }
    const unsub = subscribeGroupMembers(selectedGroupId, setMemberIds);
    return () => unsub();
  }, [selectedGroupId]);

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !category.trim() || submitting) return;
    setSubmitting(true);
    try {
      const id = await createSocialGroup(currentUser, {
        name,
        category,
        description,
        privacy,
        coverUrl,
      });
      setName('');
      setCategory('');
      setDescription('');
      setCreateOpen(false);
      onSelectGroupId(id);
    } finally {
      setSubmitting(false);
    }
  };

  if (selectedGroup) {
    const isOwner = selectedGroup.ownerId === currentUser.uid;
    const isMember = memberIds.has(currentUser.uid) || isOwner;
    const groupPosts = posts.filter(
      (p) => p.contextType === 'group' && p.contextId === selectedGroup.id
    );

    return (
      <div className="max-w-[960px] mx-auto space-y-6">
        <button
          type="button"
          onClick={() => onSelectGroupId(null)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.backToList}</span>
        </button>

        <section className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="h-44 sm:h-60 bg-slate-200 dark:bg-slate-800">
            <SafeImage
              src={selectedGroup.coverUrl || GENERATED_ASSETS.communityCover}
              alt={selectedGroup.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                {selectedGroup.name}
              </h1>
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1">
                  {selectedGroup.privacy === 'public' ? (
                    <Globe className="w-3.5 h-3.5" />
                  ) : (
                    <Lock className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {selectedGroup.privacy === 'public' ? t.publicLabel : t.privateLabel}
                  </span>
                </span>
                <span aria-hidden="true">·</span>
                <span>{selectedGroup.category}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {selectedGroup.membersCount} {t.membersLabel}
                </span>
              </div>
              {selectedGroup.description && (
                <p className="text-sm text-slate-700 dark:text-slate-300 pt-2 leading-relaxed">
                  {selectedGroup.description}
                </p>
              )}
            </div>

            {!isOwner && (
              <button
                type="button"
                onClick={() => toggleJoinGroup(selectedGroup, currentUser)}
                className={`px-5 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 ${
                  isMember
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200'
                    : 'bg-[#1877F2] hover:bg-[#166FE5] text-white'
                }`}
              >
                {isMember ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>{isMember ? t.leaveGroup : t.joinGroup}</span>
              </button>
            )}
          </div>
        </section>

        <div className="max-w-[680px] mx-auto space-y-4">
          {isMember && (
            <PostComposer
              profile={currentUser}
              language={language}
              onSubmitPost={(payload) =>
                createPost(currentUser, {
                  ...payload,
                  visibility: 'public',
                  contextType: 'group',
                  contextId: selectedGroup.id,
                  contextName: selectedGroup.name,
                })
              }
            />
          )}

          {groupPosts.length === 0 ? (
            <div className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              {t.noPostsYet}
            </div>
          ) : (
            groupPosts.map((post) => {
              const authorVerified =
                post.authorId === currentUser.uid
                  ? currentUser.isVerified
                  : profiles.find((p) => p.uid === post.authorId)?.isVerified;
              return (
                <PostCard
                  key={post.id}
                  post={post}
                  profiles={profiles}
                  authorVerified={authorVerified}
                  isAdmin={isAdmin}
                  currentUser={currentUser}
                  language={language}
                  onOpenProfile={onOpenProfile}
                />
              );
            })
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1080px] mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          {t.groupsTitle}
        </h1>
        <button
          type="button"
          onClick={openCreateModal}
          className="px-4 py-2.5 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>{t.createGroup}</span>
        </button>
      </div>

      {groups.length === 0 ? (
        <div className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-[#1877F2]/10 text-[#1877F2] flex items-center justify-center mx-auto">
            <Users className="w-5 h-5" />
          </div>
          <p className="text-base font-semibold text-slate-900 dark:text-white">
            {t.noGroupsYet}
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="px-5 py-2.5 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold cursor-pointer"
          >
            {t.createGroup}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {groups.map((group) => (
            <div
              key={group.id}
              className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col"
            >
              <button
                type="button"
                onClick={() => onSelectGroupId(group.id)}
                className="text-left cursor-pointer group"
              >
                <div className="h-32 bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <SafeImage
                    src={group.coverUrl || GENERATED_ASSETS.communityCover}
                    alt={group.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  />
                </div>
                <div className="p-4 space-y-1.5">
                  <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white truncate">
                    {group.name}
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400 truncate">
                    {group.category} · <span className="tabular-nums">{group.membersCount}</span> {t.membersLabel}
                  </p>
                  {group.description && (
                    <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2 pt-1">
                      {group.description}
                    </p>
                  )}
                </div>
              </button>

              <div className="px-4 pb-4 mt-auto">
                <button
                  type="button"
                  onClick={() => onSelectGroupId(group.id)}
                  className="w-full py-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Users className="w-4 h-4" />
                  <span>{group.name}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Group Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={closeCreateModal}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                {t.createGroup}
              </h3>
              <button
                type="button"
                onClick={closeCreateModal}
                className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateGroup} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t.groupName}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  minLength={2}
                  maxLength={80}
                  required
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t.categoryLabel}
                  </label>
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    minLength={2}
                    maxLength={60}
                    required
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t.privacyLabel}
                  </label>
                  <select
                    value={privacy}
                    onChange={(e) => setPrivacy(e.target.value as 'public' | 'private')}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                  >
                    <option value="public">{t.publicLabel}</option>
                    <option value="private">{t.privateLabel}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t.descriptionLabel}
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={500}
                  rows={3}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  {t.coverPhoto}
                </label>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {GALLERY_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setCoverUrl(preset.url)}
                      className={`w-16 h-10 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer ${
                        coverUrl === preset.url ? 'border-[#1877F2]' : 'border-transparent'
                      }`}
                    >
                      <SafeImage
                        src={preset.url}
                        alt={preset.label}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeCreateModal}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  disabled={submitting || name.trim().length < 2 || category.trim().length < 2}
                  className="px-5 py-2 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] disabled:opacity-50 text-white text-sm font-semibold cursor-pointer"
                >
                  {t.createGroup}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
