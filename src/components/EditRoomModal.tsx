import React, { useState, useEffect } from 'react';
import { Room } from '../types';
import { RoomGalleryManager } from './RoomGalleryManager';
import { getRoomGalleryPhotos } from '../data/apartmentGalleryAssets';
import { 
  X, 
  DoorOpen, 
  DollarSign, 
  Building2, 
  BedDouble, 
  Users, 
  Maximize2, 
  Eye, 
  Sparkles, 
  Trash2, 
  Save, 
  Check, 
  AlertTriangle 
} from 'lucide-react';

interface EditRoomModalProps {
  room: Room | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (roomId: string, updatedData: Partial<Room>) => void;
  onDelete?: (roomId: string) => void;
}

const COMMON_AMENITIES = [
  'High-Speed Wi-Fi (500Mbps)',
  'Smart 65" 4K TV (Netflix & YouTube)',
  'Digital Climate AC & Heating',
  'Mini-Bar & Espresso Coffee Maker',
  'VIP Marble Bathroom with Jacuzzi',
  '24/7 Room Service & Concierge',
  'Private Balcony with Sea Breeze',
  'Safety Deposit Box & Keycard Access',
  'Work Desk & Ergonomic Chair',
  'Complimentary Gourmet Breakfast'
];

export const EditRoomModal: React.FC<EditRoomModalProps> = ({
  room,
  isOpen,
  onClose,
  onSave,
  onDelete
}) => {
  if (!isOpen || !room) return null;

  const [type, setType] = useState(room.type);
  const [roomNumber, setRoomNumber] = useState(room.roomNumber);
  const [floor, setFloor] = useState(room.floor);
  const [pricePerNight, setPricePerNight] = useState(room.pricePerNight.toString());
  const [bedType, setBedType] = useState(room.bedType);
  const [capacity, setCapacity] = useState(room.capacity);
  const [size, setSize] = useState(room.size);
  const [view, setView] = useState(room.view);
  const [image, setImage] = useState(room.image);
  const [galleryImages, setGalleryImages] = useState<string[]>(() =>
    getRoomGalleryPhotos(room).map((p) => p.url)
  );
  const [isOccupied, setIsOccupied] = useState(room.isOccupied);
  const [occupiedBy, setOccupiedBy] = useState(room.occupiedBy || '');
  const [guestPhone, setGuestPhone] = useState(room.guestPhone || '');
  const [amenities, setAmenities] = useState<string[]>(room.amenities || []);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    if (room) {
      setType(room.type);
      setRoomNumber(room.roomNumber);
      setFloor(room.floor);
      setPricePerNight(room.pricePerNight.toString());
      setBedType(room.bedType);
      setCapacity(room.capacity);
      setSize(room.size);
      setView(room.view);
      setImage(room.image);
      setGalleryImages(getRoomGalleryPhotos(room).map((p) => p.url));
      setIsOccupied(room.isOccupied);
      setOccupiedBy(room.occupiedBy || '');
      setGuestPhone(room.guestPhone || '');
      setAmenities(room.amenities || []);
      setShowDeleteConfirm(false);
    }
  }, [room]);

  const toggleAmenity = (amenity: string) => {
    if (amenities.includes(amenity)) {
      setAmenities(amenities.filter(a => a !== amenity));
    } else {
      setAmenities([...amenities, amenity]);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = parseFloat(pricePerNight);
    if (!type.trim() || isNaN(priceNum) || priceNum <= 0) {
      return;
    }

    const cleanedGallery = galleryImages.map((u) => u.trim()).filter(Boolean);
    const primaryImage = cleanedGallery[0] || image.trim();

    onSave(room.id, {
      type: type.trim(),
      roomNumber: roomNumber.trim(),
      floor: Number(floor),
      pricePerNight: priceNum,
      bedType: bedType.trim(),
      capacity: capacity.trim(),
      size: size.trim(),
      view: view.trim(),
      image: primaryImage,
      galleryImages: cleanedGallery.length > 0 ? cleanedGallery : [primaryImage],
      isOccupied,
      occupiedBy: isOccupied ? (occupiedBy.trim() || 'Registered Guest') : undefined,
      guestPhone: isOccupied ? guestPhone.trim() : undefined,
      amenities
    });
    onClose();
  };

  const handleDelete = () => {
    if (onDelete) {
      onDelete(room.id);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-950/85 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto">
      <div className="glass-panel border border-amber-500/40 rounded-3xl w-full max-w-3xl bg-stone-950 shadow-2xl overflow-hidden my-6 max-h-[92vh] flex flex-col">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-stone-800/80 bg-gradient-to-r from-stone-950 via-stone-900 to-stone-950 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center shrink-0">
              <DoorOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-black text-stone-100">
                  Tafatirka Qolka #{room.roomNumber}
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 text-[10px] font-black uppercase">
                  Dabaqa {room.floor}
                </span>
              </div>
              <p className="text-xs text-stone-400 mt-0.5">
                Beddel magaca, qiimaha habeenkii, dabaqa, sawirka iyo xogta qolka
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-stone-400 hover:text-stone-200 hover:bg-stone-900 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSave} className="p-4 sm:p-6 space-y-5 overflow-y-auto flex-1">
          {/* Section 1: Core Information (Name & Number) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
                <span>Magaca Qolka / Nooca Suite-ka</span>
                <span className="text-amber-400">*</span>
              </label>
              <input
                type="text"
                required
                value={type}
                onChange={(e) => setType(e.target.value)}
                placeholder="Tusaale: VIP Royal Executive Suite"
                className="w-full bg-stone-900 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs text-stone-100 placeholder:text-stone-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
                <span>Lambarka Qolka</span>
                <span className="text-amber-400">*</span>
              </label>
              <input
                type="text"
                required
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                placeholder="101"
                className="w-full bg-stone-900 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs text-stone-100 font-mono focus:outline-none"
              />
            </div>
          </div>

          {/* Section 2: Price and Floor */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-amber-400" />
                <span>Qiimaha ($ / Habeenkii)</span>
                <span className="text-amber-400">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-2.5 text-stone-400 font-mono text-xs">$</span>
                <input
                  type="number"
                  step="1"
                  min="1"
                  required
                  value={pricePerNight}
                  onChange={(e) => setPricePerNight(e.target.value)}
                  placeholder="120"
                  className="w-full bg-stone-900 border border-stone-700 focus:border-amber-400 rounded-xl pl-8 pr-3.5 py-2.5 text-xs text-amber-300 font-bold font-mono focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-amber-400" />
                <span>Dabaqa (Floor)</span>
              </label>
              <select
                value={floor}
                onChange={(e) => setFloor(Number(e.target.value))}
                className="w-full bg-stone-900 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs text-stone-100 focus:outline-none cursor-pointer"
              >
                {Array.from({ length: 15 }, (_, i) => i + 1).map((fl) => (
                  <option key={fl} value={fl}>
                    Dabaqa #{fl} {fl === 1 ? '(Lobby & Garden)' : fl === 10 ? '(Penthouse)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-amber-400" />
                <span>Xaddiga Martida (Capacity)</span>
              </label>
              <input
                type="text"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                placeholder="2 Guests ama 4 Guests"
                className="w-full bg-stone-900 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs text-stone-100 focus:outline-none"
              />
            </div>
          </div>

          {/* Section 3: Room Specifications */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
                <BedDouble className="w-3.5 h-3.5 text-stone-400" />
                <span>Nooca Sariirta (Bed Type)</span>
              </label>
              <input
                type="text"
                value={bedType}
                onChange={(e) => setBedType(e.target.value)}
                placeholder="1 King Bed + Balcony"
                className="w-full bg-stone-900 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs text-stone-100 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
                <Maximize2 className="w-3.5 h-3.5 text-stone-400" />
                <span>Baaxadda Qolka (Size)</span>
              </label>
              <input
                type="text"
                value={size}
                onChange={(e) => setSize(e.target.value)}
                placeholder="55 m²"
                className="w-full bg-stone-900 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs text-stone-100 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-stone-400" />
                <span>Muuqaalka (View)</span>
              </label>
              <input
                type="text"
                value={view}
                onChange={(e) => setView(e.target.value)}
                placeholder="Lido Beach Ocean View"
                className="w-full bg-stone-900 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs text-stone-100 focus:outline-none"
              />
            </div>
          </div>

          {/* Section 4: Multi-Photo Gallery Manager */}
          <div className="pt-2">
            <RoomGalleryManager
              images={galleryImages}
              onChange={(newList) => {
                setGalleryImages(newList);
                if (newList[0]) {
                  setImage(newList[0]);
                }
              }}
              title="Sawirrada Qolka (Wax ka beddel, ku dar ama ka saar sawirro)"
            />
          </div>

          {/* Section 5: Occupancy Status Toggle */}
          <div className="p-4 rounded-2xl bg-stone-900/80 border border-stone-800 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-stone-200">Xaaladda Qolka (Occupancy Status)</h4>
                <p className="text-[11px] text-stone-400">
                  {isOccupied ? 'Qolkan hadda marti baa deggen' : 'Qolku waa bannaan yahay, diyaar u ah kireysi cusub'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOccupied(!isOccupied)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isOccupied
                    ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                    : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                }`}
              >
                {isOccupied ? 'Deggen (Occupied)' : 'Bannaan (Available)'}
              </button>
            </div>

            {isOccupied && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-stone-800/80 animate-in fade-in duration-200">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-stone-400">Magaca Martida Deggen:</label>
                  <input
                    type="text"
                    value={occupiedBy}
                    onChange={(e) => setOccupiedBy(e.target.value)}
                    placeholder="Magaca Martida"
                    className="w-full bg-stone-950 border border-stone-700 rounded-lg px-3 py-1.5 text-xs text-stone-200 focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-stone-400">Taleefanka Martida:</label>
                  <input
                    type="text"
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    placeholder="+252 61 ..."
                    className="w-full bg-stone-950 border border-stone-700 rounded-lg px-3 py-1.5 text-xs text-stone-200 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Section 6: Amenities Checklist */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Adeegyada & Qalabka Qolka (Amenities)</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto p-2 bg-stone-900/60 rounded-xl border border-stone-800">
              {COMMON_AMENITIES.map((amenity) => {
                const isSelected = amenities.includes(amenity);
                return (
                  <button
                    type="button"
                    key={amenity}
                    onClick={() => toggleAmenity(amenity)}
                    className={`p-2 rounded-lg text-left text-[11px] flex items-center justify-between gap-2 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 font-semibold'
                        : 'bg-stone-950/60 text-stone-400 hover:text-stone-200 border border-transparent'
                    }`}
                  >
                    <span className="truncate">{amenity}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Delete Confirmation Warning (if toggled) */}
          {showDeleteConfirm && (
            <div className="p-4 rounded-2xl bg-red-950/40 border border-red-500/50 space-y-3 animate-in fade-in duration-200">
              <div className="flex items-center gap-2 text-red-400 text-xs font-bold">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Ma hubtaa inaad tirtirto Qolka #{room.roomNumber} ({room.type})?</span>
              </div>
              <p className="text-[11px] text-stone-300">
                Tallaabadan dib looma noqon karo, xogta qolkan gebi ahaanba waa laga saarayaa nidaamka.
              </p>
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(false)}
                  className="px-3 py-1.5 rounded-lg text-xs bg-stone-800 hover:bg-stone-700 text-stone-300 font-bold cursor-pointer"
                >
                  Maya, Jooji
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  className="px-3 py-1.5 rounded-lg text-xs bg-red-600 hover:bg-red-500 text-white font-black flex items-center gap-1.5 cursor-pointer shadow-lg"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Haa, Tirtir Qolka</span>
                </button>
              </div>
            </div>
          )}

          {/* Footer Action Buttons */}
          <div className="pt-3 border-t border-stone-800/80 flex items-center justify-between gap-3 shrink-0">
            {onDelete && !showDeleteConfirm ? (
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(true)}
                className="px-3.5 py-2 rounded-xl text-xs font-bold text-red-400 hover:bg-red-500/20 border border-red-500/30 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Tirtir Qolka</span>
              </button>
            ) : <div />}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-stone-900 hover:bg-stone-800 text-stone-300 border border-stone-800 transition-all cursor-pointer"
              >
                Jooji
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl text-xs font-black bg-gradient-to-r from-amber-500 to-yellow-500 hover:brightness-110 text-stone-950 shadow-lg transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Kaydi Isbeddelka Qolka</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
