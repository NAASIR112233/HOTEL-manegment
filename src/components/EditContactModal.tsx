import React, { useState, useEffect } from 'react';
import { ContactInfo } from '../types';
import { X, MapPin, PhoneCall, Mail, Clock, CheckCircle2, ShieldCheck } from 'lucide-react';

interface EditContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  contactInfo: ContactInfo;
  onSave: (updatedData: Partial<ContactInfo>) => void;
}

export const EditContactModal: React.FC<EditContactModalProps> = ({
  isOpen,
  onClose,
  contactInfo,
  onSave
}) => {
  const [address, setAddress] = useState(contactInfo.address);
  const [phone, setPhone] = useState(contactInfo.phone);
  const [email, setEmail] = useState(contactInfo.email);
  const [operatingHours, setOperatingHours] = useState(contactInfo.operatingHours || '24/7 Furan');
  const [whatsappNumber, setWhatsappNumber] = useState(contactInfo.whatsappNumber || '0638801669');

  useEffect(() => {
    if (contactInfo) {
      setAddress(contactInfo.address);
      setPhone(contactInfo.phone);
      setEmail(contactInfo.email);
      setOperatingHours(contactInfo.operatingHours || '24/7 Furan');
      setWhatsappNumber(contactInfo.whatsappNumber || '0638801669');
    }
  }, [contactInfo, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!address.trim() || !phone.trim() || !email.trim()) {
      alert('Fadlan buuxi dhammaan macluumaadka xiriirka ee muhiimka ah!');
      return;
    }

    onSave({
      address: address.trim(),
      phone: phone.trim(),
      email: email.trim(),
      operatingHours: operatingHours.trim(),
      whatsappNumber: whatsappNumber.trim() || '0638801669'
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-stone-900 border border-amber-500/40 rounded-3xl shadow-2xl p-6 sm:p-8 space-y-6 animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-stone-950 flex items-center justify-center shadow-md">
              <MapPin className="w-5 h-5 text-stone-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-black text-stone-100">
                  Wax Ka Beddel Xogta Xiriirka & Goobta
                </h3>
                <span className="text-[9px] bg-amber-400/20 text-amber-300 font-extrabold px-2 py-0.5 rounded-full border border-amber-400/30 uppercase">
                  Super Admin
                </span>
              </div>
              <p className="text-xs text-stone-400">
                Beddel cinwaanka hotelka, taleefannada, iyo email-ka ka muuqda Footer-ka.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-stone-400 hover:text-stone-100 hover:bg-stone-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Address / Location */}
          <div>
            <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-amber-400" />
              <span>Cinwaanka & Goobta Hotelka (Location) *</span>
            </label>
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="tusaale: Maka Al-Mukarama Avenue & Lido Beach Oceanfront, Mogadishu"
              className="w-full bg-stone-950 border border-stone-700 rounded-xl px-4 py-3 text-stone-100 text-sm focus:outline-none focus:border-amber-400 transition-all placeholder-stone-600"
            />
          </div>

          {/* Phone */}
          <div>
            <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <PhoneCall className="w-3.5 h-3.5 text-amber-400" />
              <span>Taleefannada Xiriirka (Phone Numbers) *</span>
            </label>
            <input
              type="text"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="tusaale: +252 61 555 1122 / +252 63 444 3322"
              className="w-full bg-stone-950 border border-stone-700 rounded-xl px-4 py-3 text-stone-100 text-sm focus:outline-none focus:border-amber-400 transition-all placeholder-stone-600 font-mono"
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-amber-400" />
              <span>Email-ka Rasmiga ah (Email Address) *</span>
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tusaale: info@luxuryhotel.so"
              className="w-full bg-stone-950 border border-stone-700 rounded-xl px-4 py-3 text-stone-100 text-sm focus:outline-none focus:border-amber-400 transition-all placeholder-stone-600"
            />
          </div>

          {/* Operating Hours */}
          <div>
            <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span>Waqtiyada Shaqada (Opening Hours)</span>
            </label>
            <input
              type="text"
              value={operatingHours}
              onChange={(e) => setOperatingHours(e.target.value)}
              placeholder="tusaale: 24/7 Furan (Open All Day & Night)"
              className="w-full bg-stone-950 border border-stone-700 rounded-xl px-4 py-3 text-stone-100 text-sm focus:outline-none focus:border-amber-400 transition-all placeholder-stone-600"
            />
          </div>

          {/* WhatsApp Business Number */}
          <div>
            <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <PhoneCall className="w-3.5 h-3.5 text-emerald-400" />
              <span>Lambarka WhatsApp Business (Apartment Bookings)</span>
            </label>
            <input
              type="text"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="0638801669"
              className="w-full bg-stone-950 border border-stone-700 rounded-xl px-4 py-3 text-stone-100 text-sm focus:outline-none focus:border-emerald-400 transition-all placeholder-stone-600 font-mono"
            />
          </div>

          {/* Live Preview Box */}
          <div className="p-3.5 bg-stone-950 rounded-2xl border border-stone-800 space-y-2">
            <span className="text-[10px] uppercase font-bold text-amber-400 tracking-wider block">
              Muuqaalka Footer-ka (Live Preview):
            </span>
            <div className="space-y-1.5 text-xs text-stone-300">
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span className="line-clamp-2">{address || 'Cinwaanka hotelka...'}</span>
              </div>
              <div className="flex items-center gap-2">
                <PhoneCall className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="font-bold text-stone-200">{phone || '+252 ...'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>{email || 'info@...'}</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-stone-800">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-stone-700 hover:bg-stone-800 text-stone-300 text-xs font-bold transition-all cursor-pointer"
            >
              Ka Noqo
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-stone-950 text-xs font-black rounded-xl shadow-lg shadow-amber-500/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Keydi Isbeddelka</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
