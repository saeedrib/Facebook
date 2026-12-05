import { useMemo, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { GALLERY_PRESETS } from '../lib/assets';
import { TRANSLATIONS } from '../lib/i18n';
import { useBackNavigation } from '../lib/BackNavigationContext';
import { formatRelativeTime } from '../lib/timeFormat';
import type { LanguageCode, PublicProfile, Story, StoryBgStyle } from '../types';
import { Avatar, SafeImage } from './MediaPrimitives';

interface StoriesReelProps {
  stories: Story[];
  currentUser: PublicProfile;
  profiles?: PublicProfile[];
  language: LanguageCode;
  onCreateStory: (payload: {
    caption: string;
    mediaUrl?: string;
    bgStyle: StoryBgStyle;
  }) => Promise<void>;
  onDeleteStory: (storyId: string) => Promise<void>;
}

const BG_MAP: Record<Exclude<StoryBgStyle, 'photo'>, string> = {
  cobalt: 'bg-gradient-to-br from-[#1877F2] to-[#0B4EA2]',
  emerald: 'bg-gradient-to-br from-emerald-600 to-teal-800',
  amber: 'bg-gradient-to-br from-amber-600 to-orange-800',
  slate: 'bg-gradient-to-br from-slate-700 to-slate-900',
};

export function StoriesReel({
  stories,
  currentUser,
  profiles = [],
  language,
  onCreateStory,
  onDeleteStory,
}: StoriesReelProps) {
  const t = TRANSLATIONS[language];
  const { pushOverlay, dismissOverlay } = useBackNavigation();
  const profileMap = useMemo(
    () => new Map(profiles.map((p) => [p.uid, p])),
    [profiles]
  );
  const [composerOpen, setComposerOpen] = useState(false);
  const [activeStory, setActiveStory] = useState<Story | null>(null);
  const [caption, setCaption] = useState('');
  const [selectedImage, setSelectedImage] = useState('');
  const [bgStyle, setBgStyle] = useState<StoryBgStyle>('cobalt');
  const [submitting, setSubmitting] = useState(false);

  const openComposer = () => {
    setComposerOpen(true);
    pushOverlay('story-composer', () => setComposerOpen(false));
  };

  const closeComposer = () => {
    setComposerOpen(false);
    dismissOverlay('story-composer');
  };

  const openStoryViewer = (story: Story) => {
    setActiveStory(story);
    pushOverlay('story-viewer', () => setActiveStory(null));
  };

  const closeStoryViewer = () => {
    setActiveStory(null);
    dismissOverlay('story-viewer');
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!caption.trim() || submitting) return;
    setSubmitting(true);
    try {
      await onCreateStory({
        caption: caption.trim(),
        mediaUrl: selectedImage,
        bgStyle: selectedImage ? 'photo' : bgStyle,
      });
      setCaption('');
      setSelectedImage('');
      closeComposer();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section aria-label={t.storiesTitle} className="space-y-2">
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {/* Add Story Card */}
          <button
            type="button"
            onClick={openComposer}
            className="w-28 sm:w-32 h-48 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#181F29] overflow-hidden shrink-0 flex flex-col group cursor-pointer text-left hover:border-[#1877F2] transition-colors"
          >
            <div className="relative h-32 w-full bg-[#E4E6EB] dark:bg-slate-700 overflow-hidden flex items-center justify-center">
              {currentUser.avatarUrl ? (
                <SafeImage
                  src={currentUser.avatarUrl}
                  alt={currentUser.displayName}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                />
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                  className="w-16 h-16 text-[#65676B] dark:text-slate-300 group-hover:scale-105 transition-transform duration-200"
                >
                  <path d="M12 12c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5Zm0 2c-4.42 0-8 2.69-8 6v1h16v-1c0-3.31-3.58-6-8-6Z" />
                </svg>
              )}
            </div>
            <div className="relative flex-1 flex flex-col items-center justify-end pb-2.5 px-2">
              <span className="absolute -top-4 w-8 h-8 rounded-full bg-[#1877F2] text-white border-4 border-white dark:border-[#181F29] flex items-center justify-center">
                <Plus className="w-4 h-4" />
              </span>
              <span className="text-sm font-semibold text-slate-900 dark:text-white text-center line-clamp-1">
                {t.addStory}
              </span>
            </div>
          </button>

          {/* Story Cards */}
          {stories.map((story) => {
            const bgClass =
              story.bgStyle !== 'photo' && !story.mediaUrl
                ? BG_MAP[story.bgStyle] || BG_MAP.cobalt
                : 'bg-slate-900';
            const liveAuthor =
              story.authorId === currentUser.uid
                ? currentUser
                : profileMap.get(story.authorId);
            const authorName = liveAuthor?.displayName || story.authorName;
            const authorAvatar = liveAuthor ? liveAuthor.avatarUrl : story.authorAvatar;

            return (
              <button
                key={story.id}
                type="button"
                onClick={() => openStoryViewer(story)}
                className={`relative w-28 sm:w-32 h-48 rounded-xl overflow-hidden shrink-0 border border-slate-200 dark:border-slate-800 group cursor-pointer text-left ${bgClass}`}
              >
                {story.mediaUrl ? (
                  <SafeImage
                    src={story.mediaUrl}
                    alt={story.caption}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center p-3">
                    <p className="text-white text-sm font-semibold text-center line-clamp-4 leading-snug">
                      {story.caption}
                    </p>
                  </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/30" />

                <div className="absolute top-2.5 left-2.5">
                  <div className="p-0.5 rounded-full bg-[#1877F2]">
                    <Avatar src={authorAvatar} name={authorName} size="xs" />
                  </div>
                </div>

                <div className="absolute bottom-2.5 left-2.5 right-2.5">
                  <p className="text-white text-sm font-semibold truncate">
                    {authorName}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Story Composer Modal */}
      {composerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={closeComposer}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                {t.addStory}
              </h3>
              <button
                type="button"
                onClick={closeComposer}
                className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handlePublish} className="p-5 space-y-4">
              <div>
                <textarea
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  maxLength={160}
                  rows={3}
                  placeholder={t.storyCaptionPlaceholder}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                  required
                />
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {t.chooseImage}
                </p>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  <button
                    type="button"
                    onClick={() => setSelectedImage('')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border shrink-0 cursor-pointer ${
                      !selectedImage
                        ? 'border-[#1877F2] bg-[#1877F2]/10 text-[#1877F2]'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Color Card
                  </button>
                  {GALLERY_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setSelectedImage(preset.url)}
                      className={`w-14 h-10 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer ${
                        selectedImage === preset.url
                          ? 'border-[#1877F2]'
                          : 'border-transparent'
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

              {!selectedImage && (
                <div className="flex items-center gap-2">
                  {(['cobalt', 'emerald', 'amber', 'slate'] as const).map((style) => (
                    <button
                      key={style}
                      type="button"
                      onClick={() => setBgStyle(style)}
                      className={`w-8 h-8 rounded-full ${BG_MAP[style]} cursor-pointer ${
                        bgStyle === style ? 'ring-2 ring-offset-2 ring-[#1877F2]' : ''
                      }`}
                      aria-label={style}
                    />
                  ))}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeComposer}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  disabled={submitting || !caption.trim()}
                  className="px-5 py-2 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
                >
                  {t.publishStory}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Story Viewer Modal */}
      {activeStory && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={closeStoryViewer}
        >
          <div
            className={`relative w-full max-w-sm h-[520px] rounded-2xl overflow-hidden flex flex-col justify-between ${
              activeStory.bgStyle !== 'photo' && !activeStory.mediaUrl
                ? BG_MAP[activeStory.bgStyle] || BG_MAP.cobalt
                : 'bg-slate-950'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {activeStory.mediaUrl && (
              <SafeImage
                src={activeStory.mediaUrl}
                alt={activeStory.caption}
                className="absolute inset-0 w-full h-full object-cover"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/60" />

            {(() => {
              const activeAuthor =
                activeStory.authorId === currentUser.uid
                  ? currentUser
                  : profileMap.get(activeStory.authorId);
              const activeAuthorName = activeAuthor?.displayName || activeStory.authorName;
              const activeAuthorAvatar = activeAuthor
                ? activeAuthor.avatarUrl
                : activeStory.authorAvatar;
              return (
                <div className="relative z-10 p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar src={activeAuthorAvatar} name={activeAuthorName} size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">
                        {activeAuthorName}
                      </p>
                      <p className="text-xs text-white/75 tabular-nums">
                        {formatRelativeTime(activeStory.createdAt, language)}
                      </p>
                    </div>
                  </div>

              <div className="flex items-center gap-1.5">
                {activeStory.authorId === currentUser.uid && (
                  <button
                    type="button"
                    onClick={async () => {
                      await onDeleteStory(activeStory.id);
                      closeStoryViewer();
                    }}
                    className="w-8 h-8 rounded-full bg-black/40 hover:bg-red-600 text-white flex items-center justify-center cursor-pointer"
                    aria-label={t.delete}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={closeStoryViewer}
                  className="w-8 h-8 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center cursor-pointer"
                  aria-label={t.close}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
              );
            })()}

            <div className="relative z-10 p-5">
              <p className="text-white text-lg font-medium leading-relaxed">
                {activeStory.caption}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
