import { useMemo, useState } from 'react';
import { Clapperboard, Film, Plus, Smartphone, User } from 'lucide-react';
import { TRANSLATIONS } from '../lib/i18n';
import type { LanguageCode, Post, PublicProfile } from '../types';
import { PostCard } from './PostCard';

interface VideosViewProps {
  currentUser: PublicProfile;
  profiles: PublicProfile[];
  posts: Post[];
  isAdmin: boolean;
  language: LanguageCode;
  onOpenProfile: (uid: string) => void;
  onOpenVideoComposer: () => void;
}

type VideoFilter = 'all' | 'reels' | 'mine';

export function VideosView({
  currentUser,
  profiles,
  posts,
  isAdmin,
  language,
  onOpenProfile,
  onOpenVideoComposer,
}: VideosViewProps) {
  const t = TRANSLATIONS[language];
  const [filter, setFilter] = useState<VideoFilter>('all');

  const allVideoPosts = useMemo(
    () => posts.filter((p) => Boolean(p.videoUrl && p.videoUrl.trim())),
    [posts]
  );

  const filteredVideos = useMemo(() => {
    if (filter === 'reels') {
      return allVideoPosts.filter(
        (p) =>
          p.videoUrl?.startsWith('chunked://') ||
          p.videoUrl?.startsWith('data:video/') ||
          p.videoUrl?.includes('youtube.com/shorts/')
      );
    }
    if (filter === 'mine') {
      return allVideoPosts.filter((p) => p.authorId === currentUser.uid);
    }
    return allVideoPosts;
  }, [allVideoPosts, filter, currentUser.uid]);

  const filterButtons: { id: VideoFilter; label: string; icon: typeof Film; count: number }[] = [
    {
      id: 'all',
      label: t.videosAllFilter,
      icon: Clapperboard,
      count: allVideoPosts.length,
    },
    {
      id: 'reels',
      label: t.videosReelsFilter,
      icon: Smartphone,
      count: allVideoPosts.filter(
        (p) =>
          p.videoUrl?.startsWith('chunked://') ||
          p.videoUrl?.startsWith('data:video/') ||
          p.videoUrl?.includes('youtube.com/shorts/')
      ).length,
    },
    {
      id: 'mine',
      label: t.videosMineFilter,
      icon: User,
      count: allVideoPosts.filter((p) => p.authorId === currentUser.uid).length,
    },
  ];

  return (
    <div className="max-w-[740px] mx-auto space-y-4">
      {/* Header Card */}
      <section className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-pink-500 via-violet-500 to-[#1877F2] text-white flex items-center justify-center shrink-0 shadow-xs">
              <Clapperboard className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display font-extrabold text-xl sm:text-2xl text-slate-900 dark:text-white tracking-tight truncate">
                {t.videosTitle}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {t.videosSubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenVideoComposer}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>{t.postVideoCta}</span>
          </button>
        </div>

        {/* Filter Bar */}
        <div className="grid grid-cols-3 gap-2">
          {filterButtons.map((btn) => {
            const Icon = btn.icon;
            const active = filter === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => setFilter(btn.id)}
                className={`min-h-[44px] px-2.5 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#1877F2] text-white'
                    : 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{btn.label}</span>
                <span className="tabular-nums opacity-80">({btn.count})</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Video Posts List */}
      {filteredVideos.length === 0 ? (
        <div className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center space-y-3">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center">
            <Film className="w-6 h-6" />
          </div>
          <p className="font-display font-bold text-base text-slate-900 dark:text-white">
            {t.noVideosYet}
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            {t.noVideosHint}
          </p>
          <button
            type="button"
            onClick={onOpenVideoComposer}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t.postVideoCta}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredVideos.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              currentUser={currentUser}
              profiles={profiles}
              language={language}
              isAdmin={isAdmin}
              onOpenProfile={onOpenProfile}
            />
          ))}
        </div>
      )}
    </div>
  );
}
