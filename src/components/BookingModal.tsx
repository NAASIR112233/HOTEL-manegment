import React, { useState, useRef, useEffect } from 'react';
import { Room, Order } from '../types';
import { sounds } from '../utils/audio';
import { getHotelWhatsAppNumber, HOTEL_WHATSAPP_BUSINESS_NUMBER } from '../data/hotelData';
import { getRoomGalleryPhotos } from '../data/apartmentGalleryAssets';
import { ApartmentPhotoBentoGrid, ApartmentLightboxModal } from './ApartmentGalleryPreview';
import { 
  Key, 
  X, 
  Calendar, 
  User, 
  Phone, 
  CheckCircle,
  Copy,
  Check,
  Utensils,
  Images
} from 'lucide-react';

interface BookingModalProps {
  room: Room | null;
  onClose: () => void;
  onConfirmBooking: (order: Order, room: Room) => void;
  onWhatsAppBooking?: (order: Order) => void;
  whatsappBusinessNumber?: string;
  onGoToOrderFood?: (room: Room, guestId: string) => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  room,
  onClose,
  onConfirmBooking,
  onWhatsAppBooking,
  whatsappBusinessNumber,
  onGoToOrderFood
}) => {
  const [guestName, setGuestName] = useState('');
  const [phone, setPhone] = useState('');
  const [nights, setNights] = useState<number>(1);
  const [checkInDate, setCheckInDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [specialRequests, setSpecialRequests] = useState('');
  const [whatsappError, setWhatsappError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [bookingConfirmation, setBookingConfirmation] = useState<{
    guestId: string;
    guestName: string;
    roomNumber: string;
    roomType: string;
    room: Room;
  } | null>(null);

  const whatsappOrderIdRef = useRef<string>('');

  useEffect(() => {
    if (room) {
      whatsappOrderIdRef.current = `WA-${room.roomNumber}-${Math.floor(100 + Math.random() * 900)}`;
    }
  }, [room?.id]);

  if (!room) return null;

  const galleryPhotos = getRoomGalleryPhotos(room);
  const totalCost = room.pricePerNight * nights;
  const displayBusinessNumber = whatsappBusinessNumber?.trim() || HOTEL_WHATSAPP_BUSINESS_NUMBER;

  const buildWhatsAppMessage = () => {
    const stayLabel = `${nights} ${nights === 1 ? 'Night' : 'Nights'}`;
    const requestsText = specialRequests.trim() || 'None';
    return [
      '*Hotel Apartment Reservation Request*',
      '',
      `*Guest Name:* ${guestName.trim()}`,
      `*Phone Number:* ${phone.trim()}`,
      `*Selected Room:* ${room.type} (Room #${room.roomNumber} - ${room.view})`,
      `*Check-in Date:* ${checkInDate || 'Not specified'}`,
      `*Length of Stay:* ${stayLabel}`,
      `*Total Price:* $${totalCost}.00`,
      `*Special Requests:* ${requestsText}`,
    ].join('\n');
  };

  const whatsappNumber = getHotelWhatsAppNumber(displayBusinessNumber);
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(buildWhatsAppMessage())}`;

  const handleWhatsAppClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!guestName.trim() || !phone.trim()) {
      e.preventDefault();
      setWhatsappError('Please enter your full name and phone number before sending via WhatsApp.');
      return;
    }
    setWhatsappError(null);

    if (onWhatsAppBooking) {
      const waId = whatsappOrderIdRef.current || `WA-${room.roomNumber}-${Math.floor(100 + Math.random() * 900)}`;
      whatsappOrderIdRef.current = waId;
      const bookingTax = Number((totalCost * 0.05).toFixed(2));
      const waOrder: Order = {
        id: waId,
        receiptNumber: `RCP-${Math.floor(100 + Math.random() * 900)}`,
        type: 'apartment',
        bookingChannel: 'whatsapp',
        whatsappBusinessNumber: displayBusinessNumber,
        checkInDate,
        nights,
        details: `WhatsApp Apartment Request: ${room.type} (Room #${room.roomNumber})`,
        customerName: guestName.trim(),
        phone: phone.trim(),
        roomNumber: room.roomNumber,
        floorNumber: room.floor,
        itemsSummary: `WhatsApp Booking: ${room.type} (${nights} ${nights === 1 ? 'Night' : 'Nights'}, Check-in: ${checkInDate})`,
        items: [
          {
            name: `${room.type} (WhatsApp Request)`,
            qty: nights,
            price: room.pricePerNight
          }
        ],
        subtotal: totalCost,
        tax: bookingTax,
        deliveryFee: 0,
        total: totalCost,
        status: 'New',
        createdAt: 'Just now',
        timestamp: Date.now(),
        notes: specialRequests.trim()
          ? `WhatsApp (${displayBusinessNumber}) • ${specialRequests.trim()}`
          : `Sent via WhatsApp to ${displayBusinessNumber}`
      };
      onWhatsAppBooking(waOrder);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName || !phone) {
      alert("Fadlan geli Magacaaga iyo Lambarka Taleefanka!");
      return;
    }

    const apartmentGuestId = `APT-${room.roomNumber}-G${Math.floor(100 + Math.random() * 900)}`;

    const bookingTax = Number((totalCost * 0.05).toFixed(2));
    const bookingOrder: Order = {
      id: `BK-${Math.floor(1000 + Math.random() * 9000)}`,
      receiptNumber: `RCP-${Math.floor(100 + Math.random() * 900)}`,
      type: 'apartment',
      bookingChannel: 'web',
      checkInDate,
      nights,
      details: `Apartment Reservation: ${room.type} (ID: ${apartmentGuestId})`,
      customerName: guestName,
      phone: phone,
      roomNumber: room.roomNumber,
      floorNumber: room.floor,
      apartmentGuestId: apartmentGuestId,
      itemsSummary: `Reservation: ${room.type} (${nights} ${nights === 1 ? 'Night' : 'Nights'}, Check-in: ${checkInDate})`,
      items: [
        {
          name: room.type,
          qty: nights,
          price: room.pricePerNight
        }
      ],
      subtotal: totalCost,
      tax: bookingTax,
      deliveryFee: 0,
      total: totalCost,
      status: 'New',
      createdAt: 'Just now',
      timestamp: Date.now(),
      notes: specialRequests || undefined
    };

    sounds.playSuccessChord();
    const updatedRoom: Room = {
      ...room,
      isOccupied: true,
      occupiedBy: guestName,
      apartmentGuestId: apartmentGuestId,
      guestPhone: phone,
      checkInDate: checkInDate
    };

    onConfirmBooking(bookingOrder, updatedRoom);
    setBookingConfirmation({
      guestId: apartmentGuestId,
      guestName,
      roomNumber: room.roomNumber,
      roomType: room.type,
      room: updatedRoom
    });
  };

  const handleCopyId = () => {
    if (bookingConfirmation) {
      navigator.clipboard?.writeText(bookingConfirmation.guestId);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    }
  };

  // If booking is completed, show the official Apartment ID Confirmation Screen
  if (bookingConfirmation) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-950/90 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto">
        <div className="glass-panel rounded-3xl max-w-lg w-full p-4 sm:p-8 space-y-5 border-2 border-amber-400 shadow-2xl relative animate-in zoom-in-95 duration-200 text-center max-h-[92vh] overflow-y-auto my-auto">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-stone-400 hover:text-white p-2 rounded-xl hover:bg-stone-800 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-stone-950 flex items-center justify-center mx-auto shadow-xl shadow-amber-500/30">
            <Key className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-black uppercase tracking-wider border border-emerald-500/30 inline-block">
              Boos-qabsashadu Waa Guuleysatay
            </span>
            <h2 className="text-2xl font-black text-stone-100">
              Hambalyo! Apartment-kaaga Waa La Xaqiijiyay
            </h2>
            <p className="text-xs text-stone-300">
              Waxaa laguu diyaariyay qolkaaga iyo lambarka aqoonsiga gaarka ah ee adeegyada hotelka.
            </p>
          </div>

          {/* APARTMENT GUEST ID CARD */}
          <div className="p-5 rounded-2xl bg-stone-900 border-2 border-amber-400/80 shadow-lg text-left space-y-3 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-full blur-xl pointer-events-none" />
            
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                Aqoonsigaaga Apartment-ka (Guest ID):
              </span>
              <button
                type="button"
                onClick={handleCopyId}
                className="px-2.5 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer"
              >
                {copiedId ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-amber-400" />}
                <span>{copiedId ? 'Waa La Koobiyay' : 'Koobiyeey ID'}</span>
              </button>
            </div>

            <div className="text-2xl sm:text-3xl font-black text-amber-300 tracking-wider font-mono">
              {bookingConfirmation.guestId}
            </div>

            <div className="pt-2 border-t border-stone-800 grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-stone-400 block text-[10px] uppercase font-bold">Martida (Guest):</span>
                <span className="font-bold text-stone-100">{bookingConfirmation.guestName}</span>
              </div>
              <div>
                <span className="text-stone-400 block text-[10px] uppercase font-bold">Qolka / Dabaqa:</span>
                <span className="font-bold text-stone-100">Qolka #{bookingConfirmation.roomNumber}</span>
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs text-left">
            📌 <strong>Xusuusin Muhiim ah:</strong> Markaad cuntada ama cabitaanka ka dalbanayso nidaamka hotelka (Room Service), waxaad isticmaali doontaa ID-gan <strong>{bookingConfirmation.guestId}</strong> si toos ah loogu aqoonsado qolkaaga loona keeno dalabkaaga.
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 bg-stone-900 hover:bg-stone-800 text-stone-300 font-bold text-xs rounded-xl border border-stone-800 transition-all cursor-pointer"
            >
              Fahmay, Xir Daaqadda
            </button>
            {onGoToOrderFood && (
              <button
                type="button"
                onClick={() => {
                  onGoToOrderFood(bookingConfirmation.room, bookingConfirmation.guestId);
                  onClose();
                }}
                className="flex-1 py-3 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 text-stone-950 font-black text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Utensils className="w-4 h-4" />
                <span>Hadda Dalbo Cunto (Room Service)</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-stone-950/85 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto">
        <div className="glass-panel rounded-3xl max-w-2xl w-full p-4 sm:p-6 space-y-4 border border-amber-500/40 relative shadow-2xl animate-in zoom-in-95 duration-200 max-h-[92vh] max-h-[94dvh] overflow-y-auto my-auto">
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-stone-400 hover:text-amber-400 p-2 rounded-xl hover:bg-stone-800 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Modal Header */}
          <div className="flex items-center space-x-3.5 border-b border-stone-800 pb-3.5 pr-10">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center text-xl font-bold shadow-md shrink-0">
              <Key className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-black text-stone-100 truncate">
                Book {room.type}
              </h2>
              <p className="text-xs text-amber-400 font-semibold truncate">
                Qolka #{room.roomNumber} · {room.view} · {room.size}
              </p>
            </div>
          </div>

          {/* Multi-Photo Apartment Gallery (1 Main + 2 Stacked + 5 Thumbnails) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] text-stone-400 px-0.5">
              <span className="font-bold uppercase tracking-wider text-stone-300 flex items-center gap-1.5">
                <Images className="w-3.5 h-3.5 text-amber-400" />
                Sawirrada Qolka & Dhismaha ({galleryPhotos.length} Photos)
              </span>
              <button
                type="button"
                onClick={() => setLightboxIndex(0)}
                className="text-amber-400 hover:text-amber-300 font-bold cursor-pointer"
              >
                Weyneey Sawirrada →
              </button>
            </div>
            <ApartmentPhotoBentoGrid
              photos={galleryPhotos}
              variant="compact"
              onSelectPhoto={(index) => setLightboxIndex(index)}
            />
          </div>

          {/* Room Brief Summary Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 bg-stone-900/90 rounded-2xl border border-stone-800 text-xs">
            <div className="space-y-0.5">
              <p className="text-stone-300 font-bold">{room.bedType} · {room.capacity}</p>
              <p className="text-stone-400">{room.view} · {room.size}</p>
            </div>
            <div className="text-right">
              <span className="text-amber-400 font-black text-base">${room.pricePerNight}</span>
              <span className="text-stone-400 text-[11px]"> / night</span>
            </div>
          </div>

        {/* Booking Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-stone-400 mb-1 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-amber-400" />
              <span>Guest Full Name *</span>
            </label>
            <input
              type="text"
              required
              value={guestName}
              onChange={(e) => {
                setGuestName(e.target.value);
                if (whatsappError) setWhatsappError(null);
              }}
              placeholder="Enter your full name"
              className="w-full bg-stone-900 border border-stone-700 rounded-xl px-4 py-2.5 text-stone-100 text-xs sm:text-sm focus:outline-none focus:border-amber-500 transition-all placeholder-stone-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-stone-400 mb-1 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-amber-400" />
                <span>Phone Number *</span>
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (whatsappError) setWhatsappError(null);
                }}
                placeholder="+252 61 555 1234"
                className="w-full bg-stone-900 border border-stone-700 rounded-xl px-4 py-2.5 text-stone-100 text-xs sm:text-sm focus:outline-none focus:border-amber-500 transition-all placeholder-stone-600"
              />
            </div>

            <div className="min-w-0">
              <label className="block text-xs font-bold uppercase text-stone-400 mb-1 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-amber-400" />
                <span>Check-in Date</span>
              </label>
              <input
                type="date"
                value={checkInDate}
                onChange={(e) => setCheckInDate(e.target.value)}
                className="w-full min-w-0 bg-stone-900 border border-stone-700 rounded-xl px-4 py-2.5 text-stone-100 text-xs sm:text-sm focus:outline-none focus:border-amber-500 transition-all [color-scheme:dark]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-stone-400 mb-1">
              Length of Stay (Nights) *
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {[1, 2, 3, 5, 7, 14].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setNights(n)}
                  className={`py-2 px-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer text-center ${
                    nights === n
                      ? 'bg-amber-500 text-stone-950 border-amber-400 font-black'
                      : 'bg-stone-900 text-stone-300 border-stone-700 hover:bg-stone-800'
                  }`}
                >
                  {n} {n === 1 ? 'Night' : 'Nights'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-stone-400 mb-1">
              Special Inquiries & Preferences (Optional)
            </label>
            <textarea
              rows={2}
              value={specialRequests}
              onChange={(e) => setSpecialRequests(e.target.value)}
              placeholder="e.g., In-room breakfast request, late check-in, extra pillows..."
              className="w-full bg-stone-900 border border-stone-700 rounded-xl px-4 py-2 text-stone-100 text-xs focus:outline-none focus:border-amber-500 transition-all placeholder-stone-600"
            />
          </div>

          {/* Pricing Total Breakdown */}
          <div className="p-4 bg-stone-900/90 rounded-2xl border border-stone-800 flex justify-between items-center text-xs sm:text-sm">
            <div>
              <span className="text-stone-400 block">Total Reservation ({nights} {nights === 1 ? 'Night' : 'Nights'}):</span>
              <span className="text-stone-300 font-bold">${room.pricePerNight} x {nights} {nights === 1 ? 'night' : 'nights'}</span>
            </div>
            <span className="font-black text-amber-400 text-xl">${totalCost}.00</span>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            id="confirm-booking-submit-btn"
            className="w-full py-4 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-stone-950 font-black rounded-2xl shadow-xl shadow-amber-500/20 text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer hover:scale-[1.01] transition-all"
          >
            <CheckCircle className="w-4 h-4" />
            <span>Confirm Apartment Reservation (${totalCost}.00)</span>
          </button>

          {whatsappError && (
            <p
              role="alert"
              className="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-xl px-3.5 py-2.5 text-center font-medium"
            >
              {whatsappError}
            </p>
          )}

          {/* Send Booking via WhatsApp Button */}
          <a
            id="send-booking-whatsapp-btn"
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
            <span>Send Booking via WhatsApp</span>
          </a>
        </form>
      </div>
    </div>

      <ApartmentLightboxModal
        isOpen={lightboxIndex !== null}
        photos={galleryPhotos}
        initialIndex={lightboxIndex ?? 0}
        roomTitle={`${room.type} — Qolka #${room.roomNumber}`}
        onClose={() => setLightboxIndex(null)}
      />
    </>
  );
};
