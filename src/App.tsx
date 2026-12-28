import React, { useState, useEffect } from 'react';
import { 
  TabType, 
  MenuItem, 
  CartItem, 
  Order, 
  OrderType,
  OrderStatus, 
  Room, 
  Hall, 
  WeddingHall,
  WaiterProfile,
  DeliveryDistrict,
  ContactInfo 
} from './types';
import { 
  MENU_ITEMS, 
  generateHotelRooms, 
  generateHalls, 
  generateWeddingHalls,
  INITIAL_DELIVERY_DISTRICTS,
  WAITERS_LIST, 
  INITIAL_ORDERS,
  INITIAL_CONTACT_INFO 
} from './data/hotelData';
import { sounds } from './utils/audio';
import { Navbar } from './components/Navbar';
import { HomeTab } from './components/HomeTab';
import { AboutTab } from './components/AboutTab';
import { MenuTab } from './components/MenuTab';
import { DeliveryTab } from './components/DeliveryTab';
import { ApartmentsTab } from './components/ApartmentsTab';
import { HallsTab } from './components/HallsTab';
import { WeddingHallsTab } from './components/WeddingHallsTab';
import { WaiterTab } from './components/WaiterTab';
import { CartDrawer } from './components/CartDrawer';
import { BookingModal } from './components/BookingModal';
import { WeddingModal } from './components/WeddingModal';
import { Footer } from './components/Footer';
import { AdminLoginModal } from './components/AdminLoginModal';
import { RestrictedAdminScreen } from './components/RestrictedAdminScreen';
import { EditRoomModal } from './components/EditRoomModal';
import { EditHallModal } from './components/EditHallModal';
import { EditWeddingHallModal } from './components/EditWeddingHallModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { BellRing, X } from 'lucide-react';
import {
  normalizeStaffId,
  getEffectiveStaffCredentials,
  stripLegacySeededCredentials,
} from './utils/adminAuth';
import { 
  subscribeToOrders, 
  syncOrderToFirebase, 
  deleteOrderFromFirebase,
  subscribeToRooms,
  syncRoomToFirebase,
  subscribeToHalls,
  syncHallToFirebase,
  subscribeToWeddingHalls,
  syncWeddingHallToFirebase,
  subscribeToMenuItems,
  syncMenuItemToFirebase,
  subscribeToWaiters,
  syncWaiterToFirebase,
  deleteWaiterFromFirebase,
  subscribeToContactInfo,
  syncContactInfoToFirebase,
  subscribeToDistricts,
  syncDistrictToFirebase,
  deleteDistrictFromFirebase,
  seedInitialFirestoreData
} from './utils/firebase';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    return localStorage.getItem('hotel_restaurant_admin_auth') === 'true';
  });
  const [isSuperAdminAuth, setIsSuperAdminAuth] = useState<boolean>(() => {
    return localStorage.getItem('hotel_restaurant_superadmin_auth') === 'true';
  });
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false);
  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('hotel_restaurant_orders');
    return saved ? JSON.parse(saved) : INITIAL_ORDERS;
  });
  const [menuItems, setMenuItems] = useState<MenuItem[]>(() => {
    const saved = localStorage.getItem('hotel_restaurant_menu_items');
    return saved ? JSON.parse(saved) : MENU_ITEMS;
  });
  const [rooms, setRooms] = useState<Room[]>(() => {
    const saved = localStorage.getItem('hotel_restaurant_rooms');
    return saved ? JSON.parse(saved) : generateHotelRooms();
  });
  const [halls, setHalls] = useState<Hall[]>(() => {
    const saved = localStorage.getItem('hotel_restaurant_halls');
    return saved ? JSON.parse(saved) : generateHalls();
  });
  const [weddingHalls, setWeddingHalls] = useState<WeddingHall[]>(() => {
    const saved = localStorage.getItem('hotel_restaurant_wedding_halls');
    return saved ? JSON.parse(saved) : generateWeddingHalls();
  });
  const [districts, setDistricts] = useState<DeliveryDistrict[]>(() => {
    const saved = localStorage.getItem('hotel_restaurant_delivery_districts');
    return saved ? JSON.parse(saved) : INITIAL_DELIVERY_DISTRICTS;
  });
  const [waiters, setWaiters] = useState<WaiterProfile[]>(() => {
    const saved = localStorage.getItem('hotel_restaurant_waiters');
    const parsed: WaiterProfile[] = saved ? JSON.parse(saved) : WAITERS_LIST;
    return parsed.map(stripLegacySeededCredentials);
  });
  const [activeWaiter, setActiveWaiter] = useState<WaiterProfile>(() => {
    const saved = localStorage.getItem('hotel_restaurant_waiters');
    const rawList: WaiterProfile[] = saved ? JSON.parse(saved) : WAITERS_LIST;
    const list = rawList.map(stripLegacySeededCredentials);
    const isSuperAuth = localStorage.getItem('hotel_restaurant_superadmin_auth') === 'true';
    if (isSuperAuth) {
      return list.find((w) => w.isSuperAdmin) || list[0];
    }
    return list.find((w) => !w.isSuperAdmin) || list[0];
  });
  const [bookingModalRoom, setBookingModalRoom] = useState<Room | null>(null);
  const [bookingModalWeddingHall, setBookingModalWeddingHall] = useState<WeddingHall | null>(null);
  const [bookingWeddingEventType, setBookingWeddingEventType] = useState<'wedding' | 'regular'>('wedding');
  const [adminEditingRoom, setAdminEditingRoom] = useState<Room | null>(null);
  const [adminEditingHall, setAdminEditingHall] = useState<Hall | null>(null);
  const [adminEditingWeddingHall, setAdminEditingWeddingHall] = useState<WeddingHall | null>(null);
  const [presetHall, setPresetHall] = useState<number>(1);
  const [presetChair, setPresetChair] = useState<number>(1);
  const [presetOrderType, setPresetOrderType] = useState<OrderType | undefined>(undefined);
  const [presetApartmentGuestId, setPresetApartmentGuestId] = useState<string>('');
  const [presetRoomNumber, setPresetRoomNumber] = useState<string>('101');
  
  // Contact & Location info state
  const [contactInfo, setContactInfo] = useState<ContactInfo>(() => {
    const saved = localStorage.getItem('hotel_restaurant_contact_info');
    return saved ? JSON.parse(saved) : INITIAL_CONTACT_INFO;
  });

  // Strict check: Only verified Super Admin authentication gives full access!
  const isSuperAdminUser = isAdmin && isSuperAdminAuth && (activeWaiter.isSuperAdmin || activeWaiter.id === 'W-01' || activeWaiter.name.toLowerCase().includes('ahmed'));

  // Toast notification state
  const [toastMessage, setToastMessage] = useState<{ title: string; desc: string } | null>(null);

  // Sync state with localStorage
  useEffect(() => {
    localStorage.setItem('hotel_restaurant_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('hotel_restaurant_contact_info', JSON.stringify(contactInfo));
  }, [contactInfo]);

  useEffect(() => {
    localStorage.setItem('hotel_restaurant_menu_items', JSON.stringify(menuItems));
  }, [menuItems]);

  useEffect(() => {
    localStorage.setItem('hotel_restaurant_rooms', JSON.stringify(rooms));
  }, [rooms]);

  useEffect(() => {
    localStorage.setItem('hotel_restaurant_halls', JSON.stringify(halls));
  }, [halls]);

  useEffect(() => {
    localStorage.setItem('hotel_restaurant_wedding_halls', JSON.stringify(weddingHalls));
  }, [weddingHalls]);

  useEffect(() => {
    localStorage.setItem('hotel_restaurant_delivery_districts', JSON.stringify(districts));
  }, [districts]);

  useEffect(() => {
    localStorage.setItem('hotel_restaurant_waiters', JSON.stringify(waiters));
  }, [waiters]);

  // Real-Time Firebase Firestore Synchronization
  useEffect(() => {
    // 1. Initial seeding if Firebase collections are empty
    seedInitialFirestoreData({
      orders,
      menuItems,
      rooms,
      halls,
      weddingHalls,
      waiters,
      contactInfo,
      districts
    });

    // 2. Real-time subscriptions to live collections
    const unsubOrders = subscribeToOrders((cloudOrders) => {
      if (cloudOrders && cloudOrders.length > 0) {
        setOrders(cloudOrders);
      }
    });

    const unsubRooms = subscribeToRooms((cloudRooms) => {
      if (cloudRooms && cloudRooms.length > 0) {
        setRooms(cloudRooms);
      }
    });

    const unsubHalls = subscribeToHalls((cloudHalls) => {
      if (cloudHalls && cloudHalls.length > 0) {
        setHalls(cloudHalls);
      }
    });

    const unsubWeddingHalls = subscribeToWeddingHalls((cloudWeddingHalls) => {
      if (cloudWeddingHalls && cloudWeddingHalls.length > 0) {
        setWeddingHalls(cloudWeddingHalls);
      }
    });

    const unsubMenuItems = subscribeToMenuItems((cloudMenuItems) => {
      if (cloudMenuItems && cloudMenuItems.length > 0) {
        setMenuItems(cloudMenuItems);
      }
    });

    const unsubWaiters = subscribeToWaiters((cloudWaiters) => {
      if (cloudWaiters && cloudWaiters.length > 0) {
        const cleaned = cloudWaiters.map(stripLegacySeededCredentials);
        setWaiters(cleaned);
        setActiveWaiter((prev) => {
          const match = cleaned.find((w) => w.id === prev.id);
          return match || prev;
        });
      }
    });

    const unsubContact = subscribeToContactInfo((cloudContact) => {
      if (cloudContact) {
        setContactInfo(cloudContact);
      }
    });

    const unsubDistricts = subscribeToDistricts((cloudDistricts) => {
      if (cloudDistricts && cloudDistricts.length > 0) {
        setDistricts(cloudDistricts);
      }
    });

    return () => {
      unsubOrders();
      unsubRooms();
      unsubHalls();
      unsubWeddingHalls();
      unsubMenuItems();
      unsubWaiters();
      unsubContact();
      unsubDistricts();
    };
  }, []);

  const showToast = (title: string, desc: string) => {
    setToastMessage({ title, desc });
    setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  const handleAdminLoginSuccess = (isSuperAdmin: boolean, matchedWaiter?: WaiterProfile) => {
    setIsAdmin(true);
    setIsSuperAdminAuth(isSuperAdmin);
    localStorage.setItem('hotel_restaurant_admin_auth', 'true');
    if (isSuperAdmin) {
      localStorage.setItem('hotel_restaurant_superadmin_auth', 'true');
      const superWaiter = waiters.find((w) => w.isSuperAdmin || w.id === 'W-01' || w.name.toLowerCase().includes('ahmed'));
      if (superWaiter) {
        setActiveWaiter(superWaiter);
      }
      showToast(
        "Ku Soo Dhowow Ahmed Nuur Cali 👑!",
        "Waxaad ku soo gashay ID-ga iyo Password-ka Super Admin-ka (Awoodda Buuxda)."
      );
    } else {
      localStorage.removeItem('hotel_restaurant_superadmin_auth');
      const staffWaiter = matchedWaiter || waiters.find((w) => !w.isSuperAdmin);
      if (staffWaiter) {
        setActiveWaiter(staffWaiter);
      }
      showToast(
        `Ku Soo Dhowow ${staffWaiter ? staffWaiter.name : 'Shaqaale'}!`,
        "Waxaad ku soo gashay Magacaaga Buuxa iyo Shift ID-gaaga (Dalab aqbalid kaliya - wax tafatir ah ma laha)."
      );
    }
    setActiveTab('waiter');
  };

  const handleAdminLogout = () => {
    setIsAdmin(false);
    setIsSuperAdminAuth(false);
    localStorage.removeItem('hotel_restaurant_admin_auth');
    localStorage.removeItem('hotel_restaurant_superadmin_auth');
    setActiveTab('home');
    showToast(
      "Waad Ka Baxday Maamulka",
      "Xogta dalabaadka iyo maamulka dib baa loo xafiday."
    );
  };

  // Add Item to Shopping Cart
  const handleAddToCart = (item: MenuItem) => {
    sounds.playAddChime();
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) =>
          i.id === item.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { ...item, qty: 1 }];
    });

    showToast(
      "Item Added to Cart!",
      `${item.name} ($${item.price.toFixed(2)}) has been added to your order.`
    );
  };

  // Update Cart Item Quantity
  const handleUpdateQty = (itemId: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id === itemId) {
            const newQty = item.qty + delta;
            return newQty > 0 ? { ...item, qty: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  // Remove single Item from Cart
  const handleRemoveFromCart = (itemId: number) => {
    setCart((prev) => prev.filter((item) => item.id !== itemId));
  };

  // Clear all items in cart
  const handleClearCart = () => {
    setCart([]);
  };

  // Place Order from Cart Drawer
  const handlePlaceOrder = (newOrder: Order) => {
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    syncOrderToFirebase(newOrder);
    showToast(
      "Order Placed Successfully!",
      `Your order ${newOrder.id} has been transmitted. Staff member ${activeWaiter.name} has started preparation.`
    );
  };

  // Dedicated Delivery Order placement
  const handlePlaceDeliveryOrder = (newOrder: Order) => {
    setOrders((prev) => [newOrder, ...prev]);
    syncOrderToFirebase(newOrder);
    showToast(
      "Express Delivery Order Placed!",
      `Order ${newOrder.id} has been sent to our dispatch and kitchen team.`
    );
  };

  // Order from a specific Dining Chair in Halls
  const handleOrderFromChair = (hallNum: number, chairNum: number) => {
    setPresetHall(hallNum);
    setPresetChair(chairNum);
    setActiveTab('menu');
    const hallObj = generateHalls().find(h => h.number === hallNum);
    showToast(
      `${hallObj?.name || 'Dining Hall'} - Table ${chairNum}`,
      "Now select your favorite dishes and beverages to order to your seat!"
    );
  };

  // Room Booking Modal Trigger
  const handleOpenBooking = (room: Room) => {
    setBookingModalRoom(room);
  };

  // Confirm Room Booking
  const handleConfirmBooking = (bookingOrder: Order, bookedRoom: Room) => {
    setOrders((prev) => [bookingOrder, ...prev]);
    const updatedRoom: Room = { 
      ...bookedRoom, 
      isOccupied: true, 
      occupiedBy: bookingOrder.customerName,
      apartmentGuestId: bookedRoom.apartmentGuestId,
      guestPhone: bookedRoom.guestPhone,
      checkInDate: bookedRoom.checkInDate
    };
    setRooms((prev) =>
      prev.map((r) =>
        r.id === bookedRoom.id ? updatedRoom : r
      )
    );
    syncOrderToFirebase(bookingOrder);
    syncRoomToFirebase(updatedRoom);
    showToast(
      "Apartment Reserved Successfully!",
      `${bookedRoom.type} (ID: ${bookedRoom.apartmentGuestId}) has been booked for ${bookingOrder.customerName}.`
    );
  };

  // Sync Apartment WhatsApp Booking Request to Firebase & Live Orders
  const handleWhatsAppApartmentBooking = (whatsappOrder: Order) => {
    setOrders((prev) => {
      const exists = prev.some((o) => o.id === whatsappOrder.id);
      if (exists) {
        return prev.map((o) => (o.id === whatsappOrder.id ? whatsappOrder : o));
      }
      return [whatsappOrder, ...prev];
    });
    syncOrderToFirebase(whatsappOrder);
    showToast(
      "Codsi WhatsApp Waa La Diiwaangeliyay 📱",
      `Dalabka ${whatsappOrder.roomNumber ? `Room #${whatsappOrder.roomNumber}` : 'Apartment'} (${whatsappOrder.customerName}) waxaa lagu xiray Firebase.`
    );
  };

  // Direct action from Apartment to Order Food with Apartment ID
  const handleGoToOrderFoodFromApartment = (room: Room, guestId: string) => {
    setActiveTab('menu');
    setPresetOrderType('apartment');
    setPresetApartmentGuestId(guestId);
    setPresetRoomNumber(room.roomNumber);
    setIsCartOpen(true);
    showToast(
      "Dalbo Cunto (Room Service)!",
      `Waxaad cunto u dalbanaysaa Qolka #${room.roomNumber} iyadoo la isticmaalayo ID: ${guestId}.`
    );
  };

  // Update Status in Waiter Live Orders Stream
  const handleUpdateOrderStatus = (orderId: string, newStatus: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          const updated = { ...o, status: newStatus };
          syncOrderToFirebase(updated);
          return updated;
        }
        return o;
      })
    );
    sounds.playAddChime();
    showToast(
      "Order Status Updated",
      `Order ${orderId} status is now: "${newStatus}".`
    );
  };

  // Delete Order
  const handleDeleteOrder = (orderId: string) => {
    setOrders((prev) => {
      const updated = prev.filter((o) => o.id !== orderId);
      localStorage.setItem('hotel_restaurant_orders', JSON.stringify(updated));
      return updated;
    });
    deleteOrderFromFirebase(orderId);
    sounds.playAddChime();
    showToast(
      "Dalabka Waa La Tirtiray (Order Deleted)",
      `Dalabka #${orderId} si guul leh ayaa looga saaray nidaamka.`
    );
  };

  // Delete single item from an active order
  const handleDeleteItemFromOrder = (orderId: string, itemIndex: number) => {
    setOrders((prev) => {
      const target = prev.find((o) => o.id === orderId);
      if (!target) return prev;

      // If this is the last or only item, delete the entire order
      if (!target.items || target.items.length <= 1) {
        showToast(
          "Dalabka Waa La Tirtiray",
          `Maadaama cuntadii kaliya laga saaray, dalabka #${orderId} gebi ahaanba waa la tirtiray.`
        );
        deleteOrderFromFirebase(orderId);
        const updated = prev.filter((o) => o.id !== orderId);
        localStorage.setItem('hotel_restaurant_orders', JSON.stringify(updated));
        return updated;
      }

      const updatedItems = target.items.filter((_, idx) => idx !== itemIndex);
      const removedItem = target.items[itemIndex];
      const newSubtotal = updatedItems.reduce((sum, it) => sum + it.price * it.qty, 0);
      const newTax = Number((newSubtotal * 0.05).toFixed(2));
      const newTotal = Number((newSubtotal + newTax + (target.deliveryFee || 0)).toFixed(2));
      const newSummary = updatedItems.map((it) => `${it.qty}x ${it.name}`).join(', ');

      showToast(
        "Cuntada Waa La Saaray",
        `"${removedItem.name}" waa laga saaray dalabka #${orderId}.`
      );

      const updated = prev.map((o) => {
        if (o.id === orderId) {
          const mod = {
            ...o,
            items: updatedItems,
            itemsSummary: newSummary,
            subtotal: newSubtotal,
            tax: newTax,
            total: newTotal
          };
          syncOrderToFirebase(mod);
          return mod;
        }
        return o;
      });
      localStorage.setItem('hotel_restaurant_orders', JSON.stringify(updated));
      return updated;
    });
    sounds.playAddChime();
  };

  // Update Tax and Recalculate Total for Order (Super Admin tax edit on receipt print)
  const handleUpdateOrderTax = (orderId: string, newTax: number, newTotal: number) => {
    setOrders((prev) => {
      const updated = prev.map((o) => {
        if (o.id === orderId) {
          const mod: Order = {
            ...o,
            tax: Number(newTax.toFixed(2)),
            total: Number(newTotal.toFixed(2))
          };
          syncOrderToFirebase(mod);
          return mod;
        }
        return o;
      });
      localStorage.setItem('hotel_restaurant_orders', JSON.stringify(updated));
      return updated;
    });
    sounds.playAddChime();
    showToast(
      "Canshuurta Dalabka Waa La Beddelay",
      `Dalabka #${orderId}: Canshuurta cusub waa $${newTax.toFixed(2)}, Wadartu waa $${newTotal.toFixed(2)}.`
    );
  };

  // Clear completed orders
  const handleClearCompletedOrders = () => {
    setOrders((prev) => {
      const updated = prev.filter((o) => o.status !== 'Delivered');
      localStorage.setItem('hotel_restaurant_orders', JSON.stringify(updated));
      return updated;
    });
    showToast("Completed Orders Cleared", "All delivered orders have been archived from the live list.");
  };

  // Clear all orders
  const handleClearAllOrders = () => {
    orders.forEach((o) => deleteOrderFromFirebase(o.id));
    setOrders([]);
    localStorage.setItem('hotel_restaurant_orders', JSON.stringify([]));
    sounds.playAddChime();
    showToast("Dhammaan Dalabyada Waa La Tirtiray", "Dhammaan dalabyadii liiska ku jiray si buuxda ayaa loo faaruqiyay.");
  };

  // --- SUPER ADMIN CAPABILITIES ---
  // 1. Update Price of Food / Drink
  const handleUpdateItemPrice = (itemId: number, newPrice: number) => {
    setMenuItems((prev) =>
      prev.map((item) => {
        if (item.id === itemId) {
          const updated = { ...item, price: newPrice };
          syncMenuItemToFirebase(updated);
          return updated;
        }
        return item;
      })
    );
    // Also update cart if item is in cart
    setCart((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, price: newPrice } : item))
    );
    sounds.playAddChime();
    showToast(
      "Qiimaha Waa La Cusbooneysiiyay!",
      `Qiimaha cuntada/cabitaanka waxaa laga dhigay $${newPrice.toFixed(2)}.`
    );
  };

  // 2. Add New Food / Drink
  const handleAddNewItem = (newItemData: Omit<MenuItem, 'id'>) => {
    const newId = menuItems.length > 0 ? Math.max(...menuItems.map((m) => m.id)) + 1 : 1;
    const newItem: MenuItem = {
      ...newItemData,
      id: newId
    };
    setMenuItems((prev) => [newItem, ...prev]);
    syncMenuItemToFirebase(newItem);
    sounds.playOrderBell();
    showToast(
      "Cunto/Cabitaan Cusub Waa Lagu Daray!",
      `${newItem.name} ($${newItem.price.toFixed(2)}) si toos ah ayaa loogu daray liiska.`
    );
  };

  // 3. Delete Food / Drink
  const handleDeleteMenuItem = (itemId: number) => {
    const itemToDelete = menuItems.find((m) => m.id === itemId);
    setMenuItems((prev) => prev.filter((m) => m.id !== itemId));
    setCart((prev) => prev.filter((item) => item.id !== itemId));
    sounds.playAddChime();
    showToast(
      "Cuntada Waa La Tirtiray",
      itemToDelete ? `${itemToDelete.name} liiska waa laga saaray.` : "Cuntada waa la tirtiray."
    );
  };

  // 4. Update Image of Food / Drink
  const handleUpdateItemImage = (itemId: number, newImageUrl: string) => {
    setMenuItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, image: newImageUrl } : item))
    );
    setCart((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, image: newImageUrl } : item))
    );
    sounds.playAddChime();
    showToast(
      "Sawirka Waa La Cusbooneysiiyay!",
      "Sawirka cusub ee cuntada/cabitaanka si toos ah ayaa loo kaydiyay."
    );
  };

  // 4. Add New Dining Hall
  const handleAddNewHall = (hallData: { name: string; theme: string; capacity: number; image: string; price?: number }) => {
    if (!isSuperAdminUser) {
      showToast("Awoodda Waa Xaddidantahay 🔒", "Shaqaalaha caadiga ah wax awood tafatir ah kuma laha Hoolalka Cuntooyinka (Dining Halls).");
      return;
    }
    const nextNumber = halls.length > 0 ? Math.max(...halls.map((h) => h.number)) + 1 : 1;
    const chairs = Array.from({ length: hallData.capacity }, (_, i) => ({
      number: i + 1,
      isOccupied: i % 4 === 0
    }));

    const newHall: Hall = {
      number: nextNumber,
      name: hallData.name,
      theme: hallData.theme,
      capacity: hallData.capacity,
      price: hallData.price ?? 75,
      image: hallData.image,
      chairs
    };

    setHalls((prev) => [...prev, newHall]);
    syncHallToFirebase(newHall);
    sounds.playOrderBell();
    showToast(
      "Hool Cusub Waa Lagu Daray!",
      `${newHall.name} oo qaadaya ${newHall.capacity} kuraasood ($${newHall.price}) waa la diiwaangeliyay.`
    );
  };

  // 4b. Update Existing Dining Hall (Name, Price, Theme, Capacity, Image, Chairs)
  const handleUpdateHall = (hallNumber: number, updatedFields: Partial<Hall>) => {
    if (!isSuperAdminUser) {
      showToast("Awoodda Waa Xaddidantahay 🔒", "Shaqaalaha caadiga ah wax awood tafatir ah kuma laha Hoolalka Cuntooyinka (Dining Halls).");
      return;
    }
    setHalls((prev) =>
      prev.map((h) => {
        if (h.number === hallNumber) {
          let chairs = updatedFields.chairs || h.chairs;
          if (updatedFields.capacity && updatedFields.capacity !== h.capacity && !updatedFields.chairs) {
            chairs = Array.from({ length: updatedFields.capacity }, (_, i) => {
              const existing = h.chairs.find((c) => c.number === i + 1);
              return existing || { number: i + 1, isOccupied: false };
            });
          }
          const updated = { ...h, ...updatedFields, chairs };
          syncHallToFirebase(updated);
          return updated;
        }
        return h;
      })
    );
    sounds.playAddChime();
    showToast(
      "Hoolka Waa La Cusbooneysiiyay!",
      `Macluumaadka Hoolka #${hallNumber} si guul leh ayaa loo beddelay.`
    );
  };

  // 4c. Delete Dining Hall
  const handleDeleteHall = (hallNumber: number) => {
    if (!isSuperAdminUser) {
      showToast("Awoodda Waa Xaddidantahay 🔒", "Shaqaalaha caadiga ah wax awood tafatir ah kuma laha Hoolalka Cuntooyinka (Dining Halls).");
      return;
    }
    const hall = halls.find((h) => h.number === hallNumber);
    setHalls((prev) => prev.filter((h) => h.number !== hallNumber));
    sounds.playAddChime();
    showToast(
      "Hoolka Waa La Tirtiray!",
      hall ? `${hall.name} waa laga saaray liiska hoolalka.` : "Hoolka waa la tirtiray."
    );
  };

  // 5. Add New Apartment / Room
  const handleAddNewRoom = (roomData: { 
    type: string; 
    floor: number; 
    pricePerNight: number; 
    bedType: string; 
    size: string; 
    view: string; 
    image: string; 
    galleryImages?: string[];
    amenities: string[]; 
  }) => {
    if (!isSuperAdminUser) {
      showToast("Awoodda Waa Xaddidantahay 🔒", "Shaqaalaha caadiga ah wax awood tafatir ah kuma laha Qolalka & Dabaqyada (Apartments).");
      return;
    }
    const sameFloorRooms = rooms.filter((r) => r.floor === roomData.floor);
    const roomIndex = sameFloorRooms.length + 1;
    const roomNumber = `${roomData.floor}0${roomIndex}`;

    const newRoom: Room = {
      id: `room-${Date.now()}-${roomNumber}`,
      roomNumber: roomNumber,
      floor: roomData.floor,
      type: roomData.type,
      pricePerNight: roomData.pricePerNight,
      isOccupied: false,
      bedType: roomData.bedType,
      capacity: '2 Guests',
      size: roomData.size,
      view: roomData.view,
      image: roomData.image,
      galleryImages: roomData.galleryImages && roomData.galleryImages.length > 0
        ? roomData.galleryImages
        : [roomData.image],
      amenities: roomData.amenities
    };

    setRooms((prev) => [...prev, newRoom]);
    syncRoomToFirebase(newRoom);
    sounds.playOrderBell();
    showToast(
      "Apartment Cusub Waa Lagu Daray!",
      `Qolka ${newRoom.roomNumber} (${newRoom.type}) qiimihiisu yahay $${newRoom.pricePerNight}/habeenkii waa la kordhiyay.`
    );
  };

  // 5b. Update Existing Room (Name/Type, Room Number, Price, Floor, Bed, Image, Status, Amenities)
  const handleUpdateRoom = (roomId: string, updatedFields: Partial<Room>) => {
    if (!isSuperAdminUser) {
      showToast("Awoodda Waa Xaddidantahay 🔒", "Shaqaalaha caadiga ah wax awood tafatir ah kuma laha Qolalka & Dabaqyada (Apartments).");
      return;
    }
    setRooms((prev) =>
      prev.map((r) => {
        if (r.id === roomId) {
          const updated = { ...r, ...updatedFields };
          syncRoomToFirebase(updated);
          return updated;
        }
        return r;
      })
    );
    sounds.playAddChime();
    showToast(
      "Qolka Waa La Cusbooneysiiyay!",
      `Macluumaadka qolka #${updatedFields.roomNumber || ''} si guul leh ayaa loo beddelay.`
    );
  };

  // 5c. Delete Room
  const handleDeleteRoom = (roomId: string) => {
    if (!isSuperAdminUser) {
      showToast("Awoodda Waa Xaddidantahay 🔒", "Shaqaalaha caadiga ah wax awood tafatir ah kuma laha Qolalka & Dabaqyada (Apartments).");
      return;
    }
    const room = rooms.find((r) => r.id === roomId);
    setRooms((prev) => prev.filter((r) => r.id !== roomId));
    sounds.playAddChime();
    showToast(
      "Qolka Waa La Tirtiray!",
      room ? `Qolka #${room.roomNumber} (${room.type}) waa laga saaray nidaamka.` : "Qolka waa la tirtiray."
    );
  };

  // 5d. Batch update room prices by floor (Dabaqa)
  const handleUpdateFloorPrice = (floorNumber: number, newPrice: number) => {
    if (!isSuperAdminUser) {
      showToast("Awoodda Waa Xaddidantahay 🔒", "Shaqaalaha caadiga ah wax awood tafatir ah kuma laha Qolalka & Dabaqyada (Apartments).");
      return;
    }
    setRooms((prev) =>
      prev.map((r) => {
        if (r.floor === floorNumber) {
          const updated = { ...r, pricePerNight: newPrice };
          syncRoomToFirebase(updated);
          return updated;
        }
        return r;
      })
    );
    sounds.playAddChime();
    showToast(
      "Qiimaha Dabaqa Waa La Beddelay!",
      `Dhammaan qolalka Dabaqa #${floorNumber} qiimahooda waxaa laga dhigay $${newPrice}/habeenkii.`
    );
  };

  // 6. Wedding Hall Management Handlers
  const handleAddNewWeddingHall = (hallData: {
    name: string;
    theme: string;
    capacityGuests: number;
    pricePerEvent: number;
    image: string;
    description: string;
    amenities: string[];
  }) => {
    if (!isSuperAdminUser) {
      showToast("Awoodda Waa Xaddidantahay 🔒", "Shaqaalaha caadiga ah wax awood tafatir ah kuma laha Hoolalka Aroosyada (Wedding Halls).");
      return;
    }
    const nextNumber = weddingHalls.length > 0 ? Math.max(...weddingHalls.map((h) => h.number)) + 1 : 1;
    const newHall: WeddingHall = {
      id: `wed-${Date.now()}`,
      number: nextNumber,
      name: hallData.name,
      theme: hallData.theme,
      capacityGuests: hallData.capacityGuests,
      pricePerEvent: hallData.pricePerEvent,
      image: hallData.image,
      description: hallData.description,
      amenities: hallData.amenities
    };
    setWeddingHalls((prev) => [...prev, newHall]);
    syncWeddingHallToFirebase(newHall);
    sounds.playOrderBell();
    showToast(
      "Hool Aroos Cusub Waa Lagu Daray! 💍",
      `${newHall.name} ($${newHall.pricePerEvent}) oo qaada ${newHall.capacityGuests} marti ah ayaa lagu daray.`
    );
  };

  const handleUpdateWeddingHall = (weddingHallId: string, updatedData: Partial<WeddingHall>) => {
    if (!isSuperAdminUser) {
      showToast("Awoodda Waa Xaddidantahay 🔒", "Shaqaalaha caadiga ah wax awood tafatir ah kuma laha Hoolalka Aroosyada (Wedding Halls).");
      return;
    }
    setWeddingHalls((prev) =>
      prev.map((h) => {
        if (h.id === weddingHallId) {
          const updated = { ...h, ...updatedData };
          syncWeddingHallToFirebase(updated);
          return updated;
        }
        return h;
      })
    );
    sounds.playAddChime();
    showToast(
      "Hoolka Arooska Waa La Cusboonaysiiyay!",
      "Xogta hoolka arooska, qiimaha, iyo adeegyada si guul leh ayaa loo beddelay."
    );
  };

  const handleDeleteWeddingHall = (weddingHallId: string) => {
    if (!isSuperAdminUser) {
      showToast("Awoodda Waa Xaddidantahay 🔒", "Shaqaalaha caadiga ah wax awood tafatir ah kuma laha Hoolalka Aroosyada (Wedding Halls).");
      return;
    }
    const toDelete = weddingHalls.find((h) => h.id === weddingHallId);
    setWeddingHalls((prev) => prev.filter((h) => h.id !== weddingHallId));
    sounds.playAddChime();
    showToast(
      "Hoolka Arooska Waa La Tirtiray!",
      toDelete ? `${toDelete.name} waa laga saaray hoolalka aroosyada.` : "Hoolka arooska waa la tirtiray."
    );
  };

  const handleConfirmWeddingBooking = (bookingOrder: Order, bookedHall: WeddingHall) => {
    setOrders((prev) => [bookingOrder, ...prev]);
    setWeddingHalls((prev) =>
      prev.map((h) => (h.id === bookedHall.id ? bookedHall : h))
    );
    syncOrderToFirebase(bookingOrder);
    syncWeddingHallToFirebase(bookedHall);
    sounds.playOrderBell();
    const isRegularBooking = bookedHall.bookedEventType === 'regular' || bookingOrder.eventType === 'regular';
    showToast(
      isRegularBooking
        ? "Hoolka Xafladaha Caadiga ah Waa La Ballansaday! 🎉"
        : "Hoolka Arooska Waa La Ballansaday! 💍",
      `Ballanta ${bookedHall.name} ee ${bookedHall.bookingDate} (${bookedHall.bookedBy}) si guul leh ayaa loo diiwaangeliyay.`
    );
  };

  // Sync Wedding / Event Hall WhatsApp Booking Request to Firebase & Live Admin Orders
  const handleWhatsAppWeddingBooking = (whatsappOrder: Order) => {
    setOrders((prev) => {
      const exists = prev.some((o) => o.id === whatsappOrder.id);
      if (exists) {
        return prev.map((o) => (o.id === whatsappOrder.id ? whatsappOrder : o));
      }
      return [whatsappOrder, ...prev];
    });
    syncOrderToFirebase(whatsappOrder);
    showToast(
      "Codsi WhatsApp Hoolka Waa La Diiwaangeliyay 📱",
      `Dalabka ${whatsappOrder.customerName} (${whatsappOrder.weddingDate || 'Hoolka'}) waxaa lagu xiray Admin & Firebase.`
    );
  };

  // Delivery District Management Handlers
  const handleAddNewDistrict = (districtData: Omit<DeliveryDistrict, 'id'>) => {
    const newDistrict: DeliveryDistrict = {
      id: `dist-${Date.now()}`,
      ...districtData
    };
    setDistricts((prev) => [...prev, newDistrict]);
    syncDistrictToFirebase(newDistrict);
    sounds.playAddChime();
    showToast(
      "Degmo Cusub Waa Lagu Daray! 🛵",
      `${newDistrict.name} (${newDistrict.subDistricts}) oo leh qiimaha $${newDistrict.fee.toFixed(2)} ayaa lagu daray nidaamka gaarsiinta.`
    );
  };

  const handleUpdateDistrict = (districtId: string, updatedData: Partial<DeliveryDistrict>) => {
    setDistricts((prev) =>
      prev.map((d) => {
        if (d.id === districtId) {
          const updated = { ...d, ...updatedData };
          syncDistrictToFirebase(updated);
          return updated;
        }
        return d;
      })
    );
    sounds.playAddChime();
    showToast(
      "Degmada Waa La Cusbooneysiiyay!",
      "Macluumaadka degmada iyo qiimaha gaarsiinta si guul leh ayaa loo beddelay."
    );
  };

  const handleDeleteDistrict = (districtId: string) => {
    const toDelete = districts.find((d) => d.id === districtId);
    setDistricts((prev) => prev.filter((d) => d.id !== districtId));
    deleteDistrictFromFirebase(districtId);
    sounds.playOrderBell();
    showToast(
      "Degmada Waa La Tirtiray!",
      toDelete ? `${toDelete.name} waa laga saaray liiska degmooyinka gaarsiinta.` : "Degmada waa la tirtiray."
    );
  };

  const handleToggleDistrictStatus = (districtId: string) => {
    setDistricts((prev) =>
      prev.map((d) => {
        if (d.id === districtId) {
          const nextStatus = !d.isActive;
          const updated = { ...d, isActive: nextStatus };
          syncDistrictToFirebase(updated);
          sounds.playAddChime();
          showToast(
            nextStatus ? "Degmada Waa La Furay!" : "Degmada Waa La Xiray!",
            `${d.name} gaarsiinteeda hadda waa ${nextStatus ? 'furantahay (Active)' : 'xirantahay (Inactive)'}.`
          );
          return updated;
        }
        return d;
      })
    );
  };

  // Contact & Location Update Handler
  const handleUpdateContactInfo = (updatedData: Partial<ContactInfo>) => {
    setContactInfo((prev) => {
      const updated = { ...prev, ...updatedData };
      localStorage.setItem('hotel_restaurant_contact_info', JSON.stringify(updated));
      syncContactInfoToFirebase(updated);
      return updated;
    });
    sounds.playAddChime();
    showToast(
      "Xogta Xiriirka Waa La Keydiyay! 📍",
      "Cinwaanka, taleefanka, iyo email-ka tooska ah ee hotelka waa la cusbooneysiiyay."
    );
  };

  // 6. Super Admin Authority Check (Permanent to Ahmed Ali Nur)
  const handleSelectSuperAdminWaiter = (waiterId: string) => {
    const targetWaiter = waiters.find((w) => w.id === waiterId);
    const isAhmed = targetWaiter && (targetWaiter.name.toLowerCase().includes('ahmed') || targetWaiter.id === 'W-01');
    if (!isAhmed) {
      showToast(
        "Awoodda Waa Xaddidantahay 🔒",
        "Kaliya Ahmed Nuur Cali ayaa loo ogolyahay awoodda Super Admin-ka. Shaqaalaha kale wax awood maamul ah ma laha."
      );
      return;
    }
    setIsSuperAdminAuth(true);
    localStorage.setItem('hotel_restaurant_superadmin_auth', 'true');
    setWaiters((prev) =>
      prev.map((w) => ({
        ...w,
        isSuperAdmin: w.id === waiterId
      }))
    );
    if (targetWaiter) {
      setActiveWaiter({ ...targetWaiter, isSuperAdmin: true });
      sounds.playOrderBell();
      showToast(
        "Ahmed Nuur Cali (Super Admin 👑)",
        "Waxaad xaqiijisay awoodda buuxda ee Super Admin Ahmed Nuur Cali."
      );
    }
  };

  // 7. Update Waiter Profile Avatar (Exported/Uploaded from Mobile or Laptop)
  const handleUpdateWaiterAvatar = (waiterId: string, newAvatarUrl: string) => {
    setWaiters((prev) =>
      prev.map((w) => {
        if (w.id === waiterId) {
          const updated = { ...w, avatar: newAvatarUrl };
          syncWaiterToFirebase(updated);
          return updated;
        }
        return w;
      })
    );
    setActiveWaiter((prev) =>
      prev.id === waiterId ? { ...prev, avatar: newAvatarUrl } : prev
    );
    sounds.playAddChime();
    showToast(
      "Sawirka Profile-ka Waa La Cusbooneysiiyay!",
      "Sawirka cusub ee aad ka soo qaadday mobile-ka ama laptop-ka hadda wuxuu ka muuqanayaa profile-kaaga iyo nidaamka oo dhan."
    );
  };

  // 8. Super Admin: Add New Waiter (no pre-made ID/Username; Admin creates one manually)
  const handleAddNewWaiter = (waiterData: {
    name: string;
    role: string;
    avatar: string;
    activeShift: string;
    phone: string;
  }) => {
    const newWaiter: WaiterProfile = {
      id: `waiter-${Date.now()}`,
      name: waiterData.name,
      role: waiterData.role,
      avatar: waiterData.avatar,
      activeShift: waiterData.activeShift,
      phone: waiterData.phone,
      rating: 5.0,
      completedOrdersCount: 0,
      isSuperAdmin: false,
      loginId: '',
      loginUsername: ''
    };
    setWaiters((prev) => [...prev, newWaiter]);
    syncWaiterToFirebase(newWaiter);
    sounds.playOrderBell();
    showToast(
      "Waiter Cusub Waa La Diiwaangeliyay!",
      `${newWaiter.name} — U tag "Magaca & Shift ID Shaqaalaha" si aad ugu samayso Shift ID.`
    );
  };

  // 8b. Super Admin Only: Update/Reset a Staff Member's Full Name & Shift ID
  const handleUpdateStaffCredentials = (
    waiterId: string,
    rawShiftId: string,
    rawName?: string
  ) => {
    if (!isSuperAdminUser) {
      showToast(
        "Awoodda Waa Xaddidantahay 🔒",
        "Kaliya Super Admin-ka ayaa beddeli kara magaca iyo Shift ID-ga shaqaalaha."
      );
      return;
    }

    const cleanShiftId = normalizeStaffId(rawShiftId);
    const cleanName = typeof rawName === 'string' ? rawName.trim().replace(/\s+/g, ' ').slice(0, 80) : undefined;

    if (cleanName !== undefined && cleanName.length < 2) {
      showToast(
        "Magaca Waa Gaaban Yahay",
        "Fadlan geli magaca buuxa ee shaqaalaha (ugu yaraan 2 xaraf)."
      );
      return;
    }

    if (cleanShiftId.length < 3) {
      showToast(
        "Shift ID Aan Sax Ahayn",
        "Shift ID-gu waa inuu ahaadaa ugu yaraan 3 xaraf ama nambar."
      );
      return;
    }

    const duplicate = waiters.find(
      (w) =>
        !w.isSuperAdmin &&
        w.id !== waiterId &&
        (() => {
          const c = getEffectiveStaffCredentials(w);
          return c.loginId !== '' && c.loginId === cleanShiftId;
        })()
    );
    if (duplicate) {
      showToast(
        "Shift ID Horey Ayuu U Jiraa",
        `Fadlan dooro Shift ID ka duwan kan uu isticmaalo ${duplicate.name}.`
      );
      return;
    }

    const targetWaiter = waiters.find((w) => w.id === waiterId && !w.isSuperAdmin);
    if (!targetWaiter) return;

    const updatedAt = new Date().toISOString();
    const finalName = cleanName || targetWaiter.name;
    const updatedWaiter: WaiterProfile = {
      ...targetWaiter,
      name: finalName,
      loginId: cleanShiftId,
      loginUsername: '',
      credentialsUpdatedAt: updatedAt
    };

    const nextWaiters = waiters.map((w) => (w.id === waiterId ? updatedWaiter : w));
    setWaiters(nextWaiters);
    localStorage.setItem('hotel_restaurant_waiters', JSON.stringify(nextWaiters));
    syncWaiterToFirebase(updatedWaiter);

    setActiveWaiter((prev) =>
      prev.id === waiterId && !prev.isSuperAdmin ? updatedWaiter : prev
    );

    sounds.playAddChime();
    showToast(
      "Shift ID Waa La Kaydiyay! 🔑",
      `${finalName} -> Shift ID: ${cleanShiftId}`
    );
  };

  // 8c. Super Admin Only: Remove/Revoke a Staff Member's Shift ID
  const handleClearStaffCredentials = (waiterId: string) => {
    if (!isSuperAdminUser) {
      showToast(
        "Awoodda Waa Xaddidantahay 🔒",
        "Kaliya Super Admin-ka ayaa ka saari kara Shift ID-ga shaqaalaha."
      );
      return;
    }

    const targetWaiter = waiters.find((w) => w.id === waiterId && !w.isSuperAdmin);
    if (!targetWaiter) return;

    const updatedAt = new Date().toISOString();
    const clearedWaiter: WaiterProfile = {
      ...targetWaiter,
      loginId: '',
      loginUsername: '',
      credentialsUpdatedAt: updatedAt
    };

    const nextWaiters = waiters.map((w) => (w.id === waiterId ? clearedWaiter : w));
    setWaiters(nextWaiters);
    localStorage.setItem('hotel_restaurant_waiters', JSON.stringify(nextWaiters));
    syncWaiterToFirebase(clearedWaiter);

    setActiveWaiter((prev) =>
      prev.id === waiterId && !prev.isSuperAdmin ? clearedWaiter : prev
    );

    sounds.playAddChime();
    showToast(
      "Shift ID-ga Waa La Saaray",
      `${targetWaiter.name} hadda Shift ID ma laha. Mid cusub ayaad u samayn kartaa.`
    );
  };

  // 9. Super Admin: Edit Waiter Details
  const handleEditWaiter = (waiterId: string, updatedData: {
    name: string;
    role: string;
    avatar: string;
    activeShift: string;
    phone: string;
  }) => {
    setWaiters((prev) =>
      prev.map((w) => {
        if (w.id === waiterId) {
          const updated = {
            ...w,
            name: updatedData.name,
            role: updatedData.role,
            avatar: updatedData.avatar,
            activeShift: updatedData.activeShift,
            phone: updatedData.phone
          };
          syncWaiterToFirebase(updated);
          return updated;
        }
        return w;
      })
    );
    setActiveWaiter((prev) =>
      prev.id === waiterId
        ? {
            ...prev,
            name: updatedData.name,
            role: updatedData.role,
            avatar: updatedData.avatar,
            activeShift: updatedData.activeShift,
            phone: updatedData.phone
          }
        : prev
    );
    sounds.playAddChime();
    showToast(
      "Macluumaadka Waiter-ka Waa La Beddelay!",
      `${updatedData.name} macluumaadkiisa si guul leh ayaa loo cusbooneysiiyay.`
    );
  };

  // 10. Super Admin: Delete Waiter
  const handleDeleteWaiter = (waiterId: string) => {
    const target = waiters.find((w) => w.id === waiterId);
    if (!target) return;

    if (waiters.length <= 1) {
      showToast(
        "Lama Tirtiri Karo!",
        "Nidaamka waa inuu ugu yaraan hal waiter ku haraa."
      );
      return;
    }

    if (target.isSuperAdmin) {
      showToast(
        "Super Admin Lama Tirtiri Karo!",
        "Fadlan marka hore awoodda buuxda u wareeji waiter kale ka hor inta aadan tirtirin."
      );
      return;
    }

    const updated = waiters.filter((w) => w.id !== waiterId);
    setWaiters(updated);
    deleteWaiterFromFirebase(waiterId);

    // If active waiter was deleted, switch to another waiter
    if (activeWaiter.id === waiterId) {
      const fallback = updated.find((w) => w.isSuperAdmin) || updated[0];
      setActiveWaiter(fallback);
    }

    sounds.playAddChime();
    showToast(
      "Waiter-ka Waa La Tirtiray!",
      `${target.name} si guul leh ayaa looga saaray liiska shaqaalaha hotelka.`
    );
  };

  // Simulate an incoming live order
  const handleAddSampleOrder = () => {
    const pool = menuItems.length > 0 ? menuItems : MENU_ITEMS;
    const randomMenu = pool[Math.floor(Math.random() * pool.length)];
    const hallPool = halls.length > 0 ? halls : generateHalls();
    const selectedHall = hallPool[Math.floor(Math.random() * hallPool.length)];
    const randomChair = Math.floor(1 + Math.random() * Math.min(selectedHall.capacity || 10, 10));
    const orderId = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
    const subtotal = randomMenu.price;
    const tax = Number((subtotal * 0.05).toFixed(2));
    const total = Number((subtotal + tax).toFixed(2));
    const receiptNum = `RCP-${Math.floor(100 + Math.random() * 900)}`;

    const sample: Order = {
      id: orderId,
      receiptNumber: receiptNum,
      type: 'hall',
      details: `${selectedHall.name} - Table ${randomChair}`,
      customerName: 'Hotel Guest (Live Table)',
      phone: '+252 61 777 8899',
      hallNumber: selectedHall.number,
      chairNumber: randomChair,
      itemsSummary: `1x ${randomMenu.name}`,
      items: [{ name: randomMenu.name, qty: 1, price: randomMenu.price }],
      subtotal: subtotal,
      tax: tax,
      deliveryFee: 0,
      total: total,
      status: 'New',
      createdAt: 'Just now',
      timestamp: Date.now(),
      notes: 'Direct table order from dining hall guest.'
    };

    sounds.playOrderBell();
    setOrders((prev) => [sample, ...prev]);
    syncOrderToFirebase(sample);
    showToast(
      "New Incoming Order!",
      `${orderId} received from ${selectedHall.name} - Table ${randomChair}.`
    );
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const cartItemCounts = cart.reduce<Record<number, number>>((acc, item) => {
    acc[item.id] = item.qty;
    return acc;
  }, {});

  const pendingOrdersCount = orders.filter((o) => o.status === 'New').length;

  return (
    <div className="min-h-[100dvh] w-full bg-stone-950 text-stone-100 flex flex-col antialiased selection:bg-amber-500 selection:text-stone-950">
      {/* Toast Alert Notification */}
      {toastMessage && (
        <div className="fixed bottom-4 right-4 left-4 sm:left-auto sm:right-6 sm:bottom-6 z-50 max-w-sm w-auto sm:w-full glass-panel border border-amber-500/50 p-4 rounded-2xl shadow-2xl animate-in slide-in-from-bottom-5 duration-300 flex items-start gap-3">
          <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
            <BellRing className="w-4 h-4" />
          </div>
          <div className="flex-grow min-w-0">
            <h4 className="font-extrabold text-stone-100 text-xs sm:text-sm">
              {toastMessage.title}
            </h4>
            <p className="text-stone-400 text-xs mt-0.5 leading-relaxed">
              {toastMessage.desc}
            </p>
          </div>
          <button
            onClick={() => setToastMessage(null)}
            className="text-stone-500 hover:text-stone-300 p-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Global Luxury Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        cartCount={totalCartCount}
        openCart={() => setIsCartOpen(true)}
        activeWaiter={activeWaiter}
        pendingOrdersCount={pendingOrdersCount}
        isAdmin={isAdmin}
        isSuperAdmin={isSuperAdminUser}
        onOpenAdminLogin={() => setIsAdminLoginOpen(true)}
        onAdminLogout={handleAdminLogout}
        selectedWeddingCategory={bookingWeddingEventType}
        onSelectWeddingCategory={setBookingWeddingEventType}
      />

      {/* Main Content Area */}
      <main className="flex-grow w-full">
        {activeTab === 'home' && (
          <HomeTab
            setActiveTab={setActiveTab}
            featuredDishes={menuItems}
            sampleRooms={rooms}
            onAddToCart={handleAddToCart}
            onOpenBooking={handleOpenBooking}
          />
        )}

        {activeTab !== 'home' && (
          <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {activeTab === 'about' && (
              <AboutTab
                setActiveTab={setActiveTab}
                onNavigateToMenu={() => setActiveTab('menu')}
              />
            )}

            {activeTab === 'menu' && (
              <MenuTab
                menuItems={menuItems}
                onAddToCart={handleAddToCart}
                cartItemCounts={cartItemCounts}
              />
            )}

            {activeTab === 'delivery' && (
              <DeliveryTab
                menuItems={menuItems}
                districts={districts}
                onPlaceDeliveryOrder={handlePlaceDeliveryOrder}
                onNavigateToWaiter={() => {
                  if (isAdmin) {
                    setActiveTab('waiter');
                  } else {
                    setIsAdminLoginOpen(true);
                  }
                }}
                isAdmin={isSuperAdminUser}
                onAddNewDistrict={handleAddNewDistrict}
                onUpdateDistrict={handleUpdateDistrict}
                onDeleteDistrict={handleDeleteDistrict}
                onToggleDistrictStatus={handleToggleDistrictStatus}
              />
            )}

            {activeTab === 'apartment' && (
              <ApartmentsTab
                rooms={rooms}
                onOpenBooking={handleOpenBooking}
                onOrderRoomService={handleGoToOrderFoodFromApartment}
                isAdmin={isSuperAdminUser}
                onEditRoom={isSuperAdminUser ? (room) => setAdminEditingRoom(room) : undefined}
              />
            )}

            {activeTab === 'halls' && (
              <HallsTab
                halls={halls}
                onOrderFromChair={handleOrderFromChair}
                isAdmin={isSuperAdminUser}
                onEditHall={isSuperAdminUser ? (hall) => setAdminEditingHall(hall) : undefined}
              />
            )}

            {activeTab === 'wedding' && (
              <WeddingHallsTab
                weddingHalls={weddingHalls}
                eventCategory={bookingWeddingEventType}
                onBookWeddingHall={(hall, eventType = 'wedding') => {
                  setBookingWeddingEventType(eventType);
                  setBookingModalWeddingHall(hall);
                }}
                isAdmin={isSuperAdminUser}
                onEditWeddingHall={isSuperAdminUser ? (hall) => setAdminEditingWeddingHall(hall) : undefined}
              />
            )}

            {activeTab === 'waiter' && (
              isAdmin ? (
                <WaiterTab
                  orders={orders}
                  isSuperAdmin={isSuperAdminUser}
                  onUpdateOrderStatus={handleUpdateOrderStatus}
                  onDeleteOrder={handleDeleteOrder}
                  onDeleteItemFromOrder={handleDeleteItemFromOrder}
                  onClearCompletedOrders={handleClearCompletedOrders}
                  onClearAllOrders={handleClearAllOrders}
                  onAddSampleOrder={handleAddSampleOrder}
                  activeWaiter={activeWaiter}
                  onSelectWaiter={setActiveWaiter}
                  onAdminLogout={handleAdminLogout}
                  menuItems={menuItems}
                  rooms={rooms}
                  halls={halls}
                  weddingHalls={weddingHalls}
                  waiters={waiters}
                  onUpdateItemPrice={handleUpdateItemPrice}
                  onUpdateItemImage={handleUpdateItemImage}
                  onAddNewItem={handleAddNewItem}
                  onDeleteItem={handleDeleteMenuItem}
                  onAddNewHall={handleAddNewHall}
                  onUpdateHall={handleUpdateHall}
                  onDeleteHall={handleDeleteHall}
                  onAddNewWeddingHall={handleAddNewWeddingHall}
                  onUpdateWeddingHall={handleUpdateWeddingHall}
                  onDeleteWeddingHall={handleDeleteWeddingHall}
                  onAddNewRoom={handleAddNewRoom}
                  onUpdateRoom={handleUpdateRoom}
                  onDeleteRoom={handleDeleteRoom}
                  onUpdateFloorPrice={handleUpdateFloorPrice}
                  onSelectSuperAdminWaiter={handleSelectSuperAdminWaiter}
                  onAddNewWaiter={handleAddNewWaiter}
                  onEditWaiter={handleEditWaiter}
                  onDeleteWaiter={handleDeleteWaiter}
                  onUpdateWaiterAvatar={handleUpdateWaiterAvatar}
                  onUpdateStaffCredentials={handleUpdateStaffCredentials}
                  onClearStaffCredentials={handleClearStaffCredentials}
                  districts={districts}
                  onAddNewDistrict={handleAddNewDistrict}
                  onUpdateDistrict={handleUpdateDistrict}
                  onDeleteDistrict={handleDeleteDistrict}
                  onToggleDistrictStatus={handleToggleDistrictStatus}
                  contactInfo={contactInfo}
                  onUpdateContactInfo={handleUpdateContactInfo}
                  onUpdateOrderTax={handleUpdateOrderTax}
                  showToast={showToast}
                />
              ) : (
                <RestrictedAdminScreen
                  onOpenLogin={() => setIsAdminLoginOpen(true)}
                  onGoHome={() => setActiveTab('home')}
                />
              )
            )}
          </div>
        )}
      </main>

      {/* Slide-over Shopping Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cart}
        rooms={rooms}
        districts={districts}
        onUpdateQuantity={handleUpdateQty}
        onRemoveItem={handleRemoveFromCart}
        onClearCart={handleClearCart}
        onPlaceOrder={handlePlaceOrder}
        initialHallNumber={presetHall}
        initialChairNumber={presetChair}
        initialOrderType={presetOrderType}
        initialApartmentGuestId={presetApartmentGuestId}
        initialRoomNumber={presetRoomNumber}
      />

      {/* Apartment Booking Modal Dialog */}
      <BookingModal
        room={bookingModalRoom}
        onClose={() => setBookingModalRoom(null)}
        onConfirmBooking={handleConfirmBooking}
        onWhatsAppBooking={handleWhatsAppApartmentBooking}
        whatsappBusinessNumber={contactInfo.whatsappNumber}
        onGoToOrderFood={handleGoToOrderFoodFromApartment}
      />

      {/* Wedding Hall Booking Modal Dialog */}
      <WeddingModal
        weddingHall={bookingModalWeddingHall}
        isOpen={!!bookingModalWeddingHall}
        onClose={() => setBookingModalWeddingHall(null)}
        onConfirmBooking={handleConfirmWeddingBooking}
        onWhatsAppBooking={handleWhatsAppWeddingBooking}
        whatsappBusinessNumber={contactInfo.whatsappNumber}
        initialEventType={bookingWeddingEventType}
      />

      {/* Admin Login Modal */}
      <AdminLoginModal
        isOpen={isAdminLoginOpen}
        onClose={() => setIsAdminLoginOpen(false)}
        waiters={waiters}
        onSyncWaiters={(fresh) => setWaiters(fresh)}
        onLoginSuccess={handleAdminLoginSuccess}
      />

      {/* Super Admin Direct Edit Modals for Rooms, Halls & Wedding Halls (Super Admin Only) */}
      {isSuperAdminUser && (
        <>
          <EditRoomModal
            isOpen={!!adminEditingRoom}
            onClose={() => setAdminEditingRoom(null)}
            room={adminEditingRoom}
            onSave={handleUpdateRoom}
            onDelete={handleDeleteRoom}
          />

          <EditHallModal
            isOpen={!!adminEditingHall}
            onClose={() => setAdminEditingHall(null)}
            hall={adminEditingHall}
            onSave={handleUpdateHall}
            onDelete={handleDeleteHall}
          />

          <EditWeddingHallModal
            isOpen={!!adminEditingWeddingHall}
            onClose={() => setAdminEditingWeddingHall(null)}
            weddingHall={adminEditingWeddingHall}
            onSave={handleUpdateWeddingHall}
            onDelete={handleDeleteWeddingHall}
          />
        </>
      )}

      {/* Global Hotel & Restaurant Footer */}
      <Footer
        setActiveTab={setActiveTab}
        isAdmin={isSuperAdminUser}
        onOpenAdminLogin={() => setIsAdminLoginOpen(true)}
        contactInfo={contactInfo}
        onUpdateContactInfo={handleUpdateContactInfo}
      />

      {/* Offline Connectivity Banner */}
      <OfflineIndicator />
    </div>
  );
}
