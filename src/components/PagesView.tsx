import { useEffect, useState } from 'react';
import { ArrowLeft, Check, Flag, Plus, Users, X } from 'lucide-react';
import { GALLERY_PRESETS, GENERATED_ASSETS } from '../lib/assets';
import {
  createPost,
  createSocialPage,
  subscribePageFollowers,
  toggleFollowPage,
} from '../lib/firestoreService';
import { TRANSLATIONS } from '../lib/i18n';
import { useBackNavigation } from '../lib/BackNavigationContext';
import type { LanguageCode, Post, PublicProfile, SocialPage } from '../types';
import { Avatar, SafeImage } from './MediaPrimitives';
import { PostCard } from './PostCard';
import { PostComposer } from './PostComposer';

interface PagesViewProps {
  currentUser: PublicProfile;
  profiles?: PublicProfile[];
  pages: SocialPage[];
  posts: Post[];
  selectedPageId: string | null;
  onSelectPageId: (pageId: string | null) => void;
  isAdmin?: boolean;
  language: LanguageCode;
  onOpenProfile: (uid: string) => void;
}

export function PagesView({
  currentUser,
  profiles = [],
  pages,
  posts,
  selectedPageId,
  onSelectPageId,
  isAdmin = false,
  language,
  onOpenProfile,
}: PagesViewProps) {
  const t = TRANSLATIONS[language];
  const { pushOverlay, dismissOverlay } = useBackNavigation();
  const [followerIds, setFollowerIds] = useState<Set<string>>(new Set());
  const [createOpen, setCreateOpen] = useState(false);

  const openCreateModal = () => {
    setCreateOpen(true);
    pushOverlay('create-page', () => setCreateOpen(false));
  };

  const closeCreateModal = () => {
    setCreateOpen(false);
    dismissOverlay('create-page');
  };

  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [coverUrl, setCoverUrl] = useState<string>(GENERATED_ASSETS.citySunset);
  const [submitting, setSubmitting] = useState(false);

  const selectedPage = pages.find((p) => p.id === selectedPageId) || null;

  useEffect(() => {
    if (!selectedPageId) {
      setFollowerIds(new Set());
      return;
    }
    const unsub = subscribePageFollowers(selectedPageId, setFollowerIds);
    return () => unsub();
  }, [selectedPageId]);

  const handleCreatePage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !category.trim() || submitting) return;
    setSubmitting(true);
    try {
      const id = await createSocialPage(currentUser, {
        name,
        category,
        description,
        coverUrl,
      });
      setName('');
      setCategory('');
      setDescription('');
      setCreateOpen(false);
      onSelectPageId(id);
    } finally {
      setSubmitting(false);
    }
  };

  if (selectedPage) {
    const isOwner = selectedPage.ownerId === currentUser.uid;
    const isFollowing = followerIds.has(currentUser.uid);
    const pagePosts = posts.filter(
      (p) => p.contextType === 'page' && p.contextId === selectedPage.id
    );

    return (
      <div className="max-w-[960px] mx-auto space-y-6">
        <button
          type="button"
          onClick={() => onSelectPageId(null)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.backToList}</span>
        </button>

        <section className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="h-44 sm:h-60 bg-slate-200 dark:bg-slate-800">
            <SafeImage
              src={selectedPage.coverUrl || GENERATED_ASSETS.citySunset}
              alt={selectedPage.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-10 sm:-mt-12">
            <div className="flex items-end gap-4">
              <div className="p-1 rounded-full bg-white dark:bg-[#181F29]">
                <Avatar src={selectedPage.avatarUrl} name={selectedPage.name} size="xl" />
              </div>
              <div className="space-y-1 pb-1">
                <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                  {selectedPage.name}
                </h1>
                <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  <span>{selectedPage.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {selectedPage.followersCount} {t.followersLabel}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => toggleFollowPage(selectedPage, currentUser)}
              className={`px-5 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                isFollowing
                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200'
                  : 'bg-[#1877F2] hover:bg-[#166FE5] text-white'
              }`}
            >
              {isFollowing ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              <span>{isFollowing ? t.followingPage : t.followPage}</span>
            </button>
          </div>

          {selectedPage.description && (
            <div className="px-6 pb-5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {selectedPage.description}
            </div>
          )}
        </section>

        <div className="max-w-[680px] mx-auto space-y-4">
          {isOwner && (
            <PostComposer
              profile={currentUser}
              language={language}
              onSubmitPost={(payload) =>
                createPost(currentUser, {
                  ...payload,
                  visibility: 'public',
                  contextType: 'page',
                  contextId: selectedPage.id,
                  contextName: selectedPage.name,
                })
              }
            />
          )}

          {pagePosts.length === 0 ? (
            <div className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              {t.noPostsYet}
            </div>
          ) : (
            pagePosts.map((post) => {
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
          {t.pagesTitle}
        </h1>
        <button
          type="button"
          onClick={openCreateModal}
          className="px-4 py-2.5 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>{t.createPage}</span>
        </button>
      </div>

      {pages.length === 0 ? (
        <div className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-[#1877F2]/10 text-[#1877F2] flex items-center justify-center mx-auto">
            <Flag className="w-5 h-5" />
          </div>
          <p className="text-base font-semibold text-slate-900 dark:text-white">
            {t.noPagesYet}
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="px-5 py-2.5 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold cursor-pointer"
          >
            {t.createPage}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {pages.map((page) => (
            <div
              key={page.id}
              className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col"
            >
              <button
                type="button"
                onClick={() => onSelectPageId(page.id)}
                className="text-left cursor-pointer group"
              >
                <div className="h-32 bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <SafeImage
                    src={page.coverUrl || GENERATED_ASSETS.citySunset}
                    alt={page.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  />
                </div>
                <div className="p-4 space-y-1.5">
                  <div className="flex items-center gap-3">
                    <Avatar src={page.avatarUrl} name={page.name} size="md" />
                    <div className="min-w-0">
                      <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white truncate">
                        {page.name}
                      </h2>
                      <p className="text-sm text-slate-500 dark:text-slate-400 truncate">
                        {page.category} · <span className="tabular-nums">{page.followersCount}</span> {t.followersLabel}
                      </p>
                    </div>
                  </div>
                  {page.description && (
                    <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2 pt-1">
                      {page.description}
                    </p>
                  )}
                </div>
              </button>

              <div className="px-4 pb-4 mt-auto">
                <button
                  type="button"
                  onClick={() => onSelectPageId(page.id)}
                  className="w-full py-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Users className="w-4 h-4" />
                  <span>{page.name}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Page Modal */}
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
                {t.createPage}
              </h3>
              <button
                type="button"
                onClick={closeCreateModal}
                className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePage} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t.pageName}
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
                  {t.createPage}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
