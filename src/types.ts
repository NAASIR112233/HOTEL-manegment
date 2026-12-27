export type TabType = 'home' | 'about' | 'menu' | 'delivery' | 'apartment' | 'halls' | 'wedding' | 'waiter';

export type MenuCategory = 'all' | 'main' | 'traditional' | 'drinks' | 'desserts';

export interface MenuItem {
  id: number;
  name: string;
  category: 'main' | 'traditional' | 'drinks' | 'desserts';
  price: number;
  originalPrice?: number;
  image: string;
  description: string;
  isSpecial?: boolean;
  rating: number;
  prepTime: string;
  calories?: string;
  spicyLevel?: 0 | 1 | 2 | 3;
}

export interface CartItem extends MenuItem {
  qty: number;
  notes?: string;
}

export type OrderType = 'hall' | 'delivery' | 'apartment' | 'wedding';

export type OrderStatus = 'New' | 'Preparing' | 'Delivered' | 'Cancelled';

export interface Order {
  id: string;
  type: OrderType;
  details: string;
  customerName: string;
  phone: string;
  address?: string;
  hallNumber?: number;
  chairNumber?: number;
  roomNumber?: string;
  floorNumber?: number;
  apartmentGuestId?: string;
  weddingDate?: string;
  weddingHallNumber?: number;
  eventType?: 'wedding' | 'regular';
  expectedGuests?: number;
  weddingPackage?: 'standard' | 'royal' | 'presidential';
  bookingChannel?: 'web' | 'whatsapp';
  checkInDate?: string;
  nights?: number;
  whatsappBusinessNumber?: string;
  itemsSummary: string;
  items: { name: string; qty: number; price: number }[];
  subtotal: number;
  tax?: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
  timestamp?: number;
  notes?: string;
  receiptNumber?: string;
}

export interface Room {
  id: string;
  roomNumber: string;
  floor: number;
  type: string;
  pricePerNight: number;
  isOccupied: boolean;
  occupiedBy?: string;
  apartmentGuestId?: string;
  guestPhone?: string;
  checkInDate?: string;
  bedType: string;
  capacity: string;
  size: string;
  view: string;
  image: string;
  galleryImages?: string[];
  amenities: string[];
}

export interface Chair {
  number: number;
  isOccupied: boolean;
  currentCustomer?: string;
  activeOrderId?: string;
}

export interface Hall {
  number: number;
  name: string;
  capacity: number;
  theme: string;
  image: string;
  chairs: Chair[];
  price?: number;
}

export interface WaiterProfile {
  id: string;
  name: string;
  role: string;
  avatar: string;
  activeShift: string;
  phone: string;
  completedOrdersCount: number;
  rating: number;
  isSuperAdmin?: boolean;
  loginId?: string;
  loginUsername?: string;
  credentialsUpdatedAt?: string;
}

export interface WeddingHall {
  id: string;
  number: number;
  name: string;
  theme: string;
  capacityGuests: number;
  pricePerEvent: number;
  image: string;
  description: string;
  isBooked?: boolean;
  bookedBy?: string;
  bookingDate?: string;
  bookingPhone?: string;
  bookedEventType?: 'wedding' | 'regular';
  amenities: string[];
}

export interface DeliveryDistrict {
  id: string;
  name: string;
  subDistricts: string;
  fee: number;
  estimatedMinutes?: string;
  isActive: boolean;
}

export interface ContactInfo {
  address: string;
  phone: string;
  email: string;
  operatingHours?: string;
  whatsappNumber?: string;
}


