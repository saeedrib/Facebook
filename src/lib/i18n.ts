import type { LanguageCode } from '../types';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  shortCode: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'en', label: 'English', shortCode: 'EN' },
  { code: 'ha', label: 'Hausa', shortCode: 'HA' },
  { code: 'yo', label: 'Yorùbá', shortCode: 'YO' },
  { code: 'ig', label: 'Igbo', shortCode: 'IG' },
  { code: 'hi', label: 'हिन्दी (Hindi)', shortCode: 'HI' },
  { code: 'fr', label: 'Français', shortCode: 'FR' },
  { code: 'es', label: 'Español', shortCode: 'ES' },
  { code: 'pt', label: 'Português', shortCode: 'PT' },
];

export interface TranslationBundle {
  brandName: string;
  tagline: string;
  loginHeadline: string;
  loginSubhead: string;
  continueWithGoogle: string;
  signingIn: string;
  featurePosts: string;
  featureFriends: string;
  featureChat: string;
  phonePlaceholder: string;
  passwordPlaceholder: string;
  confirmPasswordPlaceholder: string;
  loginButton: string;
  createAccountButton: string;
  forgotPassword: string;
  resetPasswordTitle: string;
  resetPasswordDesc: string;
  sendResetLink: string;
  backToLogin: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  recoveryEmailOptional: string;
  gender: string;
  genderMale: string;
  genderFemale: string;
  genderOther: string;
  dateOfBirth: string;
  passwordLabel: string;
  registerSubmit: string;
  orDivider: string;
  navHome: string;
  navFriends: string;
  navPages: string;
  navGroups: string;
  navMessages: string;
  navProfile: string;
  createPostCta: string;
  createPostTitle: string;
  whatsOnYourMind: string;
  shareHighlightPlaceholder: string;
  photo: string;
  photosVideosAction: string;
  feeling: string;
  feelingActivityAction: string;
  location: string;
  addLocationAction: string;
  createPollAction: string;
  postButton: string;
  posting: string;
  publicLabel: string;
  privateLabel: string;
  storiesTitle: string;
  addStory: string;
  chooseVideoFromPhone: string;
  phoneMediaOnlyHint: string;
  colorCardLabel: string;
  like: string;
  liked: string;
  comment: string;
  share: string;
  likesCount: string;
  commentsCount: string;
  sharesCount: string;
  writeComment: string;
  send: string;
  delete: string;
  edit: string;
  save: string;
  cancel: string;
  searchPlaceholder: string;
  filterAll: string;
  filterPhotos: string;
  filterMine: string;
  friendsTitle: string;
  friendRequests: string;
  yourFriends: string;
  discoverPeople: string;
  addFriend: string;
  requestSent: string;
  accept: string;
  decline: string;
  unfriend: string;
  message: string;
  pagesTitle: string;
  createPage: string;
  pageName: string;
  categoryLabel: string;
  descriptionLabel: string;
  followPage: string;
  followingPage: string;
  followersLabel: string;
  noPagesYet: string;
  groupsTitle: string;
  createGroup: string;
  groupName: string;
  privacyLabel: string;
  joinGroup: string;
  joinedGroup: string;
  leaveGroup: string;
  membersLabel: string;
  noGroupsYet: string;
  backToList: string;
  messagesTitle: string;
  selectConversation: string;
  typeMessage: string;
  noMessagesYet: string;
  notificationsTitle: string;
  markAllRead: string;
  noNotifications: string;
  editProfile: string;
  displayName: string;
  handle: string;
  bio: string;
  workplace: string;
  city: string;
  coverPhoto: string;
  avatarPhoto: string;
  backgroundColorLabel: string;
  changePasswordTitle: string;
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
  updatePasswordBtn: string;
  aboutTitle: string;
  postsTab: string;
  photosTab: string;
  friendsTab: string;
  noPostsYet: string;
  emptyFeedHint: string;
  signOut: string;
  darkMode: string;
  lightMode: string;
  languageLabel: string;
  justNow: string;
  minutesAgo: string;
  hoursAgo: string;
  daysAgo: string;
  chooseImage: string;
  customImageUrl: string;
  removeImage: string;
  storyCaptionPlaceholder: string;
  publishStory: string;
  close: string;
  mutualCommunity: string;
  contactsTitle: string;
  onlineMembers: string;
  confirmDeletePost: string;
  navAdmin: string;
  adminTitle: string;
  adminSubtitle: string;
  totalMembers: string;
  newToday: string;
  totalPosts: string;
  totalStories: string;
  incomingUsersTitle: string;
  searchMembersPlaceholder: string;
  colMember: string;
  colContact: string;
  colLocation: string;
  colGenderDob: string;
  colJoined: string;
  colPosts: string;
  colStatus: string;
  colActions: string;
  statusPublic: string;
  statusHidden: string;
  viewProfile: string;
  hideProfile: string;
  showProfile: string;
  recentPostsTitle: string;
  noMembersFound: string;
  uploadFromDevice: string;
  changePhoto: string;
  searchMessenger: string;
  messengerSubtitle: string;
  messageSentStatus: string;
  youPrefix: string;
  photoProcessing: string;
  photoTooLargeError: string;
  videoLabel: string;
  photoVideoLabel: string;
  videoUrlPlaceholder: string;
  videoFromDevice: string;
  videoTooLargeError: string;
  removeVideo: string;
  postBackgroundLabel: string;
  shareToFeed: string;
  copyPostText: string;
  sharedDone: string;
  copiedDone: string;
  uploadingVideo: string;
  loadingVideo: string;
  typingStatus: string;
  typingStatusFemale: string;
  installAppShort: string;
  shareAppLink: string;
  appLinkCopied: string;
  installGuideTitle: string;
  installGuideIos: string;
  installGuideAndroid: string;
  offlineBanner: string;
  navTools: string;
  navMarket: string;
  navServices: string;
  navJobs: string;
  navEvents: string;
  toolsTitle: string;
  toolsSubtitle: string;
  verifiedAccount: string;
  verifyMember: string;
  unverifyMember: string;
  marketTitle: string;
  marketSubtitle: string;
  servicesTitle: string;
  servicesSubtitle: string;
  addListing: string;
  listingKindProduct: string;
  listingKindService: string;
  listingTitleLabel: string;
  listingPriceLabel: string;
  listingCityLabel: string;
  listingCategoryLabel: string;
  listingPhoneLabel: string;
  listingDescriptionLabel: string;
  contactSeller: string;
  contactProvider: string;
  markSold: string;
  markActive: string;
  soldStatus: string;
  activeStatus: string;
  noListingsYet: string;
  allCategories: string;
  searchMarketPlaceholder: string;
  jobsTitle: string;
  jobsSubtitle: string;
  eventsTitle: string;
  eventsSubtitle: string;
  addOpportunity: string;
  opportunityKindJob: string;
  opportunityKindEvent: string;
  organizationLabel: string;
  deadlineLabel: string;
  eventDateLabel: string;
  externalLinkLabel: string;
  openLink: string;
  messagePoster: string;
  markClosed: string;
  markOpen: string;
  closedStatus: string;
  openStatus: string;
  noOpportunitiesYet: string;
  searchOpportunitiesPlaceholder: string;
  pollToggleLabel: string;
  pollQuestionHint: string;
  pollOptionPlaceholder: string;
  addPollOption: string;
  removePoll: string;
  votesCount: string;
  pollYourVote: string;
  savePhoto: string;
  savingPhoto: string;
  photoSaved: string;
  viewPhoto: string;
  privacyNoticeText: string;
  contactsEmptyHint: string;
  friendsEmptyHint: string;
  discoverEmptyHint: string;
  messengerEmptyHint: string;
  sendFailedErr: string;
  passLengthErr: string;
  passMismatchErr: string;
  passUpdatedOk: string;
  authErrEmailDisabled: string;
  authErrEmailInUse: string;
  authErrInvalidCred: string;
  authErrWeakPass: string;
  authErrPassMismatch: string;
  authErrRequiredFields: string;
  authErrInvalidEmail: string;
  authResetSent: string;
  chooseLangTitle: string;
  chooseLangSubtitle: string;
  messengerFriendsOnlyHint: string;
  findFriendsBtn: string;
  messageRequiresFriendTitle: string;
  messageRequiresFriendDesc: string;
  friendRequestPendingHint: string;
  acceptFriendToChat: string;
  loadMorePosts: string;
  navMonetize: string;
  monetizeTitle: string;
  monetizeSubtitle: string;
  estimatedEarnings: string;
  totalEngagementLabel: string;
  activeToolsLabel: string;
  eligibleLabel: string;
  activeLabel: string;
  inProgressLabel: string;
  enableToolBtn: string;
  disableToolBtn: string;
  monetizeToolsHeading: string;
  starsTitle: string;
  starsDesc: string;
  reelsAdsTitle: string;
  reelsAdsDesc: string;
  inStreamAdsTitle: string;
  inStreamAdsDesc: string;
  bonusTitle: string;
  bonusDesc: string;
  subscriptionsTitle: string;
  subscriptionsDesc: string;
  payoutSetupTitle: string;
  payoutSetupSubtitle: string;
  payoutMethodLabel: string;
  payoutCurrencyLabel: string;
  payoutProviderLabel: string;
  payoutAccountNameLabel: string;
  payoutAccountNumberLabel: string;
  savePayoutBtn: string;
  payoutSavedMsg: string;
  criteriaPostsLabel: string;
  criteriaFriendsLabel: string;
  criteriaEngagementLabel: string;
  sendStarsBtn: string;
  starsCountLabel: string;
  sendStarsTitle: string;
  sendStarsSubtitle: string;
  sendStarsNotePlaceholder: string;
  confirmSendStars: string;
  starsSentSuccess: string;
  lockedUntilEligible: string;
  requestReviewBtn: string;
  reviewRequestedStatus: string;
  adminApprovedStatus: string;
  completeMilestonesHint: string;
  availableBalanceLabel: string;
  totalPaidPendingLabel: string;
  starsRevenueLabel: string;
  requestPayoutTitle: string;
  withdrawAmountLabel: string;
  submitPayoutBtn: string;
  payoutMinErr: string;
  payoutInsufficientErr: string;
  payoutNeedAccountErr: string;
  payoutSubmittedMsg: string;
  payoutHistoryTitle: string;
  noPayoutsYet: string;
  payoutStatusPending: string;
  payoutStatusApproved: string;
  payoutStatusPaid: string;
  payoutStatusRejected: string;
  adminMonetizeQueueTitle: string;
  approveCreatorBtn: string;
  revokeCreatorBtn: string;
  adminPayoutsTitle: string;
  approvePayoutBtn: string;
  markPaidBtn: string;
  rejectPayoutBtn: string;
  adminNotePlaceholder: string;
  monetizePendingBadge: string;
  monetizeApprovedBadge: string;
  navVideos: string;
  videosTitle: string;
  videosSubtitle: string;
  videosAllFilter: string;
  videosReelsFilter: string;
  videosMineFilter: string;
  postVideoCta: string;
  noVideosYet: string;
  noVideosHint: string;
  tapToLoadVideo: string;
  videoLinkAction: string;
  videoStorageTip: string;
  creatorLevelLabel: string;
  levelRising: string;
  levelPublisher: string;
  levelPro: string;
  levelPartner: string;
  nextHarderStageLabel: string;
  bonusMultiplierLabel: string;
  allCriteriaRequiredHint: string;
  criteriaVideosStoriesLabel: string;
  criteriaVideoPostsLabel: string;
  tier2BonusLabel: string;
  eliteTierLabel: string;
  promoPosterTitle: string;
  promoPosterSubtitle: string;
  viewPosterBtn: string;
  downloadPosterBtn: string;
  sharePosterBtn: string;
  posterDownloadedMsg: string;
  promoKitTitle: string;
  promoKitSubtitle: string;
  promoFormatCover: string;
  promoFormatStatus: string;
  promoFormatSquare: string;
  promoFormatPoster: string;
  promoCaptionTitle: string;
  promoCaptionHausa: string;
  promoCaptionEnglish: string;
  copyCaptionBtn: string;
  captionCopiedMsg: string;
  shareWhatsAppBtn: string;
  downloadAppBtn: string;
}

const en: TranslationBundle = {
  brandName: 'All In One',
  tagline: 'All In One connects you with friends, Pages, Groups, and direct messaging.',
  loginHeadline: 'Connect with friends, create Pages and Groups on All In One.',
  loginSubhead: 'A fast, secure, community-first social network with everything in one place.',
  continueWithGoogle: 'Continue with Google',
  signingIn: 'Signing in...',
  featurePosts: 'Share Posts & Photos',
  featureFriends: 'Pages & Groups',
  featureChat: 'Real-Time Messaging',
  phonePlaceholder: 'Phone Number or Email (e.g. 08012345678)',
  passwordPlaceholder: 'Password',
  confirmPasswordPlaceholder: 'Confirm Password',
  loginButton: 'Log In',
  createAccountButton: 'Create New Account',
  forgotPassword: 'Forgotten password?',
  resetPasswordTitle: 'Reset Password',
  resetPasswordDesc: 'Enter the email address linked to your account to receive a password reset link.',
  sendResetLink: 'Send Reset Link',
  backToLogin: 'Back to Log In',
  firstName: 'First Name',
  lastName: 'Last Name',
  phoneNumber: 'Phone Number',
  recoveryEmailOptional: 'Recovery Email (Optional, for Forgot Password)',
  gender: 'Gender',
  genderMale: 'Male',
  genderFemale: 'Female',
  genderOther: 'Other',
  dateOfBirth: 'Date of Birth',
  passwordLabel: 'New Password (min 6 characters)',
  registerSubmit: 'Sign Up',
  orDivider: 'or',
  navHome: 'Home',
  navFriends: 'Friends',
  navPages: 'Pages',
  navGroups: 'Groups',
  navMessages: 'Messages',
  navProfile: 'Profile',
  createPostCta: 'Create Post',
  createPostTitle: 'Create post',
  whatsOnYourMind: "What's on your mind?",
  shareHighlightPlaceholder: 'Share a highlight from your day...',
  photo: 'Photo',
  photosVideosAction: 'Photos/videos',
  feeling: 'Feeling',
  feelingActivityAction: 'Feeling/activity',
  location: 'Location',
  addLocationAction: 'Add location',
  createPollAction: 'Poll',
  postButton: 'Post',
  posting: 'Posting...',
  publicLabel: 'Public',
  privateLabel: 'Only Me',
  storiesTitle: 'Stories',
  addStory: 'Add Story',
  chooseVideoFromPhone: 'Short Video from Phone',
  phoneMediaOnlyHint: 'Pick a photo or short video directly from your phone.',
  colorCardLabel: 'Color Card',
  like: 'Like',
  liked: 'Liked',
  comment: 'Comment',
  share: 'Share',
  likesCount: 'likes',
  commentsCount: 'comments',
  sharesCount: 'shares',
  writeComment: 'Write a comment...',
  send: 'Send',
  delete: 'Delete',
  edit: 'Edit',
  save: 'Save',
  cancel: 'Cancel',
  searchPlaceholder: 'Search posts or people...',
  filterAll: 'All Posts',
  filterPhotos: 'With Photos',
  filterMine: 'My Posts',
  friendsTitle: 'Friends & Connections',
  friendRequests: 'Friend Requests',
  yourFriends: 'Your Friends',
  discoverPeople: 'People You May Know',
  addFriend: 'Add Friend',
  requestSent: 'Requested',
  accept: 'Confirm',
  decline: 'Decline',
  unfriend: 'Unfriend',
  message: 'Message',
  pagesTitle: 'Pages',
  createPage: 'Create Page',
  pageName: 'Page Name',
  categoryLabel: 'Category (e.g. News, Business)',
  descriptionLabel: 'Description',
  followPage: 'Follow',
  followingPage: 'Following',
  followersLabel: 'followers',
  noPagesYet: 'No pages yet. Create the first one!',
  groupsTitle: 'Groups',
  createGroup: 'Create Group',
  groupName: 'Group Name',
  privacyLabel: 'Privacy',
  joinGroup: 'Join Group',
  joinedGroup: 'Joined',
  leaveGroup: 'Leave',
  membersLabel: 'members',
  noGroupsYet: 'No groups yet. Create the first one!',
  backToList: 'Back',
  messagesTitle: 'Messages',
  selectConversation: 'Select a person to start chatting',
  typeMessage: 'Type a message...',
  noMessagesYet: 'No messages yet. Say hello!',
  notificationsTitle: 'Notifications',
  markAllRead: 'Mark all read',
  noNotifications: 'No new notifications right now.',
  editProfile: 'Edit Profile',
  displayName: 'Display Name',
  handle: 'Username',
  bio: 'Bio',
  workplace: 'Workplace',
  city: 'City',
  coverPhoto: 'Cover Photo',
  avatarPhoto: 'Profile Photo',
  backgroundColorLabel: 'Background Color',
  changePasswordTitle: 'Change Password',
  currentPassword: 'Current Password',
  newPassword: 'New Password',
  confirmNewPassword: 'Confirm New Password',
  updatePasswordBtn: 'Update Password',
  aboutTitle: 'Intro',
  postsTab: 'Posts',
  photosTab: 'Photos',
  friendsTab: 'Friends',
  noPostsYet: 'No posts yet.',
  emptyFeedHint: 'Share your first update or switch filters to explore.',
  signOut: 'Sign Out',
  darkMode: 'Dark Mode',
  lightMode: 'Light Mode',
  languageLabel: 'Language',
  justNow: 'Just now',
  minutesAgo: 'm',
  hoursAgo: 'h',
  daysAgo: 'd',
  chooseImage: 'Choose Photo',
  customImageUrl: 'Or paste an image URL',
  removeImage: 'Remove Photo',
  storyCaptionPlaceholder: 'Write a short caption (optional)...',
  publishStory: 'Share Story',
  close: 'Close',
  mutualCommunity: 'All In One Member',
  contactsTitle: 'Contacts',
  onlineMembers: 'Community Members',
  confirmDeletePost: 'Delete this post?',
  navAdmin: 'Admin',
  adminTitle: 'Admin Dashboard',
  adminSubtitle: 'Monitor live incoming members, contact details, and community posts.',
  totalMembers: 'Total Members',
  newToday: 'Joined Today',
  totalPosts: 'Total Posts',
  totalStories: 'Stories',
  incomingUsersTitle: 'Incoming Members Directory',
  searchMembersPlaceholder: 'Search name, phone, email, or city...',
  colMember: 'Member',
  colContact: 'Phone & Email',
  colLocation: 'Location',
  colGenderDob: 'Gender & DOB',
  colJoined: 'Joined',
  colPosts: 'Posts',
  colStatus: 'Status',
  colActions: 'Actions',
  statusPublic: 'Public',
  statusHidden: 'Hidden',
  viewProfile: 'View Profile',
  hideProfile: 'Hide',
  showProfile: 'Show',
  recentPostsTitle: 'Content Moderation',
  noMembersFound: 'No members match your search.',
  uploadFromDevice: 'Choose Photo from Phone',
  changePhoto: 'Change Photo',
  searchMessenger: 'Search Messenger...',
  messengerSubtitle: 'All In One Member',
  messageSentStatus: 'Sent',
  youPrefix: 'You:',
  photoProcessing: 'Preparing photo...',
  photoTooLargeError: 'Unable to process this image. Please try another photo.',
  videoLabel: 'Video',
  photoVideoLabel: 'Photo / Video',
  videoUrlPlaceholder: 'Paste a video link (YouTube, Shorts, MP4)...',
  videoFromDevice: 'Choose Video from Phone',
  videoTooLargeError: 'Video exceeds 15MB. Please pick a short video under 15MB.',
  removeVideo: 'Remove Video',
  postBackgroundLabel: 'Post Background',
  shareToFeed: 'Share to Feed',
  copyPostText: 'Copy Text',
  sharedDone: 'Shared!',
  copiedDone: 'Copied!',
  uploadingVideo: 'Uploading video...',
  loadingVideo: 'Loading video...',
  typingStatus: 'Typing...',
  typingStatusFemale: 'Typing...',
  installAppShort: 'Install App',
  shareAppLink: 'Share with Friends',
  appLinkCopied: 'App link copied!',
  installGuideTitle: 'Install All In One App',
  installGuideIos: 'On iPhone/iPad: Tap Share in Safari, then choose "Add to Home Screen".',
  installGuideAndroid: 'On Android Chrome: Tap the menu (⋮) at top-right, then choose "Install app" or "Add to Home screen".',
  offlineBanner: 'Offline Mode — Cached data is being used.',
  navTools: 'Tools',
  navMarket: 'Market',
  navServices: 'Services',
  navJobs: 'Jobs',
  navEvents: 'Events',
  toolsTitle: 'Tools & Community Hub',
  toolsSubtitle: 'Everything in one place — jump straight to Market, Services, Jobs, Events, Groups, and Pages.',
  verifiedAccount: 'Verified Account',
  verifyMember: 'Verify',
  unverifyMember: 'Unverify',
  marketTitle: 'All In One Marketplace',
  marketSubtitle: 'Buy and sell trusted items directly with members across your community.',
  servicesTitle: 'Skilled Local Services',
  servicesSubtitle: 'Find phone technicians, tailors, graphic designers, tutors, computer repair, and electricians.',
  addListing: 'Post Listing',
  listingKindProduct: 'Item for Sale',
  listingKindService: 'Service',
  listingTitleLabel: 'Title',
  listingPriceLabel: 'Price (e.g. ₦15,000 or From ₦3,000)',
  listingCityLabel: 'City / Location',
  listingCategoryLabel: 'Category',
  listingPhoneLabel: 'Phone Number (Optional)',
  listingDescriptionLabel: 'Description',
  contactSeller: 'Message Seller',
  contactProvider: 'Message Provider',
  markSold: 'Mark Sold / Closed',
  markActive: 'Reopen',
  soldStatus: 'Sold',
  activeStatus: 'Available',
  noListingsYet: 'No listings here yet. Post the first one!',
  allCategories: 'All Categories',
  searchMarketPlaceholder: 'Search items, services, or city...',
  jobsTitle: 'Jobs & Scholarships',
  jobsSubtitle: 'Discover government jobs, private openings, scholarships, and internships.',
  eventsTitle: 'Events & Announcements',
  eventsSubtitle: 'Updates from universities, schools, associations, and public institutions.',
  addOpportunity: 'Post Announcement',
  opportunityKindJob: 'Job / Scholarship',
  opportunityKindEvent: 'Event / Notice',
  organizationLabel: 'Organization / School / Agency',
  deadlineLabel: 'Application Deadline',
  eventDateLabel: 'Event Date & Time',
  externalLinkLabel: 'Application Link (Optional, https://...)',
  openLink: 'Open Link',
  messagePoster: 'Message Poster',
  markClosed: 'Close Listing',
  markOpen: 'Reopen',
  closedStatus: 'Closed',
  openStatus: 'Open',
  noOpportunitiesYet: 'No announcements posted here yet.',
  searchOpportunitiesPlaceholder: 'Search roles, schools, or city...',
  pollToggleLabel: 'Poll',
  pollQuestionHint: 'Write your poll question above and fill 2 to 4 choices below.',
  pollOptionPlaceholder: 'Choice',
  addPollOption: 'Add Choice',
  removePoll: 'Remove Poll',
  votesCount: 'votes',
  pollYourVote: 'Your vote',
  savePhoto: 'Save Photo',
  savingPhoto: 'Saving...',
  photoSaved: 'Saved!',
  viewPhoto: 'View Photo',
  privacyNoticeText: 'Your private credentials and profile data are protected on All In One.',
  contactsEmptyHint: 'As community members join All In One, you can message them directly here.',
  friendsEmptyHint: 'No connected friends yet. Send a friend request below to connect.',
  discoverEmptyHint: 'New All In One members will appear here as they join the community.',
  messengerEmptyHint: 'Other All In One members will appear here once they join.',
  sendFailedErr: 'Failed to send message. Please try again.',
  passLengthErr: 'New password must be at least 6 characters.',
  passMismatchErr: 'New passwords do not match.',
  passUpdatedOk: 'Password updated successfully!',
  authErrEmailDisabled: 'Email/Password sign-in is not yet enabled. Use "Continue with Google" below.',
  authErrEmailInUse: 'An account already exists with this phone number or email.',
  authErrInvalidCred: 'Incorrect phone number or password.',
  authErrWeakPass: 'Password must be at least 6 characters.',
  authErrPassMismatch: 'Passwords do not match.',
  authErrRequiredFields: 'Please complete all required registration fields.',
  authErrInvalidEmail: 'Please enter a valid email address to receive the reset link.',
  authResetSent: 'Password reset link sent to your email. Check your Inbox or Spam folder.',
  chooseLangTitle: 'Choose Your Language',
  chooseLangSubtitle: 'Pick your preferred language before signing in or creating an account. You can change it anytime later in settings.',
  messengerFriendsOnlyHint: 'Only accepted friends appear in Messages. Send or accept a friend request to start chatting.',
  findFriendsBtn: 'Find Friends',
  messageRequiresFriendTitle: 'Friends-Only Messaging',
  messageRequiresFriendDesc: 'Become friends first to message each other and appear in Messenger.',
  friendRequestPendingHint: 'Friend request is pending. Once accepted, you can chat here.',
  acceptFriendToChat: 'Accept Friend Request',
  loadMorePosts: 'Load more posts',
  navMonetize: 'Monetize',
  monetizeTitle: 'Creator Monetization',
  monetizeSubtitle: 'Earn from your posts, short videos, stories, and fan support — just like Facebook Professional Mode.',
  estimatedEarnings: 'Estimated Earnings',
  totalEngagementLabel: 'Total Engagements',
  activeToolsLabel: 'Active Tools',
  eligibleLabel: 'Eligible',
  activeLabel: 'Active',
  inProgressLabel: 'In Progress',
  enableToolBtn: 'Set Up / Enable',
  disableToolBtn: 'Active',
  monetizeToolsHeading: 'Monetization Programs',
  starsTitle: 'Stars',
  starsDesc: 'Receive fan support Stars directly on your posts, photos, and videos.',
  reelsAdsTitle: 'Ads on Reels & Stories',
  reelsAdsDesc: 'Earn ad revenue from short phone videos and daily story views.',
  inStreamAdsTitle: 'In-Stream Ads',
  inStreamAdsDesc: 'Place ads on your videos and high-engagement community posts.',
  bonusTitle: 'Performance Bonus',
  bonusDesc: 'Earn monthly rewards based on likes, comments, shares, and reach.',
  subscriptionsTitle: 'Creator Subscriptions',
  subscriptionsDesc: 'Let your biggest supporters subscribe monthly for exclusive perks.',
  payoutSetupTitle: 'Payout Account Setup',
  payoutSetupSubtitle: 'Add your bank or mobile wallet details to receive creator payouts.',
  payoutMethodLabel: 'Payout Method',
  payoutCurrencyLabel: 'Currency',
  payoutProviderLabel: 'Bank / Provider Name',
  payoutAccountNameLabel: 'Account Holder Name',
  payoutAccountNumberLabel: 'Account Number / PayPal Email',
  savePayoutBtn: 'Save Payout Account',
  payoutSavedMsg: 'Monetization preferences & payout account saved!',
  criteriaPostsLabel: 'Posts',
  criteriaFriendsLabel: 'Friends',
  criteriaEngagementLabel: 'Engagements',
  sendStarsBtn: 'Stars',
  starsCountLabel: 'stars',
  sendStarsTitle: 'Send Stars',
  sendStarsSubtitle: 'Support this creator directly on their post.',
  sendStarsNotePlaceholder: 'Add a short appreciation note (optional)...',
  confirmSendStars: 'Send Stars',
  starsSentSuccess: 'Stars sent!',
  lockedUntilEligible: 'Locked',
  requestReviewBtn: 'Request Creator Review',
  reviewRequestedStatus: 'Review Requested — Pending Admin',
  adminApprovedStatus: 'Admin Approved',
  completeMilestonesHint: 'Reach 100% milestones or request Admin approval to activate.',
  availableBalanceLabel: 'Available Balance',
  totalPaidPendingLabel: 'Withdrawn / Pending',
  starsRevenueLabel: 'Stars Received',
  requestPayoutTitle: 'Request Payout',
  withdrawAmountLabel: 'Withdrawal Amount',
  submitPayoutBtn: 'Submit Payout Request',
  payoutMinErr: 'Minimum withdrawal is ₦5,000 (or $5 USD).',
  payoutInsufficientErr: 'Requested amount exceeds your available balance.',
  payoutNeedAccountErr: 'Save your bank or mobile wallet details below first.',
  payoutSubmittedMsg: 'Payout request submitted for Admin review.',
  payoutHistoryTitle: 'Payout Requests History',
  noPayoutsYet: 'No payout requests submitted yet.',
  payoutStatusPending: 'Pending Review',
  payoutStatusApproved: 'Approved',
  payoutStatusPaid: 'Paid',
  payoutStatusRejected: 'Rejected',
  adminMonetizeQueueTitle: 'Creator Monetization Approvals',
  approveCreatorBtn: 'Approve Creator',
  revokeCreatorBtn: 'Revoke',
  adminPayoutsTitle: 'Payout Requests Queue',
  approvePayoutBtn: 'Approve',
  markPaidBtn: 'Mark Paid',
  rejectPayoutBtn: 'Reject',
  adminNotePlaceholder: 'Optional payout note or reference...',
  monetizePendingBadge: 'Requested Review',
  monetizeApprovedBadge: 'Approved',
  navVideos: 'Videos',
  videosTitle: 'Videos & Reels',
  videosSubtitle: 'Watch community videos and short phone Reels. Every video posted here also appears on Home.',
  videosAllFilter: 'All Videos',
  videosReelsFilter: 'Phone Reels',
  videosMineFilter: 'My Videos',
  postVideoCta: 'Post Video / Reel',
  noVideosYet: 'No videos or Reels posted yet.',
  noVideosHint: 'Upload a short video from your phone or share a video link to get started.',
  tapToLoadVideo: 'Tap to load & play video',
  videoLinkAction: 'Video link (YouTube / MP4)',
  videoStorageTip: 'Short videos (<15MB) or YouTube/MP4 links load fastest and save data.',
  creatorLevelLabel: 'Creator Level',
  levelRising: 'Level 1 · Rising Creator',
  levelPublisher: 'Level 2 · Active Publisher',
  levelPro: 'Level 3 · Pro Partner',
  levelPartner: 'Level 4 · Elite Partner',
  nextHarderStageLabel: 'Next harder target',
  bonusMultiplierLabel: 'Earnings Rate',
  allCriteriaRequiredHint: 'Like Facebook Professional Mode, you must reach 100% on ALL targets below (or get Admin approval) to unlock each stage.',
  criteriaVideosStoriesLabel: 'Videos & Stories',
  criteriaVideoPostsLabel: 'Video Posts',
  tier2BonusLabel: 'Tier 2 Pro Bonus Target',
  eliteTierLabel: 'Tier 3 Elite Partner Target',
  promoPosterTitle: 'Official App Poster',
  promoPosterSubtitle: 'Download or share this All In One poster on WhatsApp, Facebook, and with friends.',
  viewPosterBtn: 'View Full Poster',
  downloadPosterBtn: 'Download Poster',
  sharePosterBtn: 'Share',
  posterDownloadedMsg: 'Saved!',
  promoKitTitle: 'Promo & WhatsApp Media Kit',
  promoKitSubtitle: 'Download high-tech cover photos and WhatsApp ads, then copy or share directly with your app link.',
  promoFormatCover: 'Tech Cover (16:9)',
  promoFormatStatus: 'WhatsApp Status (9:16)',
  promoFormatSquare: 'WhatsApp Post (1:1)',
  promoFormatPoster: 'Features Poster (3:4)',
  promoCaptionTitle: 'Ready WhatsApp Ad Caption',
  promoCaptionHausa: 'Hausa',
  promoCaptionEnglish: 'English',
  copyCaptionBtn: 'Copy Caption',
  captionCopiedMsg: 'Caption Copied!',
  shareWhatsAppBtn: 'WhatsApp',
  downloadAppBtn: 'Download App',
};

const ha: TranslationBundle = {
  ...en,
  tagline: 'All In One yana haɗa ka da abokai, dangi, shafuka, da ƙungiyoyi a wuri guda.',
  loginHeadline: 'Haɗu da abokai, buɗe shafuka da ƙungiyoyi a All In One.',
  loginSubhead: 'Dandalin sada zumunta mai sauri, tsaro, da sauƙin amfani — komai a wuri ɗaya.',
  continueWithGoogle: 'Shiga da Google',
  signingIn: 'Ana shiga...',
  featurePosts: 'Raba Labarai da Hotuna',
  featureFriends: 'Shafuka da Ƙungiyoyi',
  featureChat: 'Saƙonni na Kai Tsaye',
  phonePlaceholder: 'Lambar Waya ko Imel (misali 08012345678)',
  passwordPlaceholder: 'Kalmar Sirri (Password)',
  confirmPasswordPlaceholder: 'Sake Rubuta Kalmar Sirri',
  loginButton: 'Shiga (Log In)',
  createAccountButton: 'Buɗe Sabon Asusu',
  forgotPassword: 'Ka manta kalmar sirri?',
  resetPasswordTitle: 'Sake Saita Kalmar Sirri',
  resetPasswordDesc: 'Shigar da imel ɗin da ka yi rajista da shi don karɓar hanyar sabunta kalmar sirri.',
  sendResetLink: 'Aika Hanyar Sabuntawa',
  backToLogin: 'Koma Shafin Shiga',
  firstName: 'Sunan Farko',
  lastName: 'Sunan Mahaifi',
  phoneNumber: 'Lambar Waya',
  recoveryEmailOptional: 'Imel don dawo da kalmar sirri (Idan kana so)',
  gender: 'Jinsi',
  genderMale: 'Namiji',
  genderFemale: 'Mace',
  genderOther: 'Wani Daban',
  dateOfBirth: 'Ranar Haihuwa',
  passwordLabel: 'Sabuwar Kalmar Sirri (aƙalla haruffa 6)',
  registerSubmit: 'Yi Rajista Yanzu',
  orDivider: 'Ko',
  navHome: 'Gida',
  navFriends: 'Abokai',
  navPages: 'Shafuka',
  navGroups: 'Ƙungiyoyi',
  navMessages: 'Saƙonni',
  navProfile: 'Shafina',
  createPostCta: 'Rubuta Sabo',
  createPostTitle: 'Rubuta labari',
  whatsOnYourMind: 'Me ke cikin zuciyarka?',
  shareHighlightPlaceholder: 'Rubuta wani abu mai daɗi daga yau...',
  photo: 'Hoto',
  photosVideosAction: 'Hotuna / Bidiyo',
  feeling: 'Yanayi',
  feelingActivityAction: 'Yanayi / Aiki',
  location: 'Wuri',
  addLocationAction: 'Saka wuri',
  createPollAction: "Kuri'a",
  postButton: 'Wallafa',
  posting: 'Ana wallafawa...',
  publicLabel: 'Kowa',
  privateLabel: 'Ni Kaɗai',
  storiesTitle: 'Labarun Yau',
  addStory: 'Ƙara Labari',
  chooseVideoFromPhone: 'Gajeren Bidiyo daga Waya',
  phoneMediaOnlyHint: 'Zaɓi hoto ko gajeren bidiyo kai tsaye daga wayarka.',
  colorCardLabel: 'Katin Launi',
  like: 'So',
  liked: 'An So',
  comment: 'Sharhi',
  share: 'Raba',
  likesCount: 'so',
  commentsCount: 'sharhi',
  sharesCount: 'rabawa',
  writeComment: 'Rubuta sharhi...',
  send: 'Aika',
  delete: 'Goge',
  edit: 'Gyara',
  save: 'Ajiye',
  cancel: 'Soke',
  searchPlaceholder: 'Bincika labarai ko mutane...',
  filterAll: 'Duka Labarai',
  filterPhotos: 'Masu Hoto',
  filterMine: 'Nawa Kaɗai',
  friendsTitle: 'Abokai da Zumunta',
  friendRequests: 'Buƙatun Abota',
  yourFriends: 'Abokanka',
  discoverPeople: 'Gano Mutane',
  addFriend: 'Ƙara Aboki',
  requestSent: 'An Aika',
  accept: 'Amince',
  decline: 'Ƙi',
  unfriend: 'Cire Abota',
  message: 'Saƙo',
  pagesTitle: 'Shafuka (Pages)',
  createPage: 'Buɗe Sabon Page',
  pageName: 'Sunan Page',
  categoryLabel: 'Rukuni (misali Kasuwanci, Labarai)',
  descriptionLabel: 'Bayani game da shi',
  followPage: 'Bi (Follow)',
  followingPage: 'Kana Bi',
  followersLabel: 'mabiya',
  noPagesYet: 'Babu page tukuna. Buɗe na farko!',
  groupsTitle: 'Ƙungiyoyi (Groups)',
  createGroup: 'Buɗe Sabon Group',
  groupName: 'Sunan Group',
  privacyLabel: 'Sirri',
  joinGroup: 'Shiga Group',
  joinedGroup: 'Cikin Group',
  leaveGroup: 'Fita',
  membersLabel: 'mambobi',
  noGroupsYet: 'Babu group tukuna. Buɗe na farko!',
  backToList: 'Koma Baya',
  messagesTitle: 'Saƙonni',
  selectConversation: 'Zaɓi aboki don fara tattaunawa',
  typeMessage: 'Rubuta saƙo...',
  noMessagesYet: 'Babu saƙo tukuna. Fara gaisawa!',
  notificationsTitle: 'Sanarwa',
  markAllRead: 'Alama an karanta',
  noNotifications: 'Babu sabuwar sanarwa a yanzu.',
  editProfile: 'Gyara Shafi',
  displayName: 'Cikakken Suna',
  handle: 'Sunan Mai Amfani',
  bio: 'Tarihin Kai',
  workplace: 'Wurin Aiki',
  city: 'Gari',
  coverPhoto: 'Hoton Bango',
  avatarPhoto: 'Hoton Fuska',
  backgroundColorLabel: 'Launin Bango',
  changePasswordTitle: 'Canja Kalmar Sirri',
  currentPassword: 'Kalmar Sirri Ta Yanzu',
  newPassword: 'Sabuwar Kalmar Sirri',
  confirmNewPassword: 'Sake Rubuta Sabuwa',
  updatePasswordBtn: 'Sabunta Kalmar Sirri',
  aboutTitle: 'Game da Ni',
  postsTab: 'Labarai',
  photosTab: 'Hotuna',
  friendsTab: 'Abokai',
  noPostsYet: 'Babu labari tukuna.',
  emptyFeedHint: 'Rubuta labarinka na farko ko bincika sauran jama’a.',
  signOut: 'Fita',
  darkMode: 'Yanayin Dare',
  lightMode: 'Yanayin Haske',
  languageLabel: 'Harshe',
  justNow: 'Yanzu',
  minutesAgo: 'm',
  hoursAgo: 'h',
  daysAgo: 'k',
  chooseImage: 'Zaɓi Hoto',
  customImageUrl: 'Ko sanya adireshin hoto (URL)',
  removeImage: 'Cire Hoto',
  storyCaptionPlaceholder: 'Rubuta gajeren bayani (ba dole ba)...',
  publishStory: 'Saka Labari',
  close: 'Rufe',
  mutualCommunity: 'Memban All In One',
  contactsTitle: 'Abokan Hira',
  onlineMembers: 'Mambobin Al’umma',
  confirmDeletePost: 'Goge wannan labari?',
  navAdmin: 'Admin',
  adminTitle: 'Dashboard ɗin Admin',
  adminSubtitle: 'Duba duka masu shigowa All In One, lambobin waya, imel, da labaransu.',
  totalMembers: 'Jimillar Masu Amfani',
  newToday: 'Sabbi Yau',
  totalPosts: 'Jimillar Labarai',
  totalStories: 'Labarun Yau',
  incomingUsersTitle: 'Masu Shigowa (Members)',
  searchMembersPlaceholder: 'Bincika suna, waya, imel, ko gari...',
  colMember: 'Memba',
  colContact: 'Waya & Imel',
  colLocation: 'Gari',
  colGenderDob: 'Jinsi & Haihuwa',
  colJoined: 'Lokacin Shiga',
  colPosts: 'Labarai',
  colStatus: 'Matsayi',
  colActions: 'Aiki',
  statusPublic: 'A Bayyane',
  statusHidden: 'A Ɓoye',
  viewProfile: 'Duba Shafi',
  hideProfile: 'Ɓoye',
  showProfile: 'Bayyana',
  recentPostsTitle: 'Kula da Labaran Masu Amfani',
  noMembersFound: 'Babu memba da ya yi daidai da bincikenka.',
  uploadFromDevice: 'Zaɓi Hoto daga Waya',
  changePhoto: 'Sauya Hoto',
  searchMessenger: 'Bincika abokan hira...',
  messengerSubtitle: 'Memban All In One',
  messageSentStatus: 'An aika',
  youPrefix: 'Kai:',
  photoProcessing: 'Ana shirya hoto...',
  photoTooLargeError: 'Ba a iya sarrafa wannan hoton ba. Gwada wani hoto.',
  videoLabel: 'Bidiyo',
  photoVideoLabel: 'Hoto / Bidiyo',
  videoUrlPlaceholder: 'Sanya link ɗin bidiyo (YouTube, Shorts, MP4)...',
  videoFromDevice: 'Zaɓi Bidiyo daga Waya',
  videoTooLargeError: 'Bidiyon ya fi 15MB girma. Zaɓi bidiyo ƙasa da 15MB.',
  removeVideo: 'Cire Bidiyo',
  postBackgroundLabel: 'Launin Rubutu',
  shareToFeed: 'Raba a Shafina',
  copyPostText: 'Kwafi Rubutu',
  sharedDone: 'An raba!',
  copiedDone: 'An kwafa!',
  uploadingVideo: 'Ana ɗora bidiyo...',
  loadingVideo: 'Ana shirya bidiyo...',
  typingStatus: 'Yana rubutu...',
  typingStatusFemale: 'Tana rubutu...',
  installAppShort: 'Sauke App',
  shareAppLink: 'Aika wa Abokai',
  appLinkCopied: 'An kwafi hanyar app!',
  installGuideTitle: 'Sauke All In One a Waya',
  installGuideIos: 'A iPhone/iPad: Danna alamar Share a ƙasa sannan ka zaɓi "Add to Home Screen".',
  installGuideAndroid: 'A Chrome (Android): Danna ɗigo uku (⋮) a sama sannan ka zaɓi "Install app".',
  offlineBanner: 'Babu Intanet — Kana duba bayanan da aka ajiye.',
  navTools: 'Tools',
  navMarket: 'Kasuwa',
  navServices: "Sana'o'i",
  navJobs: 'Ayyuka',
  navEvents: 'Taro',
  toolsTitle: 'Kayan Aiki da Sassan App',
  toolsSubtitle: 'Komai a wuri guda — shiga kasuwa, masu sana’a, guraben aiki, taro, da shafuka cikin sauƙi.',
  verifiedAccount: 'Asusu Mai Tabbaci',
  verifyMember: 'Tabbatar',
  unverifyMember: 'Cire Tabbaci',
  marketTitle: 'Kasuwar All In One',
  marketSubtitle: 'Sayi ko sayar da kaya cikin sauƙi da aminci tare da mambobin al’umma.',
  servicesTitle: "Masu Sana'a da Kwarewa",
  servicesSubtitle: 'Nemo masu gyaran waya, ɗinki, zane, koyarwa, kwamfuta, da lantarki.',
  addListing: 'Saka Talla',
  listingKindProduct: 'Kayan Sayarwa',
  listingKindService: "Sana'a / Aiki",
  listingTitleLabel: 'Sunan Kaya ko Sana’a',
  listingPriceLabel: 'Farashi (misali ₦15,000 ko Daga ₦3,000)',
  listingCityLabel: 'Gari / Wuri',
  listingCategoryLabel: 'Rukuni',
  listingPhoneLabel: 'Lambar Waya (Idan kana so)',
  listingDescriptionLabel: 'Cikakken bayani',
  contactSeller: 'Tuntubi Mai Sayarwa',
  contactProvider: 'Tuntubi Mai Sana’a',
  markSold: 'An Sayar / Rufe',
  markActive: 'Sake Buɗewa',
  soldStatus: 'An Sayar',
  activeStatus: 'Akwai',
  noListingsYet: 'Babu talla tukuna a wannan sashe. Fara saka naka!',
  allCategories: 'Duka Rukunai',
  searchMarketPlaceholder: 'Bincika kaya, sana’a, ko gari...',
  jobsTitle: 'Ayyuka da Guraben Karatu',
  jobsSubtitle: 'Sabbin sanarwar ayyukan yi, scholarships, da horon aiki (internship).',
  eventsTitle: 'Taro da Sanarwa',
  eventsSubtitle: 'Sanarwar jami’o’i, makarantu, ƙungiyoyi, da hukumomi.',
  addOpportunity: 'Saka Sanarwa',
  opportunityKindJob: 'Aiki / Scholarship',
  opportunityKindEvent: 'Taro / Sanarwa',
  organizationLabel: 'Kamfani, Makaranta ko Hukuma',
  deadlineLabel: 'Ranar Rufewa / Wa’adi',
  eventDateLabel: 'Ranar Taro da Lokaci',
  externalLinkLabel: 'Link ɗin Nema (Idan akwai, https://...)',
  openLink: 'Buɗe Link',
  messagePoster: 'Tuntubi Mai Wallafawa',
  markClosed: 'Rufe Sanarwa',
  markOpen: 'Buɗe Sanarwa',
  closedStatus: 'An Rufe',
  openStatus: 'A Buɗe',
  noOpportunitiesYet: 'Babu sanarwa tukuna a wannan sashe.',
  searchOpportunitiesPlaceholder: 'Bincika aiki, makaranta, ko gari...',
  pollToggleLabel: "Kuri'a",
  pollQuestionHint: 'Rubuta tambayar kuri’arka a sama sannan ka cika zaɓuɓɓuka (2–4).',
  pollOptionPlaceholder: 'Zaɓi na',
  addPollOption: 'Ƙara Zaɓi',
  removePoll: "Cire Kuri'a",
  votesCount: 'kuri’u',
  pollYourVote: 'Zaɓinka',
  savePhoto: 'Ajiye Hoto',
  savingPhoto: 'Ana ajiyewa...',
  photoSaved: 'An ajiye!',
  viewPhoto: 'Buɗe Hoto',
  privacyNoticeText: 'Bayananka na sirri suna cikin cikakken tsaro a All In One.',
  contactsEmptyHint: 'Da zarar abokai sun shiga All In One, za ka iya tattaunawa da su kai tsaye anan.',
  friendsEmptyHint: 'Babu abokai da aka haɗa tukuna. Aika buƙatar abota a ƙasa.',
  discoverEmptyHint: 'Za a nuna sabbin mambobin All In One anan da zarar sun shiga.',
  messengerEmptyHint: 'Za a nuna abokan hira anan da zarar wasu mambobi sun shiga.',
  sendFailedErr: 'An kasa aika saƙo. Sake gwadawa.',
  passLengthErr: 'Sabuwar kalmar sirri ta zama aƙalla haruffa 6.',
  passMismatchErr: 'Sabbin kalmomin sirri ba su yi daidai ba.',
  passUpdatedOk: 'An sabunta kalmar sirri cikin nasara!',
  authErrEmailDisabled: 'Ba a kunna shiga da Imel ba tukuna. Yi amfani da "Shiga da Google" a ƙasa.',
  authErrEmailInUse: 'An riga an buɗe asusu da wannan lambar wayar ko imel.',
  authErrInvalidCred: 'Lambar waya ko kalmar sirri ba daidai ba ne.',
  authErrWeakPass: 'Kalmar sirri ta yi rauni — sanya aƙalla haruffa 6.',
  authErrPassMismatch: 'Kalmomin sirri ba su yi daidai ba.',
  authErrRequiredFields: 'Da fatan za ka cike duka guraben da ake buƙata.',
  authErrInvalidEmail: 'Da fatan za ka sanya cikakken adireshin imel.',
  authResetSent: 'An aika hanyar sabunta kalmar sirri zuwa imel ɗinka.',
  chooseLangTitle: 'Zaɓi Harshenka',
  chooseLangSubtitle: 'Zaɓi yaren da kake so kafin shiga ko buɗe asusu. Za ka iya canja shi daga baya a kowane lokaci.',
  messengerFriendsOnlyHint: 'Abokanka kawai za su bayyana a wajen Saƙo. Ku zama abokai tukuna don tattaunawa.',
  findFriendsBtn: 'Nemo Abokai',
  messageRequiresFriendTitle: 'Saƙonni Ga Abokai Kaɗai',
  messageRequiresFriendDesc: 'Ku zama abokai tukuna kafin ku fara tura saƙo da juna a Messenger.',
  friendRequestPendingHint: 'An tura buƙatar abota. Da zarar an amince za ku iya hira anan.',
  acceptFriendToChat: 'Amince da Abota',
  loadMorePosts: 'Nuna ƙarin labarai',
  navMonetize: 'Monetize (Samun Kuɗi)',
  monetizeTitle: 'Samun Kuɗi (Monetization)',
  monetizeSubtitle: 'Sami kuɗi daga labaranka, gajerun bidiyo, stories, da tallafin masoya kamar Facebook.',
  estimatedEarnings: 'Kuɗin da Ake Tsammani',
  totalEngagementLabel: 'Jimillar Amsa',
  activeToolsLabel: 'Tsare-tsaren da ke Aiki',
  eligibleLabel: 'Ya Cancanta',
  activeLabel: 'Yana Aiki',
  inProgressLabel: 'Ana Kan Hanya',
  enableToolBtn: 'Kunna',
  disableToolBtn: 'Yana Aiki',
  monetizeToolsHeading: 'Hanyoyin Samun Kuɗi',
  starsTitle: 'Stars (Tallafin Masoya)',
  starsDesc: 'Karɓi taurari masu daraja daga masoya da abokai akan labaranka da bidiyo.',
  reelsAdsTitle: 'Tallace-tallace a Reels & Stories',
  reelsAdsDesc: 'Sami kuɗi daga gajerun bidiyo da labarun yau da mutane ke kallo.',
  inStreamAdsTitle: 'In-Stream Ads',
  inStreamAdsDesc: 'Saka tallace-tallace cikin bidiyoyinka da labaran da ke samun yawan kallo.',
  bonusTitle: 'Performance Bonus',
  bonusDesc: 'Ƙarin kyautar kuɗi duk wata gwargwadon yawan likes, sharhi, da rabawa.',
  subscriptionsTitle: 'Subscriptions (Biyan Wata-wata)',
  subscriptionsDesc: 'Ba wa masoya damar biyan kuɗi duk wata don goyon bayan aikinka.',
  payoutSetupTitle: 'Saita Asusun Karɓar Kuɗi',
  payoutSetupSubtitle: 'Saka bayanan banki, OPay, PalmPay, ko PayPal don karɓar kuɗinka.',
  payoutMethodLabel: 'Hanyar Biya',
  payoutCurrencyLabel: 'Nau’in Kuɗi',
  payoutProviderLabel: 'Sunan Banki / Kamfani',
  payoutAccountNameLabel: 'Sunan Mai Asusu',
  payoutAccountNumberLabel: 'Lambar Asusu / Imel ɗin PayPal',
  savePayoutBtn: 'Ajiye Asusun Biya',
  payoutSavedMsg: 'An ajiye tsarin samun kuɗi da asusun karɓa cikin nasara!',
  criteriaPostsLabel: 'Labarai',
  criteriaFriendsLabel: 'Abokai',
  criteriaEngagementLabel: 'Likes & Sharhi',
  sendStarsBtn: 'Stars',
  starsCountLabel: 'stars',
  sendStarsTitle: 'Aika Taurari (Stars)',
  sendStarsSubtitle: 'Tallafa wa mai wannan labari kai tsaye da taurari.',
  sendStarsNotePlaceholder: 'Rubuta gajeren saƙon godiya (ba dole ba)...',
  confirmSendStars: 'Aika Stars',
  starsSentSuccess: 'An aika Stars!',
  lockedUntilEligible: 'A Rufe',
  requestReviewBtn: 'Nemi Amincewar Admin',
  reviewRequestedStatus: 'An Nemi Bita — Ana Jiran Admin',
  adminApprovedStatus: 'Admin Ya Amince',
  completeMilestonesHint: 'Cika sharuɗɗa 100% ko ka nemi amincewar Admin don kunnawa.',
  availableBalanceLabel: 'Kuɗin da Za a Iya Cirewa',
  totalPaidPendingLabel: 'An Biya / Ana Jira',
  starsRevenueLabel: 'Stars da Aka Samu',
  requestPayoutTitle: 'Buƙatar Cire Kuɗi',
  withdrawAmountLabel: 'Adadin Kuɗin da Za a Cire',
  submitPayoutBtn: 'Aika Buƙatar Cirewa',
  payoutMinErr: 'Mafi ƙarancin cirewa shi ne ₦5,000 (ko $5 USD).',
  payoutInsufficientErr: 'Adadin da aka rubuta ya fi kuɗinka da ke akwai.',
  payoutNeedAccountErr: 'Fara ajiye bayanan banki ko walat ɗinka a ƙasa tukuna.',
  payoutSubmittedMsg: 'An aika buƙatar cire kuɗi zuwa Admin.',
  payoutHistoryTitle: 'Tarihin Buƙatun Cire Kuɗi',
  noPayoutsYet: 'Babu buƙatar cire kuɗi tukuna.',
  payoutStatusPending: 'Ana Dubawa',
  payoutStatusApproved: 'An Amince',
  payoutStatusPaid: 'An Biya',
  payoutStatusRejected: 'An Ƙi',
  adminMonetizeQueueTitle: 'Amincewar Samun Kuɗin Masu Labarai',
  approveCreatorBtn: 'Amince',
  revokeCreatorBtn: 'Janye',
  adminPayoutsTitle: 'Buƙatun Cire Kuɗi (Payouts)',
  approvePayoutBtn: 'Amince',
  markPaidBtn: 'An Biya',
  rejectPayoutBtn: 'Ƙi',
  adminNotePlaceholder: 'Rubuta bayani ko lambar biya (ba dole ba)...',
  monetizePendingBadge: 'Yana Neman Amincewa',
  monetizeApprovedBadge: 'An Amince',
  navVideos: 'Bidiyo',
  videosTitle: 'Bidiyo da Reels',
  videosSubtitle: 'Kalli bidiyoyi da gajerun Reels na al’umma. Duk bidiyon da aka wallafa anan yana bayyana a Home kuma.',
  videosAllFilter: 'Duka Bidiyo',
  videosReelsFilter: 'Reels na Waya',
  videosMineFilter: 'Bidiyona',
  postVideoCta: 'Wallafa Bidiyo / Reel',
  noVideosYet: 'Babu bidiyo ko Reel tukuna.',
  noVideosHint: 'Ɗora gajeren bidiyo daga wayarka ko sanya link ɗin bidiyo don farawa.',
  tapToLoadVideo: 'Danna don buɗewa da kallon bidiyo',
  videoLinkAction: 'Link ɗin Bidiyo (YouTube / MP4)',
  videoStorageTip: 'Gajerun bidiyo (<15MB) ko link ɗin YouTube/MP4 sun fi sauri kuma ba sa cika database.',
  creatorLevelLabel: 'Matsayin Mai Wallafawa',
  levelRising: 'Mataki na 1 · Mai Tasowa',
  levelPublisher: 'Mataki na 2 · Mai Yawan Labarai',
  levelPro: 'Mataki na 3 · Pro Partner',
  levelPartner: 'Mataki na 4 · Babban Partner (Elite)',
  nextHarderStageLabel: 'Gaba mai wahala',
  bonusMultiplierLabel: 'Ƙimar Ribar Aiki',
  allCriteriaRequiredHint: 'Kamar tsarin Facebook, dole ka cika DUK sharuɗɗan da ke ƙasa 100% (ko Admin ya amince) kafin mataki ya buɗe, sannan a buɗe maka mataki na gaba mai wahala.',
  criteriaVideosStoriesLabel: 'Bidiyo & Stories',
  criteriaVideoPostsLabel: 'Labaran Bidiyo',
  tier2BonusLabel: 'Matakin Bonus na 2 (Pro)',
  eliteTierLabel: 'Matakin Babban Partner (Elite)',
  promoPosterTitle: 'Postar Tallan All In One',
  promoPosterSubtitle: 'Sauke ko raba wannan kyakkyawar postar All In One a WhatsApp, Facebook, da abokai.',
  viewPosterBtn: 'Buɗe Poster',
  downloadPosterBtn: 'Sauke Poster',
  sharePosterBtn: 'Raba',
  posterDownloadedMsg: 'An sauke!',
  promoKitTitle: 'Tallan App & Hotunan WhatsApp',
  promoKitSubtitle: 'Sauke sabon Tech Cover Photo da hotunan tallan WhatsApp, ka kwafi rubutun talla ko ka raba kai tsaye.',
  promoFormatCover: 'Tech Cover (16:9)',
  promoFormatStatus: 'WhatsApp Status (9:16)',
  promoFormatSquare: 'WhatsApp Post (1:1)',
  promoFormatPoster: 'Poster (3:4)',
  promoCaptionTitle: 'Rubutun Tallan WhatsApp (A Shirye)',
  promoCaptionHausa: 'Hausa',
  promoCaptionEnglish: 'English',
  copyCaptionBtn: 'Kwafi Rubutu',
  captionCopiedMsg: 'An kwafa!',
  shareWhatsAppBtn: 'WhatsApp',
  downloadAppBtn: 'Download App',
};

const yo: TranslationBundle = {
  ...en,
  tagline: 'All In One n so ọ pọ mọ awọn ọrẹ, Awọn oju-iwe, Awọn ẹgbẹ, ati ifiranṣẹ taara.',
  loginHeadline: 'Darapọ mọ awọn ọrẹ, ṣẹda Awọn oju-iwe ati Awọn ẹgbẹ lori All In One.',
  loginSubhead: 'Nẹtiwọọki awujọ ti o yara, ti o ni aabo, ti ohun gbogbo wa ni aaye kan.',
  continueWithGoogle: 'Tẹsiwaju pẹlu Google',
  signingIn: 'N wọle...',
  loginButton: 'Wọle',
  createAccountButton: 'Ṣẹda Akọọlẹ Tuntun',
  forgotPassword: 'Gbagbe ọrọ igbaniwọle?',
  navHome: 'Ile',
  navFriends: 'Awọn ọrẹ',
  navPages: 'Awọn oju-iwe',
  navGroups: 'Awọn ẹgbẹ',
  navMessages: 'Awọn ifiranṣẹ',
  navProfile: 'Profaili',
  navTools: 'Awọn irinṣẹ',
  createPostCta: 'Ṣẹda Ifiweranṣẹ',
  createPostTitle: 'Ṣẹda ifiweranṣẹ',
  whatsOnYourMind: 'Kini o wa lọkan rẹ?',
  shareHighlightPlaceholder: 'Pin nkan pataki lati ọjọ rẹ...',
  photo: 'Fọto',
  photosVideosAction: 'Awọn fọto / fidio',
  feeling: 'Imọlara',
  feelingActivityAction: 'Imọlara / iṣẹ',
  location: 'Ipo',
  addLocationAction: 'Ṣafikun ipo',
  createPollAction: 'Idibo',
  postButton: 'Fi ranṣẹ',
  posting: 'N fi ranṣẹ...',
  publicLabel: 'Gbogbo eniyan',
  privateLabel: 'Emi nikan',
  storiesTitle: 'Awọn itan',
  addStory: 'Ṣafikun Itan',
  chooseVideoFromPhone: 'Fidio kukuru lati Foonu',
  phoneMediaOnlyHint: 'Yan fọto tabi fidio kukuru taara lati foonu rẹ.',
  like: 'Fẹran',
  liked: 'Ti fẹran',
  comment: 'Ọrọ',
  share: 'Pin',
  writeComment: 'Kọ asọye...',
  send: 'Fi ranṣẹ',
  delete: 'Pa rẹ',
  edit: 'Ṣatunkọ',
  save: 'Fipamọ',
  cancel: 'Fagilee',
  searchPlaceholder: 'Wa awọn ifiweranṣẹ tabi eniyan...',
  messagesTitle: 'Awọn ifiranṣẹ',
  typeMessage: 'Kọ ifiranṣẹ...',
  searchMessenger: 'Wa ninu ifiranṣẹ...',
  youPrefix: 'Iwọ:',
  editProfile: 'Ṣatunkọ Profaili',
  signOut: 'Jade',
  darkMode: 'Ipo Dudu',
  lightMode: 'Ipo Imọlẹ',
  languageLabel: 'Ede',
  uploadFromDevice: 'Yan Fọto lati Foonu',
  videoFromDevice: 'Yan Fidio lati Foonu',
  savePhoto: 'Fipamọ Fọto',
  photoSaved: 'Ti fipamọ!',
  navMarket: 'Ọja',
  navServices: 'Awọn iṣẹ',
  navJobs: 'Awọn iṣẹ-ṣiṣe',
  navEvents: 'Awọn iṣẹlẹ',
  navMonetize: 'Owo-ori (Monetize)',
  chooseLangTitle: 'Yan Ede Rẹ',
  chooseLangSubtitle: 'Yan ede ti o fẹ ki o to wọle tabi ṣẹda akọọlẹ. O le yi pada nigbakugba.',
  messengerFriendsOnlyHint: 'Awọn ọrẹ ti a fọwọsi nikan ni o han ni ibi. Fi ibeere ọrẹ ranṣẹ lati bẹrẹ iwiregbe.',
  findFriendsBtn: 'Wa Awọn ọrẹ',
  loadMorePosts: 'Ṣe igbasilẹ awọn ifiweranṣẹ diẹ sii',
  monetizeTitle: 'Owo-ori Oluṣẹda (Monetization)',
  monetizeSubtitle: 'Jẹ owo lati awọn ifiweranṣẹ rẹ, fidio kukuru, ati atilẹyin awọn ololufẹ bii Facebook.',
  savePayoutBtn: 'Fipamọ Akọọlẹ Isanwo',
  navVideos: 'Awọn fidio',
  postVideoCta: 'Fi Fidio / Reel ranṣẹ',
  tapToLoadVideo: 'Tẹ lati mu fidio ṣiṣẹ',
};

const ig: TranslationBundle = {
  ...en,
  tagline: 'All In One na-ejikọ gị na ndị enyi, Peeji, Otu, na ozi ozugbo.',
  loginHeadline: 'Jikọọ na ndị enyi, mepụta Peeji na Otu na All In One.',
  loginSubhead: 'Netwọk mmekọrịta ngwa ngwa, nchekwa, ebe ihe niile dị n’otu ebe.',
  continueWithGoogle: 'Gaa n’ihu na Google',
  signingIn: 'Na-abanye...',
  loginButton: 'Banye',
  createAccountButton: 'Mepụta Akaụntụ Ọhụrụ',
  forgotPassword: 'Chefuru paswọọdụ?',
  navHome: 'Ụlọ',
  navFriends: 'Ndị enyi',
  navPages: 'Peeji',
  navGroups: 'Otu',
  navMessages: 'Ozi',
  navProfile: 'Profaịlụ',
  navTools: 'Ngwaọrụ',
  createPostCta: 'Mepụta Ozi',
  createPostTitle: 'Mepụta ozi',
  whatsOnYourMind: 'Gịnị dị gị n’obi?',
  shareHighlightPlaceholder: 'Kekọrịta ihe dị mma taa...',
  photo: 'Foto',
  photosVideosAction: 'Foto / vidiyo',
  feeling: 'Mmetụta',
  feelingActivityAction: 'Mmetụta / mmemme',
  location: 'Ebe',
  addLocationAction: 'Tinye ebe',
  createPollAction: 'Ntuli aka',
  postButton: 'Zipu',
  posting: 'Na-ezipu...',
  publicLabel: 'Ọha na eze',
  privateLabel: 'Naanị m',
  storiesTitle: 'Akụkọ',
  addStory: 'Tinye Akụkọ',
  chooseVideoFromPhone: 'Vidiyo dị mkpirikpi si na Ekwentị',
  phoneMediaOnlyHint: 'Họrọ foto ma ọ bụ vidiyo dị mkpirikpi ozugbo na ekwentị gị.',
  like: 'Masịrị',
  liked: 'Masịrị gị',
  comment: 'Okwu',
  share: 'Kekọrịta',
  writeComment: 'Dee okwu...',
  send: 'Zipu',
  delete: 'Hichapụ',
  edit: 'Dezie',
  save: 'Chekwaa',
  cancel: 'Kagbuo',
  searchPlaceholder: 'Chọọ ozi ma ọ bụ mmadụ...',
  messagesTitle: 'Ozi',
  typeMessage: 'Pịnye ozi...',
  searchMessenger: 'Chọọ ndị mkparịta ụka...',
  youPrefix: 'Gị:',
  editProfile: 'Dezie Profaịlụ',
  signOut: 'Pụọ',
  darkMode: 'Ọnọdụ Ọchịchịrị',
  lightMode: 'Ọnọdụ Ìhè',
  languageLabel: 'Asụsụ',
  uploadFromDevice: 'Họrọ Foto na Ekwentị',
  videoFromDevice: 'Họrọ Vidiyo na Ekwentị',
  savePhoto: 'Chekwaa Foto',
  photoSaved: 'Echekwara!',
  navMarket: 'Ahịa',
  navServices: 'Ọrụ',
  navJobs: 'Ọrụ ịrụ',
  navEvents: 'Mmemme',
  navMonetize: 'Ịkpata Ego (Monetize)',
  chooseLangTitle: 'Họrọ Asụsụ Gị',
  chooseLangSubtitle: 'Họrọ asụsụ ị chọrọ tupu ị banye ma ọ bụ mepụta akaụntụ. Ị nwere ike ịgbanwe ya mgbe ọ bụla.',
  messengerFriendsOnlyHint: 'Naanị ndị enyi a nabatara na-apụta ebe a. Zipu arịrịọ enyi iji malite mkparịta ụka.',
  findFriendsBtn: 'Chọta Ndị Enyi',
  loadMorePosts: 'Bulite ozi ndị ọzọ',
  monetizeTitle: 'Ịkpata Ego Onye Okike',
  monetizeSubtitle: 'Kpata ego site na ozi gị, obere vidiyo, na nkwado ndị na-akwado gị dịka Facebook.',
  savePayoutBtn: 'Chekwaa Akaụntụ Ịkwụ Ụgwọ',
  navVideos: 'Vidio',
  postVideoCta: 'Zipu Vidio / Reel',
  tapToLoadVideo: 'Pịa ka ịkpọọ vidiyo',
};

const hi: TranslationBundle = {
  ...en,
  tagline: 'All In One आपको दोस्तों, पेज, ग्रुप और सीधी चैट से एक ही जगह जोड़ता है।',
  loginHeadline: 'All In One पर दोस्तों से जुड़ें, पेज और ग्रुप बनाएं।',
  loginSubhead: 'तेज़, सुरक्षित और सरल सोशल नेटवर्क — सब कुछ एक जगह।',
  continueWithGoogle: 'Google से जारी रखें',
  signingIn: 'साइन इन हो रहा है...',
  loginButton: 'लॉग इन करें',
  createAccountButton: 'नया खाता बनाएं',
  forgotPassword: 'पासवर्ड भूल गए?',
  navHome: 'होम',
  navFriends: 'दोस्त',
  navPages: 'पेज',
  navGroups: 'ग्रुप',
  navMessages: 'संदेश',
  navProfile: 'प्रोफ़ाइल',
  navTools: 'टूल्स',
  createPostCta: 'पोस्ट बनाएं',
  createPostTitle: 'पोस्ट बनाएं',
  whatsOnYourMind: 'आपके मन में क्या है?',
  shareHighlightPlaceholder: 'आज की कोई खास बात साझा करें...',
  photo: 'फ़ोटो',
  photosVideosAction: 'फ़ोटो / वीडियो',
  feeling: 'भावना',
  feelingActivityAction: 'भावना / गतिविधि',
  location: 'स्थान',
  addLocationAction: 'स्थान जोड़ें',
  createPollAction: 'पोल',
  postButton: 'पोस्ट करें',
  posting: 'पोस्ट हो रहा है...',
  publicLabel: 'सार्वजनिक',
  privateLabel: 'केवल मैं',
  storiesTitle: 'स्टोरीज़',
  addStory: 'स्टोरी जोड़ें',
  chooseVideoFromPhone: 'फ़ोन से छोटा वीडियो',
  phoneMediaOnlyHint: 'सीधे अपने फ़ोन से फ़ोटो या छोटा वीडियो चुनें।',
  like: 'पसंद',
  liked: 'पसंद किया',
  comment: 'टिप्पणी',
  share: 'शेयर',
  writeComment: 'टिप्पणी लिखें...',
  send: 'भेजें',
  delete: 'हटाएं',
  edit: 'संपादित करें',
  save: 'सहेजें',
  cancel: 'रद्द करें',
  searchPlaceholder: 'पोस्ट या लोगों को खोजें...',
  messagesTitle: 'संदेश',
  typeMessage: 'संदेश लिखें...',
  searchMessenger: 'संदेश खोजें...',
  youPrefix: 'आप:',
  editProfile: 'प्रोफ़ाइल संपादित करें',
  signOut: 'साइन आउट',
  darkMode: 'डार्क मोड',
  lightMode: 'लाइट मोड',
  languageLabel: 'भाषा',
  uploadFromDevice: 'फ़ोन से फ़ोटो चुनें',
  videoFromDevice: 'फ़ोन से वीडियो चुनें',
  savePhoto: 'फ़ोटो सहेजें',
  photoSaved: 'सहेजा गया!',
  navMarket: 'बाज़ार',
  navServices: 'सेवाएं',
  navJobs: 'नौकरियां',
  navEvents: 'कार्यक्रम',
  navMonetize: 'मोनेटाइज़ (कमाई)',
  chooseLangTitle: 'अपनी भाषा चुनें',
  chooseLangSubtitle: 'साइन इन या नया खाता बनाने से पहले अपनी पसंदीदा भाषा चुनें। आप इसे बाद में कभी भी बदल सकते हैं।',
  messengerFriendsOnlyHint: 'यहाँ केवल आपके मित्र ही दिखाई देते हैं। चैट शुरू करने के लिए मित्रता अनुरोध भेजें या स्वीकार करें।',
  findFriendsBtn: 'मित्र खोजें',
  loadMorePosts: 'और पोस्ट लोड करें',
  monetizeTitle: 'क्रिएटर मोनेटाइज़ेशन',
  monetizeSubtitle: 'Facebook की तरह अपनी पोस्ट, छोटे वीडियो, स्टोरीज़ और प्रशंसक सहायता से कमाएं।',
  savePayoutBtn: 'भुगतान खाता सहेजें',
  navVideos: 'वीडियो',
  postVideoCta: 'वीडियो / रील पोस्ट करें',
  tapToLoadVideo: 'वीडियो चलाने के लिए टैप करें',
};

const fr: TranslationBundle = {
  ...en,
  tagline: 'All In One vous connecte avec vos amis, Pages, Groupes et messagerie directe.',
  loginHeadline: 'Retrouvez vos amis, créez des Pages et des Groupes sur All In One.',
  loginSubhead: 'Un réseau social rapide, sécurisé et communautaire — tout au même endroit.',
  continueWithGoogle: 'Continuer avec Google',
  signingIn: 'Connexion...',
  loginButton: 'Se connecter',
  createAccountButton: 'Créer un compte',
  forgotPassword: 'Mot de passe oublié ?',
  navHome: 'Accueil',
  navFriends: 'Amis',
  navPages: 'Pages',
  navGroups: 'Groupes',
  navMessages: 'Messages',
  navProfile: 'Profil',
  navTools: 'Outils',
  createPostCta: 'Créer un post',
  createPostTitle: 'Créer une publication',
  whatsOnYourMind: 'Quoi de neuf ?',
  shareHighlightPlaceholder: 'Partagez un moment de votre journée...',
  photo: 'Photo',
  photosVideosAction: 'Photos/vidéos',
  feeling: 'Humeur',
  feelingActivityAction: 'Humeur/activité',
  location: 'Lieu',
  addLocationAction: 'Ajouter un lieu',
  createPollAction: 'Sondage',
  postButton: 'Publier',
  posting: 'Publication...',
  publicLabel: 'Public',
  privateLabel: 'Moi uniquement',
  storiesTitle: 'Stories',
  addStory: 'Créer une story',
  chooseVideoFromPhone: 'Vidéo courte du téléphone',
  phoneMediaOnlyHint: 'Choisissez une photo ou une courte vidéo depuis votre téléphone.',
  like: "J'aime",
  liked: 'Aimé',
  comment: 'Commenter',
  share: 'Partager',
  writeComment: 'Écrire un commentaire...',
  send: 'Envoyer',
  delete: 'Supprimer',
  edit: 'Modifier',
  save: 'Enregistrer',
  cancel: 'Annuler',
  searchPlaceholder: 'Rechercher des posts ou personnes...',
  messagesTitle: 'Messages',
  typeMessage: 'Écrire un message...',
  searchMessenger: 'Rechercher dans Messenger...',
  youPrefix: 'Vous :',
  editProfile: 'Modifier le profil',
  signOut: 'Déconnexion',
  darkMode: 'Mode sombre',
  lightMode: 'Mode clair',
  languageLabel: 'Langue',
  uploadFromDevice: 'Choisir une photo du téléphone',
  videoFromDevice: 'Choisir une vidéo du téléphone',
  savePhoto: 'Enregistrer',
  photoSaved: 'Enregistré !',
  navMarket: 'Marché',
  navServices: 'Services',
  navJobs: 'Emplois',
  navEvents: 'Événements',
  navMonetize: 'Monétiser',
  chooseLangTitle: 'Choisissez votre langue',
  chooseLangSubtitle: 'Sélectionnez votre langue préférée avant de vous connecter ou de créer un compte. Modifiable à tout moment.',
  messengerFriendsOnlyHint: 'Seuls vos amis acceptés apparaissent ici. Ajoutez un ami pour commencer à discuter.',
  findFriendsBtn: 'Trouver des amis',
  loadMorePosts: 'Charger plus de publications',
  monetizeTitle: 'Monétisation Créateur',
  monetizeSubtitle: 'Gagnez des revenus grâce à vos publications, courtes vidéos, stories et soutiens de fans.',
  savePayoutBtn: 'Enregistrer le compte de paiement',
  navVideos: 'Vidéos',
  postVideoCta: 'Publier Vidéo / Reel',
  tapToLoadVideo: 'Appuyer pour lire la vidéo',
};

const es: TranslationBundle = {
  ...en,
  tagline: 'All In One te conecta con amigos, Páginas, Grupos y mensajería directa.',
  loginHeadline: 'Conecta con amigos, crea Páginas y Grupos en All In One.',
  loginSubhead: 'Una red social rápida, segura y comunitaria — todo en un solo lugar.',
  continueWithGoogle: 'Continuar con Google',
  signingIn: 'Iniciando sesión...',
  loginButton: 'Iniciar sesión',
  createAccountButton: 'Crear cuenta nueva',
  forgotPassword: '¿Olvidaste tu contraseña?',
  navHome: 'Inicio',
  navFriends: 'Amigos',
  navPages: 'Páginas',
  navGroups: 'Grupos',
  navMessages: 'Mensajes',
  navProfile: 'Perfil',
  navTools: 'Herramientas',
  createPostCta: 'Crear publicación',
  createPostTitle: 'Crear publicación',
  whatsOnYourMind: '¿Qué estás pensando?',
  shareHighlightPlaceholder: 'Comparte un momento de tu día...',
  photo: 'Foto',
  photosVideosAction: 'Fotos/videos',
  feeling: 'Sentimiento',
  feelingActivityAction: 'Sentimiento/actividad',
  location: 'Ubicación',
  addLocationAction: 'Agregar ubicación',
  createPollAction: 'Encuesta',
  postButton: 'Publicar',
  posting: 'Publicando...',
  publicLabel: 'Público',
  privateLabel: 'Solo yo',
  storiesTitle: 'Historias',
  addStory: 'Agregar historia',
  chooseVideoFromPhone: 'Video corto del teléfono',
  phoneMediaOnlyHint: 'Elige una foto o video corto directamente desde tu teléfono.',
  like: 'Me gusta',
  liked: 'Te gusta',
  comment: 'Comentar',
  share: 'Compartir',
  writeComment: 'Escribe un comentario...',
  send: 'Enviar',
  delete: 'Eliminar',
  edit: 'Editar',
  save: 'Guardar',
  cancel: 'Cancelar',
  searchPlaceholder: 'Buscar publicaciones o personas...',
  messagesTitle: 'Mensajes',
  typeMessage: 'Escribe un mensaje...',
  searchMessenger: 'Buscar en Messenger...',
  youPrefix: 'Tú:',
  editProfile: 'Editar perfil',
  signOut: 'Cerrar sesión',
  darkMode: 'Modo oscuro',
  lightMode: 'Modo claro',
  languageLabel: 'Idioma',
  uploadFromDevice: 'Elegir foto del teléfono',
  videoFromDevice: 'Elegir video del teléfono',
  savePhoto: 'Guardar foto',
  photoSaved: '¡Guardado!',
  navMarket: 'Mercado',
  navServices: 'Servicios',
  navJobs: 'Empleos',
  navEvents: 'Eventos',
  navMonetize: 'Monetizar',
  chooseLangTitle: 'Elige tu idioma',
  chooseLangSubtitle: 'Selecciona tu idioma preferido antes de iniciar sesión o registrarte. Puedes cambiarlo en cualquier momento.',
  messengerFriendsOnlyHint: 'Solo tus amigos aceptados aparecen aquí. Envía o acepta una solicitud para chatear.',
  findFriendsBtn: 'Buscar amigos',
  loadMorePosts: 'Cargar más publicaciones',
  monetizeTitle: 'Monetización de Creadores',
  monetizeSubtitle: 'Gana dinero con tus publicaciones, videos cortos, historias y apoyo de seguidores como en Facebook.',
  savePayoutBtn: 'Guardar cuenta de pago',
  navVideos: 'Videos',
  postVideoCta: 'Publicar Video / Reel',
  tapToLoadVideo: 'Toca para reproducir el video',
};

const pt: TranslationBundle = {
  ...en,
  tagline: 'All In One conecta você com amigos, Páginas, Grupos e mensagens diretas.',
  loginHeadline: 'Conecte-se com amigos, crie Páginas e Grupos no All In One.',
  loginSubhead: 'Uma rede social rápida, segura e comunitária — tudo em um só lugar.',
  continueWithGoogle: 'Continuar com Google',
  signingIn: 'Entrando...',
  loginButton: 'Entrar',
  createAccountButton: 'Criar nova conta',
  forgotPassword: 'Esqueceu a senha?',
  navHome: 'Início',
  navFriends: 'Amigos',
  navPages: 'Páginas',
  navGroups: 'Grupos',
  navMessages: 'Mensagens',
  navProfile: 'Perfil',
  navTools: 'Ferramentas',
  createPostCta: 'Criar publicação',
  createPostTitle: 'Criar publicação',
  whatsOnYourMind: 'No que você está pensando?',
  shareHighlightPlaceholder: 'Compartilhe um destaque do seu dia...',
  photo: 'Foto',
  photosVideosAction: 'Fotos/vídeos',
  feeling: 'Sentimento',
  feelingActivityAction: 'Sentimento/atividade',
  location: 'Localização',
  addLocationAction: 'Adicionar local',
  createPollAction: 'Enquete',
  postButton: 'Publicar',
  posting: 'Publicando...',
  publicLabel: 'Público',
  privateLabel: 'Somente eu',
  storiesTitle: 'Stories',
  addStory: 'Adicionar story',
  chooseVideoFromPhone: 'Vídeo curto do telefone',
  phoneMediaOnlyHint: 'Escolha uma foto ou vídeo curto diretamente do seu telefone.',
  like: 'Curtir',
  liked: 'Curtido',
  comment: 'Comentar',
  share: 'Compartilhar',
  writeComment: 'Escreva um comentário...',
  send: 'Enviar',
  delete: 'Excluir',
  edit: 'Editar',
  save: 'Salvar',
  cancel: 'Cancelar',
  searchPlaceholder: 'Pesquisar publicações ou pessoas...',
  messagesTitle: 'Mensagens',
  typeMessage: 'Digite uma mensagem...',
  searchMessenger: 'Pesquisar no Messenger...',
  youPrefix: 'Você:',
  editProfile: 'Editar perfil',
  signOut: 'Sair',
  darkMode: 'Modo escuro',
  lightMode: 'Modo claro',
  languageLabel: 'Idioma',
  uploadFromDevice: 'Escolher foto do telefone',
  videoFromDevice: 'Escolher vídeo do telefone',
  savePhoto: 'Salvar foto',
  photoSaved: 'Salvo!',
  navMarket: 'Mercado',
  navServices: 'Serviços',
  navJobs: 'Empregos',
  navEvents: 'Eventos',
  navMonetize: 'Monetizar',
  chooseLangTitle: 'Escolha seu idioma',
  chooseLangSubtitle: 'Selecione seu idioma preferido antes de entrar ou criar uma conta. Você pode alterá-lo quando quiser.',
  messengerFriendsOnlyHint: 'Apenas amigos aceitos aparecem aqui. Envie ou aceite um pedido de amizade para conversar.',
  findFriendsBtn: 'Encontrar amigos',
  loadMorePosts: 'Carregar mais publicações',
  monetizeTitle: 'Monetização de Criadores',
  monetizeSubtitle: 'Ganhe com suas publicações, vídeos curtos, stories e apoio dos fãs como no Facebook.',
  savePayoutBtn: 'Salvar conta de pagamento',
  navVideos: 'Vídeos',
  postVideoCta: 'Publicar Vídeo / Reel',
  tapToLoadVideo: 'Toque para carregar o vídeo',
};

export const TRANSLATIONS: Record<LanguageCode, TranslationBundle> = {
  en,
  ha,
  yo,
  ig,
  hi,
  fr,
  es,
  pt,
};
