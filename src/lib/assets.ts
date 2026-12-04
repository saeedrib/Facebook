export const GENERATED_ASSETS = {
  communityCover: '/src/assets/images/hero_community_cover_1796338027274.jpg',
  citySunset: '/src/assets/images/post_city_sunset_1796338027891.jpg',
  workspaceCoffee: '/src/assets/images/post_workspace_coffee_1796338027935.jpg',
  footballPitch: '/src/assets/images/post_football_pitch_1796338027884.jpg',
  creatorPortrait: '/src/assets/images/avatar_creator_portrait_1796338028030.jpg',
  artisanCraft: '/src/assets/images/story_artisan_craft_1796338028964.jpg',
} as const;

export const GALLERY_PRESETS = [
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
    id: 'blue',
    label: 'Facebook Blue',
    className: 'bg-gradient-to-br from-[#1877F2] to-[#0B52B8]',
  },
  {
    id: 'emerald',
    label: 'Emerald',
    className: 'bg-gradient-to-br from-emerald-500 to-teal-700',
  },
  {
    id: 'purple',
    label: 'Berry',
    className: 'bg-gradient-to-br from-violet-600 to-fuchsia-600',
  },
  {
    id: 'amber',
    label: 'Sunset',
    className: 'bg-gradient-to-br from-orange-500 to-rose-600',
  },
  {
    id: 'dark',
    label: 'Night',
    className: 'bg-gradient-to-br from-slate-800 to-slate-950',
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

