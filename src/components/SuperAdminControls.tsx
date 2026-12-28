import React, { useState } from 'react';
import { MenuItem, Room, Hall, WeddingHall, WaiterProfile, DeliveryDistrict, ContactInfo } from '../types';
import { 
  Crown, 
  ShieldCheck, 
  ShieldAlert,
  UtensilsCrossed, 
  Coffee, 
  Building2, 
  DoorOpen, 
  Plus, 
  Trash2, 
  Edit3, 
  Check, 
  X, 
  Search, 
  Sparkles, 
  Users, 
  DollarSign,
  Star,
  Image as ImageIcon,
  Flame,
  AlertTriangle,
  UserPlus,
  Camera,
  Phone,
  Clock,
  Upload,
  Heart,
  Calendar,
  Truck,
  MapPin,
  PhoneCall,
  Mail,
  Lock,
  KeyRound,
  Eye,
  EyeOff,
  QrCode
} from 'lucide-react';
import { sounds } from '../utils/audio';
import { getSuperAdminCredentials, saveSuperAdminCredentials, getEffectiveStaffCredentials } from '../utils/adminAuth';
import { StaffCredentialsManager } from './StaffCredentialsManager';
import { INITIAL_CONTACT_INFO } from '../data/hotelData';
import { ProfilePhotoModal } from './ProfilePhotoModal';
import { EditWaiterModal } from './EditWaiterModal';
import { FoodImageUploader } from './FoodImageUploader';
import { EditItemImageModal } from './EditItemImageModal';
import { EditRoomModal } from './EditRoomModal';
import { EditHallModal } from './EditHallModal';
import { EditWeddingHallModal } from './EditWeddingHallModal';
import { AddDistrictModal } from './AddDistrictModal';
import { EditDistrictModal } from './EditDistrictModal';
import { EditContactModal } from './EditContactModal';
import { AdminQrCodeModal } from './AdminQrCodeModal';
import { RoomGalleryManager } from './RoomGalleryManager';
import { getDefaultGalleryUrls, getRoomGalleryPhotos } from '../data/apartmentGalleryAssets';

interface SuperAdminControlsProps {
  menuItems: MenuItem[];
  rooms: Room[];
  halls: Hall[];
  weddingHalls?: WeddingHall[];
  waiters: WaiterProfile[];
  activeWaiter: WaiterProfile;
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
  showToast: (title: string, desc: string) => void;
}

export const SuperAdminControls: React.FC<SuperAdminControlsProps> = ({
  menuItems,
  rooms,
  halls,
  weddingHalls = [],
  waiters,
  activeWaiter,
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
  contactInfo = INITIAL_CONTACT_INFO,
  onUpdateContactInfo,
  showToast
}) => {
  const [activeSection, setActiveSection] = useState<'menu' | 'halls' | 'wedding' | 'apartments' | 'waiters' | 'districts' | 'contact' | 'security' | 'staff_ids'>('menu');
  
  // Super Admin Credentials state
  const [adminSecurityId, setAdminSecurityId] = useState(() => getSuperAdminCredentials().id);
  const [adminSecurityPass, setAdminSecurityPass] = useState(() => getSuperAdminCredentials().password);
  const [adminConfirmPass, setAdminConfirmPass] = useState(() => getSuperAdminCredentials().password);
  const [showSecurityPass, setShowSecurityPass] = useState(false);
  const [securitySuccessMsg, setSecuritySuccessMsg] = useState('');
  const [securityErrorMsg, setSecurityErrorMsg] = useState('');
  
  // Delivery Districts state
  const [districtSearchQuery, setDistrictSearchQuery] = useState('');
  const [isAddDistrictModalOpen, setIsAddDistrictModalOpen] = useState(false);
  const [editingDistrict, setEditingDistrict] = useState<DeliveryDistrict | null>(null);
  const [districtToDelete, setDistrictToDelete] = useState<DeliveryDistrict | null>(null);
  const [editingDistrictFeeId, setEditingDistrictFeeId] = useState<string | null>(null);
  const [editingDistrictFeeVal, setEditingDistrictFeeVal] = useState<string>('');
  
  // Contact & Location state
  const [isEditContactModalOpen, setIsEditContactModalOpen] = useState(false);
  const [contactAddressInput, setContactAddressInput] = useState(contactInfo.address);
  const [contactPhoneInput, setContactPhoneInput] = useState(contactInfo.phone);
  const [contactEmailInput, setContactEmailInput] = useState(contactInfo.email);
  const [contactHoursInput, setContactHoursInput] = useState(contactInfo.operatingHours || '24/7 Furan');
  const [contactWhatsappInput, setContactWhatsappInput] = useState(contactInfo.whatsappNumber || '0638801669');
  
  // QR Code Modal state
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);

  // Menu search and filters
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'food' | 'drinks'>('all');

  // Inline Price Editing state
  const [editingItemId, setEditingItemId] = useState<number | null>(null);
  const [editingPriceValue, setEditingPriceValue] = useState<string>('');

  // Editing Item Image Modal state
  const [editingImageItem, setEditingImageItem] = useState<MenuItem | null>(null);

  // Delete Item Confirmation Modal
  const [itemToDelete, setItemToDelete] = useState<MenuItem | null>(null);

  // Edit / Delete Waiter state
  const [editingWaiter, setEditingWaiter] = useState<WaiterProfile | null>(null);
  const [waiterToDelete, setWaiterToDelete] = useState<WaiterProfile | null>(null);

  // Edit / Delete Room state
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [roomToDelete, setRoomToDelete] = useState<Room | null>(null);

  // Edit / Delete Hall state
  const [editingHall, setEditingHall] = useState<Hall | null>(null);
  const [hallToDelete, setHallToDelete] = useState<Hall | null>(null);

  // Edit / Delete Wedding Hall state
  const [editingWeddingHall, setEditingWeddingHall] = useState<WeddingHall | null>(null);
  const [weddingHallToDelete, setWeddingHallToDelete] = useState<WeddingHall | null>(null);
  const [weddingSearchQuery, setWeddingSearchQuery] = useState('');
  const [weddingStatusFilter, setWeddingStatusFilter] = useState<'all' | 'available' | 'booked'>('all');
  const [inlineWeddingPriceId, setInlineWeddingPriceId] = useState<string | null>(null);
  const [inlineWeddingPriceVal, setInlineWeddingPriceVal] = useState<string>('');
  const [isAddWeddingModalOpen, setIsAddWeddingModalOpen] = useState(false);

  // Wedding Hall Form State
  const [wedName, setWedName] = useState('');
  const [wedTheme, setWedTheme] = useState('');
  const [wedPrice, setWedPrice] = useState('2000');
  const [wedCapacity, setWedCapacity] = useState('800');
  const [wedDesc, setWedDesc] = useState('');
  const [wedImage, setWedImage] = useState('https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80');
  const [wedAmenities, setWedAmenities] = useState<string[]>([
    'VIP Bridal Suite & Private Dressing Room',
    '4K LED Giant Catwalk Screen & Stage',
    'VIP Red Carpet Entry & Golden Chairs',
    'Surround DJ & Live Audio Acoustic System',
    'Luxury Fresh Flower Arch & Table Decor'
  ]);

  // Room floor filtering & search
  const [selectedRoomFloor, setSelectedRoomFloor] = useState<number | 'all'>('all');
  const [roomSearchQuery, setRoomSearchQuery] = useState('');

  // Hall search
  const [hallSearchQuery, setHallSearchQuery] = useState('');

  // Inline Quick Price editing for Rooms
  const [inlineRoomPriceId, setInlineRoomPriceId] = useState<string | null>(null);
  const [inlineRoomPriceVal, setInlineRoomPriceVal] = useState<string>('');

  // Inline Quick Price editing for Halls
  const [inlineHallPriceNum, setInlineHallPriceNum] = useState<number | null>(null);
  const [inlineHallPriceVal, setInlineHallPriceVal] = useState<string>('');

  // Batch Floor Price Modal
  const [isBatchFloorModalOpen, setIsBatchFloorModalOpen] = useState(false);
  const [batchFloorNum, setBatchFloorNum] = useState<number>(1);
  const [batchFloorPriceVal, setBatchFloorPriceVal] = useState<string>('120');

  // Add Item Modals
  const [isAddFoodModalOpen, setIsAddFoodModalOpen] = useState(false);
  const [isAddDrinkModalOpen, setIsAddDrinkModalOpen] = useState(false);
  const [isAddHallModalOpen, setIsAddHallModalOpen] = useState(false);
  const [isAddRoomModalOpen, setIsAddRoomModalOpen] = useState(false);
  const [isAddWaiterModalOpen, setIsAddWaiterModalOpen] = useState(false);
  const [selectedWaiterForPhoto, setSelectedWaiterForPhoto] = useState<WaiterProfile | null>(null);

  // Waiter Form State
  const [waiterName, setWaiterName] = useState('');
  const [waiterRole, setWaiterRole] = useState('Senior Waiter & Hospitality Lead');
  const [waiterShift, setWaiterShift] = useState('Shift-ka Subaxnimo (06:00 AM - 02:00 PM)');
  const [waiterPhone, setWaiterPhone] = useState('+252 61 500 1122');
  const [waiterAvatar, setWaiterAvatar] = useState('https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80');

  // Food Form State
  const [foodName, setFoodName] = useState('');
  const [foodCategory, setFoodCategory] = useState<'main' | 'traditional' | 'desserts' | 'drinks'>('main');
  const [foodPrice, setFoodPrice] = useState('');
  const [foodDesc, setFoodDesc] = useState('');
  const [foodPrepTime, setFoodPrepTime] = useState('15-20 daqiiqo');
  const [foodImage, setFoodImage] = useState('https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80');

  // Drink Form State
  const [drinkName, setDrinkName] = useState('');
  const [drinkPrice, setDrinkPrice] = useState('');
  const [drinkDesc, setDrinkDesc] = useState('');
  const [drinkPrepTime, setDrinkPrepTime] = useState('5 daqiiqo');
  const [drinkImage, setDrinkImage] = useState('https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=80');

  // Hall Form State
  const [hallName, setHallName] = useState('');
  const [hallTheme, setHallTheme] = useState('');
  const [hallPrice, setHallPrice] = useState('75');
  const [hallCapacity, setHallCapacity] = useState('10');
  const [hallImage, setHallImage] = useState('https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80');

  // Room Form State
  const [roomType, setRoomType] = useState('');
  const [roomFloor, setRoomFloor] = useState('1');
  const [roomPrice, setRoomPrice] = useState('');
  const [roomBed, setRoomBed] = useState('1 King Bed + Balcony');
  const [roomSize, setRoomSize] = useState('55 m²');
  const [roomView, setRoomView] = useState('Ocean & City View');
  const [roomImage, setRoomImage] = useState('https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80');
  const [roomGalleryImages, setRoomGalleryImages] = useState<string[]>(() =>
    getDefaultGalleryUrls('https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80')
  );

  // Pre-curated Image Presets
  const foodImagePresets = [
    { label: 'Bariis & Hilib', url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80' },
    { label: 'Pizza Foornada', url: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80' },
    { label: 'Steak & Fries', url: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80' },
    { label: 'Kalluun & Baasto', url: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&q=80' },
    { label: 'Burger & Chips', url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80' },
    { label: 'Xalwo & Macaan', url: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=800&q=80' }
  ];

  const drinkImagePresets = [
    { label: 'Qare & Liin', url: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=80' },
    { label: 'Canbe Dabiici ah', url: 'https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=800&q=80' },
    { label: 'Shaah Caleen & Hayl', url: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80' },
    { label: 'Espresso / Cappuccino', url: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80' },
    { label: 'Avocado Smoothie', url: 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=800&q=80' }
  ];

  const hallImagePresets = [
    { label: 'Grand Royal Hall', url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80' },
    { label: 'VIP Lounge Hall', url: 'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=800&q=80' },
    { label: 'Garden Dining Room', url: 'https://images.unsplash.com/photo-1559329007-40df8a9345d8?auto=format&fit=crop&w=800&q=80' },
    { label: 'Oceanfront Pavilion', url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80' }
  ];

  const roomImagePresets = [
    { label: 'Royal Executive Suite', url: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80' },
    { label: 'Ocean View Apartment', url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80' },
    { label: 'Presidential Penthouse', url: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=800&q=80' },
    { label: 'Modern Studio Suite', url: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=800&q=80' }
  ];

  const waiterAvatarPresets = [
    { label: 'Hospitality 1', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80' },
    { label: 'Hospitality 2', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80' },
    { label: 'Hospitality 3', url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80' },
    { label: 'Hospitality 4', url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80' },
    { label: 'Hospitality 5', url: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=400&q=80' },
    { label: 'Hospitality 6', url: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=400&q=80' },
  ];

  // Filter menu items
  const filteredMenuItems = menuItems.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = 
      categoryFilter === 'all' ? true :
      categoryFilter === 'food' ? item.category !== 'drinks' :
      item.category === 'drinks';
    return matchesSearch && matchesCat;
  });

  // Handle price save
  const handleSavePrice = (itemId: number) => {
    const val = parseFloat(editingPriceValue);
    if (!isNaN(val) && val > 0) {
      onUpdateItemPrice(itemId, val);
      setEditingItemId(null);
      setEditingPriceValue('');
      sounds.playAddChime();
      showToast("Qiimaha Waa La Beddelay!", `Qiimaha cusub waa $${val.toFixed(2)}.`);
    }
  };

  // Handle Add Food Form Submit
  const handleAddFoodSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!foodName.trim() || !foodPrice.trim()) return;

    const priceNum = parseFloat(foodPrice);
    if (isNaN(priceNum) || priceNum <= 0) return;

    onAddNewItem({
      name: foodName.trim(),
      category: foodCategory,
      price: priceNum,
      description: foodDesc.trim() || 'Cunto macaan oo si dabiici ah loogu kariyay jikada Hotel Restaurant.',
      image: foodImage,
      rating: 5.0,
      prepTime: foodPrepTime,
      isSpecial: true
    });

    sounds.playAddChime();
    showToast(
      foodCategory === 'drinks' ? "Cabitaan Cusub Waa La Kordhiyay!" : "Cunto Cusub Waa La Kordhiyay!", 
      `${foodName} ayaa lagu daray menu-ga.`
    );
    setFoodName('');
    setFoodPrice('');
    setFoodDesc('');
    setIsAddFoodModalOpen(false);
  };

  // Handle Add Drink Form Submit
  const handleAddDrinkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!drinkName.trim() || !drinkPrice.trim()) return;

    const priceNum = parseFloat(drinkPrice);
    if (isNaN(priceNum) || priceNum <= 0) return;

    onAddNewItem({
      name: drinkName.trim(),
      category: 'drinks',
      price: priceNum,
      description: drinkDesc.trim() || 'Cabitaan qabow oo dabiici ah, xilligan cusub la shiiday.',
      image: drinkImage,
      rating: 5.0,
      prepTime: drinkPrepTime,
      isSpecial: true
    });

    sounds.playAddChime();
    showToast("Cabitaan Cusub Waa La Kordhiyay!", `${drinkName} ayaa lagu daray menu-ga cabitaannada.`);
    setDrinkName('');
    setDrinkPrice('');
    setDrinkDesc('');
    setIsAddDrinkModalOpen(false);
  };

  // Handle Add Hall Submit
  const handleAddHallSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hallName.trim()) return;

    const capNum = parseInt(hallCapacity) || 10;
    const priceNum = parseFloat(hallPrice) || 75;

    onAddNewHall({
      name: hallName.trim(),
      theme: hallTheme.trim() || hallName.trim(),
      capacity: capNum,
      price: priceNum,
      image: hallImage
    });

    sounds.playAddChime();
    showToast("Hool Cusub Waa La Kordhiyay!", `${hallName} ($${priceNum}) oo leh ${capNum} miis ayaa lagu daray nidaamka.`);
    setHallName('');
    setHallTheme('');
    setHallPrice('75');
    setIsAddHallModalOpen(false);
  };

  // Handle Save Room Price inline
  const handleSaveInlineRoomPrice = (roomId: string) => {
    const val = parseFloat(inlineRoomPriceVal);
    if (!isNaN(val) && val > 0 && onUpdateRoom) {
      onUpdateRoom(roomId, { pricePerNight: val });
      setInlineRoomPriceId(null);
      setInlineRoomPriceVal('');
      sounds.playAddChime();
    }
  };

  // Handle Save Hall Price inline
  const handleSaveInlineHallPrice = (hallNum: number) => {
    const val = parseFloat(inlineHallPriceVal);
    if (!isNaN(val) && val >= 0 && onUpdateHall) {
      onUpdateHall(hallNum, { price: val });
      setInlineHallPriceNum(null);
      setInlineHallPriceVal('');
      sounds.playAddChime();
    }
  };

  // Handle Save Wedding Hall Price inline
  const handleSaveInlineWeddingPrice = (hallId: string) => {
    const val = parseFloat(inlineWeddingPriceVal);
    if (!isNaN(val) && val > 0 && onUpdateWeddingHall) {
      onUpdateWeddingHall(hallId, { pricePerEvent: val });
      setInlineWeddingPriceId(null);
      setInlineWeddingPriceVal('');
      sounds.playAddChime();
    }
  };

  // Toggle Wedding Hall Booking Status
  const handleToggleWeddingBookingStatus = (hall: WeddingHall) => {
    if (!onUpdateWeddingHall) return;
    if (hall.isBooked) {
      onUpdateWeddingHall(hall.id, {
        isBooked: false,
        bookedBy: undefined,
        bookingDate: undefined,
        bookingPhone: undefined
      });
      sounds.playAddChime();
      showToast("Hoolka Arooska Waa La Fasaxay!", `${hall.name} hadda waa diyaar (Available).`);
    } else {
      onUpdateWeddingHall(hall.id, {
        isBooked: true,
        bookedBy: 'VIP Event Organizer',
        bookingDate: 'Taariikh Dhaw',
        bookingPhone: '+252 61 888 9900'
      });
      sounds.playOrderBell();
      showToast("Hoolka Arooska Waa La Ballamiyay!", `${hall.name} hadda waa Ballansan yahay.`);
    }
  };

  // Handle Add Wedding Hall Submit
  const handleAddWeddingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wedName.trim() || !onAddNewWeddingHall) return;

    const priceNum = parseFloat(wedPrice) || 2000;
    const capNum = parseInt(wedCapacity) || 800;

    onAddNewWeddingHall({
      name: wedName.trim(),
      theme: wedTheme.trim() || 'Royal Wedding Celebration',
      pricePerEvent: priceNum,
      capacityGuests: capNum,
      image: wedImage,
      description: wedDesc.trim() || 'Hool aroos oo heersare ah oo loogu talagalay aroosyada boqortooyada iyo munaasabadaha waaweyn.',
      amenities: wedAmenities.length > 0 ? wedAmenities : [
        'VIP Bridal Suite & Private Dressing Room',
        '4K LED Giant Catwalk Screen & Stage',
        'VIP Red Carpet Entry & Golden Chairs'
      ]
    });

    sounds.playAddChime();
    showToast("Hool Aroos Cusub Waa Lagu Daray! 💍", `${wedName} oo qaada ${capNum} marti ah ayaa lagu daray.`);
    setWedName('');
    setWedTheme('');
    setWedDesc('');
    setWedPrice('2000');
    setWedCapacity('800');
    setIsAddWeddingModalOpen(false);
  };

  // Handle Batch Floor Price Submit
  const handleBatchFloorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(batchFloorPriceVal);
    if (!isNaN(val) && val > 0 && onUpdateFloorPrice) {
      onUpdateFloorPrice(batchFloorNum, val);
      setIsBatchFloorModalOpen(false);
    }
  };

  // Handle Add Room Submit
  const handleAddRoomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomType.trim() || !roomPrice.trim()) return;

    const priceNum = parseFloat(roomPrice);
    const floorNum = parseInt(roomFloor) || 1;

    const cleanedGallery = roomGalleryImages.map((u) => u.trim()).filter(Boolean);
    const primaryImg = cleanedGallery[0] || roomImage;

    onAddNewRoom({
      type: roomType.trim(),
      floor: floorNum,
      pricePerNight: isNaN(priceNum) ? 120 : priceNum,
      bedType: roomBed,
      size: roomSize,
      view: roomView,
      image: primaryImg,
      galleryImages: cleanedGallery.length > 0 ? cleanedGallery : [primaryImg],
      amenities: [
        'High-Speed Wi-Fi (500Mbps)',
        'Smart 65" 4K TV',
        'Digital AC & Heating',
        'Mini-Bar & Espresso Maker',
        'VIP Bathroom with Jacuzzi',
        '24/7 Room Service'
      ]
    });

    sounds.playAddChime();
    showToast("Apartment Cusub Waa La Kordhiyay!", `${roomType} (Dabaqa ${floorNum}) oo leh ${cleanedGallery.length || 1} sawir ayaa lagu daray.`);
    setRoomType('');
    setRoomPrice('');
    setRoomGalleryImages(getDefaultGalleryUrls(roomImage));
    setIsAddRoomModalOpen(false);
  };

  const empoweredWaiter = waiters.find(w => w.isSuperAdmin) || activeWaiter;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Super Admin Top Banner & Status */}
      <div className="glass-panel rounded-3xl p-6 border-2 border-amber-500/60 bg-gradient-to-br from-amber-500/10 via-stone-900/90 to-stone-950 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <img
                src={empoweredWaiter.avatar}
                alt={empoweredWaiter.name}
                className="w-18 h-18 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-amber-400 shadow-xl shadow-amber-500/30"
              />
              <span className="absolute -top-2 -right-2 p-1.5 rounded-full bg-amber-400 text-stone-950 shadow-md">
                <Crown className="w-4 h-4" />
              </span>
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-black text-stone-100 flex items-center gap-2">
                  <span>{empoweredWaiter.name}</span>
                </h2>
                <span className="px-3 py-0.5 rounded-full bg-amber-500 text-stone-950 font-black text-xs uppercase shadow-sm flex items-center gap-1">
                  <Crown className="w-3.5 h-3.5" />
                  <span>Awoodda Buuxda (Super Admin)</span>
                </span>
              </div>
              <p className="text-xs text-amber-300 font-bold">
                Awood buuxda u leh: Beddelka Qiimaha, Ku darista & Tirtirista Cuntada/Cabitaanka, Hoolalka, iyo Dabaqyada
              </p>
              <p className="text-xs text-stone-400">
                Lambar: <span className="text-stone-300">{empoweredWaiter.phone}</span> • Shift: <span className="text-stone-300">{empoweredWaiter.activeShift}</span>
              </p>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
            <button
              onClick={() => setIsAddFoodModalOpen(true)}
              className="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-stone-950 font-black text-xs rounded-xl shadow-lg transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>+ Cunto Cusub</span>
            </button>

            <button
              onClick={() => setIsAddDrinkModalOpen(true)}
              className="px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-stone-950 font-black text-xs rounded-xl shadow-lg transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Coffee className="w-4 h-4" />
              <span>+ Cabitaan Cusub</span>
            </button>

            <button
              onClick={() => setIsAddHallModalOpen(true)}
              className="px-3.5 py-2.5 bg-stone-900 hover:bg-stone-800 text-amber-400 font-bold text-xs rounded-xl border border-stone-700 hover:border-amber-400 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Building2 className="w-4 h-4" />
              <span>+ Hool Cusub</span>
            </button>

            <button
              onClick={() => setIsAddWeddingModalOpen(true)}
              className="px-3.5 py-2.5 bg-stone-900 hover:bg-stone-800 text-amber-400 font-bold text-xs rounded-xl border border-stone-700 hover:border-amber-400 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>+ Hool Aroos 💍</span>
            </button>

            <button
              onClick={() => setIsAddRoomModalOpen(true)}
              className="px-3.5 py-2.5 bg-stone-900 hover:bg-stone-800 text-amber-400 font-bold text-xs rounded-xl border border-stone-700 hover:border-amber-400 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <DoorOpen className="w-4 h-4" />
              <span>+ Apartment Cusub</span>
            </button>

            <button
              onClick={() => setIsAddDistrictModalOpen(true)}
              className="px-3.5 py-2.5 bg-stone-900 hover:bg-stone-800 text-amber-400 font-bold text-xs rounded-xl border border-stone-700 hover:border-amber-400 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Truck className="w-4 h-4 text-amber-400" />
              <span>+ Degmo Cusub 🛵</span>
            </button>

            <button
              onClick={() => setIsEditContactModalOpen(true)}
              className="px-3.5 py-2.5 bg-stone-900 hover:bg-stone-800 text-amber-400 font-bold text-xs rounded-xl border border-stone-700 hover:border-amber-400 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <PhoneCall className="w-4 h-4 text-amber-400" />
              <span>Xogta Xiriirka 📍</span>
            </button>

            <button
              id="superadmin-qr-code-btn"
              onClick={() => setIsQrModalOpen(true)}
              className="px-3.5 py-2.5 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 hover:from-emerald-500/30 hover:to-teal-500/30 text-emerald-400 hover:text-emerald-300 font-bold text-xs rounded-xl border border-emerald-500/40 hover:border-emerald-400 transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
              title="Soo saar QR Code-ka Rasmiga ah ee Website-ka (Admin Only)"
            >
              <QrCode className="w-4 h-4 text-emerald-400" />
              <span>QR Code (Website) 📱</span>
            </button>
          </div>
        </div>

        {/* Section Navigation Tabs */}
        <div className="mt-6 pt-5 border-t border-stone-800 flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveSection('menu')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeSection === 'menu'
                ? 'bg-amber-500 text-stone-950 font-black shadow-lg shadow-amber-500/25'
                : 'bg-stone-900/90 text-stone-300 hover:text-white border border-stone-800 hover:border-stone-700'
            }`}
          >
            <UtensilsCrossed className="w-4 h-4" />
            <span>Maamulka Cuntooyinka & Cabitaannada ({menuItems.length})</span>
          </button>

          <button
            onClick={() => setActiveSection('halls')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeSection === 'halls'
                ? 'bg-amber-500 text-stone-950 font-black shadow-lg shadow-amber-500/25'
                : 'bg-stone-900/90 text-stone-300 hover:text-white border border-stone-800 hover:border-stone-700'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Maamulka Hoolalka ({halls.length})</span>
          </button>

          <button
            onClick={() => setActiveSection('wedding')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeSection === 'wedding'
                ? 'bg-amber-500 text-stone-950 font-black shadow-lg shadow-amber-500/25'
                : 'bg-stone-900/90 text-stone-300 hover:text-white border border-stone-800 hover:border-stone-700'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Hoolalka Aroosyada 💍 ({weddingHalls.length})</span>
          </button>

          <button
            onClick={() => setActiveSection('apartments')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeSection === 'apartments'
                ? 'bg-amber-500 text-stone-950 font-black shadow-lg shadow-amber-500/25'
                : 'bg-stone-900/90 text-stone-300 hover:text-white border border-stone-800 hover:border-stone-700'
            }`}
          >
            <DoorOpen className="w-4 h-4" />
            <span>Maamulka Qolalka & Dabaqyada ({rooms.length})</span>
          </button>

          <button
            onClick={() => setActiveSection('districts')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeSection === 'districts'
                ? 'bg-amber-500 text-stone-950 font-black shadow-lg shadow-amber-500/25'
                : 'bg-stone-900/90 text-stone-300 hover:text-white border border-stone-800 hover:border-stone-700'
            }`}
          >
            <Truck className="w-4 h-4 text-amber-300" />
            <span>Degmooyinka Gaarsiinta 🛵 ({districts.length})</span>
          </button>

          <button
            onClick={() => setActiveSection('waiters')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeSection === 'waiters'
                ? 'bg-amber-500 text-stone-950 font-black shadow-lg shadow-amber-500/25'
                : 'bg-stone-900/90 text-stone-300 hover:text-white border border-stone-800 hover:border-stone-700'
            }`}
          >
            <Crown className="w-4 h-4 text-amber-400" />
            <span>Maamulka Shaqaalaha ({waiters.length})</span>
          </button>

          <button
            onClick={() => setActiveSection('contact')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeSection === 'contact'
                ? 'bg-amber-500 text-stone-950 font-black shadow-lg shadow-amber-500/25'
                : 'bg-stone-900/90 text-stone-300 hover:text-white border border-stone-800 hover:border-stone-700'
            }`}
          >
            <MapPin className="w-4 h-4 text-amber-300" />
            <span>Xogta Xiriirka & Goobta 📍</span>
          </button>

          <button
            id="superadmin-security-settings-btn"
            onClick={() => {
              setActiveSection('security');
              setSecuritySuccessMsg('');
              setSecurityErrorMsg('');
              const current = getSuperAdminCredentials();
              setAdminSecurityId(current.id);
              setAdminSecurityPass(current.password);
              setAdminConfirmPass(current.password);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeSection === 'security'
                ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-stone-950 font-black shadow-lg shadow-amber-500/25'
                : 'bg-stone-900/90 text-amber-400 hover:text-amber-300 border border-amber-500/30 hover:border-amber-400'
            }`}
          >
            <KeyRound className="w-4 h-4" />
            <span>Furaha & ID (Super Admin) 👑</span>
          </button>

          <button
            id="superadmin-staff-ids-btn"
            onClick={() => setActiveSection('staff_ids')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeSection === 'staff_ids'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-stone-950 font-black shadow-lg shadow-emerald-500/25'
                : 'bg-stone-900/90 text-emerald-300 hover:text-emerald-200 border border-emerald-500/30 hover:border-emerald-400'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Magaca &amp; Shift ID Shaqaalaha ({waiters.filter((w) => !w.isSuperAdmin).length})</span>
          </button>
        </div>
      </div>

      {/* SECTION 1: CUNTOOYINKA & CABITAANNADA */}
      {activeSection === 'menu' && (
        <div className="space-y-5 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {/* Search and Category Filter */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative w-full sm:w-64">
                <input
                  type="text"
                  placeholder="Raadi cunto ama cabitaan..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-stone-900/90 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2 pl-9 text-xs text-stone-100 placeholder:text-stone-500 focus:outline-none"
                />
                <Search className="w-4 h-4 text-stone-500 absolute left-3 top-2.5" />
              </div>

              <div className="flex items-center gap-1 bg-stone-900/80 p-1 rounded-xl border border-stone-800 text-xs">
                <button
                  onClick={() => setCategoryFilter('all')}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                    categoryFilter === 'all' ? 'bg-amber-500 text-stone-950 font-black' : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  Dhammaan
                </button>
                <button
                  onClick={() => setCategoryFilter('food')}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                    categoryFilter === 'food' ? 'bg-amber-500 text-stone-950 font-black' : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  Cuntooyin Kaliya
                </button>
                <button
                  onClick={() => setCategoryFilter('drinks')}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                    categoryFilter === 'drinks' ? 'bg-amber-500 text-stone-950 font-black' : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  Cabitaanno Kaliya
                </button>
              </div>
            </div>

            {/* Quick Add Buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsAddFoodModalOpen(true)}
                className="px-3.5 py-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-amber-400" />
                <span>+ Ku dar Cunto</span>
              </button>
              <button
                onClick={() => setIsAddDrinkModalOpen(true)}
                className="px-3.5 py-2 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-cyan-400" />
                <span>+ Ku dar Cabitaan</span>
              </button>
            </div>
          </div>

          {/* Menu Items Table / Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMenuItems.map((item) => {
              const isEditing = editingItemId === item.id;
              const isDrink = item.category === 'drinks';

              return (
                <div
                  key={item.id}
                  className="glass-panel rounded-2xl p-4 border border-stone-800 hover:border-amber-500/30 transition-all flex flex-col justify-between space-y-3 relative group"
                >
                  <div className="flex items-start gap-3">
                    <div className="relative group/img shrink-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-20 h-20 rounded-xl object-cover border border-stone-700"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingImageItem(item);
                        }}
                        className="absolute inset-0 bg-stone-950/75 opacity-0 group-hover/img:opacity-100 flex flex-col items-center justify-center gap-0.5 rounded-xl text-amber-300 transition-all cursor-pointer border border-amber-400/50 backdrop-blur-xs"
                        title="Beddel sawirka cuntadan (File ama Link)"
                      >
                        <Camera className="w-4 h-4 text-amber-400" />
                        <span className="text-[9px] font-bold">Beddel</span>
                      </button>
                    </div>
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                          isDrink ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        }`}>
                          {item.category}
                        </span>
                        {item.isSpecial && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-yellow-500/20 text-yellow-300">
                            Special
                          </span>
                        )}
                      </div>
                      <h4 className="text-sm font-black text-stone-100 line-clamp-1" title={item.name}>
                        {item.name}
                      </h4>
                      <p className="text-[11px] text-stone-400 line-clamp-2">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  {/* Price and Action Row */}
                  <div className="pt-2 border-t border-stone-800/80 flex items-center justify-between gap-2">
                    {/* Price editor */}
                    {isEditing ? (
                      <div className="flex items-center gap-1.5 flex-1">
                        <span className="text-xs text-amber-400 font-bold">$</span>
                        <input
                          type="number"
                          step="0.5"
                          min="0.5"
                          value={editingPriceValue}
                          onChange={(e) => setEditingPriceValue(e.target.value)}
                          autoFocus
                          className="w-20 bg-stone-950 border border-amber-400 rounded-lg px-2 py-1 text-xs text-stone-100 font-mono focus:outline-none"
                        />
                        <button
                          onClick={() => handleSavePrice(item.id)}
                          className="p-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-stone-950 cursor-pointer"
                          title="Kaydi Qiimaha"
                        >
                          <Check className="w-3.5 h-3.5 font-black" />
                        </button>
                        <button
                          onClick={() => setEditingItemId(null)}
                          className="p-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 cursor-pointer"
                          title="Jooji"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-base font-black text-amber-400 font-mono">
                          ${item.price.toFixed(2)}
                        </span>
                        <button
                          onClick={() => {
                            setEditingItemId(item.id);
                            setEditingPriceValue(item.price.toString());
                          }}
                          className="p-1.5 rounded-lg bg-stone-800/80 hover:bg-amber-500/20 text-stone-400 hover:text-amber-300 border border-stone-700 transition-all cursor-pointer flex items-center gap-1 text-[10px]"
                          title="Beddel Qiimaha (Edit Price)"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Qiimaha</span>
                        </button>
                        <button
                          onClick={() => setEditingImageItem(item)}
                          className="p-1.5 rounded-lg bg-stone-800/80 hover:bg-cyan-500/20 text-stone-400 hover:text-cyan-300 border border-stone-700 transition-all cursor-pointer flex items-center gap-1 text-[10px]"
                          title="Beddel Sawirka Cuntada (File Upload ama External URL)"
                        >
                          <Camera className="w-3 h-3" />
                          <span>Sawirka</span>
                        </button>
                      </div>
                    )}

                    {/* Delete Item Button */}
                    <button
                      onClick={() => setItemToDelete(item)}
                      className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 border border-red-500/20 transition-all cursor-pointer"
                      title="Tirtir Cuntadan/Cabitaankan (Delete)"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredMenuItems.length === 0 && (
            <div className="text-center py-12 glass-panel rounded-3xl border border-stone-800 text-stone-400">
              <UtensilsCrossed className="w-8 h-8 text-stone-600 mx-auto mb-2" />
              <p className="text-sm font-semibold">Wax cunto ama cabitaan ah lama helin.</p>
            </div>
          )}
        </div>
      )}

      {/* SECTION 2: MAAMULKA HOOLALKA */}
      {activeSection === 'halls' && (
        <div className="space-y-5 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-800 pb-4">
            <div>
              <h3 className="text-lg font-black text-stone-100 flex items-center gap-2">
                <Building2 className="w-5 h-5 text-amber-400" />
                <span>Hoolalka Cuntada & Miisaska Hotelka ({halls.length})</span>
              </h3>
              <p className="text-xs text-stone-400 mt-0.5">
                Super Admin-ku wuxuu wax ka badali karaa magaca hoolalka, qiimaha boos-celinta, kuraasta iyo sawirrada.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Search Halls */}
              <div className="relative w-full sm:w-56">
                <input
                  type="text"
                  placeholder="Raadi hool (magac ama #)..."
                  value={hallSearchQuery}
                  onChange={(e) => setHallSearchQuery(e.target.value)}
                  className="w-full bg-stone-900 border border-stone-700 focus:border-amber-400 rounded-xl px-3 py-2 pl-8 text-xs text-stone-100 placeholder:text-stone-500 focus:outline-none"
                />
                <Search className="w-3.5 h-3.5 text-stone-500 absolute left-2.5 top-2.5" />
              </div>

              <button
                onClick={() => setIsAddHallModalOpen(true)}
                className="px-4 py-2 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 text-stone-950 font-black rounded-xl text-xs shadow-lg transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>+ Ku dar Hool Cusub</span>
              </button>
            </div>
          </div>

          {/* Grid of Halls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {halls
              .filter((hall) => {
                return (
                  hall.name.toLowerCase().includes(hallSearchQuery.toLowerCase()) ||
                  hall.theme.toLowerCase().includes(hallSearchQuery.toLowerCase()) ||
                  hall.number.toString().includes(hallSearchQuery)
                );
              })
              .map((hall) => {
                const isEditingPrice = inlineHallPriceNum === hall.number;
                const freeTables = hall.chairs.filter((c) => !c.isOccupied).length;
                const occupiedTables = hall.chairs.length - freeTables;

                return (
                  <div
                    key={hall.number}
                    className="glass-panel rounded-2xl overflow-hidden border border-stone-800 hover:border-amber-500/40 transition-all flex flex-col justify-between group"
                  >
                    <div>
                      {/* Image Header with Hover Camera Button */}
                      <div className="relative h-40 overflow-hidden group/img">
                        <img
                          src={hall.image}
                          alt={hall.name}
                          className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/20 to-transparent" />
                        
                        <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-amber-500 text-stone-950 font-black text-[10px] uppercase shadow-md">
                          Hoolka #{hall.number}
                        </span>

                        {/* Direct Photo Edit Button */}
                        <button
                          type="button"
                          onClick={() => setEditingHall(hall)}
                          className="absolute inset-0 bg-stone-950/75 opacity-0 group-hover/img:opacity-100 flex flex-col items-center justify-center gap-1 text-amber-300 transition-all cursor-pointer border border-amber-400/50 backdrop-blur-xs"
                          title="Beddel sawirka iyo xogta hoolka"
                        >
                          <Camera className="w-5 h-5 text-amber-400" />
                          <span className="text-[10px] font-bold">Beddel Sawirka / Xogta</span>
                        </button>
                      </div>

                      {/* Content */}
                      <div className="p-4 space-y-3">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="text-sm font-black text-stone-100 group-hover:text-amber-300 transition-colors">
                              {hall.name}
                            </h4>
                            <button
                              type="button"
                              onClick={() => setEditingHall(hall)}
                              className="p-1 rounded-lg text-stone-400 hover:text-amber-300 hover:bg-stone-800/80 transition-all cursor-pointer shrink-0"
                              title="Wax ka beddel magaca iyo xogta hoolka"
                            >
                              <Edit3 className="w-3.5 h-3.5 text-amber-400" />
                            </button>
                          </div>
                          <p className="text-xs text-amber-400/90 font-medium mt-0.5">{hall.theme}</p>
                        </div>

                        {/* Price Row (Display & Quick Inline Editor) */}
                        <div className="p-2.5 rounded-xl bg-stone-900/80 border border-stone-800 flex items-center justify-between">
                          <span className="text-xs text-stone-400 font-medium">Qiimaha Boos-celinta:</span>
                          {isEditingPrice ? (
                            <div className="flex items-center gap-1">
                              <span className="text-xs text-amber-400 font-bold">$</span>
                              <input
                                type="number"
                                step="1"
                                min="0"
                                value={inlineHallPriceVal}
                                onChange={(e) => setInlineHallPriceVal(e.target.value)}
                                autoFocus
                                className="w-16 bg-stone-950 border border-amber-400 rounded px-1.5 py-0.5 text-xs text-stone-100 font-mono focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => handleSaveInlineHallPrice(hall.number)}
                                className="p-1 rounded bg-emerald-500 text-stone-950 hover:bg-emerald-400 cursor-pointer"
                                title="Kaydi"
                              >
                                <Check className="w-3 h-3 font-bold" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setInlineHallPriceNum(null)}
                                className="p-1 rounded bg-stone-800 text-stone-300 hover:bg-stone-700 cursor-pointer"
                                title="Jooji"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5">
                              <span className="text-sm font-black text-amber-400 font-mono">
                                ${hall.price ?? 75}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setInlineHallPriceNum(hall.number);
                                  setInlineHallPriceVal((hall.price ?? 75).toString());
                                }}
                                className="text-[10px] px-2 py-0.5 rounded bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-amber-300 cursor-pointer transition-all"
                              >
                                Beddel
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Capacity and Chairs status */}
                        <div className="flex items-center justify-between text-xs text-stone-400 pt-1 border-t border-stone-800/80">
                          <span className="flex items-center gap-1">
                            <Users className="w-3.5 h-3.5 text-stone-500" />
                            <span>Miisaska Hoolka:</span>
                          </span>
                          <span className="text-stone-200 font-bold">
                            {hall.chairs.length} Miis ({freeTables} Bannaan, {occupiedTables} Deggen)
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div className="p-3 bg-stone-950/60 border-t border-stone-800/80 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingHall(hall)}
                        className="py-1.5 px-2 rounded-xl text-xs font-bold bg-stone-900 hover:bg-stone-800 text-stone-200 hover:text-amber-300 border border-stone-800 hover:border-amber-500/40 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-amber-400" />
                        <span>Wax Ka Beddel</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setHallToDelete(hall)}
                        className="py-1.5 px-2 rounded-xl text-xs font-bold bg-stone-900 hover:bg-red-500/20 text-stone-400 hover:text-red-300 border border-stone-800 hover:border-red-500/30 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-red-400" />
                        <span>Tirtir Hoolka</span>
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* SECTION: MAAMULKA HOOLALKA AROOSYADA 💍 */}
      {activeSection === 'wedding' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-stone-800 pb-4">
            <div>
              <h3 className="text-lg font-black text-stone-100 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                <span>Hoolalka Aroosyada & Munaasabadaha 💍 ({weddingHalls.length} Hool)</span>
              </h3>
              <p className="text-xs text-stone-400 mt-0.5">
                Super Admin-ku wuxuu wax ka beddeli karaa magaca hoolka, qiimaha arooska ($), baaxadda martida, sharraxaadda, sawirrada, iyo xaaladda ballansashada.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Search Wedding Halls */}
              <div className="relative w-full sm:w-60">
                <input
                  type="text"
                  placeholder="Raadi hool aroos (magac ama #)..."
                  value={weddingSearchQuery}
                  onChange={(e) => setWeddingSearchQuery(e.target.value)}
                  className="w-full bg-stone-900 border border-stone-700 focus:border-amber-400 rounded-xl px-3 py-2 pl-8 text-xs text-stone-100 placeholder:text-stone-500 focus:outline-none"
                />
                <Search className="w-3.5 h-3.5 text-stone-500 absolute left-2.5 top-2.5" />
              </div>

              {/* Status Filter */}
              <div className="flex items-center gap-1 bg-stone-900/80 p-1 rounded-xl border border-stone-800 text-xs">
                <button
                  type="button"
                  onClick={() => setWeddingStatusFilter('all')}
                  className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                    weddingStatusFilter === 'all' ? 'bg-amber-500 text-stone-950 font-black' : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  Dhammaan ({weddingHalls.length})
                </button>
                <button
                  type="button"
                  onClick={() => setWeddingStatusFilter('available')}
                  className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                    weddingStatusFilter === 'available' ? 'bg-amber-500 text-stone-950 font-black' : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  Diyaar ah ({weddingHalls.filter(h => !h.isBooked).length})
                </button>
                <button
                  type="button"
                  onClick={() => setWeddingStatusFilter('booked')}
                  className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                    weddingStatusFilter === 'booked' ? 'bg-amber-500 text-stone-950 font-black' : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  Ballansan ({weddingHalls.filter(h => h.isBooked).length})
                </button>
              </div>

              <button
                type="button"
                onClick={() => setIsAddWeddingModalOpen(true)}
                className="px-4 py-2 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 text-stone-950 font-black rounded-xl text-xs shadow-lg transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>+ Ku dar Hool Aroos Cusub</span>
              </button>
            </div>
          </div>

          {/* Grid of Wedding Halls */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {weddingHalls
              .filter((hall) => {
                const matchesQuery =
                  hall.name.toLowerCase().includes(weddingSearchQuery.toLowerCase()) ||
                  hall.theme.toLowerCase().includes(weddingSearchQuery.toLowerCase()) ||
                  hall.description.toLowerCase().includes(weddingSearchQuery.toLowerCase()) ||
                  hall.number.toString().includes(weddingSearchQuery);
                const matchesStatus =
                  weddingStatusFilter === 'all' ? true :
                  weddingStatusFilter === 'available' ? !hall.isBooked :
                  !!hall.isBooked;
                return matchesQuery && matchesStatus;
              })
              .map((hall) => {
                const isEditingPrice = inlineWeddingPriceId === hall.id;

                return (
                  <div
                    key={hall.id}
                    className="glass-panel rounded-2xl overflow-hidden border border-stone-800 hover:border-amber-500/40 transition-all flex flex-col justify-between group shadow-xl"
                  >
                    <div>
                      {/* Image Header with Camera Overlay */}
                      <div className="relative h-44 overflow-hidden group/img">
                        <img
                          src={hall.image}
                          alt={hall.name}
                          className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/20 to-transparent" />

                        {/* Top Badges */}
                        <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-stone-950/90 backdrop-blur-md text-amber-400 border border-amber-500/40 font-black text-[10px] uppercase shadow-md flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-amber-400" />
                          <span>Hoolka #{hall.number}</span>
                        </span>

                        <div className="absolute top-2.5 right-2.5">
                          {hall.isBooked ? (
                            <span className="px-2.5 py-0.5 rounded-full bg-red-500/90 text-white font-black text-[10px] shadow-md backdrop-blur-md flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              <span>Ballansan</span>
                            </span>
                          ) : (
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/90 text-stone-950 font-black text-[10px] shadow-md backdrop-blur-md flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-stone-950" />
                              <span>Diyaar ah</span>
                            </span>
                          )}
                        </div>

                        {/* Capacity Pill */}
                        <div className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded-lg bg-stone-950/85 backdrop-blur-md text-stone-200 text-[11px] font-bold border border-stone-800 flex items-center gap-1">
                          <Users className="w-3 h-3 text-amber-400" />
                          <span>{hall.capacityGuests} Marti</span>
                        </div>

                        {/* Photo / Data Edit Button Overlay */}
                        <button
                          type="button"
                          onClick={() => setEditingWeddingHall(hall)}
                          className="absolute inset-0 bg-stone-950/75 opacity-0 group-hover/img:opacity-100 flex flex-col items-center justify-center gap-1 text-amber-300 transition-all cursor-pointer border border-amber-400/50 backdrop-blur-xs"
                          title="Beddel sawirka iyo xogta hoolka arooska"
                        >
                          <Camera className="w-6 h-6 text-amber-400" />
                          <span className="text-[11px] font-bold">Beddel Sawirka / Tafatir</span>
                        </button>
                      </div>

                      {/* Content */}
                      <div className="p-4 space-y-3">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="text-sm font-black text-stone-100 group-hover:text-amber-300 transition-colors leading-snug">
                              {hall.name}
                            </h4>
                            <button
                              type="button"
                              onClick={() => setEditingWeddingHall(hall)}
                              className="p-1 rounded-lg text-stone-400 hover:text-amber-300 hover:bg-stone-800/80 transition-all cursor-pointer shrink-0"
                              title="Tafatir hoolka arooska"
                            >
                              <Edit3 className="w-3.5 h-3.5 text-amber-400" />
                            </button>
                          </div>
                          <p className="text-xs text-amber-400/90 font-medium mt-0.5">{hall.theme}</p>
                          <p className="text-[11px] text-stone-400 mt-1 line-clamp-2 leading-relaxed">
                            {hall.description}
                          </p>
                        </div>

                        {/* Price Row (Display & Quick Inline Editor) */}
                        <div className="p-2.5 rounded-xl bg-stone-900/80 border border-stone-800 flex items-center justify-between">
                          <span className="text-xs text-stone-400 font-medium">Qiimaha / Munaasabadda:</span>
                          {isEditingPrice ? (
                            <div className="flex items-center gap-1">
                              <span className="text-xs text-amber-400 font-bold">$</span>
                              <input
                                type="number"
                                step="50"
                                min="100"
                                value={inlineWeddingPriceVal}
                                onChange={(e) => setInlineWeddingPriceVal(e.target.value)}
                                autoFocus
                                className="w-20 bg-stone-950 border border-amber-400 rounded px-1.5 py-0.5 text-xs text-stone-100 font-mono focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => handleSaveInlineWeddingPrice(hall.id)}
                                className="p-1 rounded bg-emerald-500 text-stone-950 hover:bg-emerald-400 cursor-pointer"
                                title="Kaydi qiimaha"
                              >
                                <Check className="w-3 h-3 font-bold" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setInlineWeddingPriceId(null)}
                                className="p-1 rounded bg-stone-800 text-stone-300 hover:bg-stone-700 cursor-pointer"
                                title="Jooji"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5">
                              <span className="text-sm font-black text-amber-400 font-mono">
                                ${hall.pricePerEvent}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setInlineWeddingPriceId(hall.id);
                                  setInlineWeddingPriceVal(hall.pricePerEvent.toString());
                                }}
                                className="text-[10px] px-2 py-0.5 rounded bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-amber-300 cursor-pointer transition-all"
                              >
                                Beddel
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Booking Status & Quick Release */}
                        <div className="p-2.5 rounded-xl bg-stone-950/60 border border-stone-800/80 text-[11px] flex items-center justify-between gap-2">
                          <div className="truncate">
                            {hall.isBooked ? (
                              <span className="text-rose-300 font-semibold truncate block">
                                📅 {hall.bookingDate || 'Booked'}: {hall.bookedBy || 'Marti'} ({hall.bookingPhone || ''})
                              </span>
                            ) : (
                              <span className="text-emerald-400 font-medium flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                                Diyaar u ah Aroos cusub
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleToggleWeddingBookingStatus(hall)}
                            className={`text-[10px] font-bold px-2 py-1 rounded-lg shrink-0 cursor-pointer transition-all ${
                              hall.isBooked
                                ? 'bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 border border-amber-500/40'
                                : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                            }`}
                          >
                            {hall.isBooked ? 'Fasax Hoolka' : 'Ballanso'}
                          </button>
                        </div>

                        {/* Amenities preview */}
                        <div className="space-y-1 pt-1 border-t border-stone-800/80 text-[11px] text-stone-400">
                          {hall.amenities.slice(0, 2).map((amenity, idx) => (
                            <div key={idx} className="flex items-center gap-1.5 truncate">
                              <Sparkles className="w-3 h-3 text-amber-400 shrink-0" />
                              <span className="truncate">{amenity}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div className="p-3 bg-stone-950/60 border-t border-stone-800/80 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingWeddingHall(hall)}
                        className="py-1.5 px-2 rounded-xl text-xs font-bold bg-stone-900 hover:bg-stone-800 text-stone-200 hover:text-amber-300 border border-stone-800 hover:border-amber-500/40 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-amber-400" />
                        <span>Wax Ka Beddel</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setWeddingHallToDelete(hall)}
                        className="py-1.5 px-2 rounded-xl text-xs font-bold bg-stone-900 hover:bg-red-500/20 text-stone-400 hover:text-red-300 border border-stone-800 hover:border-red-500/30 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-red-400" />
                        <span>Tirtir Hoolka</span>
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>

          {weddingHalls.length === 0 && (
            <div className="text-center py-12 glass-panel rounded-3xl border border-stone-800 space-y-3">
              <Sparkles className="w-10 h-10 text-stone-600 mx-auto" />
              <h4 className="text-base font-bold text-stone-200">Hoolal aroos lama hayo</h4>
              <p className="text-xs text-stone-400">Guji "+ Ku dar Hool Aroos Cusub" si aad ugu darto nidaamka.</p>
            </div>
          )}
        </div>
      )}

      {/* SECTION 3: MAAMULKA QOLALKA & DABAQYADA */}
      {activeSection === 'apartments' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Header & Controls */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-stone-800 pb-4">
            <div>
              <h3 className="text-lg font-black text-stone-100 flex items-center gap-2">
                <DoorOpen className="w-5 h-5 text-amber-400" />
                <span>Qolalka & Dabaqyada Hotelka ({rooms.length} Qol)</span>
              </h3>
              <p className="text-xs text-stone-400 mt-0.5">
                Super Admin-ku wuxuu wax ka badali karaa magaca qolalka, qiimaha habeenkii, dabaqyada, iyo martida deggen.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Batch Floor Price Button */}
              <button
                type="button"
                onClick={() => setIsBatchFloorModalOpen(true)}
                className="px-3.5 py-2 bg-stone-900 hover:bg-stone-800 text-amber-300 border border-amber-500/40 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                title="Beddel qiimaha dhammaan qolalka ku yaal dabaq dhan"
              >
                <DollarSign className="w-3.5 h-3.5 text-amber-400" />
                <span>Beddel Qiimaha Dabaqa oo Dhan</span>
              </button>

              <button
                onClick={() => setIsAddRoomModalOpen(true)}
                className="px-4 py-2 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 text-stone-950 font-black rounded-xl text-xs shadow-lg transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>+ Ku dar Apartment Cusub</span>
              </button>
            </div>
          </div>

          {/* Floor Filtering Tabs Slider & Search Bar */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              {/* Floor Tabs */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 scrollbar-none flex-1">
                <button
                  type="button"
                  onClick={() => setSelectedRoomFloor('all')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    selectedRoomFloor === 'all'
                      ? 'bg-amber-500 text-stone-950 font-black shadow-md'
                      : 'bg-stone-900 text-stone-400 hover:text-stone-200 border border-stone-800'
                  }`}
                >
                  Dhammaan ({rooms.length})
                </button>
                {Array.from({ length: 10 }, (_, i) => i + 1).map((fl) => {
                  const count = rooms.filter((r) => r.floor === fl).length;
                  const isSelected = selectedRoomFloor === fl;
                  return (
                    <button
                      key={fl}
                      type="button"
                      onClick={() => setSelectedRoomFloor(fl)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                        isSelected
                          ? 'bg-amber-500 text-stone-950 font-black shadow-md'
                          : 'bg-stone-900 text-stone-400 hover:text-stone-200 border border-stone-800'
                      }`}
                    >
                      Dabaqa #{fl} ({count})
                    </button>
                  );
                })}
              </div>

              {/* Room Search Bar */}
              <div className="relative w-full sm:w-64 shrink-0">
                <input
                  type="text"
                  placeholder="Raadi qol (#101, VIP, Ocean)..."
                  value={roomSearchQuery}
                  onChange={(e) => setRoomSearchQuery(e.target.value)}
                  className="w-full bg-stone-900 border border-stone-700 focus:border-amber-400 rounded-xl px-3 py-2 pl-8 text-xs text-stone-100 placeholder:text-stone-500 focus:outline-none"
                />
                <Search className="w-3.5 h-3.5 text-stone-500 absolute left-2.5 top-2.5" />
              </div>
            </div>
          </div>

          {/* Grid of Rooms */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {rooms
              .filter((room) => {
                const matchesFloor = selectedRoomFloor === 'all' || room.floor === selectedRoomFloor;
                const matchesSearch =
                  room.roomNumber.toLowerCase().includes(roomSearchQuery.toLowerCase()) ||
                  room.type.toLowerCase().includes(roomSearchQuery.toLowerCase()) ||
                  room.view.toLowerCase().includes(roomSearchQuery.toLowerCase()) ||
                  (room.occupiedBy && room.occupiedBy.toLowerCase().includes(roomSearchQuery.toLowerCase()));
                return matchesFloor && matchesSearch;
              })
              .map((room) => {
                const isEditingPrice = inlineRoomPriceId === room.id;

                return (
                  <div
                    key={room.id}
                    className="glass-panel rounded-2xl overflow-hidden border border-stone-800 hover:border-amber-500/40 transition-all flex flex-col justify-between group"
                  >
                    <div>
                      {/* Room Image Header with Hover Camera Button */}
                      <div className="relative h-40 overflow-hidden group/img">
                        <img
                          src={room.image}
                          alt={room.type}
                          className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/20 to-transparent" />
                        
                        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                          <span className="px-2.5 py-0.5 rounded-full bg-stone-900/90 text-amber-400 font-black text-[10px] border border-amber-500/30 shadow-md">
                            Dabaqa {room.floor}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-stone-950/90 text-stone-200 font-bold font-mono text-[10px] border border-stone-700">
                            #{room.roomNumber}
                          </span>
                        </div>

                        {/* Status badge */}
                        <span className={`absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase shadow-md ${
                          room.isOccupied
                            ? 'bg-red-500/90 text-white'
                            : 'bg-emerald-500/90 text-stone-950'
                        }`}>
                          {room.isOccupied ? 'Deggen' : 'Bannaan'}
                        </span>

                        {/* Photo count badge */}
                        <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-lg bg-stone-950/90 text-amber-300 border border-amber-500/40 text-[10px] font-bold flex items-center gap-1">
                          <ImageIcon className="w-3 h-3" />
                          <span>{getRoomGalleryPhotos(room).length} Sawir</span>
                        </span>

                        {/* Direct Photo Edit Button */}
                        <button
                          type="button"
                          onClick={() => setEditingRoom(room)}
                          className="absolute inset-0 bg-stone-950/75 opacity-0 group-hover/img:opacity-100 flex flex-col items-center justify-center gap-1 text-amber-300 transition-all cursor-pointer border border-amber-400/50 backdrop-blur-xs"
                          title="Beddel sawirrada iyo xogta qolka"
                        >
                          <Camera className="w-5 h-5 text-amber-400" />
                          <span className="text-[10px] font-bold">Beddel Sawirrada / Xogta</span>
                        </button>
                      </div>

                      {/* Content */}
                      <div className="p-4 space-y-3">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="text-sm font-black text-stone-100 group-hover:text-amber-300 transition-colors">
                              {room.type}
                            </h4>
                            <button
                              type="button"
                              onClick={() => setEditingRoom(room)}
                              className="p-1 rounded-lg text-stone-400 hover:text-amber-300 hover:bg-stone-800/80 transition-all cursor-pointer shrink-0"
                              title="Wax ka beddel macluumaadka qolka"
                            >
                              <Edit3 className="w-3.5 h-3.5 text-amber-400" />
                            </button>
                          </div>
                          <p className="text-xs text-stone-400 mt-0.5">{room.bedType} • {room.size}</p>
                          <p className="text-xs text-amber-400 font-medium mt-0.5 truncate">{room.view}</p>
                        </div>

                        {/* Price Row (Display & Quick Inline Editor) */}
                        <div className="p-2.5 rounded-xl bg-stone-900/80 border border-stone-800 flex items-center justify-between">
                          <span className="text-xs text-stone-400 font-medium">Qiimaha Habeenkii:</span>
                          {isEditingPrice ? (
                            <div className="flex items-center gap-1">
                              <span className="text-xs text-amber-400 font-bold">$</span>
                              <input
                                type="number"
                                step="1"
                                min="1"
                                value={inlineRoomPriceVal}
                                onChange={(e) => setInlineRoomPriceVal(e.target.value)}
                                autoFocus
                                className="w-16 bg-stone-950 border border-amber-400 rounded px-1.5 py-0.5 text-xs text-stone-100 font-mono focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => handleSaveInlineRoomPrice(room.id)}
                                className="p-1 rounded bg-emerald-500 text-stone-950 hover:bg-emerald-400 cursor-pointer"
                                title="Kaydi"
                              >
                                <Check className="w-3 h-3 font-bold" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setInlineRoomPriceId(null)}
                                className="p-1 rounded bg-stone-800 text-stone-300 hover:bg-stone-700 cursor-pointer"
                                title="Jooji"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5">
                              <span className="text-sm font-black text-amber-400 font-mono">
                                ${room.pricePerNight}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setInlineRoomPriceId(room.id);
                                  setInlineRoomPriceVal(room.pricePerNight.toString());
                                }}
                                className="text-[10px] px-2 py-0.5 rounded bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-amber-300 cursor-pointer transition-all"
                              >
                                Beddel
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Occupancy details */}
                        {room.isOccupied && room.occupiedBy && (
                          <div className="text-[11px] p-2 rounded-lg bg-red-950/20 border border-red-500/20 text-red-300 flex items-center justify-between">
                            <span>Martida: {room.occupiedBy}</span>
                            {room.guestPhone && <span className="font-mono">{room.guestPhone}</span>}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div className="p-3 bg-stone-950/60 border-t border-stone-800/80 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingRoom(room)}
                        className="py-1.5 px-2 rounded-xl text-xs font-bold bg-stone-900 hover:bg-stone-800 text-stone-200 hover:text-amber-300 border border-stone-800 hover:border-amber-500/40 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-amber-400" />
                        <span>Wax Ka Beddel</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setRoomToDelete(room)}
                        className="py-1.5 px-2 rounded-xl text-xs font-bold bg-stone-900 hover:bg-red-500/20 text-stone-400 hover:text-red-300 border border-stone-800 hover:border-red-500/30 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-red-400" />
                        <span>Tirtir Qolka</span>
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* SECTION 4: DOORO WAITER-KA AWOODDA LEH */}
      {activeSection === 'waiters' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-800 pb-4">
            <div>
              <h3 className="text-lg font-black text-stone-100 flex items-center gap-2">
                <Crown className="w-5 h-5 text-amber-400" />
                <span>Maamulka Shaqaalaha & Waiters-ka ({waiters.length})</span>
              </h3>
              <p className="text-xs text-stone-400 mt-1">
                Ahmed Ali Nur (Super Admin) wuxuu nidaamka ku dari karaa waiter cusub, qof kastana sawirkiisa ayuu profile-ka saaran karaa si loo aqoonsado.
              </p>
            </div>

            <button
              id="superadmin-add-new-waiter-btn"
              onClick={() => {
                setWaiterName('');
                setWaiterRole('Senior Waiter & Hospitality Lead');
                setWaiterShift('Shift-ka Subaxnimo (06:00 AM - 02:00 PM)');
                setWaiterPhone('+252 61 500 1122');
                setWaiterAvatar(waiterAvatarPresets[0].url);
                setIsAddWaiterModalOpen(true);
              }}
              className="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-500 hover:brightness-110 text-stone-950 font-black rounded-xl text-xs shadow-lg transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>+ Ku dar Waiter Cusub</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {waiters.map((waiter) => {
              const isSuper = waiter.isSuperAdmin;

              return (
                <div
                  key={waiter.id}
                  className={`glass-panel rounded-3xl p-6 border-2 transition-all duration-300 relative overflow-hidden flex flex-col justify-between ${
                    isSuper
                      ? 'border-amber-400 shadow-2xl shadow-amber-500/20 bg-amber-500/[0.07]'
                      : 'border-stone-800 hover:border-stone-700'
                  }`}
                >
                  {isSuper && (
                    <div className="absolute -top-10 -right-10 w-28 h-28 bg-amber-500/20 rounded-full blur-2xl pointer-events-none" />
                  )}

                  <div className="space-y-4">
                    <div className="flex items-start justify-between">
                      <div
                        className="relative group cursor-pointer"
                        onClick={() => setSelectedWaiterForPhoto(waiter)}
                        title="Guji si aad sawirka profile-ka u beddesho"
                      >
                        <img
                          src={waiter.avatar}
                          alt={waiter.name}
                          className={`w-16 h-16 rounded-2xl object-cover border-2 shadow-md transition-all group-hover:brightness-75 ${
                            isSuper ? 'border-amber-400' : 'border-stone-700'
                          }`}
                        />
                        <div className="absolute inset-0 rounded-2xl bg-black/40 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-amber-300 transition-opacity">
                          <Camera className="w-5 h-5" />
                          <span className="text-[8px] font-black uppercase">Sawir</span>
                        </div>
                        {isSuper && (
                          <span className="absolute -top-2 -right-2 p-1.5 rounded-full bg-amber-400 text-stone-950 shadow-md">
                            <Crown className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </div>

                      {isSuper ? (
                        <span className="px-2.5 py-1 rounded-full bg-amber-500 text-stone-950 font-black text-[10px] uppercase shadow-sm flex items-center gap-1">
                          <Crown className="w-3 h-3" />
                          <span>Awoodda Buuxda</span>
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full bg-stone-900 text-stone-400 border border-stone-800 text-[10px] font-bold">
                          Staff Caadi ah
                        </span>
                      )}
                    </div>

                    <div>
                      <h4 className="text-lg font-black text-stone-100">{waiter.name}</h4>
                      <p className="text-xs text-amber-400 font-bold">{waiter.role}</p>
                      <p className="text-xs text-stone-400 mt-1 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-stone-500" />
                        <span>{waiter.activeShift}</span>
                      </p>
                      <p className="text-xs text-stone-300 mt-0.5 flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-stone-500" />
                        <span>{waiter.phone}</span>
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedWaiterForPhoto(waiter)}
                      className="w-full py-2 rounded-xl text-xs font-bold bg-stone-900/90 hover:bg-stone-800 text-stone-300 hover:text-amber-300 border border-stone-800 hover:border-amber-500/40 flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                    >
                      <Camera className="w-3.5 h-3.5 text-amber-400" />
                      <span>Saar/Beddel Sawirka Profile-ka</span>
                    </button>

                    <div className="p-3 rounded-xl bg-stone-900/80 border border-stone-800 text-xs space-y-1">
                      <div className="flex items-center justify-between text-stone-400">
                        <span>Heerka Awoodda:</span>
                        <span className={isSuper ? 'text-amber-400 font-black' : 'text-stone-400'}>
                          {isSuper ? 'Super Admin (Buuxda)' : 'Orders Kaliya'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-stone-400">
                        <span>Dalabaadka:</span>
                        <span className="text-stone-200 font-bold">{waiter.completedOrdersCount}+</span>
                      </div>
                      {!isSuper && (() => {
                        const creds = getEffectiveStaffCredentials(waiter);
                        const hasCreds = Boolean(creds.loginId);
                        return (
                          <div className="pt-2 mt-1 border-t border-stone-800/80 flex items-center justify-between gap-2">
                            {hasCreds ? (
                              <div className="min-w-0 truncate text-[11px] font-mono text-stone-300">
                                <span className="text-stone-500 mr-1">Shift ID:</span>
                                <span className="text-amber-300 font-bold">{creds.loginId}</span>
                              </div>
                            ) : (
                              <span className="text-[11px] font-bold text-stone-500 italic">
                                Shift ID Lama Sameyn
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveSection('staff_ids');
                              }}
                              className="text-[10px] font-bold text-amber-400 hover:text-amber-300 underline shrink-0 cursor-pointer"
                            >
                              {hasCreds ? 'Beddel Shift ID' : 'Samee Shift ID'}
                            </button>
                          </div>
                        );
                      })()}
                    </div>
                  </div>

                  <div className="pt-4 mt-2 space-y-2">
                    {/* Action buttons: Edit and Delete Waiter */}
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
                        disabled={waiters.length <= 1}
                        className={`py-1.5 px-2 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
                          waiters.length <= 1
                            ? 'bg-stone-950 text-stone-600 border-stone-800 cursor-not-allowed opacity-50'
                            : 'bg-red-500/10 hover:bg-red-500/20 text-red-400 border-red-500/30 hover:border-red-500/50 cursor-pointer'
                        }`}
                        title={waiters.length <= 1 ? "Ugu yaraan hal waiter waa inuu nidaamka ku jiraa" : "Tirtir waiter-kan"}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Tirtir Waiter</span>
                      </button>
                    </div>

                    {isSuper ? (
                      <div className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-stone-950 font-black text-xs text-center flex items-center justify-center gap-1.5 shadow-md">
                        <Crown className="w-4 h-4 fill-stone-950 text-stone-950" />
                        <span>Super Admin-ka Kaliya (Ahmed Nuur Cali) 👑</span>
                      </div>
                    ) : (
                      <div className="w-full py-2.5 rounded-xl bg-stone-900/80 border border-stone-800 text-stone-400 text-xs text-center flex items-center justify-center gap-1.5 font-bold">
                        <ShieldAlert className="w-3.5 h-3.5 text-stone-500" />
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

      {/* SECTION 6: DEGMOOYINKA GAARSIINTA (DELIVERY DISTRICTS & FEES) */}
      {activeSection === 'districts' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Header Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-800 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-extrabold text-stone-100 flex items-center gap-2">
                  <Truck className="w-5 h-5 text-amber-400" />
                  <span>Maamulka Degmooyinka Gaarsiinta & Qiimayaasha</span>
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-extrabold text-[10px] border border-amber-500/40 uppercase">
                  Super Admin Hub
                </span>
              </div>
              <p className="text-xs text-stone-400 mt-1">
                Kudar degmooyin cusub, wax kaga beddel lacagta gaarsiinta ($), ama xir/fur gaarsiinta xaafad kasta oo Mogadishu ah.
              </p>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
              <button
                onClick={() => setIsAddDistrictModalOpen(true)}
                className="px-4 py-2 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-stone-950 font-black rounded-xl text-xs shadow-lg shadow-amber-500/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>+ Ku dar Degmo Cusub</span>
              </button>
            </div>
          </div>

          {/* Search and Metrics */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                placeholder="Raadi degmo ama xaafad (tusaale: Hodan, Liido)..."
                value={districtSearchQuery}
                onChange={(e) => setDistrictSearchQuery(e.target.value)}
                className="w-full bg-stone-950 border border-stone-800 rounded-xl pl-10 pr-4 py-2 text-xs text-stone-200 focus:outline-none focus:border-amber-500 placeholder-stone-500"
              />
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="px-3 py-1.5 rounded-xl bg-stone-900 border border-stone-800 text-stone-300 font-bold">
                Wadarta: <strong className="text-amber-400">{districts.length}</strong>
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold">
                Firfircoon: <strong>{districts.filter(d => d.isActive).length}</strong>
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 font-bold">
                Xiran: <strong>{districts.filter(d => !d.isActive).length}</strong>
              </span>
            </div>
          </div>

          {/* Districts Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {districts
              .filter(d => 
                d.name.toLowerCase().includes(districtSearchQuery.toLowerCase()) ||
                d.subDistricts.toLowerCase().includes(districtSearchQuery.toLowerCase())
              )
              .map((district) => {
                const isEditingFee = editingDistrictFeeId === district.id;

                return (
                  <div
                    key={district.id}
                    className={`rounded-2xl border p-4 transition-all duration-200 flex flex-col justify-between space-y-3 ${
                      district.isActive
                        ? 'bg-stone-900/80 border-stone-800 hover:border-amber-500/40 shadow-lg'
                        : 'bg-stone-950/60 border-stone-800/60 opacity-65'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                            <MapPin className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-sm font-extrabold text-stone-100 truncate">
                              {district.name}
                            </h4>
                            <span className="text-[10px] text-amber-400/90 font-medium">
                              {district.estimatedMinutes || '20-30 min'}
                            </span>
                          </div>
                        </div>

                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-full shrink-0 ${
                          district.isActive
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : 'bg-red-500/20 text-red-400 border border-red-500/30'
                        }`}>
                          {district.isActive ? 'Active' : 'Closed'}
                        </span>
                      </div>

                      <p className="text-xs text-stone-400 line-clamp-2" title={district.subDistricts}>
                        {district.subDistricts}
                      </p>
                    </div>

                    {/* Fee & Action row */}
                    <div className="pt-3 border-t border-stone-800/80 space-y-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-stone-400 font-medium">Lacagta Gaarsiinta:</span>
                        {isEditingFee ? (
                          <div className="flex items-center gap-1.5">
                            <span className="text-stone-400 font-bold">$</span>
                            <input
                              type="number"
                              step="0.5"
                              value={editingDistrictFeeVal}
                              onChange={(e) => setEditingDistrictFeeVal(e.target.value)}
                              className="w-16 bg-stone-950 border border-amber-400 rounded-lg px-2 py-1 text-xs text-amber-300 font-black focus:outline-none"
                              autoFocus
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const newFee = parseFloat(editingDistrictFeeVal);
                                if (!isNaN(newFee) && newFee >= 0 && onUpdateDistrict) {
                                  onUpdateDistrict(district.id, { fee: newFee });
                                }
                                setEditingDistrictFeeId(null);
                              }}
                              className="p-1 rounded-lg bg-emerald-500 text-stone-950 font-bold text-xs"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingDistrictFeeId(null)}
                              className="p-1 rounded-lg bg-stone-800 text-stone-400 text-xs"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingDistrictFeeId(district.id);
                              setEditingDistrictFeeVal(district.fee.toString());
                            }}
                            className="flex items-center gap-1 font-black text-sm text-amber-400 hover:text-amber-300 bg-stone-950/70 hover:bg-stone-800 px-2 py-1 rounded-lg border border-stone-800 transition-colors"
                            title="Riix si aad qiimaha u beddesho"
                          >
                            <span>${district.fee.toFixed(2)}</span>
                            <Edit3 className="w-3 h-3 text-stone-500" />
                          </button>
                        )}
                      </div>

                      {/* District Actions */}
                      <div className="grid grid-cols-3 gap-1.5 pt-1">
                        {onToggleDistrictStatus && (
                          <button
                            type="button"
                            onClick={() => onToggleDistrictStatus(district.id)}
                            className={`py-1.5 px-2 rounded-xl text-xs font-bold border transition-all text-center cursor-pointer ${
                              district.isActive
                                ? 'bg-stone-800/80 hover:bg-stone-700 text-stone-300 border-stone-700'
                                : 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border-emerald-500/40'
                            }`}
                          >
                            {district.isActive ? 'Xir' : 'Fur'}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => setEditingDistrict(district)}
                          className="py-1.5 px-2 rounded-xl text-xs font-bold bg-stone-800 hover:bg-stone-700 text-stone-200 hover:text-amber-300 border border-stone-700 transition-all flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Edit3 className="w-3 h-3 text-amber-400" />
                          <span>Beddel</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setDistrictToDelete(district)}
                          className="py-1.5 px-2 rounded-xl text-xs font-bold bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 transition-all flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Tirtir</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* SECTION 7: XOGTA XIRIIRKA & GOOBTA (CONTACT & LOCATION MANAGEMENT) */}
      {activeSection === 'contact' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-800 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-extrabold text-stone-100 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-amber-400" />
                  <span>Maamulka Xogta Xiriirka & Goobta (Contact & Location)</span>
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-extrabold text-[10px] border border-amber-500/40 uppercase">
                  Super Admin Hub
                </span>
              </div>
              <p className="text-xs text-stone-400 mt-1">
                Beddel cinwaanka hotelka, lambarada taleefanka, iyo email-ka tooska uga muuqda Footer-ka degelka.
              </p>
            </div>

            <button
              onClick={() => setIsEditContactModalOpen(true)}
              className="px-4 py-2 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-stone-950 font-black rounded-xl text-xs shadow-lg shadow-amber-500/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
            >
              <Edit3 className="w-4 h-4" />
              <span>Fur Daaqadda Wax Ka Beddelka</span>
            </button>
          </div>

          {/* Direct Inline Edit Form & Live Footer Preview */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Form (7 cols) */}
            <div className="lg:col-span-7 glass-panel p-6 rounded-3xl space-y-5 border border-stone-800">
              <h4 className="text-sm font-extrabold text-stone-100 flex items-center gap-2 border-b border-stone-800 pb-3">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Xogta Rasmiga ah ee Hotelka</span>
              </h4>

              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  if (onUpdateContactInfo) {
                    onUpdateContactInfo({
                      address: contactAddressInput.trim(),
                      phone: contactPhoneInput.trim(),
                      email: contactEmailInput.trim(),
                      operatingHours: contactHoursInput.trim(),
                      whatsappNumber: contactWhatsappInput.trim() || '0638801669'
                    });
                  }
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-bold uppercase text-stone-300 mb-1 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-amber-400" />
                    <span>Cinwaanka & Goobta Hotelka (Location) *</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={contactAddressInput}
                    onChange={(e) => setContactAddressInput(e.target.value)}
                    placeholder="tusaale: Maka Al-Mukarama Avenue & Lido Beach Oceanfront, Mogadishu"
                    className="w-full bg-stone-950 border border-stone-700 rounded-xl px-4 py-3 text-stone-100 text-xs sm:text-sm focus:outline-none focus:border-amber-400 transition-all placeholder-stone-600"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-stone-300 mb-1 flex items-center gap-1.5">
                      <PhoneCall className="w-3.5 h-3.5 text-amber-400" />
                      <span>Taleefannada Xiriirka (Phone) *</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={contactPhoneInput}
                      onChange={(e) => setContactPhoneInput(e.target.value)}
                      placeholder="tusaale: +252 61 555 1122 / +252 63 444 3322"
                      className="w-full bg-stone-950 border border-stone-700 rounded-xl px-4 py-3 text-stone-100 text-xs sm:text-sm focus:outline-none focus:border-amber-400 transition-all font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-stone-300 mb-1 flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-amber-400" />
                      <span>Email-ka Rasmiga ah *</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={contactEmailInput}
                      onChange={(e) => setContactEmailInput(e.target.value)}
                      placeholder="tusaale: info@luxuryhotel.so"
                      className="w-full bg-stone-950 border border-stone-700 rounded-xl px-4 py-3 text-stone-100 text-xs sm:text-sm focus:outline-none focus:border-amber-400 transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-stone-300 mb-1 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-amber-400" />
                      <span>Waqtiyada Shaqada (Opening Hours)</span>
                    </label>
                    <input
                      type="text"
                      value={contactHoursInput}
                      onChange={(e) => setContactHoursInput(e.target.value)}
                      placeholder="tusaale: 24/7 Furan (Open All Day & Night)"
                      className="w-full bg-stone-950 border border-stone-700 rounded-xl px-4 py-3 text-stone-100 text-xs sm:text-sm focus:outline-none focus:border-amber-400 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-stone-300 mb-1 flex items-center gap-1.5">
                      <PhoneCall className="w-3.5 h-3.5 text-emerald-400" />
                      <span>WhatsApp Business (Apartments)</span>
                    </label>
                    <input
                      type="text"
                      value={contactWhatsappInput}
                      onChange={(e) => setContactWhatsappInput(e.target.value)}
                      placeholder="0638801669"
                      className="w-full bg-stone-950 border border-stone-700 rounded-xl px-4 py-3 text-stone-100 text-xs sm:text-sm focus:outline-none focus:border-emerald-400 transition-all font-mono"
                    />
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-end gap-3 border-t border-stone-800">
                  <button
                    type="submit"
                    className="px-6 py-3 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-stone-950 font-black rounded-xl text-xs sm:text-sm shadow-xl shadow-amber-500/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>Keydi Xogta Xiriirka</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Live Footer Preview (5 cols) */}
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-3xl bg-stone-950 border-2 border-amber-500/30 p-6 shadow-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-stone-800 pb-3">
                  <span className="text-xs uppercase font-black text-amber-400 tracking-wider">
                    Sida ay ugu Muuqaneyso Footer-ka:
                  </span>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-400 font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
                    Live Preview
                  </span>
                </div>

                {/* Footer Mock Block */}
                <div className="bg-stone-900/90 rounded-2xl p-4 border border-stone-800 space-y-3">
                  <h4 className="text-xs font-black uppercase tracking-wider text-amber-400">
                    Contact & Location
                  </h4>
                  <div className="space-y-2.5 text-xs text-stone-400">
                    <div className="flex items-start gap-2.5">
                      <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <span className="leading-relaxed text-stone-200">{contactAddressInput}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <PhoneCall className="w-4 h-4 text-amber-400 shrink-0" />
                      <span className="font-bold text-stone-100">{contactPhoneInput}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                      <span className="text-stone-300">{contactEmailInput}</span>
                    </div>
                  </div>
                </div>

                <div className="text-[11px] text-stone-400 bg-stone-900/50 p-3 rounded-xl border border-stone-800/80">
                  💡 <strong>Ogeysiis:</strong> Markaad halkan ku keydiso ama daaqadda modal-ka ku beddesho, xogtu waxay toos ugu beddelmaysaa Footer-ka dhinaca hoose ee bog kasta iyo nidaamka oo dhan.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 8: AMMAANKA & FURAHA SIRTA EE SUPER ADMIN-KA (CREDENTIALS MANAGEMENT) */}
      {activeSection === 'security' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-800 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-extrabold text-stone-100 flex items-center gap-2">
                  <KeyRound className="w-5 h-5 text-amber-400" />
                  <span>Ammaanka & Furaha Sirta (Super Admin Credentials)</span>
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-extrabold text-[10px] border border-amber-500/40 uppercase">
                  Ahmed Nuur Cali 👑
                </span>
              </div>
              <p className="text-xs text-stone-400 mt-1">
                Kaliya Super Admin-ka ayaa heli kara xogtan. Sameyso ID iyo Password adiga kuu gaar ah oo aad nidaamka ku gasho.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Form */}
            <div className="lg:col-span-7 glass-panel p-6 sm:p-8 rounded-3xl space-y-6 border border-amber-500/30 relative overflow-hidden">
              <div className="flex items-center gap-3 border-b border-stone-800 pb-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-extrabold text-stone-100 text-sm">
                    Beddel ID-ga & Password-ka Super Admin-ka
                  </h4>
                  <p className="text-xs text-stone-400">
                    Aqoonsigan waxaa lagu xaqiijin doonaa gelitaanka maamulka sare
                  </p>
                </div>
              </div>

              {securitySuccessMsg && (
                <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-3 animate-in fade-in">
                  <Check className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span>{securitySuccessMsg}</span>
                </div>
              )}

              {securityErrorMsg && (
                <div className="p-4 rounded-2xl bg-red-500/15 border border-red-500/40 text-red-300 text-xs flex items-center gap-3 animate-in fade-in">
                  <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
                  <span>{securityErrorMsg}</span>
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSecuritySuccessMsg('');
                  setSecurityErrorMsg('');

                  if (!adminSecurityId.trim()) {
                    setSecurityErrorMsg('Fadlan geli ID sax ah.');
                    return;
                  }
                  if (!adminSecurityPass.trim() || adminSecurityPass.length < 4) {
                    setSecurityErrorMsg('Password-ku waa inuu ka koobnaadaa ugu yaraan 4 xaraf.');
                    return;
                  }
                  if (adminSecurityPass !== adminConfirmPass) {
                    setSecurityErrorMsg('Labada password isuma dhigmaan. Fadlan hubi.');
                    return;
                  }

                  const ok = saveSuperAdminCredentials(adminSecurityId, adminSecurityPass);
                  if (ok) {
                    sounds.playAddChime();
                    setSecuritySuccessMsg('ID-ga iyo Password-ka Super Admin-ka si guul leh ayaa loo keydiyay!');
                    showToast(
                      "Furaha Sirta Waa La Beddelay! 🔑",
                      `ID-gaaga cusub waa: "${adminSecurityId}". Hadda wixii ka dambeeya furahan cusub isticmaal.`
                    );
                  } else {
                    setSecurityErrorMsg('Khalad ayaa dhacay intii lagu guda jiray keydinta.');
                  }
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-bold uppercase text-stone-300 mb-1.5 flex items-center justify-between">
                    <span>ID-ga Super Admin-ka (Aqoonsiga):</span>
                    <span className="text-[10px] text-stone-500 font-mono">
                      Aqoonsi Gaar ah (Private)
                    </span>
                  </label>
                  <input
                    type="text"
                    required
                    value={adminSecurityId}
                    onChange={(e) => {
                      setAdminSecurityId(e.target.value);
                      setSecurityErrorMsg('');
                    }}
                    placeholder="Geli ID-gaaga gaarka ah"
                    className="w-full bg-stone-950 border border-stone-700 focus:border-amber-400 rounded-xl px-4 py-3 text-stone-100 text-xs sm:text-sm font-mono focus:outline-none transition-all"
                  />
                  <p className="text-[11px] text-stone-500 mt-1">
                    Tani waa ID-ga aad ku geli doonto marka aad doorato "Super Admin" albaabka maamulka.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-stone-300 mb-1.5 flex items-center justify-between">
                    <span>Password-ka Cusub (Furaha Sirta):</span>
                    <button
                      type="button"
                      onClick={() => setShowSecurityPass(!showSecurityPass)}
                      className="text-[11px] text-amber-400 hover:text-amber-300 flex items-center gap-1 cursor-pointer"
                    >
                      {showSecurityPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{showSecurityPass ? 'Qari' : 'Muuji'}</span>
                    </button>
                  </label>
                  <div className="relative">
                    <input
                      type={showSecurityPass ? 'text' : 'password'}
                      required
                      value={adminSecurityPass}
                      onChange={(e) => {
                        setAdminSecurityPass(e.target.value);
                        setSecurityErrorMsg('');
                      }}
                      placeholder="Geli Password cusub"
                      className="w-full bg-stone-950 border border-stone-700 focus:border-amber-400 rounded-xl px-4 py-3 pr-11 text-stone-100 text-xs sm:text-sm font-mono focus:outline-none transition-all"
                    />
                    <Lock className="w-4 h-4 text-amber-400 absolute right-3.5 top-3.5" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-stone-300 mb-1.5">
                    Xaqiiji Password-ka Cusub:
                  </label>
                  <input
                    type={showSecurityPass ? 'text' : 'password'}
                    required
                    value={adminConfirmPass}
                    onChange={(e) => {
                      setAdminConfirmPass(e.target.value);
                      setSecurityErrorMsg('');
                    }}
                    placeholder="Dib u geli password-ka cusub"
                    className="w-full bg-stone-950 border border-stone-700 focus:border-amber-400 rounded-xl px-4 py-3 text-stone-100 text-xs sm:text-sm font-mono focus:outline-none transition-all"
                  />
                </div>

                <div className="pt-3 border-t border-stone-800 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setAdminSecurityId('ahmed');
                      setAdminSecurityPass('ahmed123');
                      setAdminConfirmPass('ahmed123');
                      saveSuperAdminCredentials('ahmed', 'ahmed123');
                      setSecuritySuccessMsg('Furaha sirta ah waxaa dib loogu celiyay kii asalka ahaa.');
                      sounds.playAddChime();
                    }}
                    className="text-xs text-stone-400 hover:text-stone-200 underline cursor-pointer"
                  >
                    Dib ugu celi Furaha Asalka ah
                  </button>

                  <button
                    type="submit"
                    className="px-6 py-3 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-stone-950 font-black rounded-xl text-xs sm:text-sm shadow-xl shadow-amber-500/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>Keydi ID-ga & Password-ka Cusub</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Info Cards */}
            <div className="lg:col-span-5 space-y-4">
              <div className="glass-panel p-6 rounded-3xl border border-amber-500/30 space-y-4">
                <div className="flex items-center gap-2.5">
                  <Crown className="w-5 h-5 text-amber-400" />
                  <h4 className="font-extrabold text-stone-100 text-sm">
                    Awoodda Gaarka ah ee Ahmed Nuur Cali
                  </h4>
                </div>
                <p className="text-xs text-stone-300 leading-relaxed">
                  Super Admin-ka kaliya ayaa awood u leh inuu:
                </p>
                <ul className="space-y-2 text-xs text-stone-400">
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>Tafatiro menu-ga cuntooyinka iyo cabitaannada</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>Beddelo qiimaha qolalka, hoolalka, iyo gaarsiinta</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>Maareeyo oo tirtiro shaqaalaha hotelka</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>Beddelo cinwaanka, taleefanka, iyo furaha sirta</span>
                  </li>
                </ul>

                <div className="p-3.5 rounded-2xl bg-stone-900/90 border border-stone-800 text-[11px] text-stone-400 leading-relaxed space-y-2.5">
                  <p>
                    🔒 <strong>Amniga Shaqaalaha:</strong> Shaqaalaha caadiga ah ma ogaan karaan ID-gan iyo Password-ka Super Admin-ka. Qof kastaa wuxuu ku galaa kaliya <strong>Magaca Buuxa &amp; Shift ID</strong> oo adigu kaliya aad siiso ama beddeli karto.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveSection('staff_ids')}
                    className="w-full py-2 px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>Maamul Magaca &amp; Shift ID Shaqaalaha &rarr;</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 9: ID & USERNAME SHAQAALAHA (SUPER ADMIN ONLY) */}
      {activeSection === 'staff_ids' && onUpdateStaffCredentials && (
        <StaffCredentialsManager
          waiters={waiters}
          onUpdateStaffCredentials={onUpdateStaffCredentials}
          onClearStaffCredentials={onClearStaffCredentials}
          showToast={showToast}
        />
      )}

      {/* MODAL: KU DAR CUNTO CUSUB */}
      {isAddFoodModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="glass-panel w-full max-w-lg rounded-3xl p-6 border border-amber-500/40 shadow-2xl max-h-[90vh] overflow-y-auto space-y-4 relative">
            <button
              onClick={() => setIsAddFoodModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-xl text-stone-400 hover:text-white hover:bg-stone-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center">
                <UtensilsCrossed className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-stone-100">Ku dar Cunto Cusub</h3>
                <p className="text-xs text-stone-400">Ku kordhi cunto cusub menu-ga rasmiga ah ee hotelka</p>
              </div>
            </div>

            <form onSubmit={handleAddFoodSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-stone-300 mb-1">Magaca Cuntada:</label>
                <input
                  type="text"
                  required
                  placeholder="Tusaale: Baasto Salbuko & Hilib Ari"
                  value={foodName}
                  onChange={(e) => setFoodName(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs text-stone-100 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-300 mb-1">Qeybta (Category):</label>
                  <select
                    value={foodCategory}
                    onChange={(e) => setFoodCategory(e.target.value as any)}
                    className="w-full bg-stone-950 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs text-stone-100 focus:outline-none"
                  >
                    <option value="main">Qado & Casho (Main)</option>
                    <option value="traditional">Cunto Dhaqameed</option>
                    <option value="desserts">Macaan & Xalwooyin</option>
                    <option value="drinks">Cabitaan (Drinks)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-300 mb-1">Qiimaha ($ USD):</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    required
                    placeholder="Tusaale: 12.50"
                    value={foodPrice}
                    onChange={(e) => setFoodPrice(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs text-stone-100 focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-300 mb-1">
                  {foodCategory === 'drinks' ? 'Faahfaahinta Cabitaanka:' : 'Faahfaahinta Cuntada:'}
                </label>
                <textarea
                  rows={2}
                  placeholder={foodCategory === 'drinks' ? "Sharaxaad kooban oo ku saabsan cabitaanka..." : "Sharaxaad kooban oo ku saabsan waxyaabaha ay ka kooban tahay..."}
                  value={foodDesc}
                  onChange={(e) => setFoodDesc(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2 text-xs text-stone-100 focus:outline-none"
                />
              </div>

              <FoodImageUploader
                value={foodImage}
                onChange={setFoodImage}
                itemType={foodCategory === 'drinks' ? 'drink' : 'food'}
                title={foodCategory === 'drinks' ? "Sawirka Cabitaanka Cusub (File Upload ama External URL)" : "Sawirka Cuntada Cusub (File Upload ama External URL)"}
              />

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddFoodModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-stone-900 text-stone-300 hover:text-white text-xs font-bold cursor-pointer"
                >
                  Jooji
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 text-stone-950 text-xs font-black shadow-lg cursor-pointer flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Ku dar Menu-ga</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: KU DAR CABITAAN CUSUB */}
      {isAddDrinkModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="glass-panel w-full max-w-lg rounded-3xl p-6 border border-cyan-500/40 shadow-2xl max-h-[90vh] overflow-y-auto space-y-4 relative">
            <button
              onClick={() => setIsAddDrinkModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-xl text-stone-400 hover:text-white hover:bg-stone-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-500/40 text-cyan-400 flex items-center justify-center">
                <Coffee className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-stone-100">Ku dar Cabitaan Cusub</h3>
                <p className="text-xs text-stone-400">Ku kordhi cabitaan qabow ama kulul menu-ga hotelka</p>
              </div>
            </div>

            <form onSubmit={handleAddDrinkSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-stone-300 mb-1">Magaca Cabitaanka:</label>
                <input
                  type="text"
                  required
                  placeholder="Tusaale: Liin Macaan & Qare Dabiici ah"
                  value={drinkName}
                  onChange={(e) => setDrinkName(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-700 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-xs text-stone-100 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-300 mb-1">Qiimaha ($ USD):</label>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  required
                  placeholder="Tusaale: 3.50"
                  value={drinkPrice}
                  onChange={(e) => setDrinkPrice(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-700 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-xs text-stone-100 focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-300 mb-1">Faahfaahinta Cabitaanka:</label>
                <textarea
                  rows={2}
                  placeholder="Sharaxaad kooban oo ku saabsan cabitaanka..."
                  value={drinkDesc}
                  onChange={(e) => setDrinkDesc(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-700 focus:border-cyan-400 rounded-xl px-3.5 py-2 text-xs text-stone-100 focus:outline-none"
                />
              </div>

              <FoodImageUploader
                value={drinkImage}
                onChange={setDrinkImage}
                itemType="drink"
                title="Sawirka Cabitaanka Cusub (File Upload ama External URL)"
              />

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddDrinkModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-stone-900 text-stone-300 hover:text-white text-xs font-bold cursor-pointer"
                >
                  Jooji
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 text-stone-950 text-xs font-black shadow-lg cursor-pointer flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Ku dar Cabitaannada</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: KU DAR HOOL CUSUB */}
      {isAddHallModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="glass-panel w-full max-w-lg rounded-3xl p-6 border border-amber-500/40 shadow-2xl max-h-[90vh] overflow-y-auto space-y-4 relative">
            <button
              onClick={() => setIsAddHallModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-xl text-stone-400 hover:text-white hover:bg-stone-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-stone-100">Ku dar Hool Cunto Cusub</h3>
                <p className="text-xs text-stone-400">Kordhi hool cusub oo leh miisas iyo qiime boos-celineed</p>
              </div>
            </div>

            <form onSubmit={handleAddHallSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-stone-300 mb-1">Magaca Hoolka:</label>
                <input
                  type="text"
                  required
                  placeholder="Tusaale: Kismayo Diamond Banquet Lounge"
                  value={hallName}
                  onChange={(e) => setHallName(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs text-stone-100 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-300 mb-1">Theme-ka / Mowduuca Hoolka:</label>
                <input
                  type="text"
                  placeholder="Tusaale: VIP Sea Breeze & Ocean View"
                  value={hallTheme}
                  onChange={(e) => setHallTheme(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs text-stone-100 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-300 mb-1">Qiimaha Boos-celinta ($):</label>
                  <input
                    type="number"
                    min="0"
                    step="5"
                    required
                    placeholder="75"
                    value={hallPrice}
                    onChange={(e) => setHallPrice(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs text-amber-300 font-bold font-mono focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-300 mb-1">Tirada Miisaska/Kuraasta:</label>
                  <input
                    type="number"
                    min="2"
                    max="60"
                    required
                    value={hallCapacity}
                    onChange={(e) => setHallCapacity(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs text-stone-100 font-mono focus:outline-none"
                  />
                </div>
              </div>

              <FoodImageUploader
                value={hallImage}
                onChange={setHallImage}
                itemType="hall"
                title="Sawirka Hoolka (File ka soo qaad ama Link)"
              />

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddHallModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-stone-900 text-stone-300 hover:text-white text-xs font-bold cursor-pointer"
                >
                  Jooji
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 text-stone-950 text-xs font-black shadow-lg cursor-pointer flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Ku dar Hoolalka</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: KU DAR APARTMENT CUSUB */}
      {isAddRoomModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="glass-panel w-full max-w-2xl rounded-3xl p-5 sm:p-6 border border-amber-500/40 shadow-2xl max-h-[92vh] overflow-y-auto space-y-4 relative">
            <button
              onClick={() => setIsAddRoomModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-xl text-stone-400 hover:text-white hover:bg-stone-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center">
                <DoorOpen className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-stone-100">Ku dar Apartment Cusub</h3>
                <p className="text-xs text-stone-400">Kordhi apartment cusub oo leh sawirro badan (Multi-Photo Gallery)</p>
              </div>
            </div>

            <form onSubmit={handleAddRoomSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-stone-300 mb-1">Nooca Apartment-ka / Magaca:</label>
                <input
                  type="text"
                  required
                  placeholder="Tusaale: Royal Penthouse Skyline Suite"
                  value={roomType}
                  onChange={(e) => setRoomType(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs text-stone-100 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-300 mb-1">Dabaqa (Floor):</label>
                  <select
                    value={roomFloor}
                    onChange={(e) => setRoomFloor(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs text-stone-100 focus:outline-none cursor-pointer"
                  >
                    {Array.from({ length: 15 }, (_, i) => i + 1).map((f) => (
                      <option key={f} value={f}>Dabaqa {f}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-300 mb-1">Qiimaha Habeenkii ($ USD):</label>
                  <input
                    type="number"
                    min="20"
                    required
                    placeholder="Tusaale: 140"
                    value={roomPrice}
                    onChange={(e) => setRoomPrice(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs text-amber-300 font-bold font-mono focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-300 mb-1">Nooca Sariirta:</label>
                  <input
                    type="text"
                    value={roomBed}
                    onChange={(e) => setRoomBed(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs text-stone-100 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-300 mb-1">Muuqaalka (View):</label>
                  <input
                    type="text"
                    value={roomView}
                    onChange={(e) => setRoomView(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs text-stone-100 focus:outline-none"
                  />
                </div>
              </div>

              <RoomGalleryManager
                images={roomGalleryImages}
                onChange={(newList) => {
                  setRoomGalleryImages(newList);
                  if (newList[0]) {
                    setRoomImage(newList[0]);
                  }
                }}
                title="Sawirrada Apartment-ka Cusub (Soo geli sawirro badan)"
              />

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddRoomModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-stone-900 text-stone-300 hover:text-white text-xs font-bold cursor-pointer"
                >
                  Jooji
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 text-stone-950 text-xs font-black shadow-lg cursor-pointer flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Ku dar Apartments-ka</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRMATION MODAL: TIRTIR CUNTO/CABITAAN */}
      {itemToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="glass-panel w-full max-w-sm rounded-3xl p-6 border border-red-500/40 shadow-2xl space-y-4 text-center">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-red-500/20 border border-red-500/40 text-red-400 flex items-center justify-center shadow-lg shadow-red-500/20">
              <AlertTriangle className="w-7 h-7" />
            </div>

            <div>
              <h3 className="text-lg font-black text-stone-100">Ma hubtaa inaad tirtirto?</h3>
              <p className="text-xs text-stone-400 mt-1">
                Waxaad nidaamka ka saareysaa: <strong className="text-stone-200">{itemToDelete.name}</strong>
              </p>
            </div>

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setItemToDelete(null)}
                className="px-4 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-300 text-xs font-bold transition-all cursor-pointer"
              >
                Jooji (Cancel)
              </button>
              <button
                onClick={() => {
                  onDeleteItem(itemToDelete.id);
                  setItemToDelete(null);
                  sounds.playAddChime();
                  showToast("Cuntada Waa La Tirtiray!", `${itemToDelete.name} waa laga saaray menu-ga.`);
                }}
                className="px-5 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white text-xs font-black shadow-lg shadow-red-500/30 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span>Haa, Tirtir</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: KU DAR WAITER CUSUB */}
      {isAddWaiterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="glass-panel w-full max-w-lg rounded-3xl p-6 border border-amber-500/40 shadow-2xl max-h-[90vh] overflow-y-auto space-y-4 relative">
            <button
              onClick={() => setIsAddWaiterModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-xl text-stone-400 hover:text-white hover:bg-stone-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-stone-100">Ku Dar Waiter Cusub (Staff Member)</h3>
                <p className="text-xs text-stone-400">
                  Ahmed Ali Nur (Super Admin) wuxuu nidaamka ku kordhin karaa shaqaale iyo waiters cusub.
                </p>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!waiterName.trim()) {
                  showToast("Fadlan Geli Magaca", "Magaca waiter-ka cusub waa khasab.");
                  return;
                }
                onAddNewWaiter({
                  name: waiterName.trim(),
                  role: waiterRole.trim() || 'Senior Waiter & Hospitality Specialist',
                  avatar: waiterAvatar.trim() || waiterAvatarPresets[0].url,
                  activeShift: waiterShift.trim(),
                  phone: waiterPhone.trim() || '+252 61 000 0000'
                });
                setIsAddWaiterModalOpen(false);
              }}
              className="space-y-4 pt-2"
            >
              <div>
                <label className="block text-xs font-bold text-stone-300 mb-1">
                  Magaca Buuxa ee Waiter-ka:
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
                  <label className="block text-xs font-bold text-stone-300 mb-1">
                    Doorka / Xilka (Role):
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
                  <label className="block text-xs font-bold text-stone-300 mb-1">
                    Shift-ka Shaqada:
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
                <label className="block text-xs font-bold text-stone-300 mb-1">
                  Telefoonka Xiriirka:
                </label>
                <input
                  type="text"
                  placeholder="+252 61 7894561"
                  value={waiterPhone}
                  onChange={(e) => setWaiterPhone(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3 py-2 text-xs text-stone-100 placeholder-stone-600 focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* Avatar Photo Selection */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-stone-300">
                  Sawirka Profile-ka (Dooro ama Soo Geli Fayl):
                </label>

                {/* Live Preview */}
                <div className="flex items-center gap-3 p-3 rounded-2xl bg-stone-950 border border-stone-800">
                  <img
                    src={waiterAvatar}
                    alt="Preview"
                    className="w-14 h-14 rounded-xl object-cover border-2 border-amber-400 shadow-md"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = waiterAvatarPresets[0].url;
                    }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-stone-200 truncate">{waiterName || 'Magaca Waiter-ka'}</p>
                    <p className="text-[11px] text-amber-400 truncate">{waiterRole}</p>
                    <p className="text-[10px] text-stone-400">Sawirkan ayaa loo isticmaali doonaa aqoonsiga nidaamka.</p>
                  </div>
                </div>

                {/* Local File Upload Button */}
                <div>
                  <label className="flex items-center justify-center gap-2 p-2.5 border border-dashed border-stone-700 hover:border-amber-400/80 rounded-xl bg-stone-900/50 hover:bg-stone-900 text-xs font-bold text-stone-300 hover:text-amber-300 transition-all cursor-pointer">
                    <Upload className="w-4 h-4 text-amber-400" />
                    <span>📁 Ka soo export garee sawirkaaga Mobile-ka ama Laptop-ka</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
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
                        }
                      }}
                    />
                  </label>
                </div>

                {/* Preset Avatars */}
                <div>
                  <p className="text-[11px] text-stone-400 mb-1.5 font-medium">Ama dooro sawir diyaar ah:</p>
                  <div className="grid grid-cols-6 gap-2">
                    {waiterAvatarPresets.map((preset, idx) => (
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

                {/* Custom URL Input */}
                <div>
                  <input
                    type="text"
                    placeholder="Ama geli link-ga sawirka (https://...)"
                    value={waiterAvatar}
                    onChange={(e) => setWaiterAvatar(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3 py-1.5 text-[11px] text-stone-300 placeholder-stone-600 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-stone-800">
                <button
                  type="button"
                  onClick={() => setIsAddWaiterModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-stone-900 text-stone-300 hover:text-white text-xs font-bold cursor-pointer"
                >
                  Jooji
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 text-stone-950 text-xs font-black shadow-lg cursor-pointer flex items-center gap-1.5"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Diiwaangeli Waiter-ka Cusub</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PROFILE PHOTO MODAL (FOR CHANGING ANY WAITER'S PHOTO) */}
      <ProfilePhotoModal
        isOpen={!!selectedWaiterForPhoto}
        onClose={() => setSelectedWaiterForPhoto(null)}
        targetWaiter={selectedWaiterForPhoto}
        onSaveAvatar={onUpdateWaiterAvatar}
      />

      {/* EDIT WAITER MODAL */}
      <EditWaiterModal
        isOpen={!!editingWaiter}
        onClose={() => setEditingWaiter(null)}
        waiter={editingWaiter}
        onSaveWaiter={(waiterId, updatedData) => {
          if (onEditWaiter) onEditWaiter(waiterId, updatedData);
        }}
        showToast={showToast}
      />

      {/* DELETE WAITER CONFIRMATION MODAL */}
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

      {/* MODAL: BEDDEL SAWIRKA CUNTADA/CABITAANKA */}
      <EditItemImageModal
        isOpen={!!editingImageItem}
        onClose={() => setEditingImageItem(null)}
        item={editingImageItem}
        onSaveImage={(itemId, newImageUrl) => {
          if (onUpdateItemImage) {
            onUpdateItemImage(itemId, newImageUrl);
          }
        }}
        showToast={showToast}
      />

      {/* MODAL: TAFATIRKA / WAX KA BEDDELKA QOLKA */}
      <EditRoomModal
        isOpen={!!editingRoom}
        onClose={() => setEditingRoom(null)}
        room={editingRoom}
        onSave={(roomId, updatedData) => {
          if (onUpdateRoom) {
            onUpdateRoom(roomId, updatedData);
          }
        }}
        onDelete={(roomId) => {
          if (onDeleteRoom) {
            onDeleteRoom(roomId);
          }
        }}
      />

      {/* MODAL: TAFATIRKA / WAX KA BEDDELKA HOOLKA */}
      <EditHallModal
        isOpen={!!editingHall}
        onClose={() => setEditingHall(null)}
        hall={editingHall}
        onSave={(hallNumber, updatedData) => {
          if (onUpdateHall) {
            onUpdateHall(hallNumber, updatedData);
          }
        }}
        onDelete={(hallNumber) => {
          if (onDeleteHall) {
            onDeleteHall(hallNumber);
          }
        }}
      />

      {/* MODAL: XAQIIJINTA TIRTIRIDDA QOLKA */}
      {roomToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="glass-panel rounded-3xl max-w-md w-full p-6 space-y-5 border border-red-500/40 shadow-2xl relative">
            <div className="w-12 h-12 rounded-2xl bg-red-500/20 text-red-400 flex items-center justify-center border border-red-500/40 mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-xl font-extrabold text-stone-100">
                Ma Hubtaa Inaad Tirtirto Qolkan?
              </h3>
              <p className="text-xs text-stone-300">
                <span className="font-bold text-amber-400">Qolka #{roomToDelete.roomNumber}</span> ({roomToDelete.type} - Dabaqa {roomToDelete.floor}) gebi ahaanba waa laga saari doonaa nidaamka hotelka.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setRoomToDelete(null)}
                className="py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-300 font-bold text-xs border border-stone-800 transition-all cursor-pointer"
              >
                Ka Noqo
              </button>
              <button
                type="button"
                onClick={() => {
                  if (onDeleteRoom) onDeleteRoom(roomToDelete.id);
                  setRoomToDelete(null);
                }}
                className="py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-lg shadow-red-600/30 transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span>Haa, Tirtir Qolka</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: XAQIIJINTA TIRTIRIDDA HOOLKA */}
      {hallToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="glass-panel rounded-3xl max-w-md w-full p-6 space-y-5 border border-red-500/40 shadow-2xl relative">
            <div className="w-12 h-12 rounded-2xl bg-red-500/20 text-red-400 flex items-center justify-center border border-red-500/40 mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-xl font-extrabold text-stone-100">
                Ma Hubtaa Inaad Tirtirto Hoolkan?
              </h3>
              <p className="text-xs text-stone-300">
                <span className="font-bold text-amber-400">Hoolka #{hallToDelete.number} ({hallToDelete.name})</span> iyo dhammaan {hallToDelete.chairs.length} miisas ee ku jira gebi ahaanba waa laga saari doonaa nidaamka.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setHallToDelete(null)}
                className="py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-300 font-bold text-xs border border-stone-800 transition-all cursor-pointer"
              >
                Ka Noqo
              </button>
              <button
                type="button"
                onClick={() => {
                  if (onDeleteHall) onDeleteHall(hallToDelete.number);
                  setHallToDelete(null);
                }}
                className="py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-lg shadow-red-600/30 transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span>Haa, Tirtir Hoolka</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: BEDDEL QIIMAHA DABAQA OO DHAN (BATCH FLOOR PRICING) */}
      {isBatchFloorModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="glass-panel rounded-3xl max-w-md w-full p-6 space-y-5 border border-amber-500/40 shadow-2xl relative">
            <button
              onClick={() => setIsBatchFloorModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-xl text-stone-400 hover:text-white hover:bg-stone-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center">
                <DollarSign className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-black text-stone-100">
                  Beddel Qiimaha Dabaqa oo Dhan
                </h3>
                <p className="text-xs text-stone-400">
                  Ku dabaq hal qiime dhammaan qolalka ku yaal dabaq gaar ah
                </p>
              </div>
            </div>

            <form onSubmit={handleBatchFloorSubmit} className="space-y-4 pt-1">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-300">Dooro Dabaqa (Floor):</label>
                <select
                  value={batchFloorNum}
                  onChange={(e) => setBatchFloorNum(Number(e.target.value))}
                  className="w-full bg-stone-900 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs text-stone-100 focus:outline-none cursor-pointer"
                >
                  {Array.from({ length: 10 }, (_, i) => i + 1).map((fl) => {
                    const count = rooms.filter((r) => r.floor === fl).length;
                    return (
                      <option key={fl} value={fl}>
                        Dabaqa #{fl} ({count} Qolal)
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-300">
                  Qiimaha Cusub ee Habeenkii ($ USD):
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-2.5 text-stone-400 font-mono text-xs">$</span>
                  <input
                    type="number"
                    min="20"
                    step="5"
                    required
                    value={batchFloorPriceVal}
                    onChange={(e) => setBatchFloorPriceVal(e.target.value)}
                    placeholder="120"
                    className="w-full bg-stone-900 border border-stone-700 focus:border-amber-400 rounded-xl pl-8 pr-3.5 py-2.5 text-xs text-amber-300 font-bold font-mono focus:outline-none"
                  />
                </div>
                <p className="text-[11px] text-stone-500">
                  Dhammaan qolalka ku jira Dabaqa #{batchFloorNum} waxaa si wadajir ah loogu beddeli doonaa qiimahan.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsBatchFloorModalOpen(false)}
                  className="py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-300 font-bold text-xs border border-stone-800 transition-all cursor-pointer"
                >
                  Jooji
                </button>
                <button
                  type="submit"
                  className="py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:brightness-110 text-stone-950 font-black text-xs shadow-lg transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>Ku Dabaq Qiimaha</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: KU DAR HOOL AROOS CUSUB 💍 */}
      {isAddWeddingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-950/85 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto">
          <div className="glass-panel rounded-3xl max-w-2xl w-full p-6 space-y-5 border-2 border-amber-500/40 shadow-2xl relative my-6 max-h-[92vh] flex flex-col">
            <button
              onClick={() => setIsAddWeddingModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-xl text-stone-400 hover:text-white hover:bg-stone-800 transition-colors cursor-pointer z-10"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 shrink-0">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-600 to-yellow-400 text-stone-950 flex items-center justify-center shadow-lg font-black">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-black text-stone-100 flex items-center gap-2">
                  <span>Ku dar Hool Aroos Cusub 💍</span>
                </h3>
                <p className="text-xs text-stone-400">
                  Geli macluumaadka, sawirka, qiimaha, iyo adeegyada hoolka arooska
                </p>
              </div>
            </div>

            <form onSubmit={handleAddWeddingSubmit} className="space-y-4 overflow-y-auto pr-1 flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-stone-300">Magaca Hoolka Arooska *</label>
                  <input
                    type="text"
                    required
                    placeholder="Tusaale: Royal Diamond Wedding Ballroom"
                    value={wedName}
                    onChange={(e) => setWedName(e.target.value)}
                    className="w-full bg-stone-900 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs text-stone-100 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-stone-300">Dulucda / Theme</label>
                  <input
                    type="text"
                    placeholder="Tusaale: Gold & Crystal Chandeliers, LED Catwalk"
                    value={wedTheme}
                    onChange={(e) => setWedTheme(e.target.value)}
                    className="w-full bg-stone-900 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs text-stone-100 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-stone-300">Qiimaha Munaasabadda ($ USD) *</label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-stone-500 font-mono text-xs">$</span>
                    <input
                      type="number"
                      required
                      min="100"
                      step="50"
                      placeholder="2000"
                      value={wedPrice}
                      onChange={(e) => setWedPrice(e.target.value)}
                      className="w-full bg-stone-900 border border-stone-700 focus:border-amber-400 rounded-xl pl-8 pr-3.5 py-2.5 text-xs text-amber-300 font-bold font-mono focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-stone-300">Tirada Martida (Capacity) *</label>
                  <div className="relative">
                    <input
                      type="number"
                      required
                      min="50"
                      step="50"
                      placeholder="800"
                      value={wedCapacity}
                      onChange={(e) => setWedCapacity(e.target.value)}
                      className="w-full bg-stone-900 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs text-stone-100 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-300">Sharraxaadda Hoolka (Description)</label>
                <textarea
                  rows={2}
                  placeholder="Faahfaahin ku saabsan dhismaha hoolka arooska, meelaha gaarka ah, iyo jawiga..."
                  value={wedDesc}
                  onChange={(e) => setWedDesc(e.target.value)}
                  className="w-full bg-stone-900 border border-stone-700 focus:border-amber-400 rounded-xl p-3 text-xs text-stone-100 focus:outline-none resize-none"
                />
              </div>

              {/* Photo Uploader */}
              <div className="space-y-1.5 pt-1 border-t border-stone-800">
                <label className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                  <Camera className="w-4 h-4 text-amber-400" />
                  <span>Sawirka Hoolka Arooska (Device / URL / Presets)</span>
                </label>
                <FoodImageUploader
                  value={wedImage}
                  onChange={(url) => setWedImage(url)}
                  itemType="wedding"
                  title="Sawirka Hoolka Arooska"
                />
              </div>

              <div className="space-y-2 pt-2 border-t border-stone-800">
                <label className="text-xs font-bold text-stone-300">Adeegyada Lagu Diyaarinayo (Amenities):</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {[
                    'VIP Bridal Suite & Private Dressing Room',
                    '4K LED Giant Catwalk Screen & Stage',
                    'VIP Red Carpet Entry & Golden Chairs',
                    'Surround DJ & Live Audio Acoustic System',
                    'Luxury Fresh Flower Arch & Table Decor',
                    'Valet Parking for 150 Vehicles',
                    'Dedicated 24/7 Backup Sound Generator',
                    'Panoramic Ocean View Glass Walls'
                  ].map((amenity) => {
                    const isSelected = wedAmenities.includes(amenity);
                    return (
                      <button
                        type="button"
                        key={amenity}
                        onClick={() => {
                          if (isSelected) {
                            setWedAmenities(wedAmenities.filter(a => a !== amenity));
                          } else {
                            setWedAmenities([...wedAmenities, amenity]);
                          }
                        }}
                        className={`p-2 rounded-xl text-left font-medium border flex items-center gap-2 transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                            : 'bg-stone-900/60 border-stone-800 text-stone-400 hover:text-stone-300'
                        }`}
                      >
                        <Check className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-amber-400' : 'text-stone-600'}`} />
                        <span className="truncate">{amenity}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-stone-800">
                <button
                  type="button"
                  onClick={() => setIsAddWeddingModalOpen(false)}
                  className="py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-300 font-bold text-xs border border-stone-800 transition-all cursor-pointer"
                >
                  Jooji
                </button>
                <button
                  type="submit"
                  className="py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:brightness-110 text-stone-950 font-black text-xs shadow-lg transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Ku Dar Hoolka Arooska</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: TIRTIR HOOLKA AROOSKA CONFIRMATION */}
      {weddingHallToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="glass-panel rounded-3xl max-w-md w-full p-6 space-y-4 border border-red-500/40 shadow-2xl relative">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-red-500/20 border border-red-500/40 text-red-400 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-black text-stone-100">
                  Tirtir Hoolka Arooska?
                </h3>
                <p className="text-xs text-stone-400">
                  Ma hubtaa inaad tirtirto hoolkan?
                </p>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-stone-900/80 border border-stone-800 space-y-1">
              <p className="text-sm font-bold text-stone-100">{weddingHallToDelete.name}</p>
              <p className="text-xs text-amber-400 font-mono">${weddingHallToDelete.pricePerEvent} / Munaasabadda</p>
              <p className="text-xs text-stone-400">Qaada: {weddingHallToDelete.capacityGuests} Marti</p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setWeddingHallToDelete(null)}
                className="py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-300 font-bold text-xs border border-stone-800 transition-all cursor-pointer"
              >
                Ka Noqo
              </button>
              <button
                type="button"
                onClick={() => {
                  if (onDeleteWeddingHall) onDeleteWeddingHall(weddingHallToDelete.id);
                  setWeddingHallToDelete(null);
                }}
                className="py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-lg shadow-red-600/30 transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span>Haa, Tirtir Hoolka</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: TAFATIR HOOLKA AROOSKA (EDIT WEDDING HALL MODAL) */}
      <EditWeddingHallModal
        isOpen={!!editingWeddingHall}
        onClose={() => setEditingWeddingHall(null)}
        weddingHall={editingWeddingHall}
        onSave={(hallId, updatedData) => {
          if (onUpdateWeddingHall) onUpdateWeddingHall(hallId, updatedData);
          setEditingWeddingHall(null);
        }}
        onDelete={(hallId) => {
          if (onDeleteWeddingHall) onDeleteWeddingHall(hallId);
          setEditingWeddingHall(null);
        }}
      />

      {/* MODAL: KU DAR DEGMO GAARSIIN CUSUB */}
      {onAddNewDistrict && (
        <AddDistrictModal
          isOpen={isAddDistrictModalOpen}
          onClose={() => setIsAddDistrictModalOpen(false)}
          onAddDistrict={onAddNewDistrict}
        />
      )}

      {/* MODAL: WAX KA BEDDEL DEGMO */}
      {onUpdateDistrict && (
        <EditDistrictModal
          isOpen={!!editingDistrict}
          district={editingDistrict}
          onClose={() => setEditingDistrict(null)}
          onUpdateDistrict={onUpdateDistrict}
          onDeleteDistrict={onDeleteDistrict}
        />
      )}

      {/* MODAL: XAQIIJIN TIRTIRID DEGMO */}
      {districtToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="glass-panel w-full max-w-sm rounded-3xl p-6 border border-red-500/40 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-500/20 text-red-400 flex items-center justify-center">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-extrabold text-stone-100 text-sm">
                  Tirtir Degmada Gaarsiinta
                </h4>
                <p className="text-xs text-stone-400">
                  Ma hubtaa inaad tirtirto degmadan?
                </p>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-stone-900/80 border border-stone-800 space-y-1">
              <p className="text-sm font-bold text-stone-100">{districtToDelete.name}</p>
              <p className="text-xs text-amber-400 font-mono">Qiimaha: ${districtToDelete.fee.toFixed(2)}</p>
              <p className="text-xs text-stone-400 line-clamp-2">{districtToDelete.subDistricts}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDistrictToDelete(null)}
                className="py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-300 font-bold text-xs border border-stone-800 transition-all cursor-pointer"
              >
                Ka Noqo
              </button>
              <button
                type="button"
                onClick={() => {
                  if (onDeleteDistrict) onDeleteDistrict(districtToDelete.id);
                  setDistrictToDelete(null);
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

      {/* MODAL: TAFATIR XOGTA XIRIIRKA (EDIT CONTACT & LOCATION MODAL) */}
      {onUpdateContactInfo && (
        <EditContactModal
          isOpen={isEditContactModalOpen}
          onClose={() => setIsEditContactModalOpen(false)}
          contactInfo={{
            address: contactAddressInput,
            phone: contactPhoneInput,
            email: contactEmailInput,
            operatingHours: contactHoursInput,
            whatsappNumber: contactWhatsappInput
          }}
          onSave={(updated) => {
            if (updated.address) setContactAddressInput(updated.address);
            if (updated.phone) setContactPhoneInput(updated.phone);
            if (updated.email) setContactEmailInput(updated.email);
            if (updated.operatingHours) setContactHoursInput(updated.operatingHours);
            if (updated.whatsappNumber) setContactWhatsappInput(updated.whatsappNumber);
            onUpdateContactInfo(updated);
          }}
        />
      )}

      {/* Official Universal Website QR Code Modal (Super Admin Only) */}
      <AdminQrCodeModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        showToast={showToast}
      />
    </div>
  );
};
