import type { LanguageCode } from '../types';

export const TRANSLATIONS: Record<LanguageCode, {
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
  whatsOnYourMind: string;
  photo: string;
  feeling: string;
  location: string;
  postButton: string;
  posting: string;
  publicLabel: string;
  privateLabel: string;
  storiesTitle: string;
  addStory: string;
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
}> = {
  ha: {
    brandName: 'All In One',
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
    firstName: 'Sunan Farko (First Name)',
    lastName: 'Sunan Mahaifi (Last Name)',
    phoneNumber: 'Lambar Waya (Phone Number)',
    recoveryEmailOptional: 'Imel don dawo da kalmar sirri (Idan kana so)',
    gender: 'Jinsi (Gender)',
    genderMale: 'Namiji',
    genderFemale: 'Mace',
    genderOther: 'Wani Daban',
    dateOfBirth: 'Ranar Haihuwa (Date of Birth)',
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
    whatsOnYourMind: 'Me ke cikin zuciyarka yau',
    photo: 'Hoto',
    feeling: 'Yanayi',
    location: 'Wuri',
    postButton: 'Wallafa',
    posting: 'Ana wallafawa...',
    publicLabel: 'Kowa',
    privateLabel: 'Ni Kaɗai',
    storiesTitle: 'Labarun Yau',
    addStory: 'Ƙara Labari',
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
    messagesTitle: 'Saƙonnin Kai Tsaye',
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
    backgroundColorLabel: 'Launin Bango (Background Color)',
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
    languageLabel: 'Hausa / English',
    justNow: 'Yanzu-yanzu',
    minutesAgo: 'minti',
    hoursAgo: 'awa',
    daysAgo: 'kwana',
    chooseImage: 'Zaɓi Hoto',
    customImageUrl: 'Ko sanya adireshin hoto (URL)',
    removeImage: 'Cire Hoto',
    storyCaptionPlaceholder: 'Rubuta gajeren labari ko sako...',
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
    videoTooLargeError: 'Bidiyon ya fi 15MB girma. Zaɓi bidiyo ƙasa da 15MB ko saka link ɗin YouTube.',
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
    installGuideAndroid: 'A Chrome (Android): Danna ɗigo uku (⋮) a sama sannan ka zaɓi "Install app" ko "Add to Home screen".',
    offlineBanner: 'Babu Intanet — Kana duba bayanan da aka ajiye.',
    navTools: 'Kayan Aiki',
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
  },
  en: {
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
    whatsOnYourMind: "What's on your mind today",
    photo: 'Photo',
    feeling: 'Feeling',
    location: 'Location',
    postButton: 'Post',
    posting: 'Posting...',
    publicLabel: 'Public',
    privateLabel: 'Only Me',
    storiesTitle: 'Stories',
    addStory: 'Add Story',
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
    languageLabel: 'Hausa / English',
    justNow: 'Just now',
    minutesAgo: 'm ago',
    hoursAgo: 'h ago',
    daysAgo: 'd ago',
    chooseImage: 'Choose Photo',
    customImageUrl: 'Or paste an image URL',
    removeImage: 'Remove Photo',
    storyCaptionPlaceholder: 'Write a short story caption...',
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
    videoTooLargeError: 'Video exceeds 15MB. Please pick a video under 15MB or paste a YouTube link.',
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
  },
};
