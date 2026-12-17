import { useEffect, useState, useCallback, useRef } from 'react';

export const HERO_VIDEO_PRIMARY = '/hero-video.mp4';
export const HERO_VIDEO_FALLBACK = '/assets/aistudio/socod_d03da948.mp4';
export const HERO_POSTER_URL = '/hero-poster.jpg';

const VIDEO_CACHE_NAME = 'hotel-hero-media-v1';

async function getCachedBlobUrl(url: string): Promise<string | null> {
  if (typeof window === 'undefined' || !('caches' in window)) return null;
  try {
    const cache = await window.caches.open(VIDEO_CACHE_NAME);
    const match = await cache.match(url);
    if (match && match.ok) {
      const blob = await match.blob();
      if (blob.size > 0) {
        return URL.createObjectURL(blob);
      }
    }
  } catch {
    // CacheStorage may be blocked in restricted private contexts
  }
  return null;
}

async function cacheVideoUrl(url: string): Promise<string | null> {
  if (typeof window === 'undefined' || !('caches' in window)) return null;
  try {
    const response = await fetch(url, { cache: 'force-cache' });
    if (!response.ok) return null;
    const clone = response.clone();
    const cache = await window.caches.open(VIDEO_CACHE_NAME);
    await cache.put(url, clone);
    const blob = await response.blob();
    if (blob.size > 0) {
      return URL.createObjectURL(blob);
    }
  } catch {
    // Offline or network error
  }
  return null;
}

export function useOfflineHeroVideo() {
  const [videoSrc, setVideoSrc] = useState<string>(HERO_VIDEO_PRIMARY);
  const [hasFatalError, setHasFatalError] = useState(false);
  const blobUrlRef = useRef<string | null>(null);
  const attemptRef = useRef<number>(0);

  const applyBlobUrl = useCallback((nextBlobUrl: string) => {
    if (blobUrlRef.current && blobUrlRef.current !== nextBlobUrl) {
      URL.revokeObjectURL(blobUrlRef.current);
    }
    blobUrlRef.current = nextBlobUrl;
    setVideoSrc(nextBlobUrl);
    setHasFatalError(false);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function prepareOfflineVideo() {
      // 1. Check CacheStorage immediately so offline & repeat visits play from local memory
      const cachedPrimary = await getCachedBlobUrl(HERO_VIDEO_PRIMARY);
      if (cachedPrimary && !cancelled) {
        applyBlobUrl(cachedPrimary);
        return;
      }

      const cachedFallback = await getCachedBlobUrl(HERO_VIDEO_FALLBACK);
      if (cachedFallback && !cancelled) {
        applyBlobUrl(cachedFallback);
        return;
      }

      // 2. While online, prefetch & persist in CacheStorage for permanent offline playback
      if (typeof navigator === 'undefined' || navigator.onLine !== false) {
        // Also warm poster image in cache
        if ('caches' in window) {
          window.caches
            .open(VIDEO_CACHE_NAME)
            .then((cache) => cache.add(HERO_POSTER_URL).catch(() => {}))
            .catch(() => {});
        }

        const downloaded =
          (await cacheVideoUrl(HERO_VIDEO_PRIMARY)) ||
          (await cacheVideoUrl(HERO_VIDEO_FALLBACK));

        if (downloaded && !cancelled) {
          // Only swap if not already playing smoothly or if user goes offline later
          blobUrlRef.current = downloaded;
        }
      }
    }

    prepareOfflineVideo();

    const handleOnline = () => {
      if (!blobUrlRef.current) {
        prepareOfflineVideo();
      }
    };
    window.addEventListener('online', handleOnline);

    return () => {
      cancelled = true;
      window.removeEventListener('online', handleOnline);
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
        blobUrlRef.current = null;
      }
    };
  }, [applyBlobUrl]);

  const handleVideoError = useCallback(async () => {
    attemptRef.current += 1;
    // Try local cached blob first
    if (blobUrlRef.current && videoSrc !== blobUrlRef.current) {
      setVideoSrc(blobUrlRef.current);
      setHasFatalError(false);
      return;
    }

    const cached =
      (await getCachedBlobUrl(HERO_VIDEO_PRIMARY)) ||
      (await getCachedBlobUrl(HERO_VIDEO_FALLBACK));
    if (cached) {
      applyBlobUrl(cached);
      return;
    }

    // Fallback between primary optimized MP4 and original MP4 URL
    if (videoSrc !== HERO_VIDEO_FALLBACK && attemptRef.current <= 2) {
      setVideoSrc(HERO_VIDEO_FALLBACK);
      setHasFatalError(false);
      return;
    }

    setHasFatalError(true);
  }, [applyBlobUrl, videoSrc]);

  return {
    videoSrc,
    posterSrc: HERO_POSTER_URL,
    hasFatalError,
    handleVideoError,
  };
}
