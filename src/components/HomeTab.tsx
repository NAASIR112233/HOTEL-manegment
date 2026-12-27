import React from 'react';
import { TabType, MenuItem, Room } from '../types';
import { useOfflineHeroImage } from '../utils/offlineHeroImage';
import { 
  Building2, 
  Utensils, 
  Key, 
  Star, 
  ArrowRight, 
  Clock, 
  Sparkles, 
  ChefHat, 
  Award,
  CheckCircle2,
  Plus,
  Heart
} from 'lucide-react';

interface HomeTabProps {
  setActiveTab: (tab: TabType) => void;
  featuredDishes: MenuItem[];
  sampleRooms: Room[];
  onAddToCart: (item: MenuItem) => void;
  onOpenBooking: (room: Room) => void;
}

export const HomeTab: React.FC<HomeTabProps> = ({
  setActiveTab,
  featuredDishes,
  sampleRooms,
  onAddToCart,
  onOpenBooking
}) => {
  const { heroSrc, handleImageError } = useOfflineHeroImage();

  return (
    <div className="w-full animate-in fade-in duration-500 pb-16">
      {/* Full-Bleed Edge-to-Edge Hero Background Image (Online & Offline Guaranteed) */}
      <div
        id="hero-banner"
        className="w-full h-[78vh] sm:h-[88vh] min-h-[520px] max-h-[920px] relative flex flex-col justify-end items-center text-center px-4 sm:px-6 lg:px-8 pt-16 pb-7 sm:pb-10 overflow-hidden bg-stone-950 bg-cover bg-center"
        style={{
          backgroundImage: `url("${heroSrc}")`
        }}
      >
        <img
          src={heroSrc}
          alt="Hotel Restaurant Luxury Dining & Open Kitchen"
          loading="eager"
          decoding="sync"
          onError={handleImageError}
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
          style={{ filter: 'brightness(1.04) contrast(1.03) saturate(1.04)' }}
        />

        {/* Subtle bottom gradient so the 3 lowered buttons stay sharp while preserving golden lighting */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(12, 10, 9, 0.04) 0%, rgba(12, 10, 9, 0.08) 58%, rgba(12, 10, 9, 0.72) 100%)'
          }}
        />

        {/* Lowered Description & 3 Action Buttons */}
        <div className="relative z-10 w-full max-w-3xl mx-auto space-y-4 sm:space-y-5">
          <p className="text-sm sm:text-lg text-stone-100 font-medium max-w-2xl mx-auto leading-relaxed drop-shadow-[0_2px_10px_rgba(0,0,0,0.92)] bg-stone-950/35 backdrop-blur-[2px] px-4 py-2.5 rounded-2xl border border-white/10">
            Experience the perfect blend of comfortable living and delicious food. <strong>Hotel Restaurant</strong> offers <strong>Luxury Apartments &amp; Suites</strong>, <strong>Restaurant Dining Halls</strong>, and <strong>24/7 Express Delivery</strong>, all in one place.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 w-full">
            <button
              id="hero-book-cta"
              onClick={() => {
                if (sampleRooms.length > 0) onOpenBooking(sampleRooms[0]);
                else setActiveTab('apartment');
              }}
              className="w-full sm:w-auto min-h-[46px] px-6 sm:px-7 py-3 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-stone-950 font-black rounded-2xl shadow-2xl shadow-amber-500/30 active:scale-95 transition-all flex items-center justify-center gap-2 text-sm sm:text-base whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Key className="w-5 h-5 shrink-0" />
              <span>Book Your Stay (Dalbo Qolalka)</span>
            </button>
            <button
              id="hero-apartment-cta"
              onClick={() => setActiveTab('apartment')}
              className="w-full sm:w-auto min-h-[46px] px-6 sm:px-7 py-3 bg-stone-950/85 hover:bg-stone-900 text-amber-300 font-bold rounded-2xl border border-amber-500/50 backdrop-blur-md shadow-xl hover:border-amber-400 active:scale-95 transition-all flex items-center justify-center gap-2 text-sm sm:text-base whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Building2 className="w-5 h-5 text-amber-400 shrink-0" />
              <span>Apartments ($80+)</span>
            </button>
            <button
              id="hero-menu-cta"
              onClick={() => setActiveTab('menu')}
              className="w-full sm:w-auto min-h-[46px] px-6 sm:px-7 py-3 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-bold rounded-2xl border border-amber-500/40 backdrop-blur-md shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2 text-sm sm:text-base whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Utensils className="w-5 h-5 text-amber-400 shrink-0" />
              <span>Food Menu</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 space-y-16">
        {/* 4 Key Metrics Directly Below the Hero Video */}
        <div className="w-full max-w-4xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-4">
          <div className="p-3.5 sm:p-4 bg-stone-950/85 rounded-2xl border border-amber-500/30 backdrop-blur-md text-center shadow-lg">
            <span className="text-xl sm:text-2xl font-black text-amber-400">10</span>
            <p className="text-[10px] sm:text-[11px] text-stone-300 uppercase font-bold tracking-wider">Apartment Floors</p>
          </div>
          <div className="p-3.5 sm:p-4 bg-stone-950/85 rounded-2xl border border-amber-500/30 backdrop-blur-md text-center shadow-lg">
            <span className="text-xl sm:text-2xl font-black text-amber-400">20</span>
            <p className="text-[10px] sm:text-[11px] text-stone-300 uppercase font-bold tracking-wider">Dining Halls</p>
          </div>
          <div className="p-3.5 sm:p-4 bg-stone-950/85 rounded-2xl border border-amber-500/30 backdrop-blur-md text-center shadow-lg">
            <span className="text-xl sm:text-2xl font-black text-amber-400">200+</span>
            <p className="text-[10px] sm:text-[11px] text-stone-300 uppercase font-bold tracking-wider">Seats & Tables</p>
          </div>
          <div className="p-3.5 sm:p-4 bg-stone-950/85 rounded-2xl border border-amber-500/30 backdrop-blur-md text-center shadow-lg">
            <span className="text-xl sm:text-2xl font-black text-amber-400">24/7</span>
            <p className="text-[10px] sm:text-[11px] text-stone-300 uppercase font-bold tracking-wider">Express Service</p>
          </div>
        </div>

      {/* 3 Core Pillars */}
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-100">
            Our Core Departments & Services
          </h2>
          <p className="text-stone-400 text-sm max-w-xl mx-auto">
            Choose a department below to explore available accommodations, reserve dining tables, or order fresh cuisine.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card 1: Luxury Apartments */}
          <div 
            id="home-card-apartment"
            onClick={() => setActiveTab('apartment')} 
            className="glass-panel glass-panel-hover rounded-3xl p-6 cursor-pointer group flex flex-col justify-between"
          >
            <div>
              <div className="relative rounded-2xl overflow-hidden h-48 mb-5">
                <img 
                  src="https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80" 
                  alt="Hotel Apartments" 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <span className="absolute top-3 right-3 bg-gradient-to-r from-amber-500 to-yellow-500 text-stone-950 text-xs font-black px-3 py-1 rounded-full shadow-md">
                  Luxury Suites
                </span>
                <span className="absolute bottom-3 left-3 bg-stone-950/80 backdrop-blur-md text-amber-300 text-xs font-bold px-2.5 py-1 rounded-lg border border-amber-500/30 flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> VIP Lodging
                </span>
              </div>
              <h3 className="text-xl font-bold text-amber-300 mb-2 group-hover:text-amber-400 flex items-center justify-between">
                <span>Hotel Apartments & Suites</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </h3>
              <p className="text-stone-400 text-xs sm:text-sm leading-relaxed mb-4">
                Explore premium hotel apartments featuring luxury Jacuzzis, king beds, high-speed Wi-Fi, and stunning Lido Beach ocean views.
              </p>
            </div>
            <div className="pt-4 border-t border-stone-800 flex items-center justify-between text-xs text-amber-400 font-bold">
              <span>Rates starting from $80/night</span>
              <span className="underline group-hover:text-amber-300">Book Apartment &rarr;</span>
            </div>
          </div>

          {/* Card 2: Restaurant Dining Halls */}
          <div 
            id="home-card-halls"
            onClick={() => setActiveTab('halls')} 
            className="glass-panel glass-panel-hover rounded-3xl p-6 cursor-pointer group flex flex-col justify-between"
          >
            <div>
              <div className="relative rounded-2xl overflow-hidden h-48 mb-5">
                <img 
                  src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80" 
                  alt="Restaurant Dining Halls" 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <span className="absolute top-3 right-3 bg-gradient-to-r from-amber-500 to-yellow-500 text-stone-950 text-xs font-black px-3 py-1 rounded-full shadow-md">
                  Dining Halls
                </span>
                <span className="absolute bottom-3 left-3 bg-stone-950/80 backdrop-blur-md text-amber-300 text-xs font-bold px-2.5 py-1 rounded-lg border border-amber-500/30 flex items-center gap-1">
                  <Utensils className="w-3.5 h-3.5 text-amber-400" /> VIP Dining
                </span>
              </div>
              <h3 className="text-xl font-bold text-amber-300 mb-2 group-hover:text-amber-400 flex items-center justify-between">
                <span>Restaurant Dining Halls</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </h3>
              <p className="text-stone-400 text-xs sm:text-sm leading-relaxed mb-4">
                Themed dining halls with private tables. Choose your seat to place instant digital food orders directly from your table.
              </p>
            </div>
            <div className="pt-4 border-t border-stone-800 flex items-center justify-between text-xs text-amber-400 font-bold">
              <span>Reserved Table Service</span>
              <span className="underline group-hover:text-amber-300">Select Table &rarr;</span>
            </div>
          </div>

          {/* Card 3: Fast Delivery */}
          <div 
            id="home-card-delivery"
            onClick={() => setActiveTab('delivery')} 
            className="glass-panel glass-panel-hover rounded-3xl p-6 cursor-pointer group flex flex-col justify-between"
          >
            <div>
              <div className="relative rounded-2xl overflow-hidden h-48 mb-5">
                <img 
                  src="https://images.unsplash.com/photo-1526367790999-0150786686a2?auto=format&fit=crop&w=800&q=80" 
                  alt="Fast Food Delivery" 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <span className="absolute top-3 right-3 bg-gradient-to-r from-amber-500 to-yellow-500 text-stone-950 text-xs font-black px-3 py-1 rounded-full shadow-md">
                  Express Delivery
                </span>
                <span className="absolute bottom-3 left-3 bg-stone-950/80 backdrop-blur-md text-amber-300 text-xs font-bold px-2.5 py-1 rounded-lg border border-amber-500/30 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-amber-400" /> 20-30 Mins
                </span>
              </div>
              <h3 className="text-xl font-bold text-amber-300 mb-2 group-hover:text-amber-400 flex items-center justify-between">
                <span>Express Doorstep Delivery</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </h3>
              <p className="text-stone-400 text-xs sm:text-sm leading-relaxed mb-4">
                Order your favorite dishes including Spiced Rice, Pizzas, Fresh Ocean Fish, and Smoothies delivered hot to your doorstep across the city.
              </p>
            </div>
            <div className="pt-4 border-t border-stone-800 flex items-center justify-between text-xs text-amber-400 font-bold">
              <span>All City Districts Covered</span>
              <span className="underline group-hover:text-amber-300">Order Delivery &rarr;</span>
            </div>
          </div>
        </div>
      </div>

      {/* Featured Chef Specials Section */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-800 pb-4">
          <div>
            <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider mb-1">
              <ChefHat className="w-4 h-4" />
              <span>Today's Chef Recommendations</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-100">
              Popular Dishes & Chef Specials
            </h2>
          </div>
          <button
            onClick={() => setActiveTab('menu')}
            className="text-amber-400 hover:text-amber-300 font-bold text-xs sm:text-sm flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            <span>View Full Menu ({featuredDishes.length}+ Items)</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredDishes.slice(0, 4).map((item) => (
            <div
              key={item.id}
              className="glass-panel glass-panel-hover rounded-2xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-2 right-2 bg-stone-950/85 backdrop-blur-md px-3 py-1 rounded-full border border-amber-500/40 flex items-center gap-1">
                    <span className="text-amber-400 font-black text-xs sm:text-sm">${item.price.toFixed(2)}</span>
                    {item.originalPrice && (
                      <span className="text-stone-500 line-through text-[10px]">${item.originalPrice.toFixed(2)}</span>
                    )}
                  </div>
                  {item.isSpecial && (
                    <span className="absolute top-2 left-2 bg-amber-500 text-stone-950 text-[10px] font-black uppercase px-2 py-0.5 rounded-md shadow-md">
                      Chef Special
                    </span>
                  )}
                </div>

                <div className="p-4 space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-stone-400">
                    <span className="flex items-center gap-1 text-amber-400 font-bold">
                      <Star className="w-3 h-3 fill-amber-400" /> {item.rating}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {item.prepTime}
                    </span>
                  </div>
                  <h3 className="font-bold text-stone-100 text-sm sm:text-base leading-snug">
                    {item.name}
                  </h3>
                  <p className="text-stone-400 text-xs line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>

              <div className="p-4 pt-0">
                <button
                  id={`add-to-cart-home-${item.id}`}
                  onClick={() => onAddToCart(item)}
                  className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-stone-950 font-black rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add to Cart</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Featured Luxury Penthouse Suite Preview */}
      <div className="glass-panel rounded-3xl p-6 sm:p-10 border border-amber-500/30 relative overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="space-y-5">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold">
              <Award className="w-3.5 h-3.5 text-amber-400" />
              <span>Presidential Penthouse & Ocean View</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-stone-100 leading-tight">
              Book Hotel Rooms with{' '}
              <span className="gold-gradient-text">Lido Beach Ocean Views</span>
            </h2>
            <p className="text-stone-300 text-sm sm:text-base leading-relaxed">
              All of our hotel apartments are equipped with high-speed fiber internet, premium king beds, jacuzzi bathrooms, and 24/7 personalized room service.
            </p>
            <div className="grid grid-cols-2 gap-3 text-xs sm:text-sm text-stone-300">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-400" />
                <span>Private Jacuzzi & Balcony</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-400" />
                <span>65" 4K Smart TV with Netflix</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-400" />
                <span>Complimentary VIP Breakfast</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-400" />
                <span>24/7 Security & Room Concierge</span>
              </div>
            </div>
            <div className="pt-2 flex flex-wrap gap-4">
              <button
                onClick={() => setActiveTab('apartment')}
                className="px-6 py-3.5 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-stone-950 font-black rounded-xl shadow-lg transition-all text-xs sm:text-sm flex items-center gap-2 cursor-pointer"
              >
                <Building2 className="w-4 h-4" />
                <span>Explore All Apartments</span>
              </button>
              {sampleRooms[0] && (
                <button
                  onClick={() => onOpenBooking(sampleRooms[0])}
                  className="px-6 py-3.5 bg-stone-900 hover:bg-stone-800 text-amber-400 font-bold rounded-xl border border-amber-500/40 text-xs sm:text-sm transition-all cursor-pointer"
                >
                  Book Apartment {sampleRooms[0].roomNumber}
                </button>
              )}
            </div>
          </div>

          <div className="relative rounded-2xl overflow-hidden aspect-[4/3] shadow-2xl border border-amber-500/20">
            <img
              src="https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80"
              alt="VIP Suite"
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/20 to-transparent flex flex-col justify-end p-6">
              <span className="text-amber-400 text-xs font-bold uppercase">Suite of the Week</span>
              <p className="text-white font-extrabold text-xl">Floor 10 - Presidential Penthouse</p>
              <span className="text-amber-300 font-black text-sm">$200 / night</span>
            </div>
          </div>
        </div>
      </div>

      {/* NEW: Grand Luxury Wedding & Event Halls 💍 Showcase */}
      <div className="relative rounded-3xl overflow-hidden border-2 border-amber-500/40 shadow-2xl bg-gradient-to-r from-stone-950 via-stone-900 to-stone-950 p-6 sm:p-10">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center relative z-10">
          <div className="space-y-5">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-amber-500/20 to-rose-500/20 border border-amber-500/40 text-amber-300 text-xs font-black uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Royal Wedding Halls 💍 (10 Hoolal oo Boqortooyo ah)</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-stone-100 leading-tight">
              Aroosyada & Munaasabadaha Ugu Heerka Sarreeya{' '}
              <span className="gold-gradient-text">Geeska Afrika</span>
            </h2>
            <p className="text-stone-300 text-sm sm:text-base leading-relaxed">
              Hotelka wuxuu leeyahay <strong>10 Hool oo Aroos ah</strong> oo aad u waaweyn (350 ilaa 1,500 marti ah), leh Qolka Gaarka ah ee Aroosadda (Bridal Suite), Masraxa LED-ka ee 4K, Nalalka 3D, Roogga Cas ee VIP-da, iyo cuntooyin qaran iyo caalami ah.
            </p>
            <div className="grid grid-cols-2 gap-3 text-xs sm:text-sm text-stone-300">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-400" />
                <span>10 Hoolal oo Kala Duwan</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-400" />
                <span>350 – 1,500 Marti</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-400" />
                <span>VIP Bridal Suite & Jacuzzi</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-400" />
                <span>4K Live Drone Streaming</span>
              </div>
            </div>
            <div className="pt-2 flex flex-wrap gap-4">
              <button
                onClick={() => setActiveTab('wedding')}
                className="px-6 py-3.5 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:brightness-110 text-stone-950 font-black rounded-xl shadow-xl transition-all text-xs sm:text-sm flex items-center gap-2 cursor-pointer active:scale-95"
              >
                <Heart className="w-4 h-4 fill-stone-950" />
                <span>Eeg & Boos Qabso (10 Wedding Halls 💍)</span>
              </button>
            </div>
          </div>

          <div className="relative rounded-2xl overflow-hidden aspect-[4/3] shadow-2xl border border-amber-500/30 group">
            <img
              src="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80"
              alt="Crystal Royal Wedding Ballroom"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/30 to-transparent flex flex-col justify-end p-6">
              <span className="text-amber-400 text-xs font-bold uppercase flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Hoolka Arooska #1
              </span>
              <p className="text-white font-extrabold text-xl">Crystal Royal Wedding Ballroom</p>
              <p className="text-amber-300 text-xs font-medium mt-0.5">Qaada ilaa 1,000 Marti ah • VIP Bridal Suite</p>
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};
