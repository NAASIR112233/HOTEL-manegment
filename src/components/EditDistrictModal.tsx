import React, { useState, useEffect } from 'react';
import { DeliveryDistrict } from '../types';
import { X, MapPin, DollarSign, Clock, CheckCircle2, Edit3, Trash2 } from 'lucide-react';

interface EditDistrictModalProps {
  district: DeliveryDistrict | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateDistrict: (districtId: string, updatedData: Partial<DeliveryDistrict>) => void;
  onDeleteDistrict?: (districtId: string) => void;
}

export const EditDistrictModal: React.FC<EditDistrictModalProps> = ({
  district,
  isOpen,
  onClose,
  onUpdateDistrict,
  onDeleteDistrict
}) => {
  const [name, setName] = useState('');
  const [subDistricts, setSubDistricts] = useState('');
  const [fee, setFee] = useState<number>(2.0);
  const [estimatedMinutes, setEstimatedMinutes] = useState('20-30 min');
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (district) {
      setName(district.name);
      setSubDistricts(district.subDistricts);
      setFee(district.fee);
      setEstimatedMinutes(district.estimatedMinutes || '20-30 min');
      setIsActive(district.isActive);
    }
  }, [district]);

  if (!isOpen || !district) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('Fadlan geli magaca degmada!');
      return;
    }

    onUpdateDistrict(district.id, {
      name: name.trim(),
      subDistricts: subDistricts.trim(),
      fee: Number(fee) || 2.0,
      estimatedMinutes: estimatedMinutes.trim() || '20-30 min',
      isActive
    });

    onClose();
  };

  const handleDelete = () => {
    if (onDeleteDistrict && window.confirm(`Ma hubtaa inaad tirtirto degmada "${district.name}"?`)) {
      onDeleteDistrict(district.id);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-stone-900 border border-amber-500/40 rounded-3xl shadow-2xl p-6 sm:p-8 space-y-6 animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <Edit3 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black text-stone-100 flex items-center gap-2">
                <span>Wax Ka Beddel Degmada</span>
                <span className="text-[10px] bg-amber-400/20 text-amber-300 font-extrabold px-2 py-0.5 rounded-full border border-amber-400/30 uppercase">
                  Super Admin
                </span>
              </h3>
              <p className="text-xs text-stone-400">
                Cusbooneysii magaca, lacagta gaarsiinta, ama xaafadaha degmadan.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-stone-400 hover:text-stone-100 hover:bg-stone-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1">
              Magaca Degmada *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-stone-950 border border-stone-700 rounded-xl px-4 py-3 text-stone-100 text-sm focus:outline-none focus:border-amber-400 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1">
              Xaafadaha / Goobaha Caanka ah (Sub-districts)
            </label>
            <input
              type="text"
              value={subDistricts}
              onChange={(e) => setSubDistricts(e.target.value)}
              className="w-full bg-stone-950 border border-stone-700 rounded-xl px-4 py-3 text-stone-100 text-sm focus:outline-none focus:border-amber-400 transition-all"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1 flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5 text-amber-400" />
                <span>Lacagta Gaarsiinta (Fee $) *</span>
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                required
                value={fee}
                onChange={(e) => setFee(parseFloat(e.target.value) || 0)}
                className="w-full bg-stone-950 border border-stone-700 rounded-xl px-4 py-3 text-stone-100 text-sm focus:outline-none focus:border-amber-400 font-bold transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                <span>Waqtiga Gaarsiinta</span>
              </label>
              <input
                type="text"
                value={estimatedMinutes}
                onChange={(e) => setEstimatedMinutes(e.target.value)}
                className="w-full bg-stone-950 border border-stone-700 rounded-xl px-4 py-3 text-stone-100 text-sm focus:outline-none focus:border-amber-400 transition-all"
              />
            </div>
          </div>

          {/* Active status */}
          <div className="pt-2 flex items-center justify-between p-3.5 bg-stone-950 rounded-xl border border-stone-800">
            <div>
              <span className="text-xs font-bold text-stone-200 block">Xaaladda Gaarsiinta</span>
              <span className="text-[11px] text-stone-400">
                {isActive ? 'Degmadan waa la dalban karaa' : 'Gaarsiinta degmadan hadda waa la xiray'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsActive(!isActive)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                isActive
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                  : 'bg-red-500/20 text-red-400 border border-red-500/40'
              }`}
            >
              {isActive ? '✓ Firfircoon (Active)' : '✗ Joogsan (Inactive)'}
            </button>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-4 border-t border-stone-800">
            {onDeleteDistrict ? (
              <button
                type="button"
                onClick={handleDelete}
                className="px-4 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Tirtir Degmada</span>
              </button>
            ) : <div />}

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl border border-stone-700 hover:bg-stone-800 text-stone-300 text-xs font-bold transition-all"
              >
                Ka Noqo
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-stone-950 text-xs font-black rounded-xl shadow-lg shadow-amber-500/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Cusbooneysii Degmada</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
