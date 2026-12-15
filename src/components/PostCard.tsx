import { useEffect, useId, useMemo, useRef, useState, type RefObject } from 'react';
import {
  Check,
  ChevronRight,
  Copy,
  Edit3,
  Film,
  Globe,
  ImagePlus,
  Lock,
  Maximize2,
  MessageSquare,
  MoreHorizontal,
  Play,
  Repeat2,
  Send,
  Share2,
  Star,
  ThumbsUp,
  Trash2,
  X,
} from 'lucide-react';
import { POST_BG_OPTIONS, getVideoEmbedInfo } from '../lib/assets';
import { shareNativeContent, triggerLightHaptic } from '../lib/nativeAndroid';
import { useBackNavigation } from '../lib/BackNavigationContext';
import {
  addPostComment,
  castPollVote,
  deletePost,
  deletePostComment,
  fetchPollVotes,
  hasUserLikedPost,
  loadChunkedVideoBlobUrl,
  sendPostStars,
  sharePost,
  sharePostToFeed,
  subscribePostComments,
  togglePostLike,
  updatePost,
} from '../lib/firestoreService';
import { compressImageFileToDataUrl } from '../lib/imageUpload';
import { TRANSLATIONS } from '../lib/i18n';
import { formatRelativeTime } from '../lib/timeFormat';
import {
  SCHEMA_LIMITS,
  type LanguageCode,
  type PollVote,
  type Post,
  type PostComment,
  type PostVisibility,
  type PublicProfile,
  type StarTier,
} from '../types';
import { Avatar, ImageLightbox, SafeImage, VerifiedBadge } from './MediaPrimitives';

interface PostCardProps {
  post: Post;
  currentUser: PublicProfile;
  profiles?: PublicProfile[];
  language: LanguageCode;
  authorVerified?: boolean;
  isAdmin?: boolean;
  onOpenProfile: (uid: string) => void;
}

const VIDEO_PLAY_EVENT = 'allinone:video-play';

function formatCompactCount(count: number): string {
  if (count >= 1_000_000) {
    return `${(count / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  }
  if (count >= 1_000) {
    return `${(count / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  return String(count);
}

function useAutoPauseVideo(
  videoRef: RefObject<HTMLVideoElement | null>,
  playerId: string,
  enabled: boolean
) {
  useEffect(() => {
    if (!enabled) return;
    const videoEl = videoRef.current;
    if (!videoEl) return;

    const pauseIfPlaying = () => {
      if (!videoEl.paused) {
        videoEl.pause();
      }
    };

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              if (document.fullscreenElement) return;
              for (const entry of entries) {
                if (!entry.isIntersecting || entry.intersectionRatio < 0.4) {
                  pauseIfPlaying();
                }
              }
            },
            {
              rootMargin: '-64px 0px 0px 0px',
              threshold: [0, 0.4],
            }
          )
        : null;

    observer?.observe(videoEl);

    const handleOtherVideoPlay = (event: Event) => {
      const activeId = (event as CustomEvent<string>).detail;
      if (activeId !== playerId) {
        pauseIfPlaying();
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        pauseIfPlaying();
      }
    };

    window.addEventListener(VIDEO_PLAY_EVENT, handleOtherVideoPlay);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      observer?.disconnect();
      window.removeEventListener(VIDEO_PLAY_EVENT, handleOtherVideoPlay);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [videoRef, playerId, enabled]);
}

function DirectVideoPlayer({ src, posterUrl }: { src: string; posterUrl?: string }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const playerId = useId();
  useAutoPauseVideo(videoRef, playerId, Boolean(src));

  return (
    <video
      ref={videoRef}
      src={src}
      poster={posterUrl || undefined}
      controls
      playsInline
      preload="metadata"
      onPlay={() => {
        window.dispatchEvent(new CustomEvent(VIDEO_PLAY_EVENT, { detail: playerId }));
      }}
      className="w-full max-h-[480px] bg-black"
    />
  );
}

function IframeVideoPlayer({
  src,
  title,
  provider,
}: {
  src: string;
  title: string;
  provider?: 'youtube' | 'vimeo';
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const playerId = useId();

  useEffect(() => {
    const containerEl = containerRef.current;
    if (!containerEl || !provider) return;

    const pauseIframe = () => {
      const targetWindow = iframeRef.current?.contentWindow;
      if (!targetWindow) return;
      if (provider === 'youtube') {
        targetWindow.postMessage(
          JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }),
          '*'
        );
      } else if (provider === 'vimeo') {
        targetWindow.postMessage(JSON.stringify({ method: 'pause' }), '*');
      }
    };

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              if (document.fullscreenElement) return;
              for (const entry of entries) {
                if (!entry.isIntersecting || entry.intersectionRatio < 0.4) {
                  pauseIframe();
                }
              }
            },
            {
              rootMargin: '-64px 0px 0px 0px',
              threshold: [0, 0.4],
            }
          )
        : null;

    observer?.observe(containerEl);

    const handleOtherVideoPlay = (event: Event) => {
      const activeId = (event as CustomEvent<string>).detail;
      if (activeId !== playerId) {
        pauseIframe();
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        pauseIframe();
      }
    };

    window.addEventListener(VIDEO_PLAY_EVENT, handleOtherVideoPlay);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      observer?.disconnect();
      window.removeEventListener(VIDEO_PLAY_EVENT, handleOtherVideoPlay);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [provider, playerId]);

  return (
    <div ref={containerRef} className="aspect-video w-full">
      <iframe
        ref={iframeRef}
        src={src}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className="w-full h-full border-0"
      />
    </div>
  );
}

function ChunkedVideoPlayer({
  uploadId,
  loadingLabel,
  posterUrl,
  nearViewport,
}: {
  uploadId: string;
  loadingLabel: string;
  posterUrl?: string;
  nearViewport: boolean;
}) {
  const [blobUrl, setBlobUrl] = useState<string>('');
  const [failed, setFailed] = useState(false);
  const [userInitiatedPlay, setUserInitiatedPlay] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const playerId = useId();

  useAutoPauseVideo(videoRef, playerId, Boolean(blobUrl));

  useEffect(() => {
    setBlobUrl('');
    setFailed(false);
    setUserInitiatedPlay(false);
  }, [uploadId]);

  useEffect(() => {
    if (!nearViewport && !userInitiatedPlay) return;
    if (blobUrl) return;
    let cancelled = false;
    setFailed(false);
    loadChunkedVideoBlobUrl(uploadId)
      .then((url) => {
        if (!cancelled) setBlobUrl(url);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [uploadId, nearViewport, userInitiatedPlay, blobUrl]);

  if (failed) {
    return (
      <div className="aspect-video w-full bg-slate-900 text-slate-400 flex flex-col items-center justify-center gap-2 text-xs">
        <Film className="w-6 h-6" />
        <span>Video unavailable</span>
      </div>
    );
  }

  if (!blobUrl) {
    if (posterUrl) {
      return (
        <button
          type="button"
          onClick={() => setUserInitiatedPlay(true)}
          className="relative block w-full max-h-[480px] bg-black overflow-hidden cursor-pointer group"
        >
          <img
            src={posterUrl}
            alt="Video preview"
            className="w-full max-h-[480px] object-contain mx-auto"
          />
          <span className="absolute inset-0 flex items-center justify-center bg-black/15 group-hover:bg-black/25 transition-colors">
            <span className="w-14 h-14 rounded-full bg-black/65 text-white flex items-center justify-center shadow-lg">
              <Play className="w-6 h-6 fill-white text-white ml-0.5" />
            </span>
          </span>
        </button>
      );
    }

    return (
      <div className="aspect-video w-full bg-slate-950 text-slate-300 flex flex-col items-center justify-center gap-2 text-xs font-medium">
        <Film className="w-6 h-6 text-[#1877F2] animate-pulse" />
        <span>{loadingLabel}</span>
      </div>
    );
  }

  return (
    <video
      ref={videoRef}
      src={blobUrl}
      poster={posterUrl || undefined}
      controls
      autoPlay={userInitiatedPlay}
      playsInline
      preload="auto"
      onPlay={() => {
        window.dispatchEvent(new CustomEvent(VIDEO_PLAY_EVENT, { detail: playerId }));
      }}
      className="w-full max-h-[480px] bg-black"
    />
  );
}

export function PostCard({
  post,
  currentUser,
  profiles = [],
  language,
  authorVerified,
  isAdmin = false,
  onOpenProfile,
}: PostCardProps) {
  const t = TRANSLATIONS[language];
  const { pushOverlay, dismissOverlay } = useBackNavigation();
  const cardRef = useRef<HTMLElement>(null);
  const shareMenuRef = useRef<HTMLDivElement>(null);
  const editPhotoInputRef = useRef<HTMLInputElement>(null);
  const baseLikesRef = useRef<number | null>(null);
  const preClickLikedRef = useRef<boolean | null>(null);

  const profileMap = useMemo(
    () => new Map(profiles.map((p) => [p.uid, p])),
    [profiles]
  );
  const liveAuthor =
    post.authorId === currentUser.uid ? currentUser : profileMap.get(post.authorId);
  const displayAuthorName = liveAuthor?.displayName || post.authorName;
  const displayAuthorAvatar = liveAuthor ? liveAuthor.avatarUrl : post.authorAvatar;
  const effectiveAuthorVerified = authorVerified ?? Boolean(liveAuthor?.isVerified);

  const [imageViewerOpen, setImageViewerOpen] = useState(false);
  const [nearViewport, setNearViewport] = useState(
    typeof IntersectionObserver === 'undefined'
  );

  const [serverLiked, setServerLiked] = useState(false);
  const [optimisticLike, setOptimisticLike] = useState<boolean | null>(null);
  const [liking, setLiking] = useState(false);

  const [pollVotes, setPollVotes] = useState<PollVote[]>([]);
  const [votingOption, setVotingOption] = useState<number | null>(null);

  const [commentsOpen, setCommentsOpen] = useState(false);
  const [comments, setComments] = useState<PostComment[]>([]);
  const [commentText, setCommentText] = useState('');
  const [sendingComment, setSendingComment] = useState(false);

  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);
  const [editImageUrl, setEditImageUrl] = useState(post.imageUrl);
  const [editLocation, setEditLocation] = useState(post.location);
  const [editLikesCount, setEditLikesCount] = useState(String(post.likesCount ?? 0));
  const [editVisibility, setEditVisibility] = useState<PostVisibility>(post.visibility);
  const [uploadingEditPhoto, setUploadingEditPhoto] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);

  const baseStarsRef = useRef<number | null>(null);
  const [shareMenuOpen, setShareMenuOpen] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string>('');
  const [actionError, setActionError] = useState('');

  const [starsModalOpen, setStarsModalOpen] = useState(false);
  const [selectedStars, setSelectedStars] = useState<StarTier>(50);
  const [starNote, setStarNote] = useState('');
  const [sendingStars, setSendingStars] = useState(false);
  const [optimisticStarsDelta, setOptimisticStarsDelta] = useState(0);
  const [starsFeedback, setStarsFeedback] = useState('');

  const openImageViewer = () => {
    setImageViewerOpen(true);
    pushOverlay(`post-image-${post.id}`, () => setImageViewerOpen(false));
  };

  const closeImageViewer = () => {
    setImageViewerOpen(false);
    dismissOverlay(`post-image-${post.id}`);
  };

  const openStarsModal = () => {
    setActionError('');
    setStarsModalOpen(true);
    pushOverlay(`post-stars-${post.id}`, () => setStarsModalOpen(false));
  };

  const closeStarsModal = () => {
    setStarsModalOpen(false);
    dismissOverlay(`post-stars-${post.id}`);
  };

  const isAuthor = post.authorId === currentUser.uid;
  const canManagePost = isAuthor || isAdmin;
  const canSendStars = Boolean(liveAuthor?.starsEnabled) && !isAuthor;
  const displayStarsCount = Math.max(0, (post.starsCount || 0) + optimisticStarsDelta);
  const effectiveLiked = optimisticLike !== null ? optimisticLike : serverLiked;
  const countDelta =
    optimisticLike !== null &&
    preClickLikedRef.current !== null &&
    baseLikesRef.current === (post.likesCount || 0) &&
    optimisticLike !== preClickLikedRef.current
      ? optimisticLike
        ? 1
        : -1
      : 0;
  const displayLikesCount = Math.max(0, (post.likesCount || 0) + countDelta);

  const pollOptions = post.pollOptions && post.pollOptions.length >= 2 ? post.pollOptions : null;
  const hasMedia = Boolean(post.imageUrl || post.videoUrl || pollOptions);
  const bgOption =
    !hasMedia && post.bgStyle && post.bgStyle !== 'none'
      ? POST_BG_OPTIONS.find((opt) => opt.id === post.bgStyle)
      : undefined;
  const isLargePlainStatus = !hasMedia && !bgOption && post.content.length <= 140;
  const videoInfo = getVideoEmbedInfo(post.videoUrl);

  useEffect(() => {
    if (nearViewport) return;
    const el = cardRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setNearViewport(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: '350px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [nearViewport]);

  useEffect(() => {
    if (!nearViewport) return;
    let active = true;
    hasUserLikedPost(post.id, currentUser.uid).then((liked) => {
      if (active) setServerLiked(liked);
    });
    return () => {
      active = false;
    };
  }, [nearViewport, post.id, currentUser.uid]);

  useEffect(() => {
    if (baseLikesRef.current !== null && (post.likesCount || 0) !== baseLikesRef.current) {
      baseLikesRef.current = null;
      preClickLikedRef.current = null;
      setOptimisticLike(null);
    }
  }, [post.likesCount]);

  useEffect(() => {
    if (baseStarsRef.current !== null && (post.starsCount || 0) !== baseStarsRef.current) {
      baseStarsRef.current = null;
      setOptimisticStarsDelta(0);
    }
  }, [post.starsCount]);

  useEffect(() => {
    if (!pollOptions) {
      setPollVotes([]);
      return;
    }
    if (!nearViewport) return;
    let active = true;
    fetchPollVotes(post.id).then((votes) => {
      if (active) {
        setPollVotes(votes);
        setVotingOption(null);
      }
    });
    return () => {
      active = false;
    };
  }, [nearViewport, post.id, Boolean(pollOptions)]);

  useEffect(() => {
    if (!commentsOpen) return;
    const unsub = subscribePostComments(post.id, setComments);
    return () => unsub();
  }, [post.id, commentsOpen]);

  useEffect(() => {
    if (!shareMenuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (shareMenuRef.current && !shareMenuRef.current.contains(event.target as Node)) {
        setShareMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [shareMenuOpen]);

  const showShareStatus = (label: string) => {
    setShareFeedback(label);
    setTimeout(() => setShareFeedback(''), 2000);
  };

  const handleToggleLike = async () => {
    if (liking) return;
    setActionError('');
    const prevLiked = effectiveLiked;
    const nextLiked = !prevLiked;
    baseLikesRef.current = post.likesCount || 0;
    preClickLikedRef.current = prevLiked;
    setOptimisticLike(nextLiked);
    setLiking(true);
    try {
      await togglePostLike(post, currentUser);
      setServerLiked(nextLiked);
    } catch (err) {
      baseLikesRef.current = null;
      preClickLikedRef.current = null;
      setOptimisticLike(null);
      setActionError(
        err instanceof Error && err.message
          ? err.message
          : 'Unable to update reaction right now.'
      );
    } finally {
      setLiking(false);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || sendingComment) return;
    setActionError('');
    setSendingComment(true);
    try {
      await addPostComment(post, currentUser, commentText);
      setCommentText('');
    } catch (err) {
      setActionError(
        err instanceof Error && err.message
          ? err.message
          : 'Unable to post comment right now.'
      );
    } finally {
      setSendingComment(false);
    }
  };

  const handleEditPhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || uploadingEditPhoto) return;
    setUploadingEditPhoto(true);
    setActionError('');
    try {
      const compressed = await compressImageFileToDataUrl(file, {
        maxWidth: 720,
        maxHeight: 720,
        maxLength: 78000,
      });
      setEditImageUrl(compressed);
    } catch {
      setActionError(t.photoTooLargeError);
    } finally {
      setUploadingEditPhoto(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!editContent.trim() && !editImageUrl && !post.videoUrl) || savingEdit || uploadingEditPhoto) {
      return;
    }
    setActionError('');
    setSavingEdit(true);
    try {
      const parsedLikes = Number(editLikesCount);
      await updatePost(post.id, {
        content: editContent,
        imageUrl: editImageUrl,
        videoUrl: post.videoUrl || '',
        bgStyle: post.bgStyle || 'none',
        visibility: editVisibility,
        feeling: post.feeling,
        location: editLocation,
        ...(isAdmin && Number.isFinite(parsedLikes) ? { likesCount: parsedLikes } : {}),
      });
      setEditing(false);
    } catch (err) {
      setActionError(
        err instanceof Error && err.message
          ? err.message
          : 'Unable to update post right now.'
      );
    } finally {
      setSavingEdit(false);
    }
  };

  const handleShareToFeed = async () => {
    if (sharing) return;
    setShareMenuOpen(false);
    setActionError('');
    setSharing(true);
    try {
      await sharePostToFeed({ ...post, authorName: displayAuthorName }, currentUser);
      showShareStatus(t.sharedDone);
    } catch (err) {
      setActionError(
        err instanceof Error && err.message
          ? err.message
          : 'Unable to share post right now.'
      );
    } finally {
      setSharing(false);
    }
  };

  const handleCopyShare = async () => {
    if (sharing) return;
    setShareMenuOpen(false);
    setActionError('');
    setSharing(true);
    try {
      await sharePost(post);
      const copyText = post.content
        ? `${displayAuthorName}: ${post.content}`
        : displayAuthorName;
      const sharedNatively = await shareNativeContent({
        title: 'All In One',
        text: copyText,
        url: window.location.href,
        dialogTitle: 'Share post',
      });
      if (!sharedNatively && typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(copyText + ' ' + window.location.href);
      }
      await triggerLightHaptic();
      showShareStatus(sharedNatively ? t.sharedDone : t.copiedDone);
    } catch (err) {
      setActionError(
        err instanceof Error && err.message
          ? err.message
          : 'Unable to copy post right now.'
      );
    } finally {
      setSharing(false);
    }
  };

  const handleSendStars = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sendingStars || !canSendStars) return;
    setActionError('');
    setSendingStars(true);
    baseStarsRef.current = post.starsCount || 0;
    setOptimisticStarsDelta((prev) => prev + selectedStars);
    try {
      await sendPostStars(post, currentUser, selectedStars, starNote);
      setStarNote('');
      closeStarsModal();
      setStarsFeedback(t.starsSentSuccess);
      setTimeout(() => setStarsFeedback(''), 2500);
    } catch (err) {
      baseStarsRef.current = null;
      setOptimisticStarsDelta(0);
      setActionError(
        err instanceof Error && err.message ? err.message : 'Unable to send Stars right now.'
      );
    } finally {
      setSendingStars(false);
    }
  };

  return (
    <article
      ref={cardRef}
      className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl overflow-visible"
    >
      {/* Header */}
      <div className="p-4 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => onOpenProfile(post.authorId)}
            className="shrink-0 rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1877F2]"
          >
            <Avatar src={displayAuthorAvatar} name={displayAuthorName} size="md" />
          </button>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-1.5">
              <button
                type="button"
                onClick={() => onOpenProfile(post.authorId)}
                className="font-display font-bold text-[17px] text-slate-900 dark:text-white hover:underline cursor-pointer inline-flex items-center gap-1 truncate"
              >
                <span className="truncate">{displayAuthorName}</span>
                <VerifiedBadge verified={effectiveAuthorVerified} label={t.verifiedAccount} />
              </button>
              {post.contextType && post.contextType !== 'feed' && post.contextName && (
                <span className="inline-flex items-center gap-1 text-[15px] font-semibold text-slate-600 dark:text-slate-300">
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                  <span className="truncate">{post.contextName}</span>
                </span>
              )}
              {post.feeling && (
                <span className="text-[15px] text-slate-500 dark:text-slate-400 truncate">
                  · {post.feeling}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              <span className="tabular-nums">
                {formatRelativeTime(post.createdAt, language)}
              </span>
              {post.location && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="truncate max-w-[160px]">{post.location}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                {post.visibility === 'public' ? (
                  <Globe className="w-3.5 h-3.5" />
                ) : (
                  <Lock className="w-3.5 h-3.5" />
                )}
                <span>{post.visibility === 'public' ? t.publicLabel : t.privateLabel}</span>
              </span>
            </div>
          </div>
        </div>

        {canManagePost && (
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => {
                setMenuOpen((prev) => !prev);
                setConfirmDelete(false);
              }}
              aria-label="Post options"
              className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 flex items-center justify-center cursor-pointer"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-1 w-44 bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg p-1.5 z-30">
                <button
                  type="button"
                  onClick={() => {
                    setEditContent(post.content);
                    setEditImageUrl(post.imageUrl);
                    setEditLocation(post.location);
                    setEditLikesCount(String(post.likesCount ?? 0));
                    setEditVisibility(post.visibility);
                    setEditing(true);
                    setMenuOpen(false);
                  }}
                  className="w-full px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{t.edit}</span>
                </button>

                {!confirmDelete ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="w-full px-3 py-2 rounded-lg text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center gap-2 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t.delete}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={async () => {
                      setMenuOpen(false);
                      await deletePost(post.id);
                    }}
                    className="w-full px-3 py-2 rounded-lg text-xs font-semibold bg-red-600 text-white hover:bg-red-700 flex items-center gap-2 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{t.confirmDeletePost}</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Body / Edit Form (Large Facebook-style Typography) */}
      {editing ? (
        <form onSubmit={handleSaveEdit} className="px-4 pb-4 space-y-3">
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            maxLength={SCHEMA_LIMITS.POST_CONTENT_MAX}
            rows={4}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-3 text-[17px] text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
          />

          <input
            ref={editPhotoInputRef}
            type="file"
            accept="image/*"
            onChange={handleEditPhotoSelect}
            className="hidden"
          />

          {editImageUrl && !post.videoUrl && (
            <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900">
              <SafeImage
                src={editImageUrl}
                alt={displayAuthorName}
                className="w-full max-h-64 object-contain"
              />
              <button
                type="button"
                onClick={() => setEditImageUrl('')}
                aria-label={t.removeImage}
                className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/65 text-white hover:bg-black/80 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className={`grid gap-2 ${isAdmin ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'}`}>
            <input
              type="text"
              value={editLocation}
              onChange={(e) => setEditLocation(e.target.value)}
              maxLength={SCHEMA_LIMITS.LOCATION_MAX}
              placeholder={t.location}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
            />
            {isAdmin && (
              <div className="flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 shrink-0">
                  {t.likesCount}:
                </span>
                <input
                  type="number"
                  min={0}
                  max={100000}
                  value={editLikesCount}
                  onChange={(e) => setEditLikesCount(e.target.value)}
                  className="w-full bg-transparent text-sm font-semibold text-slate-900 dark:text-white focus:outline-none tabular-nums"
                />
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {!post.videoUrl && (
                <button
                  type="button"
                  onClick={() => editPhotoInputRef.current?.click()}
                  disabled={uploadingEditPhoto}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <ImagePlus className="w-3.5 h-3.5 text-emerald-600" />
                  <span>
                    {uploadingEditPhoto
                      ? t.photoProcessing
                      : editImageUrl
                        ? t.changePhoto
                        : t.uploadFromDevice}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setEditVisibility((v) => (v === 'public' ? 'private' : 'public'))}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 flex items-center gap-1.5 cursor-pointer"
              >
                {editVisibility === 'public' ? (
                  <Globe className="w-3.5 h-3.5" />
                ) : (
                  <Lock className="w-3.5 h-3.5" />
                )}
                <span>{editVisibility === 'public' ? t.publicLabel : t.privateLabel}</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                disabled={
                  savingEdit ||
                  uploadingEditPhoto ||
                  (!editContent.trim() && !editImageUrl && !post.videoUrl)
                }
                className="px-4 py-1.5 rounded-lg bg-[#1877F2] text-white text-xs font-semibold hover:bg-[#166FE5] disabled:opacity-50 cursor-pointer"
              >
                {t.save}
              </button>
            </div>
          </div>
        </form>
      ) : (
        post.content.trim() &&
        (bgOption ? (
          <div
            className={`px-6 py-10 sm:py-12 flex items-center justify-center min-h-[210px] ${bgOption.className}`}
          >
            <p className="text-white text-[26px] sm:text-[28px] font-display font-bold text-center whitespace-pre-wrap break-words leading-snug">
              {post.content}
            </p>
          </div>
        ) : (
          <div className="px-4 pb-3.5">
            <p
              className={`text-slate-900 dark:text-slate-100 whitespace-pre-wrap break-words ${
                isLargePlainStatus
                  ? 'text-[23px] sm:text-[27px] font-normal leading-snug'
                  : 'text-[18px] leading-relaxed'
              }`}
            >
              {post.content}
            </p>
          </div>
        ))
      )}

      {/* Photo (Tap to View & Save) */}
      {post.imageUrl && !videoInfo && (
        <button
          type="button"
          onClick={openImageViewer}
          aria-label={t.viewPhoto}
          className="relative block w-full bg-slate-100 dark:bg-slate-900 max-h-[560px] overflow-hidden border-y border-slate-100 dark:border-slate-800 cursor-zoom-in group"
        >
          <SafeImage
            src={post.imageUrl}
            alt={post.content.slice(0, 80) || displayAuthorName}
            className={`w-full ${
              post.imageUrl.startsWith('/assets/aistudio/')
                ? 'max-h-[560px] object-contain mx-auto'
                : 'max-h-[520px] object-cover'
            } group-hover:scale-[1.01] transition-transform duration-200`}
          />
          <span className="absolute bottom-3 right-3 w-9 h-9 rounded-full bg-black/55 text-white/95 backdrop-blur-xs flex items-center justify-center opacity-80 group-hover:opacity-100 transition-opacity shadow">
            <Maximize2 className="w-4 h-4" />
          </span>
        </button>
      )}

      {/* Video */}
      {videoInfo && (
        <div className="bg-black border-y border-slate-100 dark:border-slate-800 overflow-hidden">
          {videoInfo.kind === 'iframe' ? (
            <IframeVideoPlayer
              src={videoInfo.src}
              title={`Video by ${displayAuthorName}`}
              provider={videoInfo.provider}
            />
          ) : videoInfo.kind === 'chunked' && videoInfo.uploadId ? (
            <ChunkedVideoPlayer
              uploadId={videoInfo.uploadId}
              loadingLabel={t.loadingVideo}
              posterUrl={post.imageUrl}
              nearViewport={nearViewport}
            />
          ) : (
            <DirectVideoPlayer src={videoInfo.src} posterUrl={post.imageUrl} />
          )}
        </div>
      )}

      {/* Interactive Poll */}
      {pollOptions && (() => {
        const counts = pollOptions.map((_, idx) =>
          pollVotes.filter((v) => v.optionIndex === idx).length
        );
        const totalVotes = counts.reduce((acc, n) => acc + n, 0);
        const serverMyVote = pollVotes.find((v) => v.userId === currentUser.uid)?.optionIndex ?? null;
        const myVote = votingOption !== null ? votingOption : serverMyVote;

        return (
          <div className="px-4 pb-3 space-y-2">
            {pollOptions.map((optLabel, idx) => {
              const count = counts[idx] || 0;
              const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
              const isSelected = myVote === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={async () => {
                    setActionError('');
                    setVotingOption(idx);
                    try {
                      await castPollVote(post.id, currentUser.uid, idx);
                      const freshVotes = await fetchPollVotes(post.id);
                      setPollVotes(freshVotes);
                      setVotingOption(null);
                    } catch (err) {
                      setVotingOption(null);
                      setActionError(
                        err instanceof Error && err.message
                          ? err.message
                          : 'Unable to record vote right now.'
                      );
                    }
                  }}
                  className={`relative w-full overflow-hidden rounded-xl border text-left px-3.5 py-2.5 transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#1877F2] bg-[#1877F2]/5'
                      : 'border-slate-200 dark:border-slate-700 hover:border-[#1877F2]/60'
                  }`}
                >
                  <div
                    className={`absolute inset-y-0 left-0 transition-all duration-300 ${
                      isSelected
                        ? 'bg-[#1877F2]/15 dark:bg-[#1877F2]/25'
                        : 'bg-slate-200/70 dark:bg-slate-800/80'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                  <div className="relative flex items-center justify-between gap-3 text-[15px]">
                    <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                      {isSelected && <Check className="w-4 h-4 text-[#1877F2] shrink-0" />}
                      <span>{optLabel}</span>
                    </span>
                    <span className="text-sm font-bold text-slate-600 dark:text-slate-300 tabular-nums shrink-0">
                      {pct}% ({count})
                    </span>
                  </div>
                </button>
              );
            })}
            <p className="text-sm text-slate-500 dark:text-slate-400 tabular-nums px-1">
              {totalVotes} {t.votesCount}
              {myVote !== null ? ` · ${t.pollYourVote}` : ''}
            </p>
          </div>
        );
      })()}

      {/* Counts Bar */}
      <div className="px-4 py-2.5 flex items-center justify-between gap-2 text-sm text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-2.5 tabular-nums min-w-0">
          <span className="flex items-center gap-1.5">
            {displayLikesCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-[#1877F2] text-white inline-flex items-center justify-center">
                <ThumbsUp className="w-3 h-3 fill-white" />
              </span>
            )}
            <span title={displayLikesCount.toLocaleString()}>
              {formatCompactCount(displayLikesCount)} {t.likesCount}
            </span>
          </span>
          {displayStarsCount > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span
                className="inline-flex items-center gap-1 font-medium text-amber-600 dark:text-amber-400"
                title={displayStarsCount.toLocaleString()}
              >
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                <span>
                  {formatCompactCount(displayStarsCount)} {t.starsCountLabel}
                </span>
              </span>
            </>
          )}
        </div>
        <div className="flex items-center gap-2.5 tabular-nums shrink-0">
          <button
            type="button"
            onClick={() => setCommentsOpen((prev) => !prev)}
            className="hover:underline cursor-pointer"
          >
            {formatCompactCount(post.commentsCount)} {t.commentsCount}
          </button>
          <span aria-hidden="true">·</span>
          <span>
            {formatCompactCount(post.sharesCount)} {t.sharesCount}
          </span>
        </div>
      </div>

      {/* Inline Action Error */}
      {actionError && (
        <div className="mx-4 mb-2 px-3 py-2 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-xs font-medium text-red-600 dark:text-red-400">
          {actionError}
        </div>
      )}

      {/* Action Buttons */}
      <div
        className={`mx-4 py-1 border-t border-slate-100 dark:border-slate-800 grid gap-1 ${
          canSendStars ? 'grid-cols-4' : 'grid-cols-3'
        }`}
      >
        <button
          type="button"
          onClick={handleToggleLike}
          disabled={liking}
          className={`py-2.5 min-h-[44px] rounded-lg text-[13px] sm:text-[15px] font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
            effectiveLiked
              ? 'text-[#1877F2] bg-[#1877F2]/10'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <ThumbsUp className={`w-4 h-4 shrink-0 ${effectiveLiked ? 'fill-[#1877F2]' : ''}`} />
          <span>{effectiveLiked ? t.liked : t.like}</span>
        </button>

        <button
          type="button"
          onClick={() => setCommentsOpen((prev) => !prev)}
          className={`py-2.5 min-h-[44px] rounded-lg text-[13px] sm:text-[15px] font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
            commentsOpen
              ? 'text-[#1877F2] bg-[#1877F2]/8'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <MessageSquare className="w-4 h-4 shrink-0" />
          <span>{t.comment}</span>
        </button>

        {canSendStars && (
          <button
            type="button"
            onClick={openStarsModal}
            className={`py-2.5 min-h-[44px] rounded-lg text-[13px] sm:text-[15px] font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
              starsFeedback
                ? 'text-amber-600 dark:text-amber-400 bg-amber-500/12'
                : 'text-slate-600 dark:text-slate-300 hover:bg-amber-500/10 hover:text-amber-600 dark:hover:text-amber-400'
            }`}
          >
            {starsFeedback ? (
              <Check className="w-4 h-4 shrink-0 text-emerald-600" />
            ) : (
              <Star className="w-4 h-4 shrink-0 text-amber-500" />
            )}
            <span>{starsFeedback || t.sendStarsBtn}</span>
          </button>
        )}

        <div className="relative" ref={shareMenuRef}>
          <button
            type="button"
            onClick={() => setShareMenuOpen((prev) => !prev)}
            disabled={sharing}
            className="w-full py-2.5 min-h-[44px] rounded-lg text-[13px] sm:text-[15px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
          >
            {shareFeedback ? (
              <Check className="w-4 h-4 shrink-0 text-emerald-600" />
            ) : (
              <Share2 className="w-4 h-4 shrink-0" />
            )}
            <span>{shareFeedback || t.share}</span>
          </button>

          {shareMenuOpen && (
            <div className="absolute right-0 bottom-full mb-1.5 w-48 bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg p-1.5 z-30">
              <button
                type="button"
                onClick={handleShareToFeed}
                className="w-full px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5 cursor-pointer text-left"
              >
                <Repeat2 className="w-4 h-4 text-[#1877F2]" />
                <span>{t.shareToFeed}</span>
              </button>
              <button
                type="button"
                onClick={handleCopyShare}
                className="w-full px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5 cursor-pointer text-left"
              >
                <Copy className="w-4 h-4 text-slate-500" />
                <span>{t.copyPostText}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Comments Section */}
      {commentsOpen && (
        <div className="px-4 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 rounded-b-xl space-y-3">
          <form onSubmit={handleAddComment} className="flex items-center gap-2.5">
            <Avatar src={currentUser.avatarUrl} name={currentUser.displayName} size="xs" />
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              maxLength={SCHEMA_LIMITS.COMMENT_MAX}
              placeholder={t.writeComment}
              className="flex-1 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-2 text-base text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
            />
            <button
              type="submit"
              disabled={!commentText.trim() || sendingComment}
              aria-label={t.send}
              className="w-9 h-9 rounded-full bg-[#1877F2] hover:bg-[#166FE5] disabled:opacity-50 text-white flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

          {comments.length > 0 && (
            <div className="space-y-2.5">
              {comments.map((c) => {
                const liveCommentAuthor =
                  c.authorId === currentUser.uid
                    ? currentUser
                    : profileMap.get(c.authorId);
                const commentAuthorName = liveCommentAuthor?.displayName || c.authorName;
                const commentAuthorAvatar = liveCommentAuthor
                  ? liveCommentAuthor.avatarUrl
                  : c.authorAvatar;
                return (
                <div key={c.id} className="flex items-start gap-2.5">
                  <button
                    type="button"
                    onClick={() => onOpenProfile(c.authorId)}
                    className="shrink-0 cursor-pointer"
                  >
                    <Avatar src={commentAuthorAvatar} name={commentAuthorName} size="xs" />
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="inline-block rounded-2xl bg-[#F0F2F5] dark:bg-slate-800 px-3.5 py-2 max-w-full">
                      <button
                        type="button"
                        onClick={() => onOpenProfile(c.authorId)}
                        className="text-sm font-bold text-slate-900 dark:text-white hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>{commentAuthorName}</span>
                        <VerifiedBadge
                          verified={liveCommentAuthor?.isVerified}
                          label={t.verifiedAccount}
                        />
                      </button>
                      <p className="text-base text-slate-800 dark:text-slate-100 break-words leading-snug">
                        {c.text}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 px-2 mt-1 text-xs text-slate-500 dark:text-slate-400">
                      <span className="tabular-nums">
                        {formatRelativeTime(c.createdAt, language)}
                      </span>
                      {(c.authorId === currentUser.uid || canManagePost) && (
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await deletePostComment(post.id, c.id);
                            } catch (err) {
                              setActionError(
                                err instanceof Error && err.message
                                  ? err.message
                                  : 'Unable to delete comment.'
                              );
                            }
                          }}
                          className="hover:text-red-600 cursor-pointer"
                        >
                          {t.delete}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {imageViewerOpen && post.imageUrl && (
        <ImageLightbox
          src={post.imageUrl}
          alt={post.content.slice(0, 80) || displayAuthorName}
          authorName={displayAuthorName}
          authorAvatar={displayAuthorAvatar}
          saveLabel={t.savePhoto}
          savingLabel={t.savingPhoto}
          savedLabel={t.photoSaved}
          closeLabel={t.close}
          onClose={closeImageViewer}
        />
      )}

      {starsModalOpen && canSendStars && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={closeStarsModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t.sendStarsTitle}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-t-2xl sm:rounded-2xl p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-amber-500/12 text-amber-500 flex items-center justify-center shrink-0">
                  <Star className="w-5 h-5 fill-amber-400" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display font-bold text-base text-slate-900 dark:text-white truncate">
                    {t.sendStarsTitle}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {displayAuthorName} · {t.sendStarsSubtitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeStarsModal}
                aria-label={t.close}
                className="w-9 h-9 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSendStars} className="space-y-4">
              <div className="grid grid-cols-4 gap-2">
                {([10, 50, 100, 500] as StarTier[]).map((tier) => {
                  const active = selectedStars === tier;
                  return (
                    <button
                      key={tier}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedStars(tier)}
                      className={`py-2.5 px-2 min-h-[56px] rounded-xl border text-center transition-colors cursor-pointer flex flex-col items-center justify-center gap-0.5 tabular-nums ${
                        active
                          ? 'border-amber-500 bg-amber-500/12 text-amber-700 dark:text-amber-300'
                          : 'border-slate-200 dark:border-slate-700 hover:border-amber-400 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1 font-display font-bold text-sm">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                        <span>{tier}</span>
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        ₦{(tier * 15).toLocaleString()}
                      </span>
                    </button>
                  );
                })}
              </div>

              <input
                type="text"
                value={starNote}
                onChange={(e) => setStarNote(e.target.value)}
                maxLength={SCHEMA_LIMITS.STAR_NOTE_MAX}
                placeholder={t.sendStarsNotePlaceholder}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
              />

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={closeStarsModal}
                  className="px-4 py-2.5 min-h-[44px] rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  disabled={sendingStars}
                  className="px-5 py-2.5 min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer tabular-nums"
                >
                  <Star className="w-4 h-4 fill-white" />
                  <span>
                    {t.confirmSendStars} ({selectedStars})
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </article>
  );
}
