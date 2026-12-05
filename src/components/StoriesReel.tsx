import { useEffect, useMemo, useRef, useState } from 'react';
import { Camera, Film, Play, Plus, Trash2, Video, X } from 'lucide-react';
import { getVideoEmbedInfo } from '../lib/assets';
import { useBackNavigation } from '../lib/BackNavigationContext';
import {
  loadChunkedVideoBlobUrl,
  uploadChunkedVideoFile,
} from '../lib/firestoreService';
import { TRANSLATIONS } from '../lib/i18n';
import { compressImageFileToDataUrl } from '../lib/imageUpload';
import { formatRelativeTime } from '../lib/timeFormat';
import {
  SCHEMA_LIMITS,
  type LanguageCode,
  type PublicProfile,
  type Story,
  type StoryBgStyle,
} from '../types';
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

function isVideoStory(mediaUrl: string | undefined): boolean {
  if (!mediaUrl) return false;
  return mediaUrl.startsWith('chunked://') || mediaUrl.startsWith('data:video/');
}

function StoryVideoViewer({
  mediaUrl,
  loadingLabel,
}: {
  mediaUrl: string;
  loadingLabel: string;
}) {
  const info = getVideoEmbedInfo(mediaUrl);
  const [blobUrl, setBlobUrl] = useState('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setFailed(false);
    setBlobUrl('');
    if (info?.kind === 'chunked' && info.uploadId) {
      loadChunkedVideoBlobUrl(info.uploadId)
        .then((url) => {
          if (!cancelled) setBlobUrl(url);
        })
        .catch(() => {
          if (!cancelled) setFailed(true);
        });
    }
    return () => {
      cancelled = true;
    };
  }, [info?.kind, info?.uploadId]);

  const videoSrc = info?.kind === 'chunked' ? blobUrl : info?.src || '';

  if (failed) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-950 text-slate-300 text-sm">
        <Film className="w-8 h-8" />
        <span>Video unavailable</span>
      </div>
    );
  }

  if (!videoSrc) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-950 text-slate-200 text-sm font-medium">
        <Film className="w-8 h-8 text-[#1877F2] animate-pulse" />
        <span>{loadingLabel}</span>
      </div>
    );
  }

  return (
    <video
      src={videoSrc}
      controls
      autoPlay
      playsInline
      className="absolute inset-0 w-full h-full object-contain bg-black"
    />
  );
}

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
  const photoInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const profileMap = useMemo(
    () => new Map(profiles.map((p) => [p.uid, p])),
    [profiles]
  );

  const [composerOpen, setComposerOpen] = useState(false);
  const [activeStory, setActiveStory] = useState<Story | null>(null);
  const [caption, setCaption] = useState('');
  const [selectedImage, setSelectedImage] = useState('');
  const [selectedVideoFile, setSelectedVideoFile] = useState<File | null>(null);
  const [localVideoPreviewUrl, setLocalVideoPreviewUrl] = useState('');
  const [bgStyle, setBgStyle] = useState<StoryBgStyle>('cobalt');
  const [processingMedia, setProcessingMedia] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [storyError, setStoryError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      if (localVideoPreviewUrl) {
        URL.revokeObjectURL(localVideoPreviewUrl);
      }
    };
  }, [localVideoPreviewUrl]);

  const clearSelectedVideo = () => {
    if (localVideoPreviewUrl) {
      URL.revokeObjectURL(localVideoPreviewUrl);
    }
    setSelectedVideoFile(null);
    setLocalVideoPreviewUrl('');
    setUploadProgress(null);
  };

  const openComposer = () => {
    setStoryError('');
    setComposerOpen(true);
    pushOverlay('story-composer', () => setComposerOpen(false));
  };

  const closeComposer = () => {
    if (submitting) return;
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

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setStoryError('');
    setProcessingMedia(true);
    try {
      const compressed = await compressImageFileToDataUrl(file, {
        maxWidth: 900,
        maxHeight: 1200,
        maxLength: SCHEMA_LIMITS.POST_IMAGE_MAX - 1000,
      });
      clearSelectedVideo();
      setSelectedImage(compressed);
    } catch {
      setStoryError(t.photoTooLargeError);
    } finally {
      setProcessingMedia(false);
    }
  };

  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setStoryError('');
    if (file.size > SCHEMA_LIMITS.POST_VIDEO_FILE_MAX_BYTES) {
      setStoryError(t.videoTooLargeError);
      return;
    }
    if (localVideoPreviewUrl) {
      URL.revokeObjectURL(localVideoPreviewUrl);
    }
    setSelectedImage('');
    setSelectedVideoFile(file);
    setLocalVideoPreviewUrl(URL.createObjectURL(file));
  };

  const hasMedia = Boolean(selectedImage || selectedVideoFile);
  const canPublish =
    Boolean(caption.trim() || hasMedia) && !submitting && !processingMedia;

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canPublish) return;
    setStoryError('');
    setSubmitting(true);
    try {
      let mediaUrl = selectedImage;
      if (selectedVideoFile) {
        setUploadProgress(5);
        mediaUrl = await uploadChunkedVideoFile(
          selectedVideoFile,
          currentUser.uid,
          'public',
          (pct) => setUploadProgress(pct)
        );
      }
      await onCreateStory({
        caption: caption.trim(),
        mediaUrl,
        bgStyle: mediaUrl ? 'photo' : bgStyle,
      });
      setCaption('');
      setSelectedImage('');
      clearSelectedVideo();
      setComposerOpen(false);
      dismissOverlay('story-composer');
    } catch (err) {
      setStoryError(
        err instanceof Error && err.message
          ? err.message
          : 'Unable to publish story right now.'
      );
    } finally {
      setUploadProgress(null);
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
            const videoStory = isVideoStory(story.mediaUrl);
            const bgClass = videoStory
              ? 'bg-gradient-to-br from-slate-800 via-slate-900 to-[#0B4EA2]'
              : story.bgStyle !== 'photo' && !story.mediaUrl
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
                {story.mediaUrl && !videoStory ? (
                  <SafeImage
                    src={story.mediaUrl}
                    alt={story.caption || authorName}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  />
                ) : videoStory ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 p-3">
                    <span className="w-11 h-11 rounded-full bg-white/20 backdrop-blur-xs text-white flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Play className="w-5 h-5 fill-white ml-0.5" />
                    </span>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-white/85">
                      {t.videoLabel}
                    </span>
                  </div>
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center p-3">
                    <p className="text-white text-sm font-semibold text-center line-clamp-4 leading-snug">
                      {story.caption}
                    </p>
                  </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-black/25" />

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

      {/* Story Composer Modal (Phone Photo & Short Video Only — Zero Links) */}
      {composerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={closeComposer}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                {t.addStory}
              </h3>
              <button
                type="button"
                disabled={submitting}
                onClick={closeComposer}
                aria-label={t.close}
                className="w-9 h-9 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handlePublish} className="p-5 space-y-4">
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="hidden"
              />
              <input
                ref={videoInputRef}
                type="file"
                accept="video/*"
                onChange={handleVideoChange}
                className="hidden"
              />

              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.phoneMediaOnlyHint}
              </p>

              {/* Device Photo & Short Video Pickers */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={processingMedia || submitting}
                  onClick={() => photoInputRef.current?.click()}
                  className="min-h-[46px] px-3 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-900/60 text-emerald-700 dark:text-emerald-300 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <Camera className="w-4 h-4 shrink-0" />
                  <span className="truncate">{t.uploadFromDevice}</span>
                </button>

                <button
                  type="button"
                  disabled={processingMedia || submitting}
                  onClick={() => videoInputRef.current?.click()}
                  className="min-h-[46px] px-3 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-950/70 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <Video className="w-4 h-4 shrink-0" />
                  <span className="truncate">{t.chooseVideoFromPhone}</span>
                </button>
              </div>

              {processingMedia && (
                <p className="text-xs font-semibold text-[#1877F2]">
                  {t.photoProcessing}
                </p>
              )}

              {/* Selected Photo Preview */}
              {selectedImage && (
                <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-black">
                  <SafeImage
                    src={selectedImage}
                    alt="Story photo preview"
                    className="w-full max-h-56 object-contain"
                  />
                  <button
                    type="button"
                    onClick={() => setSelectedImage('')}
                    aria-label={t.removeImage}
                    className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/70 text-white flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Selected Short Video Preview */}
              {localVideoPreviewUrl && (
                <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-black">
                  <video
                    src={localVideoPreviewUrl}
                    controls
                    playsInline
                    className="w-full max-h-56 bg-black"
                  />
                  {selectedVideoFile && (
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/70 text-white text-xs font-medium tabular-nums">
                      {(selectedVideoFile.size / (1024 * 1024)).toFixed(1)} MB
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={clearSelectedVideo}
                    aria-label={t.removeVideo}
                    className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/70 text-white flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              <div>
                <textarea
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  maxLength={SCHEMA_LIMITS.STORY_CAPTION_MAX}
                  rows={2}
                  placeholder={t.storyCaptionPlaceholder}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                />
              </div>

              {!hasMedia && (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {t.colorCardLabel}:
                  </span>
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

              {uploadProgress !== null && (
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#1877F2] tabular-nums">
                    <span>{t.uploadingVideo}</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-[#1877F2] transition-all duration-150"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {storyError && (
                <p className="text-xs font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg px-3 py-2">
                  {storyError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={closeComposer}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  disabled={!canPublish}
                  className="px-5 py-2 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] disabled:opacity-50 text-white text-sm font-semibold cursor-pointer"
                >
                  {submitting
                    ? uploadProgress !== null
                      ? `${uploadProgress}%`
                      : t.posting
                    : t.publishStory}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Story Viewer Modal */}
      {activeStory && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={closeStoryViewer}
        >
          <div
            className={`relative w-full max-w-sm h-[540px] rounded-2xl overflow-hidden flex flex-col justify-between ${
              activeStory.bgStyle !== 'photo' && !activeStory.mediaUrl
                ? BG_MAP[activeStory.bgStyle] || BG_MAP.cobalt
                : 'bg-black'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {activeStory.mediaUrl &&
              (isVideoStory(activeStory.mediaUrl) ? (
                <StoryVideoViewer
                  mediaUrl={activeStory.mediaUrl}
                  loadingLabel={t.loadingVideo}
                />
              ) : (
                <SafeImage
                  src={activeStory.mediaUrl}
                  alt={activeStory.caption || activeStory.authorName}
                  className="absolute inset-0 w-full h-full object-contain bg-black"
                />
              ))}

            <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/70 to-transparent" />
            {activeStory.caption.trim() && !isVideoStory(activeStory.mediaUrl) && (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/80 to-transparent" />
            )}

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
                        className="w-9 h-9 rounded-full bg-black/50 hover:bg-red-600 text-white flex items-center justify-center cursor-pointer"
                        aria-label={t.delete}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={closeStoryViewer}
                      className="w-9 h-9 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center cursor-pointer"
                      aria-label={t.close}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })()}

            {activeStory.caption.trim() && (
              <div
                className={`relative z-10 p-5 ${
                  isVideoStory(activeStory.mediaUrl) ? 'mb-12 pointer-events-none' : ''
                }`}
              >
                <p className="text-white text-base sm:text-lg font-medium leading-relaxed drop-shadow">
                  {activeStory.caption}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
