import { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  Camera,
  Film,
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
  GALLERY_PRESETS,
  POST_BG_OPTIONS,
  getVideoEmbedInfo,
} from '../lib/assets';
import { uploadChunkedVideoFile } from '../lib/firestoreService';
import { TRANSLATIONS } from '../lib/i18n';
import { compressImageFileToDataUrl } from '../lib/imageUpload';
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
}

export function PostComposer({
  profile,
  language,
  onSubmitPost,
  inputRef,
}: PostComposerProps) {
  const t = TRANSLATIONS[language];
  const photoInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [selectedVideoFile, setSelectedVideoFile] = useState<File | null>(null);
  const [localVideoPreviewUrl, setLocalVideoPreviewUrl] = useState('');
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [bgStyle, setBgStyle] = useState<PostBgStyle>('none');

  const [mediaPanel, setMediaPanel] = useState<'none' | 'photo' | 'video'>('none');
  const [pollOpen, setPollOpen] = useState(false);
  const [pollChoices, setPollChoices] = useState<string[]>(['', '']);
  const [showFeelingPicker, setShowFeelingPicker] = useState(false);
  const [showLocationInput, setShowLocationInput] = useState(false);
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

  const validPollChoices = pollChoices.map((c) => c.trim()).filter(Boolean);
  const hasMedia = Boolean(imageUrl.trim() || videoUrl.trim() || selectedVideoFile);
  const canSubmit =
    Boolean(content.trim() || hasMedia) &&
    (!pollOpen || (Boolean(content.trim()) && validPollChoices.length >= 2)) &&
    !posting &&
    !processingMedia;

  const activeBgOption =
    !hasMedia && mediaPanel === 'none' && !pollOpen && bgStyle !== 'none'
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
    setVideoUrl('');
    setUploadProgress(null);
  };

  const handlePhotoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setPostError('');
    setProcessingMedia(true);
    try {
      const compressed = await compressImageFileToDataUrl(file, {
        maxWidth: 960,
        maxHeight: 720,
        maxLength: SCHEMA_LIMITS.POST_IMAGE_MAX - 1000,
      });
      setImageUrl(compressed);
      setBgStyle('none');
    } catch {
      setPostError(t.photoTooLargeError);
    } finally {
      setProcessingMedia(false);
    }
  };

  const handleVideoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setPostError('');
    if (file.size > SCHEMA_LIMITS.POST_VIDEO_FILE_MAX_BYTES) {
      setPostError(t.videoTooLargeError);
      return;
    }
    if (localVideoPreviewUrl) {
      URL.revokeObjectURL(localVideoPreviewUrl);
    }
    const objectUrl = URL.createObjectURL(file);
    setSelectedVideoFile(file);
    setLocalVideoPreviewUrl(objectUrl);
    setVideoUrl('');
    setBgStyle('none');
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

      await onSubmitPost({
        content: content.trim(),
        imageUrl: pollOpen ? '' : imageUrl.trim(),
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
      setMediaPanel('none');
      setPollOpen(false);
      setPollChoices(['', '']);
      setShowFeelingPicker(false);
      setShowLocationInput(false);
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

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3"
    >
      <div className="flex items-start gap-3">
        <Avatar src={profile.avatarUrl} name={profile.displayName} size="md" />
        <div className="flex-1 min-w-0 space-y-2">
          {activeBgOption ? (
            <div
              className={`rounded-xl overflow-hidden ${activeBgOption.className} transition-all`}
            >
              <textarea
                ref={inputRef}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                maxLength={SCHEMA_LIMITS.POST_CONTENT_MAX}
                rows={4}
                placeholder={`${t.whatsOnYourMind}, ${profile.displayName.split(' ')[0]}?`}
                className="w-full resize-none bg-transparent text-white placeholder:text-white/80 text-center font-display font-bold text-xl sm:text-2xl py-8 px-6 min-h-[160px] leading-snug focus:outline-none"
              />
            </div>
          ) : (
            <textarea
              ref={inputRef}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              maxLength={SCHEMA_LIMITS.POST_CONTENT_MAX}
              rows={2}
              placeholder={`${t.whatsOnYourMind}, ${profile.displayName.split(' ')[0]}?`}
              className="w-full resize-none rounded-xl bg-[#F0F2F5] dark:bg-slate-900 border border-transparent focus:border-[#1877F2] focus:bg-white dark:focus:bg-slate-950 px-4 py-3 text-[18px] leading-snug text-slate-900 dark:text-slate-100 placeholder:text-slate-500 focus:outline-none transition-colors"
            />
          )}

          {/* Background color swatches when composer is in plain text mode */}
          {!hasMedia && mediaPanel === 'none' && !pollOpen && (
            <div className="flex items-center gap-2 pt-0.5 flex-wrap">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.postBackgroundLabel}:
              </span>
              <div className="flex items-center gap-1.5">
                {POST_BG_OPTIONS.map((opt) => {
                  const selected = bgStyle === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setBgStyle(opt.id)}
                      title={opt.label}
                      aria-label={opt.label}
                      className={`w-6 h-6 rounded-md cursor-pointer transition-transform ${
                        opt.id === 'none'
                          ? 'bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-600'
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
            </div>
          )}

          {(feeling || location) && (
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              {feeling && (
                <span className="inline-flex items-center gap-1">
                  <span>{feeling}</span>
                  <button
                    type="button"
                    onClick={() => setFeeling('')}
                    className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
                    aria-label="Clear feeling"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {feeling && location && <span aria-hidden="true">·</span>}
              {location && (
                <span className="inline-flex items-center gap-1">
                  <span>{location}</span>
                  <button
                    type="button"
                    onClick={() => setLocation('')}
                    className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
                    aria-label="Clear location"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Photo Picker Panel */}
      {mediaPanel === 'photo' && (
        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t.chooseImage}
            </span>
            <div className="flex items-center gap-2">
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoFileChange}
                className="hidden"
              />
              <button
                type="button"
                disabled={processingMedia}
                onClick={() => photoInputRef.current?.click()}
                className="px-3 py-1.5 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] disabled:opacity-60 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>{processingMedia ? t.photoProcessing : t.uploadFromDevice}</span>
              </button>
              {imageUrl && (
                <button
                  type="button"
                  onClick={() => setImageUrl('')}
                  className="text-xs font-medium text-red-600 hover:underline cursor-pointer"
                >
                  {t.removeImage}
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {GALLERY_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setImageUrl(preset.url);
                  setBgStyle('none');
                }}
                className={`aspect-[4/3] rounded-lg overflow-hidden border-2 cursor-pointer ${
                  imageUrl === preset.url ? 'border-[#1877F2]' : 'border-transparent'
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

          <input
            type="url"
            value={imageUrl.startsWith('data:') ? '' : imageUrl}
            onChange={(e) => {
              setImageUrl(e.target.value);
              if (e.target.value.trim()) setBgStyle('none');
            }}
            placeholder={t.customImageUrl}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
          />
        </div>
      )}

      {/* Video Picker Panel */}
      {mediaPanel === 'video' && (
        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Film className="w-4 h-4 text-[#1877F2]" />
              <span>{t.videoLabel}</span>
            </span>
            <div className="flex items-center gap-2">
              <input
                ref={videoInputRef}
                type="file"
                accept="video/*"
                onChange={handleVideoFileChange}
                className="hidden"
              />
              <button
                type="button"
                disabled={processingMedia || posting}
                onClick={() => videoInputRef.current?.click()}
                className="px-3.5 py-2 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Video className="w-4 h-4" />
                <span>{t.videoFromDevice}</span>
              </button>
              {(videoUrl || selectedVideoFile) && (
                <button
                  type="button"
                  onClick={clearSelectedVideo}
                  className="text-xs font-medium text-red-600 hover:underline cursor-pointer"
                >
                  {t.removeVideo}
                </button>
              )}
            </div>
          </div>

          <input
            type="url"
            value={videoUrl.startsWith('data:') ? '' : videoUrl}
            onChange={(e) => {
              if (selectedVideoFile) clearSelectedVideo();
              setVideoUrl(e.target.value);
              if (e.target.value.trim()) setBgStyle('none');
            }}
            placeholder={t.videoUrlPlaceholder}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
          />
        </div>
      )}

      {/* Poll Builder Panel */}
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

          <p className="text-sm text-slate-500 dark:text-slate-400">{t.pollQuestionHint}</p>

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
                    className="w-8 h-8 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 flex items-center justify-center cursor-pointer shrink-0"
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

      {showFeelingPicker && (
        <div className="flex flex-wrap gap-1.5 pt-1">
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

      {showLocationInput && (
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            maxLength={SCHEMA_LIMITS.LOCATION_MAX}
            placeholder="Kano, Abuja, Lagos..."
            className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
          />
        </div>
      )}

      {/* Photo Preview */}
      {imageUrl && (
        <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 max-h-64">
          <SafeImage src={imageUrl} alt="Post preview" className="w-full h-56 object-cover" />
          <button
            type="button"
            onClick={() => setImageUrl('')}
            className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 text-white flex items-center justify-center cursor-pointer"
            aria-label={t.removeImage}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Video Preview */}
      {videoPreview && (
        <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-black">
          {videoPreview.kind === 'iframe' ? (
            <div className="aspect-video w-full">
              <iframe
                src={videoPreview.src}
                title="Video preview"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>
          ) : (
            <video
              src={videoPreview.src}
              controls
              playsInline
              className="w-full max-h-72 bg-black"
            />
          )}
          {selectedVideoFile && (
            <div className="absolute top-2 left-2 px-2.5 py-1 rounded-md bg-black/70 text-white text-xs font-medium tabular-nums">
              {(selectedVideoFile.size / (1024 * 1024)).toFixed(1)} MB
            </div>
          )}
          <button
            type="button"
            onClick={clearSelectedVideo}
            className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/70 text-white flex items-center justify-center cursor-pointer z-10"
            aria-label={t.removeVideo}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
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

      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 flex-wrap">
          <button
            type="button"
            onClick={() => {
              setPollOpen(false);
              setMediaPanel((m) => (m === 'photo' ? 'none' : 'photo'));
              setBgStyle('none');
            }}
            className={`px-3 py-2 rounded-lg text-sm font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
              mediaPanel === 'photo'
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <ImageIcon className="w-4 h-4 text-emerald-600" />
            <span>{t.photo}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setPollOpen(false);
              setMediaPanel((m) => (m === 'video' ? 'none' : 'video'));
              setBgStyle('none');
            }}
            className={`px-3 py-2 rounded-lg text-sm font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
              mediaPanel === 'video'
                ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Video className="w-4 h-4 text-rose-600" />
            <span>{t.videoLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !pollOpen;
              setPollOpen(next);
              if (next) {
                setMediaPanel('none');
                setImageUrl('');
                clearSelectedVideo();
                setBgStyle('none');
              }
            }}
            className={`px-3 py-2 rounded-lg text-sm font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
              pollOpen
                ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>{t.pollToggleLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowFeelingPicker((v) => !v)}
            className="px-3 py-2 rounded-lg text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Smile className="w-4 h-4 text-amber-500" />
            <span>{t.feeling}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowLocationInput((v) => !v)}
            className="px-3 py-2 rounded-lg text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <MapPin className="w-4 h-4 text-sky-500" />
            <span>{t.location}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setVisibility((v) => (v === 'public' ? 'private' : 'public'))}
            className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            {visibility === 'public' ? (
              <Globe className="w-3.5 h-3.5" />
            ) : (
              <Lock className="w-3.5 h-3.5" />
            )}
            <span>{visibility === 'public' ? t.publicLabel : t.privateLabel}</span>
          </button>

          <button
            type="submit"
            disabled={!canSubmit}
            className="px-5 py-2 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] disabled:opacity-50 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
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
  );
}
