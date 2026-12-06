import { useRef, useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  Camera,
  Edit3,
  KeyRound,
  MapPin,
  MessageCircle,
  Trash2,
  Upload,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import {
  BACKGROUND_COLOR_PRESETS,
  GALLERY_PRESETS,
  GENERATED_ASSETS,
} from '../lib/assets';
import { useBackNavigation } from '../lib/BackNavigationContext';
import { changeUserPassword } from '../lib/firestoreService';
import { compressImageFileToDataUrl } from '../lib/imageUpload';
import { TRANSLATIONS } from '../lib/i18n';
import { SCHEMA_LIMITS } from '../types';
import type {
  Friendship,
  GenderOption,
  LanguageCode,
  Post,
  PublicProfile,
} from '../types';
import { Avatar, ImageLightbox, SafeImage, VerifiedBadge } from './MediaPrimitives';
import { PostCard } from './PostCard';

interface ProfileViewProps {
  viewedProfile: PublicProfile;
  currentUser: PublicProfile;
  posts: Post[];
  profiles: PublicProfile[];
  friendships: Friendship[];
  language: LanguageCode;
  canChangePassword: boolean;
  isAdmin?: boolean;
  canGoBack?: boolean;
  onBack?: () => void;
  onUpdateProfile: (updates: {
    firstName: string;
    lastName: string;
    displayName: string;
    handle: string;
    bio: string;
    location: string;
    workplace: string;
    gender: GenderOption;
    bgColor: string;
    avatarUrl: string;
    coverUrl: string;
  }) => Promise<void>;
  onToggleVerify?: (uid: string, isVerified: boolean) => Promise<void>;
  onSendFriendRequest: (targetUid: string) => Promise<void>;
  onAcceptFriendRequest: (friendship: Friendship) => Promise<void>;
  onStartMessage: (targetUid: string) => Promise<void>;
  onOpenProfile: (uid: string) => void;
}

export function ProfileView({
  viewedProfile,
  currentUser,
  posts,
  profiles,
  friendships,
  language,
  canChangePassword,
  isAdmin = false,
  canGoBack,
  onBack,
  onUpdateProfile,
  onToggleVerify,
  onSendFriendRequest,
  onAcceptFriendRequest,
  onStartMessage,
  onOpenProfile,
}: ProfileViewProps) {
  const t = TRANSLATIONS[language];
  const { pushOverlay, dismissOverlay } = useBackNavigation();
  const [subTab, setSubTab] = useState<'posts' | 'photos' | 'friends'>('posts');
  const [editOpen, setEditOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<{ src: string; alt: string } | null>(null);

  const [firstName, setFirstName] = useState(viewedProfile.firstName);
  const [lastName, setLastName] = useState(viewedProfile.lastName);
  const [handle, setHandle] = useState(viewedProfile.handle);
  const [bio, setBio] = useState(viewedProfile.bio);
  const [location, setLocation] = useState(viewedProfile.location);
  const [workplace, setWorkplace] = useState(viewedProfile.workplace);
  const [gender, setGender] = useState<GenderOption>(viewedProfile.gender || 'unspecified');
  const [bgColor, setBgColor] = useState(viewedProfile.bgColor || '#F0F2F5');
  const [avatarUrl, setAvatarUrl] = useState(viewedProfile.avatarUrl);
  const [coverUrl, setCoverUrl] = useState(viewedProfile.coverUrl);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [verifyBusy, setVerifyBusy] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const quickAvatarInputRef = useRef<HTMLInputElement | null>(null);
  const quickCoverInputRef = useRef<HTMLInputElement | null>(null);
  const modalAvatarInputRef = useRef<HTMLInputElement | null>(null);
  const modalCoverInputRef = useRef<HTMLInputElement | null>(null);
  const firstNameInputRef = useRef<HTMLInputElement | null>(null);

  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passMsg, setPassMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [updatingPass, setUpdatingPass] = useState(false);

  const isOwnProfile = viewedProfile.uid === currentUser.uid;
  const userPosts = posts.filter((p) => p.authorId === viewedProfile.uid);
  const userPhotos = userPosts.filter((p) => Boolean(p.imageUrl) && !p.videoUrl);

  const profileMap = new Map(profiles.map((p) => [p.uid, p]));
  const acceptedFriends = friendships
    .filter((f) => f.status === 'accepted' && f.participants.includes(viewedProfile.uid))
    .map((f) => {
      const otherUid = f.participants.find((id) => id !== viewedProfile.uid) || '';
      return profileMap.get(otherUid);
    })
    .filter((p): p is PublicProfile => Boolean(p));

  const existingFriendship = !isOwnProfile
    ? friendships.find((f) => f.participants.includes(viewedProfile.uid))
    : undefined;

  const openEditor = (focusName = false) => {
    setFirstName(viewedProfile.firstName);
    setLastName(viewedProfile.lastName);
    setHandle(viewedProfile.handle);
    setBio(viewedProfile.bio);
    setLocation(viewedProfile.location);
    setWorkplace(viewedProfile.workplace);
    setGender(viewedProfile.gender || 'unspecified');
    setBgColor(viewedProfile.bgColor || '#F0F2F5');
    setAvatarUrl(viewedProfile.avatarUrl);
    setCoverUrl(viewedProfile.coverUrl);
    setPhotoError(null);
    setSaveError(null);
    setEditOpen(true);
    pushOverlay('edit-profile', () => setEditOpen(false));
    if (focusName) {
      setTimeout(() => firstNameInputRef.current?.focus(), 80);
    }
  };

  const closeEditor = () => {
    setEditOpen(false);
    dismissOverlay('edit-profile');
  };

  const openPasswordModal = () => {
    setPassMsg(null);
    setPasswordOpen(true);
    pushOverlay('change-password', () => setPasswordOpen(false));
  };

  const closePasswordModal = () => {
    setPasswordOpen(false);
    dismissOverlay('change-password');
  };

  const openPhotoLightbox = (src: string, alt: string) => {
    setLightboxPhoto({ src, alt });
    pushOverlay('profile-photo-lightbox', () => setLightboxPhoto(null));
  };

  const closePhotoLightbox = () => {
    setLightboxPhoto(null);
    dismissOverlay('profile-photo-lightbox');
  };

  const handleQuickAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || uploadingPhoto) return;
    setUploadingPhoto(true);
    setPhotoError(null);
    try {
      const compressed = await compressImageFileToDataUrl(file, {
        maxWidth: 220,
        maxHeight: 220,
        maxLength: SCHEMA_LIMITS.AVATAR_URL_MAX - 500,
        cropSquare: true,
      });
      await onUpdateProfile({
        firstName: viewedProfile.firstName,
        lastName: viewedProfile.lastName,
        displayName: viewedProfile.displayName,
        handle: viewedProfile.handle,
        bio: viewedProfile.bio,
        location: viewedProfile.location,
        workplace: viewedProfile.workplace,
        gender: viewedProfile.gender,
        bgColor: viewedProfile.bgColor,
        avatarUrl: compressed,
        coverUrl: viewedProfile.coverUrl,
      });
    } catch {
      setPhotoError(t.photoTooLargeError);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleQuickCoverChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || uploadingPhoto) return;
    setUploadingPhoto(true);
    setPhotoError(null);
    try {
      const compressed = await compressImageFileToDataUrl(file, {
        maxWidth: 720,
        maxHeight: 320,
        maxLength: SCHEMA_LIMITS.COVER_URL_MAX - 1000,
      });
      await onUpdateProfile({
        firstName: viewedProfile.firstName,
        lastName: viewedProfile.lastName,
        displayName: viewedProfile.displayName,
        handle: viewedProfile.handle,
        bio: viewedProfile.bio,
        location: viewedProfile.location,
        workplace: viewedProfile.workplace,
        gender: viewedProfile.gender,
        bgColor: viewedProfile.bgColor,
        avatarUrl: viewedProfile.avatarUrl,
        coverUrl: compressed,
      });
    } catch {
      setPhotoError(t.photoTooLargeError);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleModalAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingPhoto(true);
    setPhotoError(null);
    try {
      const compressed = await compressImageFileToDataUrl(file, {
        maxWidth: 220,
        maxHeight: 220,
        maxLength: SCHEMA_LIMITS.AVATAR_URL_MAX - 500,
        cropSquare: true,
      });
      setAvatarUrl(compressed);
    } catch {
      setPhotoError(t.photoTooLargeError);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleModalCoverChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingPhoto(true);
    setPhotoError(null);
    try {
      const compressed = await compressImageFileToDataUrl(file, {
        maxWidth: 720,
        maxHeight: 320,
        maxLength: SCHEMA_LIMITS.COVER_URL_MAX - 1000,
      });
      setCoverUrl(compressed);
    } catch {
      setPhotoError(t.photoTooLargeError);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim() || saving) return;
    setSaving(true);
    setSaveError(null);
    try {
      await onUpdateProfile({
        firstName,
        lastName,
        displayName: `${firstName.trim()} ${lastName.trim()}`,
        handle,
        bio,
        location,
        workplace,
        gender,
        bgColor,
        avatarUrl,
        coverUrl,
      });
      closeEditor();
    } catch (err) {
      setSaveError(
        err instanceof Error && err.message
          ? err.message
          : t.photoTooLargeError
      );
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassMsg(null);
    if (newPass.length < 6) {
      setPassMsg({
        type: 'err',
        text: t.passLengthErr,
      });
      return;
    }
    if (newPass !== confirmPass) {
      setPassMsg({
        type: 'err',
        text: t.passMismatchErr,
      });
      return;
    }

    setUpdatingPass(true);
    try {
      await changeUserPassword(currPass, newPass);
      setCurrPass('');
      setNewPass('');
      setConfirmPass('');
      setPassMsg({
        type: 'ok',
        text: t.passUpdatedOk,
      });
    } catch (err) {
      setPassMsg({
        type: 'err',
        text:
          err instanceof Error
            ? err.message
            : 'Could not update password. Check your current password.',
      });
    } finally {
      setUpdatingPass(false);
    }
  };

  return (
    <div className="max-w-[1020px] mx-auto space-y-6">
      {canGoBack && onBack && (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.backToList}</span>
        </button>
      )}
      {/* Cover + Identity Card */}
      <section className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="relative h-48 sm:h-64 bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <SafeImage
            src={viewedProfile.coverUrl || GENERATED_ASSETS.communityCover}
            alt={`${viewedProfile.displayName} cover`}
            className="w-full h-full object-cover"
          />
          {(isOwnProfile || isAdmin) && (
            <>
              <input
                ref={quickCoverInputRef}
                type="file"
                accept="image/*"
                onChange={handleQuickCoverChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => quickCoverInputRef.current?.click()}
                disabled={uploadingPhoto}
                className="absolute bottom-3 right-3 px-3 py-1.5 rounded-lg bg-black/65 hover:bg-black/80 text-white text-xs font-semibold flex items-center gap-1.5 backdrop-blur-xs shadow-sm cursor-pointer disabled:opacity-60"
              >
                <Camera className="w-3.5 h-3.5 shrink-0" />
                <span>{uploadingPhoto ? t.photoProcessing : t.coverPhoto}</span>
              </button>
            </>
          )}
        </div>

        <div className="px-6 pb-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 sm:-mt-14">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
              <div className="relative p-1 rounded-full bg-white dark:bg-[#181F29] w-fit z-10">
                <Avatar
                  src={viewedProfile.avatarUrl}
                  name={viewedProfile.displayName}
                  size="xl"
                />
                {(isOwnProfile || isAdmin) && (
                  <>
                    <input
                      ref={quickAvatarInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleQuickAvatarChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => quickAvatarInputRef.current?.click()}
                      disabled={uploadingPhoto}
                      title={t.uploadFromDevice}
                      aria-label={t.uploadFromDevice}
                      className="absolute bottom-1.5 right-1.5 w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border-2 border-white dark:border-[#181F29] text-slate-800 dark:text-white flex items-center justify-center shadow-sm cursor-pointer disabled:opacity-60"
                    >
                      <Camera className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
              <div className="pb-1 space-y-1">
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
                  <span>{viewedProfile.displayName}</span>
                  <VerifiedBadge
                    verified={viewedProfile.isVerified}
                    size="md"
                    label={t.verifiedAccount}
                  />
                  {(isOwnProfile || isAdmin) && (
                    <button
                      type="button"
                      onClick={() => openEditor(true)}
                      title={t.editProfile}
                      aria-label={t.editProfile}
                      className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 inline-flex items-center justify-center cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </h1>
                <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                  <span>@{viewedProfile.handle}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {userPosts.length} {t.postsTab.toLowerCase()}
                  </span>
                  {isOwnProfile && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {acceptedFriends.length} {t.friendsTab.toLowerCase()}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {(isOwnProfile || isAdmin) && (
                <button
                  type="button"
                  onClick={() => openEditor(false)}
                  className="px-4 py-2 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Edit3 className="w-4 h-4" />
                  <span>{t.editProfile}</span>
                </button>
              )}
              {isOwnProfile ? (
                canChangePassword && (
                  <button
                    type="button"
                    onClick={openPasswordModal}
                    className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <KeyRound className="w-4 h-4" />
                    <span>{t.changePasswordTitle}</span>
                  </button>
                )
              ) : (
                <>
                  {!existingFriendship && (
                    <button
                      type="button"
                      onClick={() => onSendFriendRequest(viewedProfile.uid)}
                      className="px-4 py-2 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>{t.addFriend}</span>
                    </button>
                  )}
                  {existingFriendship?.status === 'pending' &&
                    existingFriendship.recipientId === currentUser.uid && (
                      <button
                        type="button"
                        onClick={() => onAcceptFriendRequest(existingFriendship)}
                        className="px-4 py-2 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
                      >
                        {t.accept}
                      </button>
                    )}
                  {existingFriendship?.status === 'pending' &&
                    existingFriendship.requesterId === currentUser.uid && (
                      <span className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-sm font-semibold flex items-center gap-1.5">
                        <UserCheck className="w-4 h-4" />
                        <span>{t.requestSent}</span>
                      </span>
                    )}
                  <button
                    type="button"
                    onClick={() => onStartMessage(viewedProfile.uid)}
                    className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>{t.message}</span>
                  </button>
                </>
              )}

              {isAdmin && onToggleVerify && (
                <button
                  type="button"
                  disabled={verifyBusy}
                  onClick={async () => {
                    setVerifyBusy(true);
                    try {
                      await onToggleVerify(viewedProfile.uid, !viewedProfile.isVerified);
                    } finally {
                      setVerifyBusy(false);
                    }
                  }}
                  className={`px-3.5 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap border transition-colors disabled:opacity-60 ${
                    viewedProfile.isVerified
                      ? 'border-[#0866FF]/40 bg-[#0866FF]/10 text-[#0866FF] hover:bg-[#0866FF]/15'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100'
                  }`}
                >
                  <VerifiedBadge verified={true} size="sm" label={t.verifiedAccount} />
                  <span>
                    {viewedProfile.isVerified ? t.unverifyMember : t.verifyMember}
                  </span>
                </button>
              )}
            </div>
          </div>

          {photoError && !editOpen && (
            <p className="mt-3 text-xs font-medium text-red-600 dark:text-red-400">
              {photoError}
            </p>
          )}

          <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-6">
            {(['posts', 'photos', 'friends'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setSubTab(tab)}
                className={`py-2 text-base font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                  subTab === tab
                    ? 'border-[#1877F2] text-[#1877F2]'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab === 'posts'
                  ? t.postsTab
                  : tab === 'photos'
                  ? t.photosTab
                  : t.friendsTab}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Sub-tab Body */}
      {subTab === 'posts' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <aside className="lg:col-span-5 bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
              {t.aboutTitle}
            </h2>
            {viewedProfile.bio && (
              <p className="text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                {viewedProfile.bio}
              </p>
            )}
            <div className="space-y-2.5 text-base text-slate-600 dark:text-slate-300">
              {viewedProfile.workplace && (
                <div className="flex items-center gap-2.5">
                  <Briefcase className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>{viewedProfile.workplace}</span>
                </div>
              )}
              {viewedProfile.location && (
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>{viewedProfile.location}</span>
                </div>
              )}
            </div>
          </aside>

          <div className="lg:col-span-7 space-y-4">
            {userPosts.length === 0 ? (
              <div className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                {t.noPostsYet}
              </div>
            ) : (
              userPosts.map((p) => (
                <PostCard
                  key={p.id}
                  post={p}
                  profiles={profiles}
                  authorVerified={viewedProfile.isVerified}
                  isAdmin={isAdmin}
                  currentUser={currentUser}
                  language={language}
                  onOpenProfile={onOpenProfile}
                />
              ))
            )}
          </div>
        </div>
      )}

      {subTab === 'photos' && (
        <div className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          {userPhotos.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-8">
              {t.noPostsYet}
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {userPhotos.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => openPhotoLightbox(p.imageUrl, p.content.slice(0, 60) || viewedProfile.displayName)}
                  className="aspect-[4/3] rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 cursor-zoom-in group"
                >
                  <SafeImage
                    src={p.imageUrl}
                    alt={p.content.slice(0, 40)}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {subTab === 'friends' && (
        <div className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          {acceptedFriends.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-8">
              {language === 'ha' ? 'Babu abokai tukuna.' : 'No friends listed yet.'}
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {acceptedFriends.map((friend) => (
                <button
                  key={friend.uid}
                  type="button"
                  onClick={() => onOpenProfile(friend.uid)}
                  className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-[#1877F2] flex items-center gap-3 text-left cursor-pointer"
                >
                  <Avatar src={friend.avatarUrl} name={friend.displayName} size="md" />
                  <div className="min-w-0">
                    <p className="font-semibold text-base text-slate-900 dark:text-white flex items-center gap-1 truncate">
                      <span className="truncate">{friend.displayName}</span>
                      <VerifiedBadge verified={friend.isVerified} label={t.verifiedAccount} />
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 truncate">
                      {friend.location || `@${friend.handle}`}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Edit Profile & Background Color Modal */}
      {editOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={closeEditor}
        >
          <div
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                {t.editProfile}
              </h3>
              <button
                type="button"
                onClick={closeEditor}
                className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t.firstName}
                  </label>
                  <input
                    ref={firstNameInputRef}
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    maxLength={40}
                    required
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t.lastName}
                  </label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    maxLength={40}
                    required
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t.handle}
                  </label>
                  <input
                    type="text"
                    value={handle}
                    onChange={(e) => setHandle(e.target.value)}
                    maxLength={40}
                    required
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t.gender}
                  </label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as GenderOption)}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                  >
                    <option value="male">{t.genderMale}</option>
                    <option value="female">{t.genderFemale}</option>
                    <option value="other">{t.genderOther}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t.bio}
                </label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  maxLength={280}
                  rows={2}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t.workplace}
                  </label>
                  <input
                    type="text"
                    value={workplace}
                    onChange={(e) => setWorkplace(e.target.value)}
                    maxLength={80}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t.city}
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    maxLength={80}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                  />
                </div>
              </div>

              {/* Background Color Picker */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                  {t.backgroundColorLabel}
                </label>
                <div className="flex flex-wrap items-center gap-2.5">
                  {BACKGROUND_COLOR_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setBgColor(preset.hex)}
                      title={preset.label}
                      aria-label={preset.label}
                      className={`w-8 h-8 rounded-full border cursor-pointer transition-transform ${
                        bgColor.toLowerCase() === preset.hex.toLowerCase()
                          ? 'ring-2 ring-offset-2 ring-[#1877F2] scale-105'
                          : 'border-slate-300 dark:border-slate-700'
                      }`}
                      style={{ backgroundColor: preset.hex }}
                    />
                  ))}
                  <label className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
                    <input
                      type="color"
                      value={bgColor}
                      onChange={(e) => setBgColor(e.target.value)}
                      className="w-6 h-6 rounded border-0 bg-transparent cursor-pointer"
                    />
                    <span className="tabular-nums uppercase">{bgColor}</span>
                  </label>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {t.coverPhoto}
                  </label>
                  <input
                    ref={modalCoverInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleModalCoverChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => modalCoverInputRef.current?.click()}
                    disabled={uploadingPhoto}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1877F2] hover:underline cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingPhoto ? t.photoProcessing : t.uploadFromDevice}</span>
                  </button>
                </div>
                <div className="h-24 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
                  <SafeImage
                    src={coverUrl || GENERATED_ASSETS.communityCover}
                    alt={t.coverPhoto}
                    className="w-full h-full object-cover"
                  />
                </div>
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

              <div className="space-y-2.5">
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {t.avatarPhoto}
                </label>

                {photoError && (
                  <p className="text-xs text-red-600 dark:text-red-400">{photoError}</p>
                )}

                <div className="flex items-center gap-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
                  <Avatar
                    src={avatarUrl}
                    name={`${firstName} ${lastName}`.trim() || currentUser.displayName}
                    size="lg"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={modalAvatarInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleModalAvatarChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => modalAvatarInputRef.current?.click()}
                      disabled={uploadingPhoto}
                      className="px-3.5 py-2 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>
                        {uploadingPhoto
                          ? t.photoProcessing
                          : avatarUrl
                          ? t.changePhoto
                          : t.uploadFromDevice}
                      </span>
                    </button>

                    {avatarUrl && (
                      <button
                        type="button"
                        onClick={() => setAvatarUrl('')}
                        className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{t.removeImage}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {saveError && (
                <p className="text-xs font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg px-3 py-2">
                  {saveError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeEditor}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingPhoto}
                  className="px-5 py-2 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
                >
                  {saving ? t.photoProcessing : t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {passwordOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={closePasswordModal}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                {t.changePasswordTitle}
              </h3>
              <button
                type="button"
                onClick={closePasswordModal}
                className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handlePasswordSubmit} className="p-5 space-y-3.5">
              {passMsg && (
                <div
                  className={`p-3 rounded-lg text-xs border ${
                    passMsg.type === 'ok'
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 text-emerald-700 dark:text-emerald-300'
                      : 'bg-red-50 dark:bg-red-950/40 border-red-200 text-red-700 dark:text-red-300'
                  }`}
                >
                  {passMsg.text}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t.currentPassword}
                </label>
                <input
                  type="password"
                  value={currPass}
                  onChange={(e) => setCurrPass(e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t.newPassword}
                </label>
                <input
                  type="password"
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  minLength={6}
                  required
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t.confirmNewPassword}
                </label>
                <input
                  type="password"
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  minLength={6}
                  required
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closePasswordModal}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  disabled={updatingPass}
                  className="px-5 py-2 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] disabled:opacity-50 text-white text-sm font-semibold cursor-pointer"
                >
                  {t.updatePasswordBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {lightboxPhoto && (
        <ImageLightbox
          src={lightboxPhoto.src}
          alt={lightboxPhoto.alt}
          authorName={viewedProfile.displayName}
          authorAvatar={viewedProfile.avatarUrl}
          saveLabel={t.savePhoto}
          savingLabel={t.savingPhoto}
          savedLabel={t.photoSaved}
          closeLabel={t.close}
          onClose={closePhotoLightbox}
        />
      )}
    </div>
  );
}
