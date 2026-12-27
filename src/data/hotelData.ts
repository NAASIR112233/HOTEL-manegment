import { MenuItem, Room, Hall, WaiterProfile, Order, WeddingHall, DeliveryDistrict, ContactInfo } from '../types';
import { APARTMENT_CORE_GALLERY } from './apartmentGalleryAssets';

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 1,
    name: 'Bariis Xawaash leh & Hilib Ari Duban (VIP Qado Sharaf)',
    category: 'main',
    price: 14.50,
    originalPrice: 17.00,
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
    description: 'Bariis basmati udgoon oo lagu kariyay xawaash caraf leh, hilib ari/geel jilicsan oo si heer sare ah loo soo dubay, moos cusub, baasto iyo suugo basbaas dhedhen leh.',
    isSpecial: true,
    rating: 4.9,
    prepTime: '15-20 daqiiqo',
    calories: '750 kcal',
    spicyLevel: 1
  },
  {
    id: 2,
    name: 'Grand Supreme Pizza',
    category: 'main',
    price: 13.00,
    originalPrice: 15.50,
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80',
    description: 'Pizza foorno dhagax ah lagu dubay oo lagu buuxiyay farmaajo mozzarella dhalad ah, hilib pepperoni, basbaas macaan, saytuun iyo suugo yaanyo talyaani ah.',
    isSpecial: true,
    rating: 4.8,
    prepTime: '20 daqiiqo',
    calories: '920 kcal',
    spicyLevel: 0
  },
  {
    id: 3,
    name: 'Sirloin Steak Duban oo leh Suugo Toon & Subag Carfoon',
    category: 'main',
    price: 16.50,
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
    description: 'Hilib lo\'aad jilicsan oo dabka lagu dubay, baradho shiilan (chips/fries), khudaar cagaaran oo la dubay iyo suugo subag toon leh.',
    rating: 4.9,
    prepTime: '20-25 daqiiqo',
    calories: '820 kcal',
    spicyLevel: 1
  },
  {
    id: 4,
    name: 'Kalluun Shiilan (Lido Fresh Catch) oo Baasto leh',
    category: 'main',
    price: 15.00,
    image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&q=80',
    description: 'Kalluun cusub oo laga soo saaray Xeebta Liido, lagu xawaasheeyay geedo carfoon, oo lagu daray baasto talyaani ah iyo liin dhanaanta dabiiciga ah.',
    rating: 4.7,
    prepTime: '15 daqiiqo',
    calories: '610 kcal',
    spicyLevel: 2
  },
  {
    id: 5,
    name: 'Muqmad / Oodkac Dhaqameed & Caano Geel Cusub',
    category: 'traditional',
    price: 10.00,
    originalPrice: 12.00,
    image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80',
    description: 'Hilib qallalan oo lagu kariyay subag saafi ah (Subag dhalad), canjeero xalwad leh iyo caano geel qabow oo dabiici ah.',
    isSpecial: true,
    rating: 5.0,
    prepTime: '10 daqiiqo',
    calories: '680 kcal',
    spicyLevel: 0
  },
  {
    id: 6,
    name: 'Suqaar Digaag & Sabaayad / Chapati Diirran',
    category: 'traditional',
    price: 8.50,
    image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=80',
    description: 'Hilib digaag yar yar loo jarjaray oo lagu shiilay basbaas macaan, basar, kabsar iyo xawaash, oo ay la socdaan 3 sabaayad oo subag leh.',
    rating: 4.8,
    prepTime: '12 daqiiqo',
    calories: '550 kcal',
    spicyLevel: 1
  },
  {
    id: 7,
    name: 'Casiir Cambe & Babay Dabiici ah oo Caano leh',
    category: 'drinks',
    price: 3.50,
    image: 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=800&q=80',
    description: 'Cambe iyo babay beereed cusub oo lagu daray caano qabow, malab saafi ah iyo baraf jajaban.',
    rating: 4.9,
    prepTime: '5 daqiiqo',
    calories: '210 kcal',
    spicyLevel: 0
  },
  {
    id: 8,
    name: 'Shaah Cadays Somali Spiced ah (Jalamad / Birik)',
    category: 'drinks',
    price: 2.00,
    image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80',
    description: 'Shaah kulul oo lagu kariyay hayl (heel), qorfe, dhegoyare, sinjibiil iyo caano subag leh.',
    rating: 5.0,
    prepTime: '5 daqiiqo',
    calories: '120 kcal',
    spicyLevel: 0
  },
  {
    id: 9,
    name: 'Espresso Talyaani & Cappuccino Faniila leh',
    category: 'drinks',
    price: 3.00,
    image: 'https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=800&q=80',
    description: 'Qaxwo laba dhibcood leh oo digir arabica ah, caano xumbo macaan leh iyo carafta faniilada.',
    rating: 4.7,
    prepTime: '5 daqiiqo',
    calories: '150 kcal',
    spicyLevel: 0
  },
  {
    id: 10,
    name: 'Baqlaawa Xalwo & Lows leh (Baklava 6 xabo)',
    category: 'desserts',
    price: 5.50,
    image: 'https://images.unsplash.com/photo-1519676867240-f03562e64548?auto=format&fit=crop&w=800&q=80',
    description: 'Xaleefyo jilicsan oo lagu buuxiyay lows pistachio, malab dabiici ah iyo biyaha ubaxa carfoon.',
    rating: 4.9,
    prepTime: '3 daqiiqo',
    calories: '380 kcal',
    spicyLevel: 0
  },
  {
    id: 11,
    name: 'Kake Shukulaato Shuba ah (Lava Cake) & Gelato',
    category: 'desserts',
    price: 6.00,
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80',
    description: 'Kake shukulaato kulul oo shukulaatadu gudaheeda ka qulqulayso, oo ay weheliso jalaato faniilo qabow.',
    isSpecial: true,
    rating: 4.8,
    prepTime: '7 daqiiqo',
    calories: '490 kcal',
    spicyLevel: 0
  },
  {
    id: 12,
    name: 'Xalwo Soomaali Dhalad ah & Lows Duban',
    category: 'desserts',
    price: 4.00,
    image: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=800&q=80',
    description: 'Xalwo macaan oo lagu carfiyay subag saafi ah, hayl, xawaash xalwo iyo lowska amande-ka ee duban.',
    rating: 5.0,
    prepTime: '2 daqiiqo',
    calories: '320 kcal',
    spicyLevel: 0
  }
];

// Generate 10 Floors (Floor 1 to 10), each having 6 realistic luxury apartment rooms (60 total)
export function generateHotelRooms(): Room[] {
  const rooms: Room[] = [];
  const roomTypes = [
    { type: 'VIP Royal Executive Suite', priceBase: 120, bed: '1 King Bed + Balcony', size: '55 m²', view: 'Lido Beach Ocean View' },
    { type: 'Deluxe Ocean View Apartment', priceBase: 95, bed: '1 Queen Bed', size: '42 m²', view: 'Oceanfront View' },
    { type: 'Presidential Family Apartment', priceBase: 180, bed: '2 King Beds + Living Room', size: '85 m²', view: 'Panoramic Skyline & Sea View' },
    { type: 'Executive Business Suite', priceBase: 110, bed: '1 King Bed + Desk Office', size: '48 m²', view: 'Downtown City Center' },
    { type: 'Premium Comfort Apartment', priceBase: 80, bed: '1 Queen Bed', size: '38 m²', view: 'Hotel Garden View' },
    { type: 'Luxury Penthouse Studio', priceBase: 150, bed: '1 King Bed + Jacuzzi', size: '65 m²', view: '360° Rooftop Panoramic View' },
  ];

  const images = [
    'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=800&q=80',
  ];

  for (let floor = 1; floor <= 10; floor++) {
    for (let r = 1; r <= 6; r++) {
      const roomNum = `${floor}${r < 10 ? '0' + r : r}`;
      const template = roomTypes[(r - 1) % roomTypes.length];
      const img = images[(floor + r) % images.length];
      const isOccupied = (floor * 3 + r * 7) % 5 === 0;

      rooms.push({
        id: `room-${floor}-${roomNum}`,
        roomNumber: roomNum,
        floor: floor,
        type: template.type,
        pricePerNight: template.priceBase + (floor * 5),
        isOccupied: isOccupied,
        occupiedBy: isOccupied ? 'Registered Guest' : undefined,
        bedType: template.bed,
        capacity: r === 3 ? '4 Guests' : '2 Guests',
        size: template.size,
        view: template.view,
        image: img,
        galleryImages: [
          APARTMENT_CORE_GALLERY.exterior,
          APARTMENT_CORE_GALLERY.bedroom,
          APARTMENT_CORE_GALLERY.bathroom,
          APARTMENT_CORE_GALLERY.pool,
          APARTMENT_CORE_GALLERY.dining,
          APARTMENT_CORE_GALLERY.living,
          img
        ],
        amenities: [
          'High-Speed Wi-Fi (500Mbps)',
          'Smart 65" 4K TV (Netflix & YouTube)',
          'Digital Climate AC & Heating',
          'Mini-Bar & Espresso Coffee Maker',
          'VIP Marble Bathroom with Jacuzzi',
          '24/7 Room Service & Concierge'
        ]
      });
    }
  }

  return rooms;
}

// Generate 20 Dining Halls, each having 10 chairs/tables (200 total seats)
export function generateHalls(): Hall[] {
  const halls: Hall[] = [];
  const hallThemes = [
    'Lido Royal Dining Hall',
    'Banadir VIP Dining Lounge',
    'Shabelle Riverview Pavilion',
    'Jubba Gold Banquet Hall',
    'Family Harmony Dining Room',
    'Ocean Breeze VIP Hall',
    'Midnimo Executive Dining Hall',
    'Camelot Luxury Dining Suite',
    'Kismayo Palace Banquet Hall',
    'Hargeisa Diamond Suite',
    'Garowe Horizon Dining Room',
    'Bosaso Sunset Dining Pavilion',
    'Baidoa Grand Hall',
    'Taleh Heritage Dining Room',
    'Berbera Coral Dining Hall',
    'Hiran Sunburst Dining Lounge',
    'Galmudug Oasis Pavilion',
    'Gedo Palms Banquet Hall',
    'Waxool Executive Lounge',
    'Grand Master VIP Dining Hall'
  ];

  const hallImages = [
    'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1559329007-40df8a9345d8?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80',
  ];

  for (let h = 1; h <= 20; h++) {
    const chairs: { number: number; isOccupied: boolean; currentCustomer?: string }[] = [];
    for (let c = 1; c <= 10; c++) {
      const isOcc = (h + c) % 4 === 0;
      chairs.push({
        number: c,
        isOccupied: isOcc,
        currentCustomer: isOcc ? `Guest (Table ${c})` : undefined
      });
    }

    halls.push({
      number: h,
      name: hallThemes[h - 1],
      capacity: 10,
      theme: hallThemes[h - 1],
      image: hallImages[(h - 1) % hallImages.length],
      price: 50 + (h * 5),
      chairs: chairs
    });
  }

  return halls;
}

export const WAITERS_LIST: WaiterProfile[] = [
  {
    id: 'W-01',
    name: 'Ahmed Ali Nur',
    role: 'Senior Head Waiter & System Master',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
    activeShift: 'Evening & Night Shift (4:00 PM - 12:00 AM)',
    phone: '+252 61 888 1234',
    completedOrdersCount: 142,
    rating: 4.95,
    isSuperAdmin: true
  },
  {
    id: 'W-02',
    name: 'Nimco Abdirahman',
    role: 'VIP Lounge Specialist',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80',
    activeShift: 'Morning Shift (7:00 AM - 3:00 PM)',
    phone: '+252 61 777 5678',
    completedOrdersCount: 98,
    rating: 4.98,
    isSuperAdmin: false,
    loginId: 'STF-02',
    loginUsername: 'nimco'
  },
  {
    id: 'W-03',
    name: 'Mustafa Mohamed Hassan',
    role: 'Delivery & Dining Hall Lead',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
    activeShift: '24/7 On-Demand Shift',
    phone: '+252 61 999 4321',
    completedOrdersCount: 215,
    rating: 4.90,
    isSuperAdmin: false,
    loginId: 'STF-03',
    loginUsername: 'mustafa'
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ORD-701',
    receiptNumber: 'RCP-701',
    type: 'hall',
    details: 'Shabelle Riverview Pavilion - Miiska 4',
    customerName: 'Eng. Jaamac Warsame',
    phone: '+252 61 511 2233',
    hallNumber: 3,
    chairNumber: 4,
    itemsSummary: '1x Bariis Xawaash leh & Hilib Ari Duban, 1x Casiir Cambe & Babay',
    items: [
      { name: 'Bariis Xawaash leh & Hilib Ari Duban (VIP Qado Sharaf)', qty: 1, price: 14.50 },
      { name: 'Casiir Cambe & Babay Dabiici ah oo Caano leh', qty: 1, price: 3.50 }
    ],
    subtotal: 18.00,
    tax: 0.90,
    deliveryFee: 0,
    total: 18.90,
    status: 'New',
    createdAt: '3 daqiiqo ka hor',
    notes: 'Fadlan basbaas dheeraad ah noogu soo dara.'
  },
  {
    id: 'ORD-702',
    receiptNumber: 'RCP-702',
    type: 'delivery',
    details: 'Gaarsiin: Degmada Hodan, Muqdisho',
    customerName: 'Dr. Fariiyo Cismaan',
    phone: '+252 61 899 8877',
    address: 'Degmada Hodan, Agagaarka Isbitaalka Digfeer, Villa #42',
    itemsSummary: '2x Grand Supreme Pizza, 2x Cappuccino Faniila leh',
    items: [
      { name: 'Grand Supreme Pizza', qty: 2, price: 13.00 },
      { name: 'Espresso Talyaani & Cappuccino Faniila leh', qty: 2, price: 3.00 }
    ],
    subtotal: 32.00,
    tax: 1.60,
    deliveryFee: 2.00,
    total: 35.60,
    status: 'Preparing',
    createdAt: '12 daqiiqo ka hor',
    notes: 'Soo wac markaad albaabka weyn soo gaarto.'
  },
  {
    id: 'ORD-703',
    receiptNumber: 'RCP-703',
    type: 'apartment',
    details: 'Family Comfort Apartment (Adeegga Qolalka)',
    customerName: 'Sheekh Cabdullaahi Nuur',
    phone: '+252 61 444 3322',
    roomNumber: '402',
    floorNumber: 4,
    itemsSummary: '1x Muqmad Dhaqameed & Caano Geel, 1x Shaah Cadays Jalamad',
    items: [
      { name: 'Muqmad / Oodkac Dhaqameed & Caano Geel Cusub', qty: 1, price: 10.00 },
      { name: 'Shaah Cadays Somali Spiced ah (Jalamad / Birik)', qty: 1, price: 2.00 }
    ],
    subtotal: 12.00,
    tax: 0.60,
    deliveryFee: 0,
    total: 12.60,
    status: 'Delivered',
    createdAt: '35 daqiiqo ka hor',
    notes: 'Toos u garaac albaabka qolka.'
  }
];

export const INITIAL_DELIVERY_DISTRICTS: DeliveryDistrict[] = [
  {
    id: 'dist-1',
    name: 'Degmada Hodan',
    subDistricts: 'KPP, Digfeer, Isbitaalka Banaadir, Taleex',
    fee: 2.00,
    estimatedMinutes: '15-25 min',
    isActive: true
  },
  {
    id: 'dist-2',
    name: 'Degmada Waaberi',
    subDistricts: '21 Oktoobar, Buulo-Xuubeey, Garoonka Diyaaradaha',
    fee: 2.00,
    estimatedMinutes: '20-30 min',
    isActive: true
  },
  {
    id: 'dist-3',
    name: 'Degmada Hawlwadaag',
    subDistricts: 'Suuqa Bakaaraha, Sayidka, Wadada Wadnaha',
    fee: 2.00,
    estimatedMinutes: '20-30 min',
    isActive: true
  },
  {
    id: 'dist-4',
    name: 'Degmada Wadajir / Madiina',
    subDistricts: 'Danwadaagta, Xalane, Ceel-Qalow',
    fee: 2.50,
    estimatedMinutes: '25-35 min',
    isActive: true
  },
  {
    id: 'dist-5',
    name: 'Degmada Xamarweyne & Xeebta Liido',
    subDistricts: 'Liido Beach, Dekedda Hore, Badweynta',
    fee: 2.00,
    estimatedMinutes: '15-25 min',
    isActive: true
  },
  {
    id: 'dist-6',
    name: 'Degmada Shangaani & Cabdicasiis',
    subDistricts: 'Dekedda, Xeebta Liido, Kaaraan agagaarkeeda',
    fee: 2.00,
    estimatedMinutes: '20-30 min',
    isActive: true
  },
  {
    id: 'dist-7',
    name: 'Degmada Yaaqshiid & Wardhiigley',
    subDistricts: 'Xamar Jajab, Cali Kamiin, Xarunta Gobolka',
    fee: 2.50,
    estimatedMinutes: '25-35 min',
    isActive: true
  },
  {
    id: 'dist-8',
    name: 'Degmada Dharkenley',
    subDistricts: 'Tabeellaha, Suuq Boocle, Ceel-Shiikh',
    fee: 3.00,
    estimatedMinutes: '30-40 min',
    isActive: true
  },
  {
    id: 'dist-9',
    name: 'Degmada Dayniile',
    subDistricts: 'Gubta, Daarta Seybiyaano, Bar-Banaadir',
    fee: 3.00,
    estimatedMinutes: '30-45 min',
    isActive: true
  },
  {
    id: 'dist-10',
    name: 'Degmada Kaxda & Deegaanka Garasbaaleey',
    subDistricts: 'Garasbaaleey, Qabuuraha, Wadada Laamiga',
    fee: 3.50,
    estimatedMinutes: '35-45 min',
    isActive: true
  },
  {
    id: 'dist-11',
    name: 'Degmada Heliwaa / Huriwaa',
    subDistricts: 'SOS, Ceelcarfiid, Suuqa Xoolaha',
    fee: 3.50,
    estimatedMinutes: '35-50 min',
    isActive: true
  }
];

export const SOMALI_DISTRICTS: string[] = INITIAL_DELIVERY_DISTRICTS.map(
  (d) => `${d.name} (${d.subDistricts})`
);


// Generate 10 Grand Luxury Wedding & Event Halls (Aroosyada & Munaasabadaha)
export function generateWeddingHalls(): WeddingHall[] {
  return [
    {
      id: 'wed-01',
      number: 1,
      name: 'Crystal Royal Wedding Ballroom',
      theme: 'Luxury Gold & Crystal Chandeliers, LED Catwalk Stage',
      capacityGuests: 1000,
      pricePerEvent: 2500,
      image: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80',
      description: 'Hoolka ugu weyn uguna heerka sarreeya ee aroosyada boqortooyada, oo leh qol gaar ah oo aroosadda lagu qurxiyo (Bridal Suite), roogga cas ee VIP-da, iyo nidaam nalal casri ah oo 3D ah.',
      amenities: [
        'VIP Bridal Suite & Private Dressing Room',
        '4K LED Giant Catwalk Screen & Stage',
        'VIP Red Carpet Entry & Golden Chairs',
        'Surround DJ & Live Audio Acoustic System',
        'Luxury Fresh Flower Arch & Table Decor',
        'Valet Parking for 150 Vehicles',
        'Dedicated 24/7 Backup Sound Generator'
      ]
    },
    {
      id: 'wed-02',
      number: 2,
      name: 'Diamond Oceanfront Wedding Palace',
      theme: 'Lido Beach Oceanfront Panoramic View & Sunset Ambience',
      capacityGuests: 850,
      pricePerEvent: 2200,
      image: 'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=1200&q=80',
      description: 'Hool aroos oo si toos ah u eegaya xeebta Liido iyo badweynta Hindiya, ku habboon aroosyada qorrax-u-dhaca (Sunset Weddings) oo leh neecow dabiici ah iyo nalal jilicsan.',
      amenities: [
        'Panoramic Ocean View Glass Walls',
        'Outdoor Terrace Cocktail & Photo Area',
        'Custom Stage & Floral Backdrop',
        'VIP Security & Valet Parking',
        'Gourmet Buffet Catering Service',
        '4K Cinematic Wedding Drone Recording Support'
      ]
    },
    {
      id: 'wed-03',
      number: 3,
      name: 'Golden Crown VIP Celebration Hall',
      theme: 'Baroque Royal Architecture & Golden Seating',
      capacityGuests: 700,
      pricePerEvent: 1950,
      image: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80',
      description: 'Hool loogu talagalay aroosyada qoysaska madaxda iyo ganacsatada, lagu sharaxay midabka dahabiga ah iyo kuraas boqortooyo oo aad u raaxo badan.',
      amenities: [
        'Golden Chiavari Chairs & Royal Tables',
        'Central Runway Stage with Spotlight Lighting',
        'Bridal Makeup & Changing Room with Jacuzzi',
        'Full HD Multi-Angle Live Camera Streaming',
        'Complimentary 5-Tier Wedding Cake Table'
      ]
    },
    {
      id: 'wed-04',
      number: 4,
      name: 'Pearl of Banadir Wedding & Event Center',
      theme: 'Somali Heritage Elegance & Contemporary Glamour',
      capacityGuests: 800,
      pricePerEvent: 1850,
      image: 'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1200&q=80',
      description: 'Dhisma ballaaran oo isku xira hidaha iyo dhaqanka Soomaaliyeed iyo casriyeynta adduunka, oo leh goob ballaaran oo loogu talagalay ciyaaraha hiddaha iyo dhaqanka.',
      amenities: [
        'Spacious Cultural Dance & Entertainment Floor',
        'Custom Somali Spiced Welcome Drinks Bar',
        'Multi-Tier Stage Lighting & Smoke Effects',
        'High-Speed Wi-Fi for Live Guests & Family Abroad',
        'Dedicated VIP Dining & Buffet Lounge'
      ]
    },
    {
      id: 'wed-05',
      number: 5,
      name: 'Shabelle Sunset Grand Banquet Arena',
      theme: 'High Ceiling Glass Dome & Open Sky Celebration',
      capacityGuests: 1200,
      pricePerEvent: 2800,
      image: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=1200&q=80',
      description: 'Hoolka ugu awoodda badan ee martida tirada badan qaada (ilaa 1,200 qof), dusha sare oo quraarad ah oo habeenkii xiddigaha laga daawado, iyo dhawaaq caalami ah.',
      amenities: [
        'Massive 1,200 Guest Seating Capacity',
        'Glass Ceiling with Retractable Star Cover',
        'Twin LED Giant Screens (Left & Right Wings)',
        'Comprehensive Buffet Kitchen with 12 Dedicated Chefs',
        'Guaranteed Electricity with Dual Heavy Generators'
      ]
    },
    {
      id: 'wed-06',
      number: 6,
      name: 'Royal Palm Luxury Wedding Pavilion',
      theme: 'Lush Botanical Garden, Palm Trees & Fairy Lights',
      capacityGuests: 550,
      pricePerEvent: 1650,
      image: 'https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&w=1200&q=80',
      description: 'Aroos dabiici ah oo ku dhex yaal jardiino cagaaran oo geedo timir ah leh iyo nalalka cirka u eg, ku habboon aroosyada jaceylka iyo sawirrada cajiibka ah.',
      amenities: [
        'Open-Air Garden with Luxury Canopy Roof',
        'Romantic Fairy Lights & Candle Lanterns',
        'Wooden Dance Floor with Stage Spotlight',
        'Photo-Booth Corner with Floral Ring',
        'Customized Mocktail & Espresso Bar'
      ]
    },
    {
      id: 'wed-07',
      number: 7,
      name: 'Sapphire Starlight Wedding Ballroom',
      theme: 'Deep Sapphire Blue, Silver Chandeliers & Starlight Ceiling',
      capacityGuests: 650,
      pricePerEvent: 1750,
      image: 'https://images.unsplash.com/photo-1532712938310-34cb3982ef74?auto=format&fit=crop&w=1200&q=80',
      description: 'Hool habeenkii loo bixiyay Starlight Ballroom, oo leh saqaf ka kooban kumanaan dhibcood oo ifaya sida xiddigaha cirka iyo kuraas qalinka ku shareeran.',
      amenities: [
        'Fiber-Optic Constellation Star Ceiling',
        'Silver Mirrored Stage & Crystal Podium',
        'Laser & Moving Head Intelligent Lighting',
        'VIP Lounge for Family Elders & Dignitaries',
        'Dedicated Event Coordinator & Hostesses'
      ]
    },
    {
      id: 'wed-08',
      number: 8,
      name: 'Empress Majestic Celebration Suite',
      theme: 'Rose Gold Glamour, Mirror Catwalk & Silk Drapery',
      capacityGuests: 480,
      pricePerEvent: 1500,
      image: 'https://images.unsplash.com/photo-1545232979-8bf68ee9b1af?auto=format&fit=crop&w=1200&q=80',
      description: 'Hool qaabeysan qaab romantic ah oo lagu xardhay midabka Rose Gold iyo daahyo xariir ah, aad ugu habboon aroosyada qoyska iyo xafladaha nikaxa.',
      amenities: [
        'Rose Gold Table Settings & Velvet Chairs',
        'Floral Chandelier & Centerpiece Arrangements',
        'Bridal Touch-Up Salon Suite with Assistants',
        'Dedicated High-Fidelity Acoustic Audio',
        'Exclusive Private Entrance for Bride & Groom'
      ]
    },
    {
      id: 'wed-09',
      number: 9,
      name: 'Paradise Coastal Wedding Pavilion',
      theme: 'White Marble, Flowing White Drapes & Ocean Whispers',
      capacityGuests: 750,
      pricePerEvent: 2100,
      image: 'https://images.unsplash.com/photo-1519225438848-18ebfe28892d?auto=format&fit=crop&w=1200&q=80',
      description: 'Hool cusub oo dhagax marmar ah lagu dhisay oo leh daahyo cad-cad oo dabaysha badda la lulmaya, ku habboon aroos heersare ah oo xusuus reeba.',
      amenities: [
        'Polished White Italian Marble Flooring',
        'Sea Breeze Ventilation & Supplemental AC',
        'Live Music & Cultural Band Setup Ready',
        'Custom Buffet Menu with Seafood & Somali Staples',
        'Reserved Valet Parking with Security Detail'
      ]
    },
    {
      id: 'wed-10',
      number: 10,
      name: 'Grand Presidential Wedding Arena',
      theme: 'The Ultimate 5-Star VIP State Celebration Hall',
      capacityGuests: 1500,
      pricePerEvent: 3500,
      image: 'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=1200&q=80',
      description: 'Hoolka ugu magaca dheer guud ahaan Bariga Afrika ee aroosyada VIP-da sare, qaada ilaa 1,500 marti ah, leh roogga cas, amniga ugu adag, iyo adeegga boqortooyada.',
      amenities: [
        '1,500 Guest Grand Ballroom with Tiered VIP Boxes',
        'Triple Ultra-Wide LED Arena Wall Displays',
        'Presidential Red Carpet & Dignitary Escort Lane',
        'Dedicated VIP Security Team & Guarded Gate',
        'Full 5-Course Banquet Service by Master Chefs',
        'Soundproof Acoustic Architecture with Live TV Broadcast Link'
      ]
    }
  ];
}

export const INITIAL_CONTACT_INFO: ContactInfo = {
  address: 'Maka Al-Mukarama Avenue & Lido Beach Oceanfront, Mogadishu',
  phone: '+252 61 555 1122 / +252 63 444 3322',
  email: 'info@luxuryhotel.so',
  operatingHours: '24/7 Furan (Open All Day & Night)',
  whatsappNumber: '0638801669'
};

// Configurable Hotel WhatsApp Business Number
// Update HOTEL_WHATSAPP_BUSINESS_NUMBER (or set VITE_HOTEL_WHATSAPP_NUMBER / Firebase settings) to change the destination WhatsApp number.
export const HOTEL_WHATSAPP_BUSINESS_NUMBER = '0638801669';
export const HOTEL_WHATSAPP_COUNTRY_CODE = '252';

export function getHotelWhatsAppNumber(overrideNumber?: string): string {
  const configured =
    (overrideNumber && overrideNumber.trim()) ||
    (import.meta.env?.VITE_HOTEL_WHATSAPP_NUMBER as string | undefined) ||
    HOTEL_WHATSAPP_BUSINESS_NUMBER;
  const digitsOnly = configured.replace(/[^\d]/g, '');
  if (digitsOnly.startsWith('0')) {
    return `${HOTEL_WHATSAPP_COUNTRY_CODE}${digitsOnly.slice(1)}`;
  }
  return digitsOnly;
}
