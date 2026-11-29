/**
 * Helper normalisasi URL media eksternal dan lokal untuk Hero dan Galeri.
 */
export type HeroMediaKind = 'empty' | 'video' | 'youtube' | 'image';

const VIDEO_EXTENSION_REGEX = /\.(mp4|webm|mov|m4v|ogg)$/i;

function cleanMediaString(rawUrl: string | undefined | null): string {
  return String(rawUrl || '').trim().replace(/^'+/, '');
}

export function normalizeImageUrl(rawUrl: string | undefined | null): string {
  const cleaned = cleanMediaString(rawUrl);
  if (!cleaned) return '';

  try {
    const parsed = new URL(cleaned);
    const host = parsed.hostname.toLowerCase();

    if (host === 'drive.google.com' || host === 'docs.google.com') {
      const fileMatch = parsed.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
      const idParam = parsed.searchParams.get('id');
      const fileId = fileMatch?.[1] || idParam;
      if (fileId) {
        return `https://lh3.googleusercontent.com/d/${fileId}`;
      }
    }
  } catch {
    return cleaned;
  }

  return cleaned;
}

/**
 * Mendeteksi link folder Google Drive (/drive/folders/...) yang tidak dapat dirender sebagai media.
 */
export function isGoogleDriveFolderUrl(rawUrl: string | undefined | null): boolean {
  const cleaned = cleanMediaString(rawUrl);
  if (!cleaned) return false;
  try {
    const parsed = new URL(cleaned);
    return (
      parsed.hostname.toLowerCase() === 'drive.google.com' &&
      /\/drive(?:\/u\/\d+)?\/folders\//i.test(parsed.pathname)
    );
  } catch {
    return false;
  }
}

/**
 * Mengekstrak ID video YouTube dari URL watch, shortlink youtu.be, shorts, atau embed.
 */
export function extractYouTubeVideoId(rawUrl: string | undefined | null): string | null {
  const cleaned = cleanMediaString(rawUrl);
  if (!cleaned) return null;
  try {
    const parsed = new URL(cleaned);
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    let candidate = '';

    if (host === 'youtu.be') {
      candidate = parsed.pathname.split('/').filter(Boolean)[0] || '';
    } else if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      if (parsed.pathname === '/watch') {
        candidate = parsed.searchParams.get('v') || '';
      } else {
        const parts = parsed.pathname.split('/').filter(Boolean);
        if ((parts[0] === 'shorts' || parts[0] === 'embed' || parts[0] === 'live') && parts[1]) {
          candidate = parts[1];
        }
      }
    }

    return /^[a-zA-Z0-9_-]{6,20}$/.test(candidate) ? candidate : null;
  } catch {
    return null;
  }
}

/**
 * Menyusun URL embed YouTube mode latar tanpa kontrol, autoplay, bisu, dan loop berulang.
 */
export function buildYouTubeBackgroundEmbedUrl(videoId: string): string {
  const safeId = encodeURIComponent(videoId);
  return (
    `https://www.youtube-nocookie.com/embed/${safeId}` +
    `?autoplay=1&mute=1&loop=1&playlist=${safeId}` +
    `&controls=0&showinfo=0&rel=0&modestbranding=1&playsinline=1&disablekb=1`
  );
}

/**
 * Menentukan jenis media Hero berdasarkan URL/path: video langsung, YouTube, atau gambar.
 */
export function getHeroMediaKind(rawUrl: string | undefined | null): HeroMediaKind {
  const cleaned = cleanMediaString(rawUrl);
  if (!cleaned) return 'empty';

  if (extractYouTubeVideoId(cleaned)) {
    return 'youtube';
  }

  const pathnameOnly = cleaned.split(/[?#]/)[0] || '';
  if (VIDEO_EXTENSION_REGEX.test(pathnameOnly)) {
    return 'video';
  }

  return 'image';
}
