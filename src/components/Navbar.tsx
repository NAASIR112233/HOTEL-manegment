import React, { useState, useRef, useEffect } from 'react';
import { TabType, CartItem } from '../types';
import { 
  Building2, 
  UtensilsCrossed, 
  Truck, 
  Home, 
  ShoppingBag, 
  Info, 
  UserCheck, 
  DoorOpen,
  Lock,
  LogOut,
  ShieldCheck,
  Sparkles,
  Menu,
  X,
  ChevronDown,
  Heart,
  PartyPopper,
  Check
} from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

interface NavbarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  cartItems?: CartItem[];
  cartCount?: number;
  openCart?: () => void;
  setIsCartOpen?: (open: boolean) => void;
  newOrdersCount?: number;
  pendingOrdersCount?: number;
  activeWaiter?: any;
  isAdmin?: boolean;
  isSuperAdmin?: boolean;
  onOpenAdminLogin?: () => void;
  onAdminLogout?: () => void;
  selectedWeddingCategory?: 'wedding' | 'regular';
  onSelectWeddingCategory?: (category: 'wedding' | 'regular') => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  cartItems = [],
  cartCount,
  openCart,
  setIsCartOpen,
  newOrdersCount,
  pendingOrdersCount,
  isAdmin = false,
  isSuperAdmin = false,
  onOpenAdminLogin,
  onAdminLogout,
  selectedWeddingCategory = 'wedding',
  onSelectWeddingCategory
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isWeddingDropdownOpen, setIsWeddingDropdownOpen] = useState(false);
  const [isMobileWeddingDropdownOpen, setIsMobileWeddingDropdownOpen] = useState(false);
  const weddingDropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        weddingDropdownRef.current &&
        !weddingDropdownRef.current.contains(event.target as Node)
      ) {
        setIsWeddingDropdownOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsWeddingDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const computedCount = cartCount !== undefined 
    ? cartCount 
    : (cartItems?.reduce((sum, item) => sum + item.qty, 0) || 0);

  const ordersBadge = pendingOrdersCount !== undefined ? pendingOrdersCount : (newOrdersCount || 0);

  const handleOpenCart = () => {
    setIsMobileMenuOpen(false);
    setIsWeddingDropdownOpen(false);
    if (openCart) {
      openCart();
    } else if (setIsCartOpen) {
      setIsCartOpen(true);
    }
  };

  const handleSelectTab = (tabId: TabType) => {
    setActiveTab(tabId);
    setIsMobileMenuOpen(false);
    setIsWeddingDropdownOpen(false);
    setIsMobileWeddingDropdownOpen(false);
  };

  const handleSelectWeddingOption = (category: 'wedding' | 'regular') => {
    if (onSelectWeddingCategory) {
      onSelectWeddingCategory(category);
    }
    setActiveTab('wedding');
    setIsWeddingDropdownOpen(false);
    setIsMobileWeddingDropdownOpen(false);
    setIsMobileMenuOpen(false);
  };

  // Base navigation items visible to regular users on desktop
  const baseNavItems: { id: TabType; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'home', label: 'Home', icon: <Home className="w-4 h-4" /> },
    { id: 'menu', label: 'Menu', icon: <UtensilsCrossed className="w-4 h-4" /> },
    { id: 'apartment', label: 'Apartments', icon: <Building2 className="w-4 h-4" /> },
    { id: 'halls', label: 'Dining Halls', icon: <DoorOpen className="w-4 h-4" /> },
    { id: 'wedding', label: 'Wedding Halls', icon: <Sparkles className="w-4 h-4 text-amber-300" /> },
    { id: 'delivery', label: 'Delivery', icon: <Truck className="w-4 h-4" /> },
    { id: 'about', label: 'About Us', icon: <Info className="w-4 h-4" /> },
  ];

  // Mobile navigation ALWAYS includes all 8 sections:
  // Home, Menu, Apartments, Dining Halls, Wedding Halls, Delivery, About Us, Orders & Waiter
  const mobileNavItems: { id: TabType; label: string; icon: React.ReactNode; badge?: number }[] = [
    ...baseNavItems,
    { 
      id: 'waiter' as TabType, 
      label: 'Orders & Waiter', 
      icon: <UserCheck className="w-4 h-4" />, 
      badge: ordersBadge 
    }
  ];

  // If Admin is logged in, append the Orders & Waiter administrative portal on desktop
  const navItems = isAdmin
    ? mobileNavItems
    : baseNavItems;

  return (
    <header className="sticky top-0 z-40 bg-stone-950/95 backdrop-blur-xl border-b border-amber-500/20 shadow-xl shadow-black/40">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 w-full gap-2">
          {/* Logo & Hotel Brand */}
          <div 
            id="brand-logo-btn"
            onClick={() => handleSelectTab('home')}
            className="flex items-center gap-2.5 cursor-pointer group select-none shrink-0"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-amber-500 via-amber-400 to-yellow-300 p-0.5 shadow-md shadow-amber-500/20 group-hover:scale-105 transition-transform duration-300">
              <div className="w-full h-full bg-stone-950 rounded-[10px] flex items-center justify-center">
                <Building2 className="w-5 h-5 text-amber-400 group-hover:rotate-6 transition-transform" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm sm:text-base font-black tracking-tight text-stone-100 group-hover:text-amber-400 transition-colors">
                  HOTEL RESTAURANT
                </span>
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                </span>
              </div>
              <span className="text-[9px] uppercase tracking-wider text-amber-400/80 font-bold block -mt-0.5">
                Luxury Living & Dining
              </span>
            </div>
          </div>

          {/* Desktop Nav Items (lg and up) */}
          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 bg-stone-900/85 p-1 rounded-xl border border-stone-800/90 shadow-inner">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              const isWaitersTab = item.id === 'waiter';
              const isWeddingTab = item.id === 'wedding';

              if (isWeddingTab) {
                return (
                  <div key={item.id} ref={weddingDropdownRef} className="relative">
                    <button
                      id={`nav-item-${item.id}`}
                      type="button"
                      onClick={() => setIsWeddingDropdownOpen((prev) => !prev)}
                      aria-expanded={isWeddingDropdownOpen}
                      aria-haspopup="menu"
                      className={`relative h-9 px-2.5 xl:px-3 rounded-lg text-xs font-bold transition-all duration-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap min-w-0 ${
                        isActive
                          ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-stone-950 shadow-md shadow-amber-500/25 font-black'
                          : 'text-stone-300 hover:text-amber-400 hover:bg-stone-800/80'
                      }`}
                    >
                      <span className={isActive ? 'text-stone-950' : 'text-amber-400'}>
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          isWeddingDropdownOpen ? 'rotate-180' : ''
                        } ${isActive ? 'text-stone-950' : 'text-amber-400'}`}
                      />
                    </button>

                    {isWeddingDropdownOpen && (
                      <div
                        role="menu"
                        className="absolute left-0 top-full mt-2.5 w-80 rounded-2xl bg-stone-950/98 backdrop-blur-2xl border border-amber-500/40 shadow-2xl shadow-black/80 p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200"
                      >
                        <div className="px-3 py-1.5 mb-1 border-b border-stone-800/90 flex items-center justify-between">
                          <span className="text-[10px] font-black uppercase tracking-wider text-amber-400/90">
                            Dooro Qeybta Hoolalka
                          </span>
                          <span className="text-[10px] text-stone-500 font-semibold">2 Qeybood</span>
                        </div>

                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => handleSelectWeddingOption('wedding')}
                          className={`w-full text-left p-2.5 rounded-xl flex items-center justify-between gap-3 transition-all cursor-pointer group ${
                            isActive && selectedWeddingCategory === 'wedding'
                              ? 'bg-amber-500/15 border border-amber-500/50 text-amber-300'
                              : 'hover:bg-stone-900 border border-transparent text-stone-200'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0 group-hover:scale-105 transition-transform">
                              <Heart className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-black text-stone-100 group-hover:text-amber-300 transition-colors">
                                Hoolka Arooska 💍
                              </div>
                              <div className="text-[11px] text-stone-400 truncate">
                                Aroosyada &amp; Munaasabadaha Boqortooyada
                              </div>
                            </div>
                          </div>
                          {isActive && selectedWeddingCategory === 'wedding' && (
                            <Check className="w-4 h-4 text-amber-400 shrink-0" />
                          )}
                        </button>

                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => handleSelectWeddingOption('regular')}
                          className={`w-full text-left p-2.5 mt-1 rounded-xl flex items-center justify-between gap-3 transition-all cursor-pointer group ${
                            isActive && selectedWeddingCategory === 'regular'
                              ? 'bg-amber-500/15 border border-amber-500/50 text-amber-300'
                              : 'hover:bg-stone-900 border border-transparent text-stone-200'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0 group-hover:scale-105 transition-transform">
                              <PartyPopper className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-black text-stone-100 group-hover:text-amber-300 transition-colors">
                                Hoolka Xafladaha Caadiga ah 🎉
                              </div>
                              <div className="text-[11px] text-stone-400 truncate">
                                Xafladaha aan Arooska Ahayn (Dhalasho, Qoys, Shir)
                              </div>
                            </div>
                          </div>
                          {isActive && selectedWeddingCategory === 'regular' && (
                            <Check className="w-4 h-4 text-amber-400 shrink-0" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <button
                  key={item.id}
                  id={`nav-item-${item.id}`}
                  onClick={() => handleSelectTab(item.id)}
                  className={`relative h-9 px-2.5 xl:px-3 rounded-lg text-xs font-bold transition-all duration-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap min-w-0 ${
                    isActive
                      ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-stone-950 shadow-md shadow-amber-500/25 font-black'
                      : 'text-stone-300 hover:text-amber-400 hover:bg-stone-800/80'
                  }`}
                >
                  <span className={isActive ? 'text-stone-950' : 'text-amber-400'}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                  {isWaitersTab && (
                    <span className={`text-[9px] font-black px-1.5 py-0.5 rounded uppercase ${
                      isActive 
                        ? 'bg-stone-950 text-amber-400' 
                        : 'bg-amber-400/20 text-amber-300 border border-amber-400/40'
                    }`}>
                      Admin
                    </span>
                  )}
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="h-4 min-w-[16px] px-1 flex items-center justify-center bg-red-500 text-white text-[9px] font-black rounded-full animate-pulse ml-0.5">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Action: Cart Button, Desktop Admin Buttons & Mobile Hamburger Button */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Cart Drawer Toggle */}
            <button
              id="cart-drawer-toggle"
              onClick={handleOpenCart}
              className="relative min-h-[44px] px-3 sm:px-3.5 rounded-xl bg-stone-900/90 border border-amber-500/30 hover:border-amber-400 text-amber-400 hover:text-amber-300 font-bold text-xs flex items-center gap-2 shadow-md hover:bg-stone-800 transition-all cursor-pointer group"
            >
              <ShoppingBag className="w-5 h-5 text-amber-400 group-hover:rotate-12 transition-transform shrink-0" />
              <span className="hidden sm:inline">Order Cart</span>
              {computedCount > 0 ? (
                <span className="h-5 min-w-[20px] px-1.5 flex items-center justify-center bg-gradient-to-r from-amber-500 to-yellow-400 text-stone-950 font-black text-[11px] rounded-full shadow-md">
                  {computedCount}
                </span>
              ) : (
                <span className="h-5 min-w-[20px] px-1.5 hidden sm:flex items-center justify-center bg-stone-800 text-stone-400 text-[10px] font-bold rounded-full">
                  0
                </span>
              )}
            </button>

            {/* Desktop Install App CTA (Only shows when installable or on iOS Safari) */}
            <div className="hidden lg:flex items-center">
              <PWAInstallButton />
            </div>

            {/* Desktop Admin Authentication (lg and up) */}
            <div className="hidden lg:flex items-center gap-1.5 sm:gap-2">
              {isAdmin ? (
                <>
                  <button 
                    id="admin-status-badge"
                    onClick={() => handleSelectTab('waiter')}
                    className={`min-h-[44px] px-2.5 sm:px-3 rounded-xl border text-xs font-bold cursor-pointer transition-all flex items-center gap-1.5 ${
                      isSuperAdmin
                        ? 'bg-amber-500/15 border-amber-500/40 text-amber-300 hover:bg-amber-500/25 shadow-sm shadow-amber-500/10'
                        : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
                    }`}
                    title={isSuperAdmin ? "Ahmed Nuur Cali (Super Admin 👑) is Active" : "Shaqaale (Staff) is Active - Dalab Aqbalid Kaliya"}
                  >
                    {isSuperAdmin ? (
                      <>
                        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                        <span className="font-black">Ahmed (Super Admin 👑)</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4 text-emerald-400" />
                        <span>Shaqaale (Staff)</span>
                      </>
                    )}
                  </button>
                  <button
                    id="admin-logout-btn"
                    onClick={onAdminLogout}
                    className="min-h-[44px] px-2.5 sm:px-3 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                    title="Ka bax Maamulka / Logout Admin"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Ka bax</span>
                  </button>
                </>
              ) : (
                <button
                  id="admin-login-nav-btn"
                  onClick={onOpenAdminLogin}
                  className="min-h-[44px] px-3.5 rounded-xl bg-stone-900/90 hover:bg-stone-800 border border-stone-700 hover:border-amber-500/40 text-stone-300 hover:text-amber-400 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                  title="Galitaanka Maamulka (Admin Portal)"
                >
                  <Lock className="w-4 h-4 text-amber-400" />
                  <span>Admin</span>
                </button>
              )}
            </div>

            {/* Mobile / Tablet Hamburger Button (below lg) */}
            <button
              id="mobile-hamburger-btn"
              onClick={() => {
                const nextOpen = !isMobileMenuOpen;
                setIsMobileMenuOpen(nextOpen);
                if (nextOpen && activeTab === 'wedding') {
                  setIsMobileWeddingDropdownOpen(true);
                }
              }}
              className="lg:hidden min-h-[44px] min-w-[44px] px-2.5 rounded-xl bg-stone-900 border border-stone-800 hover:border-amber-500/40 text-amber-400 flex items-center justify-center transition-all cursor-pointer shadow-sm active:scale-95"
              aria-label={isMobileMenuOpen ? "Close Navigation Menu" : "Open Navigation Menu"}
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6 text-amber-400" />
              ) : (
                <Menu className="w-6 h-6 text-amber-400" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Slide-Down Dropdown Menu (below lg) */}
        {isMobileMenuOpen && (
          <>
            {/* Backdrop overlay to close when clicking outside */}
            <div 
              className="fixed inset-0 top-16 bg-stone-950/70 backdrop-blur-sm z-30 lg:hidden"
              onClick={() => setIsMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <div className="relative z-40 lg:hidden py-3.5 border-t border-stone-800/90 bg-stone-950/98 backdrop-blur-2xl animate-in slide-in-from-top-3 duration-250 shadow-2xl">
              <div className="grid grid-cols-2 gap-2 sm:gap-2.5 max-h-[82vh] overflow-y-auto pr-0.5">
                {mobileNavItems.map((item) => {
                  const isActive = activeTab === item.id;
                  const isWaitersTab = item.id === 'waiter';
                  const isWeddingTab = item.id === 'wedding';

                  if (isWeddingTab) {
                    return (
                      <div key={item.id} className="col-span-2 space-y-2">
                        <button
                          id={`mobile-dropdown-nav-${item.id}`}
                          type="button"
                          onClick={() => setIsMobileWeddingDropdownOpen((prev) => !prev)}
                          aria-expanded={isMobileWeddingDropdownOpen}
                          className={`min-h-[46px] px-3 sm:px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all flex items-center justify-between cursor-pointer w-full min-w-0 active:scale-[0.98] ${
                            isActive
                              ? 'bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-stone-950 font-black shadow-lg shadow-amber-500/25 ring-1 ring-amber-300'
                              : 'bg-stone-900/90 text-stone-200 hover:bg-stone-850 hover:text-amber-300 border border-stone-800 hover:border-amber-500/40 shadow-sm'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0 truncate">
                            <span className={`shrink-0 ${isActive ? 'text-stone-950' : 'text-amber-400'}`}>
                              {item.icon}
                            </span>
                            <span className="truncate">{item.label}</span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                              isActive
                                ? 'bg-stone-950/15 text-stone-950'
                                : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                            }`}>
                              2 Qeybood
                            </span>
                            <ChevronDown
                              className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                                isMobileWeddingDropdownOpen ? 'rotate-180' : ''
                              } ${isActive ? 'text-stone-950' : 'text-amber-400'}`}
                            />
                          </div>
                        </button>

                        {isMobileWeddingDropdownOpen && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-2 rounded-2xl bg-stone-900/95 border border-amber-500/35 animate-in fade-in slide-in-from-top-2 duration-200">
                            <button
                              type="button"
                              onClick={() => handleSelectWeddingOption('wedding')}
                              className={`p-3 rounded-xl flex items-center justify-between gap-2.5 text-left transition-all cursor-pointer ${
                                isActive && selectedWeddingCategory === 'wedding'
                                  ? 'bg-amber-500/20 border border-amber-500/50 text-amber-300'
                                  : 'bg-stone-950/70 hover:bg-stone-800 border border-stone-800 text-stone-200'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <Heart className="w-4 h-4 text-amber-400 shrink-0" />
                                <div className="min-w-0">
                                  <div className="text-xs font-black text-stone-100 truncate">
                                    Hoolka Arooska 💍
                                  </div>
                                  <div className="text-[10px] text-stone-400 truncate">
                                    Aroosyada &amp; Munaasabadaha Boqortooyada
                                  </div>
                                </div>
                              </div>
                              {isActive && selectedWeddingCategory === 'wedding' && (
                                <Check className="w-4 h-4 text-amber-400 shrink-0" />
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleSelectWeddingOption('regular')}
                              className={`p-3 rounded-xl flex items-center justify-between gap-2.5 text-left transition-all cursor-pointer ${
                                isActive && selectedWeddingCategory === 'regular'
                                  ? 'bg-amber-500/20 border border-amber-500/50 text-amber-300'
                                  : 'bg-stone-950/70 hover:bg-stone-800 border border-stone-800 text-stone-200'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <PartyPopper className="w-4 h-4 text-amber-400 shrink-0" />
                                <div className="min-w-0">
                                  <div className="text-xs font-black text-stone-100 truncate">
                                    Hoolka Xafladaha Caadiga ah 🎉
                                  </div>
                                  <div className="text-[10px] text-stone-400 truncate">
                                    Xafladaha aan Arooska Ahayn
                                  </div>
                                </div>
                              </div>
                              {isActive && selectedWeddingCategory === 'regular' && (
                                <Check className="w-4 h-4 text-amber-400 shrink-0" />
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  }

                  return (
                    <button
                      key={item.id}
                      id={`mobile-dropdown-nav-${item.id}`}
                      onClick={() => handleSelectTab(item.id)}
                      className={`min-h-[46px] px-3 sm:px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all flex items-center justify-between cursor-pointer w-full min-w-0 active:scale-[0.98] ${
                        isActive
                          ? 'bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-stone-950 font-black shadow-lg shadow-amber-500/25 ring-1 ring-amber-300'
                          : 'bg-stone-900/90 text-stone-200 hover:bg-stone-850 hover:text-amber-300 border border-stone-800 hover:border-amber-500/40 shadow-sm'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0 truncate">
                        <span className={`shrink-0 ${isActive ? 'text-stone-950' : 'text-amber-400'}`}>
                          {item.icon}
                        </span>
                        <span className="truncate">{item.label}</span>
                      </div>

                      <div className="flex items-center gap-1 shrink-0 ml-1">
                        {isWaitersTab && (
                          <span className={`text-[9px] font-black px-1.5 py-0.5 rounded uppercase ${
                            isActive 
                              ? 'bg-stone-950 text-amber-400' 
                              : 'bg-amber-400/20 text-amber-300 border border-amber-400/30'
                          }`}>
                            Admin
                          </span>
                        )}
                        {item.badge !== undefined && item.badge > 0 && (
                          <span className="h-5 min-w-[20px] px-1.5 flex items-center justify-center bg-red-500 text-white text-[10px] font-black rounded-full animate-pulse shadow-sm">
                            {item.badge}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}

                {/* Admin Actions in Mobile Menu - Side-by-Side 2 Columns */}
                <div className="pt-2.5 col-span-2 border-t border-stone-800/80 grid grid-cols-1 min-[360px]:grid-cols-2 gap-2 mt-1">
                  {isAdmin ? (
                    <>
                      <button
                        onClick={() => handleSelectTab('waiter')}
                        className={`min-h-[46px] px-3 py-2 rounded-2xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer w-full min-w-0 shadow-sm transition-all active:scale-[0.98] ${
                          isSuperAdmin
                            ? 'bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300'
                            : 'bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400'
                        }`}
                      >
                        {isSuperAdmin ? (
                          <>
                            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                            <span className="truncate">Ahmed Nuur Cali (Super Admin 👑)</span>
                          </>
                        ) : (
                          <>
                            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                            <span className="truncate">Shaqaale (Staff Active)</span>
                          </>
                        )}
                      </button>

                      {onAdminLogout && (
                        <button
                          onClick={() => {
                            setIsMobileMenuOpen(false);
                            onAdminLogout();
                          }}
                          className="min-h-[46px] px-3 py-2 rounded-2xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-300 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer w-full min-w-0 shadow-sm transition-all active:scale-[0.98]"
                        >
                          <LogOut className="w-4 h-4 shrink-0" />
                          <span className="truncate">Ka bax Maamulka (Logout)</span>
                        </button>
                      )}
                    </>
                  ) : (
                    <button
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        if (onOpenAdminLogin) onOpenAdminLogin();
                      }}
                      className="min-h-[46px] col-span-full px-4 rounded-2xl bg-stone-900 hover:bg-stone-850 border border-stone-700 hover:border-amber-500/50 text-stone-200 hover:text-amber-300 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer w-full shadow-sm transition-all active:scale-[0.98]"
                    >
                      <Lock className="w-4 h-4 text-amber-400" />
                      <span>Galitaanka Maamulka (Admin Portal)</span>
                    </button>
                  )}
                </div>
                <div className="col-span-2">
                  <PWAInstallButton fullWidth />
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </header>
  );
};
