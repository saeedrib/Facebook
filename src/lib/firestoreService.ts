import {
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  updatePassword,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getDocsFromServer,
  increment,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { GENERATED_ASSETS } from './assets';
import { COMMUNITY_SEED_ENTRIES } from './communitySeed';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import {
  SCHEMA_LIMITS,
  type AppNotification,
  type ChatMessage,
  type Conversation,
  type Friendship,
  type GenderOption,
  type LanguageCode,
  type MarketListing,
  type MarketListingKind,
  type MarketListingStatus,
  type MonetizationProfile,
  type OpportunityItem,
  type OpportunityKind,
  type OpportunityStatus,
  type PayoutCurrency,
  type PayoutMethodType,
  type PayoutRequest,
  type PayoutRequestStatus,
  type PollVote,
  type Post,
  type PostBgStyle,
  type PostComment,
  type PostContextType,
  type PostVisibility,
  type PublicProfile,
  type SocialGroup,
  type SocialPage,
  type StarTier,
  type Story,
  type StoryBgStyle,
  type TypingStatus,
  type UserPrivate,
} from '../types';

function clampText(val: string | undefined | null, max: number): string {
  return (val ?? '').trim().slice(0, max);
}

function sanitizeHandle(raw: string, uid: string): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9_.]/g, '')
    .slice(0, SCHEMA_LIMITS.HANDLE_MAX);
  if (cleaned.length >= 2) return cleaned;
  return `member_${uid.slice(0, 6)}`;
}

function sanitizeUrl(
  url: string | undefined | null,
  maxLen: number = SCHEMA_LIMITS.URL_MAX
): string {
  const trimmed = (url ?? '').trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('/src/assets/') ||
    trimmed.startsWith('/assets/aistudio/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://')
  ) {
    return trimmed.slice(0, maxLen);
  }
  if (
    maxLen > SCHEMA_LIMITS.URL_MAX &&
    /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed) &&
    trimmed.length <= maxLen
  ) {
    return trimmed;
  }
  return '';
}

function sanitizeWebUrl(url: string | undefined | null): string {
  const trimmed = (url ?? '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed.slice(0, SCHEMA_LIMITS.URL_MAX);
  }
  return '';
}

function sanitizeVideoUrl(url: string | undefined | null): string {
  const trimmed = (url ?? '').trim();
  if (!trimmed) return '';
  if (/^chunked:\/\/[a-zA-Z0-9_-]+$/.test(trimmed)) {
    return trimmed.slice(0, SCHEMA_LIMITS.URL_MAX);
  }
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed.slice(0, SCHEMA_LIMITS.URL_MAX);
  }
  if (
    /^data:video\/(mp4|webm|quicktime);base64,[A-Za-z0-9+/=]+$/i.test(trimmed) &&
    trimmed.length <= SCHEMA_LIMITS.POST_VIDEO_MAX
  ) {
    return trimmed;
  }
  return '';
}

const ALLOWED_VIDEO_MIME_TYPES = new Set([
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/3gpp',
  'video/x-m4v',
]);

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = '';
  const step = 0x8000;
  for (let i = 0; i < bytes.length; i += step) {
    binary += String.fromCharCode(...bytes.subarray(i, i + step));
  }
  return btoa(binary);
}

function base64ToUint8(b64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(b64);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

const chunkedVideoCache = new Map<string, Promise<string>>();

export async function uploadChunkedVideoFile(
  file: File,
  ownerId: string,
  visibility: PostVisibility,
  onProgress?: (percent: number) => void
): Promise<string> {
  if (file.size <= 0 || file.size > SCHEMA_LIMITS.POST_VIDEO_FILE_MAX_BYTES) {
    throw new Error('Video exceeds 15MB limit.');
  }

  const normalizedMime = ALLOWED_VIDEO_MIME_TYPES.has(file.type.toLowerCase())
    ? file.type.toLowerCase()
    : 'video/mp4';

  const chunkSize = SCHEMA_LIMITS.VIDEO_CHUNK_BYTES;
  const totalChunks = Math.max(1, Math.ceil(file.size / chunkSize));
  if (totalChunks > 40) {
    throw new Error('Video exceeds 15MB limit.');
  }

  const uploadRef = doc(collection(db, 'videoUploads'));
  try {
    await setDoc(uploadRef, {
      id: uploadRef.id,
      ownerId,
      mimeType: normalizedMime,
      totalChunks,
      visibility,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `videoUploads/${uploadRef.id}`);
  }

  let completed = 0;
  const concurrency = 4;
  for (let startIdx = 0; startIdx < totalChunks; startIdx += concurrency) {
    const endIdx = Math.min(totalChunks, startIdx + concurrency);
    const batchPromises: Promise<void>[] = [];
    for (let i = startIdx; i < endIdx; i++) {
      batchPromises.push(
        (async () => {
          const byteStart = i * chunkSize;
          const byteEnd = Math.min(file.size, byteStart + chunkSize);
          const buffer = await file.slice(byteStart, byteEnd).arrayBuffer();
          const b64 = uint8ToBase64(new Uint8Array(buffer));
          try {
            await setDoc(doc(db, 'videoUploads', uploadRef.id, 'chunks', String(i)), {
              uploadId: uploadRef.id,
              index: i,
              data: b64,
              visibility,
            });
          } catch (error) {
            handleFirestoreError(
              error,
              OperationType.CREATE,
              `videoUploads/${uploadRef.id}/chunks/${i}`
            );
          }
          completed += 1;
          onProgress?.(Math.min(100, Math.round((completed / totalChunks) * 100)));
        })()
      );
    }
    await Promise.all(batchPromises);
  }

  return `chunked://${uploadRef.id}`;
}

export function loadChunkedVideoBlobUrl(uploadId: string): Promise<string> {
  const existingPromise = chunkedVideoCache.get(uploadId);
  if (existingPromise) return existingPromise;

  const task = (async () => {
    const metaSnap = await getDoc(doc(db, 'videoUploads', uploadId));
    if (!metaSnap.exists()) {
      throw new Error('Video not found.');
    }
    const meta = metaSnap.data() as { mimeType?: string; totalChunks?: number };
    const totalChunks = Math.max(1, Number(meta.totalChunks || 1));
    const mimeType = meta.mimeType || 'video/mp4';

    const chunkBytes: Uint8Array<ArrayBuffer>[] = new Array(totalChunks);
    const batchSize = 6;
    for (let start = 0; start < totalChunks; start += batchSize) {
      const end = Math.min(totalChunks, start + batchSize);
      const jobs: Promise<void>[] = [];
      for (let i = start; i < end; i++) {
        jobs.push(
          (async () => {
            const snap = await getDoc(doc(db, 'videoUploads', uploadId, 'chunks', String(i)));
            if (!snap.exists()) {
              throw new Error(`Missing video chunk ${i}`);
            }
            const chunkData = snap.data() as { data: string };
            chunkBytes[i] = base64ToUint8(chunkData.data);
          })()
        );
      }
      await Promise.all(jobs);
    }

    const blob = new Blob(chunkBytes, { type: mimeType });
    return URL.createObjectURL(blob);
  })();

  chunkedVideoCache.set(uploadId, task);
  task.catch(() => {
    chunkedVideoCache.delete(uploadId);
  });
  return task;
}

function sanitizeBgColor(color: string | undefined | null): string {
  const trimmed = (color ?? '').trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed;
  return '#F0F2F5';
}

export function normalizePhoneNumber(phone: string): string {
  return phone.replace(/[^\d+]/g, '').slice(0, SCHEMA_LIMITS.PHONE_MAX);
}

export function identifierToAuthEmail(phoneOrEmail: string): string {
  const trimmed = phoneOrEmail.trim();
  if (trimmed.includes('@')) return trimmed.toLowerCase();
  const digits = trimmed.replace(/\D/g, '');
  return `${digits}@phone.allinone.app`;
}

export const BOOTSTRAPPED_ADMIN_EMAIL = 'yahyasaidumodibbo@gmail.com';

export function isAdminAccount(user: User | null): boolean {
  return Boolean(
    user &&
      user.emailVerified &&
      user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL
  );
}

export function deterministicPairId(uidA: string, uidB: string): string {
  return [uidA, uidB].sort().join('_');
}

let registrationInFlightPromise: Promise<void> | null = null;

export async function registerWithPhoneAndProfile(payload: {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  recoveryEmail?: string;
  gender: GenderOption;
  dateOfBirth: string;
  password: string;
  language: LanguageCode;
}): Promise<{ profile: PublicProfile; priv: UserPrivate }> {
  const firstName = clampText(payload.firstName, SCHEMA_LIMITS.FIRST_NAME_MAX) || 'Member';
  const lastName = clampText(payload.lastName, SCHEMA_LIMITS.LAST_NAME_MAX) || 'User';
  const phone = normalizePhoneNumber(payload.phoneNumber);
  const recoveryEmail = clampText(payload.recoveryEmail, 254);
  const authEmail = recoveryEmail && recoveryEmail.includes('@')
    ? recoveryEmail.toLowerCase()
    : identifierToAuthEmail(phone);

  let resolveReg!: () => void;
  registrationInFlightPromise = new Promise<void>((resolve) => {
    resolveReg = resolve;
  });

  try {
    const cred = await createUserWithEmailAndPassword(auth, authEmail, payload.password);
    const displayName = clampText(`${firstName} ${lastName}`, SCHEMA_LIMITS.DISPLAY_NAME_MAX);
    await updateProfile(cred.user, { displayName });

    const handle = sanitizeHandle(`${firstName}_${lastName}`, cred.user.uid);
    const profileDoc = {
      uid: cred.user.uid,
      firstName,
      lastName,
      displayName,
      handle,
      bio: '',
      avatarUrl: '',
      coverUrl: GENERATED_ASSETS.communityCover,
      location: '',
      workplace: '',
      gender: payload.gender,
      bgColor: '#F0F2F5',
      isPublic: true,
      isVerified: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const privateDoc = {
      uid: cred.user.uid,
      email: recoveryEmail || authEmail,
      phoneNumber: phone,
      dateOfBirth: clampText(payload.dateOfBirth, SCHEMA_LIMITS.DOB_MAX),
      language: payload.language,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'profiles', cred.user.uid), profileDoc);
      await setDoc(doc(db, 'userPrivate', cred.user.uid), privateDoc);
      const freshProf = await getDoc(doc(db, 'profiles', cred.user.uid));
      const freshPriv = await getDoc(doc(db, 'userPrivate', cred.user.uid));
      return {
        profile: freshProf.data() as PublicProfile,
        priv: freshPriv.data() as UserPrivate,
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `profiles/${cred.user.uid}`);
    }
  } finally {
    resolveReg();
    registrationInFlightPromise = null;
  }
}

export async function loginWithPhoneAndPassword(
  phoneOrEmail: string,
  password: string
): Promise<void> {
  const authEmail = identifierToAuthEmail(phoneOrEmail);
  await signInWithEmailAndPassword(auth, authEmail, password);
}

export async function requestPasswordReset(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function changeUserPassword(
  currentPassword: string,
  newPassword: string
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.email) {
    throw new Error('No active password-based session found.');
  }
  const credential = EmailAuthProvider.credential(user.email, currentPassword);
  await reauthenticateWithCredential(user, credential);
  await updatePassword(user, newPassword);
}

export async function ensureUserAccountDocs(
  user: User,
  defaultLang: LanguageCode = 'en'
): Promise<{ profile: PublicProfile; priv: UserPrivate }> {
  if (registrationInFlightPromise) {
    await registrationInFlightPromise.catch(() => {});
  }

  const profilePath = `profiles/${user.uid}`;
  const privatePath = `userPrivate/${user.uid}`;

  let profileSnap;
  let privateSnap;
  try {
    [profileSnap, privateSnap] = await Promise.all([
      getDoc(doc(db, 'profiles', user.uid)),
      getDoc(doc(db, 'userPrivate', user.uid)),
    ]);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, profilePath);
  }

  let profile: PublicProfile;
  if (!profileSnap.exists()) {
    const rawName = clampText(
      user.displayName || user.email?.split('@')[0] || 'Member',
      SCHEMA_LIMITS.DISPLAY_NAME_MAX
    );
    const nameParts = rawName.split(' ').filter(Boolean);
    const firstName = clampText(nameParts[0] || 'Member', SCHEMA_LIMITS.FIRST_NAME_MAX);
    const lastName = clampText(
      nameParts.slice(1).join(' ') || 'User',
      SCHEMA_LIMITS.LAST_NAME_MAX
    );
    const handle = sanitizeHandle(user.email?.split('@')[0] || rawName, user.uid);
    const avatarUrl = sanitizeUrl(user.photoURL, SCHEMA_LIMITS.AVATAR_URL_MAX);

    const newProfile = {
      uid: user.uid,
      firstName,
      lastName,
      displayName: rawName || 'Member',
      handle,
      bio: '',
      avatarUrl,
      coverUrl: GENERATED_ASSETS.communityCover,
      location: '',
      workplace: '',
      gender: 'unspecified' as GenderOption,
      bgColor: '#F0F2F5',
      isPublic: true,
      isVerified: false,
      starsEnabled: false,
      monetizationApproved: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'profiles', user.uid), newProfile);
      const fresh = await getDoc(doc(db, 'profiles', user.uid));
      profile = fresh.data() as PublicProfile;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, profilePath);
    }
  } else {
    const raw = profileSnap.data() as Partial<PublicProfile>;
    const nameParts = (raw.displayName || 'Member User').split(' ').filter(Boolean);
    profile = {
      uid: raw.uid || user.uid,
      firstName: raw.firstName || nameParts[0] || 'Member',
      lastName: raw.lastName || nameParts.slice(1).join(' ') || 'User',
      displayName: raw.displayName || 'Member',
      handle: raw.handle || `member_${user.uid.slice(0, 6)}`,
      bio: raw.bio || '',
      avatarUrl: raw.avatarUrl || '',
      coverUrl: raw.coverUrl || GENERATED_ASSETS.communityCover,
      location: raw.location || '',
      workplace: raw.workplace || '',
      gender: raw.gender || 'unspecified',
      bgColor: sanitizeBgColor(raw.bgColor),
      isPublic: raw.isPublic ?? true,
      isVerified: Boolean(raw.isVerified),
      starsEnabled: Boolean(raw.starsEnabled),
      monetizationApproved: Boolean(raw.monetizationApproved),
      createdAt: raw.createdAt ?? null,
      updatedAt: raw.updatedAt ?? null,
    };
  }

  let priv: UserPrivate;
  if (!privateSnap.exists()) {
    const newPriv = {
      uid: user.uid,
      email: clampText(user.email || '', 254),
      phoneNumber: clampText(user.phoneNumber || '', SCHEMA_LIMITS.PHONE_MAX),
      dateOfBirth: '',
      language: defaultLang,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'userPrivate', user.uid), newPriv);
      const freshPriv = await getDoc(doc(db, 'userPrivate', user.uid));
      priv = freshPriv.data() as UserPrivate;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, privatePath);
    }
  } else {
    const rawPriv = privateSnap.data() as Partial<UserPrivate>;
    priv = {
      uid: rawPriv.uid || user.uid,
      email: rawPriv.email || '',
      phoneNumber: rawPriv.phoneNumber || '',
      dateOfBirth: rawPriv.dateOfBirth || '',
      language: rawPriv.language || defaultLang,
      createdAt: rawPriv.createdAt ?? null,
      updatedAt: rawPriv.updatedAt ?? null,
    };
  }

  return { profile, priv };
}

export function subscribePublicProfiles(
  onData: (profiles: PublicProfile[]) => void
): Unsubscribe {
  const q = query(collection(db, 'profiles'), where('isPublic', '==', true), limit(150));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => {
        const raw = d.data() as Partial<PublicProfile>;
        const parts = (raw.displayName || 'Member User').split(' ').filter(Boolean);
        return {
          uid: raw.uid || d.id,
          firstName: raw.firstName || parts[0] || 'Member',
          lastName: raw.lastName || parts.slice(1).join(' ') || 'User',
          displayName: raw.displayName || 'Member',
          handle: raw.handle || d.id.slice(0, 8),
          bio: raw.bio || '',
          avatarUrl: raw.avatarUrl || '',
          coverUrl: raw.coverUrl || GENERATED_ASSETS.communityCover,
          location: raw.location || '',
          workplace: raw.workplace || '',
          gender: raw.gender || 'unspecified',
          bgColor: sanitizeBgColor(raw.bgColor),
          isPublic: raw.isPublic ?? true,
          isVerified: Boolean(raw.isVerified),
          starsEnabled: Boolean(raw.starsEnabled),
          monetizationApproved: Boolean(raw.monetizationApproved),
          createdAt: raw.createdAt ?? null,
          updatedAt: raw.updatedAt ?? null,
        } as PublicProfile;
      });
      list.sort((a, b) => a.displayName.localeCompare(b.displayName));
      onData(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'profiles')
  );
}

export function subscribeAllProfilesForAdmin(
  onData: (profiles: PublicProfile[]) => void
): Unsubscribe {
  const q = query(collection(db, 'profiles'), limit(300));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => {
        const raw = d.data() as PublicProfile;
        return {
          ...raw,
          isVerified: Boolean(raw.isVerified),
          starsEnabled: Boolean(raw.starsEnabled),
          monetizationApproved: Boolean(raw.monetizationApproved),
        };
      });
      list.sort((a, b) => {
        const ta = a.createdAt?.toMillis() ?? 0;
        const tb = b.createdAt?.toMillis() ?? 0;
        return tb - ta;
      });
      onData(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'profiles')
  );
}

export function subscribeAllUserPrivatesForAdmin(
  onData: (privates: UserPrivate[]) => void
): Unsubscribe {
  const q = query(collection(db, 'userPrivate'), where('uid', '>', ''), limit(200));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => d.data() as UserPrivate);
      onData(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'userPrivate')
  );
}

export async function setProfileVisibility(
  uid: string,
  isPublic: boolean
): Promise<void> {
  try {
    await updateDoc(doc(db, 'profiles', uid), {
      isPublic,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `profiles/${uid}`);
  }
}

export async function setProfileVerified(
  uid: string,
  isVerified: boolean
): Promise<void> {
  try {
    await updateDoc(doc(db, 'profiles', uid), {
      isVerified,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `profiles/${uid}`);
  }
}

export function subscribeFeedPosts(
  uid: string,
  onData: (posts: Post[]) => void
): Unsubscribe {
  const publicQuery = query(collection(db, 'posts'), where('visibility', '==', 'public'), limit(120));
  const ownQuery = query(collection(db, 'posts'), where('authorId', '==', uid), limit(40));

  let publicPosts: Post[] = [];
  let ownPosts: Post[] = [];

  const emitMerged = () => {
    const map = new Map<string, Post>();
    for (const p of publicPosts) map.set(p.id, p);
    for (const p of ownPosts) map.set(p.id, p);
    const merged = Array.from(map.values());
    merged.sort((a, b) => {
      const ta = a.createdAt?.toMillis() ?? Date.now();
      const tb = b.createdAt?.toMillis() ?? Date.now();
      if (Math.abs(tb - ta) > 1500) return tb - ta;
      return b.id.localeCompare(a.id);
    });
    onData(merged);
  };

  const unsub1 = onSnapshot(
    publicQuery,
    (snap) => {
      publicPosts = snap.docs.map((d) => d.data() as Post);
      emitMerged();
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'posts')
  );

  const unsub2 = onSnapshot(
    ownQuery,
    (snap) => {
      ownPosts = snap.docs.map((d) => d.data() as Post);
      emitMerged();
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'posts')
  );

  return () => {
    unsub1();
    unsub2();
  };
}

export function subscribeStories(onData: (stories: Story[]) => void): Unsubscribe {
  const q = query(collection(db, 'stories'), where('visibility', '==', 'public'), limit(30));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => d.data() as Story);
      list.sort((a, b) => {
        const ta = a.createdAt?.toMillis() ?? Date.now();
        const tb = b.createdAt?.toMillis() ?? Date.now();
        return tb - ta;
      });
      onData(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'stories')
  );
}

export async function fetchFreshFeedAndStories(uid: string): Promise<{
  posts: Post[];
  stories: Story[];
}> {
  const publicQuery = query(collection(db, 'posts'), where('visibility', '==', 'public'), limit(120));
  const ownQuery = query(collection(db, 'posts'), where('authorId', '==', uid), limit(40));
  const storiesQuery = query(collection(db, 'stories'), where('visibility', '==', 'public'), limit(30));

  const fetchQuery = async (q: ReturnType<typeof query>) => {
    try {
      return await getDocsFromServer(q);
    } catch {
      return await getDocs(q);
    }
  };

  const [pubSnap, ownSnap, storiesSnap] = await Promise.all([
    fetchQuery(publicQuery),
    fetchQuery(ownQuery),
    fetchQuery(storiesQuery),
  ]);

  const postMap = new Map<string, Post>();
  for (const d of pubSnap.docs) {
    const p = d.data() as Post;
    postMap.set(p.id, p);
  }
  for (const d of ownSnap.docs) {
    const p = d.data() as Post;
    postMap.set(p.id, p);
  }
  const posts = Array.from(postMap.values()).sort((a, b) => {
    const ta = a.createdAt?.toMillis() ?? Date.now();
    const tb = b.createdAt?.toMillis() ?? Date.now();
    if (Math.abs(tb - ta) > 1500) return tb - ta;
    return b.id.localeCompare(a.id);
  });

  const stories = storiesSnap.docs
    .map((d) => d.data() as Story)
    .sort((a, b) => {
      const ta = a.createdAt?.toMillis() ?? Date.now();
      const tb = b.createdAt?.toMillis() ?? Date.now();
      return tb - ta;
    });

  return { posts, stories };
}

export function subscribePages(onData: (pages: SocialPage[]) => void): Unsubscribe {
  const q = query(collection(db, 'pages'), where('isPublic', '==', true), limit(80));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => d.data() as SocialPage);
      list.sort((a, b) => (b.followersCount || 0) - (a.followersCount || 0));
      onData(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'pages')
  );
}

export function subscribePageFollowers(
  pageId: string,
  onData: (followerIds: Set<string>) => void
): Unsubscribe {
  const q = query(collection(db, 'pages', pageId, 'followers'), where('pageId', '==', pageId));
  return onSnapshot(
    q,
    (snap) => {
      const ids = new Set<string>();
      for (const d of snap.docs) ids.add(d.id);
      onData(ids);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, `pages/${pageId}/followers`)
  );
}

export function subscribeGroups(
  uid: string,
  onData: (groups: SocialGroup[]) => void
): Unsubscribe {
  const publicQ = query(collection(db, 'groups'), where('privacy', '==', 'public'), limit(80));
  const ownQ = query(collection(db, 'groups'), where('ownerId', '==', uid), limit(40));

  let pub: SocialGroup[] = [];
  let own: SocialGroup[] = [];

  const emit = () => {
    const map = new Map<string, SocialGroup>();
    for (const g of pub) map.set(g.id, g);
    for (const g of own) map.set(g.id, g);
    const list = Array.from(map.values());
    list.sort((a, b) => (b.membersCount || 0) - (a.membersCount || 0));
    onData(list);
  };

  const u1 = onSnapshot(
    publicQ,
    (snap) => {
      pub = snap.docs.map((d) => d.data() as SocialGroup);
      emit();
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'groups')
  );
  const u2 = onSnapshot(
    ownQ,
    (snap) => {
      own = snap.docs.map((d) => d.data() as SocialGroup);
      emit();
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'groups')
  );

  return () => {
    u1();
    u2();
  };
}

export function subscribeGroupMembers(
  groupId: string,
  onData: (memberIds: Set<string>) => void
): Unsubscribe {
  const q = query(collection(db, 'groups', groupId, 'members'), where('groupId', '==', groupId));
  return onSnapshot(
    q,
    (snap) => {
      const ids = new Set<string>();
      for (const d of snap.docs) ids.add(d.id);
      onData(ids);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, `groups/${groupId}/members`)
  );
}

export function subscribeFriendships(
  uid: string,
  onData: (friendships: Friendship[]) => void
): Unsubscribe {
  const q = query(collection(db, 'friendships'), where('participants', 'array-contains', uid));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => d.data() as Friendship);
      onData(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'friendships')
  );
}

export function subscribeConversations(
  uid: string,
  onData: (conversations: Conversation[]) => void
): Unsubscribe {
  const q = query(collection(db, 'conversations'), where('participants', 'array-contains', uid));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => d.data() as Conversation);
      list.sort((a, b) => {
        const ta = a.updatedAt?.toMillis() ?? 0;
        const tb = b.updatedAt?.toMillis() ?? 0;
        return tb - ta;
      });
      onData(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'conversations')
  );
}

export function subscribeMessages(
  conversationId: string,
  uid: string,
  onData: (messages: ChatMessage[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'conversations', conversationId, 'messages'),
    where('participantIds', 'array-contains', uid)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => d.data() as ChatMessage);
      list.sort((a, b) => {
        const ta = a.createdAt?.toMillis() ?? Date.now();
        const tb = b.createdAt?.toMillis() ?? Date.now();
        return ta - tb;
      });
      onData(list);
    },
    (error) =>
      handleFirestoreError(error, OperationType.LIST, `conversations/${conversationId}/messages`)
  );
}

export function subscribeTypingStatus(
  conversationId: string,
  peerUid: string,
  onData: (status: TypingStatus | null) => void
): Unsubscribe {
  const typingRef = doc(db, 'conversations', conversationId, 'typing', peerUid);
  return onSnapshot(
    typingRef,
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData(snap.data() as TypingStatus);
    },
    (error) =>
      handleFirestoreError(
        error,
        OperationType.GET,
        `conversations/${conversationId}/typing/${peerUid}`
      )
  );
}

export function subscribeNotifications(
  uid: string,
  onData: (notifications: AppNotification[]) => void
): Unsubscribe {
  const q = query(collection(db, 'notifications'), where('recipientId', '==', uid));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => d.data() as AppNotification);
      list.sort((a, b) => {
        const ta = a.createdAt?.toMillis() ?? Date.now();
        const tb = b.createdAt?.toMillis() ?? Date.now();
        return tb - ta;
      });
      onData(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'notifications')
  );
}

export function subscribePostComments(
  postId: string,
  onData: (comments: PostComment[]) => void
): Unsubscribe {
  const q = query(collection(db, 'posts', postId, 'comments'), where('postId', '==', postId));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => d.data() as PostComment);
      list.sort((a, b) => {
        const ta = a.createdAt?.toMillis() ?? Date.now();
        const tb = b.createdAt?.toMillis() ?? Date.now();
        return ta - tb;
      });
      onData(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, `posts/${postId}/comments`)
  );
}

const likedPostCache = new Map<string, boolean>();

export function setLikedPostCache(postId: string, uid: string, liked: boolean): void {
  likedPostCache.set(`${uid}:${postId}`, liked);
}

export async function hasUserLikedPost(postId: string, uid: string): Promise<boolean> {
  const cacheKey = `${uid}:${postId}`;
  if (likedPostCache.has(cacheKey)) {
    return likedPostCache.get(cacheKey) === true;
  }
  try {
    const snap = await getDoc(doc(db, 'posts', postId, 'likes', uid));
    const liked = snap.exists();
    likedPostCache.set(cacheKey, liked);
    return liked;
  } catch {
    return false;
  }
}

export function subscribePostLikes(
  postId: string,
  onData: (likedByUserIds: Set<string>) => void
): Unsubscribe {
  const q = query(collection(db, 'posts', postId, 'likes'), where('postId', '==', postId));
  return onSnapshot(
    q,
    (snap) => {
      const ids = new Set<string>();
      for (const d of snap.docs) ids.add(d.id);
      onData(ids);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, `posts/${postId}/likes`)
  );
}

export async function fetchPollVotes(postId: string): Promise<PollVote[]> {
  try {
    const q = query(collection(db, 'posts', postId, 'pollVotes'), where('postId', '==', postId));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as PollVote);
  } catch {
    return [];
  }
}

export function subscribePollVotes(
  postId: string,
  onData: (votes: PollVote[]) => void
): Unsubscribe {
  const q = query(collection(db, 'posts', postId, 'pollVotes'), where('postId', '==', postId));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => d.data() as PollVote));
    },
    (error) => handleFirestoreError(error, OperationType.LIST, `posts/${postId}/pollVotes`)
  );
}

export async function castPollVote(
  postId: string,
  userId: string,
  optionIndex: number
): Promise<void> {
  const cleanIndex = Math.max(0, Math.min(3, Math.floor(optionIndex)));
  const voteRef = doc(db, 'posts', postId, 'pollVotes', userId);
  try {
    const existingSnap = await getDoc(voteRef);
    if (existingSnap.exists()) {
      await updateDoc(voteRef, {
        optionIndex: cleanIndex,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(voteRef, {
        userId,
        postId,
        optionIndex: cleanIndex,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `posts/${postId}/pollVotes/${userId}`);
  }
}

export async function createPost(
  profile: PublicProfile,
  payload: {
    content: string;
    imageUrl?: string;
    videoUrl?: string;
    bgStyle?: PostBgStyle;
    visibility: PostVisibility;
    contextType?: PostContextType;
    contextId?: string;
    contextName?: string;
    feeling?: string;
    location?: string;
    pollOptions?: string[];
  }
): Promise<void> {
  const content = clampText(payload.content, SCHEMA_LIMITS.POST_CONTENT_MAX);
  const imageUrl = sanitizeUrl(payload.imageUrl, SCHEMA_LIMITS.POST_IMAGE_MAX);
  const videoUrl = sanitizeVideoUrl(payload.videoUrl);
  const cleanPollOptions = (payload.pollOptions ?? [])
    .map((o) => clampText(o, SCHEMA_LIMITS.POLL_OPTION_MAX))
    .filter(Boolean)
    .slice(0, 4);
  const hasValidPoll = cleanPollOptions.length >= 2 && !imageUrl && !videoUrl;
  if (!content && !imageUrl && !videoUrl) return;

  const bgStyle: PostBgStyle =
    !imageUrl && !videoUrl && !hasValidPoll && payload.bgStyle ? payload.bgStyle : 'none';

  const ref = doc(collection(db, 'posts'));
  try {
    await setDoc(ref, {
      id: ref.id,
      authorId: profile.uid,
      authorName: clampText(profile.displayName, SCHEMA_LIMITS.DISPLAY_NAME_MAX) || 'Member',
      authorAvatar: sanitizeUrl(profile.avatarUrl, SCHEMA_LIMITS.AVATAR_URL_MAX),
      content,
      imageUrl,
      videoUrl,
      bgStyle,
      visibility: payload.visibility,
      contextType: payload.contextType || 'feed',
      contextId: clampText(payload.contextId, 128),
      contextName: clampText(payload.contextName, SCHEMA_LIMITS.CONTEXT_NAME_MAX),
      feeling: clampText(payload.feeling, SCHEMA_LIMITS.POST_FEELING_MAX),
      location: clampText(payload.location, SCHEMA_LIMITS.LOCATION_MAX),
      likesCount: 0,
      commentsCount: 0,
      sharesCount: 0,
      starsCount: 0,
      ...(hasValidPoll ? { pollOptions: cleanPollOptions } : {}),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `posts/${ref.id}`);
  }
}

export async function updatePost(
  postId: string,
  updates: {
    content: string;
    imageUrl: string;
    videoUrl?: string;
    bgStyle?: PostBgStyle;
    visibility: PostVisibility;
    feeling: string;
    location: string;
    authorName?: string;
    likesCount?: number;
  }
): Promise<void> {
  const content = clampText(updates.content, SCHEMA_LIMITS.POST_CONTENT_MAX);
  const imageUrl = sanitizeUrl(updates.imageUrl, SCHEMA_LIMITS.POST_IMAGE_MAX);
  const videoUrl = sanitizeVideoUrl(updates.videoUrl);
  if (!content && !imageUrl && !videoUrl) return;

  const extraFields: Record<string, unknown> = {};
  if (typeof updates.authorName === 'string' && updates.authorName.trim()) {
    extraFields.authorName = clampText(updates.authorName, SCHEMA_LIMITS.DISPLAY_NAME_MAX);
  }
  if (typeof updates.likesCount === 'number' && Number.isFinite(updates.likesCount)) {
    extraFields.likesCount = Math.max(0, Math.min(100000, Math.floor(updates.likesCount)));
  }

  try {
    await updateDoc(doc(db, 'posts', postId), {
      content,
      imageUrl,
      videoUrl,
      bgStyle: !imageUrl && !videoUrl && updates.bgStyle ? updates.bgStyle : 'none',
      visibility: updates.visibility,
      feeling: clampText(updates.feeling, SCHEMA_LIMITS.POST_FEELING_MAX),
      location: clampText(updates.location, SCHEMA_LIMITS.LOCATION_MAX),
      ...extraFields,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `posts/${postId}`);
  }
}

export async function deletePost(postId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'posts', postId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `posts/${postId}`);
  }
}

export async function togglePostLike(post: Post, actor: PublicProfile): Promise<void> {
  const likeRef = doc(db, 'posts', post.id, 'likes', actor.uid);
  const postRef = doc(db, 'posts', post.id);

  try {
    const snap = await getDoc(likeRef);
    const batch = writeBatch(db);
    if (snap.exists()) {
      batch.delete(likeRef);
      batch.update(postRef, {
        likesCount: increment(-1),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      setLikedPostCache(post.id, actor.uid, false);
    } else {
      batch.set(likeRef, {
        userId: actor.uid,
        postId: post.id,
        userName: clampText(actor.displayName, SCHEMA_LIMITS.DISPLAY_NAME_MAX) || 'Member',
        createdAt: serverTimestamp(),
      });
      batch.update(postRef, {
        likesCount: increment(1),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      setLikedPostCache(post.id, actor.uid, true);

      if (post.authorId !== actor.uid) {
        await createNotification({
          recipientId: post.authorId,
          actor,
          type: 'like',
          targetId: post.id,
          message: `${actor.displayName} liked your post.`,
        });
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `posts/${post.id}/likes/${actor.uid}`);
  }
}

export async function addPostComment(
  post: Post,
  actor: PublicProfile,
  rawText: string
): Promise<void> {
  const text = clampText(rawText, SCHEMA_LIMITS.COMMENT_MAX);
  if (!text) return;

  const commentRef = doc(collection(db, 'posts', post.id, 'comments'));
  const postRef = doc(db, 'posts', post.id);

  try {
    const batch = writeBatch(db);
    batch.set(commentRef, {
      id: commentRef.id,
      postId: post.id,
      authorId: actor.uid,
      authorName: clampText(actor.displayName, SCHEMA_LIMITS.DISPLAY_NAME_MAX) || 'Member',
      authorAvatar: sanitizeUrl(actor.avatarUrl, SCHEMA_LIMITS.AVATAR_URL_MAX),
      text,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.update(postRef, {
      commentsCount: increment(1),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();

    if (post.authorId !== actor.uid) {
      await createNotification({
        recipientId: post.authorId,
        actor,
        type: 'comment',
        targetId: post.id,
        message: `${actor.displayName} commented: "${text.slice(0, 60)}"`,
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `posts/${post.id}/comments/${commentRef.id}`);
  }
}

export async function deletePostComment(postId: string, commentId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'posts', postId, 'comments', commentId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `posts/${postId}/comments/${commentId}`);
  }
}

export async function sharePost(post: Post): Promise<void> {
  try {
    await updateDoc(doc(db, 'posts', post.id), {
      sharesCount: increment(1),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `posts/${post.id}`);
  }
}

export async function sharePostToFeed(post: Post, actor: PublicProfile): Promise<void> {
  await sharePost(post);
  const quotedContent = clampText(
    post.content
      ? `↪ ${post.authorName}:\n${post.content}`
      : `↪ ${post.authorName}`,
    SCHEMA_LIMITS.POST_CONTENT_MAX
  );
  await createPost(actor, {
    content: quotedContent,
    imageUrl: post.imageUrl,
    videoUrl: post.videoUrl || '',
    bgStyle: !post.imageUrl && !post.videoUrl ? post.bgStyle || 'none' : 'none',
    visibility: 'public',
    contextType: 'feed',
    contextId: '',
    contextName: '',
    feeling: '',
    location: '',
  });
}

export async function createStory(
  actor: PublicProfile,
  payload: { caption: string; mediaUrl?: string; bgStyle: StoryBgStyle }
): Promise<void> {
  const caption = clampText(payload.caption, SCHEMA_LIMITS.STORY_CAPTION_MAX);
  const mediaUrl =
    sanitizeUrl(payload.mediaUrl, SCHEMA_LIMITS.POST_IMAGE_MAX) ||
    sanitizeVideoUrl(payload.mediaUrl);
  if (!caption && !mediaUrl) return;
  const bgStyle: StoryBgStyle = mediaUrl ? 'photo' : payload.bgStyle;
  const ref = doc(collection(db, 'stories'));

  try {
    await setDoc(ref, {
      id: ref.id,
      authorId: actor.uid,
      authorName: clampText(actor.displayName, SCHEMA_LIMITS.DISPLAY_NAME_MAX) || 'Member',
      authorAvatar: sanitizeUrl(actor.avatarUrl, SCHEMA_LIMITS.AVATAR_URL_MAX),
      mediaUrl,
      caption,
      bgStyle,
      visibility: 'public',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `stories/${ref.id}`);
  }
}

export async function deleteStory(storyId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'stories', storyId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `stories/${storyId}`);
  }
}

export async function createSocialPage(
  owner: PublicProfile,
  payload: {
    name: string;
    category: string;
    description: string;
    coverUrl?: string;
    avatarUrl?: string;
  }
): Promise<string> {
  const name = clampText(payload.name, SCHEMA_LIMITS.PAGE_NAME_MAX);
  const category = clampText(payload.category, SCHEMA_LIMITS.CATEGORY_MAX);
  if (name.length < 2 || category.length < 2) {
    throw new Error('Page name and category must be at least 2 characters.');
  }
  const ref = doc(collection(db, 'pages'));
  try {
    await setDoc(ref, {
      id: ref.id,
      ownerId: owner.uid,
      ownerName: clampText(owner.displayName, SCHEMA_LIMITS.DISPLAY_NAME_MAX) || 'Member',
      name,
      category,
      description: clampText(payload.description, SCHEMA_LIMITS.DESCRIPTION_MAX),
      avatarUrl:
        sanitizeUrl(payload.avatarUrl, SCHEMA_LIMITS.AVATAR_URL_MAX) ||
        sanitizeUrl(owner.avatarUrl, SCHEMA_LIMITS.AVATAR_URL_MAX),
      coverUrl:
        sanitizeUrl(payload.coverUrl, SCHEMA_LIMITS.COVER_URL_MAX) ||
        GENERATED_ASSETS.citySunset,
      followersCount: 0,
      isPublic: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `pages/${ref.id}`);
  }
}

export async function toggleFollowPage(
  page: SocialPage,
  actor: PublicProfile
): Promise<void> {
  const followerRef = doc(db, 'pages', page.id, 'followers', actor.uid);
  const pageRef = doc(db, 'pages', page.id);
  try {
    const snap = await getDoc(followerRef);
    const batch = writeBatch(db);
    if (snap.exists()) {
      batch.delete(followerRef);
      batch.update(pageRef, {
        followersCount: increment(-1),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(followerRef, {
        userId: actor.uid,
        pageId: page.id,
        userName: clampText(actor.displayName, SCHEMA_LIMITS.DISPLAY_NAME_MAX) || 'Member',
        createdAt: serverTimestamp(),
      });
      batch.update(pageRef, {
        followersCount: increment(1),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `pages/${page.id}/followers/${actor.uid}`);
  }
}

export async function createSocialGroup(
  owner: PublicProfile,
  payload: {
    name: string;
    category: string;
    description: string;
    privacy: 'public' | 'private';
    coverUrl?: string;
  }
): Promise<string> {
  const name = clampText(payload.name, SCHEMA_LIMITS.PAGE_NAME_MAX);
  const category = clampText(payload.category, SCHEMA_LIMITS.CATEGORY_MAX);
  if (name.length < 2 || category.length < 2) {
    throw new Error('Group name and category must be at least 2 characters.');
  }
  const groupRef = doc(collection(db, 'groups'));
  const memberRef = doc(db, 'groups', groupRef.id, 'members', owner.uid);
  try {
    await setDoc(groupRef, {
      id: groupRef.id,
      ownerId: owner.uid,
      ownerName: clampText(owner.displayName, SCHEMA_LIMITS.DISPLAY_NAME_MAX) || 'Member',
      name,
      category,
      description: clampText(payload.description, SCHEMA_LIMITS.DESCRIPTION_MAX),
      coverUrl:
        sanitizeUrl(payload.coverUrl, SCHEMA_LIMITS.COVER_URL_MAX) ||
        GENERATED_ASSETS.communityCover,
      privacy: payload.privacy,
      membersCount: 1,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await setDoc(memberRef, {
      userId: owner.uid,
      groupId: groupRef.id,
      userName: clampText(owner.displayName, SCHEMA_LIMITS.DISPLAY_NAME_MAX) || 'Member',
      role: 'owner',
      createdAt: serverTimestamp(),
    });
    return groupRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `groups/${groupRef.id}`);
  }
}

export async function toggleJoinGroup(
  group: SocialGroup,
  actor: PublicProfile
): Promise<void> {
  const memberRef = doc(db, 'groups', group.id, 'members', actor.uid);
  const groupRef = doc(db, 'groups', group.id);
  try {
    const snap = await getDoc(memberRef);
    const batch = writeBatch(db);
    if (snap.exists()) {
      batch.delete(memberRef);
      batch.update(groupRef, {
        membersCount: increment(-1),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(memberRef, {
        userId: actor.uid,
        groupId: group.id,
        userName: clampText(actor.displayName, SCHEMA_LIMITS.DISPLAY_NAME_MAX) || 'Member',
        role: 'member',
        createdAt: serverTimestamp(),
      });
      batch.update(groupRef, {
        membersCount: increment(1),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `groups/${group.id}/members/${actor.uid}`);
  }
}

export async function sendFriendRequest(
  actor: PublicProfile,
  targetUserId: string
): Promise<void> {
  if (actor.uid === targetUserId) return;
  const friendshipId = deterministicPairId(actor.uid, targetUserId);
  try {
    await setDoc(doc(db, 'friendships', friendshipId), {
      id: friendshipId,
      requesterId: actor.uid,
      recipientId: targetUserId,
      participants: [actor.uid, targetUserId].sort(),
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await createNotification({
      recipientId: targetUserId,
      actor,
      type: 'friend_request',
      targetId: friendshipId,
      message: `${actor.displayName} sent you a friend request.`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `friendships/${friendshipId}`);
  }
}

export async function acceptFriendRequest(
  friendship: Friendship,
  actor: PublicProfile
): Promise<void> {
  try {
    await updateDoc(doc(db, 'friendships', friendship.id), {
      status: 'accepted',
      updatedAt: serverTimestamp(),
    });

    await createNotification({
      recipientId: friendship.requesterId,
      actor,
      type: 'friend_accept',
      targetId: friendship.id,
      message: `${actor.displayName} accepted your friend request.`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `friendships/${friendship.id}`);
  }
}

export async function removeFriendship(friendshipId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'friendships', friendshipId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `friendships/${friendshipId}`);
  }
}

export async function ensureConversation(
  actorUid: string,
  otherUid: string
): Promise<string> {
  const convId = deterministicPairId(actorUid, otherUid);
  const convRef = doc(db, 'conversations', convId);
  try {
    const snap = await getDoc(convRef);
    if (!snap.exists()) {
      await setDoc(convRef, {
        id: convId,
        participants: [actorUid, otherUid].sort(),
        lastMessage: '',
        lastSenderId: actorUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return convId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `conversations/${convId}`);
  }
}

export async function setTypingStatus(
  actorUid: string,
  otherUid: string,
  isTyping: boolean
): Promise<void> {
  const convId = isTyping
    ? await ensureConversation(actorUid, otherUid)
    : deterministicPairId(actorUid, otherUid);
  const typingRef = doc(db, 'conversations', convId, 'typing', actorUid);
  try {
    await setDoc(typingRef, {
      userId: actorUid,
      conversationId: convId,
      isTyping,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Non-fatal real-time typing indicator write
  }
}

export async function sendChatMessage(
  conversationId: string,
  participants: string[],
  senderId: string,
  rawText: string
): Promise<void> {
  const text = clampText(rawText, SCHEMA_LIMITS.MESSAGE_MAX);
  if (!text) return;

  const msgRef = doc(collection(db, 'conversations', conversationId, 'messages'));
  const convRef = doc(db, 'conversations', conversationId);
  const typingRef = doc(db, 'conversations', conversationId, 'typing', senderId);

  try {
    const batch = writeBatch(db);
    batch.set(msgRef, {
      id: msgRef.id,
      conversationId,
      senderId,
      participantIds: participants,
      text,
      createdAt: serverTimestamp(),
    });
    batch.update(convRef, {
      lastMessage: clampText(text, SCHEMA_LIMITS.LAST_MESSAGE_MAX),
      lastSenderId: senderId,
      updatedAt: serverTimestamp(),
    });
    batch.set(typingRef, {
      userId: senderId,
      conversationId,
      isTyping: false,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.WRITE,
      `conversations/${conversationId}/messages/${msgRef.id}`
    );
  }
}

export async function updatePublicProfile(
  uid: string,
  updates: {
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
  }
): Promise<void> {
  const firstName = clampText(updates.firstName, SCHEMA_LIMITS.FIRST_NAME_MAX) || 'Member';
  const lastName = clampText(updates.lastName, SCHEMA_LIMITS.LAST_NAME_MAX) || 'User';
  const displayName =
    clampText(updates.displayName || `${firstName} ${lastName}`, SCHEMA_LIMITS.DISPLAY_NAME_MAX) ||
    'Member';
  const handle = sanitizeHandle(updates.handle, uid);
  const avatarUrl = sanitizeUrl(updates.avatarUrl, SCHEMA_LIMITS.AVATAR_URL_MAX);

  try {
    await updateDoc(doc(db, 'profiles', uid), {
      firstName,
      lastName,
      displayName,
      handle,
      bio: clampText(updates.bio, SCHEMA_LIMITS.BIO_MAX),
      location: clampText(updates.location, SCHEMA_LIMITS.LOCATION_MAX),
      workplace: clampText(updates.workplace, SCHEMA_LIMITS.WORKPLACE_MAX),
      gender: updates.gender,
      bgColor: sanitizeBgColor(updates.bgColor),
      avatarUrl,
      coverUrl: sanitizeUrl(updates.coverUrl, SCHEMA_LIMITS.COVER_URL_MAX),
      isPublic: true,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `profiles/${uid}`);
  }

  if (auth.currentUser && auth.currentUser.uid === uid) {
    await updateProfile(auth.currentUser, { displayName }).catch(() => {});
  }

  void syncAuthorIdentityAcrossOwnPosts(uid, displayName, avatarUrl);
}

async function syncAuthorIdentityAcrossOwnPosts(
  uid: string,
  displayName: string,
  avatarUrl: string
): Promise<void> {
  try {
    const snap = await getDocs(
      query(collection(db, 'posts'), where('authorId', '==', uid), limit(100))
    );
    const docsToUpdate = snap.docs.filter((d) => {
      const data = d.data() as Partial<Post>;
      return data.authorName !== displayName || (data.authorAvatar ?? '') !== avatarUrl;
    });
    if (docsToUpdate.length === 0) return;

    const batch = writeBatch(db);
    for (const d of docsToUpdate) {
      batch.update(d.ref, {
        authorName: displayName,
        authorAvatar: avatarUrl,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch {
    // Non-fatal background sync; live UI profile lookup also reflects updates immediately
  }
}

export async function updateUserLanguage(uid: string, language: LanguageCode): Promise<void> {
  try {
    await updateDoc(doc(db, 'userPrivate', uid), {
      language,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `userPrivate/${uid}`);
  }
}

async function createNotification(payload: {
  recipientId: string;
  actor: PublicProfile;
  type: AppNotification['type'];
  targetId: string;
  message: string;
}): Promise<void> {
  if (payload.recipientId === payload.actor.uid) return;
  const ref = doc(collection(db, 'notifications'));
  try {
    await setDoc(ref, {
      id: ref.id,
      recipientId: payload.recipientId,
      actorId: payload.actor.uid,
      actorName: clampText(payload.actor.displayName, SCHEMA_LIMITS.DISPLAY_NAME_MAX) || 'Member',
      actorAvatar: sanitizeUrl(payload.actor.avatarUrl, SCHEMA_LIMITS.AVATAR_URL_MAX),
      type: payload.type,
      targetId: payload.targetId,
      message: clampText(payload.message, SCHEMA_LIMITS.NOTIFICATION_MESSAGE_MAX),
      read: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Non-fatal side effect; do not block primary social action
  }
}

export async function markNotificationRead(notificationId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'notifications', notificationId), {
      read: true,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `notifications/${notificationId}`);
  }
}

export async function markAllNotificationsRead(notifications: AppNotification[]): Promise<void> {
  const unread = notifications.filter((n) => !n.read);
  if (unread.length === 0) return;
  try {
    const batch = writeBatch(db);
    for (const n of unread) {
      batch.update(doc(db, 'notifications', n.id), {
        read: true,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, 'notifications');
  }
}

export function subscribeMarketListings(
  onData: (listings: MarketListing[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'marketListings'),
    where('kind', 'in', ['product', 'service']),
    limit(120)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => d.data() as MarketListing);
      list.sort((a, b) => {
        const ta = a.createdAt?.toMillis() ?? Date.now();
        const tb = b.createdAt?.toMillis() ?? Date.now();
        return tb - ta;
      });
      onData(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'marketListings')
  );
}

export async function createMarketListing(
  seller: PublicProfile,
  payload: {
    kind: MarketListingKind;
    title: string;
    category: string;
    priceLabel: string;
    location: string;
    description: string;
    imageUrl?: string;
    contactPhone?: string;
  }
): Promise<string> {
  const title = clampText(payload.title, SCHEMA_LIMITS.LISTING_TITLE_MAX);
  const category = clampText(payload.category, SCHEMA_LIMITS.CATEGORY_MAX);
  const priceLabel = clampText(payload.priceLabel, SCHEMA_LIMITS.LISTING_PRICE_MAX);
  const location = clampText(payload.location, SCHEMA_LIMITS.LOCATION_MAX);
  if (title.length < 2 || category.length < 2 || !priceLabel || location.length < 2) {
    throw new Error('Please fill title, category, price, and location.');
  }

  const ref = doc(collection(db, 'marketListings'));
  try {
    await setDoc(ref, {
      id: ref.id,
      sellerId: seller.uid,
      sellerName: clampText(seller.displayName, SCHEMA_LIMITS.DISPLAY_NAME_MAX) || 'Member',
      sellerAvatar: sanitizeUrl(seller.avatarUrl, SCHEMA_LIMITS.AVATAR_URL_MAX),
      kind: payload.kind,
      title,
      category,
      priceLabel,
      location,
      description: clampText(payload.description, SCHEMA_LIMITS.LISTING_DESCRIPTION_MAX),
      imageUrl: sanitizeUrl(payload.imageUrl, SCHEMA_LIMITS.POST_IMAGE_MAX),
      contactPhone: normalizePhoneNumber(payload.contactPhone || ''),
      status: 'active',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `marketListings/${ref.id}`);
  }
}

export async function updateMarketListingStatus(
  listingId: string,
  status: MarketListingStatus
): Promise<void> {
  try {
    await updateDoc(doc(db, 'marketListings', listingId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `marketListings/${listingId}`);
  }
}

export async function deleteMarketListing(listingId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'marketListings', listingId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `marketListings/${listingId}`);
  }
}

export function subscribeOpportunities(
  onData: (items: OpportunityItem[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'opportunities'),
    where('kind', 'in', ['job', 'event']),
    limit(120)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => d.data() as OpportunityItem);
      list.sort((a, b) => {
        const ta = a.createdAt?.toMillis() ?? Date.now();
        const tb = b.createdAt?.toMillis() ?? Date.now();
        return tb - ta;
      });
      onData(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'opportunities')
  );
}

export async function createOpportunity(
  author: PublicProfile,
  payload: {
    kind: OpportunityKind;
    title: string;
    organization: string;
    category: string;
    location: string;
    deadlineOrDate: string;
    externalUrl?: string;
    description: string;
  }
): Promise<string> {
  const title = clampText(payload.title, SCHEMA_LIMITS.OPPORTUNITY_TITLE_MAX);
  const organization = clampText(payload.organization, SCHEMA_LIMITS.OPPORTUNITY_ORG_MAX);
  const category = clampText(payload.category, SCHEMA_LIMITS.CATEGORY_MAX);
  const location = clampText(payload.location, SCHEMA_LIMITS.LOCATION_MAX);
  const deadlineOrDate = clampText(payload.deadlineOrDate, SCHEMA_LIMITS.OPPORTUNITY_DATE_MAX);
  if (
    title.length < 2 ||
    !organization ||
    category.length < 2 ||
    location.length < 2 ||
    !deadlineOrDate
  ) {
    throw new Error('Please fill title, organization, category, location, and date.');
  }

  const ref = doc(collection(db, 'opportunities'));
  try {
    await setDoc(ref, {
      id: ref.id,
      authorId: author.uid,
      authorName: clampText(author.displayName, SCHEMA_LIMITS.DISPLAY_NAME_MAX) || 'Member',
      authorAvatar: sanitizeUrl(author.avatarUrl, SCHEMA_LIMITS.AVATAR_URL_MAX),
      kind: payload.kind,
      title,
      organization,
      category,
      location,
      deadlineOrDate,
      externalUrl: sanitizeWebUrl(payload.externalUrl),
      description: clampText(payload.description, SCHEMA_LIMITS.OPPORTUNITY_DESC_MAX),
      status: 'open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `opportunities/${ref.id}`);
  }
}

export async function updateOpportunityStatus(
  itemId: string,
  status: OpportunityStatus
): Promise<void> {
  try {
    await updateDoc(doc(db, 'opportunities', itemId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `opportunities/${itemId}`);
  }
}

export async function deleteOpportunity(itemId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'opportunities', itemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `opportunities/${itemId}`);
  }
}

export async function getCommunitySeedStatus(): Promise<boolean> {
  try {
    const snap = await getDoc(doc(db, 'appConfig', 'communitySeed'));
    return snap.exists() && Number(snap.data()?.seededPostsCount || 0) >= COMMUNITY_SEED_ENTRIES.length;
  } catch {
    return false;
  }
}

export async function publishStarterCommunityPosts(adminUid: string): Promise<number> {
  try {
    const [existingProfilesSnap, existingPostsSnap] = await Promise.all([
      getDocs(query(collection(db, 'profiles'), where('isPublic', '==', true), limit(250))),
      getDocs(query(collection(db, 'posts'), where('visibility', '==', 'public'), limit(250))),
    ]);

    const existingProfileIds = new Set(existingProfilesSnap.docs.map((d) => d.id));
    const existingPostIds = new Set(existingPostsSnap.docs.map((d) => d.id));

    const batch = writeBatch(db);
    let createdPosts = 0;

    for (const entry of COMMUNITY_SEED_ENTRIES) {
      if (!existingProfileIds.has(entry.authorId)) {
        batch.set(doc(db, 'profiles', entry.authorId), {
          uid: entry.authorId,
          firstName: clampText(entry.firstName, SCHEMA_LIMITS.FIRST_NAME_MAX),
          lastName: clampText(entry.lastName, SCHEMA_LIMITS.LAST_NAME_MAX),
          displayName: clampText(entry.displayName, SCHEMA_LIMITS.DISPLAY_NAME_MAX),
          handle: clampText(entry.handle, SCHEMA_LIMITS.HANDLE_MAX),
          bio: clampText(entry.bio, SCHEMA_LIMITS.BIO_MAX),
          avatarUrl: sanitizeUrl(entry.avatarUrl, SCHEMA_LIMITS.AVATAR_URL_MAX),
          coverUrl: GENERATED_ASSETS.communityCover,
          location: clampText(entry.location, SCHEMA_LIMITS.LOCATION_MAX),
          workplace: clampText(entry.workplace, SCHEMA_LIMITS.WORKPLACE_MAX),
          gender: entry.gender,
          bgColor: '#F0F2F5',
          isPublic: true,
          isVerified: entry.isVerified,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      if (!existingPostIds.has(entry.postId)) {
        const cleanPollOptions = (entry.pollOptions ?? [])
          .map((o) => clampText(o, SCHEMA_LIMITS.POLL_OPTION_MAX))
          .filter(Boolean)
          .slice(0, 4);
        const hasValidPoll = cleanPollOptions.length >= 2 && !entry.imageUrl;
        const starterComments = entry.starterComments ?? [];

        batch.set(doc(db, 'posts', entry.postId), {
          id: entry.postId,
          authorId: entry.authorId,
          authorName: clampText(entry.displayName, SCHEMA_LIMITS.DISPLAY_NAME_MAX),
          authorAvatar: sanitizeUrl(entry.avatarUrl, SCHEMA_LIMITS.AVATAR_URL_MAX),
          content: clampText(entry.content, SCHEMA_LIMITS.POST_CONTENT_MAX),
          imageUrl: sanitizeUrl(entry.imageUrl, SCHEMA_LIMITS.POST_IMAGE_MAX),
          videoUrl: '',
          bgStyle: !entry.imageUrl && !hasValidPoll ? entry.bgStyle : 'none',
          visibility: 'public',
          contextType: 'feed',
          contextId: '',
          contextName: '',
          feeling: clampText(entry.feeling, SCHEMA_LIMITS.POST_FEELING_MAX),
          location: clampText(entry.location, SCHEMA_LIMITS.LOCATION_MAX),
          likesCount: Math.max(0, Math.floor(entry.likesCount ?? 0)),
          commentsCount: starterComments.length,
          sharesCount: Math.max(0, Math.floor(entry.sharesCount ?? 0)),
          ...(hasValidPoll ? { pollOptions: cleanPollOptions } : {}),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        for (const comment of starterComments) {
          batch.set(doc(db, 'posts', entry.postId, 'comments', comment.id), {
            id: comment.id,
            postId: entry.postId,
            authorId: comment.authorId,
            authorName: clampText(comment.authorName, SCHEMA_LIMITS.DISPLAY_NAME_MAX),
            authorAvatar: sanitizeUrl(comment.authorAvatar, SCHEMA_LIMITS.AVATAR_URL_MAX),
            text: clampText(comment.text, SCHEMA_LIMITS.COMMENT_MAX),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        createdPosts += 1;
      }
    }

    batch.set(doc(db, 'appConfig', 'communitySeed'), {
      id: 'communitySeed',
      seededPostsCount: COMMUNITY_SEED_ENTRIES.length,
      seededBy: adminUid,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
    return createdPosts;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'posts');
  }
}

export async function clearStarterCommunityPosts(): Promise<number> {
  try {
    const [profilesSnap, postsSnap] = await Promise.all([
      getDocs(query(collection(db, 'profiles'), where('isPublic', '==', true), limit(250))),
      getDocs(query(collection(db, 'posts'), where('visibility', '==', 'public'), limit(250))),
    ]);

    const batch = writeBatch(db);
    let deletedCount = 0;

    for (const d of postsSnap.docs) {
      if (d.id.startsWith('seed_post_')) {
        batch.delete(d.ref);
        deletedCount += 1;
      }
    }
    for (const entry of COMMUNITY_SEED_ENTRIES) {
      for (const comment of entry.starterComments ?? []) {
        batch.delete(doc(db, 'posts', entry.postId, 'comments', comment.id));
      }
    }
    for (const d of profilesSnap.docs) {
      if (d.id.startsWith('seed_author_')) {
        batch.delete(d.ref);
      }
    }
    batch.delete(doc(db, 'appConfig', 'communitySeed'));
    await batch.commit();
    return deletedCount;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, 'posts');
  }
}

export async function sendPostStars(
  post: Post,
  actor: PublicProfile,
  stars: StarTier,
  note?: string
): Promise<void> {
  if (post.authorId === actor.uid) {
    throw new Error('You cannot send Stars to your own post.');
  }
  const cleanNote = clampText(note, SCHEMA_LIMITS.STAR_NOTE_MAX);
  const senderName = clampText(actor.displayName, SCHEMA_LIMITS.DISPLAY_NAME_MAX) || 'Member';
  const senderAvatar = sanitizeUrl(actor.avatarUrl, SCHEMA_LIMITS.AVATAR_URL_MAX);
  const starRef = doc(db, 'posts', post.id, 'stars', actor.uid);
  const postRef = doc(db, 'posts', post.id);

  try {
    const existingSnap = await getDoc(starRef);
    const batch = writeBatch(db);
    if (existingSnap.exists()) {
      batch.update(starRef, {
        stars: increment(stars),
        note: cleanNote,
        senderName,
        senderAvatar,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(starRef, {
        userId: actor.uid,
        postId: post.id,
        recipientId: post.authorId,
        senderName,
        senderAvatar,
        stars,
        note: cleanNote,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    batch.update(postRef, {
      starsCount: increment(stars),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();

    await createNotification({
      recipientId: post.authorId,
      actor,
      type: 'stars',
      targetId: post.id,
      message: `${senderName} sent ${stars} Stars to your post!`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `posts/${post.id}/stars/${actor.uid}`);
  }
}

export function subscribeMonetizationProfile(
  uid: string,
  onData: (profile: MonetizationProfile | null) => void
): Unsubscribe {
  const ref = doc(db, 'monetizationProfiles', uid);
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData(snap.data() as MonetizationProfile);
    },
    (error) => handleFirestoreError(error, OperationType.GET, `monetizationProfiles/${uid}`)
  );
}

export function subscribeAllMonetizationProfilesForAdmin(
  onData: (profiles: MonetizationProfile[]) => void
): Unsubscribe {
  const q = query(collection(db, 'monetizationProfiles'), where('uid', '>', ''), limit(150));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => d.data() as MonetizationProfile);
      list.sort((a, b) => {
        const ta = a.updatedAt?.toMillis() ?? 0;
        const tb = b.updatedAt?.toMillis() ?? 0;
        return tb - ta;
      });
      onData(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'monetizationProfiles')
  );
}

export async function saveMonetizationProfile(
  uid: string,
  payload: {
    starsEnabled: boolean;
    inStreamAdsEnabled: boolean;
    reelsAdsEnabled: boolean;
    bonusEnabled: boolean;
    subscriptionsEnabled: boolean;
    approvalRequested?: boolean;
    payoutMethod: PayoutMethodType;
    bankOrProvider: string;
    accountName: string;
    accountNumber: string;
    currency: PayoutCurrency;
  }
): Promise<void> {
  const ref = doc(db, 'monetizationProfiles', uid);
  const cleanPayload: Record<string, unknown> = {
    starsEnabled: Boolean(payload.starsEnabled),
    inStreamAdsEnabled: Boolean(payload.inStreamAdsEnabled),
    reelsAdsEnabled: Boolean(payload.reelsAdsEnabled),
    bonusEnabled: Boolean(payload.bonusEnabled),
    subscriptionsEnabled: Boolean(payload.subscriptionsEnabled),
    payoutMethod: payload.payoutMethod,
    bankOrProvider: clampText(payload.bankOrProvider, SCHEMA_LIMITS.PAYOUT_PROVIDER_MAX),
    accountName: clampText(payload.accountName, SCHEMA_LIMITS.PAYOUT_ACCOUNT_NAME_MAX),
    accountNumber: clampText(payload.accountNumber, SCHEMA_LIMITS.PAYOUT_ACCOUNT_NUMBER_MAX),
    currency: payload.currency,
  };
  if (typeof payload.approvalRequested === 'boolean') {
    cleanPayload.approvalRequested = payload.approvalRequested;
  }

  try {
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        uid,
        ...cleanPayload,
        approvalRequested: Boolean(payload.approvalRequested),
        adminApproved: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        ...cleanPayload,
        updatedAt: serverTimestamp(),
      });
    }

    await updateDoc(doc(db, 'profiles', uid), {
      starsEnabled: Boolean(payload.starsEnabled),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `monetizationProfiles/${uid}`);
  }
}

export async function requestMonetizationReview(
  uid: string,
  displayName: string
): Promise<void> {
  const ref = doc(db, 'monetizationProfiles', uid);
  try {
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        uid,
        starsEnabled: false,
        inStreamAdsEnabled: false,
        reelsAdsEnabled: false,
        bonusEnabled: false,
        subscriptionsEnabled: false,
        approvalRequested: true,
        adminApproved: false,
        payoutMethod: 'bank',
        bankOrProvider: '',
        accountName: clampText(displayName, SCHEMA_LIMITS.PAYOUT_ACCOUNT_NAME_MAX),
        accountNumber: '',
        currency: 'NGN',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        approvalRequested: true,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `monetizationProfiles/${uid}`);
  }
}

export async function adminSetMonetizationApproval(
  uid: string,
  approved: boolean
): Promise<void> {
  try {
    await updateDoc(doc(db, 'profiles', uid), {
      monetizationApproved: approved,
      updatedAt: serverTimestamp(),
    });

    const monetizeRef = doc(db, 'monetizationProfiles', uid);
    const snap = await getDoc(monetizeRef);
    if (snap.exists()) {
      await updateDoc(monetizeRef, {
        adminApproved: approved,
        approvalRequested: false,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `profiles/${uid}`);
  }
}

export function subscribeUserPayoutRequests(
  uid: string,
  onData: (requests: PayoutRequest[]) => void
): Unsubscribe {
  const q = query(collection(db, 'payoutRequests'), where('uid', '==', uid), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => d.data() as PayoutRequest);
      list.sort((a, b) => {
        const ta = a.createdAt?.toMillis() ?? Date.now();
        const tb = b.createdAt?.toMillis() ?? Date.now();
        return tb - ta;
      });
      onData(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'payoutRequests')
  );
}

export function subscribeAllPayoutRequestsForAdmin(
  onData: (requests: PayoutRequest[]) => void
): Unsubscribe {
  const q = query(collection(db, 'payoutRequests'), limit(150));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => d.data() as PayoutRequest);
      list.sort((a, b) => {
        const ta = a.createdAt?.toMillis() ?? Date.now();
        const tb = b.createdAt?.toMillis() ?? Date.now();
        return tb - ta;
      });
      onData(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'payoutRequests')
  );
}

export async function createPayoutRequest(
  creator: PublicProfile,
  payload: {
    amount: number;
    currency: PayoutCurrency;
    payoutMethod: PayoutMethodType;
    bankOrProvider: string;
    accountName: string;
    accountNumber: string;
  }
): Promise<string> {
  const bankOrProvider = clampText(payload.bankOrProvider, SCHEMA_LIMITS.PAYOUT_PROVIDER_MAX);
  const accountName = clampText(payload.accountName, SCHEMA_LIMITS.PAYOUT_ACCOUNT_NAME_MAX);
  const accountNumber = clampText(payload.accountNumber, SCHEMA_LIMITS.PAYOUT_ACCOUNT_NUMBER_MAX);
  if (!bankOrProvider || !accountName || !accountNumber) {
    throw new Error('Please complete your payout account details first.');
  }
  const cleanAmount =
    payload.currency === 'USD'
      ? Math.round(payload.amount * 100) / 100
      : Math.round(payload.amount);
  if (!Number.isFinite(cleanAmount) || cleanAmount <= 0 || cleanAmount > 10000000) {
    throw new Error('Invalid payout amount.');
  }

  const ref = doc(collection(db, 'payoutRequests'));
  try {
    await setDoc(ref, {
      id: ref.id,
      uid: creator.uid,
      creatorName: clampText(creator.displayName, SCHEMA_LIMITS.DISPLAY_NAME_MAX) || 'Member',
      amount: cleanAmount,
      currency: payload.currency,
      payoutMethod: payload.payoutMethod,
      bankOrProvider,
      accountName,
      accountNumber,
      status: 'pending',
      adminNote: '',
      reviewedBy: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `payoutRequests/${ref.id}`);
  }
}

export async function reviewPayoutRequest(
  requestId: string,
  status: Exclude<PayoutRequestStatus, 'pending'>,
  adminUid: string,
  adminNote?: string
): Promise<void> {
  try {
    await updateDoc(doc(db, 'payoutRequests', requestId), {
      status,
      adminNote: clampText(adminNote, SCHEMA_LIMITS.PAYOUT_NOTE_MAX),
      reviewedBy: adminUid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `payoutRequests/${requestId}`);
  }
}


