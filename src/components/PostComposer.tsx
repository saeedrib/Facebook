import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  ChevronDown,
  ChevronLeft,
  Globe,
  Image as ImageIcon,
  Lock,
  MapPin,
  Plus,
  Smile,
  Video,
  X,
} from 'lucide-react';
import {
  FEELING_PRESETS,
  POST_BG_OPTIONS,
  getVideoEmbedInfo,
} from '../lib/assets';
import { useBackNavigation } from '../lib/BackNavigationContext';
import { uploadChunkedVideoFile } from '../lib/firestoreService';
import { TRANSLATIONS } from '../lib/i18n';
import {
  compressImageFileToDataUrl,
  extractVideoThumbnailDataUrl,
} from '../lib/imageUpload';
import {
  SCHEMA_LIMITS,
  type LanguageCode,
  type PostBgStyle,
  type PostVisibility,
  type PublicProfile,
} from '../types';
import { Avatar, SafeImage } from './MediaPrimitives';

interface PostComposerProps {
  profile: PublicProfile;
  language: LanguageCode;
  onSubmitPost: (payload: {
    content: string;
    imageUrl?: string;
    videoUrl?: string;
    bgStyle?: PostBgStyle;
    visibility: PostVisibility;
    feeling?: string;
    location?: string;
    pollOptions?: string[];
  }) => Promise<void>;
  inputRef?: React.RefObject<HTMLTextAreaElement | null>;
  openSignal?: number;
  onOpenSignalConsumed?: () => void;
  openVideoSignal?: number;
  onOpenVideoSignalConsumed?: () => void;
}

export function PostComposer({
  profile,
  language,
  onSubmitPost,
  inputRef,
  openSignal = 0,
  onOpenSignalConsumed,
  openVideoSignal = 0,
  onOpenVideoSignalConsumed,
}: PostComposerProps) {
  const t = TRANSLATIONS[language];
  const { pushOverlay, dismissOverlay } = useBackNavigation();
  const mediaInputRef = useRef<HTMLInputElement>(null);
  const localTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [selectedVideoFile, setSelectedVideoFile] = useState<File | null>(null);
  const [localVideoPreviewUrl, setLocalVideoPreviewUrl] = useState('');
  const [videoThumbnailUrl, setVideoThumbnailUrl] = useState('');
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [bgStyle, setBgStyle] = useState<PostBgStyle>('none');
  const [showBgSwatches, setShowBgSwatches] = useState(true);

  const [pollOpen, setPollOpen] = useState(false);
  const [pollChoices, setPollChoices] = useState<string[]>(['', '']);
  const [showFeelingPicker, setShowFeelingPicker] = useState(false);
  const [showLocationInput, setShowLocationInput] = useState(false);
  const [showVideoLinkInput, setShowVideoLinkInput] = useState(false);
  const [feeling, setFeeling] = useState('');
  const [location, setLocation] = useState('');
  const [visibility, setVisibility] = useState<PostVisibility>('public');
  const [processingMedia, setProcessingMedia] = useState(false);
  const [posting, setPosting] = useState(false);
  const [postError, setPostError] = useState('');

  useEffect(() => {
    return () => {
      if (localVideoPreviewUrl) {
        URL.revokeObjectURL(localVideoPreviewUrl);
      }
    };
  }, [localVideoPreviewUrl]);

  const focusTextarea = () => {
    setTimeout(() => {
      const target = inputRef?.current || localTextareaRef.current;
      target?.focus();
    }, 60);
  };

  const openModal = (triggerMediaPicker = false) => {
    setModalOpen(true);
    pushOverlay('post-composer-modal', () => setModalOpen(false));
    if (triggerMediaPicker) {
      setTimeout(() => mediaInputRef.current?.click(), 120);
    } else {
      focusTextarea();
    }
  };

  const closeModal = () => {
    setModalOpen(false);
    dismissOverlay('post-composer-modal');
  };

  useEffect(() => {
    if (openSignal > 0) {
      openModal(false);
      onOpenSignalConsumed?.();
    }
  }, [openSignal]);

  useEffect(() => {
    if (openVideoSignal > 0) {
      setShowVideoLinkInput(true);
      setPollOpen(false);
      setBgStyle('none');
      openModal(false);
      onOpenVideoSignalConsumed?.();
    }
  }, [openVideoSignal]);

  const validPollChoices = pollChoices.map((c) => c.trim()).filter(Boolean);
  const hasMedia = Boolean(imageUrl.trim() || videoUrl.trim() || selectedVideoFile);
  const canSubmit =
    Boolean(content.trim() || hasMedia) &&
    (!pollOpen || (Boolean(content.trim()) && validPollChoices.length >= 2)) &&
    !posting &&
    !processingMedia;

  const activeBgOption =
    !hasMedia && !pollOpen && bgStyle !== 'none'
      ? POST_BG_OPTIONS.find((opt) => opt.id === bgStyle)
      : undefined;

  const videoPreview = localVideoPreviewUrl
    ? { kind: 'video' as const, src: localVideoPreviewUrl }
    : getVideoEmbedInfo(videoUrl);

  const clearSelectedVideo = () => {
    if (localVideoPreviewUrl) {
      URL.revokeObjectURL(localVideoPreviewUrl);
    }
    setSelectedVideoFile(null);
    setLocalVideoPreviewUrl('');
    setVideoThumbnailUrl('');
    setVideoUrl('');
    setUploadProgress(null);
  };

  const handleMediaFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setPostError('');
    setPollOpen(false);

    if (file.type.startsWith('video/')) {
      if (file.size > SCHEMA_LIMITS.POST_VIDEO_FILE_MAX_BYTES) {
        setPostError(t.videoTooLargeError);
        return;
      }
      if (localVideoPreviewUrl) {
        URL.revokeObjectURL(localVideoPreviewUrl);
      }
      setImageUrl('');
      setSelectedVideoFile(file);
      setLocalVideoPreviewUrl(URL.createObjectURL(file));
      setVideoThumbnailUrl('');
      setVideoUrl('');
      setBgStyle('none');
      void extractVideoThumbnailDataUrl(file).then((thumb) => {
        if (thumb) setVideoThumbnailUrl(thumb);
      });
      return;
    }

    if (file.type.startsWith('image/')) {
      setProcessingMedia(true);
      try {
        const compressed = await compressImageFileToDataUrl(file, {
          maxWidth: 720,
          maxHeight: 720,
          maxLength: 78000,
        });
        clearSelectedVideo();
        setImageUrl(compressed);
        setBgStyle('none');
      } catch {
        setPostError(t.photoTooLargeError);
      } finally {
        setProcessingMedia(false);
      }
      return;
    }

    setPostError(t.photoTooLargeError);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setPostError('');
    setPosting(true);
    try {
      let finalVideoUrl = videoUrl.trim();
      if (selectedVideoFile) {
        setUploadProgress(5);
        finalVideoUrl = await uploadChunkedVideoFile(
          selectedVideoFile,
          profile.uid,
          visibility,
          (pct) => setUploadProgress(pct)
        );
      }

      let thumbForVideo = videoThumbnailUrl;
      if (selectedVideoFile && !thumbForVideo) {
        thumbForVideo = await extractVideoThumbnailDataUrl(selectedVideoFile).catch(() => '');
      }

      await onSubmitPost({
        content: content.trim(),
        imageUrl: pollOpen ? '' : (imageUrl.trim() || thumbForVideo),
        videoUrl: pollOpen ? '' : finalVideoUrl,
        bgStyle: !hasMedia && !pollOpen ? bgStyle : 'none',
        visibility,
        feeling,
        location,
        pollOptions: pollOpen ? validPollChoices.slice(0, 4) : undefined,
      });

      setContent('');
      setImageUrl('');
      clearSelectedVideo();
      setBgStyle('none');
      setFeeling('');
      setLocation('');
      setPollOpen(false);
      setPollChoices(['', '']);
      setShowFeelingPicker(false);
      setShowLocationInput(false);
      setShowVideoLinkInput(false);
      closeModal();
    } catch (err) {
      setPostError(
        err instanceof Error && err.message
          ? err.message
          : 'Unable to publish post right now.'
      );
    } finally {
      setUploadProgress(null);
      setPosting(false);
    }
  };

  const setTextareaRefs = (el: HTMLTextAreaElement | null) => {
    localTextareaRef.current = el;
    if (inputRef) {
      inputRef.current = el;
    }
  };

  return (
    <>
      {/* Hidden device photo/video picker shared between quick Photo button and Create Post modal */}
      <input
        ref={mediaInputRef}
        type="file"
        accept="image/*,video/*"
        onChange={handleMediaFileChange}
        className="hidden"
      />

      {/* Facebook-style Compact Home Status Bar */}
      <div className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 flex items-center gap-2.5">
        <div className="relative shrink-0">
          <Avatar src={profile.avatarUrl} name={profile.displayName} size="md" />
          <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#31A24C] ring-2 ring-white dark:ring-[#181F29]" />
        </div>

        <button
          type="button"
          onClick={() => openModal(false)}
          className="flex-1 min-h-[44px] px-4 py-2 rounded-full bg-[#F0F2F5] dark:bg-slate-800/90 hover:bg-slate-200/80 dark:hover:bg-slate-800 text-left text-[15px] sm:text-base text-slate-600 dark:text-slate-300 font-normal truncate cursor-pointer transition-colors"
        >
          {t.whatsOnYourMind}
        </button>

        <button
          type="button"
          onClick={() => openModal(true)}
          className="min-h-[44px] px-2.5 py-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 shrink-0 cursor-pointer transition-colors"
        >
          <span className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 flex items-center justify-center">
            <ImageIcon className="w-5 h-5 text-[#45BD62]" />
          </span>
          <span className="text-[12px] sm:text-sm font-semibold text-slate-700 dark:text-slate-200">
            {t.photo}
          </span>
        </button>
      </div>

      {/* Full Create Post Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.createPostTitle}
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget && !posting) closeModal();
          }}
        >
          <form
            onSubmit={handleSubmit}
            className="w-full h-full sm:h-auto sm:max-h-[90dvh] sm:max-w-[540px] bg-white dark:bg-[#181F29] sm:border sm:border-slate-200 dark:sm:border-slate-800 sm:rounded-2xl flex flex-col overflow-hidden shadow-2xl"
          >
            {/* Modal Header */}
            <div className="px-4 h-14 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  disabled={posting}
                  onClick={closeModal}
                  aria-label={t.close}
                  className="w-10 h-10 -ml-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center cursor-pointer shrink-0"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <h2 className="font-display font-bold text-[19px] text-slate-900 dark:text-white truncate">
                  {t.createPostTitle}
                </h2>
              </div>

              <button
                type="submit"
                disabled={!canSubmit}
                className={`px-3 py-1.5 rounded-lg text-[16px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  canSubmit
                    ? 'text-[#1877F2] hover:bg-[#1877F2]/10'
                    : 'text-slate-300 dark:text-slate-600 cursor-not-allowed'
                }`}
              >
                {posting
                  ? uploadProgress !== null
                    ? `${uploadProgress}%`
                    : t.posting
                  : t.postButton}
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-4 pt-4 pb-3 space-y-4">
              {/* Author + Privacy Dropdown Pill */}
              <div className="flex items-center gap-3">
                <Avatar src={profile.avatarUrl} name={profile.displayName} size="md" />
                <div className="min-w-0 space-y-1">
                  <p className="font-display font-bold text-[16px] text-slate-900 dark:text-white truncate">
                    {profile.displayName}
                    {feeling ? ` — ${feeling}` : ''}
                    {location ? ` · ${location}` : ''}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setVisibility((v) => (v === 'public' ? 'private' : 'public'))
                    }
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#E4E6EB] dark:bg-slate-800 hover:bg-slate-300/70 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 cursor-pointer transition-colors"
                  >
                    {visibility === 'public' ? (
                      <Globe className="w-3.5 h-3.5" />
                    ) : (
                      <Lock className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {visibility === 'public' ? t.publicLabel : t.privateLabel}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 opacity-75" />
                  </button>
                </div>
              </div>

              {/* Active Feeling/Location Clear Chips */}
              {(feeling || location) && (
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {feeling && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 font-medium">
                      <span>{feeling}</span>
                      <button
                        type="button"
                        onClick={() => setFeeling('')}
                        aria-label="Clear feeling"
                        className="cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  )}
                  {location && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 font-medium">
                      <MapPin className="w-3 h-3" />
                      <span>{location}</span>
                      <button
                        type="button"
                        onClick={() => setLocation('')}
                        aria-label="Clear location"
                        className="cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  )}
                </div>
              )}

              {/* Text Input Area */}
              {activeBgOption ? (
                <div
                  className={`rounded-2xl overflow-hidden ${activeBgOption.className} transition-all`}
                >
                  <textarea
                    ref={setTextareaRefs}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    maxLength={SCHEMA_LIMITS.POST_CONTENT_MAX}
                    rows={5}
                    placeholder={t.shareHighlightPlaceholder}
                    className="w-full resize-none bg-transparent text-white placeholder:text-white/80 text-center font-display font-bold text-2xl py-10 px-6 min-h-[200px] leading-snug focus:outline-none"
                  />
                </div>
              ) : (
                <textarea
                  ref={setTextareaRefs}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  maxLength={SCHEMA_LIMITS.POST_CONTENT_MAX}
                  rows={5}
                  placeholder={t.shareHighlightPlaceholder}
                  className="w-full resize-none bg-transparent text-[21px] leading-snug text-slate-900 dark:text-slate-100 placeholder:text-slate-400 min-h-[140px] focus:outline-none"
                />
              )}

              {/* Poll Builder */}
              {pollOpen && (
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <BarChart3 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      <span>{t.pollToggleLabel}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setPollOpen(false);
                        setPollChoices(['', '']);
                      }}
                      className="text-xs font-medium text-red-600 hover:underline cursor-pointer"
                    >
                      {t.removePoll}
                    </button>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t.pollQuestionHint}
                  </p>

                  <div className="space-y-2">
                    {pollChoices.map((choice, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={choice}
                          onChange={(e) => {
                            const next = [...pollChoices];
                            next[idx] = e.target.value;
                            setPollChoices(next);
                          }}
                          maxLength={SCHEMA_LIMITS.POLL_OPTION_MAX}
                          placeholder={`${t.pollOptionPlaceholder} ${idx + 1}`}
                          className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-base text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                        />
                        {pollChoices.length > 2 && (
                          <button
                            type="button"
                            onClick={() =>
                              setPollChoices((prev) => prev.filter((_, i) => i !== idx))
                            }
                            aria-label="Remove choice"
                            className="w-9 h-9 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 flex items-center justify-center cursor-pointer shrink-0"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  {pollChoices.length < 4 && (
                    <button
                      type="button"
                      onClick={() => setPollChoices((prev) => [...prev, ''])}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1877F2] hover:underline cursor-pointer pt-0.5"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{t.addPollOption}</span>
                    </button>
                  )}
                </div>
              )}

              {/* Feeling Presets */}
              {showFeelingPicker && (
                <div className="flex flex-wrap gap-1.5">
                  {FEELING_PRESETS.map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => {
                        setFeeling(f);
                        setShowFeelingPicker(false);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                        feeling === f
                          ? 'border-[#1877F2] bg-[#1877F2]/10 text-[#1877F2]'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              )}

              {/* Location Input */}
              {showLocationInput && (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    maxLength={SCHEMA_LIMITS.LOCATION_MAX}
                    placeholder="Kano, Abuja, Lagos..."
                    className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-base text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                  />
                </div>
              )}

              {/* Video Link / Reel Helper */}
              {showVideoLinkInput && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <Video className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                      <span>{t.videoLinkAction}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => mediaInputRef.current?.click()}
                      className="text-xs font-semibold text-[#1877F2] hover:underline cursor-pointer"
                    >
                      {t.videoFromDevice}
                    </button>
                  </div>
                  <input
                    type="url"
                    value={videoUrl}
                    onChange={(e) => {
                      setSelectedVideoFile(null);
                      setLocalVideoPreviewUrl('');
                      setImageUrl('');
                      setBgStyle('none');
                      setVideoUrl(e.target.value);
                    }}
                    maxLength={SCHEMA_LIMITS.URL_MAX}
                    placeholder={t.videoUrlPlaceholder}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                  />
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {t.videoStorageTip}
                  </p>
                </div>
              )}

              {/* Photo Preview */}
              {imageUrl && (
                <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
                  <SafeImage
                    src={imageUrl}
                    alt="Post preview"
                    className="w-full max-h-64 object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setImageUrl('')}
                    className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/65 text-white flex items-center justify-center cursor-pointer"
                    aria-label={t.removeImage}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Video Preview */}
              {videoPreview && (
                <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-black">
                  <video
                    src={videoPreview.src}
                    controls
                    playsInline
                    className="w-full max-h-64 bg-black"
                  />
                  {selectedVideoFile && (
                    <div className="absolute top-2 left-2 px-2.5 py-1 rounded-md bg-black/70 text-white text-xs font-medium tabular-nums">
                      {(selectedVideoFile.size / (1024 * 1024)).toFixed(1)} MB
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={clearSelectedVideo}
                    className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/70 text-white flex items-center justify-center cursor-pointer z-10"
                    aria-label={t.removeVideo}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {processingMedia && (
                <p className="text-xs font-semibold text-[#1877F2]">
                  {t.photoProcessing}
                </p>
              )}

              {uploadProgress !== null && (
                <div className="space-y-1.5">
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

              {postError && (
                <p className="text-xs font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg px-3 py-2">
                  {postError}
                </p>
              )}
            </div>

            {/* Bottom Controls Stack (Swatches + Vertical Action List + Post Button) */}
            <div className="border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-[#181F29] shrink-0 pb-[env(safe-area-inset-bottom)]">
              {/* Background Color Swatch Strip */}
              {!hasMedia && !pollOpen && (
                <div className="px-4 py-2.5 flex items-center gap-2 overflow-x-auto border-b border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setShowBgSwatches((s) => !s)}
                    aria-label={t.postBackgroundLabel}
                    className="w-8 h-8 rounded-lg bg-[#F0F2F5] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <ChevronLeft
                      className={`w-4 h-4 transition-transform ${
                        showBgSwatches ? '' : 'rotate-180'
                      }`}
                    />
                  </button>

                  {showBgSwatches &&
                    POST_BG_OPTIONS.map((opt) => {
                      const selected = bgStyle === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setBgStyle(opt.id)}
                          title={opt.label}
                          aria-label={opt.label}
                          className={`w-8 h-8 rounded-lg shrink-0 cursor-pointer transition-transform ${
                            opt.id === 'none'
                              ? 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600'
                              : opt.className
                          } ${
                            selected
                              ? 'ring-2 ring-offset-2 ring-[#1877F2] scale-105'
                              : 'hover:scale-105'
                          }`}
                        />
                      );
                    })}
                </div>
              )}

              {/* Clean Functional Action List */}
              <div className="px-2 py-1 divide-y divide-slate-100 dark:divide-slate-800/70">
                <button
                  type="button"
                  disabled={processingMedia || posting}
                  onClick={() => mediaInputRef.current?.click()}
                  className="w-full min-h-[46px] px-3 flex items-center gap-3.5 text-left text-[15px] font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/60 rounded-lg cursor-pointer transition-colors"
                >
                  <ImageIcon className="w-5 h-5 text-[#45BD62] shrink-0" />
                  <span>{t.photosVideosAction}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const next = !showVideoLinkInput;
                    setShowVideoLinkInput(next);
                    if (next) {
                      setPollOpen(false);
                      setBgStyle('none');
                    }
                  }}
                  className="w-full min-h-[46px] px-3 flex items-center gap-3.5 text-left text-[15px] font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/60 rounded-lg cursor-pointer transition-colors"
                >
                  <Video className="w-5 h-5 text-violet-600 dark:text-violet-400 shrink-0" />
                  <span>{t.videoLinkAction}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const next = !pollOpen;
                    setPollOpen(next);
                    if (next) {
                      setImageUrl('');
                      clearSelectedVideo();
                      setShowVideoLinkInput(false);
                      setBgStyle('none');
                    }
                  }}
                  className="w-full min-h-[46px] px-3 flex items-center gap-3.5 text-left text-[15px] font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/60 rounded-lg cursor-pointer transition-colors"
                >
                  <BarChart3 className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                  <span>{t.createPollAction}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowLocationInput((v) => !v)}
                  className="w-full min-h-[46px] px-3 flex items-center gap-3.5 text-left text-[15px] font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/60 rounded-lg cursor-pointer transition-colors"
                >
                  <MapPin className="w-5 h-5 text-[#F5533D] shrink-0" />
                  <span>{t.addLocationAction}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowFeelingPicker((v) => !v)}
                  className="w-full min-h-[46px] px-3 flex items-center gap-3.5 text-left text-[15px] font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/60 rounded-lg cursor-pointer transition-colors"
                >
                  <Smile className="w-5 h-5 text-[#F7B928] shrink-0" />
                  <span>{t.feelingActivityAction}</span>
                </button>
              </div>

              {/* Bottom Full-Width Blue Post Button */}
              <div className="p-4 pt-2">
                <button
                  type="submit"
                  disabled={!canSubmit}
                  className="w-full h-11 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 text-white font-display font-bold text-base transition-colors cursor-pointer"
                >
                  {posting
                    ? uploadProgress !== null
                      ? `${uploadProgress}%`
                      : t.posting
                    : t.postButton}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
