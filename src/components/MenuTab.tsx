import React, { useState } from 'react';
import { MenuItem, MenuCategory } from '../types';
import { 
  Search, 
  Flame, 
  Sparkles, 
  Star, 
  Clock, 
  Plus, 
  Check, 
  UtensilsCrossed
} from 'lucide-react';

interface MenuTabProps {
  menuItems: MenuItem[];
  onAddToCart: (item: MenuItem) => void;
  cartItemCounts: Record<number, number>;
}

export const MenuTab: React.FC<MenuTabProps> = ({
  menuItems,
  onAddToCart,
  cartItemCounts
}) => {
  const [selectedCategory, setSelectedCategory] = useState<MenuCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSpecialsOnly, setShowSpecialsOnly] = useState(false);

  const categories: { id: MenuCategory; label: string; count: number }[] = [
    { id: 'all', label: 'Dhammaan Cuntooyinka', count: menuItems.length },
    { id: 'main', label: 'Qado & Casho (Main)', count: menuItems.filter(i => i.category === 'main').length },
    { id: 'traditional', label: 'Cunto Dhaqameed', count: menuItems.filter(i => i.category === 'traditional').length },
    { id: 'drinks', label: 'Cabitaanno & Shaah', count: menuItems.filter(i => i.category === 'drinks').length },
    { id: 'desserts', label: 'Macaan & Xalwooyin', count: menuItems.filter(i => i.category === 'desserts').length },
  ];

  const filteredItems = menuItems.filter((item) => {
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesSearch = 
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSpecial = !showSpecialsOnly || item.isSpecial;

    return matchesCategory && matchesSearch && matchesSpecial;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-8">
      {/* Header and Search/Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-800 pb-6">
        <div>
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider mb-1">
            <UtensilsCrossed className="w-4 h-4" />
            <span>Hotel Restaurant</span>
          </div>
          <h1 className="text-3xl font-extrabold text-stone-100">
            Menu-ga Cuntooyinka & Cabitaannada
          </h1>
          <p className="text-stone-400 text-xs sm:text-sm mt-1">
            Dooro cuntada aad jeceshahay si looguugu keeno miiskaaga hoolka cuntada, qolkaaga dabaqa ah, ama looguugu gaarsiiyo gurigaaga.
          </p>
        </div>

        {/* Search input & specials filter */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              id="menu-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Raadi cuntooyin, cabitaanno, xalwo..."
              className="w-full bg-stone-900 border border-stone-700/80 rounded-xl pl-9 pr-4 py-2.5 text-xs text-stone-100 placeholder-stone-500 focus:outline-none focus:border-amber-500 transition-all"
            />
          </div>

          <button
            id="filter-specials-btn"
            onClick={() => setShowSpecialsOnly(!showSpecialsOnly)}
            className={`px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 border cursor-pointer ${
              showSpecialsOnly
                ? 'bg-amber-500 text-stone-950 border-amber-400'
                : 'bg-stone-900 text-stone-300 border-stone-700 hover:border-amber-500/50'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Cuntooyinka Gaarka ah (Specials)</span>
          </button>
        </div>
      </div>

      {/* Category Pills Slider */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none" id="menu-category-pills">
        {categories.map((cat) => {
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              id={`cat-pill-${cat.id}`}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
                isActive
                  ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-stone-950 shadow-md shadow-amber-500/20 font-black'
                  : 'bg-stone-900/90 text-stone-300 hover:bg-stone-800 hover:text-amber-400 border border-stone-800'
              }`}
            >
              <span>{cat.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                  isActive ? 'bg-stone-950 text-amber-300' : 'bg-stone-800 text-stone-400'
                }`}
              >
                {cat.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Menu Cards Grid */}
      {filteredItems.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center space-y-4">
          <UtensilsCrossed className="w-12 h-12 text-stone-600 mx-auto" />
          <h3 className="text-lg font-bold text-stone-300">Wax cunto ah oo ku habboon raadintaada lama helin</h3>
          <p className="text-xs text-stone-500 max-w-sm mx-auto">
            Isku day inaad beddesho erayada aad raadinayso ama dooro qayb kale oo menu-ga ah.
          </p>
          <button
            onClick={() => { setSelectedCategory('all'); setSearchQuery(''); setShowSpecialsOnly(false); }}
            className="px-4 py-2 bg-amber-500 text-stone-950 font-bold text-xs rounded-xl cursor-pointer"
          >
            Dib u Bilow Raadinta
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredItems.map((item) => {
            const countInCart = cartItemCounts[item.id] || 0;

            return (
              <div
                key={item.id}
                id={`menu-item-card-${item.id}`}
                className="glass-panel glass-panel-hover rounded-2xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {/* Food Image */}
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover hover:scale-110 transition-transform duration-700"
                    />

                    {/* Price Pill */}
                    <div className="absolute top-2.5 right-2.5 bg-stone-950/85 backdrop-blur-md px-3 py-1 rounded-full border border-amber-500/40 flex items-center gap-1.5 shadow-lg">
                      <span className="text-amber-400 font-black text-sm">${item.price.toFixed(2)}</span>
                      {item.originalPrice && (
                        <span className="text-stone-500 line-through text-[11px]">
                          ${item.originalPrice.toFixed(2)}
                        </span>
                      )}
                    </div>

                    {/* Special / Spicy Badges */}
                    <div className="absolute top-2.5 left-2.5 flex flex-col gap-1">
                      {item.isSpecial && (
                        <span className="bg-amber-500 text-stone-950 text-[10px] font-black uppercase px-2 py-0.5 rounded-md shadow-md">
                          Gaar ah
                        </span>
                      )}
                      {item.spicyLevel && item.spicyLevel > 0 ? (
                        <span className="bg-red-500/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1">
                          <Flame className="w-3 h-3 fill-white" /> Basbaas leh
                        </span>
                      ) : null}
                    </div>
                  </div>

                  {/* Food Content Details */}
                  <div className="p-5 space-y-3">
                    <div className="flex items-center justify-between text-xs text-stone-400">
                      <span className="flex items-center gap-1 text-amber-400 font-bold">
                        <Star className="w-3.5 h-3.5 fill-amber-400" /> {item.rating}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> {item.prepTime}
                      </span>
                      {item.calories && (
                        <span className="text-stone-500 text-[11px]">{item.calories}</span>
                      )}
                    </div>

                    <h3 className="font-extrabold text-stone-100 text-base leading-snug">
                      {item.name}
                    </h3>
                    <p className="text-stone-400 text-xs leading-relaxed line-clamp-3">
                      {item.description}
                    </p>
                  </div>
                </div>

                {/* Add to Cart Actions */}
                <div className="p-5 pt-0">
                  <button
                    id={`add-btn-${item.id}`}
                    onClick={() => onAddToCart(item)}
                    className={`w-full py-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      countInCart > 0
                        ? 'bg-amber-500 text-stone-950 shadow-lg shadow-amber-500/25 ring-2 ring-amber-400'
                        : 'bg-stone-900 hover:bg-gradient-to-r hover:from-amber-500 hover:to-yellow-500 hover:text-stone-950 text-amber-400 border border-amber-500/30'
                    }`}
                  >
                    {countInCart > 0 ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Waa ku jiraa ({countInCart}) + Kudar Kale</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4" />
                        <span>Kudar Gaariga Dalabka</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
