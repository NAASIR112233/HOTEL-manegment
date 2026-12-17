import React, { useState, useEffect, useCallback } from 'react';
import { Room } from '../types';
import { ApartmentPhotoItem, getRoomGalleryPhotos } from '../data/apartmentGalleryAssets';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Images,
  Key,
  Users,
  Maximize2,
  Eye,
  CheckCircle,
  Utensils,
  Building2,
} from 'lucide-react';

interface SafeGalleryImageProps {
  src: string;
  alt: string;
  className?: string;
}

const SafeGalleryImage: React.FC<SafeGalleryImageProps> = ({ src, alt, className = '' }) => {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div className={`w-full h-full bg-gradient-to-br from-stone-900 via-stone-800 to-stone-950 flex flex-col items-center justify-center p-2 text-center ${className}`}>
        <Building2 className="w-6 h-6 text-amber-400/70 mb-1" />
        <span className="text-[10px] text-stone-400 line-clamp-1">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
};

interface ApartmentPhotoBentoGridProps {
  photos: ApartmentPhotoItem[];
  variant?: 'full' | 'compact';
  onSelectPhoto: (index: number) => void;
}

export const ApartmentPhotoBentoGrid: React.FC<ApartmentPhotoBentoGridProps> = ({
  photos,
  variant = 'full',
  onSelectPhoto,
}) => {
  if (!photos.length) return null;

  const mainPhoto = photos[0];
  const topRightPhoto = photos[1] || photos[0];
  const bottomRightPhoto = photos[2] || photos[0];
  const bottomStrip = photos.slice(3, 8);
  const extraCount = Math.max(photos.length - 3, bottomStrip.length);

  const topHeightClass = variant === 'compact' ? 'h-40 sm:h-48' : 'h-56 sm:h-80';
  const thumbHeightClass = variant === 'compact' ? 'h-11 sm:h-14' : 'h-16 sm:h-24';

  return (
    <div className="space-y-1.5 sm:space-y-2 select-none">
      {/* Top Row: 1 Large Main Photo (Left 2/3) + 2 Stacked Photos (Right 1/3) */}
      <div className={`grid grid-cols-3 gap-1.5 sm:gap-2 ${topHeightClass}`}>
        <button
          type="button"
          onClick={() => onSelectPhoto(0)}
          className="col-span-2 relative h-full rounded-xl sm:rounded-2xl overflow-hidden group cursor-pointer border border-stone-800 hover:border-amber-500/50 transition-all text-left"
          aria-label={mainPhoto.label}
        >
          <SafeGalleryImage
            src={mainPhoto.url}
            alt={mainPhoto.label}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-stone-950/85 via-stone-950/35 to-transparent p-2.5 sm:p-3 flex items-end justify-between gap-2">
            <span className="text-[11px] sm:text-xs font-semibold text-stone-100 truncate">
              {mainPhoto.label}
            </span>
            <span className="text-[10px] sm:text-xs font-bold text-amber-300 bg-stone-950/85 border border-amber-500/30 px-2 py-0.5 rounded-md whitespace-nowrap shrink-0 flex items-center gap-1">
              <Images className="w-3 h-3" />
              <span>{photos.length} Sawir</span>
            </span>
          </div>
        </button>

        <div className="col-span-1 grid grid-rows-2 gap-1.5 sm:gap-2 h-full">
          <button
            type="button"
            onClick={() => onSelectPhoto(1)}
            className="relative w-full h-full rounded-xl sm:rounded-2xl overflow-hidden group cursor-pointer border border-stone-800 hover:border-amber-500/50 transition-all text-left"
            aria-label={topRightPhoto.label}
          >
            <SafeGalleryImage
              src={topRightPhoto.url}
              alt={topRightPhoto.label}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-stone-950/80 to-transparent px-2 py-1">
              <span className="text-[10px] font-medium text-stone-200 truncate block">
                Bedroom
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onSelectPhoto(2)}
            className="relative w-full h-full rounded-xl sm:rounded-2xl overflow-hidden group cursor-pointer border border-stone-800 hover:border-amber-500/50 transition-all text-left"
            aria-label={bottomRightPhoto.label}
          >
            <SafeGalleryImage
              src={bottomRightPhoto.url}
              alt={bottomRightPhoto.label}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-stone-950/80 to-transparent px-2 py-1">
              <span className="text-[10px] font-medium text-stone-200 truncate block">
                Bathroom
              </span>
            </div>
          </button>
        </div>
      </div>

      {/* Bottom Thumbnail Row: 5 Multi-Angle Photos (+X Photos on last tile) */}
      {bottomStrip.length > 0 && (
        <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
          {bottomStrip.map((photo, idx) => {
            const actualIndex = 3 + idx;
            const isLastTile = idx === bottomStrip.length - 1;
            return (
              <button
                key={`${photo.url}-${actualIndex}`}
                type="button"
                onClick={() => onSelectPhoto(actualIndex)}
                className={`relative ${thumbHeightClass} rounded-lg sm:rounded-xl overflow-hidden group cursor-pointer border border-stone-800 hover:border-amber-400/70 transition-all`}
                aria-label={photo.label}
              >
                <SafeGalleryImage
                  src={photo.url}
                  alt={photo.label}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                {isLastTile && (
                  <div className="absolute inset-0 bg-stone-950/65 hover:bg-stone-950/50 transition-colors flex flex-col items-center justify-center px-1">
                    <span className="text-[11px] sm:text-xs font-extrabold text-white underline decoration-amber-400 underline-offset-2 whitespace-nowrap">
                      +{extraCount} sawirro
                    </span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

interface ApartmentLightboxModalProps {
  isOpen: boolean;
  photos: ApartmentPhotoItem[];
  initialIndex: number;
  roomTitle: string;
  onClose: () => void;
}

export const ApartmentLightboxModal: React.FC<ApartmentLightboxModalProps> = ({
  isOpen,
  photos,
  initialIndex,
  roomTitle,
  onClose,
}) => {
  const [activeIndex, setActiveIndex] = useState(initialIndex);

  useEffect(() => {
    setActiveIndex(initialIndex);
  }, [initialIndex, isOpen]);

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + photos.length) % photos.length);
  }, [photos.length]);

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % photos.length);
  }, [photos.length]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, handlePrev, handleNext]);

  if (!isOpen || !photos.length) return null;
  const current = photos[activeIndex] || photos[0];

  return (
    <div
      className="fixed inset-0 z-[80] bg-stone-950/95 backdrop-blur-md flex flex-col justify-between p-3 sm:p-6 animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-label={`${roomTitle} photo gallery`}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-4 max-w-5xl w-full mx-auto">
        <div className="min-w-0">
          <h3 className="text-sm sm:text-base font-extrabold text-stone-100 truncate">
            {roomTitle}
          </h3>
          <p className="text-xs text-amber-400 font-medium truncate">
            {activeIndex + 1} / {photos.length} · {current.label}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="p-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-200 hover:text-amber-400 border border-stone-700 cursor-pointer transition-colors shrink-0"
          aria-label="Close photo gallery"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Photo Viewport */}
      <div className="relative flex-1 flex items-center justify-center max-w-5xl w-full mx-auto my-3 min-h-0">
        <button
          type="button"
          onClick={handlePrev}
          className="absolute left-2 sm:left-4 z-10 p-2.5 sm:p-3 rounded-full bg-stone-950/80 hover:bg-amber-500 text-stone-100 hover:text-stone-950 border border-stone-700 transition-all cursor-pointer shadow-lg"
          aria-label="Previous photo"
        >
          <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>

        <div className="w-full h-full max-h-[68vh] rounded-2xl overflow-hidden border border-stone-800 bg-stone-900 flex items-center justify-center">
          <SafeGalleryImage
            src={current.url}
            alt={current.label}
            className="w-full h-full object-contain sm:object-cover max-h-[68vh]"
          />
        </div>

        <button
          type="button"
          onClick={handleNext}
          className="absolute right-2 sm:right-4 z-10 p-2.5 sm:p-3 rounded-full bg-stone-950/80 hover:bg-amber-500 text-stone-100 hover:text-stone-950 border border-stone-700 transition-all cursor-pointer shadow-lg"
          aria-label="Next photo"
        >
          <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>
      </div>

      {/* Thumbnail Strip */}
      <div className="max-w-4xl w-full mx-auto overflow-x-auto pb-1">
        <div className="flex items-center justify-start sm:justify-center gap-2">
          {photos.map((photo, idx) => (
            <button
              key={`${photo.url}-lb-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`w-16 h-12 sm:w-20 sm:h-14 rounded-lg overflow-hidden shrink-0 cursor-pointer border-2 transition-all ${
                idx === activeIndex
                  ? 'border-amber-400 scale-105 shadow-lg shadow-amber-500/20'
                  : 'border-stone-800 opacity-60 hover:opacity-100'
              }`}
              aria-label={`View ${photo.label}`}
            >
              <SafeGalleryImage
                src={photo.url}
                alt={photo.label}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

interface ApartmentDetailModalProps {
  room: Room | null;
  onClose: () => void;
  onOpenBooking: (room: Room) => void;
  onOrderRoomService?: (room: Room, guestId: string) => void;
}

export const ApartmentDetailModal: React.FC<ApartmentDetailModalProps> = ({
  room,
  onClose,
  onOpenBooking,
  onOrderRoomService,
}) => {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  if (!room) return null;

  const photos = getRoomGalleryPhotos(room);

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-5 bg-stone-950/90 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto">
        <div className="glass-panel rounded-3xl max-w-4xl w-full p-4 sm:p-7 space-y-5 border border-amber-500/35 relative shadow-2xl animate-in zoom-in-95 duration-200 max-h-[94dvh] overflow-y-auto my-auto">
          {/* Header */}
          <div className="flex items-start justify-between gap-3 border-b border-stone-800 pb-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-amber-400 font-bold mb-1">
                <span>Qolka #{room.roomNumber}</span>
                <span aria-hidden="true">·</span>
                <span>Dabaqa {room.floor}aad</span>
                <span aria-hidden="true">·</span>
                <span>{photos.length} Sawirro</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-stone-100 leading-snug">
                {room.type}
              </h2>
              <p className="text-xs text-stone-400 mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5 text-amber-400" /> {room.view}
                </span>
                <span className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-amber-400" /> {room.capacity}
                </span>
                <span className="flex items-center gap-1">
                  <Maximize2 className="w-3.5 h-3.5 text-amber-400" /> {room.size}
                </span>
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="text-stone-400 hover:text-amber-400 p-2 rounded-xl hover:bg-stone-800 transition-colors cursor-pointer shrink-0"
              aria-label="Close apartment preview"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Booking.com-style Bento Photo Gallery */}
          <ApartmentPhotoBentoGrid
            photos={photos}
            variant="full"
            onSelectPhoto={(index) => setLightboxIndex(index)}
          />

          {/* Property Highlights & Booking CTA */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="md:col-span-2 space-y-3 bg-stone-900/75 rounded-2xl p-4 border border-stone-800">
              <h3 className="text-sm font-extrabold text-stone-100">
                Property Highlights & Amenities ({room.bedType})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-stone-300">
                {room.amenities.map((amenity, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <CheckCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-stone-900/90 rounded-2xl p-4 border border-amber-500/30 flex flex-col justify-between gap-4">
              <div>
                <span className="text-[11px] text-stone-400 font-bold uppercase block">
                  Nightly Rate
                </span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-2xl font-black text-amber-400 tabular-nums">
                    ${room.pricePerNight}
                  </span>
                  <span className="text-xs text-stone-400">/ night</span>
                </div>
                <p className="text-[11px] text-stone-400 mt-1">
                  Dhismaha guud, qolka jiifka, musqusha casriga ah, barkadda dabaasha iyo qolka cuntada oo dhan waa diyaar.
                </p>
              </div>

              {!room.isOccupied ? (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenBooking(room);
                  }}
                  className="w-full py-3.5 px-4 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-stone-950 font-black text-xs sm:text-sm rounded-xl shadow-lg cursor-pointer flex items-center justify-center gap-2 transition-all hover:scale-[1.01]"
                >
                  <Key className="w-4 h-4" />
                  <span>Book This Apartment</span>
                </button>
              ) : (
                <div className="space-y-2">
                  <div className="text-center py-2 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs font-bold">
                    Hadda Waa Kireysan (Occupied)
                  </div>
                  {onOrderRoomService && room.apartmentGuestId && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOrderRoomService(room, room.apartmentGuestId!);
                      }}
                      className="w-full py-2.5 px-3 bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 rounded-xl text-xs font-bold cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Utensils className="w-3.5 h-3.5" />
                      <span>Dalbo Cunto</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <ApartmentLightboxModal
        isOpen={lightboxIndex !== null}
        photos={photos}
        initialIndex={lightboxIndex ?? 0}
        roomTitle={`${room.type} — Qolka #${room.roomNumber}`}
        onClose={() => setLightboxIndex(null)}
      />
    </>
  );
};
