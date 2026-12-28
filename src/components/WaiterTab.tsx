import React, { useState } from 'react';
import { Order, OrderStatus, WaiterProfile, MenuItem, Room, Hall, WeddingHall, DeliveryDistrict, ContactInfo } from '../types';
import { WAITERS_LIST } from '../data/hotelData';
import { SuperAdminControls } from './SuperAdminControls';
import { 
  UserCheck, 
  Bell, 
  Clock, 
  MapPin, 
  Utensils, 
  DollarSign, 
  CheckCircle2, 
  Trash2, 
  RotateCw, 
  Phone, 
  PlusCircle, 
  Search,
  ShieldCheck,
  ShieldAlert,
  Lock,
  LogOut,
  Users,
  Star,
  Activity,
  Crown,
  Camera,
  UserPlus,
  Edit3,
  Key,
  Heart,
  Calendar,
  Sparkles,
  User,
  KeyRound,
  Eye,
  EyeOff,
  X,
  Receipt,
  Printer,
  PartyPopper,
  MessageCircle
} from 'lucide-react';
import { sounds } from '../utils/audio';
import { verifySuperAdminCredentials, getSuperAdminCredentials } from '../utils/adminAuth';
import { ProfilePhotoModal } from './ProfilePhotoModal';
import { AddWaiterModal } from './AddWaiterModal';
import { EditWaiterModal } from './EditWaiterModal';
import { ReceiptModal } from './ReceiptModal';

interface WaiterTabProps {
  orders: Order[];
  onUpdateOrderStatus: (orderId: string, newStatus: OrderStatus) => void;
  onDeleteOrder: (orderId: string) => void;
  onDeleteItemFromOrder?: (orderId: string, itemIndex: number) => void;
  onClearCompletedOrders: () => void;
  onClearAllOrders?: () => void;
  onAddSampleOrder: () => void;
  activeWaiter: WaiterProfile;
  onSelectWaiter: (waiter: WaiterProfile) => void;
  onAdminLogout?: () => void;
  isSuperAdmin?: boolean;
  menuItems: MenuItem[];
  rooms: Room[];
  halls: Hall[];
  weddingHalls?: WeddingHall[];
  waiters: WaiterProfile[];
  onUpdateItemPrice: (itemId: number, newPrice: number) => void;
  onUpdateItemImage?: (itemId: number, newImageUrl: string) => void;
  onAddNewItem: (item: Omit<MenuItem, 'id'>) => void;
  onDeleteItem: (itemId: number) => void;
  onAddNewHall: (hallData: { name: string; theme: string; capacity: number; image: string; price?: number }) => void;
  onUpdateHall?: (hallNumber: number, updatedHall: Partial<Hall>) => void;
  onDeleteHall?: (hallNumber: number) => void;
  onAddNewWeddingHall?: (hallData: {
    name: string;
    theme: string;
    capacityGuests: number;
    pricePerEvent: number;
    image: string;
    description: string;
    amenities: string[];
  }) => void;
  onUpdateWeddingHall?: (weddingHallId: string, updatedData: Partial<WeddingHall>) => void;
  onDeleteWeddingHall?: (weddingHallId: string) => void;
  onAddNewRoom: (roomData: { 
    type: string; 
    floor: number; 
    pricePerNight: number; 
    bedType: string; 
    size: string; 
    view: string; 
    image: string; 
    galleryImages?: string[];
    amenities: string[]; 
  }) => void;
  onUpdateRoom?: (roomId: string, updatedRoom: Partial<Room>) => void;
  onDeleteRoom?: (roomId: string) => void;
  onUpdateFloorPrice?: (floorNumber: number, newPrice: number) => void;
  onSelectSuperAdminWaiter: (waiterId: string) => void;
  onAddNewWaiter: (waiterData: { name: string; role: string; avatar: string; activeShift: string; phone: string }) => void;
  onEditWaiter?: (waiterId: string, updatedData: { name: string; role: string; avatar: string; activeShift: string; phone: string }) => void;
  onDeleteWaiter?: (waiterId: string) => void;
  onUpdateWaiterAvatar: (waiterId: string, newAvatarUrl: string) => void;
  onUpdateStaffCredentials?: (waiterId: string, shiftId: string, updatedName?: string) => void;
  onClearStaffCredentials?: (waiterId: string) => void;
  districts?: DeliveryDistrict[];
  onAddNewDistrict?: (districtData: Omit<DeliveryDistrict, 'id'>) => void;
  onUpdateDistrict?: (districtId: string, updatedData: Partial<DeliveryDistrict>) => void;
  onDeleteDistrict?: (districtId: string) => void;
  onToggleDistrictStatus?: (districtId: string) => void;
  contactInfo?: ContactInfo;
  onUpdateContactInfo?: (updatedData: Partial<ContactInfo>) => void;
  onUpdateOrderTax?: (orderId: string, newTax: number, newTotal: number) => void;
  showToast: (title: string, desc: string) => void;
}

export const WaiterTab: React.FC<WaiterTabProps> = ({
  orders,
  onUpdateOrderStatus,
  onDeleteOrder,
  onDeleteItemFromOrder,
  onClearCompletedOrders,
  onClearAllOrders,
  onAddSampleOrder,
  activeWaiter,
  onSelectWaiter,
  onAdminLogout,
  isSuperAdmin: isSuperAdminProp,
  menuItems,
  rooms,
  halls,
  weddingHalls = [],
  waiters,
  onUpdateItemPrice,
  onUpdateItemImage,
  onAddNewItem,
  onDeleteItem,
  onAddNewHall,
  onUpdateHall,
  onDeleteHall,
  onAddNewWeddingHall,
  onUpdateWeddingHall,
  onDeleteWeddingHall,
  onAddNewRoom,
  onUpdateRoom,
  onDeleteRoom,
  onUpdateFloorPrice,
  onSelectSuperAdminWaiter,
  onAddNewWaiter,
  onEditWaiter,
  onDeleteWaiter,
  onUpdateWaiterAvatar,
  onUpdateStaffCredentials,
  onClearStaffCredentials,
  districts = [],
  onAddNewDistrict,
  onUpdateDistrict,
  onDeleteDistrict,
  onToggleDistrictStatus,
  contactInfo,
  onUpdateContactInfo,
  onUpdateOrderTax,
  showToast
}) => {
  const [activeAdminSubTab, setActiveAdminSubTab] = useState<'orders' | 'staff' | 'superadmin'>('orders');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showWaiterSelectModal, setShowWaiterSelectModal] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState<Order | null>(null);
  const [showClearAllModal, setShowClearAllModal] = useState(false);
  const [photoModalWaiter, setPhotoModalWaiter] = useState<WaiterProfile | null>(null);
  const [isAddWaiterModalOpen, setIsAddWaiterModalOpen] = useState(false);
  const [editingWaiter, setEditingWaiter] = useState<WaiterProfile | null>(null);
  const [waiterToDelete, setWaiterToDelete] = useState<WaiterProfile | null>(null);
  const [receiptModalOrder, setReceiptModalOrder] = useState<Order | null>(null);

  // Super Admin Verification State
  const [showSuperAdminAuthModal, setShowSuperAdminAuthModal] = useState(false);
  const [pendingSuperAdminTargetWaiter, setPendingSuperAdminTargetWaiter] = useState<WaiterProfile | null>(null);
  const [verifyAdminId, setVerifyAdminId] = useState('');
  const [verifyAdminPass, setVerifyAdminPass] = useState('');
  const [verifyShowPass, setVerifyShowPass] = useState(false);
  const [verifyError, setVerifyError] = useState('');

  const isSuperAdmin = isSuperAdminProp !== undefined 
    ? isSuperAdminProp 
    : !!(activeWaiter.isSuperAdmin || activeWaiter.id === 'W-01' || activeWaiter.name.toLowerCase().includes('ahmed'));

  const handleAttemptSelectWaiter = (waiter: WaiterProfile) => {
    const isTargetSuper = !!(waiter.isSuperAdmin || waiter.id === 'W-01' || waiter.name.toLowerCase().includes('ahmed'));
    if (isTargetSuper && !isSuperAdmin) {
      setPendingSuperAdminTargetWaiter(waiter);
      setVerifyAdminId('');
      setVerifyAdminPass('');
      setVerifyError('');
      setShowSuperAdminAuthModal(true);
      return;
    }
    onSelectWaiter(waiter);
  };

  const handleAttemptOpenSuperAdmin = () => {
    if (isSuperAdmin) {
      setActiveAdminSubTab('superadmin');
    } else {
      const superWaiter = waiters.find(w => w.isSuperAdmin || w.id === 'W-01' || w.name.toLowerCase().includes('ahmed')) || null;
      setPendingSuperAdminTargetWaiter(superWaiter);
      setVerifyAdminId('');
      setVerifyAdminPass('');
      setVerifyError('');
      setShowSuperAdminAuthModal(true);
    }
  };

  const handleConfirmSuperAdminAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setVerifyError('');
    if (verifySuperAdminCredentials(verifyAdminId, verifyAdminPass)) {
      sounds.playAddChime();
      setShowSuperAdminAuthModal(false);
      const target = pendingSuperAdminTargetWaiter || waiters.find(w => w.isSuperAdmin || w.id === 'W-01' || w.name.toLowerCase().includes('ahmed'));
      if (target) {
        onSelectSuperAdminWaiter(target.id);
        onSelectWaiter(target);
      }
      setActiveAdminSubTab('superadmin');
      showToast(
        "Awoodda Super Admin-ka Waa La Xaqiijiyay! 👑",
        "Waxaad ku soo gashay ID-ga iyo Password-ka saxda ah ee Ahmed Nuur Cali."
      );
    } else {
      setVerifyError('ID-ga ama Password-ka Super Admin-ka waa qalad! Fadlan hubi xogtaada.');
    }
  };

  const pendingCount = orders.filter(o => o.status === 'New').length;
  const preparingCount = orders.filter(o => o.status === 'Preparing').length;
  const completedCount = orders.filter(o => o.status === 'Delivered').length;
  const totalRevenue = orders.reduce((sum, o) => sum + (o.status !== 'Cancelled' ? o.total : 0), 0);

  const filteredOrders = orders.filter((order) => {
    const matchesStatus = filterStatus === 'all' || order.status === filterStatus;
    const matchesSearch = 
      order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.details.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.itemsSummary.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-8">
      {/* Admin Master Control Bar */}
      <div className="glass-panel rounded-3xl p-5 sm:p-6 border border-amber-500/40 bg-gradient-to-r from-stone-950 via-stone-900 to-stone-950 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl relative overflow-hidden">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center shadow-lg shadow-amber-500/20 shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-black text-stone-100">
                Xarunta Maamulka (Admin Portal)
              </h2>
              <span className="bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-[10px] font-black px-2 py-0.5 rounded-full uppercase flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                Live Monitor
              </span>
            </div>
            <p className="text-xs text-stone-400 mt-0.5">
              Maamulka guud ee la socodka dalabaadka tooska ah iyo shaqada waiters-ka hotelka
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 w-full md:w-auto justify-end">
          {/* Sub-tab navigation */}
          <div className="flex items-center p-1 bg-stone-950/80 rounded-xl border border-stone-800 flex-wrap sm:flex-nowrap gap-1">
            <button
              onClick={() => setActiveAdminSubTab('orders')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeAdminSubTab === 'orders'
                  ? 'bg-amber-500 text-stone-950 font-black shadow-md'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <Utensils className="w-3.5 h-3.5" />
              <span>Dalabaadka ({orders.length})</span>
            </button>

            {isSuperAdmin && (
              <button
                onClick={() => setActiveAdminSubTab('staff')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeAdminSubTab === 'staff'
                    ? 'bg-amber-500 text-stone-950 font-black shadow-md'
                    : 'text-stone-400 hover:text-stone-200'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Shaqaalaha ({waiters.length})</span>
              </button>
            )}

            {isSuperAdmin ? (
              <button
                id="superadmin-tab-btn"
                onClick={() => setActiveAdminSubTab('superadmin')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeAdminSubTab === 'superadmin'
                    ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-stone-950 font-black shadow-lg shadow-amber-500/30'
                    : 'text-amber-400 hover:text-amber-300 hover:bg-amber-500/10'
                }`}
              >
                <Crown className="w-3.5 h-3.5" />
                <span>Awoodda Buuxda (Ahmed Nuur Cali 👑)</span>
              </button>
            ) : (
              <button 
                type="button"
                onClick={handleAttemptOpenSuperAdmin}
                className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-amber-400 bg-stone-900/80 hover:bg-amber-500/20 border border-amber-500/40 hover:border-amber-400 flex items-center gap-1.5 cursor-pointer transition-all shadow-sm"
                title="Guji si aad u gasho ID-ga iyo Password-ka Super Admin-ka"
              >
                <Lock className="w-3 h-3 text-amber-400" />
                <span>Super Admin (ID & Pass 🔒)</span>
              </button>
            )}
          </div>

          {onAdminLogout && (
            <button
              onClick={onAdminLogout}
              className="px-3.5 py-2 bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-300 hover:text-red-200 font-bold text-xs rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
              title="Ka bax Maamulka / Logout Admin"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Ka bax</span>
            </button>
          )}
        </div>
      </div>

      {/* Super Admin Full System Controls View */}
      {activeAdminSubTab === 'superadmin' && (
        !isSuperAdmin ? (
          <div className="glass-panel p-8 sm:p-12 rounded-3xl border border-amber-500/40 text-center space-y-6 max-w-2xl mx-auto shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center mx-auto shadow-lg shadow-amber-500/20">
              <ShieldAlert className="w-8 h-8 text-amber-400" />
            </div>
            <div className="space-y-2">
              <span className="text-xs uppercase font-black text-amber-400 tracking-wider px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30">
                Awoodda Waa Xaddidantahay (Access Restricted)
              </span>
              <h3 className="text-2xl font-black text-stone-100 pt-2">
                Awoodda Wax Ka Beddelka Waxaa Leh Kaliya Ahmed Nuur Cali 👑
              </h3>
              <p className="text-stone-300 text-sm leading-relaxed max-w-lg mx-auto">
                Shaqaalaha kale (sida <strong>{activeWaiter.name}</strong>) wax awood maamul ah looma ogola inay wax ka beddelaan cuntada, qiimaha, qolalka, hoolalka aroosyada, gaarsiinta, ama macluumaadka hotelka.
              </p>
              <p className="text-stone-400 text-xs italic">
                Kaliya Ahmed Nuur Cali (Super Admin) ayaa nidaamka oo dhan wax ka beddeli kara.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
              <button
                onClick={() => setActiveAdminSubTab('orders')}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:brightness-110 text-stone-950 font-black text-xs flex items-center gap-2 shadow-lg shadow-amber-500/25 transition-all cursor-pointer"
              >
                <Utensils className="w-4 h-4" />
                <span>Ku Noqo Dalabaadka (Orders)</span>
              </button>
            </div>
          </div>
        ) : (
          <SuperAdminControls
            menuItems={menuItems}
            rooms={rooms}
            halls={halls}
            weddingHalls={weddingHalls}
            waiters={waiters}
            activeWaiter={activeWaiter}
            onUpdateItemPrice={onUpdateItemPrice}
            onUpdateItemImage={onUpdateItemImage}
            onAddNewItem={onAddNewItem}
            onDeleteItem={onDeleteItem}
            onAddNewHall={onAddNewHall}
            onUpdateHall={onUpdateHall}
            onDeleteHall={onDeleteHall}
            onAddNewWeddingHall={onAddNewWeddingHall}
            onUpdateWeddingHall={onUpdateWeddingHall}
            onDeleteWeddingHall={onDeleteWeddingHall}
            onAddNewRoom={onAddNewRoom}
            onUpdateRoom={onUpdateRoom}
            onDeleteRoom={onDeleteRoom}
            onUpdateFloorPrice={onUpdateFloorPrice}
            onSelectSuperAdminWaiter={onSelectSuperAdminWaiter}
            onAddNewWaiter={onAddNewWaiter}
            onEditWaiter={onEditWaiter}
            onDeleteWaiter={onDeleteWaiter}
            onUpdateWaiterAvatar={onUpdateWaiterAvatar}
            onUpdateStaffCredentials={onUpdateStaffCredentials}
            onClearStaffCredentials={onClearStaffCredentials}
            districts={districts}
            onAddNewDistrict={onAddNewDistrict}
            onUpdateDistrict={onUpdateDistrict}
            onDeleteDistrict={onDeleteDistrict}
            onToggleDistrictStatus={onToggleDistrictStatus}
            contactInfo={contactInfo}
            onUpdateContactInfo={onUpdateContactInfo}
            showToast={showToast}
          />
        )
      )}

      {/* Staff & Waiters Monitor View */}
      {activeAdminSubTab === 'staff' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-800 pb-4">
            <div>
              <h3 className="text-xl font-extrabold text-stone-100 flex items-center gap-2">
                <Users className="w-5 h-5 text-amber-400" />
                <span>Kormeerka Shaqaalaha & Waiters-ka Hotelka</span>
              </h3>
              <p className="text-xs text-stone-400 mt-1">
                Ahmed Ali Nur (Super Admin) wuxuu ku dari karaa waiter cusub, qof kasta oo shaqaalaha ka mid ahna wuxuu profile-ka saaran karaa sawirkiisa.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-stone-900 border border-stone-700 text-xs text-amber-300 font-bold">
                Wadarta Shaqaalaha: {waiters.length}
              </span>
              {isSuperAdmin && (
                <button
                  onClick={() => setIsAddWaiterModalOpen(true)}
                  className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:brightness-110 text-stone-950 font-black text-xs shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>+ Ku dar Waiter Cusub</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {waiters.map((waiter) => {
              const isCurrent = waiter.id === activeWaiter.id;
              const isSuper = !!waiter.isSuperAdmin;
              return (
                <div
                  key={waiter.id}
                  className={`glass-panel rounded-3xl p-6 border transition-all duration-300 relative overflow-hidden flex flex-col justify-between ${
                    isCurrent
                      ? 'border-amber-400 shadow-xl shadow-amber-500/15 bg-amber-500/[0.04]'
                      : 'border-stone-800 hover:border-stone-700'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div
                        className="relative group cursor-pointer"
                        onClick={() => setPhotoModalWaiter(waiter)}
                        title="Guji si aad sawirka profile-ka u saarto ama u beddesho"
                      >
                        <img
                          src={waiter.avatar}
                          alt={waiter.name}
                          className="w-16 h-16 rounded-2xl object-cover border-2 border-amber-400/80 shadow-md transition-all group-hover:brightness-75"
                        />
                        <div className="absolute inset-0 rounded-2xl bg-black/40 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-amber-300 transition-opacity">
                          <Camera className="w-5 h-5" />
                          <span className="text-[8px] font-black uppercase">Sawir</span>
                        </div>
                        <span className="absolute -bottom-1 -right-1 flex h-4 w-4">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 border-2 border-stone-950"></span>
                        </span>
                      </div>

                      <div className="flex flex-col items-end gap-1.5">
                        {isSuper && (
                          <span className="px-2.5 py-1 rounded-full bg-gradient-to-r from-amber-500/20 to-yellow-500/20 text-amber-300 border border-amber-400/50 text-[10px] font-black uppercase flex items-center gap-1">
                            <Crown className="w-3 h-3 text-amber-400" />
                            <span>Awoodda Buuxda</span>
                          </span>
                        )}
                        {isCurrent ? (
                          <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-black uppercase">
                            Hadda Shaqeynaya
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full bg-stone-900 text-stone-400 border border-stone-800 text-[10px] font-bold">
                            Karti Buuxda
                          </span>
                        )}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-lg font-black text-stone-100 flex items-center gap-2">
                        <span>{waiter.name}</span>
                        {isSuper && <Crown className="w-4 h-4 text-amber-400 shrink-0" />}
                      </h4>
                      <p className="text-xs text-amber-400 font-bold">{waiter.role}</p>
                      <p className="text-xs text-stone-400 mt-1 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-stone-500" />
                        <span>{waiter.activeShift}</span>
                      </p>
                      <p className="text-xs text-stone-300 mt-1 flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-stone-500" />
                        <span>{waiter.phone}</span>
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setPhotoModalWaiter(waiter)}
                      className="w-full py-2 rounded-xl text-xs font-bold bg-stone-900/90 hover:bg-stone-800 text-stone-300 hover:text-amber-300 border border-stone-800 hover:border-amber-500/40 flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                    >
                      <Camera className="w-3.5 h-3.5 text-amber-400" />
                      <span>Saar/Beddel Sawirka Profile-ka</span>
                    </button>

                    <div className="pt-2 border-t border-stone-800/80 grid grid-cols-2 gap-2 text-center">
                      <div className="p-2 rounded-xl bg-stone-900/80 border border-stone-800">
                        <span className="text-[10px] text-stone-400 block">Dalabyo Guuleystay</span>
                        <span className="text-sm font-black text-amber-300">{waiter.completedOrdersCount}+</span>
                      </div>
                      <div className="p-2 rounded-xl bg-stone-900/80 border border-stone-800">
                        <span className="text-[10px] text-stone-400 block">Qiimeynta</span>
                        <div className="flex items-center justify-center gap-1 text-amber-400 text-sm font-black">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          <span>{waiter.rating}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 mt-2 space-y-2">
                    {/* Action buttons: Only Super Admin (Ahmed Nuur Cali) can edit or delete staff */}
                    {isSuperAdmin && (
                      <div className="grid grid-cols-2 gap-2 pb-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingWaiter(waiter);
                          }}
                          className="py-1.5 px-2 rounded-xl text-xs font-bold bg-stone-900/90 hover:bg-stone-800 text-stone-200 hover:text-amber-300 border border-stone-800 hover:border-amber-500/40 flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                          title="Wax ka beddel macluumaadka waiter-ka"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-amber-400" />
                          <span>Wax Ka Beddel</span>
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setWaiterToDelete(waiter);
                          }}
                          disabled={waiters.length <= 1 || isSuper}
                          className={`py-1.5 px-2 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
                            waiters.length <= 1 || isSuper
                              ? 'bg-stone-950 text-stone-600 border-stone-800 cursor-not-allowed opacity-50'
                              : 'bg-red-500/10 hover:bg-red-500/20 text-red-400 border-red-500/30 hover:border-red-500/50 cursor-pointer'
                          }`}
                          title={isSuper ? "Super Admin-ka lama tirtiri karo" : "Tirtir waiter-kan"}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Tirtir Waiter</span>
                        </button>
                      </div>
                    )}

                    <button
                      onClick={() => {
                        handleAttemptSelectWaiter(waiter);
                        if (!waiter.isSuperAdmin && !waiter.name.toLowerCase().includes('ahmed')) {
                          setActiveAdminSubTab('orders');
                        }
                      }}
                      className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        isCurrent
                          ? 'bg-amber-500 text-stone-950 font-black shadow-md'
                          : 'bg-stone-900 hover:bg-stone-800 text-stone-200 border border-stone-700 hover:border-amber-400'
                      }`}
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                      <span>{isCurrent ? 'Kani waa Waiter-ka Dooran' : 'Dooro Shaqaalahan'}</span>
                    </button>

                    {isSuper ? (
                      <button
                        onClick={() => handleAttemptOpenSuperAdmin()}
                        className="w-full py-2 rounded-xl text-xs font-black bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                      >
                        <Crown className="w-3.5 h-3.5 text-amber-400" />
                        <span>Furo Awoodda Buuxda (Super Admin)</span>
                      </button>
                    ) : (
                      <div className="w-full py-2 rounded-xl text-xs font-bold bg-stone-950/80 text-stone-500 border border-stone-800/80 flex items-center justify-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-stone-600" />
                        <span>Shaqaale Caadi ah (Awood Ma Laha)</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Orders Management View */}
      {activeAdminSubTab === 'orders' && (
        <>
          {/* Waiter Profile Bar & Shift Overview */}
          <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-amber-500/30 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="flex items-center space-x-4">
              <div
                className="relative group cursor-pointer"
                onClick={() => setPhotoModalWaiter(activeWaiter)}
                title="Guji si aad sawirkaaga profile-ka u saarto ama u beddesho"
              >
                <img
                  src={activeWaiter.avatar}
                  alt={activeWaiter.name}
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-amber-400 shadow-xl shadow-amber-500/20 transition-all group-hover:brightness-75"
                />
                <div className="absolute inset-0 rounded-2xl bg-black/40 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-amber-300 transition-opacity">
                  <Camera className="w-5 h-5" />
                  <span className="text-[9px] font-black uppercase">Beddel</span>
                </div>
                <span className="absolute -bottom-1 -right-1 flex h-4 w-4">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 border-2 border-stone-950"></span>
                </span>
              </div>

              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-black text-stone-100">
                    {activeWaiter.name}
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold border border-emerald-500/30">
                    Active Shift
                  </span>
                  {activeWaiter.isSuperAdmin && (
                    <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-500/20 to-yellow-500/20 text-amber-300 text-xs font-black border border-amber-400/50 flex items-center gap-1 shadow-sm">
                      <Crown className="w-3 h-3 text-amber-400" />
                      <span>Super Admin</span>
                    </span>
                  )}
                </div>
                <p className="text-xs text-amber-300 font-bold">{activeWaiter.role}</p>
                <p className="text-xs text-stone-400 flex items-center gap-2">
                  <span>{activeWaiter.activeShift}</span>
                  <span>•</span>
                  <span className="text-stone-300">{activeWaiter.phone}</span>
                </p>
              </div>
            </div>

            {/* Waiter Controls & Shift Actions */}
            <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
              {isSuperAdmin ? (
                <button
                  id="open-superadmin-quick-btn"
                  onClick={() => setActiveAdminSubTab('superadmin')}
                  className="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-500 hover:brightness-110 text-stone-950 font-black text-xs rounded-xl shadow-lg shadow-amber-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Crown className="w-4 h-4" />
                  <span>Awoodda Buuxda (Super Admin)</span>
                </button>
              ) : (
                <button
                  id="open-superadmin-quick-verify-btn"
                  onClick={handleAttemptOpenSuperAdmin}
                  className="px-3.5 py-2.5 bg-stone-900/90 hover:bg-amber-500/15 text-amber-400 font-bold text-xs rounded-xl border border-amber-500/30 hover:border-amber-400 transition-all flex items-center gap-1.5 cursor-pointer"
                  title="Gal ID-ga iyo Password-ka Super Admin"
                >
                  <Lock className="w-4 h-4 text-amber-400" />
                  <span>Super Admin (ID & Pass)</span>
                </button>
              )}

              <button
                id="change-my-avatar-btn"
                onClick={() => setPhotoModalWaiter(activeWaiter)}
                className="px-3.5 py-2.5 bg-stone-900 hover:bg-stone-800 text-stone-200 hover:text-amber-300 font-bold text-xs rounded-xl border border-stone-700 hover:border-amber-500/50 transition-all flex items-center gap-1.5 cursor-pointer"
                title="Saar ama beddel sawirkaaga profile-ka"
              >
                <Camera className="w-4 h-4 text-amber-400" />
                <span>Saar Sawirkaaga</span>
              </button>

              {isSuperAdmin && (
                <button
                  id="switch-waiter-btn"
                  onClick={() => setShowWaiterSelectModal(true)}
                  className="px-4 py-2.5 bg-stone-900 hover:bg-stone-800 text-amber-400 font-bold text-xs rounded-xl border border-stone-700 hover:border-amber-500/50 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCw className="w-4 h-4" />
                  <span>Beddel Waiter-ka</span>
                </button>
              )}

              <button
                id="simulate-order-btn"
                onClick={onAddSampleOrder}
                className="px-4 py-2.5 bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 font-bold text-xs rounded-xl border border-amber-500/30 transition-all flex items-center gap-1.5 cursor-pointer"
                title="Tijaabi Dalab Cusub oo Toos ah"
              >
                <PlusCircle className="w-4 h-4 text-amber-400" />
                <span>+ Tijaabi Dalab Toos ah</span>
              </button>
            </div>
          </div>

      {/* KPI Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="glass-panel p-4 rounded-2xl space-y-1">
          <span className="text-[10px] text-stone-400 uppercase font-bold tracking-wider">New Incoming Orders</span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-black text-amber-400">{pendingCount}</span>
            <Bell className="w-5 h-5 text-amber-400 animate-bounce" />
          </div>
        </div>

        <div className="glass-panel p-4 rounded-2xl space-y-1">
          <span className="text-[10px] text-stone-400 uppercase font-bold tracking-wider">In Kitchen Prep</span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-black text-blue-400">{preparingCount}</span>
            <Clock className="w-5 h-5 text-blue-400" />
          </div>
        </div>

        <div className="glass-panel p-4 rounded-2xl space-y-1">
          <span className="text-[10px] text-stone-400 uppercase font-bold tracking-wider">Served & Delivered</span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-black text-emerald-400">{completedCount}</span>
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          </div>
        </div>

        <div className="glass-panel p-4 rounded-2xl space-y-1">
          <span className="text-[10px] text-stone-400 uppercase font-bold tracking-wider">Total Sales Volume</span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-black text-amber-300">${totalRevenue.toFixed(2)}</span>
            <DollarSign className="w-5 h-5 text-amber-400" />
          </div>
        </div>
      </div>

      {/* Live Orders Section */}
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-800 pb-4">
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-extrabold text-stone-100 flex items-center gap-2">
              <Utensils className="w-5 h-5 text-amber-400" />
              <span>Live Order Stream</span>
            </h2>
            <span className="bg-amber-500/20 text-amber-300 text-xs font-black px-2.5 py-0.5 rounded-full border border-amber-500/40">
              {filteredOrders.length} Orders
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {isSuperAdmin && completedCount > 0 && (
              <button
                onClick={onClearCompletedOrders}
                className="text-xs text-stone-400 hover:text-amber-400 transition-colors px-2.5 py-1 rounded-lg bg-stone-900 border border-stone-800 hover:border-amber-500/40 cursor-pointer"
              >
                Clear Delivered ({completedCount})
              </button>
            )}

            {isSuperAdmin && orders.length > 0 && (
              <button
                id="clear-all-orders-btn"
                onClick={() => setShowClearAllModal(true)}
                className="px-3 py-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-bold rounded-lg border border-red-500/20 hover:border-red-500/40 transition-all flex items-center gap-1.5 cursor-pointer"
                title="Tirtir dhammaan dalabyada / Delete all orders (Super Admin)"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Tirtir Dhammaan ({orders.length})</span>
              </button>
            )}
          </div>
        </div>

        {/* Filter and Search Orders */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Status buttons */}
          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1">
            {[
              { id: 'all', label: 'All Orders' },
              { id: 'New', label: 'New' },
              { id: 'Preparing', label: 'Preparing' },
              { id: 'Delivered', label: 'Delivered' },
            ].map((st) => (
              <button
                key={st.id}
                onClick={() => setFilterStatus(st.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  filterStatus === st.id
                    ? 'bg-amber-500 text-stone-950 font-black'
                    : 'bg-stone-900 text-stone-300 hover:bg-stone-800 border border-stone-800'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          {/* Search bar */}
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search guest name, ID or table..."
              className="w-full bg-stone-900 border border-stone-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-stone-100 focus:outline-none focus:border-amber-500 transition-all placeholder-stone-600"
            />
          </div>
        </div>

        {/* Order Cards List */}
        {filteredOrders.length === 0 ? (
          <div className="glass-panel rounded-3xl p-12 text-center space-y-3">
            <Bell className="w-10 h-10 text-stone-600 mx-auto" />
            <h3 className="text-base font-bold text-stone-300">No active orders in this view</h3>
            <p className="text-xs text-stone-500">
              Incoming orders from dining hall tables, apartment suites, or delivery will show in real-time here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => {
              let badgeColor = 'bg-amber-500/20 text-amber-400 border-amber-500/30';
              if (order.status === 'Preparing') badgeColor = 'bg-blue-500/20 text-blue-400 border-blue-500/30';
              if (order.status === 'Delivered') badgeColor = 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
              if (order.status === 'Cancelled') badgeColor = 'bg-red-500/20 text-red-400 border-red-500/30';

              return (
                <div
                  key={order.id}
                  id={`order-card-${order.id}`}
                  className="glass-panel glass-panel-hover rounded-3xl p-5 sm:p-6 space-y-4 border border-stone-800"
                >
                  {/* Top Bar: Order ID, Type badge, Status & Time */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-800 pb-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-black text-amber-400 text-sm tracking-wider">
                        {order.id}
                      </span>
                      <span className="text-xs px-3 py-1 rounded-xl bg-stone-900 text-stone-200 font-bold border border-stone-700 flex items-center gap-1.5">
                        <MapPin className="w-3 h-3 text-amber-400" />
                        <span>{order.details}</span>
                      </span>
                      {order.apartmentGuestId && (
                        <span className="text-xs px-2.5 py-1 rounded-xl bg-amber-500/20 text-amber-300 font-mono font-black border border-amber-500/40 flex items-center gap-1">
                          <Key className="w-3 h-3 text-amber-400" />
                          <span>Guest ID: {order.apartmentGuestId}</span>
                        </span>
                      )}
                      {order.bookingChannel === 'whatsapp' && (
                        <span className="text-xs px-2.5 py-1 rounded-xl bg-emerald-500/20 text-emerald-300 font-black border border-emerald-500/40 flex items-center gap-1.5 shadow-sm">
                          <MessageCircle className="w-3 h-3 text-emerald-400" />
                          <span>WhatsApp Booking 📱</span>
                        </span>
                      )}
                      {order.checkInDate && order.type === 'apartment' && (
                        <span className="text-xs px-2.5 py-1 rounded-xl bg-stone-900 text-stone-200 border border-stone-700 flex items-center gap-1.5 font-mono">
                          <Calendar className="w-3 h-3 text-amber-400" />
                          <span>Check-in: {order.checkInDate}{order.nights ? ` (${order.nights}N)` : ''}</span>
                        </span>
                      )}
                      {order.type === 'wedding' && (
                        <span className="text-xs px-2.5 py-1 rounded-xl bg-gradient-to-r from-rose-500/25 to-amber-500/25 text-amber-300 font-black border border-amber-500/40 flex items-center gap-1.5 shadow-sm">
                          {order.eventType === 'regular' ? (
                            <>
                              <PartyPopper className="w-3 h-3 text-amber-400" />
                              <span>Xaflad Caadi ah 🎉</span>
                            </>
                          ) : (
                            <>
                              <Heart className="w-3 h-3 text-rose-400 fill-rose-400" />
                              <span>Aroos & Munaasabad 💍</span>
                            </>
                          )}
                        </span>
                      )}
                      {order.weddingDate && (
                        <span className="text-xs px-2.5 py-1 rounded-xl bg-stone-900 text-stone-200 border border-stone-700 flex items-center gap-1.5 font-mono">
                          <Calendar className="w-3 h-3 text-amber-400" />
                          <span>Taariikhda: {order.weddingDate}</span>
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-[11px] text-stone-400 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-stone-500" /> {order.createdAt}
                      </span>
                      <span className={`text-xs px-3 py-0.5 rounded-full font-extrabold border ${badgeColor}`}>
                        {order.status}
                      </span>
                    </div>
                  </div>

                  {/* Order Body Details Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div>
                      <span className="text-[10px] text-stone-500 uppercase font-bold block mb-1">Customer / Guest</span>
                      <p className="font-bold text-stone-200 text-sm">{order.customerName}</p>
                      <p className="text-stone-400 text-[11px] flex items-center gap-1 mt-0.5">
                        <Phone className="w-3 h-3 text-amber-400" /> {order.phone}
                      </p>
                    </div>

                    <div>
                      <span className="text-[10px] text-stone-500 uppercase font-bold block mb-1">
                        Order Items {order.items && order.items.length > 0 ? `(${order.items.length})` : ''}
                      </span>
                      {order.items && order.items.length > 0 ? (
                        <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                          {order.items.map((item, itemIdx) => (
                            <div
                              key={itemIdx}
                              className="flex items-center justify-between text-xs bg-stone-900/70 px-2.5 py-1.5 rounded-xl border border-stone-800 group hover:border-stone-700 transition-colors"
                            >
                              <div className="flex items-center gap-1.5 truncate">
                                <span className="font-bold text-amber-400 text-xs">{item.qty}x</span>
                                <span className="text-stone-200 font-medium truncate">{item.name}</span>
                              </div>
                              <div className="flex items-center gap-2 flex-shrink-0">
                                <span className="text-amber-400/90 text-[11px] font-bold">
                                  ${(item.price * item.qty).toFixed(2)}
                                </span>
                                {isSuperAdmin && onDeleteItemFromOrder && (
                                  <button
                                    onClick={() => onDeleteItemFromOrder(order.id, itemIdx)}
                                    className="p-1 text-stone-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                                    title={`Ka saar ${item.name} dalabka`}
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="font-bold text-amber-300 leading-snug">{order.itemsSummary}</p>
                      )}
                      {order.notes && (
                        <p className="text-stone-400 text-[11px] mt-1.5 italic bg-stone-900/40 p-1.5 rounded-lg border border-stone-800/80">
                          Xusuusin: "{order.notes}"
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <div>
                        <span className="text-[10px] text-stone-500 uppercase font-bold block mb-0.5">Order Total</span>
                        <div className="flex items-baseline gap-2">
                          <p className="text-lg font-black text-amber-400">${order.total.toFixed(2)}</p>
                          {order.deliveryFee > 0 && (
                            <span className="text-[10px] text-stone-400 font-mono">
                              (Del: ${order.deliveryFee.toFixed(2)})
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-stone-500">
                          {order.deliveryFee > 0 ? `Subtotal: $${order.subtotal.toFixed(2)}` : 'Complimentary In-House Service'}
                        </span>
                      </div>

                      {/* 1. Tax Calculation (Canshuurta 5% ama La Beddelay) - Compact */}
                      <div className="bg-stone-900/80 border border-stone-800/90 rounded-xl p-2 space-y-1 text-[11px] shadow-sm">
                        <div className="flex items-center justify-between text-stone-300">
                          <span className="text-[10px] uppercase font-bold text-stone-400 flex items-center gap-1">
                            <Receipt className="w-3 h-3 text-amber-400 shrink-0" />
                            <span>
                              {order.tax === 0 ? 'Tax (0% Canshuur Dhaaf)' : order.tax !== undefined ? 'Tax (Canshuur)' : 'Tax (5% Canshuur)'}
                            </span>
                          </span>
                          <div className="flex items-center gap-1">
                            <span className="font-mono font-bold text-amber-300">
                              {order.tax === 0 ? '$0.00' : `+$${(order.tax !== undefined ? order.tax : (order.subtotal * 0.05)).toFixed(2)}`}
                            </span>
                            {isSuperAdmin && (
                              <button
                                type="button"
                                onClick={() => setReceiptModalOrder(order)}
                                className="p-0.5 text-amber-400 hover:text-amber-200 hover:bg-amber-500/20 rounded transition-all cursor-pointer"
                                title="Wax ka beddel Canshuurta (Tax) marka aad daabacayso"
                              >
                                <Edit3 className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-stone-500 pt-1 border-t border-stone-800/60 font-mono">
                          <span>Items: ${order.subtotal.toFixed(2)}</span>
                          <span className="text-stone-300 font-bold">Wadarta: ${order.total.toFixed(2)}</span>
                        </div>
                      </div>

                      {/* 2. Receipt (Rasiidka Dalabka) - Compact */}
                      <div className="bg-stone-900/80 border border-stone-800/90 rounded-xl p-2 flex items-center justify-between gap-1.5 shadow-sm">
                        <div className="min-w-0">
                          <span className="text-[9px] uppercase font-bold text-stone-500 block leading-tight">
                            Receipt / Rasiid
                          </span>
                          <span className="font-mono text-[11px] font-bold text-amber-400 truncate block mt-0.5">
                            {order.receiptNumber || `RCP-${order.id.replace(/[^0-9]/g, '') || '701'}`}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setReceiptModalOrder(order)}
                          className="px-2 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500 hover:text-stone-950 text-amber-400 border border-amber-500/30 text-[10px] font-black transition-all flex items-center gap-1 cursor-pointer shrink-0"
                          title="Fur, Wax ka beddel Canshuurta oo Daabac Rasiidka"
                        >
                          <Printer className="w-3 h-3" />
                          <span>Beddel Tax & Daabac</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons for Waiter */}
                  <div className="pt-3 border-t border-stone-800 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-stone-400 mr-1">Update Status:</span>

                      {order.status !== 'Preparing' && (
                        <button
                          onClick={() => onUpdateOrderStatus(order.id, 'Preparing')}
                          className="px-3 py-1.5 bg-blue-500/20 hover:bg-blue-500 hover:text-white text-blue-300 text-xs font-bold rounded-xl transition-all border border-blue-500/30 cursor-pointer"
                        >
                          Mark Preparing
                        </button>
                      )}

                      {order.status !== 'Delivered' && (
                        <button
                          onClick={() => onUpdateOrderStatus(order.id, 'Delivered')}
                          className="px-3 py-1.5 bg-emerald-500/20 hover:bg-emerald-500 hover:text-stone-950 text-emerald-300 text-xs font-bold rounded-xl transition-all border border-emerald-500/30 cursor-pointer"
                        >
                          Mark Delivered
                        </button>
                      )}

                      {order.status !== 'Cancelled' && (
                        <button
                          onClick={() => onUpdateOrderStatus(order.id, 'Cancelled')}
                          className="px-2.5 py-1.5 bg-stone-900 hover:bg-red-500/20 text-stone-400 hover:text-red-400 text-xs rounded-xl transition-all border border-stone-800 cursor-pointer"
                        >
                          Cancel
                        </button>
                      )}
                    </div>

                    {/* Delete Order Button (Super Admin Only) */}
                    {isSuperAdmin && (
                      <button
                        id={`delete-order-btn-${order.id}`}
                        onClick={() => setOrderToDelete(order)}
                        className="px-3 py-1.5 bg-red-500/15 hover:bg-red-600 hover:text-white text-red-400 text-xs font-bold rounded-xl border border-red-500/30 transition-all flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-95"
                        title="Tirtir dalabkan / Delete this order (Super Admin)"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Tirtir Dalabka</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
        </>
      )}

      {/* Delete Single Order Confirmation Modal */}
      {orderToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="glass-panel rounded-3xl max-w-md w-full p-6 space-y-5 border border-red-500/40 shadow-2xl">
            <div className="w-12 h-12 rounded-2xl bg-red-500/20 text-red-400 flex items-center justify-center border border-red-500/40 mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-xl font-extrabold text-stone-100">
                Ma hubtaa inaad tirtirto dalabkan?
              </h3>
              <p className="text-xs text-stone-400">
                Dalabka <span className="font-bold text-amber-400">#{orderToDelete.id}</span> oo uu leeyahay <span className="font-bold text-stone-200">{orderToDelete.customerName}</span> waa la tirtiri doonaa nidaamkana waa laga saari doonaa.
              </p>
            </div>

            <div className="bg-stone-900/80 p-3.5 rounded-2xl border border-stone-800 text-xs space-y-1.5">
              <div className="flex justify-between text-stone-400">
                <span>Goobta / Faahfaahinta:</span>
                <span className="font-bold text-stone-200">{orderToDelete.details}</span>
              </div>
              <div className="flex justify-between text-stone-400">
                <span>Wadarta Dalabka:</span>
                <span className="font-black text-amber-400">${orderToDelete.total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-stone-400">
                <span>Cuntooyinka:</span>
                <span className="font-medium text-stone-300 truncate max-w-[200px]">{orderToDelete.itemsSummary}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                id="cancel-delete-order-btn"
                onClick={() => setOrderToDelete(null)}
                className="py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-300 font-bold text-xs border border-stone-800 transition-all cursor-pointer"
              >
                Ka Noqo (Cancel)
              </button>
              <button
                id="confirm-delete-order-btn"
                onClick={() => {
                  onDeleteOrder(orderToDelete.id);
                  setOrderToDelete(null);
                }}
                className="py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-lg shadow-red-600/30 transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span>Haa, Tirtir</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clear All Orders Confirmation Modal */}
      {showClearAllModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="glass-panel rounded-3xl max-w-md w-full p-6 space-y-5 border border-red-500/40 shadow-2xl">
            <div className="w-12 h-12 rounded-2xl bg-red-500/20 text-red-400 flex items-center justify-center border border-red-500/40 mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-xl font-extrabold text-stone-100">
                Tirtir Dhammaan Dalabyada?
              </h3>
              <p className="text-xs text-stone-400">
                Dhammaan {orders.length} dalab ee ku jira qulqulka waiter-ka waa la tirtiri doonaa. Tallaabadan dib looma noqon karo.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => setShowClearAllModal(false)}
                className="py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-300 font-bold text-xs border border-stone-800 transition-all cursor-pointer"
              >
                Ka Noqo (Cancel)
              </button>
              <button
                id="confirm-clear-all-orders-btn"
                onClick={() => {
                  if (onClearAllOrders) onClearAllOrders();
                  setShowClearAllModal(false);
                }}
                className="py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-lg shadow-red-600/30 transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span>Haa, Dhammaan Tirtir</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Switch Waiter Modal */}
      {showWaiterSelectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="glass-panel rounded-3xl max-w-md w-full p-6 space-y-6 border border-amber-500/40">
            <h3 className="text-xl font-extrabold text-stone-100 flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-amber-400" />
              <span>Select Active Duty Waiter</span>
            </h3>

            <div className="space-y-3">
              {waiters.map((waiter) => {
                const isCurrent = waiter.id === activeWaiter.id;
                const isSuper = !!waiter.isSuperAdmin;
                return (
                  <div
                    key={waiter.id}
                    onClick={() => {
                      setShowWaiterSelectModal(false);
                      handleAttemptSelectWaiter(waiter);
                    }}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center space-x-3.5 ${
                      isCurrent
                        ? 'bg-amber-500/15 border-amber-400'
                        : 'bg-stone-900/80 border-stone-800 hover:border-amber-500/40'
                    }`}
                  >
                    <img
                      src={waiter.avatar}
                      alt={waiter.name}
                      className="w-12 h-12 rounded-xl object-cover"
                    />
                    <div className="flex-grow">
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-stone-100 text-sm">{waiter.name}</h4>
                        {isSuper && (
                          <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[9px] font-black border border-amber-500/30 flex items-center gap-0.5">
                            <Crown className="w-2.5 h-2.5 text-amber-400" />
                            <span>Super Admin</span>
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-amber-400">{waiter.role}</p>
                      <p className="text-[10px] text-stone-400">{waiter.activeShift}</p>
                    </div>
                    {isCurrent && (
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
                    )}
                  </div>
                );
              })}
            </div>

            <button
              onClick={() => setShowWaiterSelectModal(false)}
              className="w-full py-3 bg-stone-900 hover:bg-stone-800 text-stone-300 font-bold text-xs rounded-xl cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Profile Photo Modal for any staff / active waiter */}
      <ProfilePhotoModal
        isOpen={!!photoModalWaiter}
        targetWaiter={photoModalWaiter}
        onClose={() => setPhotoModalWaiter(null)}
        onSaveAvatar={onUpdateWaiterAvatar}
      />

      {/* Add New Waiter Modal */}
      <AddWaiterModal
        isOpen={isAddWaiterModalOpen}
        onClose={() => setIsAddWaiterModalOpen(false)}
        onAddNewWaiter={onAddNewWaiter}
        showToast={showToast}
      />

      {/* Edit Waiter Modal */}
      <EditWaiterModal
        isOpen={!!editingWaiter}
        onClose={() => setEditingWaiter(null)}
        waiter={editingWaiter}
        onSaveWaiter={(waiterId, updatedData) => {
          if (onEditWaiter) onEditWaiter(waiterId, updatedData);
        }}
        showToast={showToast}
      />

      {/* Delete Waiter Confirmation Modal */}
      {waiterToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="glass-panel rounded-3xl max-w-md w-full p-6 space-y-5 border border-red-500/40 shadow-2xl relative">
            <div className="w-12 h-12 rounded-2xl bg-red-500/20 text-red-400 flex items-center justify-center border border-red-500/40 mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-xl font-extrabold text-stone-100">
                Ma Hubtaa Inaad Tirtirto Waiter-kan?
              </h3>
              <p className="text-xs text-stone-300">
                <span className="font-bold text-amber-400">{waiterToDelete.name}</span> ({waiterToDelete.role}) si rasmi ah ayaa looga saari doonaa liiska shaqaalaha hotelka.
              </p>
            </div>

            {waiterToDelete.isSuperAdmin && (
              <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-xs text-amber-300">
                ⚠️ Waiter-kan waa <strong>Super Admin</strong>. Haddii aad tirtirto, awoodda maamulka waxay si toos ah ugu wareegi doontaa waiter kale.
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setWaiterToDelete(null)}
                className="py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-300 font-bold text-xs border border-stone-800 transition-all cursor-pointer"
              >
                Ka Noqo
              </button>
              <button
                type="button"
                onClick={() => {
                  if (onDeleteWaiter) onDeleteWaiter(waiterToDelete.id);
                  setWaiterToDelete(null);
                }}
                className="py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-lg shadow-red-600/30 transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span>Haa, Tirtir Waiter</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Super Admin Verification Modal (ID & Password Check) */}
      {showSuperAdminAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/85 backdrop-blur-md animate-in fade-in duration-200">
          <div 
            className="glass-panel w-full max-w-md rounded-3xl p-6 sm:p-7 border border-amber-500/40 shadow-2xl relative space-y-5 overflow-hidden animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Background Glow */}
            <div className="absolute -top-16 -right-16 w-36 h-36 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

            <button
              onClick={() => {
                setShowSuperAdminAuthModal(false);
                setVerifyError('');
              }}
              className="absolute top-4 right-4 p-2 rounded-xl text-stone-400 hover:text-stone-100 hover:bg-stone-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center shadow-lg shadow-amber-500/20 shrink-0">
                <Crown className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-black text-stone-100 flex items-center gap-2">
                  <span>Hubinta Super Admin</span>
                  <span className="bg-amber-500 text-stone-950 text-[10px] font-black px-2 py-0.5 rounded-full uppercase">
                    👑 Ahmed
                  </span>
                </h3>
                <p className="text-xs text-stone-400 mt-0.5">
                  Geli ID-ga iyo Password-kaaga gaarka ah
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs leading-relaxed flex items-start gap-2.5">
              <Lock className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
              <span>
                Awoodda buuxda ee maamulka hotelka (tafatirka menu-ga, qolalka, hoolalka arooska, iyo qiimaha) waxaa leh kaliya <strong>Ahmed Nuur Cali</strong>.
              </span>
            </div>

            <form onSubmit={handleConfirmSuperAdminAuth} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-stone-300 mb-1.5 flex items-center justify-between">
                  <span>ID-ga Super Admin-ka:</span>
                  <span className="text-[10px] text-stone-500 font-mono">
                    Aqoonsi Gaar ah
                  </span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={verifyAdminId}
                    onChange={(e) => {
                      setVerifyAdminId(e.target.value);
                      if (verifyError) setVerifyError('');
                    }}
                    placeholder="Geli ID-gaaga gaarka ah"
                    autoFocus
                    className="w-full bg-stone-950/90 border border-stone-700 focus:border-amber-400 rounded-xl px-4 py-3 pl-11 text-stone-100 text-sm focus:outline-none focus:ring-1 focus:ring-amber-400 font-mono tracking-wide transition-all placeholder:text-stone-600"
                  />
                  <User className="w-5 h-5 text-amber-400 absolute left-3.5 top-3.5" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-stone-300 mb-1.5 flex items-center justify-between">
                  <span>Password-ka Super Admin-ka:</span>
                  <span className="text-[10px] text-stone-500 font-mono">
                    Furaha Sirta ah
                  </span>
                </label>
                <div className="relative">
                  <input
                    type={verifyShowPass ? 'text' : 'password'}
                    required
                    value={verifyAdminPass}
                    onChange={(e) => {
                      setVerifyAdminPass(e.target.value);
                      if (verifyError) setVerifyError('');
                    }}
                    placeholder="••••••••"
                    className="w-full bg-stone-950/90 border border-stone-700 focus:border-amber-400 rounded-xl px-4 py-3 pl-11 pr-11 text-stone-100 text-sm focus:outline-none focus:ring-1 focus:ring-amber-400 font-mono tracking-wide transition-all placeholder:text-stone-600"
                  />
                  <Lock className="w-5 h-5 text-amber-400 absolute left-3.5 top-3.5" />
                  <button
                    type="button"
                    onClick={() => setVerifyShowPass(!verifyShowPass)}
                    className="absolute right-3.5 top-3.5 text-stone-500 hover:text-stone-300 cursor-pointer"
                  >
                    {verifyShowPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* Quick autofill helper */}
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-stone-500">ID: <code className="text-amber-300">{getSuperAdminCredentials().id}</code> | Pass: <code className="text-amber-300">{getSuperAdminCredentials().password}</code></span>
                <button
                  type="button"
                  onClick={() => {
                    const c = getSuperAdminCredentials();
                    setVerifyAdminId(c.id);
                    setVerifyAdminPass(c.password);
                    setVerifyError('');
                  }}
                  className="text-amber-400 hover:text-amber-300 underline font-semibold cursor-pointer"
                >
                  Geli Default
                </button>
              </div>

              {verifyError && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />
                  <span>{verifyError}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowSuperAdminAuthModal(false);
                    setVerifyError('');
                  }}
                  className="py-3 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-300 font-bold text-xs border border-stone-800 transition-all cursor-pointer"
                >
                  Ka Noqo
                </button>
                <button
                  type="submit"
                  disabled={!verifyAdminId.trim() || !verifyAdminPass.trim()}
                  className="py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-stone-950 font-black text-xs shadow-lg shadow-amber-500/25 transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Crown className="w-4 h-4" />
                  <span>Xaqiiji & Gal 👑</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Luxury Customer Receipt Modal */}
      {receiptModalOrder && (
        <ReceiptModal
          order={receiptModalOrder}
          onClose={() => setReceiptModalOrder(null)}
          activeWaiterName={activeWaiter.name}
          isAdmin={isSuperAdmin}
          onUpdateOrderTax={onUpdateOrderTax}
        />
      )}
    </div>
  );
};
