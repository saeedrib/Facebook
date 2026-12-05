import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  Building2,
  CalendarDays,
  Check,
  ExternalLink,
  MapPin,
  MessageCircle,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useBackNavigation } from '../lib/BackNavigationContext';
import {
  createOpportunity,
  deleteOpportunity,
  updateOpportunityStatus,
} from '../lib/firestoreService';
import { TRANSLATIONS } from '../lib/i18n';
import { formatRelativeTime } from '../lib/timeFormat';
import {
  SCHEMA_LIMITS,
  type LanguageCode,
  type OpportunityItem,
  type OpportunityKind,
  type PublicProfile,
} from '../types';
import { Avatar, VerifiedBadge } from './MediaPrimitives';

interface OpportunitiesViewProps {
  mode: 'jobs' | 'events';
  onSwitchMode: (mode: 'jobs' | 'events') => void;
  currentUser: PublicProfile;
  profiles: PublicProfile[];
  items: OpportunityItem[];
  isAdmin: boolean;
  language: LanguageCode;
  canGoBack?: boolean;
  onBack?: () => void;
  onStartMessage: (peerUid: string) => void;
  onOpenProfile: (uid: string) => void;
}

const JOB_CATEGORIES: { id: string; ha: string; en: string }[] = [
  { id: 'government', ha: 'Aikin Gwamnati', en: 'Government Job' },
  { id: 'private', ha: 'Aikin Kamfani', en: 'Private Sector' },
  { id: 'scholarship', ha: 'Guraben Karatu (Scholarship)', en: 'Scholarship' },
  { id: 'internship', ha: 'Horon Aiki (Internship)', en: 'Internship' },
  { id: 'grant', ha: 'Tallafi / Kwarewa', en: 'Training & Grant' },
];

const EVENT_CATEGORIES: { id: string; ha: string; en: string }[] = [
  { id: 'university', ha: 'Jami’a & Makaranta', en: 'University & School' },
  { id: 'seminar', ha: 'Taron Karawa Juna Sani', en: 'Seminar & Workshop' },
  { id: 'community', ha: 'Al’umma & Ƙungiya', en: 'Community & NGO' },
  { id: 'public-notice', ha: 'Sanarwar Hukuma', en: 'Public Notice' },
];

function getSafeExternalUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }
  return null;
}

export function OpportunitiesView({
  mode,
  onSwitchMode,
  currentUser,
  profiles,
  items,
  isAdmin,
  language,
  canGoBack,
  onBack,
  onStartMessage,
  onOpenProfile,
}: OpportunitiesViewProps) {
  const t = TRANSLATIONS[language];
  const { pushOverlay, dismissOverlay } = useBackNavigation();

  const activeKind: OpportunityKind = mode === 'jobs' ? 'job' : 'event';
  const categories = mode === 'jobs' ? JOB_CATEGORIES : EVENT_CATEGORIES;

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [createOpen, setCreateOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [organization, setOrganization] = useState('');
  const [category, setCategory] = useState(categories[0].id);
  const [location, setLocation] = useState(currentUser.location || '');
  const [deadlineOrDate, setDeadlineOrDate] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const profileMap = useMemo(
    () => new Map(profiles.map((p) => [p.uid, p])),
    [profiles]
  );

  const categoryLabelMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of [...JOB_CATEGORIES, ...EVENT_CATEGORIES]) {
      map.set(c.id, language === 'ha' ? c.ha : c.en);
    }
    return map;
  }, [language]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (item.kind !== activeKind) return false;
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.organization.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });
  }, [items, activeKind, selectedCategory, searchQuery]);

  const openModal = () => {
    setCategory(categories[0].id);
    setLocation(currentUser.location || '');
    setFormError('');
    setCreateOpen(true);
    pushOverlay('create-opportunity', () => setCreateOpen(false));
  };

  const closeModal = () => {
    setCreateOpen(false);
    dismissOverlay('create-opportunity');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const trimmedUrl = externalUrl.trim();
    if (
      trimmedUrl &&
      !trimmedUrl.startsWith('https://') &&
      !trimmedUrl.startsWith('http://')
    ) {
      setFormError(
        language === 'ha'
          ? 'Link dole ya fara da https:// ko http://'
          : 'Application link must start with https:// or http://'
      );
      return;
    }

    setFormError('');
    setSubmitting(true);
    try {
      await createOpportunity(currentUser, {
        kind: activeKind,
        title,
        organization,
        category,
        location,
        deadlineOrDate,
        externalUrl: trimmedUrl,
        description,
      });
      setTitle('');
      setOrganization('');
      setDeadlineOrDate('');
      setExternalUrl('');
      setDescription('');
      closeModal();
    } catch (err) {
      setFormError(
        err instanceof Error && err.message
          ? err.message
          : 'Unable to post announcement right now.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1040px] mx-auto space-y-5">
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

      {/* Header + Segmented Switch + Filters */}
      <section className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-display text-2xl sm:text-[28px] font-extrabold text-slate-900 dark:text-white">
              {mode === 'jobs' ? t.jobsTitle : t.eventsTitle}
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-400">
              {mode === 'jobs' ? t.jobsSubtitle : t.eventsSubtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={openModal}
            className="px-4 py-2.5 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t.addOpportunity}</span>
          </button>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 w-fit">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                onSwitchMode('jobs');
              }}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                mode === 'jobs'
                  ? 'bg-white dark:bg-[#181F29] text-[#1877F2] shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Briefcase className="w-4 h-4" />
              <span>{t.navJobs}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                onSwitchMode('events');
              }}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                mode === 'events'
                  ? 'bg-white dark:bg-[#181F29] text-[#1877F2] shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <CalendarDays className="w-4 h-4" />
              <span>{t.navEvents}</span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 md:max-w-lg">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchOpportunitiesPlaceholder}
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

      {/* Opportunities List */}
      {filteredItems.length === 0 ? (
        <div className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-[#1877F2]/10 text-[#1877F2] flex items-center justify-center mx-auto">
            {mode === 'jobs' ? (
              <Briefcase className="w-6 h-6" />
            ) : (
              <CalendarDays className="w-6 h-6" />
            )}
          </div>
          <p className="text-base font-semibold text-slate-900 dark:text-white">
            {t.noOpportunitiesYet}
          </p>
          <button
            type="button"
            onClick={openModal}
            className="px-5 py-2.5 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold cursor-pointer"
          >
            {t.addOpportunity}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredItems.map((item) => {
            const authorProfile = profileMap.get(item.authorId);
            const authorVerified = Boolean(authorProfile?.isVerified);
            const canManage = item.authorId === currentUser.uid || isAdmin;
            const isClosed = item.status === 'closed';
            const categoryText = categoryLabelMap.get(item.category) || item.category;
            const safeLink = getSafeExternalUrl(item.externalUrl);

            return (
              <article
                key={item.id}
                className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col gap-3.5"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="font-semibold text-[#1877F2]">{categoryText}</span>
                    <span
                      className={`font-semibold ${
                        isClosed
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {isClosed ? t.closedStatus : t.openStatus}
                    </span>
                  </div>

                  <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white leading-snug">
                    {item.title}
                  </h2>

                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-600 dark:text-slate-300">
                    <span className="inline-flex items-center gap-1 font-medium">
                      <Building2 className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>{item.organization}</span>
                    </span>
                    <span aria-hidden="true" className="text-slate-400">
                      ·
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>{item.location}</span>
                    </span>
                  </div>

                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
                    {item.kind === 'job' ? t.deadlineLabel : t.eventDateLabel}:{' '}
                    {item.deadlineOrDate}
                  </p>
                </div>

                {item.description && (
                  <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap line-clamp-4">
                    {item.description}
                  </p>
                )}

                {/* Footer: Author + Actions */}
                <div className="pt-3 mt-auto border-t border-slate-100 dark:border-slate-800 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenProfile(item.authorId)}
                      className="flex items-center gap-2 text-left cursor-pointer group min-w-0"
                    >
                      <Avatar
                        src={authorProfile?.avatarUrl || item.authorAvatar}
                        name={item.authorName}
                        size="xs"
                      />
                      <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 group-hover:underline truncate">
                        {authorProfile?.displayName || item.authorName}
                      </span>
                      <VerifiedBadge verified={authorVerified} label={t.verifiedAccount} />
                    </button>

                    <span className="text-xs text-slate-400 tabular-nums shrink-0">
                      {formatRelativeTime(item.createdAt, language)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {safeLink && (
                      <a
                        href={safeLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 py-2.5 px-3 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                      >
                        <ExternalLink className="w-4 h-4" />
                        <span>{t.openLink}</span>
                      </a>
                    )}

                    {item.authorId !== currentUser.uid && (
                      <button
                        type="button"
                        onClick={() => onStartMessage(item.authorId)}
                        className={`flex-1 py-2.5 px-3 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                          safeLink
                            ? 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200'
                            : 'bg-[#1877F2] hover:bg-[#166FE5] text-white'
                        }`}
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>{t.messagePoster}</span>
                      </button>
                    )}

                    {canManage && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            updateOpportunityStatus(
                              item.id,
                              isClosed ? 'open' : 'closed'
                            )
                          }
                          className="py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap"
                        >
                          {isClosed ? t.markOpen : t.markClosed}
                        </button>

                        {confirmDeleteId === item.id ? (
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteOpportunity(item.id);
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
              </article>
            );
          })}
        </div>
      )}

      {/* Create Opportunity Modal */}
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
                {mode === 'jobs' ? t.opportunityKindJob : t.opportunityKindEvent}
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
                  maxLength={SCHEMA_LIMITS.OPPORTUNITY_TITLE_MAX}
                  required
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t.organizationLabel}
                  </label>
                  <input
                    type="text"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    maxLength={SCHEMA_LIMITS.OPPORTUNITY_ORG_MAX}
                    required
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                  />
                </div>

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
                    placeholder="Kano, Abuja, Online..."
                    required
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {mode === 'jobs' ? t.deadlineLabel : t.eventDateLabel}
                  </label>
                  <input
                    type="text"
                    value={deadlineOrDate}
                    onChange={(e) => setDeadlineOrDate(e.target.value)}
                    maxLength={SCHEMA_LIMITS.OPPORTUNITY_DATE_MAX}
                    placeholder="25 Dec 2026"
                    required
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t.externalLinkLabel}
                </label>
                <input
                  type="url"
                  value={externalUrl}
                  onChange={(e) => setExternalUrl(e.target.value)}
                  maxLength={SCHEMA_LIMITS.URL_MAX}
                  placeholder="https://..."
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t.listingDescriptionLabel}
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={SCHEMA_LIMITS.OPPORTUNITY_DESC_MAX}
                  rows={4}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                />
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
                  disabled={submitting}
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
