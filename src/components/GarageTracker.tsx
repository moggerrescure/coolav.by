import { useState, useEffect } from 'react';
import { 
  Plus, TrendingUp, TrendingDown, Calendar, ShieldCheck, Wrench, Trash2, 
  Bookmark, BellRing, Calculator, Edit3, Check, Phone, Sparkles, Car, ArrowRight
} from 'lucide-react';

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
}

export const GarageTracker = ({
  onOpenVinModal,
  onOpenComparison,
  onContactSeller,
}: GarageTrackerProps) => {
  // Tabs: 'deferred' (Отложенные покупки) or 'owned' (Мой автопарк)
  const [activeGarageTab, setActiveGarageTab] = useState<'deferred' | 'owned'>('deferred');
  
  // Stored state with local storage fallback
  const [ownedCars, setOwnedCars] = useState<GarageCar[]>(() => {
    const saved = localStorage.getItem('coolav_owned_cars');
    return saved ? JSON.parse(saved) : INITIAL_OWNED_GARAGE;
  });

  const [deferredCars, setDeferredCars] = useState<DeferredPurchaseCar[]>(() => {
    const saved = localStorage.getItem('coolav_deferred_cars');
    return saved ? JSON.parse(saved) : INITIAL_DEFERRED_PURCHASES;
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
  const [downPaymentPercent, setDownPaymentPercent] = useState<number>(30); // 30%
  const [loanPeriodMonths, setLoanPeriodMonths] = useState<number>(48); // 4 years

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
    <div className="space-y-8">
      {/* Top Header Block */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-gray-200/80">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/5 text-[#191919] text-xs font-semibold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>ПЕРСОНАЛЬНЫЙ ГАРАЖ & МОНИТОРИНГ ЦЕН AV.BY</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#191919] font-normal">
            Мой Гараж & Отложенные покупки
          </h2>
          <p className="text-sm text-gray-600 mt-1 max-w-2xl">
            Следите за падением цен на интересующие машины, рассчитывайте лизинг и управляйте своим автопарком в одном месте.
          </p>
        </div>

        {/* Global Tab Switcher */}
        <div className="flex items-center bg-[#E5E5E5] p-1 rounded-2xl self-start md:self-auto shadow-inner">
          <button
            onClick={() => setActiveGarageTab('deferred')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeGarageTab === 'deferred'
                ? 'bg-white text-black shadow-md'
                : 'text-gray-600 hover:text-black'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${activeGarageTab === 'deferred' ? 'text-blue-600' : 'text-gray-500'}`} />
            <span>Отложенные покупки</span>
            <span className="ml-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800">
              {deferredCars.length}
            </span>
          </button>

          <button
            onClick={() => setActiveGarageTab('owned')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeGarageTab === 'owned'
                ? 'bg-white text-black shadow-md'
                : 'text-gray-600 hover:text-black'
            }`}
          >
            <Car className={`w-4 h-4 ${activeGarageTab === 'owned' ? 'text-emerald-600' : 'text-gray-500'}`} />
            <span>Мой автопарк</span>
            <span className="ml-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
              {ownedCars.length}
            </span>
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 1. TAB: DEFERRED PURCHASES (ОТЛОЖЕННЫЕ ПОКУПКИ) */}
      {/* ======================================================== */}
      {activeGarageTab === 'deferred' && (
        <div className="space-y-6">
          {/* Quick Summary Banner & Leasing Settings */}
          <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white rounded-3xl p-5 sm:p-6 shadow-xl relative overflow-hidden">
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-1 max-w-xl">
                <div className="flex items-center gap-2 text-blue-300 text-xs font-semibold uppercase tracking-wider">
                  <BellRing className="w-4 h-4 text-amber-400 animate-bounce" />
                  <span>Умный трекинг скидок и кредитов</span>
                </div>
                <h3 className="font-serif text-xl sm:text-2xl text-white">
                  {deferredCars.length} автомобиля в вашем листе ожидания
                </h3>
                <p className="text-xs sm:text-sm text-gray-300">
                  Мы автоматически проверяем базу объявлений av.by каждые 15 минут и сообщим вам, когда продавец снизит цену.
                </p>
              </div>

              {/* Instant Leasing Parameter Bar */}
              <div className="bg-white/10 backdrop-blur-md border border-white/20 p-3.5 rounded-2xl flex flex-wrap items-center gap-4 text-xs">
                <div>
                  <div className="text-gray-300 text-[10px] uppercase font-semibold">Первый взнос:</div>
                  <div className="flex items-center gap-1 mt-1">
                    {[20, 30, 50].map((pct) => (
                      <button
                        key={pct}
                        onClick={() => setDownPaymentPercent(pct)}
                        className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                          downPaymentPercent === pct
                            ? 'bg-blue-500 text-white shadow'
                            : 'bg-white/10 text-white hover:bg-white/20'
                        }`}
                      >
                        {pct}%
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-l border-white/20 pl-3">
                  <div className="text-gray-300 text-[10px] uppercase font-semibold">Срок лизинга:</div>
                  <div className="flex items-center gap-1 mt-1">
                    {[24, 36, 48, 60].map((months) => (
                      <button
                        key={months}
                        onClick={() => setLoanPeriodMonths(months)}
                        className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                          loanPeriodMonths === months
                            ? 'bg-blue-500 text-white shadow'
                            : 'bg-white/10 text-white hover:bg-white/20'
                        }`}
                      >
                        {months / 12} г.
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Deferred Cars List */}
          {deferredCars.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-gray-200 space-y-3">
              <Bookmark className="w-12 h-12 text-gray-300 mx-auto" />
              <h4 className="text-lg font-bold text-gray-800">У вас пока нет отложенных авто</h4>
              <p className="text-sm text-gray-500 max-w-md mx-auto">
                Нажмите кнопку «В отложенные / Гараж» на любой карточке в каталоге выше, чтобы следить за падением цены.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {deferredCars.map((car) => {
                const diffToTarget = car.currentPriceUSD - car.targetPriceUSD;
                const isTargetReached = diffToTarget <= 0;
                const monthlyPayment = calculateMonthlyBYN(car.currentPriceUSD);

                return (
                  <div
                    key={car.id}
                    className="bg-white border border-gray-200/90 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
                  >
                    <div>
                      {/* Photo & Price Drop Ribbon */}
                      <div className="relative aspect-[16/10] overflow-hidden bg-gray-100">
                        <img
                          src={car.image}
                          alt={car.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />

                        {/* Price Drop Alert Badge */}
                        <div className="absolute top-3 left-3 bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-xl shadow-lg flex items-center gap-1.5">
                          <TrendingDown className="w-4 h-4" />
                          <span>Снижение: -${car.priceDropUSD.toLocaleString()}</span>
                        </div>

                        {/* Delete Button */}
                        <button
                          onClick={() => removeDeferredCar(car.id)}
                          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 backdrop-blur-md text-gray-400 hover:text-red-600 hover:bg-white flex items-center justify-center transition-all shadow"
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
                        <div>
                          <div className="text-xs text-gray-400 font-medium">Отложено: {car.savedDate} • г. {car.city}</div>
                          <h4 className="font-semibold text-lg text-[#191919] mt-0.5 line-clamp-1">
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
                        onClick={() => onContactSeller ? onContactSeller(car.sellerPhone, car.title) : alert(`Связь с продавцом: ${car.sellerPhone}`)}
                        className="flex-1 py-2.5 bg-[#191919] hover:bg-black text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-sm active:scale-95"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Позвонить ({car.sellerPhone})</span>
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
      {/* 2. TAB: OWNED CARS (МОЙ АВТОПАРК) */}
      {/* ======================================================== */}
      {activeGarageTab === 'owned' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-serif text-2xl text-[#191919] font-normal">
                Автомобили в вашей собственности ({ownedCars.length})
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Автоматическая переоценка по актуальным сделкам av.by и напоминания о техосмотре.
              </p>
            </div>

            <button
              onClick={() => setIsAddingOwned(!isAddingOwned)}
              className="px-4 py-2.5 bg-[#191919] text-white text-xs sm:text-sm font-semibold rounded-xl hover:bg-black transition-colors flex items-center justify-center gap-2 shadow-sm self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>{isAddingOwned ? 'Скрыть форму' : '+ Добавить авто в гараж'}</span>
            </button>
          </div>

          {/* Add Car Form Modal/Expandable */}
          {isAddingOwned && (
            <form onSubmit={handleAddOwnedCar} className="p-5 sm:p-6 bg-white border border-gray-200 rounded-3xl shadow-xl space-y-4 animate-fadeIn">
              <h4 className="font-semibold text-sm text-[#191919]">Добавить автомобиль в персональный гараж:</h4>
              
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
                  Сохранить в гараж
                </button>
              </div>
            </form>
          )}

          {/* Garage Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ownedCars.map((car) => {
              const isPositive = car.monthlyChangeUSD >= 0;
              return (
                <div
                  key={car.id}
                  className="bg-white border border-gray-200 rounded-3xl p-5 sm:p-6 shadow-sm hover:shadow-md transition-shadow relative flex flex-col justify-between"
                >
                  <div>
                    {/* Card Header */}
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="text-xs text-gray-400 font-medium">
                          В гараже • {car.year} г. {car.licensePlate && `• Госномер: ${car.licensePlate}`}
                        </div>
                        <h4 className="font-serif text-xl sm:text-2xl font-normal text-[#191919] mt-0.5">
                          {car.make} {car.model}
                        </h4>
                        <div className="text-xs text-gray-500 mt-1">Пробег: {car.mileageKm.toLocaleString()} км</div>
                      </div>

                      <button
                        onClick={() => removeOwnedCar(car.id)}
                        className="text-gray-300 hover:text-red-500 p-1.5 transition-colors"
                        title="Удалить из гаража"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Price Valuation & Dynamics */}
                    <div className="mt-5 p-4 bg-[#F8F8F8] border border-gray-100 rounded-2xl flex items-center justify-between">
                      <div>
                        <div className="text-[11px] uppercase tracking-wider text-gray-500 font-semibold">
                          Рыночная стоимость (av.by)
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
                        <div className="text-[10px] text-gray-400">за последние 30 дней</div>
                      </div>
                    </div>

                    {/* Maintenance Reminders */}
                    <div className="mt-4 grid grid-cols-3 gap-2 text-xs text-gray-700">
                      <div className="p-3 bg-gray-50 border border-gray-100 rounded-xl">
                        <div className="text-[10px] text-gray-400 font-medium flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-blue-500" /> Техосмотр
                        </div>
                        <div className="font-semibold text-xs mt-1">{car.nextMotDate}</div>
                      </div>

                      <div className="p-3 bg-gray-50 border border-gray-100 rounded-xl">
                        <div className="text-[10px] text-gray-400 font-medium flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3 text-emerald-500" /> Страховка
                        </div>
                        <div className="font-semibold text-xs mt-1">{car.nextInsuranceDate}</div>
                      </div>

                      <div className="p-3 bg-gray-50 border border-gray-100 rounded-xl">
                        <div className="text-[10px] text-gray-400 font-medium flex items-center gap-1">
                          <Wrench className="w-3 h-3 text-amber-500" /> Замена масла
                        </div>
                        <div className="font-semibold text-xs mt-1">{car.nextOilServiceKm.toLocaleString()} км</div>
                      </div>
                    </div>
                  </div>

                  {/* Action Button */}
                  <div className="mt-5 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                    <span className="text-gray-500">Рекомендация: Отличный момент для продажи</span>
                    <button 
                      onClick={() => onOpenComparison ? onOpenComparison() : null}
                      className="font-semibold text-[#191919] hover:underline flex items-center gap-1"
                    >
                      <span>Оценить и выставить на av.by</span>
                      <ArrowRight className="w-3.5 h-3.5" />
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
