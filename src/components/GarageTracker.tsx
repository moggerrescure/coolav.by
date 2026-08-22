import React, { useState, useEffect } from 'react';
import { 
  Plus, TrendingUp, TrendingDown, Calendar, ShieldCheck, Wrench, Trash2, 
  Bookmark, BellRing, Calculator, Edit3, Check, Phone, Sparkles, Car,
  ExternalLink, Eye
} from 'lucide-react';
import type { CarListing } from '../data/carListings';

export interface GarageCar {
  id: string;
  make: string;
  model: string;
  year: number;
  currentValueUSD: number;
  currentValueBYN: number;
  monthlyChangeUSD: number; // e.g. +350 or -200
  mileageKm: number;
  nextMotDate: string;
  nextInsuranceDate: string;
  nextOilServiceKm: number;
  image: string;
  licensePlate?: string;
  engine?: string;
  transmission?: string;
  bodyType?: 'suv' | 'sedan' | 'wagon' | 'liftback';
  drive?: string;
  city?: string;
}

export interface DeferredPurchaseCar {
  id: string;
  title: string;
  make: string;
  model: string;
  year: number;
  currentPriceUSD: number;
  originalPriceUSD: number;
  currentPriceBYN: number;
  priceDropUSD: number;
  priceDropDate: string;
  targetPriceUSD: number;
  mileageKm: number;
  engine: string;
  transmission: string;
  drive: string;
  city: string;
  image: string;
  savedDate: string;
  userNote: string;
  sellerPhone: string;
}

const INITIAL_OWNED_GARAGE: GarageCar[] = [
  {
    id: 'gar-1',
    make: 'Geely',
    model: 'Coolray 1.5T Flagship',
    year: 2022,
    currentValueUSD: 21800,
    currentValueBYN: 71500,
    monthlyChangeUSD: 420,
    mileageKm: 34000,
    nextMotDate: '15.10.2026',
    nextInsuranceDate: '28.09.2026',
    nextOilServiceKm: 40000,
    image: '/cars/geely_monjaro.jpg',
    licensePlate: '7788 AB-7',
    engine: '1.5T Бензин (177 л.с.)',
    transmission: 'Робот 7-DCT',
    bodyType: 'suv',
    drive: 'Передний',
    city: 'Минск',
  },
  {
    id: 'gar-2',
    make: 'BMW',
    model: '3-Series G20 (320d xDrive)',
    year: 2020,
    currentValueUSD: 28400,
    currentValueBYN: 93150,
    monthlyChangeUSD: -180,
    mileageKm: 78000,
    nextMotDate: '04.12.2026',
    nextInsuranceDate: '15.11.2026',
    nextOilServiceKm: 85000,
    image: '/cars/bmw_5_g30.jpg',
    licensePlate: '1234 MI-7',
    engine: '2.0d Дизель (190 л.с.)',
    transmission: 'АКПП 8-ст ZF',
    bodyType: 'sedan',
    drive: 'Полный xDrive',
    city: 'Минск',
  },
];

const INITIAL_DEFERRED_PURCHASES: DeferredPurchaseCar[] = [
  {
    id: 'def-1',
    title: 'Geely Monjaro 2.0T 4WD Exclusive',
    make: 'Geely',
    model: 'Monjaro',
    year: 2023,
    currentPriceUSD: 34500,
    originalPriceUSD: 37200,
    currentPriceBYN: 113160,
    priceDropUSD: 2700,
    priceDropDate: '3 дня назад',
    targetPriceUSD: 33000,
    mileageKm: 28000,
    engine: '2.0T Бензин (238 л.с.)',
    transmission: 'АКПП 8-ст',
    drive: 'Полный 4WD',
    city: 'Минск',
    image: '/cars/geely_monjaro.jpg',
    savedDate: '14 авг. 2026',
    userNote: 'Звонил продавцу: ТО пройдено у дилера Джили на Тимирязева, отдаст зимнюю резину R20 Michelin.',
    sellerPhone: '+375 (29) 612-34-56',
  },
  {
    id: 'def-2',
    title: 'BMW 5-Series G30 520d xDrive M Sport',
    make: 'BMW',
    model: '5-Series G30',
    year: 2020,
    currentPriceUSD: 30900,
    originalPriceUSD: 33800,
    currentPriceBYN: 101350,
    priceDropUSD: 2900,
    priceDropDate: 'Вчера в 18:40',
    targetPriceUSD: 30000,
    mileageKm: 89000,
    engine: '2.0d Дизель (190 л.с.)',
    transmission: 'АКПП ZF',
    drive: 'Полный xDrive',
    city: 'Минск',
    image: '/cars/bmw_5_g30.jpg',
    savedDate: '16 авг. 2026',
    userNote: 'Один владелец из Мюнхена, кузов в заводском окрасе. Жду падения еще на $500 для покупки.',
    sellerPhone: '+375 (33) 987-65-43',
  },
  {
    id: 'def-3',
    title: 'Tesla Model 3 Long Range Dual Motor',
    make: 'Tesla',
    model: 'Model 3 LR',
    year: 2022,
    currentPriceUSD: 31800,
    originalPriceUSD: 35000,
    currentPriceBYN: 104300,
    priceDropUSD: 3200,
    priceDropDate: '5 дней назад',
    targetPriceUSD: 31800,
    mileageKm: 42000,
    engine: 'Электро (440 л.с.)',
    transmission: 'Редуктор',
    drive: 'Полный AWD',
    city: 'Гродно',
    image: '/cars/tesla_model_3.jpg',
    savedDate: '10 авг. 2026',
    userNote: 'Целевая цена достигнута! Батарея 97% SOH, европейский порт CCS2, активирован автопилот FSD.',
    sellerPhone: '+375 (25) 555-12-89',
  }
];

interface GarageTrackerProps {
  onOpenVinModal?: (vin: string) => void;
  onOpenComparison?: () => void;
  onContactSeller?: (phone: string, carTitle: string) => void;
  onOpenCarDetail?: (car: CarListing) => void;
  signedIn?: boolean;
}

export const GarageTracker: React.FC<GarageTrackerProps> = ({
  onOpenVinModal,
  onOpenComparison,
  onContactSeller,
  onOpenCarDetail,
  signedIn = false,
}) => {
  // Tabs: 'deferred' (Отложенные покупки) or 'owned' (Мой автопарк)
  const [activeGarageTab, setActiveGarageTab] = useState<'deferred' | 'owned'>('deferred');
  
  // Stored state with local storage fallback
  const [ownedCars, setOwnedCars] = useState<GarageCar[]>(() => {
    const saved = localStorage.getItem('coolav_owned_cars');
    return saved ? JSON.parse(saved) : (signedIn ? [] : INITIAL_OWNED_GARAGE);
  });

  const [deferredCars, setDeferredCars] = useState<DeferredPurchaseCar[]>(() => {
    const saved = localStorage.getItem('coolav_deferred_cars');
    return saved ? JSON.parse(saved) : (signedIn ? [] : INITIAL_DEFERRED_PURCHASES);
  });

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('coolav_owned_cars', JSON.stringify(ownedCars));
  }, [ownedCars]);

  useEffect(() => {
    localStorage.setItem('coolav_deferred_cars', JSON.stringify(deferredCars));
  }, [deferredCars]);

  // Form states for adding owned car
  const [isAddingOwned, setIsAddingOwned] = useState(false);
  const [newMake, setNewMake] = useState('Volkswagen');
  const [newModel, setNewModel] = useState('Passat B8 Highline');
  const [newYear, setNewYear] = useState(2021);
  const [newMileage, setNewMileage] = useState(65000);
  const [newBuyPrice, setNewBuyPrice] = useState(22000);

  // Form states for editing note / target price in deferred
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [tempNoteText, setTempNoteText] = useState('');

  const [editingTargetId, setEditingTargetId] = useState<string | null>(null);
  const [tempTargetPrice, setTempTargetPrice] = useState<number>(0);

  // Calculator params for deferred leasing
  const [downPaymentPercent] = useState<number>(30); // 30%
  const [loanPeriodMonths] = useState<number>(48); // 4 years

  // Converter helpers to CarListing for CarDetailModal
  const convertGarageCarToListing = (gar: GarageCar): CarListing => ({
    id: gar.id,
    make: gar.make,
    model: gar.model,
    title: `${gar.make} ${gar.model} (${gar.year} г.)`,
    priceUSD: gar.currentValueUSD,
    priceBYN: gar.currentValueBYN,
    marketAvgUSD: gar.currentValueUSD,
    year: gar.year,
    mileageKm: gar.mileageKm,
    engine: gar.engine || '2.0T Бензин (238 л.с.)',
    fuelType: 'gasoline',
    transmission: gar.transmission?.includes('Робот') ? 'robot' : 'auto',
    bodyType: gar.bodyType || 'suv',
    drive: gar.drive || 'Полный привод',
    city: gar.city || 'Минск',
    image: gar.image || '/cars/geely_monjaro.jpg',
    badge: `🚗 В моем гараже • ${gar.licensePlate || 'РБ'}`,
    badgeStyle: 'blue',
    verified: true,
    historyCheck: true,
    category: 'warranty',
    sellerPhone: '+375 (29) 777-88-99',
    sellerId: `garage-${gar.id}`,
    sellerName: 'Мой автопарк',
  });

  const convertDeferredToListing = (def: DeferredPurchaseCar): CarListing => ({
    id: def.id,
    make: def.make,
    model: def.model,
    title: def.title,
    priceUSD: def.currentPriceUSD,
    priceBYN: def.currentPriceBYN,
    marketAvgUSD: def.originalPriceUSD,
    discountPercent: Math.round(((def.originalPriceUSD - def.currentPriceUSD) / def.originalPriceUSD) * 100),
    year: def.year,
    mileageKm: def.mileageKm,
    engine: def.engine,
    fuelType: def.engine.includes('Электро') ? 'ev' : def.engine.includes('Дизель') ? 'diesel' : 'gasoline',
    transmission: def.transmission.includes('АКПП') ? 'auto' : 'robot',
    bodyType: 'suv',
    drive: def.drive,
    city: def.city,
    image: def.image,
    badge: `🔥 Скидка $${def.priceDropUSD.toLocaleString()}`,
    badgeStyle: 'red',
    verified: true,
    historyCheck: true,
    category: 'bargain',
    sellerPhone: def.sellerPhone,
    sellerId: `legacy-${def.id}`,
    sellerName: 'Продавец',
  });

  // Add owned car
  const handleAddOwnedCar = (e: React.FormEvent) => {
    e.preventDefault();
    const newCar: GarageCar = {
      id: `gar-${Date.now()}`,
      make: newMake,
      model: `${newModel} (${newYear})`,
      year: newYear,
      currentValueUSD: Math.round(newBuyPrice * 0.98),
      currentValueBYN: Math.round(newBuyPrice * 0.98 * 3.28),
      monthlyChangeUSD: 250,
      mileageKm: newMileage,
      nextMotDate: '20.06.2027',
      nextInsuranceDate: '10.05.2027',
      nextOilServiceKm: newMileage + 7500,
      image: '/cars/vw_tiguan.jpg',
      licensePlate: '0000 XX-7',
      engine: '2.0 TSI Бензин (190 л.с.)',
      transmission: 'АКПП',
      bodyType: 'sedan',
      drive: 'Передний привод',
      city: 'Минск',
    };
    setOwnedCars([newCar, ...ownedCars]);
    setIsAddingOwned(false);
  };

  const removeOwnedCar = (id: string) => {
    setOwnedCars(ownedCars.filter(c => c.id !== id));
  };

  const removeDeferredCar = (id: string) => {
    setDeferredCars(deferredCars.filter(c => c.id !== id));
  };

  const handleSaveNote = (id: string) => {
    setDeferredCars(deferredCars.map(c => c.id === id ? { ...c, userNote: tempNoteText } : c));
    setEditingNoteId(null);
  };

  const handleSaveTargetPrice = (id: string) => {
    setDeferredCars(deferredCars.map(c => c.id === id ? { ...c, targetPriceUSD: tempTargetPrice } : c));
    setEditingTargetId(null);
  };

  // Helper to calculate monthly leasing in BYN
  const calculateMonthlyBYN = (carPriceUSD: number) => {
    const carPriceBYN = carPriceUSD * 3.28;
    const loanAmount = carPriceBYN * (1 - downPaymentPercent / 100);
    const annualRate = 0.125; // 12.5% ставка
    const monthlyRate = annualRate / 12;
    const monthly = (loanAmount * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -loanPeriodMonths));
    return Math.round(monthly);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {!signedIn && (
        <p className="text-sm text-amber-900 bg-amber-50 border border-amber-100 rounded-2xl px-4 py-3">
          Войдите — гараж и отложенные сохранятся в Firestore и появятся на телефоне.
        </p>
      )}
      
      {/* SECTION HEADER & TABS */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200/80 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-600">
            <Bookmark className="w-3.5 h-3.5" />
            <span>ПЕРСОНАЛЬНЫЙ ГАРАЖ & ТРЕКЕР ЦЕН COOLAV</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#191919] font-normal mt-1">
            Мой Гараж и Отслеживание цен
          </h2>
        </div>

        {/* TABS SWITCHER */}
        <div className="flex items-center p-1 bg-white border border-gray-200 rounded-2xl shadow-xs self-start md:self-auto">
          <button
            onClick={() => setActiveGarageTab('deferred')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 ${
              activeGarageTab === 'deferred'
                ? 'bg-[#191919] text-white shadow-sm'
                : 'text-gray-600 hover:text-black hover:bg-gray-100'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Отложенные покупки ({deferredCars.length})</span>
          </button>

          <button
            onClick={() => setActiveGarageTab('owned')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 ${
              activeGarageTab === 'owned'
                ? 'bg-[#191919] text-white shadow-sm'
                : 'text-gray-600 hover:text-black hover:bg-gray-100'
            }`}
          >
            <Car className="w-3.5 h-3.5" />
            <span>Мой автопарк ({ownedCars.length})</span>
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 1. TAB: DEFERRED CARS (ОТЛОЖЕННЫЕ ПОКУПКИ) */}
      {/* ======================================================== */}
      {activeGarageTab === 'deferred' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-500">
              Система автоматически отслеживает снижение цен продавцами на av.by и оповещает при достижении вашей целевой суммы. Кликните по карточке для детального просмотра.
            </p>
          </div>

          {deferredCars.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-3xl p-12 text-center space-y-3">
              <div className="text-3xl">🚗</div>
              <h3 className="font-serif text-xl text-[#191919] font-normal">Ваш список отложенных покупок пуст</h3>
              <p className="text-xs text-gray-500 max-w-md mx-auto">
                Нажимайте кнопку «В гараж» на любых понравившихся автомобилях в каталоге, чтобы следить за их скидками.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {deferredCars.map((car) => {
                const diffToTarget = car.currentPriceUSD - car.targetPriceUSD;
                const isTargetReached = diffToTarget <= 0;
                const monthlyPayment = calculateMonthlyBYN(car.currentPriceUSD);
                const listingObj = convertDeferredToListing(car);

                return (
                  <div
                    key={car.id}
                    className="bg-white border border-gray-200/90 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all relative flex flex-col justify-between group"
                  >
                    <div>
                      {/* Photo Header & Badges */}
                      <div 
                        onClick={() => onOpenCarDetail && onOpenCarDetail(listingObj)}
                        className="aspect-[16/10] relative overflow-hidden bg-gray-100 cursor-pointer"
                      >
                        <img 
                          src={car.image} 
                          alt={car.title} 
                          className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-500" 
                        />

                        {/* Top Chips */}
                        <div className="absolute top-3 left-3 flex flex-col gap-1">
                          <span className="bg-red-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg shadow-md flex items-center gap-1">
                            <TrendingDown className="w-3 h-3" />
                            <span>-${car.priceDropUSD.toLocaleString()} от старта</span>
                          </span>
                        </div>

                        {/* Delete Button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            removeDeferredCar(car.id);
                          }}
                          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 backdrop-blur-md text-gray-400 hover:text-red-600 hover:bg-white flex items-center justify-center transition-all shadow z-10"
                          title="Убрать из отложенных"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>

                        {/* Price drop time tag */}
                        <div className="absolute bottom-3 left-3 bg-black/75 backdrop-blur-md text-white text-[11px] font-medium px-2.5 py-1 rounded-lg">
                          Изменение: {car.priceDropDate}
                        </div>
                      </div>

                      {/* Content Info */}
                      <div className="p-5 space-y-4">
                        {/* Title & City */}
                        <div 
                          onClick={() => onOpenCarDetail && onOpenCarDetail(listingObj)}
                          className="cursor-pointer group-hover:text-blue-600 transition-colors"
                        >
                          <div className="text-xs text-gray-400 font-medium">Отложено: {car.savedDate} • г. {car.city}</div>
                          <h4 className="font-bold text-lg text-[#191919] mt-0.5 line-clamp-1">
                            {car.title}
                          </h4>
                          <div className="text-xs text-gray-500 mt-1">
                            {car.year} г. • {car.mileageKm.toLocaleString()} км • {car.engine}
                          </div>
                        </div>

                        {/* Price Comparison Block */}
                        <div className="p-3.5 bg-[#F8F8F8] border border-gray-100 rounded-2xl space-y-2">
                          <div className="flex items-baseline justify-between">
                            <div>
                              <div className="text-[10px] uppercase font-bold text-gray-400">Текущая цена av.by</div>
                              <div className="font-serif text-2xl font-bold text-[#191919]">
                                ${car.currentPriceUSD.toLocaleString()}
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-[10px] uppercase font-bold text-gray-400">Было ранее</div>
                              <div className="text-sm font-semibold text-gray-400 line-through">
                                ${car.originalPriceUSD.toLocaleString()}
                              </div>
                            </div>
                          </div>

                          <div className="pt-2 border-t border-gray-200/60 flex items-center justify-between text-xs">
                            <span className="text-gray-500">В белорусских рублях:</span>
                            <span className="font-bold text-gray-900">≈ {car.currentPriceBYN.toLocaleString()} BYN</span>
                          </div>
                        </div>

                        {/* Target Price Alert Box */}
                        <div className={`p-3.5 rounded-2xl border transition-colors ${
                          isTargetReached 
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-900' 
                            : 'bg-amber-50/70 border-amber-200 text-amber-900'
                        }`}>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5 text-xs font-bold">
                              <BellRing className={`w-3.5 h-3.5 ${isTargetReached ? 'text-emerald-600' : 'text-amber-600'}`} />
                              <span>Моя целевая цена:</span>
                            </div>

                            {editingTargetId === car.id ? (
                              <div className="flex items-center gap-1">
                                <input
                                  type="number"
                                  value={tempTargetPrice}
                                  onChange={(e) => setTempTargetPrice(Number(e.target.value))}
                                  className="w-20 px-1.5 py-0.5 text-xs bg-white border border-gray-300 rounded font-bold"
                                />
                                <button
                                  onClick={() => handleSaveTargetPrice(car.id)}
                                  className="p-1 bg-black text-white rounded text-xs"
                                >
                                  <Check className="w-3 h-3" />
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => {
                                  setEditingTargetId(car.id);
                                  setTempTargetPrice(car.targetPriceUSD);
                                }}
                                className="flex items-center gap-1 text-xs font-bold hover:underline"
                                title="Изменить целевую цену"
                              >
                                <span>${car.targetPriceUSD.toLocaleString()}</span>
                                <Edit3 className="w-3 h-3 opacity-60" />
                              </button>
                            )}
                          </div>

                          <div className="mt-1.5 text-[11px] font-medium">
                            {isTargetReached ? (
                              <span className="text-emerald-700 font-bold flex items-center gap-1">
                                <Sparkles className="w-3 h-3" /> Целевая цена достигнута! Можно покупать.
                              </span>
                            ) : (
                              <span className="text-amber-800">
                                До вашей цели осталось падение на: <strong>-${diffToTarget.toLocaleString()}</strong>
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Leasing Calculator Estimate */}
                        <div className="p-3 bg-blue-50/60 border border-blue-100 rounded-2xl flex items-center justify-between text-xs">
                          <div>
                            <div className="text-[10px] uppercase font-bold text-blue-900/60 flex items-center gap-1">
                              <Calculator className="w-3 h-3 text-blue-600" />
                              <span>Лизинг ({downPaymentPercent}% взнос, {loanPeriodMonths / 12} г.)</span>
                            </div>
                            <div className="text-sm font-bold text-blue-950 mt-0.5">
                              {monthlyPayment.toLocaleString()} BYN <span className="text-[11px] font-normal text-blue-800">/ мес.</span>
                            </div>
                          </div>

                          <div className="text-right text-[10px] text-blue-700 font-semibold">
                            ≈ ${Math.round(monthlyPayment / 3.28)}/мес
                          </div>
                        </div>

                        {/* Buyer Personal Note */}
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                            <span>Моя личная заметка:</span>
                            {editingNoteId !== car.id && (
                              <button
                                onClick={() => {
                                  setEditingNoteId(car.id);
                                  setTempNoteText(car.userNote);
                                }}
                                className="text-blue-600 hover:underline flex items-center gap-0.5 normal-case font-semibold text-xs"
                              >
                                <Edit3 className="w-3 h-3" />
                                <span>Изменить</span>
                              </button>
                            )}
                          </div>

                          {editingNoteId === car.id ? (
                            <div className="space-y-2">
                              <textarea
                                value={tempNoteText}
                                onChange={(e) => setTempNoteText(e.target.value)}
                                rows={2}
                                className="w-full p-2 bg-gray-50 border border-gray-300 rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-1 focus:ring-black"
                                placeholder="Например: договорились о встрече в субботу, скинет $300 на полировку..."
                              />
                              <div className="flex justify-end gap-1.5">
                                <button
                                  onClick={() => setEditingNoteId(null)}
                                  className="px-2.5 py-1 bg-gray-200 rounded-lg text-xs font-semibold text-gray-700"
                                >
                                  Отмена
                                </button>
                                <button
                                  onClick={() => handleSaveNote(car.id)}
                                  className="px-3 py-1 bg-[#191919] text-white rounded-lg text-xs font-semibold"
                                >
                                  Сохранить
                                </button>
                              </div>
                            </div>
                          ) : (
                            <p className="text-xs text-gray-600 bg-gray-50 p-2.5 rounded-xl border border-gray-100 italic">
                              "{car.userNote || 'Нажмите изменить, чтобы добавить заметку к авто...'}"
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Card Actions Footer */}
                    <div className="p-5 pt-0 flex items-center gap-2">
                      <button
                        onClick={() => onOpenCarDetail && onOpenCarDetail(listingObj)}
                        className="flex-1 py-2.5 bg-[#191919] hover:bg-black text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-sm active:scale-95"
                      >
                        <Eye className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Открыть карточку</span>
                      </button>

                      <button
                        onClick={() => onContactSeller ? onContactSeller(car.sellerPhone, car.title) : alert(`Связь с продавцом: ${car.sellerPhone}`)}
                        className="p-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-xl transition-colors"
                        title={`Позвонить: ${car.sellerPhone}`}
                      >
                        <Phone className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => onOpenVinModal ? onOpenVinModal('X7LLG1234PA987654') : null}
                        className="p-2.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl transition-colors"
                        title="Проверить VIN"
                      >
                        <ShieldCheck className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* 2. TAB: OWNED CARS (МОЙ АВТОПАРК - ОБЪЯВЛЕНИЯ В СОБСТВЕННОСТИ) */}
      {/* ======================================================== */}
      {activeGarageTab === 'owned' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-serif text-2xl text-[#191919] font-normal">
                Автомобили в вашей собственности ({ownedCars.length})
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Ваш персональный автопарк с карточками объявлений, оценкой актуальной стоимости av.by и напоминаниями о техосмотре.
              </p>
            </div>

            <button
              onClick={() => setIsAddingOwned(!isAddingOwned)}
              className="px-4 py-2.5 bg-[#191919] text-white text-xs sm:text-sm font-semibold rounded-xl hover:bg-black transition-colors flex items-center justify-center gap-2 shadow-sm self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>{isAddingOwned ? 'Скрыть форму' : '+ Добавить авто в автопарк'}</span>
            </button>
          </div>

          {/* Add Car Form Modal/Expandable */}
          {isAddingOwned && (
            <form onSubmit={handleAddOwnedCar} className="p-5 sm:p-6 bg-white border border-gray-200 rounded-3xl shadow-xl space-y-4 animate-fadeIn">
              <h4 className="font-semibold text-sm text-[#191919]">Добавить автомобиль в персональный автопарк:</h4>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-gray-500 mb-1 font-medium">Марка</label>
                  <select
                    value={newMake}
                    onChange={(e) => setNewMake(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F4F3F3] border border-gray-200 rounded-xl text-sm font-medium focus:outline-none"
                  >
                    <option value="Geely">Geely</option>
                    <option value="BMW">BMW</option>
                    <option value="Volkswagen">Volkswagen</option>
                    <option value="Tesla">Tesla</option>
                    <option value="Mercedes-Benz">Mercedes-Benz</option>
                    <option value="Toyota">Toyota</option>
                    <option value="Audi">Audi</option>
                    <option value="Li Auto">Li Auto</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-gray-500 mb-1 font-medium">Модель</label>
                  <input
                    type="text"
                    required
                    value={newModel}
                    onChange={(e) => setNewModel(e.target.value)}
                    placeholder="Tiguan R-Line / 520d"
                    className="w-full px-3 py-2 bg-[#F4F3F3] border border-gray-200 rounded-xl text-sm font-medium focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-gray-500 mb-1 font-medium">Год выпуска</label>
                  <input
                    type="number"
                    min={2010}
                    max={2026}
                    value={newYear}
                    onChange={(e) => setNewYear(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[#F4F3F3] border border-gray-200 rounded-xl text-sm font-medium focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-500 mb-1 font-medium">Текущий пробег (км)</label>
                  <input
                    type="number"
                    step={1000}
                    value={newMileage}
                    onChange={(e) => setNewMileage(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[#F4F3F3] border border-gray-200 rounded-xl text-sm font-medium focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-gray-500 mb-1 font-medium">Ориентировочная цена покупки ($)</label>
                  <input
                    type="number"
                    step={500}
                    value={newBuyPrice}
                    onChange={(e) => setNewBuyPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[#F4F3F3] border border-gray-200 rounded-xl text-sm font-medium focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddingOwned(false)}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl text-xs font-semibold text-gray-700 transition-colors"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#191919] hover:bg-black rounded-xl text-xs font-semibold text-white transition-colors"
                >
                  Сохранить в автопарк
                </button>
              </div>
            </form>
          )}

          {/* Owned Fleet Cards Grid (Rich Listing Style) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ownedCars.map((car) => {
              const isPositive = car.monthlyChangeUSD >= 0;
              const listingObj = convertGarageCarToListing(car);

              return (
                <div
                  key={car.id}
                  className="bg-white border border-gray-200 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all relative flex flex-col justify-between group"
                >
                  <div>
                    {/* Photo with zoom & open detail trigger */}
                    <div 
                      onClick={() => onOpenCarDetail && onOpenCarDetail(listingObj)}
                      className="aspect-[16/9] relative overflow-hidden bg-gray-100 cursor-pointer"
                    >
                      <img 
                        src={car.image} 
                        alt={`${car.make} ${car.model}`}
                        className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-500" 
                      />

                      {/* Top Chips */}
                      <div className="absolute top-3 left-3 flex items-center gap-1.5">
                        <span className="bg-blue-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg shadow-md flex items-center gap-1">
                          <Car className="w-3 h-3" />
                          <span>Мой автопарк</span>
                        </span>
                        {car.licensePlate && (
                          <span className="bg-black/75 backdrop-blur-md text-white font-mono text-[10px] font-bold px-2 py-1 rounded-lg">
                            {car.licensePlate}
                          </span>
                        )}
                      </div>

                      {/* Delete Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeOwnedCar(car.id);
                        }}
                        className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 backdrop-blur-md text-gray-400 hover:text-red-600 hover:bg-white flex items-center justify-center transition-all shadow z-10"
                        title="Удалить из автопарка"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      {/* Verified Badge */}
                      <div className="absolute bottom-3 left-3 bg-black/80 backdrop-blur-md text-emerald-400 text-[11px] font-semibold px-2.5 py-1 rounded-lg flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Владелец подтвержден</span>
                      </div>
                    </div>

                    {/* Card Body Info */}
                    <div className="p-5 space-y-4">
                      {/* Title & Mileage */}
                      <div 
                        onClick={() => onOpenCarDetail && onOpenCarDetail(listingObj)}
                        className="cursor-pointer group-hover:text-blue-600 transition-colors"
                      >
                        <div className="text-xs text-gray-400 font-medium">
                          {car.year} год • {car.city || 'Минск'}
                        </div>
                        <h4 className="font-serif text-xl sm:text-2xl font-normal text-[#191919] mt-0.5">
                          {car.make} {car.model}
                        </h4>
                        <div className="text-xs text-gray-500 mt-1 flex items-center gap-2">
                          <span>Пробег: <strong>{car.mileageKm.toLocaleString()} км</strong></span>
                          <span>•</span>
                          <span>{car.engine || '2.0T (238 л.с.)'}</span>
                        </div>
                      </div>

                      {/* Price Valuation & Dynamics */}
                      <div className="p-4 bg-[#F8F8F8] border border-gray-100 rounded-2xl flex items-center justify-between">
                        <div>
                          <div className="text-[11px] uppercase tracking-wider text-gray-500 font-semibold">
                            Текущая рыночная оценка (av.by)
                          </div>
                          <div className="mt-1 flex items-baseline gap-2">
                            <span className="font-serif text-2xl font-bold text-[#191919]">
                              ${car.currentValueUSD.toLocaleString()}
                            </span>
                            <span className="text-xs text-gray-400">
                              ≈ {car.currentValueBYN.toLocaleString()} BYN
                            </span>
                          </div>
                        </div>

                        <div className="text-right">
                          <div className={`text-xs font-bold flex items-center justify-end gap-1 ${isPositive ? 'text-emerald-600' : 'text-red-500'}`}>
                            {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                            <span>{isPositive ? `+$${car.monthlyChangeUSD}` : `-$${Math.abs(car.monthlyChangeUSD)}`}</span>
                          </div>
                          <div className="text-[10px] text-gray-400">динамика за 30 дней</div>
                        </div>
                      </div>

                      {/* Maintenance Reminders Grid */}
                      <div className="grid grid-cols-3 gap-2 text-xs text-gray-700">
                        <div className="p-2.5 bg-gray-50 border border-gray-100 rounded-xl">
                          <div className="text-[10px] text-gray-400 font-medium flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-blue-500" /> Техосмотр
                          </div>
                          <div className="font-semibold text-xs mt-1">{car.nextMotDate}</div>
                        </div>

                        <div className="p-2.5 bg-gray-50 border border-gray-100 rounded-xl">
                          <div className="text-[10px] text-gray-400 font-medium flex items-center gap-1">
                            <ShieldCheck className="w-3 h-3 text-emerald-500" /> Страховка
                          </div>
                          <div className="font-semibold text-xs mt-1">{car.nextInsuranceDate}</div>
                        </div>

                        <div className="p-2.5 bg-gray-50 border border-gray-100 rounded-xl">
                          <div className="text-[10px] text-gray-400 font-medium flex items-center gap-1">
                            <Wrench className="w-3 h-3 text-amber-500" /> Замена масла
                          </div>
                          <div className="font-semibold text-xs mt-1">{car.nextOilServiceKm.toLocaleString()} км</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Actions Footer */}
                  <div className="p-5 pt-0 flex items-center gap-2">
                    <button
                      onClick={() => onOpenCarDetail && onOpenCarDetail(listingObj)}
                      className="flex-1 py-3 bg-[#191919] hover:bg-black text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-sm active:scale-95"
                    >
                      <Eye className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Открыть объявление авто</span>
                    </button>

                    <button
                      onClick={() => onOpenVinModal ? onOpenVinModal('X7LLG1234PA987654') : null}
                      className="p-3 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl transition-colors"
                      title="Проверить историю по VIN"
                    >
                      <ShieldCheck className="w-4 h-4" />
                    </button>

                    <button 
                      onClick={() => onOpenComparison ? onOpenComparison() : null}
                      className="p-3 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-xl transition-colors"
                      title="Сравнить с рынком av.by"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
