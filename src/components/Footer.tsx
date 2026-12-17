import React, { useState } from 'react';
import { TabType, ContactInfo } from '../types';
import { INITIAL_CONTACT_INFO } from '../data/hotelData';
import { EditContactModal } from './EditContactModal';
import { 
  Building2, 
  Utensils, 
  Truck, 
  PhoneCall, 
  MapPin, 
  Mail, 
  ShieldCheck, 
  Sparkles,
  ArrowUp,
  Lock,
  Edit3
} from 'lucide-react';

interface FooterProps {
  setActiveTab: (tab: TabType) => void;
  isAdmin?: boolean;
  onOpenAdminLogin?: () => void;
  contactInfo?: ContactInfo;
  onUpdateContactInfo?: (updatedData: Partial<ContactInfo>) => void;
}

export const Footer: React.FC<FooterProps> = ({ 
  setActiveTab, 
  isAdmin = false, 
  onOpenAdminLogin,
  contactInfo = INITIAL_CONTACT_INFO,
  onUpdateContactInfo
}) => {
  const [isEditContactModalOpen, setIsEditContactModalOpen] = useState(false);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-stone-950 border-t border-amber-500/20 text-stone-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Col 1: Brand & Bio */}
          <div className="space-y-4">
            <div className="flex items-center space-x-3 cursor-pointer" onClick={() => { setActiveTab('home'); scrollToTop(); }}>
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-600 flex items-center justify-center shadow-lg shadow-amber-500/20 text-stone-950 font-black text-xl">
                HR
              </div>
              <div>
                <span className="text-xl font-black tracking-wider gold-gradient-text">
                  HOTEL RESTAURANT
                </span>
              </div>
            </div>

            <p className="text-xs text-stone-400 leading-relaxed">
              Hotel Restaurant offers accommodations across luxury apartments, themed dining halls, an exquisite food & drinks menu, and express 24/7 delivery.
            </p>

            <div className="flex items-center gap-2 text-xs text-amber-400 font-semibold pt-1">
              <ShieldCheck className="w-4 h-4" />
              <span>Premium Quality Hospitality & 24/7 Service</span>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-amber-400">
              Quick Navigation
            </h4>
            <ul className="space-y-2 text-xs text-stone-400">
              <li>
                <button
                  onClick={() => { setActiveTab('home'); scrollToTop(); }}
                  className="hover:text-amber-300 transition-colors flex items-center gap-1.5"
                >
                  <span>Home</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => { setActiveTab('about'); scrollToTop(); }}
                  className="hover:text-amber-300 transition-colors flex items-center gap-1.5"
                >
                  <span>About Us & Culinary Craft</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => { setActiveTab('menu'); scrollToTop(); }}
                  className="hover:text-amber-300 transition-colors flex items-center gap-1.5"
                >
                  <span>Food & Drinks Menu</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => { setActiveTab('apartment'); scrollToTop(); }}
                  className="hover:text-amber-300 transition-colors flex items-center gap-1.5"
                >
                  <span>Hotel Apartments</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => { setActiveTab('halls'); scrollToTop(); }}
                  className="hover:text-amber-300 transition-colors flex items-center gap-1.5"
                >
                  <span>Dining Halls</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => { setActiveTab('delivery'); scrollToTop(); }}
                  className="hover:text-amber-300 transition-colors flex items-center gap-1.5"
                >
                  <span>Express Delivery</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Services & Departments */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-amber-400">
              Accommodations & Dining
            </h4>
            <ul className="space-y-2 text-xs text-stone-400">
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                <span>VIP Penthouse & Ocean View Suites</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                <span>VIP Dining Halls & Reserved Tables</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                <span>Traditional & Modern Cuisine Platter</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                <span>Corporate Events & Family Gatherings</span>
              </li>
              <li>
                {isAdmin ? (
                  <button
                    onClick={() => { setActiveTab('waiter'); scrollToTop(); }}
                    className="text-amber-300 font-bold hover:underline flex items-center gap-1.5 mt-2 text-xs cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Orders & Waiter (Admin Dashboard) &rarr;</span>
                  </button>
                ) : (
                  <button
                    onClick={onOpenAdminLogin}
                    className="text-stone-400 hover:text-amber-300 transition-colors flex items-center gap-1.5 mt-2 text-xs cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5 text-amber-400" />
                    <span>Galitaanka Maamulka (Staff Portal)</span>
                  </button>
                )}
              </li>
            </ul>
          </div>

          {/* Col 4: Direct Contacts */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-black uppercase tracking-wider text-amber-400">
                Contact & Location
              </h4>
              {isAdmin && (
                <button
                  id="edit-footer-contact-btn"
                  onClick={() => setIsEditContactModalOpen(true)}
                  className="px-2 py-0.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/40 text-[10px] font-black flex items-center gap-1 transition-all cursor-pointer shadow-sm hover:scale-105 active:scale-95"
                  title="Wax ka beddel cinwaanka, taleefanka iyo email-ka"
                >
                  <Edit3 className="w-3 h-3 text-amber-400" />
                  <span>Wax Ka Beddel</span>
                </button>
              )}
            </div>

            <div 
              onClick={() => {
                if (isAdmin) setIsEditContactModalOpen(true);
              }}
              className={`space-y-2.5 text-xs text-stone-400 transition-all ${
                isAdmin 
                  ? 'cursor-pointer p-2 -mx-2 rounded-xl hover:bg-stone-900/80 hover:border-amber-500/30 border border-transparent' 
                  : ''
              }`}
              title={isAdmin ? "Guji si aad wax uga beddesho (Super Admin)" : undefined}
            >
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span className="leading-relaxed text-stone-300">{contactInfo.address}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <PhoneCall className="w-4 h-4 text-amber-400 shrink-0" />
                <span className="font-bold text-stone-200">{contactInfo.phone}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                <span className="text-stone-300">{contactInfo.email}</span>
              </div>
            </div>

            <button
              onClick={scrollToTop}
              className="mt-3 w-full py-2 bg-stone-900 hover:bg-stone-800 text-stone-300 rounded-xl border border-stone-800 hover:border-amber-500/40 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ArrowUp className="w-3.5 h-3.5 text-amber-400" />
              <span>Back to Top</span>
            </button>
          </div>
        </div>

        {/* Edit Contact & Location Modal */}
        {onUpdateContactInfo && (
          <EditContactModal
            isOpen={isEditContactModalOpen}
            onClose={() => setIsEditContactModalOpen(false)}
            contactInfo={contactInfo}
            onSave={onUpdateContactInfo}
          />
        )}

        {/* Bottom copyright */}
        <div className="mt-12 pt-6 border-t border-stone-900 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-500">
          <div className="flex items-center space-x-2">
            <span className="font-extrabold text-amber-400">HOTEL RESTAURANT</span>
            <span>&copy; {new Date().getFullYear()} All Rights Reserved.</span>
          </div>
          <p className="flex items-center gap-1 text-[11px]">
            <span>Dedicated to world-class hospitality and dining</span>
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          </p>
        </div>
      </div>
    </footer>
  );
};
