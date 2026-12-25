import type { VkSource } from '../types/cinema';

/**
 * Builds the official VK Video embed URL (video_ext.php)
 * Works on desktop and Smart TV browsers with iframe support.
 */
export function buildVkEmbedUrl(source: VkSource, options?: { autoplay?: boolean; jsApi?: boolean }): string {
  const host = source.embedHost ?? 'vkvideo.ru';
  const hdValue =
    typeof source.hd === 'number'
      ? String(source.hd)
      : source.quality === '1080p'
        ? '4'
        : source.quality === '720p'
          ? '3'
          : '2';

  const params = new URLSearchParams({
    oid: String(source.ownerId),
    id: String(source.videoId),
    hd: hdValue,
  });

  if (source.hash) {
    params.set('hash', source.hash);
  }
  if (options?.autoplay) {
    params.set('autoplay', '1');
  }
  if (options?.jsApi) {
    params.set('js_api', '1');
  }

  return `https://${host}/video_ext.php?${params.toString()}`;
}

/**
 * Builds a direct VK Video watch URL as a Smart TV / browser fallback
 * when embedding is restricted by copyright or TV browser policy.
 */
export function buildVkWatchUrl(source: VkSource): string {
  const host = source.embedHost ?? 'vkvideo.ru';
  return `https://${host}/video${source.ownerId}_${source.videoId}`;
}

/**
 * Builds a VK Video search URL for a movie title when all mirrors fail.
 */
export function buildVkSearchUrl(title: string, year?: number): string {
  const query = year ? `${title} ${year} фильм` : `${title} фильм`;
  return `https://vkvideo.ru/?q=${encodeURIComponent(query)}`;
}

/**
 * Parses common VK / VK Video URL formats into ownerId and videoId.
 * Example: https://vkvideo.ru/video-12345_67890 or https://vk.com/video-12345_67890
 */
export function parseVkVideoUrl(input: string): { ownerId: number; videoId: number; hash?: string } | null {
  const trimmed = input.trim();
  const directMatch = trimmed.match(/video(-?\d+)_(\d+)/i);
  if (directMatch) {
    const hashMatch = trimmed.match(/[?&]hash=([a-z0-9]+)/i);
    return {
      ownerId: Number(directMatch[1]),
      videoId: Number(directMatch[2]),
      hash: hashMatch?.[1],
    };
  }

  const extMatch = trimmed.match(/[?&]oid=(-?\d+).*?[?&]id=(\d+)/i);
  if (extMatch) {
    const hashMatch = trimmed.match(/[?&]hash=([a-z0-9]+)/i);
    return {
      ownerId: Number(extMatch[1]),
      videoId: Number(extMatch[2]),
      hash: hashMatch?.[1],
    };
  }

  return null;
}
