import React, { useState } from 'react';
import { 
  X, 
  UserPlus, 
  Upload, 
  Camera, 
  Check, 
  Phone, 
  Clock, 
  Briefcase, 
  ShieldCheck 
} from 'lucide-react';
import { sounds } from '../utils/audio';

interface AddWaiterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddNewWaiter: (waiterData: {
    name: string;
    role: string;
    avatar: string;
    activeShift: string;
    phone: string;
  }) => void;
  showToast: (title: string, desc: string) => void;
}

export const WAITER_AVATAR_PRESETS = [
  { label: 'Hospitality 1', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80' },
  { label: 'Hospitality 2', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80' },
  { label: 'Hospitality 3', url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80' },
  { label: 'Hospitality 4', url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80' },
  { label: 'Hospitality 5', url: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=400&q=80' },
  { label: 'Hospitality 6', url: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=400&q=80' },
];

export const AddWaiterModal: React.FC<AddWaiterModalProps> = ({
  isOpen,
  onClose,
  onAddNewWaiter,
  showToast
}) => {
  const [waiterName, setWaiterName] = useState('');
  const [waiterRole, setWaiterRole] = useState('Senior Waiter & Hospitality Lead');
  const [waiterShift, setWaiterShift] = useState('Shift-ka Subaxnimo (06:00 AM - 02:00 PM)');
  const [waiterPhone, setWaiterPhone] = useState('+252 61 500 1122');
  const [waiterAvatar, setWaiterAvatar] = useState(WAITER_AVATAR_PRESETS[0].url);

  if (!isOpen) return null;

  const handleImageFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = 480;
          canvas.height = 480;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            const minSide = Math.min(img.width, img.height);
            const startX = (img.width - minSide) / 2;
            const startY = (img.height - minSide) / 2;
            ctx.drawImage(img, startX, startY, minSide, minSide, 0, 0, 480, 480);
            setWaiterAvatar(canvas.toDataURL('image/jpeg', 0.88));
          } else {
            setWaiterAvatar(event.target?.result as string);
          }
        } catch {
          setWaiterAvatar(event.target?.result as string);
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!waiterName.trim()) {
      showToast("Fadlan Geli Magaca", "Magaca waiter-ka cusub waa khasab.");
      return;
    }

    onAddNewWaiter({
      name: waiterName.trim(),
      role: waiterRole.trim() || 'Senior Waiter & Hospitality Lead',
      avatar: waiterAvatar.trim() || WAITER_AVATAR_PRESETS[0].url,
      activeShift: waiterShift.trim(),
      phone: waiterPhone.trim() || '+252 61 000 0000'
    });

    sounds.playAddChime();
    setWaiterName('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/85 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto">
      <div className="glass-panel rounded-3xl max-w-lg w-full p-6 sm:p-7 space-y-5 border-2 border-amber-500/50 shadow-2xl relative my-8">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-stone-400 hover:text-white p-2 rounded-xl hover:bg-stone-800 transition-all cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 border-b border-stone-800 pb-3">
          <div className="w-11 h-11 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center">
            <UserPlus className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-black text-stone-100 flex items-center gap-2">
              <span>Ku Dar Waiter Cusub (Add Waiter)</span>
            </h3>
            <p className="text-xs text-stone-400">
              Super Admin wuxuu toos nidaamka ugu dari karaa shaqaale iyo waiters cusub.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-stone-300 mb-1">
              Magaca Buuxa ee Waiter-ka *:
            </label>
            <input
              type="text"
              required
              placeholder="Tusaale: Maxamed Cali Guuleed"
              value={waiterName}
              onChange={(e) => setWaiterName(e.target.value)}
              className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3.5 py-2.5 text-xs text-stone-100 placeholder-stone-600 focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-stone-300 mb-1 flex items-center gap-1">
                <Briefcase className="w-3.5 h-3.5 text-amber-400" />
                <span>Doorka / Xilka (Role):</span>
              </label>
              <select
                value={waiterRole}
                onChange={(e) => setWaiterRole(e.target.value)}
                className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3 py-2 text-xs text-stone-100 focus:outline-none focus:border-amber-400"
              >
                <option value="Senior Waiter & Hospitality Lead">Senior Waiter & Hospitality Lead</option>
                <option value="VIP Table & Banquet Specialist">VIP Table & Banquet Specialist</option>
                <option value="Fast Dining & Beverage Server">Fast Dining & Beverage Server</option>
                <option value="Somali Cuisine & Host Specialist">Somali Cuisine & Host Specialist</option>
                <option value="Night Shift Hospitality Attendant">Night Shift Hospitality Attendant</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-300 mb-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                <span>Shift-ka Shaqada:</span>
              </label>
              <select
                value={waiterShift}
                onChange={(e) => setWaiterShift(e.target.value)}
                className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3 py-2 text-xs text-stone-100 focus:outline-none focus:border-amber-400"
              >
                <option value="Shift-ka Subaxnimo (06:00 AM - 02:00 PM)">Shift-ka Subaxnimo (06:00 AM - 02:00 PM)</option>
                <option value="Shift-ka Galabnimo (02:00 PM - 10:00 PM)">Shift-ka Galabnimo (02:00 PM - 10:00 PM)</option>
                <option value="Shift-ka Habeenkii (10:00 PM - 06:00 AM)">Shift-ka Habeenkii (10:00 PM - 06:00 AM)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-300 mb-1 flex items-center gap-1">
              <Phone className="w-3.5 h-3.5 text-amber-400" />
              <span>Telefoonka Xiriirka:</span>
            </label>
            <input
              type="text"
              placeholder="+252 61 7894561"
              value={waiterPhone}
              onChange={(e) => setWaiterPhone(e.target.value)}
              className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3 py-2 text-xs text-stone-100 placeholder-stone-600 focus:outline-none focus:border-amber-400"
            />
          </div>

          {/* Photo Selection and Upload */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-stone-300">
              Sawirka Profile-ka (Ka Soo Qaad Mobile/Laptop ama Dooro):
            </label>

            <div className="flex items-center gap-3 p-3 rounded-2xl bg-stone-950 border border-stone-800">
              <img
                src={waiterAvatar}
                alt="Preview"
                className="w-14 h-14 rounded-xl object-cover border-2 border-amber-400 shadow-md"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = WAITER_AVATAR_PRESETS[0].url;
                }}
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-stone-200 truncate">{waiterName || 'Magaca Waiter-ka'}</p>
                <p className="text-[11px] text-amber-400 truncate">{waiterRole}</p>
                <p className="text-[10px] text-stone-400">Sawirkan ayaa loo isticmaali doonaa profile-ka nidaamka.</p>
              </div>
            </div>

            {/* Upload Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <label className="flex items-center justify-center gap-2 p-2.5 border border-dashed border-stone-700 hover:border-amber-400/80 rounded-xl bg-stone-900/50 hover:bg-stone-900 text-xs font-bold text-stone-300 hover:text-amber-300 transition-all cursor-pointer">
                <Upload className="w-4 h-4 text-amber-400" />
                <span>📁 Faylasha Laptop/Mobile</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleImageFile(file);
                  }}
                />
              </label>

              <label className="flex items-center justify-center gap-2 p-2.5 border border-dashed border-stone-700 hover:border-amber-400/80 rounded-xl bg-stone-900/50 hover:bg-stone-900 text-xs font-bold text-stone-300 hover:text-amber-300 transition-all cursor-pointer">
                <Camera className="w-4 h-4 text-amber-400" />
                <span>📷 Ka Qaad Sawir (Camera)</span>
                <input
                  type="file"
                  accept="image/*"
                  capture="user"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleImageFile(file);
                  }}
                />
              </label>
            </div>

            {/* Presets */}
            <div>
              <p className="text-[11px] text-stone-400 mb-1.5 font-medium">Ama dooro sawir diyaar ah:</p>
              <div className="grid grid-cols-6 gap-2">
                {WAITER_AVATAR_PRESETS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setWaiterAvatar(preset.url)}
                    className={`relative rounded-xl overflow-hidden aspect-square border-2 transition-all cursor-pointer ${
                      waiterAvatar === preset.url
                        ? 'border-amber-400 ring-2 ring-amber-400/50 scale-105'
                        : 'border-stone-800 hover:border-stone-600'
                    }`}
                  >
                    <img src={preset.url} alt={preset.label} className="w-full h-full object-cover" />
                    {waiterAvatar === preset.url && (
                      <div className="absolute inset-0 bg-amber-500/30 flex items-center justify-center">
                        <Check className="w-3.5 h-3.5 text-stone-950 bg-amber-400 rounded-full p-0.5" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <input
                type="text"
                placeholder="Ama geli link sawir online ah (https://...)"
                value={waiterAvatar}
                onChange={(e) => setWaiterAvatar(e.target.value)}
                className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3 py-1.5 text-[11px] text-stone-300 placeholder-stone-600 focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>
              Markaad diiwaangeliso shaqaalaha cusub, u tag qaybta <strong>Magaca &amp; Shift ID Shaqaalaha</strong> si aad ugu samayso Shift ID u gaar ah.
            </span>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2 border-t border-stone-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-stone-900 text-stone-300 hover:text-white text-xs font-bold cursor-pointer"
            >
              Ka Noqo
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 text-stone-950 text-xs font-black shadow-lg cursor-pointer flex items-center gap-1.5"
            >
              <UserPlus className="w-4 h-4" />
              <span>Diiwaangeli Waiter Cusub</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
