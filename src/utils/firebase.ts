import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { 
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  doc, 
  getDocFromServer, 
  collection, 
  setDoc, 
  deleteDoc, 
  onSnapshot,
  getDocs,
  getDocsFromServer,
  writeBatch,
  type Firestore
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { Order, MenuItem, Room, Hall, WeddingHall, WaiterProfile, ContactInfo, DeliveryDistrict } from '../types';
import { HOTEL_WHATSAPP_BUSINESS_NUMBER } from '../data/hotelData';

// Initialize Firebase with offline IndexedDB persistence
const app = initializeApp(firebaseConfig);
function createFirestoreInstance(): Firestore {
  try {
    return initializeFirestore(
      app,
      {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager(),
        }),
      },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId); /* CRITICAL: The app will break without this line */
  }
}
export const db = createFirestoreInstance();
export const auth = getAuth();

// Error Handling Requirements
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Boot connection test
export async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    console.log('Firebase Firestore connection tested successfully.');
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn("Please check your Firebase configuration or network status.");
    }
  }
}
testConnection();

// --- Firestore Collection Names ---
const COLLECTIONS = {
  ORDERS: 'orders',
  MENU_ITEMS: 'menuItems',
  ROOMS: 'rooms',
  HALLS: 'halls',
  WEDDING_HALLS: 'weddingHalls',
  WAITERS: 'waiters',
  SETTINGS: 'settings',
  DISTRICTS: 'districts'
};

// Sanitize objects for Firestore (removes undefined fields)
function cleanData<T>(data: T): T {
  return JSON.parse(JSON.stringify(data));
}

// Real-time Order Listeners & Operations
export function subscribeToOrders(
  onUpdate: (orders: Order[]) => void, 
  onError?: (err: unknown) => void
) {
  const colRef = collection(db, COLLECTIONS.ORDERS);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const ordersList: Order[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data() as Order;
        ordersList.push(data);
      });
      // Sort newest first
      ordersList.sort((a, b) => {
        const timeA = a.timestamp || (a.createdAt && !isNaN(new Date(a.createdAt).getTime()) ? new Date(a.createdAt).getTime() : 0);
        const timeB = b.timestamp || (b.createdAt && !isNaN(new Date(b.createdAt).getTime()) ? new Date(b.createdAt).getTime() : 0);
        if (timeA && timeB) {
          return timeB - timeA;
        }
        if (a.createdAt?.toLowerCase().includes('hadda') || a.createdAt?.toLowerCase().includes('just now')) return -1;
        if (b.createdAt?.toLowerCase().includes('hadda') || b.createdAt?.toLowerCase().includes('just now')) return 1;
        return (b.id || '').localeCompare(a.id || '');
      });
      onUpdate(ordersList);
    },
    (error) => {
      console.error('Error in subscribeToOrders:', error);
      handleFirestoreError(error, OperationType.GET, COLLECTIONS.ORDERS);
      if (onError) onError(error);
    }
  );
}

export async function syncOrderToFirebase(order: Order) {
  const path = `${COLLECTIONS.ORDERS}/${order.id}`;
  try {
    const orderToSave = {
      ...order,
      timestamp: order.timestamp || Date.now()
    };
    const docRef = doc(db, COLLECTIONS.ORDERS, order.id);
    await setDoc(docRef, cleanData(orderToSave), { merge: true });
    console.log(`Order ${order.id} synced to Firebase successfully.`);
  } catch (error) {
    console.error(`Failed to sync order ${order.id} to Firebase:`, error);
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteOrderFromFirebase(orderId: string) {
  const path = `${COLLECTIONS.ORDERS}/${orderId}`;
  try {
    const docRef = doc(db, COLLECTIONS.ORDERS, orderId);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Menu Items ---
export function subscribeToMenuItems(
  onUpdate: (items: MenuItem[]) => void
) {
  const colRef = collection(db, COLLECTIONS.MENU_ITEMS);
  return onSnapshot(
    colRef,
    (snapshot) => {
      if (!snapshot.empty) {
        const list: MenuItem[] = [];
        snapshot.forEach((docSnap) => {
          list.push(docSnap.data() as MenuItem);
        });
        onUpdate(list);
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, COLLECTIONS.MENU_ITEMS);
    }
  );
}

export async function syncMenuItemToFirebase(item: MenuItem) {
  const path = `${COLLECTIONS.MENU_ITEMS}/${item.id}`;
  try {
    await setDoc(doc(db, COLLECTIONS.MENU_ITEMS, String(item.id)), cleanData(item), { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- Hotel Rooms ---
export function subscribeToRooms(onUpdate: (rooms: Room[]) => void) {
  const colRef = collection(db, COLLECTIONS.ROOMS);
  return onSnapshot(
    colRef,
    (snapshot) => {
      if (!snapshot.empty) {
        const list: Room[] = [];
        snapshot.forEach((docSnap) => {
          list.push(docSnap.data() as Room);
        });
        onUpdate(list);
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, COLLECTIONS.ROOMS);
    }
  );
}

export async function syncRoomToFirebase(room: Room) {
  const path = `${COLLECTIONS.ROOMS}/${room.id}`;
  try {
    await setDoc(doc(db, COLLECTIONS.ROOMS, room.id), cleanData(room), { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- Dining Halls ---
export function subscribeToHalls(onUpdate: (halls: Hall[]) => void) {
  const colRef = collection(db, COLLECTIONS.HALLS);
  return onSnapshot(
    colRef,
    (snapshot) => {
      if (!snapshot.empty) {
        const list: Hall[] = [];
        snapshot.forEach((docSnap) => {
          list.push(docSnap.data() as Hall);
        });
        list.sort((a, b) => a.number - b.number);
        onUpdate(list);
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, COLLECTIONS.HALLS);
    }
  );
}

export async function syncHallToFirebase(hall: Hall) {
  const path = `${COLLECTIONS.HALLS}/${hall.number}`;
  try {
    await setDoc(doc(db, COLLECTIONS.HALLS, String(hall.number)), cleanData(hall), { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- Wedding Halls ---
export function subscribeToWeddingHalls(onUpdate: (halls: WeddingHall[]) => void) {
  const colRef = collection(db, COLLECTIONS.WEDDING_HALLS);
  return onSnapshot(
    colRef,
    (snapshot) => {
      if (!snapshot.empty) {
        const list: WeddingHall[] = [];
        snapshot.forEach((docSnap) => {
          list.push(docSnap.data() as WeddingHall);
        });
        onUpdate(list);
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, COLLECTIONS.WEDDING_HALLS);
    }
  );
}

export async function syncWeddingHallToFirebase(hall: WeddingHall) {
  const path = `${COLLECTIONS.WEDDING_HALLS}/${hall.id}`;
  try {
    await setDoc(doc(db, COLLECTIONS.WEDDING_HALLS, hall.id), cleanData(hall), { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- Waiters ---
export function subscribeToWaiters(onUpdate: (waiters: WaiterProfile[]) => void) {
  const colRef = collection(db, COLLECTIONS.WAITERS);
  return onSnapshot(
    colRef,
    (snapshot) => {
      if (!snapshot.empty) {
        const list: WaiterProfile[] = [];
        snapshot.forEach((docSnap) => {
          list.push(docSnap.data() as WaiterProfile);
        });
        onUpdate(list);
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, COLLECTIONS.WAITERS);
    }
  );
}

export async function syncWaiterToFirebase(waiter: WaiterProfile) {
  const path = `${COLLECTIONS.WAITERS}/${waiter.id}`;
  try {
    await setDoc(doc(db, COLLECTIONS.WAITERS, waiter.id), cleanData(waiter), { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteWaiterFromFirebase(waiterId: string) {
  const path = `${COLLECTIONS.WAITERS}/${waiterId}`;
  try {
    await deleteDoc(doc(db, COLLECTIONS.WAITERS, waiterId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchWaitersFromFirebase(): Promise<WaiterProfile[]> {
  const colRef = collection(db, COLLECTIONS.WAITERS);
  try {
    let snapshot;
    try {
      snapshot = await getDocsFromServer(colRef);
    } catch {
      snapshot = await getDocs(colRef);
    }
    const list: WaiterProfile[] = [];
    snapshot.forEach((docSnap) => {
      list.push(docSnap.data() as WaiterProfile);
    });
    return list;
  } catch (error) {
    console.warn('Could not fetch fresh waiters from Firebase:', error);
    return [];
  }
}

// --- Contact Info ---
export function subscribeToContactInfo(onUpdate: (info: ContactInfo) => void) {
  const docRef = doc(db, COLLECTIONS.SETTINGS, 'contactInfo');
  return onSnapshot(
    docRef,
    (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data() as ContactInfo;
        onUpdate({
          ...data,
          whatsappNumber: data.whatsappNumber || HOTEL_WHATSAPP_BUSINESS_NUMBER
        });
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, `${COLLECTIONS.SETTINGS}/contactInfo`);
    }
  );
}

export async function syncContactInfoToFirebase(info: ContactInfo) {
  const path = `${COLLECTIONS.SETTINGS}/contactInfo`;
  try {
    await setDoc(doc(db, COLLECTIONS.SETTINGS, 'contactInfo'), cleanData(info), { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- Delivery Districts ---
export function subscribeToDistricts(onUpdate: (districts: DeliveryDistrict[]) => void) {
  const colRef = collection(db, COLLECTIONS.DISTRICTS);
  return onSnapshot(
    colRef,
    (snapshot) => {
      if (!snapshot.empty) {
        const list: DeliveryDistrict[] = [];
        snapshot.forEach((docSnap) => {
          list.push(docSnap.data() as DeliveryDistrict);
        });
        onUpdate(list);
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, COLLECTIONS.DISTRICTS);
    }
  );
}

export async function syncDistrictToFirebase(district: DeliveryDistrict) {
  const path = `${COLLECTIONS.DISTRICTS}/${district.id}`;
  try {
    await setDoc(doc(db, COLLECTIONS.DISTRICTS, district.id), cleanData(district), { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteDistrictFromFirebase(districtId: string) {
  const path = `${COLLECTIONS.DISTRICTS}/${districtId}`;
  try {
    await deleteDoc(doc(db, COLLECTIONS.DISTRICTS, districtId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Initial seed helper: Seeds initial data to Firestore if collection is empty
export async function seedInitialFirestoreData(initialData: {
  orders: Order[];
  menuItems: MenuItem[];
  rooms: Room[];
  halls: Hall[];
  weddingHalls: WeddingHall[];
  waiters: WaiterProfile[];
  contactInfo: ContactInfo;
  districts?: DeliveryDistrict[];
}) {
  // Orders
  try {
    const ordersSnap = await getDocs(collection(db, COLLECTIONS.ORDERS));
    if (ordersSnap.empty && initialData.orders.length > 0) {
      const batch = writeBatch(db);
      initialData.orders.forEach((o, idx) => {
        batch.set(doc(db, COLLECTIONS.ORDERS, o.id), cleanData({
          ...o,
          timestamp: o.timestamp || (Date.now() - (idx + 1) * 60000)
        }));
      });
      await batch.commit();
      console.log('Seeded initial orders to Firebase');
    }
  } catch (e) {
    console.warn('Orders seed error:', e);
  }

  // Rooms
  try {
    const roomsSnap = await getDocs(collection(db, COLLECTIONS.ROOMS));
    if (roomsSnap.empty && initialData.rooms.length > 0) {
      const batch = writeBatch(db);
      initialData.rooms.forEach((r) => {
        batch.set(doc(db, COLLECTIONS.ROOMS, r.id), cleanData(r));
      });
      await batch.commit();
      console.log('Seeded initial rooms to Firebase');
    }
  } catch (e) {
    console.warn('Rooms seed error:', e);
  }

  // Halls
  try {
    const hallsSnap = await getDocs(collection(db, COLLECTIONS.HALLS));
    if (hallsSnap.empty && initialData.halls.length > 0) {
      const batch = writeBatch(db);
      initialData.halls.forEach((h) => {
        batch.set(doc(db, COLLECTIONS.HALLS, String(h.number)), cleanData(h));
      });
      await batch.commit();
      console.log('Seeded initial halls to Firebase');
    }
  } catch (e) {
    console.warn('Halls seed error:', e);
  }

  // Wedding Halls
  try {
    const weddingSnap = await getDocs(collection(db, COLLECTIONS.WEDDING_HALLS));
    if (weddingSnap.empty && initialData.weddingHalls.length > 0) {
      const batch = writeBatch(db);
      initialData.weddingHalls.forEach((wh) => {
        batch.set(doc(db, COLLECTIONS.WEDDING_HALLS, wh.id), cleanData(wh));
      });
      await batch.commit();
      console.log('Seeded initial wedding halls to Firebase');
    }
  } catch (e) {
    console.warn('Wedding halls seed error:', e);
  }

  // Waiters
  try {
    const waitersSnap = await getDocs(collection(db, COLLECTIONS.WAITERS));
    if (waitersSnap.empty && initialData.waiters.length > 0) {
      const batch = writeBatch(db);
      initialData.waiters.forEach((w) => {
        batch.set(doc(db, COLLECTIONS.WAITERS, w.id), cleanData(w));
      });
      await batch.commit();
      console.log('Seeded initial waiters to Firebase');
    }
  } catch (e) {
    console.warn('Waiters seed error:', e);
  }

  // Menu items
  try {
    const menuSnap = await getDocs(collection(db, COLLECTIONS.MENU_ITEMS));
    if (menuSnap.empty && initialData.menuItems.length > 0) {
      const batch = writeBatch(db);
      initialData.menuItems.forEach((m) => {
        batch.set(doc(db, COLLECTIONS.MENU_ITEMS, String(m.id)), cleanData(m));
      });
      await batch.commit();
      console.log('Seeded initial menu items to Firebase');
    }
  } catch (e) {
    console.warn('Menu items seed error:', e);
  }

  // Contact Info (seed if missing, or backfill whatsappNumber if not yet saved)
  try {
    const contactSnap = await getDocs(collection(db, COLLECTIONS.SETTINGS));
    if (contactSnap.empty && initialData.contactInfo) {
      await setDoc(doc(db, COLLECTIONS.SETTINGS, 'contactInfo'), cleanData({
        ...initialData.contactInfo,
        whatsappNumber: initialData.contactInfo.whatsappNumber || HOTEL_WHATSAPP_BUSINESS_NUMBER
      }));
      console.log('Seeded initial contact info to Firebase');
    } else if (!contactSnap.empty) {
      const contactDoc = contactSnap.docs.find((d) => d.id === 'contactInfo');
      const existingContact = contactDoc?.data() as Partial<ContactInfo> | undefined;
      if (existingContact && !existingContact.whatsappNumber) {
        await setDoc(
          doc(db, COLLECTIONS.SETTINGS, 'contactInfo'),
          { whatsappNumber: initialData.contactInfo?.whatsappNumber || HOTEL_WHATSAPP_BUSINESS_NUMBER },
          { merge: true }
        );
        console.log('Synced default WhatsApp business number to Firebase settings');
      }
    }
  } catch (e) {
    console.warn('Contact info seed error:', e);
  }

  // Delivery Districts
  if (initialData.districts && initialData.districts.length > 0) {
    try {
      const distSnap = await getDocs(collection(db, COLLECTIONS.DISTRICTS));
      if (distSnap.empty) {
        const batch = writeBatch(db);
        initialData.districts.forEach((d) => {
          batch.set(doc(db, COLLECTIONS.DISTRICTS, d.id), cleanData(d));
        });
        await batch.commit();
        console.log('Seeded initial districts to Firebase');
      }
    } catch (e) {
      console.warn('Districts seed error:', e);
    }
  }
}
