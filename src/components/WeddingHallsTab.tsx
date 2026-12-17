import React, { useState } from 'react';
import { WeddingHall } from '../types';
import { 
  Sparkles, 
  Users, 
  DollarSign, 
  Heart, 
  CheckCircle2, 
  Search, 
  Building2, 
  Calendar, 
  Camera, 
  Edit3,
  Phone,
  Clock,
  ShieldCheck,
  Star,
  PartyPopper
} from 'lucide-react';

interface WeddingHallsTabProps {
  weddingHalls: WeddingHall[];
  onBookWeddingHall: (hall: WeddingHall, eventType?: 'wedding' | 'regular') => void;
  eventCategory?: 'wedding' | 'regular';
  isAdmin?: boolean;
  onEditWeddingHall?: (hall: WeddingHall) => void;
}

export const WeddingHallsTab: React.FC<WeddingHallsTabProps> = ({
  weddingHalls,
  onBookWeddingHall,
  eventCategory = 'wedding',
  isAdmin = false,
  onEditWeddingHall
}) => {
  const [capacityFilter, setCapacityFilter] = useState<'all' | 'medium' | 'large' | 'royal'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const isRegular = eventCategory === 'regular';

  const filteredHalls = weddingHalls.filter((hall) => {
    const matchesSearch = 
      hall.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      hall.theme.toLowerCase().includes(searchQuery.toLowerCase()) ||
      hall.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      hall.number.toString().includes(searchQuery);

    const matchesCapacity = 
      capacityFilter === 'all' ? true :
      capacityFilter === 'medium' ? hall.capacityGuests <= 600 :
      capacityFilter === 'large' ? hall.capacityGuests > 600 && hall.capacityGuests <= 1000 :
      hall.capacityGuests > 1000;

    return matchesSearch && matchesCapacity;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      {/* Hero Banner for Wedding Halls */}
      <div className="relative rounded-3xl overflow-hidden border-2 border-amber-500/40 shadow-2xl bg-gradient-to-r from-stone-950 via-stone-900 to-stone-950 p-6 sm:p-10">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-black uppercase tracking-wider">
            {isRegular ? (
              <PartyPopper className="w-4 h-4 text-amber-400" />
            ) : (
              <Sparkles className="w-4 h-4 text-amber-400" />
            )}
            <span>
              {isRegular
                ? 'Regular Celebrations & Event Halls 🎉'
                : 'Royal Wedding & Event Centers 💍'}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-stone-100 tracking-tight leading-tight">
            {isRegular
              ? 'Hoolalka Xafladaha Caadiga ah (Aan Aroos Ahayn)'
              : 'Hoolalka Aroosyada & Munaasabadaha Boqortooyada'}
          </h1>

          <p className="text-stone-300 text-xs sm:text-base leading-relaxed">
            {isRegular ? (
              <>
                Hotelku wuxuu kuu diyaariyay <strong>10 Hool oo Xafladaha Caadiga ah</strong> oo casri ah, ku habboon xafladaha dhalashada, qalin-jebinta, kulamada qoyska, iyo shirarka gaarka ah (350 ilaa 1,500 marti ah).
              </>
            ) : (
              <>
                Hotelku wuxuu kuu diyaariyay <strong>10 Hool oo Aroos ah</strong> oo aad u heersareeya, kuwaas oo qaada inta u dhaxaysa <strong>350 ilaa 1,500 marti ah</strong>. Hool kasta wuxuu leeyahay Qolka Aroosadda (Bridal Suite), roogga cas, stage LED 4K ah, nalal casri ah, iyo cuntooyin qaran.
              </>
            )}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-stone-400 font-semibold">
            <span className="flex items-center gap-1.5 text-amber-300">
              <CheckCircle2 className="w-4 h-4 text-amber-400" /> 10 Hoolal oo Diyaar ah
            </span>
            <span className="flex items-center gap-1.5 text-amber-300">
              <CheckCircle2 className="w-4 h-4 text-amber-400" />{' '}
              {isRegular ? 'Stage & Nalal Casri ah' : 'Qolka Gaarka ah ee Aroosadda'}
            </span>
            <span className="flex items-center gap-1.5 text-amber-300">
              <CheckCircle2 className="w-4 h-4 text-amber-400" /> Baarkin & Amni Heer Sare ah
            </span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 glass-panel p-4 rounded-2xl border border-stone-800">
        {/* Capacity Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          <button
            type="button"
            onClick={() => setCapacityFilter('all')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              capacityFilter === 'all'
                ? 'bg-amber-500 text-stone-950 font-black shadow-md'
                : 'bg-stone-900 text-stone-400 hover:text-stone-200 border border-stone-800'
            }`}
          >
            Dhammaan Hoolalka ({weddingHalls.length})
          </button>
          <button
            type="button"
            onClick={() => setCapacityFilter('medium')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              capacityFilter === 'medium'
                ? 'bg-amber-500 text-stone-950 font-black shadow-md'
                : 'bg-stone-900 text-stone-400 hover:text-stone-200 border border-stone-800'
            }`}
          >
            300 - 600 Marti
          </button>
          <button
            type="button"
            onClick={() => setCapacityFilter('large')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              capacityFilter === 'large'
                ? 'bg-amber-500 text-stone-950 font-black shadow-md'
                : 'bg-stone-900 text-stone-400 hover:text-stone-200 border border-stone-800'
            }`}
          >
            600 - 1,000 Marti
          </button>
          <button
            type="button"
            onClick={() => setCapacityFilter('royal')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              capacityFilter === 'royal'
                ? 'bg-amber-500 text-stone-950 font-black shadow-md'
                : 'bg-stone-900 text-stone-400 hover:text-stone-200 border border-stone-800'
            }`}
          >
            1,000+ Marti (VIP Arena)
          </button>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-72">
          <input
            type="text"
            placeholder={
              isRegular
                ? 'Raadi hoolka xafladaha (magac, theme)...'
                : 'Raadi hool aroos (magac, theme)...'
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-stone-900 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2 pl-9 text-xs text-stone-100 placeholder:text-stone-500 focus:outline-none"
          />
          <Search className="w-4 h-4 text-stone-500 absolute left-3 top-2.5" />
        </div>
      </div>

      {/* Grid of 10 Wedding Halls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredHalls.map((hall) => {
          return (
            <div
              key={hall.id}
              className="glass-panel glass-panel-hover rounded-3xl overflow-hidden border border-stone-800 hover:border-amber-500/40 transition-all flex flex-col justify-between group shadow-xl"
            >
              <div>
                {/* Photo & Badges */}
                <div className="relative h-60 overflow-hidden group/img">
                  <img
                    src={hall.image}
                    alt={hall.name}
                    className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/20 to-transparent" />

                  {/* Hall Number */}
                  <div className="absolute top-3 left-3 bg-stone-950/90 backdrop-blur-md text-amber-400 font-bold text-xs px-3 py-1.5 rounded-xl border border-amber-500/30 flex items-center gap-1.5 shadow-md">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>
                      {isRegular
                        ? `Hoolka Xafladaha #${hall.number}`
                        : `Hoolka Arooska #${hall.number}`}
                    </span>
                  </div>

                  {/* Booking Status Badge */}
                  <div className="absolute top-3 right-3">
                    {hall.isBooked ? (
                      <span className="px-3 py-1 rounded-full bg-red-500/90 text-white font-black text-[11px] shadow-md backdrop-blur-md flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>Ballansan ({hall.bookingDate || 'Booked'})</span>
                      </span>
                    ) : (
                      <span className="px-3 py-1 rounded-full bg-emerald-500/90 text-stone-950 font-black text-[11px] shadow-md backdrop-blur-md flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-stone-950" />
                        <span>Diyaar ah (Available)</span>
                      </span>
                    )}
                  </div>

                  {/* Price Tag Overlay */}
                  <div className="absolute bottom-3 right-3 bg-amber-500 text-stone-950 font-black text-sm px-3.5 py-1.5 rounded-xl shadow-lg font-mono">
                    ${hall.pricePerEvent}
                    <span className="text-[10px] font-bold block -mt-0.5">/ Munaasabadda</span>
                  </div>

                  {/* Capacity Pill */}
                  <div className="absolute bottom-3 left-3 bg-stone-950/85 backdrop-blur-md text-stone-200 text-xs font-bold px-3 py-1 rounded-xl border border-stone-800 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-amber-400" />
                    <span>{hall.capacityGuests} Marti</span>
                  </div>
                </div>

                {/* Details Section */}
                <div className="p-5 space-y-4">
                  <div>
                    <h3 className="font-extrabold text-stone-100 text-lg group-hover:text-amber-300 transition-colors leading-snug">
                      {hall.name}
                    </h3>
                    <p className="text-xs text-amber-400/90 font-medium mt-1">
                      {hall.theme}
                    </p>
                    <p className="text-xs text-stone-400 mt-2 line-clamp-2 leading-relaxed">
                      {hall.description}
                    </p>
                  </div>

                  {/* Key Amenities */}
                  <div className="space-y-1.5 pt-2 border-t border-stone-800/80">
                    <span className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">
                      Adeegyada Laguugu Diyaariyay:
                    </span>
                    <div className="grid grid-cols-1 gap-1 text-[11px] text-stone-300">
                      {hall.amenities.slice(0, 3).map((amenity, idx) => (
                        <span key={idx} className="flex items-center gap-1.5 truncate">
                          <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <span className="truncate">{amenity}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="p-5 pt-0 border-t border-stone-800/80 flex items-center justify-between gap-2">
                {isAdmin && onEditWeddingHall && (
                  <button
                    type="button"
                    onClick={() => onEditWeddingHall(hall)}
                    className="p-2.5 min-h-[44px] rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-amber-300 border border-stone-800 hover:border-amber-500/40 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
                    title="Super Admin: Wax ka beddel hoolka arooska"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-amber-400" />
                    <span className="hidden sm:inline">Tafatir</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onBookWeddingHall(hall, eventCategory)}
                  className="flex-1 min-h-[44px] py-3 px-4 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:brightness-110 text-stone-950 font-black text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                >
                  {isRegular ? (
                    <PartyPopper className="w-4 h-4 text-stone-950" />
                  ) : (
                    <Heart className="w-4 h-4 fill-stone-950" />
                  )}
                  <span>
                    {isRegular
                      ? 'Boos Qabso (Xaflad Caadi ah 🎉)'
                      : 'Boos Qabso (Book Wedding Hall 💍)'}
                  </span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filteredHalls.length === 0 && (
        <div className="text-center py-16 glass-panel rounded-3xl border border-stone-800 space-y-3">
          <Sparkles className="w-10 h-10 text-stone-600 mx-auto" />
          <h3 className="text-lg font-bold text-stone-200">Wax hool aroos ah lama helin</h3>
          <p className="text-xs text-stone-400">Fadlan hubi raadintaada ama dooro xaddiga martida kale.</p>
        </div>
      )}
    </div>
  );
};
