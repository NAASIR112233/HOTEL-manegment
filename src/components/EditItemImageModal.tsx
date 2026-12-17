import React, { useState, useEffect } from 'react';
import { MenuItem } from '../types';
import { FoodImageUploader } from './FoodImageUploader';
import { X, Check, Utensils, Coffee } from 'lucide-react';
import { sounds } from '../utils/audio';

interface EditItemImageModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: MenuItem | null;
  onSaveImage: (itemId: number, newImageUrl: string) => void;
  showToast: (title: string, desc: string) => void;
}

export const EditItemImageModal: React.FC<EditItemImageModalProps> = ({
  isOpen,
  onClose,
  item,
  onSaveImage,
  showToast
}) => {
  if (!isOpen || !item) return null;

  const [imageUrl, setImageUrl] = useState<string>(item.image);

  useEffect(() => {
    if (item) {
      setImageUrl(item.image);
    }
  }, [item]);

  const handleSave = () => {
    if (!imageUrl) {
      alert("Fadlan soo xulo ama soo geli sawirka cuntada!");
      return;
    }
    onSaveImage(item.id, imageUrl);
    sounds.playSuccessChord();
    showToast(
      "Sawirka Waa La Beddelay!",
      `Sawirka "${item.name}" si guul leh ayaa loogu cusbooneysiiyay liiska cuntada.`
    );
    onClose();
  };

  const isDrink = item.category === 'drinks';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="glass-panel w-full max-w-lg rounded-3xl p-6 border border-amber-500/40 shadow-2xl max-h-[90vh] overflow-y-auto space-y-4 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl text-stone-400 hover:text-white hover:bg-stone-800 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center">
            {isDrink ? <Coffee className="w-5 h-5" /> : <Utensils className="w-5 h-5" />}
          </div>
          <div>
            <h3 className="text-lg font-black text-stone-100">
              Beddel Sawirka: {item.name}
            </h3>
            <p className="text-xs text-stone-400">
              Ka soo qaado sawir cusub qalabkaaga (File Upload) ama internet-ka (External URL)
            </p>
          </div>
        </div>

        <FoodImageUploader
          value={imageUrl}
          onChange={setImageUrl}
          itemType={isDrink ? 'drink' : 'food'}
          title={`Sawirka Cusub ee ${item.name}`}
        />

        <div className="pt-2 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-stone-900 text-stone-300 hover:text-white text-xs font-bold cursor-pointer"
          >
            Ka Noqo
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!imageUrl}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 text-stone-950 text-xs font-black shadow-lg cursor-pointer flex items-center gap-1.5"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            <span>Kaydi Sawirka Cusub</span>
          </button>
        </div>
      </div>
    </div>
  );
};
