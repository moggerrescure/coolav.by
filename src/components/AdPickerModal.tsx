import React, { useState, useMemo, useEffect } from 'react';
import { 
  X, 
  Search, 
  Car, 
  Check, 
  Sparkles, 
  MapPin, 
  Gauge, 
  Calendar, 
  Fuel, 
  ArrowRight,
  RotateCcw,
  ShieldCheck
} from 'lucide-react';
import type { CarListing } from '../data/carListings';
import { 
  TOP_POPULAR_BRANDS, 
  WORLD_BRANDS_ALPHABETICAL, 
  BRAND_MODELS_MAP 
} from '../data/worldBrands';
import { formatUSD, formatBYN } from '../utils/currency';

interface AdPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  slotNumber: 1 | 2;
  allListings: CarListing[];
  currentSelectedCarId: string;
  onSelectCar: (car: CarListing) => void;
}

export const AdPickerModal: React.FC<AdPickerModalProps> = ({
  isOpen,
  onClose,
  slotNumber,
  allListings,
  currentSelectedCarId,
  onSelectCar,
}) => {
  // Brand search & alphabet state
  const [brandSearch, setBrandSearch] = useState('');
  const [activeLetter, setActiveLetter] = useState<'TOP' | 'ALL' | string>('TOP');
  const [selectedMake, setSelectedMake] = useState<string>('all');

  // Secondary av.by filters
  const [selectedModel, setSelectedModel] = useState<string>('all');
  const [yearFrom, setYearFrom] = useState<number>(2015);
  const [yearTo, setYearTo] = useState<number>(2026);
  const [bodyType, setBodyType] = useState<string>('all');
  const [fuelType, setFuelType] = useState<string>('all');
  const [transmission, setTransmission] = useState<string>('all');
  const [city, setCity] = useState<string>('all');
  const [priceMax, setPriceMax] = useState<number>(120000);

  // Body scroll lock & Escape key listener
  useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  // Count active listings per make
  const makeListingCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    allListings.forEach((c) => {
      const m = c.make;
      counts[m] = (counts[m] || 0) + 1;
    });
    return counts;
  }, [allListings]);

  // Available brands to display based on active letter & search
  const visibleBrands = useMemo(() => {
    let list: string[] = [];

    if (activeLetter === 'TOP') {
      list = TOP_POPULAR_BRANDS;
    } else if (activeLetter === 'ALL') {
      list = WORLD_BRANDS_ALPHABETICAL.flatMap((g) => g.brands);
    } else {
      const group = WORLD_BRANDS_ALPHABETICAL.find((g) => g.letter === activeLetter);
      list = group ? group.brands : [];
    }

    if (brandSearch.trim()) {
      const query = brandSearch.toLowerCase().trim();
      const allWorldBrands = Array.from(
        new Set([
          ...TOP_POPULAR_BRANDS,
          ...WORLD_BRANDS_ALPHABETICAL.flatMap((g) => g.brands),
        ])
      );
      list = allWorldBrands.filter((b) => b.toLowerCase().includes(query));
    }

    return list;
  }, [activeLetter, brandSearch]);

  // Models available for currently selected brand
  const availableModels = useMemo(() => {
    if (selectedMake === 'all') return ['Все модели'];
    return ['Все модели', ...(BRAND_MODELS_MAP[selectedMake] || ['Базовая'])];
  }, [selectedMake]);

  // Reset filters
  const resetFilters = () => {
    setBrandSearch('');
    setActiveLetter('TOP');
    setSelectedMake('all');
    setSelectedModel('all');
    setYearFrom(2015);
    setYearTo(2026);
    setBodyType('all');
    setFuelType('all');
    setTransmission('all');
    setCity('all');
    setPriceMax(120000);
  };

  // Filtered listings
  const filteredListings = useMemo(() => {
    return allListings.filter((car) => {
      // Make
      if (selectedMake !== 'all' && car.make.toLowerCase() !== selectedMake.toLowerCase()) {
        return false;
      }
      // Model
      if (selectedModel !== 'all' && selectedModel !== 'Все модели' && !car.title.toLowerCase().includes(selectedModel.toLowerCase())) {
        return false;
      }
      // Year
      if (car.year < yearFrom || car.year > yearTo) {
        return false;
      }
      // Price
      if (car.priceUSD > priceMax) {
        return false;
      }
      // Body
      if (bodyType !== 'all' && car.bodyType !== bodyType) {
        return false;
      }
      // Fuel
      if (fuelType !== 'all' && car.fuelType !== fuelType) {
        return false;
      }
      // Transmission
      if (transmission !== 'all' && car.transmission !== transmission) {
        return false;
      }
      // City
      if (city !== 'all' && car.city !== city) {
        return false;
      }
      return true;
    });
  }, [allListings, selectedMake, selectedModel, yearFrom, yearTo, bodyType, fuelType, transmission, city, priceMax]);

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-[200] flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/85 backdrop-blur-2xl animate-fadeIn overflow-y-auto"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-6xl bg-[#141416] text-white rounded-3xl border border-white/20 shadow-2xl overflow-hidden my-auto max-h-[95vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* MODAL HEADER */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-black/60 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs border ${
              slotNumber === 1 
                ? 'bg-blue-500/20 text-blue-400 border-blue-500/30' 
                : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
            }`}>
              {slotNumber}
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-white/70 font-semibold">
                COOLAV.BY / ВЫБОР ОБЪЯВЛЕНИЯ AV.BY
              </div>
              <h2 className="font-serif text-lg sm:text-xl text-white font-normal">
                Подобрать автомобиль для сравнения в <span className={slotNumber === 1 ? 'text-blue-400 font-bold' : 'text-emerald-400 font-bold'}>Слот {slotNumber}</span>
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors text-sm font-bold"
            aria-label="Закрыть (Esc)"
            title="Закрыть (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* SCROLLABLE CONTENT */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-6">
          
          {/* SECTION 1: SEARCH & ALPHABETICAL WORLD BRANDS CATALOG */}
          <div className="bg-white/5 p-5 rounded-3xl border border-white/10 space-y-4">
            
            {/* Search brand input */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-white/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={brandSearch}
                  onChange={(e) => setBrandSearch(e.target.value)}
                  placeholder="Поиск марки авто (например: Geely, BMW, Porsche, Mercedes, Tesla...)"
                  className="w-full pl-10 pr-4 py-2.5 bg-black/40 border border-white/20 rounded-xl text-xs sm:text-sm font-medium text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                {brandSearch && (
                  <button
                    onClick={() => setBrandSearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] bg-white/20 px-2 py-0.5 rounded text-white/80 hover:text-white"
                  >
                    Очистить
                  </button>
                )}
              </div>

              {selectedMake !== 'all' && (
                <button
                  onClick={() => setSelectedMake('all')}
                  className="px-3 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-colors border border-white/15"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
                  <span>Сбросить марку ({selectedMake})</span>
                </button>
              )}
            </div>

            {/* Alphabetical Letters Index Bar */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
              <button
                onClick={() => {
                  setActiveLetter('TOP');
                  setBrandSearch('');
                }}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap text-xs ${
                  activeLetter === 'TOP'
                    ? 'bg-emerald-500 text-black shadow-md shadow-emerald-500/20'
                    : 'bg-white/10 text-white/80 hover:bg-white/20 hover:text-white'
                }`}
              >
                🔥 Популярные в РБ
              </button>

              <button
                onClick={() => {
                  setActiveLetter('ALL');
                  setBrandSearch('');
                }}
                className={`px-2.5 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap text-xs ${
                  activeLetter === 'ALL'
                    ? 'bg-emerald-500 text-black'
                    : 'bg-white/10 text-white/80 hover:bg-white/20'
                }`}
              >
                Все марки (A-Z)
              </button>

              {WORLD_BRANDS_ALPHABETICAL.map((g) => (
                <button
                  key={g.letter}
                  onClick={() => {
                    setActiveLetter(g.letter);
                    setBrandSearch('');
                  }}
                  className={`w-7 h-7 rounded-lg font-bold transition-all flex items-center justify-center shrink-0 text-xs ${
                    activeLetter === g.letter
                      ? 'bg-emerald-500 text-black shadow-md shadow-emerald-500/20'
                      : 'bg-white/5 text-white/70 hover:bg-white/15 hover:text-white'
                  }`}
                >
                  {g.letter}
                </button>
              ))}
            </div>

            {/* Brand Chips Grid */}
            <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto p-1 pr-2">
              <button
                onClick={() => setSelectedMake('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border flex items-center gap-1.5 ${
                  selectedMake === 'all'
                    ? 'bg-white text-black border-white shadow-lg'
                    : 'bg-black/30 border-white/15 text-white/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span>Все марки</span>
                <span className="text-[10px] bg-black/30 text-white/80 px-1.5 py-0.2 rounded-full font-mono">
                  {allListings.length}
                </span>
              </button>

              {visibleBrands.map((brandName) => {
                const count = makeListingCounts[brandName] || 0;
                const isSelected = selectedMake.toLowerCase() === brandName.toLowerCase();
                return (
                  <button
                    key={brandName}
                    onClick={() => {
                      setSelectedMake(brandName);
                      setSelectedModel('all');
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-emerald-500 border-emerald-400 text-black font-bold shadow-lg shadow-emerald-500/30 scale-102'
                        : count > 0
                        ? 'bg-white/10 border-white/20 text-white hover:bg-white/20'
                        : 'bg-black/20 border-white/10 text-white/60 hover:bg-white/10 hover:text-white/90'
                    }`}
                  >
                    <span>{brandName}</span>
                    {count > 0 && (
                      <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full font-mono ${
                        isSelected ? 'bg-black/30 text-emerald-200' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      }`}>
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

          </div>

          {/* SECTION 2: EXTENDED AV.BY SECONDARY FILTERS */}
          <div className="bg-white/5 p-5 rounded-3xl border border-white/10 space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase font-bold text-white/80 tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                <span>Параметры фильтрации объявлений av.by</span>
              </span>

              <button
                onClick={resetFilters}
                className="text-[11px] text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1 transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Сбросить все</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              {/* Model */}
              <div>
                <label className="text-[10px] uppercase font-bold text-white/70 mb-1 block">Модель</label>
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="w-full px-3 py-2 bg-black/40 border border-white/20 rounded-xl text-white font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  {availableModels.map((m) => (
                    <option key={m} value={m} className="bg-[#191919] text-white">{m}</option>
                  ))}
                </select>
              </div>

              {/* Year Range */}
              <div>
                <label className="text-[10px] uppercase font-bold text-white/70 mb-1 block">
                  Год: от {yearFrom} до {yearTo}
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  <select
                    value={yearFrom}
                    onChange={(e) => setYearFrom(Number(e.target.value))}
                    className="w-full px-2 py-2 bg-black/40 border border-white/20 rounded-xl text-white font-semibold text-xs focus:outline-none"
                  >
                    {[2010, 2015, 2018, 2020, 2022, 2024].map((y) => (
                      <option key={y} value={y} className="bg-[#191919] text-white">от {y}</option>
                    ))}
                  </select>
                  <select
                    value={yearTo}
                    onChange={(e) => setYearTo(Number(e.target.value))}
                    className="w-full px-2 py-2 bg-black/40 border border-white/20 rounded-xl text-white font-semibold text-xs focus:outline-none"
                  >
                    {[2026, 2024, 2022, 2020, 2018].map((y) => (
                      <option key={y} value={y} className="bg-[#191919] text-white">до {y}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Fuel */}
              <div>
                <label className="text-[10px] uppercase font-bold text-white/70 mb-1 block">Топливо</label>
                <select
                  value={fuelType}
                  onChange={(e) => setFuelType(e.target.value)}
                  className="w-full px-3 py-2 bg-black/40 border border-white/20 rounded-xl text-white font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="all" className="bg-[#191919] text-white">Все типы топлива</option>
                  <option value="gasoline" className="bg-[#191919] text-white">Бензин</option>
                  <option value="diesel" className="bg-[#191919] text-white">Дизель</option>
                  <option value="ev" className="bg-[#191919] text-white">Электро (EV)</option>
                  <option value="hybrid" className="bg-[#191919] text-white">Гибрид (PHEV/REEV)</option>
                </select>
              </div>

              {/* Price Max */}
              <div>
                <label className="text-[10px] uppercase font-bold text-white/70 mb-1 block">
                  Цена до: {formatUSD(priceMax)}
                </label>
                <input
                  type="range"
                  min={15000}
                  max={150000}
                  step={5000}
                  value={priceMax}
                  onChange={(e) => setPriceMax(Number(e.target.value))}
                  className="w-full h-2 bg-white/20 rounded-lg appearance-none cursor-pointer accent-emerald-500 mt-2"
                />
              </div>
            </div>

            {/* Quick Pills for Body & Gearbox */}
            <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-white/10 text-xs">
              <span className="text-[10px] uppercase font-bold text-white/60 mr-1">Кузов:</span>
              {[
                { id: 'all', label: 'Все' },
                { id: 'suv', label: 'Внедорожник' },
                { id: 'sedan', label: 'Седан' },
                { id: 'wagon', label: 'Универсал' },
                { id: 'liftback', label: 'Лифтбек' },
              ].map((b) => (
                <button
                  key={b.id}
                  onClick={() => setBodyType(b.id)}
                  className={`px-2.5 py-1 rounded-lg transition-all ${
                    bodyType === b.id
                      ? 'bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 font-bold'
                      : 'bg-black/30 text-white/70 hover:bg-white/10 hover:text-white border border-white/10'
                  }`}
                >
                  {b.label}
                </button>
              ))}

              <span className="text-[10px] uppercase font-bold text-white/60 ml-3 mr-1">КПП:</span>
              {[
                { id: 'all', label: 'Все' },
                { id: 'auto', label: 'АКПП' },
                { id: 'robot', label: 'Робот' },
                { id: 'manual', label: 'МКПП' },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTransmission(t.id)}
                  className={`px-2.5 py-1 rounded-lg transition-all ${
                    transmission === t.id
                      ? 'bg-blue-500/30 text-blue-300 border border-blue-500/40 font-bold'
                      : 'bg-black/30 text-white/70 hover:bg-white/10 hover:text-white border border-white/10'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

          </div>

          {/* SECTION 3: MATCHING REAL LISTINGS IN CATALOG */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Car className="w-4 h-4 text-emerald-400" />
                <h3 className="font-bold text-sm text-white">
                  Найдено предложений в ленте: <span className="text-emerald-400 font-mono font-bold text-base">{filteredListings.length}</span>
                </h3>
              </div>

              <span className="text-xs text-white/60">
                Нажмите «Выбрать для сравнения» на подходящей карточке
              </span>
            </div>

            {/* List of matched cards */}
            {filteredListings.length === 0 ? (
              <div className="bg-black/40 border border-white/15 rounded-2xl p-8 text-center space-y-3">
                <div className="text-3xl">🔍</div>
                <div className="font-bold text-white text-base">Нет активных объявлений по заданным фильтрам</div>
                <p className="text-xs text-white/70 max-w-md mx-auto">
                  Попробуйте расширить ценовой диапазон, выбрать другую марку или сбросить фильтры.
                </p>
                <button
                  onClick={resetFilters}
                  className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-black rounded-xl text-xs font-bold transition-all shadow-md active:scale-95"
                >
                  Сбросить фильтры ({allListings.length} объявлений)
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredListings.map((car) => {
                  const isCurrent = car.id === currentSelectedCarId;
                  return (
                    <div
                      key={car.id}
                      className={`bg-white/5 border rounded-2xl overflow-hidden p-4 space-y-3 flex flex-col justify-between transition-all hover:bg-white/10 ${
                        isCurrent
                          ? 'border-emerald-500 ring-2 ring-emerald-500/30'
                          : 'border-white/10'
                      }`}
                    >
                      {/* Photo & Badge */}
                      <div className="aspect-[16/10] rounded-xl overflow-hidden bg-black/40 relative">
                        <img src={car.image} alt={car.title} className="w-full h-full object-cover" />
                        
                        {car.badge && (
                          <span className="absolute top-2 left-2 bg-red-600/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow">
                            {car.badge}
                          </span>
                        )}

                        <div className="absolute bottom-2 left-2 bg-black/80 text-emerald-400 text-[10px] font-semibold px-2 py-0.5 rounded-md flex items-center gap-1 border border-emerald-500/30">
                          <ShieldCheck className="w-3 h-3 text-emerald-400" />
                          <span>Проверено CoolAV</span>
                        </div>
                      </div>

                      {/* Title & Price */}
                      <div className="space-y-1">
                        <div className="flex items-baseline justify-between">
                          <span className="font-serif text-xl font-bold text-white">
                            {formatUSD(car.priceUSD)}
                          </span>
                          <span className="text-xs text-white/60 font-medium">
                            ≈ {formatBYN(car.priceBYN)}
                          </span>
                        </div>

                        <h4 className="font-bold text-sm text-white truncate">{car.title}</h4>
                        
                        <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[11px] text-white/70 pt-1">
                          <span className="flex items-center gap-1 truncate">
                            <Calendar className="w-3 h-3 text-white/50 shrink-0" /> {car.year} г.
                          </span>
                          <span className="flex items-center gap-1 truncate">
                            <Gauge className="w-3 h-3 text-white/50 shrink-0" /> {car.mileageKm.toLocaleString('ru-RU')} км
                          </span>
                          <span className="flex items-center gap-1 truncate">
                            <Fuel className="w-3 h-3 text-white/50 shrink-0" /> {car.engine}
                          </span>
                          <span className="flex items-center gap-1 truncate">
                            <MapPin className="w-3 h-3 text-white/50 shrink-0" /> г. {car.city}
                          </span>
                        </div>
                      </div>

                      {/* Select button */}
                      <button
                        onClick={() => {
                          onSelectCar(car);
                          onClose();
                        }}
                        className={`w-full py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md ${
                          isCurrent
                            ? 'bg-emerald-500 text-black cursor-default'
                            : 'bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 hover:to-emerald-300 text-black active:scale-95 shadow-emerald-500/20'
                        }`}
                      >
                        {isCurrent ? (
                          <>
                            <Check className="w-4 h-4" />
                            <span>Уже выбрано в слоте</span>
                          </>
                        ) : (
                          <>
                            <span>Выбрать для сравнения</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
