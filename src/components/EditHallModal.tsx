import React, { useState, useEffect } from 'react';
import { Hall } from '../types';
import { FoodImageUploader } from './FoodImageUploader';
import { 
  X, 
  Building2, 
  DollarSign, 
  Users, 
  Sparkles, 
  Trash2, 
  Save, 
  AlertTriangle,
  Armchair,
  Check
} from 'lucide-react';

interface EditHallModalProps {
  hall: Hall | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (hallNumber: number, updatedData: Partial<Hall>) => void;
  onDelete?: (hallNumber: number) => void;
}

export const EditHallModal: React.FC<EditHallModalProps> = ({
  hall,
  isOpen,
  onClose,
  onSave,
  onDelete
}) => {
  if (!isOpen || !hall) return null;

  const [name, setName] = useState(hall.name);
  const [theme, setTheme] = useState(hall.theme);
  const [price, setPrice] = useState((hall.price ?? 75).toString());
  const [capacity, setCapacity] = useState(hall.capacity.toString());
  const [image, setImage] = useState(hall.image);
  const [chairs, setChairs] = useState(hall.chairs || []);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    if (hall) {
      setName(hall.name);
      setTheme(hall.theme);
      setPrice((hall.price ?? 75).toString());
      setCapacity(hall.capacity.toString());
      setImage(hall.image);
      setChairs(hall.chairs || []);
      setShowDeleteConfirm(false);
    }
  }, [hall]);

  const toggleChairOccupancy = (chairNumber: number) => {
    setChairs((prev) =>
      prev.map((c) =>
        c.number === chairNumber
          ? {
              ...c,
              isOccupied: !c.isOccupied,
              currentCustomer: !c.isOccupied ? `Guest (Table ${chairNumber})` : undefined
            }
          : c
      )
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = parseFloat(price);
    const capacityNum = parseInt(capacity, 10);

    if (!name.trim() || isNaN(priceNum) || priceNum < 0 || isNaN(capacityNum) || capacityNum <= 0) {
      return;
    }

    // Adjust chairs length if capacity was altered
    let finalChairs = [...chairs];
    if (capacityNum !== chairs.length) {
      finalChairs = Array.from({ length: capacityNum }, (_, i) => {
        const chairNum = i + 1;
        const existing = chairs.find((c) => c.number === chairNum);
        return existing || { number: chairNum, isOccupied: false };
      });
    }

    onSave(hall.number, {
      name: name.trim(),
      theme: theme.trim() || 'Luxury VIP Dining',
      price: priceNum,
      capacity: capacityNum,
      image: image.trim(),
      chairs: finalChairs
    });
    onClose();
  };

  const handleDelete = () => {
    if (onDelete) {
      onDelete(hall.number);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-950/85 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto">
      <div className="glass-panel border border-amber-500/40 rounded-3xl w-full max-w-2xl bg-stone-950 shadow-2xl overflow-hidden my-6 max-h-[92vh] flex flex-col">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-stone-800/80 bg-gradient-to-r from-stone-950 via-stone-900 to-stone-950 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-black text-stone-100">
                  Tafatirka Hoolka #{hall.number}
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 text-[10px] font-black uppercase">
                  {hall.name}
                </span>
              </div>
              <p className="text-xs text-stone-400 mt-0.5">
                Beddel magaca hoolka, qiimaha kireysiga/dalabka, miisaska iyo sawirka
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
          {/* Section 1: Name and Theme */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
                <span>Magaca Hoolka</span>
                <span className="text-amber-400">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Tusaale: Lido Royal Dining Hall"
                className="w-full bg-stone-900 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs text-stone-100 placeholder:text-stone-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
                <span>Mowduuca / Faahfaahinta Hoolka (Theme)</span>
              </label>
              <input
                type="text"
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                placeholder="Tusaale: VIP Banquet Lounge & Ocean Breeze"
                className="w-full bg-stone-900 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs text-stone-100 placeholder:text-stone-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Section 2: Price and Capacity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-amber-400" />
                <span>Qiimaha Boos-celinta / Kirada ($)</span>
                <span className="text-amber-400">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-2.5 text-stone-400 font-mono text-xs">$</span>
                <input
                  type="number"
                  step="1"
                  min="0"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="75"
                  className="w-full bg-stone-900 border border-stone-700 focus:border-amber-400 rounded-xl pl-8 pr-3.5 py-2.5 text-xs text-amber-300 font-bold font-mono focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-amber-400" />
                <span>Tirada Miisaska / Kuraasta (Capacity)</span>
                <span className="text-amber-400">*</span>
              </label>
              <input
                type="number"
                min="1"
                max="100"
                required
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                placeholder="10"
                className="w-full bg-stone-900 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs text-stone-100 font-mono focus:outline-none"
              />
            </div>
          </div>

          {/* Section 3: Image Uploader with File Export/Upload & Presets */}
          <div className="pt-2">
            <FoodImageUploader
              value={image}
              onChange={setImage}
              itemType="hall"
              title="Sawirka Hoolka (File ka soo qaad kombuyutarka/taleefanka ama Link)"
            />
          </div>

          {/* Section 4: Live Chair / Table Status Manager */}
          <div className="p-4 rounded-2xl bg-stone-900/80 border border-stone-800 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-stone-200 flex items-center gap-1.5">
                  <Armchair className="w-3.5 h-3.5 text-amber-400" />
                  <span>Maamulka Miisaska Hoolka ({chairs.length} Miis)</span>
                </h4>
                <p className="text-[11px] text-stone-400">
                  Guji miis kasta si aad u beddesho xaaladdiisa (Bannaan ama Deggen/Reserved).
                </p>
              </div>
              <div className="flex items-center gap-2 text-[10px] font-bold">
                <span className="flex items-center gap-1 text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" /> Bannaan
                </span>
                <span className="flex items-center gap-1 text-amber-400">
                  <span className="w-2 h-2 rounded-full bg-amber-400" /> Deggen
                </span>
              </div>
            </div>

            <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 max-h-36 overflow-y-auto p-2 bg-stone-950/60 rounded-xl border border-stone-800">
              {chairs.map((chair) => (
                <button
                  type="button"
                  key={chair.number}
                  onClick={() => toggleChairOccupancy(chair.number)}
                  className={`p-2 rounded-lg flex flex-col items-center justify-center gap-0.5 text-xs font-bold transition-all cursor-pointer ${
                    chair.isOccupied
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30'
                      : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
                  }`}
                  title={`Miiska #${chair.number}: ${chair.isOccupied ? 'Deggen (Guji si aad u bannaameyso)' : 'Bannaan (Guji si aad u xirto)'}`}
                >
                  <Armchair className="w-3.5 h-3.5" />
                  <span className="text-[10px]">#{chair.number}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Delete Confirmation Warning (if toggled) */}
          {showDeleteConfirm && (
            <div className="p-4 rounded-2xl bg-red-950/40 border border-red-500/50 space-y-3 animate-in fade-in duration-200">
              <div className="flex items-center gap-2 text-red-400 text-xs font-bold">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Ma hubtaa inaad tirtirto Hoolka #{hall.number} ({hall.name})?</span>
              </div>
              <p className="text-[11px] text-stone-300">
                Tallaabadan dib looma noqon karo, xogta hoolkan iyo miisaskiisa gebi ahaanba waa laga saarayaa nidaamka.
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
