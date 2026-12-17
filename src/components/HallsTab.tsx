import React, { useState } from 'react';
import { Hall } from '../types';
import { 
  Armchair, 
  ArrowLeft, 
  Utensils, 
  Sparkles, 
  DoorOpen,
  Edit3,
  DollarSign
} from 'lucide-react';

interface HallsTabProps {
  halls: Hall[];
  onOrderFromChair: (hallNumber: number, chairNumber: number) => void;
  isAdmin?: boolean;
  onEditHall?: (hall: Hall) => void;
}

export const HallsTab: React.FC<HallsTabProps> = ({
  halls,
  onOrderFromChair,
  isAdmin = false,
  onEditHall
}) => {
  const [selectedHallNumber, setSelectedHallNumber] = useState<number | null>(null);

  const selectedHall = halls.find(h => h.number === selectedHallNumber);

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-8">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-800 pb-6">
        <div>
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider mb-1">
            <DoorOpen className="w-4 h-4" />
            <span>Restaurant Dining Halls & Seating</span>
          </div>
          <h1 className="text-3xl font-extrabold text-stone-100">
            Dining Halls
          </h1>
          <p className="text-stone-400 text-xs sm:text-sm mt-1">
            Our restaurant features spacious themed dining halls with comfortable reserved tables for direct in-hall digital table ordering.
          </p>
        </div>

        {/* Aggregate Stats */}
        <div className="flex items-center gap-3 bg-stone-900/90 border border-stone-800 px-4 py-2 rounded-2xl self-start md:self-auto">
          <div>
            <p className="text-[10px] text-stone-400 font-bold uppercase">Dining Halls</p>
            <p className="text-sm font-black text-amber-400">VIP Lounges</p>
          </div>
          <div className="h-7 w-px bg-stone-800"></div>
          <div>
            <p className="text-[10px] text-stone-400 font-bold uppercase">Experience</p>
            <p className="text-sm font-black text-amber-400">Fine Dining</p>
          </div>
        </div>
      </div>

      {/* Conditional View: Halls Grid OR Single Hall Tables View */}
      {!selectedHall ? (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-stone-200 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Select a Dining Hall:</span>
            </h2>
            <span className="text-xs text-stone-400">Click any hall to view tables and order</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {halls.map((hall) => {
              const occupiedCount = hall.chairs.filter(c => c.isOccupied).length;
              const freeCount = hall.chairs.length - occupiedCount;

              return (
                <div
                  key={hall.number}
                  id={`hall-card-${hall.number}`}
                  onClick={() => setSelectedHallNumber(hall.number)}
                  className="glass-panel glass-panel-hover rounded-2xl overflow-hidden cursor-pointer group flex flex-col justify-between border border-stone-800"
                >
                  <div>
                    <div className="relative h-40 overflow-hidden">
                      <img
                        src={hall.image}
                        alt={hall.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                      <div className="absolute top-2.5 left-2.5 bg-stone-950/85 backdrop-blur-md text-amber-400 font-bold text-xs px-2.5 py-1 rounded-lg border border-amber-500/30 flex items-center gap-1">
                        <DoorOpen className="w-3.5 h-3.5" />
                        <span>Dining Hall</span>
                      </div>
                      <div className="absolute bottom-2.5 right-2.5 bg-stone-950/80 backdrop-blur-md text-[11px] font-bold px-2 py-0.5 rounded-md text-stone-300">
                        Reserved Tables
                      </div>
                    </div>

                    <div className="p-4 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-extrabold text-stone-100 text-sm group-hover:text-amber-300 transition-colors">
                          {hall.name}
                        </h3>
                        {isAdmin && onEditHall && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onEditHall(hall);
                            }}
                            className="p-1 rounded-lg bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-amber-300 border border-stone-800 transition-all cursor-pointer shrink-0"
                            title="Super Admin: Wax ka beddel hoolka"
                          >
                            <Edit3 className="w-3 h-3 text-amber-400" />
                          </button>
                        )}
                      </div>
                      <p className="text-[11px] text-stone-400">
                        Theme: {hall.theme}
                      </p>
                      <div className="flex items-center justify-between text-xs pt-1">
                        <span className="text-[10px] text-stone-400 uppercase font-semibold">Boos-celinta:</span>
                        <span className="text-amber-400 font-bold font-mono">${hall.price ?? 75}</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 pt-0 border-t border-stone-800/80 flex items-center justify-between text-xs">
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                      {freeCount} Tables Available
                    </span>
                    <span className="text-amber-400 font-bold group-hover:underline">
                      Enter Hall &rarr;
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Single Selected Hall View with Chairs */
        <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6 border border-amber-500/30 animate-in zoom-in-95 duration-300">
          {/* Hall Header & Return button */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-800 pb-5">
            <div className="flex items-center space-x-3">
              <button
                id="back-to-halls-btn"
                onClick={() => setSelectedHallNumber(null)}
                className="p-2.5 bg-stone-900 hover:bg-stone-800 text-amber-400 rounded-xl border border-stone-700 transition-all flex items-center gap-1.5 text-xs font-bold cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to All Dining Halls</span>
              </button>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-extrabold text-stone-100">
                    {selectedHall.name}
                  </h2>
                  {isAdmin && onEditHall && (
                    <button
                      type="button"
                      onClick={() => onEditHall(selectedHall)}
                      className="px-2.5 py-1 rounded-lg bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-amber-300 border border-stone-800 text-xs font-bold flex items-center gap-1 transition-all cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3 text-amber-400" />
                      <span>Tafatir Hoolka</span>
                    </button>
                  )}
                </div>
                <p className="text-xs text-amber-400 font-medium">
                  Dining Ambience: {selectedHall.theme} • Qiimaha: ${selectedHall.price ?? 75}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs bg-stone-900 px-4 py-2 rounded-xl border border-stone-800 self-start sm:self-auto">
              <span className="flex items-center gap-1 text-emerald-400 font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span> Available
              </span>
              <span className="text-stone-600">•</span>
              <span className="flex items-center gap-1 text-red-400 font-bold">
                <span className="w-2 h-2 rounded-full bg-red-400"></span> Seated
              </span>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-stone-300">
            Select your table / chair number below to order food directly to your seat:
          </p>

          {/* 10 Chairs Interactive Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4">
            {selectedHall.chairs.map((chair) => (
              <div
                key={chair.number}
                id={`chair-card-${selectedHall.number}-${chair.number}`}
                className={`p-4 sm:p-5 rounded-2xl border transition-all text-center space-y-3 flex flex-col justify-between ${
                  chair.isOccupied
                    ? 'bg-stone-900/50 border-stone-800 opacity-90'
                    : 'bg-stone-900/90 border-stone-800 hover:border-amber-500/60 shadow-lg'
                }`}
              >
                <div className="space-y-2">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center mx-auto text-lg font-black ${
                      chair.isOccupied
                        ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                        : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    }`}
                  >
                    <Armchair className="w-6 h-6" />
                  </div>

                  <div>
                    <h4 className="font-extrabold text-stone-100 text-sm">
                      Table / Seat #{chair.number}
                    </h4>
                    <span
                      className={`text-[10px] font-bold block mt-0.5 ${
                        chair.isOccupied ? 'text-red-400' : 'text-emerald-400'
                      }`}
                    >
                      {chair.isOccupied ? 'Currently Seated' : 'Available'}
                    </span>
                  </div>
                </div>

                <button
                  id={`order-chair-btn-${selectedHall.number}-${chair.number}`}
                  onClick={() => onOrderFromChair(selectedHall.number, chair.number)}
                  className={`w-full min-h-[44px] py-2 px-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1 cursor-pointer ${
                    chair.isOccupied
                      ? 'bg-stone-800 hover:bg-amber-500 hover:text-stone-950 text-stone-300'
                      : 'bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 text-stone-950 shadow-md shadow-amber-500/20'
                  }`}
                >
                  <Utensils className="w-3.5 h-3.5" />
                  <span>Order to Table</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
