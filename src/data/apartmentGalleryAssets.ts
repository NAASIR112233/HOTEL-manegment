import { Room } from '../types';
import aptBuildingExterior from '../assets/images/apt_building_exterior_1795966521078.jpg';
import aptLuxuryBedroom from '../assets/images/apt_luxury_bedroom_1795966521209.jpg';
import aptModernBathroom from '../assets/images/apt_modern_bathroom_1795966522296.jpg';
import aptPoolTerrace from '../assets/images/apt_pool_terrace_1795966522621.jpg';
import aptDiningKitchen from '../assets/images/apt_dining_kitchen_1795966523508.jpg';
import aptLivingLounge from '../assets/images/apt_living_lounge_1795966522966.jpg';

export interface ApartmentPhotoItem {
  url: string;
  label: string;
}

export const APARTMENT_CORE_GALLERY = {
  exterior: aptBuildingExterior,
  bedroom: aptLuxuryBedroom,
  bathroom: aptModernBathroom,
  pool: aptPoolTerrace,
  dining: aptDiningKitchen,
  living: aptLivingLounge,
};

export const APARTMENT_GALLERY_PRESETS: ApartmentPhotoItem[] = [
  { url: aptBuildingExterior, label: 'Dhismaha & Muuqaalka Guud (Exterior)' },
  { url: aptLuxuryBedroom, label: 'Qolka Jiifka (Master Bedroom)' },
  { url: aptModernBathroom, label: 'Musqusha & Qubeyska (Bathroom)' },
  { url: aptPoolTerrace, label: 'Barkadda Dabaasha (Pool Terrace)' },
  { url: aptDiningKitchen, label: 'Qolka Cuntada & Jikada (Dining)' },
  { url: aptLivingLounge, label: 'Fadhiga & Nasashada (Living Lounge)' },
  {
    url: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=80',
    label: 'Royal Executive Suite Bedroom',
  },
  {
    url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80',
    label: 'Oceanfront Suite & Balcony',
  },
  {
    url: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=900&q=80',
    label: 'Presidential Penthouse Room',
  },
  {
    url: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=900&q=80',
    label: 'Reception & Guest Lounge',
  },
];

const LABEL_BY_URL = new Map<string, string>(
  APARTMENT_GALLERY_PRESETS.map((p) => [p.url, p.label])
);

/**
 * Returns default multi-angle architectural gallery URLs for new or uncustomized rooms.
 */
export function getDefaultGalleryUrls(primaryImage?: string): string[] {
  const urls = [
    primaryImage,
    aptBuildingExterior,
    aptLuxuryBedroom,
    aptModernBathroom,
    aptPoolTerrace,
    aptDiningKitchen,
    aptLivingLounge,
    'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80',
  ].filter((u): u is string => Boolean(u && u.trim()));

  return Array.from(new Set(urls));
}

/**
 * Returns the full photo gallery for a Room.
 * - If the Super Admin has saved a custom `galleryImages` list for this room, it honors
 *   that exact list and order (with `room.image` ensured first if missing).
 * - Otherwise (for legacy Firestore docs without `galleryImages`), falls back to the
 *   8-photo curated architectural suite gallery.
 */
export function getRoomGalleryPhotos(room: Room): ApartmentPhotoItem[] {
  const hasCustomGallery = Array.isArray(room.galleryImages) && room.galleryImages.length > 0;

  const rawUrls: string[] = hasCustomGallery
    ? [room.image, ...(room.galleryImages || [])].filter((u): u is string => Boolean(u && u.trim()))
    : getDefaultGalleryUrls(room.image);

  const uniqueUrls = Array.from(new Set(rawUrls));

  return uniqueUrls.map((url, idx) => ({
    url,
    label:
      LABEL_BY_URL.get(url) ||
      (idx === 0
        ? `${room.type} — Qolka #${room.roomNumber}`
        : `Sawirka Qolka #${room.roomNumber} (${idx + 1})`),
  }));
}
