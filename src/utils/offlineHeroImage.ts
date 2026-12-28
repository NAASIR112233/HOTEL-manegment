import { useEffect, useState, useCallback, useRef } from 'react';
import heroImageInline from '../assets/images/home_hero_offline.jpg?inline';

export const HERO_IMAGE_PUBLIC_URL =
  '/assets/aistudio/Vivid_Nighttime_Hotel_Facade_2bc20897.png';

const HERO_IMAGE_CACHE_NAME = 'hotel-hero-image-v2';
const HERO_IMAGE_STORAGE_KEY = 'hotel_restaurant_home_hero_data_url_v2';
const LEGACY_HERO_IMAGE_STORAGE_KEY = 'hotel_restaurant_home_hero_data_url_v1';

const isInlineDataUrl = (value: string): boolean =>
  typeof value === 'string' && value.startsWith('data:image/');

function readStoredDataUrl(): string | null {
  try {
    const saved = window.localStorage.getItem(HERO_IMAGE_STORAGE_KEY);
    if (saved && isInlineDataUrl(saved)) {
      return saved;
    }
  } catch {
    // localStorage may be full or restricted
  }
  return null;
}

function writeStoredDataUrl(dataUrl: string) {
  try {
    if (isInlineDataUrl(dataUrl)) {
      window.localStorage.setItem(HERO_IMAGE_STORAGE_KEY, dataUrl);
    }
  } catch {
    // Ignore quota errors cleanly; CacheStorage / inline bundle still protect the image
  }
}

async function blobToDataUrl(blob: Blob): Promise<string | null> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      resolve(typeof reader.result === 'string' ? reader.result : null);
    };
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(blob);
  });
}

async function getCachedImageUrl(url: string): Promise<string | null> {
  if (typeof window === 'undefined' || !('caches' in window)) return null;
  try {
    const cache = await window.caches.open(HERO_IMAGE_CACHE_NAME);
    const match = await cache.match(url);
    if (match && match.ok) {
      const blob = await match.blob();
      if (blob.size > 0) {
        return URL.createObjectURL(blob);
      }
    }
  } catch {
    // CacheStorage may be blocked in private iframes
  }
  return null;
}

async function persistImageOffline(url: string): Promise<string | null> {
  if (typeof window === 'undefined') return null;
  try {
    const response = await fetch(url, { cache: 'force-cache' });
    if (!response.ok) return null;

    if ('caches' in window) {
      try {
        const cache = await window.caches.open(HERO_IMAGE_CACHE_NAME);
        await cache.put(url, response.clone());
      } catch {
        // Ignore CacheStorage error
      }
    }

    const blob = await response.blob();
    if (blob.size > 0) {
      const dataUrl = await blobToDataUrl(blob);
      if (dataUrl) {
        writeStoredDataUrl(dataUrl);
        return dataUrl;
      }
      return URL.createObjectURL(blob);
    }
  } catch {
    // Offline or network unreachable — caller keeps existing image source
  }
  return null;
}

/**
 * Guarantees the Home hero background image works 100% online and offline:
 * - Production build embeds the exact original JPEG via `?inline` (data URL) so it NEVER disappears offline.
 * - Dev mode & fallback layers also persist the image into both CacheStorage and localStorage.
 */
export function useOfflineHeroImage() {
  const [heroSrc, setHeroSrc] = useState<string>(() => {
    if (isInlineDataUrl(heroImageInline)) {
      return heroImageInline;
    }
    if (typeof window !== 'undefined') {
      const stored = readStoredDataUrl();
      if (stored) return stored;
    }
    return heroImageInline || HERO_IMAGE_PUBLIC_URL;
  });

  const blobUrlRef = useRef<string | null>(null);
  const attemptRef = useRef(0);

  const safeSetSrc = useCallback((nextSrc: string) => {
    if (!nextSrc) return;
    if (nextSrc.startsWith('blob:')) {
      if (blobUrlRef.current && blobUrlRef.current !== nextSrc) {
        URL.revokeObjectURL(blobUrlRef.current);
      }
      blobUrlRef.current = nextSrc;
    }
    setHeroSrc(nextSrc);
  }, []);

  useEffect(() => {
    let cancelled = false;

    // Remove any stale v1 cached hero image so the new photo is always displayed
    try {
      window.localStorage.removeItem(LEGACY_HERO_IMAGE_STORAGE_KEY);
    } catch {
      // Ignore storage access errors
    }

    // In production, Vite already inlined the exact image bytes inside the JS bundle!
    if (isInlineDataUrl(heroImageInline)) {
      return;
    }

    async function warmOfflineCopy() {
      // Check localStorage backup first (instant, survives offline reloads in dev)
      const stored = readStoredDataUrl();
      if (stored && !cancelled) {
        safeSetSrc(stored);
      }

      // Check CacheStorage backup
      const cachedBlob =
        (await getCachedImageUrl(heroImageInline)) ||
        (await getCachedImageUrl(HERO_IMAGE_PUBLIC_URL));
      if (cachedBlob && !stored && !cancelled) {
        safeSetSrc(cachedBlob);
      }

      // When online, persist a permanent offline copy in both CacheStorage and localStorage
      if (typeof navigator === 'undefined' || navigator.onLine !== false) {
        const persisted =
          (await persistImageOffline(heroImageInline)) ||
          (await persistImageOffline(HERO_IMAGE_PUBLIC_URL));
        if (persisted && !cancelled) {
          safeSetSrc(persisted);
        }
      }
    }

    warmOfflineCopy();

    const handleOnline = () => {
      if (!readStoredDataUrl()) {
        warmOfflineCopy();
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
  }, [safeSetSrc]);

  const handleImageError = useCallback(async () => {
    attemptRef.current += 1;

    if (isInlineDataUrl(heroImageInline) && heroSrc !== heroImageInline) {
      safeSetSrc(heroImageInline);
      return;
    }

    const stored = readStoredDataUrl();
    if (stored && heroSrc !== stored) {
      safeSetSrc(stored);
      return;
    }

    const cached =
      (await getCachedImageUrl(heroImageInline)) ||
      (await getCachedImageUrl(HERO_IMAGE_PUBLIC_URL));
    if (cached && heroSrc !== cached) {
      safeSetSrc(cached);
      return;
    }

    if (heroSrc !== HERO_IMAGE_PUBLIC_URL && attemptRef.current <= 2) {
      safeSetSrc(HERO_IMAGE_PUBLIC_URL);
    }
  }, [heroSrc, safeSetSrc]);

  return {
    heroSrc,
    handleImageError,
  };
}
