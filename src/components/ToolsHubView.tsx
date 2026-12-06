import { useMemo, useState } from 'react';
import {
  BadgeDollarSign,
  Briefcase,
  CalendarDays,
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  Flag,
  Home,
  Layers,
  MessageCircle,
  Send,
  Share2,
  Shield,
  Store,
  User as UserIcon,
  Users,
  Wrench,
} from 'lucide-react';
import { PROMO_MEDIA_KIT, type PromoMediaAsset } from '../lib/assets';
import { TRANSLATIONS } from '../lib/i18n';
import { getShareableAppUrl } from '../lib/usePWAInstall';
import type { LanguageCode, NavTab, PublicProfile } from '../types';
import { Avatar, ImageLightbox, SafeImage, VerifiedBadge } from './MediaPrimitives';

interface ToolsHubViewProps {
  profile: PublicProfile;
  language: LanguageCode;
  isAdmin: boolean;
  counts: {
    market: number;
    services: number;
    jobs: number;
    events: number;
    pages: number;
    groups: number;
    pendingFriends: number;
  };
  onSelectTab: (tab: NavTab) => void;
}

export function ToolsHubView({
  profile,
  language,
  isAdmin,
  counts,
  onSelectTab,
}: ToolsHubViewProps) {
  const t = TRANSLATIONS[language];
  const [selectedAssetId, setSelectedAssetId] = useState<PromoMediaAsset['id']>('cover');
  const [captionLang, setCaptionLang] = useState<'ha' | 'en'>(
    language === 'ha' ? 'ha' : 'en'
  );
  const [posterOpen, setPosterOpen] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [captionCopied, setCaptionCopied] = useState(false);

  const selectedAsset =
    PROMO_MEDIA_KIT.find((item) => item.id === selectedAssetId) ?? PROMO_MEDIA_KIT[0];

  const shareAppUrl = getShareableAppUrl();

  const defaultCaptions = useMemo(
    () => ({
      ha: `Ku shigo *All In One* — sabon dandalin sada zumunta na zamani inda komai yake a wuri guda!\n\n- Labarai, Hotuna & Stories\n- Bidiyo & Reels na waya\n- Abokai da Saƙonni na gaggawa\n- Kasuwa, Sana'o'i, Ayyuka & Taro\n- Tsarin Monetize da Stars ga masu wallafa labarai\n\nShiga kyauta yanzu:\n${shareAppUrl}`,
      en: `Join *All In One* — the smart social super-app bringing everything together in one place!\n\n- Posts, Photos & Stories\n- Videos & Phone Reels\n- Friends & Real-Time Chat\n- Marketplace, Services, Jobs & Events\n- Creator Monetization & Stars\n\nJoin free today:\n${shareAppUrl}`,
    }),
    [shareAppUrl]
  );

  const [customCaption, setCustomCaption] = useState<string | null>(null);
  const activeCaption = customCaption ?? defaultCaptions[captionLang];

  const handleSelectCaptionLang = (nextLang: 'ha' | 'en') => {
    setCaptionLang(nextLang);
    setCustomCaption(null);
    setCaptionCopied(false);
  };

  const formatLabels: Record<PromoMediaAsset['id'], string> = {
    cover: t.promoFormatCover,
    status: t.promoFormatStatus,
    square: t.promoFormatSquare,
    poster: t.promoFormatPoster,
  };

  const handleDownloadAsset = async () => {
    try {
      const response = await fetch(selectedAsset.src);
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = selectedAsset.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
    } catch {
      const link = document.createElement('a');
      link.href = selectedAsset.src;
      link.download = selectedAsset.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2400);
  };

  const handleCopyCaption = async () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(activeCaption).catch(() => {});
    }
    setCaptionCopied(true);
    setTimeout(() => setCaptionCopied(false), 2400);
  };

  const handleShareCreative = async () => {
    try {
      if (navigator.share) {
        const res = await fetch(selectedAsset.src);
        const blob = await res.blob();
        const file = new File([blob], selectedAsset.filename, {
          type: blob.type || 'image/jpeg',
        });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: 'All In One',
            text: activeCaption,
            files: [file],
          });
          return;
        }
        await navigator.share({
          title: 'All In One',
          text: activeCaption,
          url: shareAppUrl,
        });
        return;
      }
    } catch {
      // User dismissed or file share unsupported; fallback to download
    }
    await handleDownloadAsset();
  };

  const whatsappShareHref = `https://wa.me/?text=${encodeURIComponent(activeCaption)}`;

  const tiles: {
    id: NavTab;
    label: string;
    icon: typeof Home;
    accent: string;
    count?: number;
  }[] = [
    {
      id: 'feed',
      label: t.navHome,
      icon: Home,
      accent: 'text-[#1877F2] bg-[#1877F2]/10',
    },
    {
      id: 'groups',
      label: t.navGroups,
      icon: Layers,
      accent: 'text-violet-600 dark:text-violet-400 bg-violet-500/12',
      count: counts.groups,
    },
    {
      id: 'monetize',
      label: t.navMonetize,
      icon: BadgeDollarSign,
      accent: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/12',
    },
    {
      id: 'market',
      label: t.navMarket,
      icon: Store,
      accent: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10',
      count: counts.market,
    },
    {
      id: 'services',
      label: t.navServices,
      icon: Wrench,
      accent: 'text-amber-600 dark:text-amber-400 bg-amber-500/10',
      count: counts.services,
    },
    {
      id: 'jobs',
      label: t.navJobs,
      icon: Briefcase,
      accent: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10',
      count: counts.jobs,
    },
    {
      id: 'events',
      label: t.navEvents,
      icon: CalendarDays,
      accent: 'text-rose-600 dark:text-rose-400 bg-rose-500/10',
      count: counts.events,
    },
    {
      id: 'pages',
      label: t.navPages,
      icon: Flag,
      accent: 'text-orange-600 dark:text-orange-400 bg-orange-500/10',
      count: counts.pages,
    },
    {
      id: 'friends',
      label: t.navFriends,
      icon: Users,
      accent: 'text-[#1877F2] bg-[#1877F2]/10',
      count: counts.pendingFriends,
    },
    {
      id: 'messages',
      label: t.navMessages,
      icon: MessageCircle,
      accent: 'text-cyan-600 dark:text-cyan-400 bg-cyan-500/10',
    },
    {
      id: 'profile',
      label: t.navProfile,
      icon: UserIcon,
      accent: 'text-slate-700 dark:text-slate-200 bg-slate-500/10',
    },
  ];

  if (isAdmin) {
    tiles.push({
      id: 'admin',
      label: t.navAdmin,
      icon: Shield,
      accent: 'text-[#1877F2] bg-[#1877F2]/10',
    });
  }

  return (
    <div className="max-w-[920px] mx-auto space-y-6">
      {/* Header Banner */}
      <section className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-[28px] font-extrabold tracking-tight text-slate-900 dark:text-white">
            {t.toolsTitle}
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-400 max-w-xl">
            {t.toolsSubtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onSelectTab('profile')}
          className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 hover:border-[#1877F2] transition-colors text-left cursor-pointer shrink-0"
        >
          <Avatar src={profile.avatarUrl} name={profile.displayName} size="sm" />
          <div className="min-w-0">
            <p className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-1 truncate">
              <span className="truncate">{profile.displayName}</span>
              <VerifiedBadge verified={profile.isVerified} label={t.verifiedAccount} />
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 truncate">
              @{profile.handle}
            </p>
          </div>
        </button>
      </section>

      {/* Clean Responsive Launcher Grid */}
      <section className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-4">
        {tiles.map((tile) => {
          const Icon = tile.icon;
          return (
            <button
              key={tile.id}
              type="button"
              onClick={() => onSelectTab(tile.id)}
              className="group relative bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 hover:border-[#1877F2] dark:hover:border-[#1877F2] rounded-2xl p-5 flex flex-col items-center justify-center gap-3 text-center transition-all cursor-pointer active:scale-[0.98]"
            >
              {tile.count !== undefined && tile.count > 0 && (
                <span className="absolute top-3 right-3 text-sm font-bold tabular-nums text-[#1877F2]">
                  {tile.count}
                </span>
              )}
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-105 ${tile.accent}`}
              >
                <Icon className="w-7 h-7" />
              </div>
              <span className="font-display font-bold text-base sm:text-[17px] text-slate-900 dark:text-white">
                {tile.label}
              </span>
            </button>
          );
        })}
      </section>

      {/* Promo & WhatsApp Media Kit Studio (Admin Only) */}
      {isAdmin && (
        <section className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="space-y-1">
            <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {t.promoKitTitle}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl">
              {t.promoKitSubtitle}
            </p>
          </div>
          <a
            href="/download.html"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <ExternalLink className="w-4 h-4 shrink-0" />
            <span>{t.downloadAppBtn} (APK Page)</span>
          </a>
        </div>

        {/* Format Selector Tabs */}
        <div
          role="tablist"
          aria-label={t.promoKitTitle}
          className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl w-fit"
        >
          {PROMO_MEDIA_KIT.map((asset) => {
            const active = asset.id === selectedAsset.id;
            return (
              <button
                key={asset.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSelectedAssetId(asset.id);
                  setDownloaded(false);
                }}
                className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-[#181F29] text-[#1877F2] shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {formatLabels[asset.id]}
              </button>
            );
          })}
        </div>

        {/* Two-Column Showcase: Preview Stage + WhatsApp Copy & Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Focal Artwork Preview */}
          <div className="lg:col-span-6 flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5">
            <button
              type="button"
              onClick={() => setPosterOpen(true)}
              aria-label={t.viewPosterBtn}
              className={`group relative ${selectedAsset.aspectClass} rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1877F2]`}
            >
              <SafeImage
                src={selectedAsset.src}
                alt={`All In One ${formatLabels[selectedAsset.id]}`}
                fallbackLabel={formatLabels[selectedAsset.id]}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
              <span className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
                <Eye className="w-7 h-7 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow" />
              </span>
            </button>

            <div className="mt-3 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{selectedAsset.dimensionsHint}</span>
            </div>
          </div>

          {/* Right Caption & Share Studio */}
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-bold text-slate-900 dark:text-white">
                {t.promoCaptionTitle}
              </span>
              <div className="flex items-center gap-1 p-0.5 bg-slate-100 dark:bg-slate-900 rounded-lg">
                <button
                  type="button"
                  onClick={() => handleSelectCaptionLang('ha')}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    captionLang === 'ha'
                      ? 'bg-white dark:bg-[#181F29] text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {t.promoCaptionHausa}
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectCaptionLang('en')}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    captionLang === 'en'
                      ? 'bg-white dark:bg-[#181F29] text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {t.promoCaptionEnglish}
                </button>
              </div>
            </div>

            <textarea
              value={activeCaption}
              onChange={(e) => setCustomCaption(e.target.value)}
              rows={7}
              aria-label={t.promoCaptionTitle}
              className="w-full rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 px-3.5 py-3 text-sm text-slate-800 dark:text-slate-200 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#1877F2] resize-y"
            />

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => void handleDownloadAsset()}
                className={`px-4 py-2.5 rounded-xl font-semibold text-sm inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  downloaded
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#1877F2] hover:bg-[#166FE5] text-white'
                }`}
              >
                {downloaded ? (
                  <Check className="w-4 h-4 shrink-0" />
                ) : (
                  <Download className="w-4 h-4 shrink-0" />
                )}
                <span>{downloaded ? t.posterDownloadedMsg : t.downloadPosterBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => void handleCopyCaption()}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-semibold text-sm inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {captionCopied ? (
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <Copy className="w-4 h-4 shrink-0" />
                )}
                <span>{captionCopied ? t.captionCopiedMsg : t.copyCaptionBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => void handleShareCreative()}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#1877F2] text-slate-800 dark:text-slate-200 font-semibold text-sm inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Share2 className="w-4 h-4 shrink-0" />
                <span>{t.sharePosterBtn}</span>
              </button>

              <a
                href={whatsappShareHref}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-semibold text-sm inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
              >
                <Send className="w-4 h-4 shrink-0" />
                <span>{t.shareWhatsAppBtn}</span>
              </a>
            </div>
          </div>
        </div>
        </section>
      )}

      {isAdmin && posterOpen && (
        <ImageLightbox
          src={selectedAsset.src}
          alt={`All In One ${formatLabels[selectedAsset.id]}`}
          authorName={t.brandName}
          saveLabel={t.downloadPosterBtn}
          savingLabel={t.savingPhoto}
          savedLabel={t.posterDownloadedMsg}
          closeLabel={t.close}
          onClose={() => setPosterOpen(false)}
        />
      )}
    </div>
  );
}
