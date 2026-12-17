import React, { useState, useEffect } from 'react';
import { WeddingHall } from '../types';
import { FoodImageUploader } from './FoodImageUploader';
import { 
  X, 
  Sparkles, 
  DollarSign, 
  Users, 
  Trash2, 
  Save, 
  AlertTriangle,
  Heart,
  Check,
  Calendar,
  Phone
} from 'lucide-react';

interface EditWeddingHallModalProps {
  weddingHall: WeddingHall | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (weddingHallId: string, updatedData: Partial<WeddingHall>) => void;
  onDelete?: (weddingHallId: string) => void;
}

const COMMON_WEDDING_AMENITIES = [
  'VIP Bridal Suite & Private Dressing Room',
  '4K LED Giant Catwalk Screen & Stage',
  'VIP Red Carpet Entry & Golden Chairs',
  'Surround DJ & Live Audio Acoustic System',
  'Luxury Fresh Flower Arch & Table Decor',
  'Valet Parking for 150 Vehicles',
  'Dedicated 24/7 Backup Sound Generator',
  'Panoramic Ocean View Glass Walls',
  'Full HD Multi-Angle Live Camera Streaming',
  'Dedicated VIP Dining & Buffet Lounge',
  'Fiber-Optic Constellation Star Ceiling',
  'Laser & Moving Head Intelligent Lighting'
];

export const EditWeddingHallModal: React.FC<EditWeddingHallModalProps> = ({
  weddingHall,
  isOpen,
  onClose,
  onSave,
  onDelete
}) => {
  if (!isOpen || !weddingHall) return null;

  const [name, setName] = useState(weddingHall.name);
  const [theme, setTheme] = useState(weddingHall.theme);
  const [pricePerEvent, setPricePerEvent] = useState(weddingHall.pricePerEvent.toString());
  const [capacityGuests, setCapacityGuests] = useState(weddingHall.capacityGuests.toString());
  const [image, setImage] = useState(weddingHall.image);
  const [description, setDescription] = useState(weddingHall.description);
  const [isBooked, setIsBooked] = useState(!!weddingHall.isBooked);
  const [bookedBy, setBookedBy] = useState(weddingHall.bookedBy || '');
  const [bookingDate, setBookingDate] = useState(weddingHall.bookingDate || '');
  const [bookingPhone, setBookingPhone] = useState(weddingHall.bookingPhone || '');
  const [amenities, setAmenities] = useState<string[]>(weddingHall.amenities || []);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    if (weddingHall) {
      setName(weddingHall.name);
      setTheme(weddingHall.theme);
      setPricePerEvent(weddingHall.pricePerEvent.toString());
      setCapacityGuests(weddingHall.capacityGuests.toString());
      setImage(weddingHall.image);
      setDescription(weddingHall.description);
      setIsBooked(!!weddingHall.isBooked);
      setBookedBy(weddingHall.bookedBy || '');
      setBookingDate(weddingHall.bookingDate || '');
      setBookingPhone(weddingHall.bookingPhone || '');
      setAmenities(weddingHall.amenities || []);
      setShowDeleteConfirm(false);
    }
  }, [weddingHall]);

  const toggleAmenity = (amenity: string) => {
    if (amenities.includes(amenity)) {
      setAmenities(amenities.filter((a) => a !== amenity));
    } else {
      setAmenities([...amenities, amenity]);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = parseFloat(pricePerEvent);
    const capNum = parseInt(capacityGuests, 10);

    if (!name.trim() || isNaN(priceNum) || priceNum <= 0 || isNaN(capNum) || capNum <= 0) {
      return;
    }

    onSave(weddingHall.id, {
      name: name.trim(),
      theme: theme.trim() || 'Royal Wedding Celebration',
      pricePerEvent: priceNum,
      capacityGuests: capNum,
      image: image.trim(),
      description: description.trim(),
      isBooked,
      bookedBy: isBooked ? (bookedBy.trim() || 'Reserved Family') : undefined,
      bookingDate: isBooked ? bookingDate : undefined,
      bookingPhone: isBooked ? bookingPhone.trim() : undefined,
      amenities
    });
    onClose();
  };

  const handleDelete = () => {
    if (onDelete) {
      onDelete(weddingHall.id);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-950/85 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto">
      <div className="glass-panel border-2 border-amber-500/40 rounded-3xl w-full max-w-2xl bg-stone-950 shadow-2xl overflow-hidden my-6 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-stone-800 bg-gradient-to-r from-stone-950 via-stone-900 to-stone-950 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-black text-stone-100">
                  Tafatirka Hoolka Arooska #{weddingHall.number}
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 text-[10px] font-black uppercase">
                  Wedding Hall 💍
                </span>
              </div>
              <p className="text-xs text-stone-400 mt-0.5">
                Beddel magaca hoolka, qiimaha munaasabadda, tirada martida, sawirka iyo adeegyada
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

        {/* Body */}
        <form onSubmit={handleSave} className="p-4 sm:p-6 space-y-5 overflow-y-auto flex-1">
          {/* Section 1: Name and Theme */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
                <span>Magaca Hoolka Arooska:</span>
                <span className="text-amber-400">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Tusaale: Crystal Royal Wedding Ballroom"
                className="w-full bg-stone-900 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs text-stone-100 placeholder:text-stone-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
                <span>Theme-ka & Mowduuca Hoolka:</span>
              </label>
              <input
                type="text"
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                placeholder="Tusaale: Luxury Gold Chandeliers & LED Stage"
                className="w-full bg-stone-900 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs text-stone-100 placeholder:text-stone-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Section 2: Price and Capacity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-amber-400" />
                <span>Qiimaha Munaasabadda ($ USD):</span>
                <span className="text-amber-400">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-2.5 text-stone-400 font-mono text-xs">$</span>
                <input
                  type="number"
                  step="50"
                  min="100"
                  required
                  value={pricePerEvent}
                  onChange={(e) => setPricePerEvent(e.target.value)}
                  placeholder="2500"
                  className="w-full bg-stone-900 border border-stone-700 focus:border-amber-400 rounded-xl pl-8 pr-3.5 py-2.5 text-xs text-amber-300 font-bold font-mono focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-amber-400" />
                <span>Xaddiga Martida (Guest Capacity):</span>
                <span className="text-amber-400">*</span>
              </label>
              <input
                type="number"
                min="50"
                max="5000"
                required
                value={capacityGuests}
                onChange={(e) => setCapacityGuests(e.target.value)}
                placeholder="1000"
                className="w-full bg-stone-900 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs text-stone-100 font-mono focus:outline-none"
              />
            </div>
          </div>

          {/* Section 3: Description */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-300">
              Faahfaahinta Hoolka Arooska:
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Qor sharaxaad ku saabsan hoolka iyo waxyaabaha uu ku fiican yahay..."
              className="w-full bg-stone-900 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2 text-xs text-stone-100 placeholder:text-stone-500 focus:outline-none"
            />
          </div>

          {/* Section 4: Image Uploader with File Export & Presets */}
          <div className="pt-2">
            <FoodImageUploader
              value={image}
              onChange={setImage}
              itemType="wedding"
              title="Sawirka Hoolka Arooska (File ka soo qaad kombuyutarka/taleefanka ama Link)"
            />
          </div>

          {/* Section 5: Booking / Occupancy Status */}
          <div className="p-4 rounded-2xl bg-stone-900/80 border border-stone-800 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-stone-200 flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-amber-400" />
                  <span>Xaaladda Boos-Qabsashada (Booking Status)</span>
                </h4>
                <p className="text-[11px] text-stone-400">
                  {isBooked ? 'Hoolkan hadda waa la ballansaday (Booked)' : 'Hoolku waa bannaan yahay, diyaar u ah aroos cusub'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsBooked(!isBooked)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isBooked
                    ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                    : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                }`}
              >
                {isBooked ? 'Ballansan (Booked)' : 'Bannaan (Available)'}
              </button>
            </div>

            {isBooked && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-stone-800/80 animate-in fade-in duration-200">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-stone-400">Magaca Qoyska / Arooska:</label>
                  <input
                    type="text"
                    value={bookedBy}
                    onChange={(e) => setBookedBy(e.target.value)}
                    placeholder="Qoyska Reer Cali"
                    className="w-full bg-stone-950 border border-stone-700 rounded-lg px-3 py-1.5 text-xs text-stone-200 focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-stone-400">Taariikhda Arooska:</label>
                  <input
                    type="date"
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-700 rounded-lg px-3 py-1.5 text-xs text-stone-200 focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-stone-400">Telefoonka:</label>
                  <input
                    type="text"
                    value={bookingPhone}
                    onChange={(e) => setBookingPhone(e.target.value)}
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
              <span>Adeegyada Hoolka Arooska (Wedding Amenities & Services):</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto p-2 bg-stone-900/60 rounded-xl border border-stone-800">
              {COMMON_WEDDING_AMENITIES.map((amenity) => {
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

          {/* Delete Warning */}
          {showDeleteConfirm && (
            <div className="p-4 rounded-2xl bg-red-950/40 border border-red-500/50 space-y-3 animate-in fade-in duration-200">
              <div className="flex items-center gap-2 text-red-400 text-xs font-bold">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Ma hubtaa inaad tirtirto Hoolka Arooska #{weddingHall.number} ({weddingHall.name})?</span>
              </div>
              <p className="text-[11px] text-stone-300">
                Tallaabadan dib looma noqon karo, xogta hoolkan arooska gebi ahaanba waa laga saarayaa nidaamka.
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
                  <span>Haa, Tirtir Hoolka</span>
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
                <span>Tirtir Hoolka</span>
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
                <span>Kaydi Isbeddelka Hoolka</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
