import React, { useState, useEffect, useRef } from 'react';
import { WeddingHall, Order } from '../types';
import { sounds } from '../utils/audio';
import { getHotelWhatsAppNumber, HOTEL_WHATSAPP_BUSINESS_NUMBER } from '../data/hotelData';
import { 
  X, 
  Sparkles, 
  Calendar, 
  User, 
  Phone, 
  Users, 
  Heart,
  ChevronDown,
  PartyPopper
} from 'lucide-react';

interface WeddingModalProps {
  weddingHall: WeddingHall | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirmBooking: (bookingOrder: Order, bookedHall: WeddingHall) => void;
  onWhatsAppBooking?: (whatsappOrder: Order) => void;
  whatsappBusinessNumber?: string;
  initialEventType?: 'wedding' | 'regular';
}

export const WeddingModal: React.FC<WeddingModalProps> = ({
  weddingHall,
  isOpen,
  onClose,
  onConfirmBooking,
  onWhatsAppBooking,
  whatsappBusinessNumber,
  initialEventType = 'wedding'
}) => {
  const [eventType, setEventType] = useState<'wedding' | 'regular'>(initialEventType);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [weddingDate, setWeddingDate] = useState('');
  const [expectedGuests, setExpectedGuests] = useState(
    weddingHall ? weddingHall.capacityGuests.toString() : '500'
  );
  const [selectedPackage, setSelectedPackage] = useState<'standard' | 'royal' | 'presidential'>('royal');
  const [notes, setNotes] = useState('');
  const [whatsappError, setWhatsappError] = useState<string | null>(null);
  const whatsappOrderIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setEventType(initialEventType);
      setWhatsappError(null);
      whatsappOrderIdRef.current = null;
      if (weddingHall) {
        setExpectedGuests(weddingHall.capacityGuests.toString());
      }
    }
  }, [isOpen, initialEventType, weddingHall]);

  if (!isOpen || !weddingHall) return null;

  const isRegularEvent = eventType === 'regular';
  const eventLabel = isRegularEvent ? 'Xaflad Caadi ah' : 'Aroos';
  const packageLabel =
    selectedPackage === 'presidential'
      ? 'Presidential'
      : selectedPackage === 'royal'
        ? isRegularEvent
          ? 'Celebration VIP'
          : 'Royal VIP'
        : 'Standard';

  // Package addons
  const packagePriceDelta = selectedPackage === 'presidential' ? 500 : selectedPackage === 'royal' ? 250 : 0;
  const totalPrice = weddingHall.pricePerEvent + packagePriceDelta;

  const displayBusinessNumber = whatsappBusinessNumber?.trim() || HOTEL_WHATSAPP_BUSINESS_NUMBER;

  const buildWhatsAppMessage = () => {
    const requestsText = notes.trim() || 'Ma jiraan';
    return [
      isRegularEvent
        ? '*Codsi Boos-Qabsi Hoolka Xafladaha*'
        : '*Codsi Boos-Qabsi Hoolka Arooska*',
      '',
      `*Nooca Munaasabadda:* ${eventLabel}`,
      `*Hoolka:* ${weddingHall.name} (Hoolka #${weddingHall.number})`,
      `*Magaca:* ${customerName.trim()}`,
      `*Telefoonka:* ${phone.trim()}`,
      `*Taariikhda:* ${weddingDate || 'Lama cayimin'}`,
      `*Tirada Martida:* ${expectedGuests || weddingHall.capacityGuests} qof`,
      `*Xidhmada (Package):* ${packageLabel}`,
      `*Wadarta Qiimaha:* $${totalPrice.toFixed(2)}`,
      `*Faahfaahin / Codsiyo:* ${requestsText}`,
    ].join('\n');
  };

  const whatsappNumber = getHotelWhatsAppNumber(displayBusinessNumber);
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(buildWhatsAppMessage())}`;

  const handleWhatsAppClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!customerName.trim() || !phone.trim() || !weddingDate) {
      e.preventDefault();
      setWhatsappError(
        'Fadlan geli magaca, lambarka telefoonka, iyo taariikhda munaasabadda ka hor intaadan ku dirin WhatsApp.'
      );
      return;
    }
    setWhatsappError(null);

    if (onWhatsAppBooking) {
      const waId =
        whatsappOrderIdRef.current ||
        `WA-${isRegularEvent ? 'EVT' : 'WED'}-${weddingHall.number}-${Math.floor(100 + Math.random() * 900)}`;
      whatsappOrderIdRef.current = waId;
      const weddingTax = Number((totalPrice * 0.05).toFixed(2));

      const waOrder: Order = {
        id: waId,
        receiptNumber: `RCP-${Math.floor(100 + Math.random() * 900)}`,
        type: 'wedding',
        bookingChannel: 'whatsapp',
        whatsappBusinessNumber: displayBusinessNumber,
        details: isRegularEvent
          ? `WhatsApp Xaflad: ${weddingHall.name} (Hoolka #${weddingHall.number}) - ${weddingDate}`
          : `WhatsApp Aroos: ${weddingHall.name} (Hoolka #${weddingHall.number}) - ${weddingDate}`,
        customerName: customerName.trim(),
        phone: phone.trim(),
        weddingDate,
        weddingHallNumber: weddingHall.number,
        eventType,
        expectedGuests: Number(expectedGuests) || weddingHall.capacityGuests,
        weddingPackage: selectedPackage,
        itemsSummary: `WhatsApp ${eventLabel}: ${weddingHall.name} (${packageLabel}, ${expectedGuests} Marti)`,
        items: [
          {
            name: isRegularEvent
              ? `Kirada Hoolka Xafladaha (WhatsApp) - ${weddingHall.name} (${weddingDate})`
              : `Kirada Hoolka Arooska (WhatsApp) - ${weddingHall.name} (${weddingDate})`,
            qty: 1,
            price: weddingHall.pricePerEvent
          },
          ...(packagePriceDelta > 0
            ? [
                {
                  name: isRegularEvent
                    ? `VIP ${selectedPackage.toUpperCase()} Event Setup Package`
                    : `VIP ${selectedPackage.toUpperCase()} Wedding Setup Package`,
                  qty: 1,
                  price: packagePriceDelta
                }
              ]
            : [])
        ],
        subtotal: totalPrice,
        tax: weddingTax,
        deliveryFee: 0,
        total: totalPrice,
        status: 'New',
        createdAt: 'Hadda (Just now)',
        timestamp: Date.now(),
        notes: notes.trim()
          ? `WhatsApp (${displayBusinessNumber}) • Nooca: ${eventLabel}. Martida: ${expectedGuests} qof. Codsi: ${notes.trim()}`
          : `WhatsApp (${displayBusinessNumber}) • Nooca: ${eventLabel}. Martida: ${expectedGuests} qof.`
      };
      onWhatsAppBooking(waOrder);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !weddingDate) {
      return;
    }

    const orderId = `${isRegularEvent ? 'EVT' : 'WED'}-${Math.floor(100 + Math.random() * 900)}`;
    const weddingTax = Number((totalPrice * 0.05).toFixed(2));

    const newOrder: Order = {
      id: orderId,
      receiptNumber: `RCP-${Math.floor(100 + Math.random() * 900)}`,
      type: 'wedding',
      bookingChannel: 'web',
      details: isRegularEvent
        ? `${weddingHall.name} - Xaflad Caadi ah (Hoolka #${weddingHall.number}) - ${weddingDate}`
        : `${weddingHall.name} (Hoolka #${weddingHall.number}) - ${weddingDate}`,
      customerName: customerName.trim(),
      phone: phone.trim(),
      weddingDate,
      weddingHallNumber: weddingHall.number,
      eventType,
      expectedGuests: Number(expectedGuests) || weddingHall.capacityGuests,
      weddingPackage: selectedPackage,
      itemsSummary: `${eventLabel}: ${weddingHall.name} (${selectedPackage.toUpperCase()} Package, ${expectedGuests} Marti)`,
      items: [
        {
          name: isRegularEvent
            ? `Kirada Hoolka Xafladaha Caadiga ah - ${weddingHall.name} (${weddingDate})`
            : `Kirada ${weddingHall.name} (${weddingDate})`,
          qty: 1,
          price: weddingHall.pricePerEvent
        },
        ...(packagePriceDelta > 0 ? [{
          name: isRegularEvent
            ? `VIP ${selectedPackage.toUpperCase()} Event Setup Package`
            : `VIP ${selectedPackage.toUpperCase()} Wedding Setup Package`,
          qty: 1,
          price: packagePriceDelta
        }] : [])
      ],
      subtotal: totalPrice,
      tax: weddingTax,
      deliveryFee: 0,
      total: totalPrice,
      status: 'New',
      createdAt: 'Hadda (Just now)',
      timestamp: Date.now(),
      notes: notes.trim()
        ? `Nooca: ${eventLabel}. Martida: ${expectedGuests} qof. Codsi: ${notes.trim()}`
        : `Nooca: ${eventLabel}. Martida: ${expectedGuests} qof.`
    };

    const updatedHall: WeddingHall = {
      ...weddingHall,
      isBooked: true,
      bookedBy: customerName.trim(),
      bookingDate: weddingDate,
      bookingPhone: phone.trim(),
      bookedEventType: eventType
    };

    sounds.playOrderBell();
    onConfirmBooking(newOrder, updatedHall);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-950/85 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto">
      <div className="glass-panel border-2 border-amber-500/50 rounded-3xl w-full max-w-2xl bg-stone-950 shadow-2xl overflow-hidden my-6 max-h-[92vh] flex flex-col relative">
        {/* Glow backdrop */}
        <div className="absolute -top-16 -right-16 w-48 h-48 bg-amber-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-stone-800 bg-gradient-to-r from-stone-950 via-stone-900 to-stone-950 flex items-center justify-between shrink-0 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-300 p-0.5 shadow-lg shadow-amber-500/30 shrink-0">
              <div className="w-full h-full bg-stone-950 rounded-[14px] flex items-center justify-center text-amber-400">
                {isRegularEvent ? <PartyPopper className="w-6 h-6" /> : <Sparkles className="w-6 h-6" />}
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base sm:text-lg font-black text-stone-100 flex items-center gap-1.5">
                  <span>
                    {isRegularEvent
                      ? 'Boos Qabso Hoolka Xafladaha Caadiga ah'
                      : 'Boos Qabso Hoolka Arooska'}
                  </span>
                  <span className="text-sm">{isRegularEvent ? '🎉' : '💍'}</span>
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-stone-950 font-black text-[10px] uppercase shadow">
                  Hoolka #{weddingHall.number}
                </span>
              </div>
              <p className="text-xs text-amber-400/90 font-medium mt-0.5">
                {weddingHall.name} • {weddingHall.capacityGuests} Marti
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-stone-400 hover:text-stone-200 hover:bg-stone-900 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-5 overflow-y-auto flex-1 relative z-10">
          {/* Hall Brief Banner */}
          <div className="relative rounded-2xl overflow-hidden border border-stone-800 h-32 sm:h-36">
            <img
              src={weddingHall.image}
              alt={weddingHall.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/60 to-transparent" />
            <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
              <div>
                <p className="text-xs text-amber-300 font-bold">{weddingHall.theme}</p>
                <p className="text-[11px] text-stone-300 line-clamp-1">{weddingHall.description}</p>
              </div>
              <div className="text-right shrink-0">
                <span className="text-[10px] text-stone-400 uppercase font-bold block">Qiimaha Bilowga</span>
                <span className="text-lg font-black text-amber-400 font-mono">${weddingHall.pricePerEvent}</span>
              </div>
            </div>
          </div>

          {/* Event Type Dropdown: Wedding Hall vs Regular Parties Hall */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Dooro Nooca Hoolka / Munaasabadda (Event Type):</span>
              <span className="text-amber-400">*</span>
            </label>
            <div className="relative">
              <select
                id="wedding-event-type-dropdown"
                value={eventType}
                onChange={(e) => setEventType(e.target.value as 'wedding' | 'regular')}
                className="w-full appearance-none bg-stone-900 border border-amber-500/45 focus:border-amber-400 rounded-xl px-3.5 py-2.5 pr-10 text-xs font-bold text-stone-100 focus:outline-none cursor-pointer transition-colors"
              >
                <option value="wedding">Hoolka Arooska (Wedding Ceremony 💍)</option>
                <option value="regular">Hoolka Xafladaha Caadiga ah (Aan Aroos Ahayn / Regular Parties 🎉)</option>
              </select>
              <ChevronDown className="w-4 h-4 text-amber-400 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Form Fields: Customer Names and Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-amber-400" />
                <span>
                  {isRegularEvent
                    ? 'Magaca Qofka / Qoyska / Ururka:'
                    : 'Magaca Arooska & Aroosadda / Qoyska:'}
                </span>
                <span className="text-amber-400">*</span>
              </label>
              <input
                type="text"
                required
                placeholder={
                  isRegularEvent
                    ? 'Tusaale: Axmed Cali (Xafladda Dhalashada / Qalin-jebinta)'
                    : 'Tusaale: Maxamed & Xaliimo (Qoyska Reer Cali)'
                }
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full bg-stone-900 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs text-stone-100 placeholder:text-stone-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-amber-400" />
                <span>Telefoonka Xiriirka:</span>
                <span className="text-amber-400">*</span>
              </label>
              <input
                type="tel"
                required
                placeholder="+252 61 500 1234"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-stone-900 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs text-stone-100 placeholder:text-stone-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Date of Event & Expected Guests */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5 min-w-0">
              <label className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-amber-400" />
                <span>
                  {isRegularEvent
                    ? 'Taariikhda Xafladda (Event Date):'
                    : 'Taariikhda Munaasabadda (Wedding Date):'}
                </span>
                <span className="text-amber-400">*</span>
              </label>
              <input
                type="date"
                required
                value={weddingDate}
                onChange={(e) => setWeddingDate(e.target.value)}
                className="w-full min-w-0 bg-stone-900 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs text-stone-100 focus:outline-none cursor-pointer [color-scheme:dark]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-amber-400" />
                <span>Tirada Martida la Filayo:</span>
              </label>
              <input
                type="number"
                min="100"
                max={weddingHall.capacityGuests + 200}
                value={expectedGuests}
                onChange={(e) => setExpectedGuests(e.target.value)}
                placeholder="500"
                className="w-full bg-stone-900 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs text-stone-100 focus:outline-none font-mono"
              />
            </div>
          </div>

          {/* Package Selection */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>
                {isRegularEvent
                  ? 'Xidhmada Adeegga (Event Package):'
                  : 'Xidhmada Adeegga (Wedding Package):'}
              </span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setSelectedPackage('standard')}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                  selectedPackage === 'standard'
                    ? 'border-amber-400 bg-amber-500/15 ring-1 ring-amber-400'
                    : 'border-stone-800 bg-stone-900/60 hover:border-stone-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-black text-stone-200">Standard</span>
                  <span className="text-[11px] font-mono text-amber-400">+$0</span>
                </div>
                <p className="text-[10px] text-stone-400 leading-relaxed">
                  Hoolka, Kuraasta Chiavari, Nalal &amp; Cod DJ caadi ah.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setSelectedPackage('royal')}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer relative ${
                  selectedPackage === 'royal'
                    ? 'border-amber-400 bg-amber-500/20 ring-2 ring-amber-400 shadow-md'
                    : 'border-stone-800 bg-stone-900/60 hover:border-stone-700'
                }`}
              >
                <span className="absolute -top-2 right-2 px-1.5 py-0.2 rounded-full bg-amber-500 text-stone-950 font-black text-[8px] uppercase">
                  Ugu Caansan
                </span>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-black text-amber-300">
                    {isRegularEvent ? 'Celebration VIP' : 'Royal VIP'}
                  </span>
                  <span className="text-[11px] font-mono text-amber-400">+$250</span>
                </div>
                <p className="text-[10px] text-stone-400 leading-relaxed">
                  {isRegularEvent
                    ? 'Qurxinta Masraxa, 4K LED Screen, Qol VIP & Valet.'
                    : 'Stage ubax dabiici ah, 4K LED Screen, Bridal Suite & Valet.'}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setSelectedPackage('presidential')}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                  selectedPackage === 'presidential'
                    ? 'border-amber-400 bg-amber-500/20 ring-1 ring-amber-400 shadow-md'
                    : 'border-stone-800 bg-stone-900/60 hover:border-stone-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-black text-amber-400">Presidential</span>
                  <span className="text-[11px] font-mono text-amber-400">+$500</span>
                </div>
                <p className="text-[10px] text-stone-400 leading-relaxed">
                  Awood buuxda, Drone Video 4K, Roogga Cas & Qado Sharaf VIP.
                </p>
              </button>
            </div>
          </div>

          {/* Notes & Special Requests */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-300">
              Codsiyo Gaar ah ama Faahfaahin:
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={
                isRegularEvent
                  ? 'Qor nooca xafladda caadiga ah (Dhalasho, Qalin-jebin, Kulan Qoys, Shir) iyo codsiyada gaarka ah...'
                  : 'Qor waxyaabaha gaarka ah ee aad doonayso in arooska loogu diyaariyo (sida heesaha, qurxinta gaarka ah, iwm)...'
              }
              className="w-full bg-stone-900 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2 text-xs text-stone-100 placeholder:text-stone-500 focus:outline-none"
            />
          </div>

          {/* Pricing Summary Box */}
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between">
            <div>
              <span className="text-xs text-stone-300 font-bold block">Wadarta Guud ee Kirada:</span>
              <span className="text-[11px] text-amber-300">
                Waxaa ku jira hoolka oo buuxa + {selectedPackage.toUpperCase()} Package
              </span>
            </div>
            <div className="text-right">
              <span className="text-2xl font-black text-amber-400 font-mono">
                ${totalPrice}
              </span>
              <span className="text-[10px] text-stone-400 block font-medium">USD / Munaasabadda</span>
            </div>
          </div>

          {/* Two Booking Options matching Apartment Modal */}
          <div className="space-y-3 pt-1">
            {/* Option 1: Direct Confirmation (Lands in Admin & Firebase) */}
            <button
              type="submit"
              id="confirm-wedding-booking-btn"
              className="w-full py-4 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-stone-950 font-black rounded-2xl shadow-xl shadow-amber-500/20 text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer hover:scale-[1.01] transition-all"
            >
              {isRegularEvent ? (
                <PartyPopper className="w-4 h-4 text-stone-950" />
              ) : (
                <Heart className="w-4 h-4 fill-stone-950" />
              )}
              <span>
                {isRegularEvent
                  ? `Xaqiiji Boos-Qabsashada Xafladda ($${totalPrice}.00)`
                  : `Xaqiiji Boos-Qabsashada Hoolka ($${totalPrice}.00)`}
              </span>
            </button>

            {whatsappError && (
              <p
                role="alert"
                className="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-xl px-3.5 py-2.5 text-center font-medium"
              >
                {whatsappError}
              </p>
            )}

            {/* Option 2: Send & Chat via WhatsApp (also logs inquiry to Admin & Firebase) */}
            <a
              id="send-wedding-whatsapp-btn"
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleWhatsAppClick}
              className="w-full py-3.5 sm:py-4 px-4 bg-gradient-to-r from-[#1fa855] to-[#128C7E] hover:from-[#25D366] hover:to-[#16a34a] border border-[#25D366]/40 text-white font-black rounded-2xl shadow-xl shadow-[#25D366]/15 text-xs sm:text-sm flex items-center justify-center gap-2.5 cursor-pointer hover:scale-[1.01] active:scale-[0.99] transition-all"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 32 32"
                className="w-5 h-5 fill-current shrink-0"
              >
                <path d="M16.004 2.667C8.64 2.667 2.67 8.637 2.67 16c0 2.352.616 4.648 1.787 6.672L2.667 29.333l6.826-1.79A13.28 13.28 0 0 0 16.004 29.333C23.368 29.333 29.337 23.363 29.337 16S23.368 2.667 16.004 2.667zm0 24.442c-2.054 0-4.066-.552-5.821-1.594l-.418-.248-4.05 1.062 1.081-3.949-.272-.433a11.08 11.08 0 0 1-1.698-5.947c0-6.128 4.985-11.113 11.113-11.113 2.968 0 5.758 1.157 7.857 3.257a11.04 11.04 0 0 1 3.256 7.856c0 6.128-4.985 11.113-11.048 11.109zm6.096-8.327c-.334-.167-1.977-.976-2.283-1.088-.306-.111-.529-.167-.751.167-.223.334-.863 1.088-1.058 1.311-.195.223-.39.251-.724.084-.334-.167-1.41-.52-2.686-1.658-.993-.886-1.663-1.98-1.858-2.314-.195-.334-.021-.515.146-.681.15-.15.334-.39.501-.585.167-.195.223-.334.334-.557.111-.223.056-.418-.028-.585-.084-.167-.751-1.812-1.03-2.481-.271-.651-.547-.563-.751-.573-.194-.01-.417-.012-.64-.012s-.585.084-.891.418c-.306.334-1.169 1.143-1.169 2.787s1.197 3.233 1.364 3.456c.167.223 2.355 3.597 5.706 5.044.797.344 1.419.55 1.904.704.8.254 1.528.218 2.104.132.642-.096 1.977-.808 2.256-1.589.278-.781.278-1.45.195-1.589-.084-.139-.306-.223-.64-.39z" />
              </svg>
              <span>Ku Dir &amp; Kala Hadal WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-400 hover:text-stone-200 text-xs font-bold transition-all cursor-pointer"
            >
              Jooji
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
