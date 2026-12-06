import type { Timestamp } from 'firebase/firestore';

export type LanguageCode = 'en' | 'ha' | 'yo' | 'ig' | 'hi' | 'fr' | 'es' | 'pt';
export type PostVisibility = 'public' | 'private';
export type PostContextType = 'feed' | 'page' | 'group';
export type PostBgStyle = 'none' | 'purple' | 'rose' | 'dark' | 'blue' | 'amber' | 'emerald';
export type StoryBgStyle = 'slate' | 'cobalt' | 'emerald' | 'amber' | 'photo';
export type FriendshipStatus = 'pending' | 'accepted';
export type NotificationType = 'like' | 'comment' | 'friend_request' | 'friend_accept' | 'stars';
export type GenderOption = 'male' | 'female' | 'other' | 'unspecified';
export type NavTab =
  | 'feed'
  | 'friends'
  | 'videos'
  | 'tools'
  | 'pages'
  | 'groups'
  | 'messages'
  | 'market'
  | 'services'
  | 'jobs'
  | 'events'
  | 'monetize'
  | 'profile'
  | 'admin';

export const SCHEMA_LIMITS = {
  FIRST_NAME_MAX: 40,
  LAST_NAME_MAX: 40,
  DISPLAY_NAME_MAX: 80,
  HANDLE_MAX: 40,
  HANDLE_REGEX: /^[a-zA-Z0-9_.]+$/,
  ID_REGEX: /^[a-zA-Z0-9_\-]+$/,
  BIO_MAX: 280,
  URL_MAX: 500,
  AVATAR_URL_MAX: 32000,
  COVER_URL_MAX: 65000,
  POST_IMAGE_MAX: 160000,
  POST_VIDEO_MAX: 500000,
  POST_VIDEO_FILE_MAX_BYTES: 15 * 1024 * 1024,
  VIDEO_CHUNK_BYTES: 450000,
  LOCATION_MAX: 80,
  WORKPLACE_MAX: 80,
  BG_COLOR_MAX: 20,
  PHONE_MAX: 30,
  DOB_MAX: 20,
  POST_CONTENT_MAX: 2000,
  POST_FEELING_MAX: 60,
  CONTEXT_NAME_MAX: 100,
  COMMENT_MAX: 600,
  STORY_CAPTION_MAX: 160,
  PAGE_NAME_MAX: 80,
  CATEGORY_MAX: 60,
  DESCRIPTION_MAX: 500,
  MESSAGE_MAX: 1000,
  LAST_MESSAGE_MAX: 500,
  NOTIFICATION_MESSAGE_MAX: 200,
  POLL_OPTION_MAX: 100,
  LISTING_TITLE_MAX: 100,
  LISTING_PRICE_MAX: 40,
  LISTING_DESCRIPTION_MAX: 600,
  OPPORTUNITY_TITLE_MAX: 120,
  OPPORTUNITY_ORG_MAX: 80,
  OPPORTUNITY_DATE_MAX: 60,
  OPPORTUNITY_DESC_MAX: 800,
  PAYOUT_PROVIDER_MAX: 80,
  PAYOUT_ACCOUNT_NAME_MAX: 80,
  PAYOUT_ACCOUNT_NUMBER_MAX: 40,
  PAYOUT_NOTE_MAX: 240,
  STAR_NOTE_MAX: 160,
} as const;

export interface PublicProfile {
  uid: string;
  firstName: string;
  lastName: string;
  displayName: string;
  handle: string;
  bio: string;
  avatarUrl: string;
  coverUrl: string;
  location: string;
  workplace: string;
  gender: GenderOption;
  bgColor: string;
  isPublic: boolean;
  isVerified?: boolean;
  starsEnabled?: boolean;
  monetizationApproved?: boolean;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface UserPrivate {
  uid: string;
  email: string;
  phoneNumber: string;
  dateOfBirth: string;
  language: LanguageCode;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  content: string;
  imageUrl: string;
  videoUrl?: string;
  bgStyle?: PostBgStyle;
  visibility: PostVisibility;
  contextType: PostContextType;
  contextId: string;
  contextName: string;
  feeling: string;
  location: string;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  starsCount?: number;
  pollOptions?: string[];
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface PollVote {
  userId: string;
  postId: string;
  optionIndex: number;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export type MarketListingKind = 'product' | 'service';
export type MarketListingStatus = 'active' | 'sold';

export interface MarketListing {
  id: string;
  sellerId: string;
  sellerName: string;
  sellerAvatar: string;
  kind: MarketListingKind;
  title: string;
  category: string;
  priceLabel: string;
  location: string;
  description: string;
  imageUrl: string;
  contactPhone: string;
  status: MarketListingStatus;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export type OpportunityKind = 'job' | 'event';
export type OpportunityStatus = 'open' | 'closed';

export interface OpportunityItem {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  kind: OpportunityKind;
  title: string;
  organization: string;
  category: string;
  location: string;
  deadlineOrDate: string;
  externalUrl: string;
  description: string;
  status: OpportunityStatus;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface PostComment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  text: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface Story {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  mediaUrl: string;
  caption: string;
  bgStyle: StoryBgStyle;
  visibility: 'public';
  createdAt: Timestamp | null;
}

export interface SocialPage {
  id: string;
  ownerId: string;
  ownerName: string;
  name: string;
  category: string;
  description: string;
  avatarUrl: string;
  coverUrl: string;
  followersCount: number;
  isPublic: boolean;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface SocialGroup {
  id: string;
  ownerId: string;
  ownerName: string;
  name: string;
  category: string;
  description: string;
  coverUrl: string;
  privacy: 'public' | 'private';
  membersCount: number;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface Friendship {
  id: string;
  requesterId: string;
  recipientId: string;
  participants: string[];
  status: FriendshipStatus;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface Conversation {
  id: string;
  participants: string[];
  lastMessage: string;
  lastSenderId: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  participantIds: string[];
  text: string;
  createdAt: Timestamp | null;
}

export interface TypingStatus {
  userId: string;
  conversationId: string;
  isTyping: boolean;
  updatedAt: Timestamp | null;
}

export interface AppNotification {
  id: string;
  recipientId: string;
  actorId: string;
  actorName: string;
  actorAvatar: string;
  type: NotificationType;
  targetId: string;
  message: string;
  read: boolean;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export type PayoutMethodType = 'bank' | 'opay' | 'palmpay' | 'paypal';
export type PayoutCurrency = 'NGN' | 'USD';
export type StarTier = 10 | 50 | 100 | 500;
export type PayoutRequestStatus = 'pending' | 'approved' | 'paid' | 'rejected';

export interface StarGift {
  userId: string;
  postId: string;
  recipientId: string;
  senderName: string;
  senderAvatar: string;
  stars: number;
  note: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface MonetizationProfile {
  uid: string;
  starsEnabled: boolean;
  inStreamAdsEnabled: boolean;
  reelsAdsEnabled: boolean;
  bonusEnabled: boolean;
  subscriptionsEnabled: boolean;
  approvalRequested?: boolean;
  adminApproved?: boolean;
  payoutMethod: PayoutMethodType;
  bankOrProvider: string;
  accountName: string;
  accountNumber: string;
  currency: PayoutCurrency;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface PayoutRequest {
  id: string;
  uid: string;
  creatorName: string;
  amount: number;
  currency: PayoutCurrency;
  payoutMethod: PayoutMethodType;
  bankOrProvider: string;
  accountName: string;
  accountNumber: string;
  status: PayoutRequestStatus;
  adminNote: string;
  reviewedBy: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}
