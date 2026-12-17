import React, { useState } from 'react';
import { Room } from '../types';
import { getRoomGalleryPhotos } from '../data/apartmentGalleryAssets';
import { ApartmentDetailModal } from './ApartmentGalleryPreview';
import { 
  Building2, 
  Key, 
  Users, 
  Maximize2, 
  Eye, 
  CheckCircle,
  Utensils,
  Edit3,
  Images
} from 'lucide-react';

interface ApartmentsTabProps {
  rooms: Room[];
  onOpenBooking: (room: Room) => void;
  onOrderRoomService?: (room: Room, guestId: string) => void;
  isAdmin?: boolean;
  onEditRoom?: (room: Room) => void;
}

export const ApartmentsTab: React.FC<ApartmentsTabProps> = ({
  rooms,
  onOpenBooking,
  onOrderRoomService,
  isAdmin = false,
  onEditRoom
}) => {
  const [selectedFloor, setSelectedFloor] = useState<number>(1);
  const [previewRoom, setPreviewRoom] = useState<Room | null>(null);

  const floorRooms = rooms.filter(r => r.floor === selectedFloor);
  const availableRoomsCount = floorRooms.filter(r => !r.isOccupied).length;
  const occupiedRoomsCount = floorRooms.length - availableRoomsCount;

  const floorDescriptions: Record<number, { title: string; subtitle: string; name: string }> = {
    1: { name: 'Lobby & Garden', title: 'Lobby & Garden View Suites', subtitle: 'Ground floor suites with direct access to reception and lush outdoor courtyard.' },
    2: { name: 'Executive Business', title: 'Executive Business Suites', subtitle: 'Quiet suites equipped with ergonomic work desks for business and comfort.' },
    3: { name: 'Deluxe City View', title: 'Deluxe City View Suites', subtitle: 'Vibrant views overlooking the lively capital avenue and city center.' },
    4: { name: 'Family Comfort', title: 'Family Comfort Apartments', subtitle: 'Spacious multi-room suites with large private living rooms for families.' },
    5: { name: 'Royal Ocean Horizon', title: 'Royal Ocean Horizon', subtitle: 'Mid-level elevation with refreshing sea breezes and expansive coastal vistas.' },
    6: { name: 'VIP Premium', title: 'VIP Premium Suites', subtitle: 'High-end VIP apartments featuring premium jacuzzi bathtubs and king beds.' },
    7: { name: 'Ambassador Luxury', title: 'Ambassador Luxury Suites', subtitle: 'Exclusive luxury suites designed for dignitaries and international delegates.' },
    8: { name: 'Skyview Panoramic', title: 'Skyview Panoramic Suites', subtitle: 'Unobstructed 180-degree panoramic views of the Mogadishu coastline.' },
    9: { name: 'Crown Executive', title: 'Crown Executive Suites', subtitle: 'Includes dedicated butler service and in-room gourmet breakfast.' },
    10: { name: 'Presidential Penthouse', title: 'Presidential Penthouse & Ocean View', subtitle: 'The highest pinnacle of luxury with 360° views of Lido Beach and a private VIP Lounge.' },
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-8">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-800 pb-6">
        <div>
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider mb-1">
            <Building2 className="w-4 h-4" />
            <span>Luxury Accommodations & VIP Suites</span>
          </div>
          <h1 className="text-3xl font-extrabold text-stone-100">
            Hotel Apartments
          </h1>
          <p className="text-stone-400 text-xs sm:text-sm mt-1">
            Select an apartment category to view available suites and book your stay in seconds.
          </p>
        </div>

        {/* Global summary badge */}
        <div className="flex items-center gap-3 bg-stone-900/90 border border-stone-800 px-4 py-2 rounded-2xl self-start md:self-auto">
          <div className="text-right">
            <p className="text-[10px] text-stone-400 font-bold uppercase">Accommodations</p>
            <p className="text-sm font-black text-amber-400">VIP Suites</p>
          </div>
          <div className="h-7 w-px bg-stone-800"></div>
          <div>
            <p className="text-[10px] text-stone-400 font-bold uppercase">Experience</p>
            <p className="text-sm font-black text-amber-400">Ocean View</p>
          </div>
        </div>
      </div>

      {/* Floor Selector Tabs Slider */}
      <div className="space-y-2">
        <label className="block text-xs font-bold uppercase text-stone-400 tracking-wider">
          Apartment Categories & Floors:
        </label>
        <div className="flex items-center gap-2 overflow-x-auto pb-3 scrollbar-none" id="floor-tabs-slider">
          {Array.from({ length: 10 }, (_, i) => i + 1).map((floor) => {
            const isSelected = selectedFloor === floor;
            return (
              <button
                key={floor}
                id={`floor-tab-${floor}`}
                onClick={() => setSelectedFloor(floor)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
                  isSelected
                    ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-stone-950 font-black shadow-lg shadow-amber-500/25 ring-2 ring-amber-400'
                    : 'bg-stone-900 text-stone-300 hover:bg-stone-800 hover:text-amber-400 border border-stone-800'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>{floorDescriptions[floor]?.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Floor Banner */}
      <div className="glass-panel rounded-3xl p-6 sm:p-7 border border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center text-xl font-black shadow-md">
            <Building2 className="w-7 h-7 text-amber-400" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-stone-100">
              {floorDescriptions[selectedFloor]?.title || 'Apartment Suites'}
            </h2>
            <p className="text-xs text-stone-400 mt-0.5">
              {floorDescriptions[selectedFloor]?.subtitle}
            </p>
          </div>
        </div>

        {/* Status Pills */}
        <div className="flex items-center gap-3 text-xs bg-stone-900/80 px-3.5 py-2 rounded-xl border border-stone-800">
          <span className="flex items-center gap-1.5 font-bold text-emerald-400">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400"></span>
            {availableRoomsCount} Available
          </span>
          <span className="text-stone-600">•</span>
          <span className="flex items-center gap-1.5 font-bold text-red-400">
            <span className="w-2.5 h-2.5 rounded-full bg-red-400"></span>
            {occupiedRoomsCount} Occupied
          </span>
        </div>
      </div>

      {/* Rooms Grid for Selected Floor */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {floorRooms.map((room) => (
          <div
            key={room.id}
            id={`room-card-${room.id}`}
            className="glass-panel glass-panel-hover rounded-3xl overflow-hidden flex flex-col justify-between border border-stone-800"
          >
            <div>
              {/* Room Multi-Photo Showcase & Status Badge */}
              <div className="bg-stone-950">
                <div
                  onClick={() => setPreviewRoom(room)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setPreviewRoom(room);
                    }
                  }}
                  className="relative h-48 overflow-hidden cursor-pointer group"
                >
                  <img
                    src={room.image}
                    alt={room.type}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />

                  {/* Apartment Name badge */}
                  <div className="absolute top-3 left-3 bg-stone-950/90 backdrop-blur-md text-amber-400 font-bold text-xs px-3 py-1.5 rounded-xl border border-amber-500/30 flex items-center gap-1.5 max-w-[195px] truncate">
                    <Key className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                    <span className="truncate">{room.type}</span>
                  </div>

                  {/* Occupancy and Apartment ID */}
                  <div className="absolute top-3 right-3 flex flex-col items-end gap-1">
                    {room.isOccupied ? (
                      <>
                        <span className="bg-red-500/90 text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-md backdrop-blur-md">
                          Occupied
                        </span>
                        {room.apartmentGuestId && (
                          <span className="bg-stone-950/90 text-amber-300 border border-amber-500/40 text-[10px] font-black px-2.5 py-0.5 rounded-full shadow font-mono flex items-center gap-1">
                            <Key className="w-2.5 h-2.5 text-amber-400" />
                            <span>ID: {room.apartmentGuestId}</span>
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="bg-emerald-500/90 text-stone-950 text-[11px] font-black px-3 py-1 rounded-full shadow-md backdrop-blur-md flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-stone-950"></span> Available
                      </span>
                    )}
                  </div>

                  {/* View attribute */}
                  <div className="absolute bottom-2.5 left-3 bg-stone-950/85 backdrop-blur-md text-stone-300 text-[11px] font-medium px-2.5 py-1 rounded-lg border border-stone-800 flex items-center gap-1 max-w-[65%] truncate">
                    <Eye className="w-3 h-3 text-amber-400 shrink-0" />
                    <span className="truncate">{room.view}</span>
                  </div>

                  {/* Multi-Photo Counter */}
                  <div className="absolute bottom-2.5 right-3 bg-stone-950/90 text-amber-300 border border-amber-500/40 text-[11px] font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 shadow">
                    <Images className="w-3 h-3" />
                    <span>{getRoomGalleryPhotos(room).length} Sawir</span>
                  </div>
                </div>

                {/* 4-Photo Mini Gallery Preview Strip (Exterior, Bedroom, Bathroom, Living/Pool) */}
                {(() => {
                  const galleryPhotos = getRoomGalleryPhotos(room);
                  const stripPhotos = galleryPhotos.slice(0, 4);
                  const remainingCount = Math.max(galleryPhotos.length - 3, 1);
                  return (
                    <div className="grid grid-cols-4 gap-1 p-1 bg-stone-950 border-t border-stone-800/80">
                      {stripPhotos.map((photo, idx) => (
                        <button
                          key={`${room.id}-thumb-${idx}`}
                          type="button"
                          onClick={() => setPreviewRoom(room)}
                          className="relative h-12 rounded-lg overflow-hidden group cursor-pointer border border-stone-800 hover:border-amber-400/70 transition-all"
                          title={`Eeg ${photo.label}`}
                        >
                          <img
                            src={photo.url}
                            alt={photo.label}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                          {idx === 3 && (
                            <div className="absolute inset-0 bg-stone-950/65 hover:bg-stone-950/45 transition-colors flex items-center justify-center">
                              <span className="text-[10px] font-extrabold text-white underline decoration-amber-400 underline-offset-2">
                                +{remainingCount} sawir
                              </span>
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  );
                })()}
              </div>

              {/* Room Details */}
              <div className="p-6 space-y-4">
                <div>
                  <h3 className="font-extrabold text-stone-100 text-lg leading-snug">
                    {room.type}
                  </h3>
                  <div className="flex items-center gap-4 text-xs text-stone-400 mt-2">
                    <span className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-amber-400" /> {room.capacity}
                    </span>
                    <span className="flex items-center gap-1">
                      <Maximize2 className="w-3.5 h-3.5 text-amber-400" /> {room.size}
                    </span>
                    <span className="text-stone-300 font-medium">{room.bedType}</span>
                  </div>
                </div>

                {/* Rented Guest ID Card if Occupied */}
                {room.isOccupied && room.apartmentGuestId && (
                  <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Key className="w-3.5 h-3.5 text-amber-400" />
                      <div>
                        <span className="text-[10px] text-stone-400 block">Apartment Guest ID:</span>
                        <span className="text-amber-300 font-mono font-bold">{room.apartmentGuestId}</span>
                      </div>
                    </div>
                    {room.occupiedBy && (
                      <span className="text-[10px] text-stone-300 truncate max-w-[110px] text-right font-medium">
                        {room.occupiedBy}
                      </span>
                    )}
                  </div>
                )}

                {/* Amenities List */}
                <div className="space-y-1.5 pt-2 border-t border-stone-800">
                  <span className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">Apartment Amenities:</span>
                  <div className="grid grid-cols-2 gap-1.5 text-[11px] text-stone-300">
                    <span className="flex items-center gap-1">
                      <CheckCircle className="w-3 h-3 text-amber-400" /> Wi-Fi 500Mbps
                    </span>
                    <span className="flex items-center gap-1">
                      <CheckCircle className="w-3 h-3 text-amber-400" /> 65" 4K Smart TV
                    </span>
                    <span className="flex items-center gap-1">
                      <CheckCircle className="w-3 h-3 text-amber-400" /> AC Climate Control
                    </span>
                    <span className="flex items-center gap-1">
                      <CheckCircle className="w-3 h-3 text-amber-400" /> VIP Jacuzzi Bath
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Pricing & Booking Button */}
            <div className="p-6 pt-0 border-t border-stone-800 flex items-center justify-between gap-2 flex-wrap sm:flex-nowrap">
              <div>
                <span className="text-[10px] text-stone-400 uppercase font-bold block">Nightly Rate</span>
                <span className="font-black text-amber-400 text-xl">${room.pricePerNight}</span>
                <span className="text-[10px] text-stone-500"> / night</span>
              </div>

              <div className="flex items-center gap-2">
                {isAdmin && onEditRoom && (
                  <button
                    type="button"
                    onClick={() => onEditRoom(room)}
                    className="p-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-amber-300 border border-stone-800 hover:border-amber-500/40 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
                    title="Super Admin: Wax ka beddel qolka"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-amber-400" />
                    <span className="hidden sm:inline">Tafatir</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setPreviewRoom(room)}
                  className="px-3 py-2.5 bg-stone-900 hover:bg-stone-800 text-stone-200 hover:text-amber-300 border border-stone-700/80 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
                  title="Eeg dhammaan sawirrada qolka"
                >
                  <Images className="w-3.5 h-3.5 text-amber-400" />
                  <span>Sawirrada</span>
                </button>

                {!room.isOccupied ? (
                  <button
                    id={`book-room-btn-${room.roomNumber}`}
                    onClick={() => onOpenBooking(room)}
                    className="px-4 py-2.5 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-stone-950 font-black text-xs rounded-xl shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Key className="w-4 h-4" />
                    <span>Book Apartment</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    {onOrderRoomService && room.apartmentGuestId && (
                      <button
                        onClick={() => onOrderRoomService(room, room.apartmentGuestId!)}
                        className="px-3.5 py-2.5 bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                        title="Dalbo cunto adigoo isticmaalaya ID-ga qolkaaga"
                      >
                        <Utensils className="w-3.5 h-3.5 text-amber-400" />
                        <span>Dalbo Cunto</span>
                      </button>
                    )}
                    <span className="px-3 py-2 bg-stone-900 text-stone-400 font-bold text-xs rounded-xl border border-stone-800">
                      Kireysan
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Apartment Multi-Photo Bento Gallery Detail Modal */}
      <ApartmentDetailModal
        room={previewRoom}
        onClose={() => setPreviewRoom(null)}
        onOpenBooking={onOpenBooking}
        onOrderRoomService={onOrderRoomService}
      />
    </div>
  );
};
