import React, { useState, useEffect } from 'react';
import { CartItem, Order, OrderType, Room, DeliveryDistrict } from '../types';
import { SOMALI_DISTRICTS, INITIAL_DELIVERY_DISTRICTS, generateHalls } from '../data/hotelData';
import { sounds } from '../utils/audio';
import { 
  X, 
  Trash2, 
  Plus, 
  Minus, 
  ShoppingBag, 
  Building2, 
  DoorOpen, 
  Truck, 
  Send,
  Key,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  rooms?: Room[];
  districts?: DeliveryDistrict[];
  onUpdateQuantity: (id: number, delta: number) => void;
  onRemoveItem: (id: number) => void;
  onClearCart?: () => void;
  onPlaceOrder: (order: Order) => void;
  initialHallNumber?: number;
  initialChairNumber?: number;
  initialOrderType?: OrderType;
  initialApartmentGuestId?: string;
  initialRoomNumber?: string;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cartItems,
  rooms = [],
  districts = INITIAL_DELIVERY_DISTRICTS,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onPlaceOrder,
  initialHallNumber = 1,
  initialChairNumber = 1,
  initialOrderType,
  initialApartmentGuestId = '',
  initialRoomNumber = '101'
}) => {
  const [orderType, setOrderType] = useState<OrderType>(initialOrderType || 'hall');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  
  // Specific inputs by type
  const [hallNumber, setHallNumber] = useState<number>(initialHallNumber);
  const [chairNumber, setChairNumber] = useState<number>(initialChairNumber);
  const [roomNumber, setRoomNumber] = useState<string>(initialRoomNumber);
  const [apartmentGuestId, setApartmentGuestId] = useState<string>(initialApartmentGuestId);
  const [district, setDistrict] = useState<string>(
    districts[0] ? `${districts[0].name} (${districts[0].subDistricts})` : SOMALI_DISTRICTS[0]
  );
  const [address, setAddress] = useState<string>('');
  const [specialNotes, setSpecialNotes] = useState<string>('');

  useEffect(() => {
    if (districts.length > 0 && !district) {
      setDistrict(`${districts[0].name} (${districts[0].subDistricts})`);
    }
  }, [districts]);

  useEffect(() => {
    if (initialHallNumber) setHallNumber(initialHallNumber);
    if (initialChairNumber) setChairNumber(initialChairNumber);
    if (initialOrderType) setOrderType(initialOrderType);
    if (initialApartmentGuestId) setApartmentGuestId(initialApartmentGuestId);
    if (initialRoomNumber) setRoomNumber(initialRoomNumber);
  }, [initialHallNumber, initialChairNumber, initialOrderType, initialApartmentGuestId, initialRoomNumber]);

  // Find if entered Apartment Guest ID matches any rented room
  const matchedRoom = rooms.find(
    r => r.apartmentGuestId && r.apartmentGuestId.toLowerCase() === apartmentGuestId.trim().toLowerCase()
  );

  // Auto-fill customer info if matched
  useEffect(() => {
    if (matchedRoom) {
      if (matchedRoom.occupiedBy && !customerName) {
        setCustomerName(matchedRoom.occupiedBy);
      }
      if (matchedRoom.guestPhone && !phone) {
        setPhone(matchedRoom.guestPhone);
      }
      if (matchedRoom.roomNumber) {
        setRoomNumber(matchedRoom.roomNumber);
      }
    }
  }, [matchedRoom]);

  if (!isOpen) return null;

  const currentDistrictObj = districts.find(
    d => `${d.name} (${d.subDistricts})` === district || d.name === district
  ) || districts[0];
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const tax = Number((subtotal * 0.05).toFixed(2));
  const deliveryFee = orderType === 'delivery' ? (currentDistrictObj ? currentDistrictObj.fee : 2.00) : 0.00;
  const total = Number((subtotal + tax + deliveryFee).toFixed(2));

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) return;

    if (!customerName || !phone) {
      alert("Fadlan geli Magacaaga iyo Lambarka Taleefanka!");
      return;
    }

    let detailsStr = '';
    if (orderType === 'hall') {
      detailsStr = `Hoolka Cuntada ${hallNumber} - Miiska / Kursiga ${chairNumber}`;
    } else if (orderType === 'apartment') {
      if (!apartmentGuestId.trim()) {
        alert("Fadlan geli ID-gaaga Apartment-ka (Apartment Guest ID) si cuntada loogu keeno qolkaaga!");
        return;
      }
      const actualRoom = matchedRoom ? matchedRoom.roomNumber : roomNumber;
      detailsStr = `Room Service - Apartment ID: ${apartmentGuestId.trim().toUpperCase()} (Qolka #${actualRoom}${matchedRoom ? ` - ${matchedRoom.type}` : ''})`;
    } else {
      if (!address) {
        alert("Fadlan qor cinwaankaaga gaarka ah!");
        return;
      }
      detailsStr = `Gaarsiin: ${district} - ${address}`;
    }

    const orderId = `ORD-${Math.floor(100 + Math.random() * 900)}`;

    const newOrder: Order = {
      id: orderId,
      receiptNumber: `RCP-${Math.floor(100 + Math.random() * 900)}`,
      type: orderType,
      details: detailsStr,
      customerName: customerName,
      phone: phone,
      address: orderType === 'delivery' ? `${district} - ${address}` : undefined,
      hallNumber: orderType === 'hall' ? hallNumber : undefined,
      chairNumber: orderType === 'hall' ? chairNumber : undefined,
      roomNumber: orderType === 'apartment' ? (matchedRoom ? matchedRoom.roomNumber : roomNumber) : undefined,
      apartmentGuestId: orderType === 'apartment' ? apartmentGuestId.trim().toUpperCase() : undefined,
      itemsSummary: cartItems.map(i => `${i.qty}x ${i.name}`).join(', '),
      items: cartItems.map(i => ({ name: i.name, qty: i.qty, price: i.price })),
      subtotal: subtotal,
      tax: tax,
      deliveryFee: deliveryFee,
      total: total,
      status: 'New',
      createdAt: 'Hadda / Just now',
      timestamp: Date.now(),
      notes: specialNotes || undefined
    };

    sounds.playOrderBell();
    onPlaceOrder(newOrder);
    if (onClearCart) onClearCart();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div 
        onClick={onClose}
        className="absolute inset-0 bg-stone-950/80 backdrop-blur-sm transition-opacity duration-300"
      />

      <div className="fixed inset-y-0 right-0 w-full max-w-full sm:max-w-md bg-stone-950 border-l border-amber-500/30 text-stone-100 shadow-2xl flex flex-col justify-between h-[100dvh] overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-stone-800 flex items-center justify-between bg-stone-900/60 shrink-0">
          <div className="flex items-center space-x-2.5 min-w-0">
            <div className="p-2 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 shrink-0">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black text-stone-100 truncate">Gaarigaaga Dalabka</h2>
              <p className="text-[11px] sm:text-xs text-stone-400 truncate">
                {cartItems.length} {cartItems.length === 1 ? 'shay ayaa ku jira' : 'waxyaabood ayaa ku jira'}
              </p>
            </div>
          </div>

          <button
            id="close-cart-btn"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] p-2 rounded-xl text-stone-400 hover:text-stone-100 hover:bg-stone-800 transition-colors cursor-pointer flex items-center justify-center shrink-0"
            title="Xir gaariga dalabka"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

          {/* Cart Item List */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {cartItems.length === 0 ? (
              <div className="text-center py-16 space-y-4">
                <div className="w-16 h-16 rounded-3xl bg-stone-900 border border-stone-800 flex items-center justify-center mx-auto text-stone-600">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h3 className="text-base font-bold text-stone-300">Gaarigaagu waa maran yahay</h3>
                <p className="text-xs text-stone-500 max-w-xs mx-auto">
                  Ka dooro cuntada iyo cabitaannada menu-ga ama dooro miis aad fadhido si aad ugu darto gaarigaaga.
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between pb-2 border-b border-stone-800/80">
                  <span className="text-xs font-bold uppercase tracking-wider text-stone-400">Cuntooyinka La Doortay</span>
                  {onClearCart && (
                    <button
                      onClick={onClearCart}
                      className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1 cursor-pointer font-semibold py-0.5 px-1.5 rounded hover:bg-red-500/10 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Faaruqi Gaariga</span>
                    </button>
                  )}
                </div>

                <div className="space-y-3">
                  {cartItems.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 sm:p-3.5 rounded-2xl bg-stone-900/80 border border-stone-800 flex items-center space-x-2.5 sm:space-x-3"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-14 h-14 rounded-xl object-cover border border-stone-800 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-extrabold text-stone-100 truncate">
                          {item.name}
                        </h4>
                        <p className="text-xs font-black text-amber-400 mt-0.5">
                          ${(item.price * item.qty).toFixed(2)}
                        </p>
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex items-center space-x-1.5 bg-stone-950 px-2 py-1 rounded-xl border border-stone-800">
                        <button
                          onClick={() => onUpdateQuantity(item.id, -1)}
                          className="text-stone-400 hover:text-amber-400 p-0.5 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-bold text-stone-200 px-1">{item.qty}</span>
                        <button
                          onClick={() => onUpdateQuantity(item.id, 1)}
                          className="text-stone-400 hover:text-amber-400 p-0.5 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        onClick={() => onRemoveItem(item.id)}
                        className="text-stone-600 hover:text-red-400 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Delivery Destination Options */}
                <div className="pt-4 border-t border-stone-800 space-y-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-400 block">
                    Xaggee rabtaa in laguu keeno dalabkaaga?
                  </span>

                  {/* Order Type Toggle */}
                  <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                    <button
                      type="button"
                      onClick={() => setOrderType('hall')}
                      className={`p-1.5 sm:p-2.5 rounded-xl text-[10px] sm:text-xs font-bold flex flex-col items-center justify-center text-center gap-1 border transition-all cursor-pointer leading-tight ${
                        orderType === 'hall'
                          ? 'bg-amber-500/20 border-amber-400 text-amber-300 shadow-sm'
                          : 'bg-stone-900 border-stone-800 text-stone-400 hover:text-stone-200'
                      }`}
                    >
                      <DoorOpen className="w-4 h-4 shrink-0" />
                      <span>Hoolka Cuntada</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setOrderType('apartment')}
                      className={`p-1.5 sm:p-2.5 rounded-xl text-[10px] sm:text-xs font-bold flex flex-col items-center justify-center text-center gap-1 border transition-all cursor-pointer leading-tight ${
                        orderType === 'apartment'
                          ? 'bg-amber-500/20 border-amber-400 text-amber-300 shadow-sm'
                          : 'bg-stone-900 border-stone-800 text-stone-400 hover:text-stone-200'
                      }`}
                    >
                      <Building2 className="w-4 h-4 shrink-0" />
                      <span>Dabaqa / Qolka</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setOrderType('delivery')}
                      className={`p-1.5 sm:p-2.5 rounded-xl text-[10px] sm:text-xs font-bold flex flex-col items-center justify-center text-center gap-1 border transition-all cursor-pointer leading-tight ${
                        orderType === 'delivery'
                          ? 'bg-amber-500/20 border-amber-400 text-amber-300 shadow-sm'
                          : 'bg-stone-900 border-stone-800 text-stone-400 hover:text-stone-200'
                      }`}
                    >
                      <Truck className="w-4 h-4 shrink-0" />
                      <span>Gaarsiin (Delivery)</span>
                    </button>
                  </div>

                  {/* Location specific fields */}
                  {orderType === 'hall' && (
                    <div className="grid grid-cols-2 gap-2 p-3 bg-stone-900/60 rounded-xl border border-stone-800">
                      <div>
                        <label className="text-[10px] text-stone-400 uppercase font-bold block mb-1">
                          Hoolka Cuntada
                        </label>
                        <select
                          value={hallNumber}
                          onChange={(e) => setHallNumber(Number(e.target.value))}
                          className="w-full bg-stone-950 border border-stone-700 rounded-lg px-2 py-1.5 text-xs text-stone-100 truncate"
                        >
                          {generateHalls().map((h) => (
                            <option key={h.number} value={h.number}>
                              {h.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] text-stone-400 uppercase font-bold block mb-1">
                          Miiska / Kursiga
                        </label>
                        <select
                          value={chairNumber}
                          onChange={(e) => setChairNumber(Number(e.target.value))}
                          className="w-full bg-stone-950 border border-stone-700 rounded-lg px-2.5 py-1.5 text-xs text-stone-100"
                        >
                          {Array.from({ length: 10 }, (_, i) => i + 1).map((c) => (
                            <option key={c} value={c}>
                              Miiska {c}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}

                  {orderType === 'apartment' && (
                    <div className="p-3.5 bg-stone-900/60 rounded-xl border border-amber-500/30 space-y-3">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-[10px] text-amber-400 uppercase font-bold flex items-center gap-1">
                            <Key className="w-3 h-3" />
                            <span>Apartment Guest ID (Aqoonsigaaga) *</span>
                          </label>
                          {matchedRoom && (
                            <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-0.5">
                              <CheckCircle className="w-3 h-3" />
                              <span>Waa Sax</span>
                            </span>
                          )}
                        </div>
                        <input
                          type="text"
                          required
                          value={apartmentGuestId}
                          onChange={(e) => setApartmentGuestId(e.target.value.toUpperCase())}
                          placeholder="Geli ID-gaaga, tusaale: APT-101-G482"
                          className="w-full bg-stone-950 border border-amber-500/50 focus:border-amber-400 rounded-lg px-3 py-2 text-xs text-amber-300 font-mono font-bold uppercase placeholder-stone-600 focus:outline-none"
                        />
                        <p className="text-[10px] text-stone-400 mt-1">
                          ID-gan waxaa laguu siiyay markaad kiraysatay qolka hotelka.
                        </p>
                      </div>

                      {/* If any rooms in the system currently have an apartmentGuestId, provide a fast picker */}
                      {rooms.filter(r => r.apartmentGuestId).length > 0 && (
                        <div>
                          <label className="text-[10px] text-stone-400 font-bold block mb-1">
                            Ama ka dooro qolalka hadda kireysan:
                          </label>
                          <select
                            value={apartmentGuestId}
                            onChange={(e) => {
                              const val = e.target.value;
                              setApartmentGuestId(val);
                            }}
                            className="w-full bg-stone-950 border border-stone-700 rounded-lg px-2 py-1.5 text-xs text-stone-200"
                          >
                            <option value="">-- Dooro Apartment ID --</option>
                            {rooms.filter(r => r.apartmentGuestId).map((r) => (
                              <option key={r.id} value={r.apartmentGuestId}>
                                {r.apartmentGuestId} - Qolka #{r.roomNumber} ({r.occupiedBy || r.type})
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      {/* Display Matched Room Info */}
                      {matchedRoom ? (
                        <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-emerald-400 font-bold">Qolka: {matchedRoom.type}</span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">
                              Qolka #{matchedRoom.roomNumber}
                            </span>
                          </div>
                          {matchedRoom.occupiedBy && (
                            <p className="text-[11px] text-stone-300">
                              Martida: <span className="text-white font-bold">{matchedRoom.occupiedBy}</span>
                            </p>
                          )}
                        </div>
                      ) : (
                        <div>
                          <label className="text-[10px] text-stone-400 uppercase font-bold block mb-1">
                            Lambarka Qolka (Room #)
                          </label>
                          <input
                            type="text"
                            value={roomNumber}
                            onChange={(e) => setRoomNumber(e.target.value)}
                            placeholder="tusaale: 101 ama Penthouse"
                            className="w-full bg-stone-950 border border-stone-700 rounded-lg px-3 py-1.5 text-xs text-stone-100"
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {orderType === 'delivery' && (
                    <div className="p-3 bg-stone-900/60 rounded-xl border border-stone-800 space-y-2">
                      <div>
                        <label className="text-[10px] text-stone-400 uppercase font-bold block mb-1">
                          Degmada / Deegaanka
                        </label>
                        <select
                          value={district}
                          onChange={(e) => setDistrict(e.target.value)}
                          className="w-full bg-stone-950 border border-stone-700 rounded-lg px-2.5 py-1.5 text-xs text-stone-100"
                        >
                          {districts.map((d) => (
                            <option key={d.id} value={`${d.name} (${d.subDistricts})`} disabled={!d.isActive}>
                              {d.name} {d.subDistricts ? `(${d.subDistricts})` : ''} — ${d.fee.toFixed(2)} {!d.isActive ? '(Closed)' : ''}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] text-stone-400 uppercase font-bold block mb-1">
                          Cinwaanka Guriga & Goobta Caanka ah
                        </label>
                        <input
                          type="text"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="tusaale: Agagaarka Masaajidka, Villa #14"
                          className="w-full bg-stone-950 border border-stone-700 rounded-lg px-3 py-1.5 text-xs text-stone-100"
                        />
                      </div>
                    </div>
                  )}

                  {/* Customer Information */}
                  <div className="space-y-2 pt-2">
                    <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] text-stone-400 uppercase font-bold block mb-1">
                          Magacaaga *
                        </label>
                        <input
                          type="text"
                          required
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="tusaale: Cali Xasan"
                          className="w-full min-w-0 min-h-[44px] bg-stone-900 border border-stone-700 rounded-lg px-3 py-2 text-base sm:text-xs text-stone-100 placeholder-stone-600 focus:outline-none focus:border-amber-500"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-stone-400 uppercase font-bold block mb-1">
                          Taleefanka *
                        </label>
                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+252 61..."
                          className="w-full min-w-0 min-h-[44px] bg-stone-900 border border-stone-700 rounded-lg px-3 py-2 text-base sm:text-xs text-stone-100 placeholder-stone-600 focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] text-stone-400 uppercase font-bold block mb-1">
                        Fariin Gaar ah oo Jikada ah
                      </label>
                      <input
                        type="text"
                        value={specialNotes}
                        onChange={(e) => setSpecialNotes(e.target.value)}
                        placeholder="tusaale: Basbaas dheeraad ah, basasha ha ku darina..."
                        className="w-full min-w-0 min-h-[44px] bg-stone-900 border border-stone-700 rounded-lg px-3 py-2 text-base sm:text-xs text-stone-100 placeholder-stone-600 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Footer & Checkout button */}
          {cartItems.length > 0 && (
            <div className="p-4 sm:p-5 border-t border-stone-800 bg-stone-900/95 space-y-3 shrink-0 pb-[calc(1rem+env(safe-area-inset-bottom,0px))]">
              <div className="space-y-1.5 text-xs text-stone-400">
                <div className="flex justify-between items-center">
                  <span>Qiimaha Cuntada:</span>
                  <span className="text-stone-200 font-bold font-mono">${subtotal.toFixed(2)}</span>
                </div>
                {orderType === 'delivery' && (
                  <div className="flex justify-between items-center text-amber-400">
                    <span>Lacagta Gaarsiinta:</span>
                    <span className="font-mono">${deliveryFee.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center text-sm sm:text-base font-black text-amber-400 pt-2 border-t border-stone-800">
                  <span>Wadarta Guud:</span>
                  <span className="font-mono">${total.toFixed(2)}</span>
                </div>
              </div>

              <button
                id="cart-checkout-btn"
                onClick={handleCheckout}
                className="w-full min-h-[48px] py-3.5 px-4 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-stone-950 font-black rounded-xl text-xs sm:text-sm shadow-xl shadow-amber-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4 shrink-0" />
                <span className="truncate">Xaqiiji Dalabka (${total.toFixed(2)})</span>
              </button>
            </div>
          )}
      </div>
    </div>
  );
};
