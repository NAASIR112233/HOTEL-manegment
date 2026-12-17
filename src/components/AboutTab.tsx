import React from 'react';
import { 
  UtensilsCrossed, 
  ChefHat, 
  Sparkles, 
  Clock, 
  Flame, 
  CheckCircle2, 
  Award, 
  Coffee, 
  ArrowRight,
  ShieldCheck,
  PhoneCall
} from 'lucide-react';
import { TabType } from '../types';

interface AboutTabProps {
  onNavigateToMenu?: () => void;
  setActiveTab?: (tab: TabType) => void;
}

export const AboutTab: React.FC<AboutTabProps> = ({
  onNavigateToMenu,
  setActiveTab
}) => {
  const handleGoToMenu = () => {
    if (onNavigateToMenu) {
      onNavigateToMenu();
    } else if (setActiveTab) {
      setActiveTab('menu');
    }
  };

  const handleGoToDelivery = () => {
    if (setActiveTab) {
      setActiveTab('delivery');
    }
  };
  return (
    <div className="space-y-12 animate-in fade-in duration-500 max-w-5xl mx-auto pb-8">
      {/* Header Banner */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold uppercase tracking-wider">
          <ChefHat className="w-4 h-4 text-amber-400" />
          <span>Our Culinary Craft & Dining Experience</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-stone-100 tracking-tight">
          About Our <span className="gold-gradient-text">Restaurant & Menu</span>
        </h1>
        <p className="text-stone-300 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
          At Hotel Restaurant, our passion is serving memorable culinary experiences. We blend authentic Somali heritage recipes with world-class international gourmet dishes.
        </p>
      </div>

      {/* Menu Pillars Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Pillar 1 */}
        <div className="glass-panel p-6 rounded-3xl border border-stone-800 space-y-4 hover:border-amber-500/40 transition-all">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/40">
            <Flame className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-extrabold text-stone-100">
            Somali Heritage & Slow-Roasted Meats
          </h3>
          <p className="text-stone-400 text-xs leading-relaxed">
            Our signature spiced basmati rice, tender roasted goat, slow-simmered Muqmad (Oodkac), and fresh camel milk are crafted honoring time-tested Somali cooking traditions.
          </p>
          <div className="pt-2 text-amber-400 text-xs font-bold flex items-center gap-1">
            <CheckCircle2 className="w-4 h-4" /> 100% Halal & Fresh Daily
          </div>
        </div>

        {/* Pillar 2 */}
        <div className="glass-panel p-6 rounded-3xl border border-stone-800 space-y-4 hover:border-amber-500/40 transition-all">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/40">
            <UtensilsCrossed className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-extrabold text-stone-100">
            Ocean Fresh Seafood & International Mains
          </h3>
          <p className="text-stone-400 text-xs leading-relaxed">
            From daily-caught Lido Beach Kingfish to hand-tossed artisan supreme pizzas, flame-grilled sirloin steaks, and fresh pasta cooked to al-dente perfection.
          </p>
          <div className="pt-2 text-amber-400 text-xs font-bold flex items-center gap-1">
            <CheckCircle2 className="w-4 h-4" /> Fresh Lido Coast Catch
          </div>
        </div>

        {/* Pillar 3 */}
        <div className="glass-panel p-6 rounded-3xl border border-stone-800 space-y-4 hover:border-amber-500/40 transition-all">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/40">
            <Coffee className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-extrabold text-stone-100">
            Cardamom Spiced Teas & Artisanal Sweets
          </h3>
          <p className="text-stone-400 text-xs leading-relaxed">
            Unwind with our signature spiced milk tea (Shaah Cadays), organic tropical fruit smoothies, Turkish honey baklava, and warm chocolate lava cakes.
          </p>
          <div className="pt-2 text-amber-400 text-xs font-bold flex items-center gap-1">
            <CheckCircle2 className="w-4 h-4" /> Premium Spices & Teas
          </div>
        </div>
      </div>

      {/* Kitchen & Service Standards */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-amber-500/30">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <span className="text-xs uppercase font-extrabold text-amber-400 tracking-wider">
              Service Guarantees
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-100">
              Freshly Prepared On Demand, Served 24/7
            </h2>
            <p className="text-stone-300 text-xs sm:text-sm leading-relaxed">
              Every dish on our menu is prepared fresh upon order by our master chefs. Whether you dine in our 20 Dining Halls, order room service to your Apartment (Floors 1-10), or order Express Home Delivery, we guarantee piping hot delivery in 20-30 minutes.
            </p>
            <div className="space-y-2 pt-2 text-xs text-stone-300">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                <span>Strict hygiene and kitchen safety standards</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-400" />
                <span>Fast preparation times (under 20 minutes)</span>
              </div>
              <div className="flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-amber-400" />
                <span>Direct table, room & WhatsApp customer support</span>
              </div>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row flex-wrap gap-3">
              <button
                id="about-view-menu-btn"
                onClick={handleGoToMenu}
                className="w-full sm:w-auto min-h-[44px] px-6 py-3 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-stone-950 font-black rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
              >
                <UtensilsCrossed className="w-4 h-4" />
                <span>Explore Full Food & Drinks Menu</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={handleGoToDelivery}
                className="w-full sm:w-auto min-h-[44px] px-6 py-3 bg-stone-900 hover:bg-stone-800 text-amber-300 font-bold rounded-xl border border-stone-700 text-xs flex items-center justify-center transition-all cursor-pointer"
              >
                Order Fast Delivery
              </button>
            </div>
          </div>

          <div className="relative rounded-2xl overflow-hidden aspect-[4/3] border border-amber-500/20 shadow-2xl">
            <img
              src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1000&q=80"
              alt="Restaurant kitchen and dining"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-transparent to-transparent flex items-end p-6">
              <div>
                <p className="text-amber-400 font-extrabold text-xs uppercase">Chef's Masterclass</p>
                <h4 className="text-stone-100 font-black text-lg">Finest Ingredients, Exceptional Flavor</h4>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
