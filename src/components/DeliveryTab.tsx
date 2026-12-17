import React, { useState } from 'react';
import { MenuItem, Order, DeliveryDistrict } from '../types';
import { INITIAL_DELIVERY_DISTRICTS } from '../data/hotelData';
import { sounds } from '../utils/audio';
import { AddDistrictModal } from './AddDistrictModal';
import { EditDistrictModal } from './EditDistrictModal';
import { 
  Truck, 
  MapPin, 
  Phone, 
  User, 
  Send, 
  Clock, 
  ShieldCheck, 
  Sparkles,
  CheckCircle2,
  Plus,
  Edit3,
  Trash2,
  Search,
  DollarSign,
  ChevronDown,
  ChevronUp,
  Settings2
} from 'lucide-react';

interface DeliveryTabProps {
  menuItems: MenuItem[];
  districts?: DeliveryDistrict[];
  onPlaceDeliveryOrder: (order: Order) => void;
  onNavigateToWaiter: () => void;
  isAdmin?: boolean;
  onAddNewDistrict?: (districtData: Omit<DeliveryDistrict, 'id'>) => void;
  onUpdateDistrict?: (districtId: string, updatedData: Partial<DeliveryDistrict>) => void;
  onDeleteDistrict?: (districtId: string) => void;
  onToggleDistrictStatus?: (districtId: string) => void;
}

export const DeliveryTab: React.FC<DeliveryTabProps> = ({
  menuItems,
  districts = INITIAL_DELIVERY_DISTRICTS,
  onPlaceDeliveryOrder,
  onNavigateToWaiter,
  isAdmin = false,
  onAddNewDistrict,
  onUpdateDistrict,
  onDeleteDistrict,
  onToggleDistrictStatus
}) => {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedDistrictId, setSelectedDistrictId] = useState<string>(districts[0]?.id || 'dist-1');
  const [specificAddress, setSpecificAddress] = useState('');
  const [selectedItemId, setSelectedItemId] = useState<number>(menuItems[0]?.id || 1);
  const [quantity, setQuantity] = useState<number>(1);
  const [notes, setNotes] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState('');

  // Super Admin specific state
  const [isAddDistrictModalOpen, setIsAddDistrictModalOpen] = useState(false);
  const [editingDistrict, setEditingDistrict] = useState<DeliveryDistrict | null>(null);
  const [showAdminDistrictsPanel, setShowAdminDistrictsPanel] = useState(true);
  const [adminDistrictSearch, setAdminDistrictSearch] = useState('');

  const selectedItem = menuItems.find(i => i.id === selectedItemId) || menuItems[0];
  
  // Find current selected district object
  const currentDistrict = districts.find(d => d.id === selectedDistrictId) || districts[0];
  const deliveryFee = currentDistrict ? currentDistrict.fee : 2.00;
  const subtotal = selectedItem ? selectedItem.price * quantity : 0;
  const tax = Number((subtotal * 0.05).toFixed(2));
  const total = Number((subtotal + tax + deliveryFee).toFixed(2));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !phone || !specificAddress) {
      alert("Fadlan buuxi dhammaan macluumaadka looga baahan yahay gaarsiinta!");
      return;
    }

    const orderId = `DEL-${Math.floor(1000 + Math.random() * 9000)}`;
    const districtDisplay = currentDistrict ? `${currentDistrict.name} (${currentDistrict.subDistricts})` : 'Degmada Mogadishu';
    const fullAddress = `${districtDisplay} - ${specificAddress}`;

    const newOrder: Order = {
      id: orderId,
      receiptNumber: `RCP-${Math.floor(100 + Math.random() * 900)}`,
      type: 'delivery',
      details: `Gaarsiin: ${fullAddress}`,
      customerName: customerName,
      phone: phone,
      address: fullAddress,
      itemsSummary: `${quantity}x ${selectedItem.name}`,
      items: [
        {
          name: selectedItem.name,
          qty: quantity,
          price: selectedItem.price
        }
      ],
      subtotal: subtotal,
      tax: tax,
      deliveryFee: deliveryFee,
      total: total,
      status: 'New',
      createdAt: 'Hadda / Just now',
      timestamp: Date.now(),
      notes: notes || undefined
    };

    sounds.playOrderBell();
    onPlaceDeliveryOrder(newOrder);
    setPlacedOrderId(orderId);
    setIsSuccess(true);
  };

  const handleReset = () => {
    setCustomerName('');
    setPhone('');
    setSpecificAddress('');
    setNotes('');
    setIsSuccess(false);
  };

  // Filtered districts for admin panel search
  const filteredDistrictsForAdmin = districts.filter(d => 
    d.name.toLowerCase().includes(adminDistrictSearch.toLowerCase()) ||
    d.subDistricts.toLowerCase().includes(adminDistrictSearch.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-5xl mx-auto pb-12">
      {/* Header section */}
      <div className="text-center space-y-3">
        <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center text-3xl mx-auto shadow-lg shadow-amber-500/10">
          <Truck className="w-7 h-7 text-amber-400" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-black gold-gradient-text">
          Adeegga Gaarsiinta Cuntada ee Degdegga ah
        </h1>
        <p className="text-stone-400 text-xs sm:text-sm max-w-xl mx-auto">
          Dalbo cunto kulul oo macaan oo toos loogu keenayo gurigaaga ama xafiiskaaga 20-30 daqiiqo gudahood (Mogadishu & Agagaarkeeda).
        </p>
      </div>

      {/* SUPER ADMIN: District Management Hub (Only shown to Super Admin) */}
      {isAdmin && (
        <div className="rounded-3xl bg-stone-900/90 border-2 border-amber-500/40 p-5 sm:p-7 shadow-2xl backdrop-blur-xl space-y-5 animate-in slide-in-from-top-4 duration-300">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-400 flex items-center justify-center text-stone-950 font-black shadow-md">
                <ShieldCheck className="w-5 h-5 text-stone-950" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base sm:text-lg font-black text-stone-100 tracking-tight">
                    Maamulka Degmooyinka Gaarsiinta
                  </h2>
                  <span className="bg-amber-400/20 text-amber-300 border border-amber-400/40 text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                    Super Admin
                  </span>
                </div>
                <p className="text-xs text-stone-400">
                  Halkan waxaad kaga dari kartaa degmooyin cusub, wax kaga beddeli kartaa qiimaha delivery-ga, ama ku xakameyn kartaa xaaladdooda.
                </p>
              </div>
            </div>

            {/* Admin Action Buttons */}
            <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
              <button
                id="add-district-btn"
                onClick={() => setIsAddDistrictModalOpen(true)}
                className="px-4 py-2 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-stone-950 font-black rounded-xl text-xs shadow-lg shadow-amber-500/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>+ Ku dar Degmo Cusub</span>
              </button>

              <button
                onClick={() => setShowAdminDistrictsPanel(!showAdminDistrictsPanel)}
                className="px-3.5 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-300 hover:text-stone-100 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Settings2 className="w-4 h-4 text-amber-400" />
                <span>{showAdminDistrictsPanel ? 'Qari Liiska' : 'Fur Liiska Degmooyinka'}</span>
                {showAdminDistrictsPanel ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="p-3 bg-stone-950/70 rounded-xl border border-stone-800">
              <p className="text-[10px] uppercase font-bold text-stone-400">Wadarta Degmooyinka</p>
              <p className="text-lg font-black text-amber-400">{districts.length}</p>
            </div>
            <div className="p-3 bg-stone-950/70 rounded-xl border border-stone-800">
              <p className="text-[10px] uppercase font-bold text-stone-400">Degmooyinka Firfircoon</p>
              <p className="text-lg font-black text-emerald-400">{districts.filter(d => d.isActive).length}</p>
            </div>
            <div className="p-3 bg-stone-950/70 rounded-xl border border-stone-800">
              <p className="text-[10px] uppercase font-bold text-stone-400">Degmooyinka La Xiray</p>
              <p className="text-lg font-black text-stone-400">{districts.filter(d => !d.isActive).length}</p>
            </div>
            <div className="p-3 bg-stone-950/70 rounded-xl border border-stone-800">
              <p className="text-[10px] uppercase font-bold text-stone-400">Qiimaha Gaarsiinta</p>
              <p className="text-lg font-black text-amber-300">$2.00 - $3.50</p>
            </div>
          </div>

          {/* Collapsible Districts Grid with Search */}
          {showAdminDistrictsPanel && (
            <div className="space-y-3 pt-2">
              {/* Search Bar for Districts */}
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
                <input
                  type="text"
                  placeholder="Ka raadi degmooyinka magac ama xaafad (tusaale: Hodan, Liido, SOS)..."
                  value={adminDistrictSearch}
                  onChange={(e) => setAdminDistrictSearch(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-800 rounded-xl pl-10 pr-4 py-2 text-xs text-stone-200 focus:outline-none focus:border-amber-500 placeholder-stone-500"
                />
              </div>

              {/* Districts Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[380px] overflow-y-auto pr-1 scrollbar-thin">
                {filteredDistrictsForAdmin.map((d) => (
                  <div 
                    key={d.id} 
                    className={`p-3.5 rounded-2xl border transition-all ${
                      d.isActive 
                        ? 'bg-stone-950/80 border-stone-800 hover:border-amber-500/40' 
                        : 'bg-stone-950/40 border-stone-800/60 opacity-60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <h4 className="text-xs font-bold text-stone-100 truncate">
                            {d.name}
                          </h4>
                        </div>
                        <p className="text-[11px] text-stone-400 line-clamp-1 mt-0.5" title={d.subDistricts}>
                          {d.subDistricts}
                        </p>
                      </div>

                      <span className={`text-[10px] font-black px-2 py-0.5 rounded-full shrink-0 ${
                        d.isActive 
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                          : 'bg-red-500/20 text-red-400 border border-red-500/30'
                      }`}>
                        {d.isActive ? 'Active' : 'Closed'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-stone-800/80 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-amber-400 flex items-center">
                          ${d.fee.toFixed(2)}
                        </span>
                        <span className="text-[10px] text-stone-400">
                          • {d.estimatedMinutes || '20-30 min'}
                        </span>
                      </div>

                      <div className="flex items-center gap-1">
                        {onToggleDistrictStatus && (
                          <button
                            type="button"
                            onClick={() => onToggleDistrictStatus(d.id)}
                            className={`p-1.5 rounded-lg text-[10px] font-bold transition-all ${
                              d.isActive 
                                ? 'text-stone-400 hover:text-amber-400 hover:bg-stone-800' 
                                : 'text-emerald-400 hover:bg-emerald-500/10'
                            }`}
                            title={d.isActive ? "Jooji gaarsiinta degmadan" : "Fur gaarsiinta degmadan"}
                          >
                            {d.isActive ? 'Xir' : 'Fur'}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => setEditingDistrict(d)}
                          className="p-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-amber-400 transition-colors"
                          title="Wax ka beddel degmadan"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>

                        {onDeleteDistrict && (
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`Ma hubtaa inaad tirtirto degmada ${d.name}?`)) {
                                onDeleteDistrict(d.id);
                              }
                            }}
                            className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
                            title="Tirtir degmadan"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Success View */}
      {isSuccess ? (
        <div className="glass-panel rounded-3xl p-8 sm:p-12 text-center space-y-6 border border-emerald-500/40 animate-in zoom-in-95 duration-300">
          <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto text-3xl border border-emerald-500/40">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div className="space-y-2">
            <span className="text-xs uppercase tracking-widest text-emerald-400 font-extrabold">Dalabkaaga Si Guul leh Ayaa Loo Gudbiyay!</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-100">
              Mahadsanid, {customerName}!
            </h2>
            <p className="text-stone-300 text-sm max-w-md mx-auto">
              Dalabkaaga lambarkiisu yahay <strong className="text-amber-400">{placedOrderId}</strong> waxaa toos loogu gudbiyay jikada iyo kooxda gaarsiinta degdegga ah.
            </p>
          </div>

          <div className="bg-stone-900/90 p-4 rounded-2xl border border-stone-800 max-w-md mx-auto text-left text-xs space-y-2">
            <div className="flex justify-between text-stone-400">
              <span>Cuntada la dalbaday:</span>
              <span className="font-bold text-stone-200">{quantity}x {selectedItem.name}</span>
            </div>
            <div className="flex justify-between text-stone-400">
              <span>Degmada / Deegaanka:</span>
              <span className="font-bold text-stone-200">{currentDistrict ? currentDistrict.name : 'Mogadishu'}</span>
            </div>
            <div className="flex justify-between text-stone-400">
              <span>Lambarka Taleefanka:</span>
              <span className="font-bold text-stone-200">{phone}</span>
            </div>
            <div className="flex justify-between text-stone-400">
              <span>Lacagta Gaarsiinta:</span>
              <span className="font-bold text-stone-200">${deliveryFee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-amber-400 font-extrabold text-sm pt-2 border-t border-stone-800">
              <span>Wadarta Guud:</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
            {isAdmin && (
              <button
                onClick={onNavigateToWaiter}
                className="px-6 py-3 bg-gradient-to-r from-amber-500 to-yellow-500 text-stone-950 font-black rounded-xl text-xs sm:text-sm shadow-lg hover:scale-105 transition-all cursor-pointer flex items-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Eeg Dalabka Gudaha Maamulka (Admin)</span>
              </button>
            )}
            <button
              onClick={handleReset}
              className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-stone-950 font-black rounded-xl text-xs sm:text-sm shadow-lg transition-all cursor-pointer"
            >
              Dalbo Cunto Kale (New Order)
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Delivery Form (8 cols) */}
          <div className="lg:col-span-8 glass-panel p-6 sm:p-8 rounded-3xl space-y-6">
            <div className="flex items-center justify-between border-b border-stone-800 pb-4">
              <h2 className="text-lg sm:text-xl font-bold text-stone-100 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-amber-400" />
                <span>Foomka Xogta Gaarsiinta (Delivery Form)</span>
              </h2>
              <span className="text-[11px] bg-amber-500/15 text-amber-300 font-bold px-2.5 py-1 rounded-lg border border-amber-500/30">
                {currentDistrict?.estimatedMinutes || '20-30 Daqiiqo Gudahood'}
              </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" id="delivery-order-form">
              {/* Name and Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-stone-400 mb-1 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-amber-400" />
                    <span>Magacaaga Oo Buuxa *</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="tusaale: Axmed Cali Nuur"
                    className="w-full bg-stone-900 border border-stone-700 rounded-xl px-4 py-3 text-stone-100 text-xs sm:text-sm focus:outline-none focus:border-amber-500 transition-all placeholder-stone-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-stone-400 mb-1 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-amber-400" />
                    <span>Lambarka Taleefanka *</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="tusaale: +252 61 555 1234"
                    className="w-full bg-stone-900 border border-stone-700 rounded-xl px-4 py-3 text-stone-100 text-xs sm:text-sm focus:outline-none focus:border-amber-500 transition-all placeholder-stone-600"
                  />
                </div>
              </div>

              {/* District & Address */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold uppercase text-stone-400 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-amber-400" />
                      <span>Dooro Degmada / Xaafadda *</span>
                    </label>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => setIsAddDistrictModalOpen(true)}
                        className="text-[10px] text-amber-400 hover:text-amber-300 font-bold underline cursor-pointer"
                      >
                        + Ku dar Degmo
                      </button>
                    )}
                  </div>
                  <select
                    value={selectedDistrictId}
                    onChange={(e) => setSelectedDistrictId(e.target.value)}
                    className="w-full bg-stone-900 border border-stone-700 rounded-xl px-4 py-3 text-stone-100 text-xs sm:text-sm focus:outline-none focus:border-amber-500 transition-all"
                  >
                    {districts.map((d) => (
                      <option key={d.id} value={d.id} disabled={!d.isActive}>
                        {d.name} {d.subDistricts ? `(${d.subDistricts})` : ''} — ${d.fee.toFixed(2)} {!d.isActive ? '(Closed)' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-stone-400 mb-1">
                    Cinwaanka Gaarka ah / Goobta Caanka ah *
                  </label>
                  <input
                    type="text"
                    required
                    value={specificAddress}
                    onChange={(e) => setSpecificAddress(e.target.value)}
                    placeholder="tusaale: Agagaarka Masaajidka, Villa #14"
                    className="w-full bg-stone-900 border border-stone-700 rounded-xl px-4 py-3 text-stone-100 text-xs sm:text-sm focus:outline-none focus:border-amber-500 transition-all placeholder-stone-600"
                  />
                </div>
              </div>

              {/* Food selection and Quantity */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase text-stone-400 mb-1">
                    Dooro Cuntada / Cabitaanka *
                  </label>
                  <select
                    value={selectedItemId}
                    onChange={(e) => setSelectedItemId(Number(e.target.value))}
                    className="w-full bg-stone-900 border border-stone-700 rounded-xl px-4 py-3 text-stone-100 text-xs sm:text-sm focus:outline-none focus:border-amber-500 transition-all"
                  >
                    {menuItems.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name} - ${item.price.toFixed(2)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-stone-400 mb-1">
                    Tirada / Xaddiga *
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                    className="w-full bg-stone-900 border border-stone-700 rounded-xl px-4 py-3 text-stone-100 text-xs sm:text-sm focus:outline-none focus:border-amber-500 transition-all"
                  />
                </div>
              </div>

              {/* Delivery Notes */}
              <div>
                <label className="block text-xs font-bold uppercase text-stone-400 mb-1">
                  Fariin Gaar ah oo Jikada ama Dareewalka ah (Ikhtiyaari)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="tusaale: Fadlan basbaas dheeraad ah noogu soo dara, soo wac markaad albaabka soo gaarto..."
                  className="w-full bg-stone-900 border border-stone-700 rounded-xl px-4 py-2.5 text-stone-100 text-xs sm:text-sm focus:outline-none focus:border-amber-500 transition-all placeholder-stone-600"
                ></textarea>
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                id="submit-delivery-btn"
                className="w-full py-4 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-stone-950 font-black rounded-2xl shadow-xl shadow-amber-500/20 hover:scale-[1.01] active:scale-[0.99] transition-all text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Xaqiiji Dalabka Gaarsiinta Degdegga ah (${total.toFixed(2)})</span>
              </button>
            </form>
          </div>

          {/* Order Summary & Delivery Perks (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="glass-panel p-6 rounded-3xl space-y-4">
              <h3 className="font-extrabold text-stone-100 text-base border-b border-stone-800 pb-3">
                Faahfaahinta Dalabkaaga
              </h3>

              {selectedItem && (
                <div className="flex items-center gap-3 p-2 bg-stone-900/60 rounded-xl border border-stone-800">
                  <img
                    src={selectedItem.image}
                    alt={selectedItem.name}
                    className="w-14 h-14 rounded-lg object-cover"
                  />
                  <div className="overflow-hidden">
                    <h4 className="font-bold text-stone-200 text-xs truncate">
                      {selectedItem.name}
                    </h4>
                    <p className="text-amber-400 font-black text-xs">
                      ${selectedItem.price.toFixed(2)} x {quantity} = ${(selectedItem.price * quantity).toFixed(2)}
                    </p>
                  </div>
                </div>
              )}

              <div className="space-y-2 text-xs text-stone-400 pt-2">
                <div className="flex justify-between">
                  <span>Qiimaha Cuntada:</span>
                  <span className="text-stone-200 font-bold">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-amber-300/90">
                  <span>Tax (5% Canshuur):</span>
                  <span className="font-mono font-bold">+${tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <div>
                    <span>Lacagta Gaarsiinta:</span>
                    <span className="block text-[10px] text-amber-400/80 font-medium">
                      {currentDistrict?.name || 'Express'}
                    </span>
                  </div>
                  <span className="text-stone-200 font-bold">${deliveryFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm font-black text-amber-400 pt-3 border-t border-stone-800">
                  <span>Wadarta Guud:</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Delivery Guarantees */}
            <div className="glass-panel p-5 rounded-2xl space-y-3 text-xs">
              <div className="flex items-center gap-2.5 text-stone-300">
                <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Waqtiga Gaarsiinta: <strong>{currentDistrict?.estimatedMinutes || '20 - 30 daqiiqo'}</strong></span>
              </div>
              <div className="flex items-center gap-2.5 text-stone-300">
                <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Cunto kulul oo si xirfad leh loogu xiray boorso kuleyl-ilaaliye ah</span>
              </div>
              <div className="flex items-center gap-2.5 text-stone-300">
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Lacag bixin: EVC Plus, Zaad, Sahal ama Gacanta (Cash on delivery)</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add District Modal */}
      {onAddNewDistrict && (
        <AddDistrictModal
          isOpen={isAddDistrictModalOpen}
          onClose={() => setIsAddDistrictModalOpen(false)}
          onAddDistrict={onAddNewDistrict}
        />
      )}

      {/* Edit District Modal */}
      {onUpdateDistrict && (
        <EditDistrictModal
          district={editingDistrict}
          isOpen={!!editingDistrict}
          onClose={() => setEditingDistrict(null)}
          onUpdateDistrict={onUpdateDistrict}
          onDeleteDistrict={onDeleteDistrict}
        />
      )}
    </div>
  );
};
