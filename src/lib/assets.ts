export const GENERATED_ASSETS = {
  communityCover: '/src/assets/images/hero_community_cover_1796338027274.jpg',
  citySunset: '/src/assets/images/post_city_sunset_1796338027891.jpg',
  workspaceCoffee: '/src/assets/images/post_workspace_coffee_1796338027935.jpg',
  footballPitch: '/src/assets/images/post_football_pitch_1796338027884.jpg',
  creatorPortrait: '/src/assets/images/avatar_creator_portrait_1796338028030.jpg',
  artisanCraft: '/src/assets/images/story_artisan_craft_1796338028964.jpg',
  nelfundStudents: '/src/assets/images/nelfund_student_loan_1796472688105.jpg',
  nigeriaPoliticsDesk: '/src/assets/images/nigeria_politics_desk_1796472688179.jpg',
  adamawaCivicHills: '/src/assets/images/adamawa_civic_hills_1796472687075.jpg',
  nelfundGuide: '/src/assets/images/nelfund_application_guide_1796472688258.jpg',
  appPoster: '/src/assets/images/allinone_app_poster_1796560671754.jpg',
  techCoverBanner: '/src/assets/images/tech_cover_banner_1796573466103.jpg',
  whatsappStatusTech: '/src/assets/images/whatsapp_status_tech_1796573466077.jpg',
  whatsappSquareTech: '/src/assets/images/whatsapp_square_tech_1796573465574.jpg',
} as const;

export interface PromoMediaAsset {
  id: 'cover' | 'status' | 'square' | 'poster';
  src: string;
  filename: string;
  aspectRatio: string;
  aspectClass: string;
  dimensionsHint: string;
}

export const PROMO_MEDIA_KIT: PromoMediaAsset[] = [
  {
    id: 'cover',
    src: GENERATED_ASSETS.techCoverBanner,
    filename: 'all-in-one-tech-cover.jpg',
    aspectRatio: '16:9',
    aspectClass: 'aspect-video max-w-md w-full',
    dimensionsHint: '16:9 Widescreen · Cover Photo & WhatsApp Channel',
  },
  {
    id: 'status',
    src: GENERATED_ASSETS.whatsappStatusTech,
    filename: 'all-in-one-whatsapp-status.jpg',
    aspectRatio: '9:16',
    aspectClass: 'aspect-[9/16] max-w-[230px] w-full',
    dimensionsHint: '9:16 Vertical · WhatsApp Status & Reels',
  },
  {
    id: 'square',
    src: GENERATED_ASSETS.whatsappSquareTech,
    filename: 'all-in-one-whatsapp-post.jpg',
    aspectRatio: '1:1',
    aspectClass: 'aspect-square max-w-[300px] w-full',
    dimensionsHint: '1:1 Square · WhatsApp Chats & Groups',
  },
  {
    id: 'poster',
    src: GENERATED_ASSETS.appPoster,
    filename: 'all-in-one-features-poster.jpg',
    aspectRatio: '3:4',
    aspectClass: 'aspect-[3/4] max-w-[260px] w-full',
    dimensionsHint: '3:4 Portrait · Full Features Poster',
  },
];

export const GALLERY_PRESETS = [
  {
    id: 'tech-cover-banner',
    label: 'All In One Tech Cover',
    url: GENERATED_ASSETS.techCoverBanner,
  },
  {
    id: 'city-sunset',
    label: 'City Boulevard Sunset',
    url: GENERATED_ASSETS.citySunset,
  },
  {
    id: 'workspace-coffee',
    label: 'Morning Workspace',
    url: GENERATED_ASSETS.workspaceCoffee,
  },
  {
    id: 'football-pitch',
    label: 'Evening Match',
    url: GENERATED_ASSETS.footballPitch,
  },
  {
    id: 'community-courtyard',
    label: 'Friends Gathering',
    url: GENERATED_ASSETS.communityCover,
  },
  {
    id: 'artisan-craft',
    label: 'Indigo Craft Studio',
    url: GENERATED_ASSETS.artisanCraft,
  },
] as const;

export const FEELING_PRESETS = [
  'Farin Ciki · Happy',
  'Godiya · Grateful',
  'Kuzari · Motivated',
  'Kwanciyar Hankali · Relaxed',
  'Alfahari · Proud',
] as const;

export const BACKGROUND_COLOR_PRESETS = [
  { id: 'classic', label: 'Facebook Light', hex: '#F0F2F5' },
  { id: 'sky', label: 'Sky Blue', hex: '#E8F1FA' },
  { id: 'mint', label: 'Soft Mint', hex: '#EAF4EF' },
  { id: 'sand', label: 'Warm Sand', hex: '#F4F0E8' },
  { id: 'lavender', label: 'Soft Lavender', hex: '#EFEBF7' },
  { id: 'rose', label: 'Soft Rose', hex: '#F9ECEF' },
  { id: 'slate-dark', label: 'Night Slate', hex: '#0F1419' },
  { id: 'charcoal', label: 'Deep Charcoal', hex: '#14171A' },
] as const;

export function isDarkHexColor(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.45;
}

export const POST_BG_OPTIONS = [
  { id: 'none', label: 'Classic', className: '' },
  {
    id: 'purple',
    label: 'Vibrant Purple',
    className: 'bg-gradient-to-br from-[#B517FF] to-[#7C3AED]',
  },
  {
    id: 'rose',
    label: 'Crimson',
    className: 'bg-gradient-to-br from-[#F43F5E] to-[#BE123C]',
  },
  {
    id: 'dark',
    label: 'Obsidian',
    className: 'bg-gradient-to-br from-slate-800 to-black',
  },
  {
    id: 'blue',
    label: 'Cobalt Berry',
    className: 'bg-gradient-to-br from-[#1877F2] via-[#4F46E5] to-[#C026D3]',
  },
  {
    id: 'amber',
    label: 'Sunset',
    className: 'bg-gradient-to-br from-amber-400 via-orange-500 to-rose-600',
  },
  {
    id: 'emerald',
    label: 'Emerald',
    className: 'bg-gradient-to-br from-emerald-500 to-teal-700',
  },
] as const;

function withYouTubeJsApi(embedUrl: string): string {
  try {
    const u = new URL(embedUrl);
    u.searchParams.set('enablejsapi', '1');
    return u.toString();
  } catch {
    return embedUrl;
  }
}

export function getVideoEmbedInfo(
  rawUrl: string | undefined | null
): {
  kind: 'iframe' | 'video' | 'chunked';
  src: string;
  uploadId?: string;
  provider?: 'youtube' | 'vimeo';
} | null {
  const url = (rawUrl || '').trim();
  if (!url) return null;
  if (url.startsWith('chunked://')) {
    const uploadId = url.slice('chunked://'.length).trim();
    if (/^[a-zA-Z0-9_-]+$/.test(uploadId)) {
      return { kind: 'chunked', src: url, uploadId };
    }
    return null;
  }
  if (url.startsWith('data:video/')) {
    return { kind: 'video', src: url };
  }
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtu.be') {
      const id = parsed.pathname.slice(1).split('/')[0];
      if (id) {
        return {
          kind: 'iframe',
          provider: 'youtube',
          src: withYouTubeJsApi(`https://www.youtube.com/embed/${id}`),
        };
      }
    }
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (parsed.pathname.startsWith('/shorts/')) {
        const id = parsed.pathname.split('/')[2];
        if (id) {
          return {
            kind: 'iframe',
            provider: 'youtube',
            src: withYouTubeJsApi(`https://www.youtube.com/embed/${id}`),
          };
        }
      }
      if (parsed.pathname.startsWith('/embed/')) {
        return {
          kind: 'iframe',
          provider: 'youtube',
          src: withYouTubeJsApi(url),
        };
      }
      const id = parsed.searchParams.get('v');
      if (id) {
        return {
          kind: 'iframe',
          provider: 'youtube',
          src: withYouTubeJsApi(`https://www.youtube.com/embed/${id}`),
        };
      }
    }
    if (host === 'vimeo.com') {
      const id = parsed.pathname.split('/').filter(Boolean)[0];
      if (id && /^\d+$/.test(id)) {
        return {
          kind: 'iframe',
          provider: 'vimeo',
          src: `https://player.vimeo.com/video/${id}?api=1`,
        };
      }
    }
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return { kind: 'video', src: url };
    }
  } catch {
    return null;
  }
  return null;
}

