import { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Check,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  Search,
  Store,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import { useBackNavigation } from '../lib/BackNavigationContext';
import {
  createMarketListing,
  deleteMarketListing,
  updateMarketListingStatus,
} from '../lib/firestoreService';
import { TRANSLATIONS } from '../lib/i18n';
import { compressImageFileToDataUrl } from '../lib/imageUpload';
import { formatRelativeTime } from '../lib/timeFormat';
import {
  SCHEMA_LIMITS,
  type LanguageCode,
  type MarketListing,
  type MarketListingKind,
  type PublicProfile,
} from '../types';
import { Avatar, SafeImage, VerifiedBadge } from './MediaPrimitives';

interface MarketViewProps {
  mode: 'market' | 'services';
  onSwitchMode: (mode: 'market' | 'services') => void;
  currentUser: PublicProfile;
  profiles: PublicProfile[];
  listings: MarketListing[];
  isAdmin: boolean;
  language: LanguageCode;
  canGoBack?: boolean;
  onBack?: () => void;
  onStartMessage: (peerUid: string) => void;
  onOpenProfile: (uid: string) => void;
}

const PRODUCT_CATEGORIES: { id: string; ha: string; en: string }[] = [
  { id: 'electronics', ha: 'Waya & Na’urori', en: 'Electronics & Phones' },
  { id: 'books', ha: 'Littattafai & Karatu', en: 'Books & Study' },
  { id: 'fashion', ha: 'Tufafi & Ado', en: 'Fashion' },
  { id: 'home', ha: 'Kayan Gida', en: 'Home & Kitchen' },
  { id: 'vehicles', ha: 'Motoci & Babura', en: 'Vehicles' },
  { id: 'food', ha: 'Abinci & Noma', en: 'Food & Agro' },
  { id: 'other', ha: 'Sauran Kaya', en: 'Other' },
];

const SERVICE_CATEGORIES: { id: string; ha: string; en: string }[] = [
  { id: 'phone-repair', ha: 'Gyaran Waya', en: 'Phone Repair' },
  { id: 'tailoring', ha: 'Ɗinki', en: 'Tailoring' },
  { id: 'graphics', ha: 'Zane & Graphics', en: 'Graphics & Print' },
  { id: 'tutoring', ha: 'Koyarwa', en: 'Tutoring' },
  { id: 'computer', ha: 'Gyaran Kwamfuta', en: 'Computer Repair' },
  { id: 'electrical', ha: 'Lantarki & Solar', en: 'Electrical & Solar' },
  { id: 'other', ha: 'Sauran Sana’a', en: 'Other Service' },
];

export function MarketView({
  mode,
  onSwitchMode,
  currentUser,
  profiles,
  listings,
  isAdmin,
  language,
  canGoBack,
  onBack,
  onStartMessage,
  onOpenProfile,
}: MarketViewProps) {
  const t = TRANSLATIONS[language];
  const { pushOverlay, dismissOverlay } = useBackNavigation();
  const photoInputRef = useRef<HTMLInputElement>(null);

  const activeKind: MarketListingKind = mode === 'market' ? 'product' : 'service';
  const categories = mode === 'market' ? PRODUCT_CATEGORIES : SERVICE_CATEGORIES;

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [createOpen, setCreateOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(categories[0].id);
  const [priceLabel, setPriceLabel] = useState('');
  const [location, setLocation] = useState(currentUser.location || '');
  const [contactPhone, setContactPhone] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [processingImage, setProcessingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const profileMap = useMemo(
    () => new Map(profiles.map((p) => [p.uid, p])),
    [profiles]
  );

  const categoryLabelMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of [...PRODUCT_CATEGORIES, ...SERVICE_CATEGORIES]) {
      map.set(c.id, language === 'ha' ? c.ha : c.en);
    }
    return map;
  }, [language]);

  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return listings.filter((item) => {
      if (item.kind !== activeKind) return false;
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.sellerName.toLowerCase().includes(q)
      );
    });
  }, [listings, activeKind, selectedCategory, searchQuery]);

  const openModal = () => {
    setCategory(categories[0].id);
    setLocation(currentUser.location || '');
    setFormError('');
    setCreateOpen(true);
    pushOverlay('create-market-listing', () => setCreateOpen(false));
  };

  const closeModal = () => {
    setCreateOpen(false);
    dismissOverlay('create-market-listing');
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setFormError('');
    setProcessingImage(true);
    try {
      const compressed = await compressImageFileToDataUrl(file, {
        maxWidth: 800,
        maxHeight: 600,
        maxLength: SCHEMA_LIMITS.POST_IMAGE_MAX - 1000,
      });
      setImageUrl(compressed);
    } catch {
      setFormError(t.photoTooLargeError);
    } finally {
      setProcessingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || processingImage) return;
    setFormError('');
    setSubmitting(true);
    try {
      await createMarketListing(currentUser, {
        kind: activeKind,
        title,
        category,
        priceLabel,
        location,
        description,
        imageUrl,
        contactPhone,
      });
      setTitle('');
      setPriceLabel('');
      setDescription('');
      setImageUrl('');
      setContactPhone('');
      closeModal();
    } catch (err) {
      setFormError(
        err instanceof Error && err.message
          ? err.message
          : 'Unable to publish listing right now.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1120px] mx-auto space-y-5">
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

      {/* Header + Segmented Market/Services Switch + CTA */}
      <section className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-display text-2xl sm:text-[28px] font-extrabold text-slate-900 dark:text-white">
              {mode === 'market' ? t.marketTitle : t.servicesTitle}
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-400">
              {mode === 'market' ? t.marketSubtitle : t.servicesSubtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={openModal}
            className="px-4 py-2.5 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t.addListing}</span>
          </button>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1">
          {/* Segmented Switcher */}
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 w-fit">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                onSwitchMode('market');
              }}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                mode === 'market'
                  ? 'bg-white dark:bg-[#181F29] text-[#1877F2] shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Store className="w-4 h-4" />
              <span>{t.navMarket}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                onSwitchMode('services');
              }}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                mode === 'services'
                  ? 'bg-white dark:bg-[#181F29] text-[#1877F2] shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Wrench className="w-4 h-4" />
              <span>{t.navServices}</span>
            </button>
          </div>

          {/* Search & Category Filter */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 md:max-w-lg">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchMarketPlaceholder}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
              />
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
            >
              <option value="all">{t.allCategories}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {language === 'ha' ? c.ha : c.en}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Listings Grid */}
      {filteredListings.length === 0 ? (
        <div className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-[#1877F2]/10 text-[#1877F2] flex items-center justify-center mx-auto">
            {mode === 'market' ? <Store className="w-6 h-6" /> : <Wrench className="w-6 h-6" />}
          </div>
          <p className="text-base font-semibold text-slate-900 dark:text-white">
            {t.noListingsYet}
          </p>
          <button
            type="button"
            onClick={openModal}
            className="px-5 py-2.5 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold cursor-pointer"
          >
            {t.addListing}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredListings.map((item) => {
            const sellerProfile = profileMap.get(item.sellerId);
            const sellerVerified = Boolean(sellerProfile?.isVerified);
            const canManage = item.sellerId === currentUser.uid || isAdmin;
            const isSold = item.status === 'sold';
            const categoryText = categoryLabelMap.get(item.category) || item.category;

            return (
              <article
                key={item.id}
                className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col"
              >
                {/* 4:3 Image or Clean Placeholder */}
                <div className="relative aspect-[4/3] bg-slate-100 dark:bg-slate-900 overflow-hidden border-b border-slate-100 dark:border-slate-800">
                  {item.imageUrl ? (
                    <SafeImage
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-slate-400 dark:text-slate-500">
                      {item.kind === 'product' ? (
                        <Store className="w-8 h-8 opacity-60" />
                      ) : (
                        <Wrench className="w-8 h-8 opacity-60" />
                      )}
                      <span className="text-xs font-medium">{categoryText}</span>
                    </div>
                  )}
                  {isSold && (
                    <div className="absolute inset-0 bg-slate-950/60 flex items-center justify-center">
                      <span className="px-3 py-1 rounded-md bg-white text-slate-900 font-display font-bold text-xs uppercase tracking-wider">
                        {t.soldStatus}
                      </span>
                    </div>
                  )}
                </div>

                {/* Details */}
                <div className="p-4 flex-1 flex flex-col gap-2.5">
                  <div className="space-y-1">
                    <p className="font-display font-extrabold text-xl text-[#1877F2] tabular-nums">
                      {item.priceLabel}
                    </p>
                    <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white leading-snug line-clamp-2">
                      {item.title}
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5">
                      <span>{categoryText}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span>{item.location}</span>
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {formatRelativeTime(item.createdAt, language)}
                      </span>
                    </p>
                  </div>

                  {item.description && (
                    <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
                      {item.description}
                    </p>
                  )}

                  {item.contactPhone && (
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300 inline-flex items-center gap-1.5 tabular-nums">
                      <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>{item.contactPhone}</span>
                    </p>
                  )}

                  {/* Seller Row */}
                  <div className="pt-2 mt-auto border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                    <button
                      type="button"
                      onClick={() => onOpenProfile(item.sellerId)}
                      className="flex items-center gap-2 text-left cursor-pointer group w-full"
                    >
                      <Avatar
                        src={sellerProfile?.avatarUrl || item.sellerAvatar}
                        name={item.sellerName}
                        size="xs"
                      />
                      <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 group-hover:underline truncate">
                        {sellerProfile?.displayName || item.sellerName}
                      </span>
                      <VerifiedBadge verified={sellerVerified} label={t.verifiedAccount} />
                    </button>

                    <div className="flex items-center gap-2">
                      {item.sellerId !== currentUser.uid && (
                        <button
                          type="button"
                          onClick={() => onStartMessage(item.sellerId)}
                          className="flex-1 py-2.5 px-3 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <MessageCircle className="w-4 h-4" />
                          <span>
                            {item.kind === 'product' ? t.contactSeller : t.contactProvider}
                          </span>
                        </button>
                      )}

                      {canManage && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              updateMarketListingStatus(
                                item.id,
                                isSold ? 'active' : 'sold'
                              )
                            }
                            className="flex-1 py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap"
                          >
                            {isSold ? t.markActive : t.markSold}
                          </button>

                          {confirmDeleteId === item.id ? (
                            <button
                              type="button"
                              onClick={async () => {
                                await deleteMarketListing(item.id);
                                setConfirmDeleteId(null);
                              }}
                              className="py-2 px-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>{t.delete}</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              aria-label={t.delete}
                              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-red-300 hover:text-red-600 text-slate-500 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Create Listing Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={closeModal}
        >
          <div
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                {mode === 'market' ? t.listingKindProduct : t.listingKindService}
              </h3>
              <button
                type="button"
                onClick={closeModal}
                className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              {formError && (
                <p className="text-xs font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg px-3 py-2">
                  {formError}
                </p>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t.listingTitleLabel}
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  minLength={2}
                  maxLength={SCHEMA_LIMITS.LISTING_TITLE_MAX}
                  required
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t.listingCategoryLabel}
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {language === 'ha' ? c.ha : c.en}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t.listingPriceLabel}
                  </label>
                  <input
                    type="text"
                    value={priceLabel}
                    onChange={(e) => setPriceLabel(e.target.value)}
                    maxLength={SCHEMA_LIMITS.LISTING_PRICE_MAX}
                    placeholder="₦15,000"
                    required
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t.listingCityLabel}
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    minLength={2}
                    maxLength={SCHEMA_LIMITS.LOCATION_MAX}
                    placeholder="Kano, Kaduna, Abuja..."
                    required
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t.listingPhoneLabel}
                  </label>
                  <input
                    type="tel"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    maxLength={SCHEMA_LIMITS.PHONE_MAX}
                    placeholder="080..."
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t.listingDescriptionLabel}
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={SCHEMA_LIMITS.LISTING_DESCRIPTION_MAX}
                  rows={3}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                />
              </div>

              {/* Photo Upload */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {t.photo}
                  </span>
                  <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={processingImage}
                      onClick={() => photoInputRef.current?.click()}
                      className="px-3 py-1.5 rounded-lg bg-[#1877F2]/10 hover:bg-[#1877F2]/20 text-[#1877F2] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>{processingImage ? t.photoProcessing : t.uploadFromDevice}</span>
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
                {imageUrl && (
                  <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 max-h-44">
                    <SafeImage src={imageUrl} alt="Preview" className="w-full h-40 object-cover" />
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  disabled={submitting || processingImage}
                  className="px-5 py-2 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] disabled:opacity-50 text-white text-sm font-semibold cursor-pointer"
                >
                  {submitting ? t.posting : t.postButton}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
