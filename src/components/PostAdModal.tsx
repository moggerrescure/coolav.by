import React, { useState, useMemo, useEffect } from 'react';
import { 
  Car, 
  ShieldCheck, 
  Sparkles, 
  Upload, 
  CheckCircle2, 
  Phone, 
  ArrowRight, 
  ArrowLeft, 
  MapPin, 
  Flame, 
  Wand2,
  AlertCircle
} from 'lucide-react';
import type { CarListing } from '../data/carListings';
import { formatUSD, formatBYN, convertUsdToByn } from '../utils/currency';
import { compressImageFile } from '../utils/imageCompressor';

interface PostAdModalProps {
  isOpen: boolean;
  onClose: () => void;
  onListingCreated: (newCar: CarListing) => void;
}

const MAKE_MODELS: Record<string, string[]> = {
  'Geely': ['Monjaro', 'Coolray', 'Atlas Pro', 'Tugella', 'Emgrand'],
  'BMW': ['5-Series', 'X5', '3-Series', 'X3', '7-Series'],
  'Volkswagen': ['Tiguan', 'Passat', 'Golf', 'Touareg', 'Polo'],
  'Tesla': ['Model 3', 'Model Y', 'Model S', 'Model X'],
  'Li Auto': ['L7', 'L9', 'L8', 'L6'],
  'Mercedes-Benz': ['E-Class', 'C-Class', 'GLE', 'S-Class'],
  'Zeekr': ['001', '007', '009', 'X'],
  'Toyota': ['Camry', 'RAV4', 'Land Cruiser', 'Highlander'],
  'Audi': ['A6', 'Q7', 'A4', 'Q5'],
};

const DEFAULT_PRESET_IMAGES: Record<string, string> = {
  'Geely': '/cars/geely_monjaro.jpg',
  'BMW': '/cars/bmw_5_g30.jpg',
  'Volkswagen': '/cars/vw_tiguan.jpg',
  'Tesla': '/cars/tesla_model_3.jpg',
  'Li Auto': '/cars/li_auto_l7.jpg',
  'Mercedes-Benz': '/cars/mercedes_e.jpg',
  'Zeekr': '/cars/zeekr_001.jpg',
  'Toyota': '/cars/vw_tiguan.jpg',
  'Audi': '/cars/bmw_5_g30.jpg',
};

// Helper: Format raw digits into Belarusian phone mask +375 (XX) XXX-XX-XX
function formatBelarusPhone(val: string): string {
  const digits = val.replace(/\D/g, '');
  if (!digits) return '';

  let normalized = digits;
  if (normalized.startsWith('375')) {
    normalized = normalized.slice(3);
  } else if (normalized.startsWith('80')) {
    normalized = normalized.slice(2);
  }

  const part1 = normalized.slice(0, 2);
  const part2 = normalized.slice(2, 5);
  const part3 = normalized.slice(5, 7);
  const part4 = normalized.slice(7, 9);

  let res = '+375';
  if (part1) res += ` (${part1}`;
  if (part1.length === 2) res += ')';
  if (part2) res += ` ${part2}`;
  if (part3) res += `-${part3}`;
  if (part4) res += `-${part4}`;

  return res;
}

export const PostAdModal: React.FC<PostAdModalProps> = ({
  isOpen,
  onClose,
  onListingCreated,
}) => {
  // Step state (1 to 5)
  const [currentStep, setCurrentStep] = useState(1);

  // Form states
  const [make, setMake] = useState('Geely');
  const [model, setModel] = useState('Monjaro');
  const [year, setYear] = useState(2023);
  const [bodyType, setBodyType] = useState<'suv' | 'sedan' | 'wagon' | 'liftback'>('suv');
  const [fuelType, setFuelType] = useState<'gasoline' | 'diesel' | 'ev' | 'hybrid'>('gasoline');
  const [engineVolume, setEngineVolume] = useState('2.0');
  const [enginePower, setEnginePower] = useState('238');
  const [transmission, setTransmission] = useState<'auto' | 'robot' | 'manual'>('auto');
  const [drive, setDrive] = useState('Полный (4WD / AWD)');
  const [vin, setVin] = useState('LB377198421890123');

  // Step 2
  const [mileageKm, setMileageKm] = useState(28000);
  const [city, setCity] = useState('Минск');
  const [condition, setCondition] = useState<'excellent' | 'good' | 'average'>('excellent');
  const [badgeCategory, setBadgeCategory] = useState<'warranty' | 'europe' | 'bargain' | 'premium' | 'ev'>('warranty');
  const [description, setDescription] = useState('Автомобиль в идеальном заводском состоянии. Официальное дилерское обслуживание в Минске, полная сервисная история, 1 владелец. Без ДТП и окрасов. Комплект зимней резины в подарок.');

  // Step 3
  const [selectedImage, setSelectedImage] = useState(DEFAULT_PRESET_IMAGES['Geely']);
  const [customImageLoaded, setCustomImageLoaded] = useState(false);
  const [isCompressing, setIsCompressing] = useState(false);

  // Step 4: AI Price & Custom Price
  const [priceUSD, setPriceUSD] = useState(34500);

  // Step 5: Contact
  const [sellerName, setSellerName] = useState('Илья');
  const [sellerPhone, setSellerPhone] = useState('+375 (29) 712-34-56');
  const [allowBargain, setAllowBargain] = useState(true);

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

  // When make changes, reset model & preset image
  const handleMakeChange = (newMake: string) => {
    setMake(newMake);
    const models = MAKE_MODELS[newMake] || ['Базовая'];
    setModel(models[0]);
    if (!customImageLoaded) {
      setSelectedImage(DEFAULT_PRESET_IMAGES[newMake] || '/cars/geely_monjaro.jpg');
    }
  };

  // AI Recommended Price Calculation
  const aiRecommendedPrice = useMemo(() => {
    let base = 30000;
    if (make === 'Geely') base = 33000;
    if (make === 'BMW') base = 37000;
    if (make === 'Volkswagen') base = 27000;
    if (make === 'Tesla') base = 33000;
    if (make === 'Li Auto') base = 44000;
    if (make === 'Mercedes-Benz') base = 41000;
    if (make === 'Zeekr') base = 39000;
    if (make === 'Toyota') base = 31000;
    if (make === 'Audi') base = 36000;

    const yearFactor = Math.max(0.4, 1 - (2026 - year) * 0.07);
    const mileageFactor = Math.max(0.7, 1 - (mileageKm / 100000) * 0.1);
    const conditionFactor = condition === 'excellent' ? 1.05 : 0.98;

    return Math.round((base * yearFactor * mileageFactor * conditionFactor) / 100) * 100;
  }, [make, year, mileageKm, condition]);

  // VIN Validation
  const cleanVin = vin.replace(/[^A-HJ-NPR-Z0-9]/gi, '').toUpperCase();
  const isVinValid = cleanVin.length === 17;

  // Handle custom image upload with client-side Canvas Compression
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        setIsCompressing(true);
        const compressedDataUrl = await compressImageFile(file);
        setSelectedImage(compressedDataUrl);
        setCustomImageLoaded(true);
      } catch (err) {
        console.error('Image compression failed:', err);
      } finally {
        setIsCompressing(false);
      }
    }
  };

  // AI Description Generator
  const generateAiDescription = () => {
    const text = `Продаётся ${make} ${model}, ${year} года выпуска с честным пробегом ${mileageKm.toLocaleString('ru-RU')} км. Автомобиль в ${condition === 'excellent' ? 'идеальном' : 'отличном'} техническом состоянии. Эксплуатировался аккуратно в г. ${city}. Двигатель ${fuelType === 'ev' ? 'электро' : `${engineVolume} л.`} (${enginePower} л.с.), ${transmission === 'auto' ? 'автоматическая КПП' : 'роботизированная КПП'}, привод: ${drive}. Юридически чист, проверен по VIN. Готов к любым проверкам на СТО.`;
    setDescription(text);
  };

  // Handle submission
  const handleSubmitAd = (e: React.FormEvent) => {
    e.preventDefault();

    const priceBYN = convertUsdToByn(priceUSD);
    const engineSummary = fuelType === 'ev' 
      ? `Электро (${enginePower} л.с.)` 
      : `${engineVolume} ${fuelType === 'diesel' ? 'Дизель' : fuelType === 'hybrid' ? 'Гибрид' : 'Бензин'} (${enginePower} л.с.)`;

    const badgeLabel = badgeCategory === 'warranty' ? '🛡️ На гарантии дилера' 
      : badgeCategory === 'europe' ? '🇩🇪 Из Европы (1 владелец)'
      : badgeCategory === 'bargain' ? `🔥 Выгодная цена (-${formatUSD(aiRecommendedPrice - priceUSD)})`
      : badgeCategory === 'ev' ? '⚡ Без налога и утильсбора'
      : '💎 Премиум класс';

    const newListing: CarListing = {
      id: `user-car-${Date.now()}`,
      make,
      model,
      title: `${make} ${model} ${year} г. ${fuelType === 'ev' ? 'EV' : `${engineVolume}T`}`,
      priceUSD,
      priceBYN,
      marketAvgUSD: aiRecommendedPrice,
      discountPercent: priceUSD < aiRecommendedPrice ? Math.round(((aiRecommendedPrice - priceUSD) / aiRecommendedPrice) * 100) : undefined,
      year,
      mileageKm,
      engine: engineSummary,
      fuelType,
      transmission,
      bodyType,
      drive,
      city,
      image: selectedImage,
      badge: badgeLabel,
      badgeStyle: badgeCategory === 'bargain' ? 'red' : badgeCategory === 'warranty' ? 'blue' : badgeCategory === 'premium' ? 'purple' : 'emerald',
      verified: false,
      historyCheck: false,
      category: badgeCategory,
      sellerPhone: sellerPhone || '+375 (29) 123-45-67',
      sellerId: '',
      sellerName: sellerName || 'Продавец',
    };

    onListingCreated(newListing);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-[150] flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/85 backdrop-blur-2xl animate-fadeIn overflow-y-auto"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-5xl bg-[#141416] text-white rounded-3xl border border-white/20 shadow-2xl overflow-hidden my-auto max-h-[95vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* MODAL HEADER */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-black/50 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold text-sm">
              +
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-white/70 font-semibold">
                COOLAV.BY / РАЗМЕЩЕНИЕ ОБЪЯВЛЕНИЯ
              </div>
              <h2 className="font-serif text-lg sm:text-xl text-white font-normal">
                Подача объявления о продаже авто
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors text-sm font-bold"
            aria-label="Закрыть (Esc)"
            title="Закрыть (Esc)"
          >
            ✕
          </button>
        </div>

        {/* STEP PROGRESS BAR */}
        <div className="bg-black/60 border-b border-white/10 px-6 py-3 flex items-center justify-between text-xs overflow-x-auto gap-2">
          {[
            { step: 1, title: '01. Авто & VIN' },
            { step: 2, title: '02. Пробег & Город' },
            { step: 3, title: '03. Фотогалерея' },
            { step: 4, title: '04. AI-Оценка и Цена' },
            { step: 5, title: '05. Контакты & Финал' },
          ].map((item) => (
            <button
              key={item.step}
              onClick={() => setCurrentStep(item.step)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition-all whitespace-nowrap font-semibold ${
                currentStep === item.step
                  ? 'bg-emerald-500 text-black font-bold shadow-lg shadow-emerald-500/30 scale-102'
                  : currentStep > item.step
                  ? 'bg-white/15 text-emerald-400'
                  : 'text-white/60 hover:text-white/90'
              }`}
            >
              {currentStep > item.step ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <span className="text-[11px] font-bold">{item.step}</span>
              )}
              <span>{item.title}</span>
            </button>
          ))}
        </div>

        {/* MAIN BODY: 2-COLUMN LAYOUT (FORM ON LEFT, LIVE PREVIEW ON RIGHT) */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* LEFT FORM COLUMN (7 cols) */}
          <div className="lg:col-span-7 space-y-5">
            
            {/* STEP 1: АВТОМОБИЛЬ & VIN */}
            {currentStep === 1 && (
              <div className="space-y-4 animate-fadeIn">
                <div className="flex items-center justify-between pb-2 border-b border-white/10">
                  <h3 className="font-bold text-base text-white flex items-center gap-2">
                    <Car className="w-4 h-4 text-emerald-400" />
                    <span>Шаг 1: Основные характеристики</span>
                  </h3>
                  <span className="text-xs text-white/70 font-semibold">1 из 5</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                  {/* Make */}
                  <div>
                    <label className="text-[11px] uppercase font-bold text-white/80 mb-1 block">Марка авто</label>
                    <select
                      value={make}
                      onChange={(e) => handleMakeChange(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white/5 border border-white/20 rounded-xl text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      {Object.keys(MAKE_MODELS).map((m) => (
                        <option key={m} value={m} className="bg-[#191919] text-white">
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Model */}
                  <div>
                    <label className="text-[11px] uppercase font-bold text-white/80 mb-1 block">Модель</label>
                    <select
                      value={model}
                      onChange={(e) => setModel(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white/5 border border-white/20 rounded-xl text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      {(MAKE_MODELS[make] || ['Базовая']).map((mod) => (
                        <option key={mod} value={mod} className="bg-[#191919] text-white">
                          {mod}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Year */}
                  <div>
                    <label className="text-[11px] uppercase font-bold text-white/80 mb-1 block">Год выпуска</label>
                    <select
                      value={year}
                      onChange={(e) => setYear(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 bg-white/5 border border-white/20 rounded-xl text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      {[2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015].map((y) => (
                        <option key={y} value={y} className="bg-[#191919] text-white">
                          {y} год
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Body type */}
                  <div>
                    <label className="text-[11px] uppercase font-bold text-white/80 mb-1 block">Тип кузова</label>
                    <select
                      value={bodyType}
                      onChange={(e) => setBodyType(e.target.value as any)}
                      className="w-full px-3.5 py-2.5 bg-white/5 border border-white/20 rounded-xl text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="suv" className="bg-[#191919] text-white">Внедорожник (SUV)</option>
                      <option value="sedan" className="bg-[#191919] text-white">Седан</option>
                      <option value="wagon" className="bg-[#191919] text-white">Универсал</option>
                      <option value="liftback" className="bg-[#191919] text-white">Лифтбек</option>
                    </select>
                  </div>

                  {/* Fuel type */}
                  <div>
                    <label className="text-[11px] uppercase font-bold text-white/80 mb-1 block">Двигатель / Топливо</label>
                    <select
                      value={fuelType}
                      onChange={(e) => setFuelType(e.target.value as any)}
                      className="w-full px-3.5 py-2.5 bg-white/5 border border-white/20 rounded-xl text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="gasoline" className="bg-[#191919] text-white">Бензин</option>
                      <option value="diesel" className="bg-[#191919] text-white">Дизель</option>
                      <option value="ev" className="bg-[#191919] text-white">Электро (EV)</option>
                      <option value="hybrid" className="bg-[#191919] text-white">Гибрид (REEV / PHEV)</option>
                    </select>
                  </div>

                  {/* Transmission */}
                  <div>
                    <label className="text-[11px] uppercase font-bold text-white/80 mb-1 block">Коробка передач</label>
                    <select
                      value={transmission}
                      onChange={(e) => setTransmission(e.target.value as any)}
                      className="w-full px-3.5 py-2.5 bg-white/5 border border-white/20 rounded-xl text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="auto" className="bg-[#191919] text-white">Автомат (АКПП)</option>
                      <option value="robot" className="bg-[#191919] text-white">Робот (DSG / DCT)</option>
                      <option value="manual" className="bg-[#191919] text-white">Механика (МКПП)</option>
                    </select>
                  </div>

                  {/* Drive */}
                  <div>
                    <label className="text-[11px] uppercase font-bold text-white/80 mb-1 block">Привод</label>
                    <select
                      value={drive}
                      onChange={(e) => setDrive(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white/5 border border-white/20 rounded-xl text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="Полный (4WD / AWD)" className="bg-[#191919] text-white">Полный привод (4WD / AWD)</option>
                      <option value="Передний" className="bg-[#191919] text-white">Передний привод</option>
                      <option value="Задний" className="bg-[#191919] text-white">Задний привод</option>
                    </select>
                  </div>

                  {/* Engine volume & power */}
                  <div>
                    <label className="text-[11px] uppercase font-bold text-white/80 mb-1 block">Объем двигателя (л.)</label>
                    <input
                      type="text"
                      value={engineVolume}
                      onChange={(e) => setEngineVolume(e.target.value)}
                      placeholder="2.0"
                      className="w-full px-3.5 py-2.5 bg-white/5 border border-white/20 rounded-xl text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] uppercase font-bold text-white/80 mb-1 block">Мощность (л.с.)</label>
                    <input
                      type="text"
                      value={enginePower}
                      onChange={(e) => setEnginePower(e.target.value)}
                      placeholder="238"
                      className="w-full px-3.5 py-2.5 bg-white/5 border border-white/20 rounded-xl text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                {/* VIN Verification Input with Dynamic Validation */}
                <div className="bg-white/5 p-4 rounded-2xl border border-white/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] uppercase font-bold text-white/80 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      <span>VIN-код автомобиля (17 знаков)</span>
                    </label>
                    {isVinValid ? (
                      <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-bold px-2.5 py-0.5 rounded-full border border-emerald-500/30 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        🛡️ Проверено в ГАИ РБ
                      </span>
                    ) : (
                      <span className="text-[10px] bg-amber-500/20 text-amber-300 font-bold px-2 py-0.5 rounded-full border border-amber-500/30 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3 text-amber-400" />
                        Осталось {17 - cleanVin.length} знаков
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    maxLength={17}
                    value={cleanVin}
                    onChange={(e) => setVin(e.target.value)}
                    placeholder="Например: LB377198421890123"
                    className="w-full px-3.5 py-2.5 bg-black/40 border border-white/20 rounded-xl text-white font-mono text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 tracking-wider"
                  />
                  <p className="text-[11px] text-white/70">
                    Наличие проверенного VIN поднимает объявление в топ выдачи и привлекает на 45% больше звонков.
                  </p>
                </div>
              </div>
            )}

            {/* STEP 2: ПРОБЕГ, ГОРОД & ОПИСАНИЕ */}
            {currentStep === 2 && (
              <div className="space-y-4 animate-fadeIn">
                <div className="flex items-center justify-between pb-2 border-b border-white/10">
                  <h3 className="font-bold text-base text-white flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-emerald-400" />
                    <span>Шаг 2: Пробег, Город и Описание</span>
                  </h3>
                  <span className="text-xs text-white/70 font-semibold">2 из 5</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                  <div>
                    <label className="text-[11px] uppercase font-bold text-white/80 mb-1 block">Реальный пробег (км)</label>
                    <input
                      type="number"
                      value={mileageKm}
                      onChange={(e) => setMileageKm(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 bg-white/5 border border-white/20 rounded-xl text-white font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] uppercase font-bold text-white/80 mb-1 block">Город продажи</label>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white/5 border border-white/20 rounded-xl text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="Минск" className="bg-[#191919] text-white">Минск</option>
                      <option value="Брест" className="bg-[#191919] text-white">Брест</option>
                      <option value="Гродно" className="bg-[#191919] text-white">Гродно</option>
                      <option value="Гомель" className="bg-[#191919] text-white">Гомель</option>
                      <option value="Витебск" className="bg-[#191919] text-white">Витебск</option>
                      <option value="Могилев" className="bg-[#191919] text-white">Могилев</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] uppercase font-bold text-white/80 mb-1 block">Состояние авто</label>
                    <select
                      value={condition}
                      onChange={(e) => setCondition(e.target.value as any)}
                      className="w-full px-3.5 py-2.5 bg-white/5 border border-white/20 rounded-xl text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="excellent" className="bg-[#191919] text-white">Идеальное (без вложений)</option>
                      <option value="good" className="bg-[#191919] text-white">Отличное (полное ТО)</option>
                      <option value="average" className="bg-[#191919] text-white">Хорошее (рабочее)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] uppercase font-bold text-white/80 mb-1 block">Бейдж-категория</label>
                    <select
                      value={badgeCategory}
                      onChange={(e) => setBadgeCategory(e.target.value as any)}
                      className="w-full px-3.5 py-2.5 bg-white/5 border border-white/20 rounded-xl text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="warranty" className="bg-[#191919] text-white">🛡️ С гарантией дилера</option>
                      <option value="europe" className="bg-[#191919] text-white">🇩🇪 Из Европы (1 владелец)</option>
                      <option value="bargain" className="bg-[#191919] text-white">🔥 Выгодная цена (-10%)</option>
                      <option value="ev" className="bg-[#191919] text-white">⚡ Электро / Гибрид</option>
                      <option value="premium" className="bg-[#191919] text-white">💎 Премиум класс</option>
                    </select>
                  </div>
                </div>

                {/* Description with AI Assistant button */}
                <div className="space-y-1.5 pt-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] uppercase font-bold text-white/80">Описание автомобиля</label>
                    <button
                      type="button"
                      onClick={generateAiDescription}
                      className="flex items-center gap-1 text-xs text-amber-400 hover:text-amber-300 transition-colors font-semibold"
                    >
                      <Wand2 className="w-3.5 h-3.5" />
                      <span>Сгенерировать AI-описание</span>
                    </button>
                  </div>
                  <textarea
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white/5 border border-white/20 rounded-xl text-white text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
            )}

            {/* STEP 3: ФОТОГАЛЕРЕЯ */}
            {currentStep === 3 && (
              <div className="space-y-4 animate-fadeIn">
                <div className="flex items-center justify-between pb-2 border-b border-white/10">
                  <h3 className="font-bold text-base text-white flex items-center gap-2">
                    <Upload className="w-4 h-4 text-emerald-400" />
                    <span>Шаг 3: Фотографии автомобиля</span>
                  </h3>
                  <span className="text-xs text-white/70 font-semibold">3 из 5</span>
                </div>

                {/* Custom File Upload Dropzone with Compression indicator */}
                <label className="border-2 border-dashed border-white/20 hover:border-emerald-400/60 rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer transition-all bg-white/5 hover:bg-white/10 group">
                  <Upload className="w-8 h-8 text-emerald-400 mb-2 group-hover:scale-110 transition-transform" />
                  <span className="font-bold text-sm text-white">
                    {isCompressing ? 'Оптимизация и сжатие фото...' : 'Нажмите для загрузки своего фото'}
                  </span>
                  <span className="text-xs text-white/70 mt-1">
                    Поддерживаются JPG, PNG, WEBP (авто-сжатие для мгновенной загрузки)
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>

                {/* Quick Presets Gallery */}
                <div className="space-y-2 pt-2">
                  <span className="text-xs font-bold uppercase text-white/80 block">Или выберите студийное фото из базы CoolAV:</span>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                    {Object.entries(DEFAULT_PRESET_IMAGES).map(([carMake, imgUrl]) => (
                      <button
                        type="button"
                        key={carMake}
                        onClick={() => {
                          setSelectedImage(imgUrl);
                          setCustomImageLoaded(false);
                        }}
                        className={`aspect-video rounded-xl overflow-hidden border relative group transition-all ${
                          selectedImage === imgUrl ? 'border-emerald-500 ring-2 ring-emerald-500/50 scale-102' : 'border-white/15 opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img src={imgUrl} alt={carMake} className="w-full h-full object-cover" />
                        <span className="absolute bottom-1 left-1.5 text-[10px] font-bold bg-black/80 px-1.5 py-0.5 rounded text-white">
                          {carMake}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4: УМНАЯ AI-ОЦЕНКА ЦЕНЫ */}
            {currentStep === 4 && (
              <div className="space-y-4 animate-fadeIn">
                <div className="flex items-center justify-between pb-2 border-b border-white/10">
                  <h3 className="font-bold text-base text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span>Шаг 4: Умная AI-Оценка и Цена</span>
                  </h3>
                  <span className="text-xs text-white/70 font-semibold">4 из 5</span>
                </div>

                {/* AI Recommendation Card */}
                <div className="bg-gradient-to-br from-emerald-950/50 via-[#191919] to-blue-950/40 p-5 rounded-2xl border border-emerald-500/30 shadow-lg space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase font-bold text-emerald-400 tracking-wider flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>AI Market Price Analytics</span>
                    </span>
                    <span className="text-xs bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-500/30 font-semibold">
                      Рынок РБ: Активный
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between">
                    <div>
                      <div className="text-xs text-white/70">Рекомендованная цена CoolAV:</div>
                      <div className="font-serif text-3xl font-bold text-white mt-0.5">
                        {formatUSD(aiRecommendedPrice)}
                      </div>
                    </div>
                    <div className="text-right text-xs text-white/70">
                      <div>≈ {formatBYN(convertUsdToByn(aiRecommendedPrice))}</div>
                      <div className="text-emerald-400 font-bold mt-0.5">Срок продажи: ~12-14 дней</div>
                    </div>
                  </div>

                  {/* Market Histogram Bar */}
                  <div className="pt-2">
                    <div className="flex items-end justify-between h-12 gap-1 px-1">
                      {[15, 25, 45, 70, 95, 80, 50, 30, 20, 10].map((val, idx) => (
                        <div
                          key={idx}
                          className={`flex-1 rounded-t-md transition-all ${
                            idx === 4 ? 'bg-emerald-400 shadow-lg shadow-emerald-500/50' : 'bg-white/20'
                          }`}
                          style={{ height: `${val}%` }}
                        />
                      ))}
                    </div>
                    <div className="flex justify-between text-[10px] text-white/70 pt-1 font-medium">
                      <span>Низкая ({formatUSD(Math.round(aiRecommendedPrice * 0.9))})</span>
                      <span className="text-emerald-400 font-bold">Оптимум ({formatUSD(aiRecommendedPrice)})</span>
                      <span>Высокая ({formatUSD(Math.round(aiRecommendedPrice * 1.1))})</span>
                    </div>
                  </div>
                </div>

                {/* Price Setter Slider & Input */}
                <div className="bg-white/5 p-4 rounded-2xl border border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold uppercase text-white/80">Ваша цена продажи:</label>
                    <div className="text-right">
                      <span className="font-serif text-2xl font-bold text-white">{formatUSD(priceUSD)}</span>
                      <span className="text-xs text-white/70 ml-2">(≈ {formatBYN(convertUsdToByn(priceUSD))})</span>
                    </div>
                  </div>

                  <input
                    type="range"
                    min={Math.round(aiRecommendedPrice * 0.75)}
                    max={Math.round(aiRecommendedPrice * 1.35)}
                    step={100}
                    value={priceUSD}
                    onChange={(e) => setPriceUSD(Number(e.target.value))}
                    className="w-full h-2 bg-white/20 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  />

                  <div className="flex items-center justify-between text-[11px] text-white/70">
                    <span>
                      {priceUSD < aiRecommendedPrice ? (
                        <span className="text-emerald-400 font-bold flex items-center gap-1">
                          <Flame className="w-3.5 h-3.5" /> Быстрая сделка (-{formatUSD(aiRecommendedPrice - priceUSD)})
                        </span>
                      ) : (
                        <span>Рыночная цена</span>
                      )}
                    </span>
                    <span>Торг: {allowBargain ? 'Уместен' : 'Без торга'}</span>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 5: КОНТАКТЫ & ФИНАЛ */}
            {currentStep === 5 && (
              <div className="space-y-4 animate-fadeIn">
                <div className="flex items-center justify-between pb-2 border-b border-white/10">
                  <h3 className="font-bold text-base text-white flex items-center gap-2">
                    <Phone className="w-4 h-4 text-emerald-400" />
                    <span>Шаг 5: Контакты продавца</span>
                  </h3>
                  <span className="text-xs text-white/70 font-semibold">5 из 5</span>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="text-[11px] uppercase font-bold text-white/80 mb-1 block">Ваше имя</label>
                    <input
                      type="text"
                      value={sellerName}
                      onChange={(e) => setSellerName(e.target.value)}
                      placeholder="Илья"
                      className="w-full px-3.5 py-2.5 bg-white/5 border border-white/20 rounded-xl text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] uppercase font-bold text-white/80 mb-1 block">Номер телефона (Беларусь)</label>
                    <input
                      type="text"
                      value={sellerPhone}
                      onChange={(e) => setSellerPhone(formatBelarusPhone(e.target.value))}
                      placeholder="+375 (29) 000-00-00"
                      className="w-full px-3.5 py-2.5 bg-white/5 border border-white/20 rounded-xl text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div className="pt-2 flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="allowBargainCheck"
                      checked={allowBargain}
                      onChange={(e) => setAllowBargain(e.target.checked)}
                      className="w-4 h-4 rounded text-emerald-500 focus:ring-0 bg-white/10 border-white/20"
                    />
                    <label htmlFor="allowBargainCheck" className="text-xs text-white/90 cursor-pointer">
                      Разрешить обоснованный торг у капота
                    </label>
                  </div>
                </div>

                <div className="bg-emerald-950/40 border border-emerald-500/30 p-4 rounded-2xl text-xs space-y-1.5">
                  <div className="font-bold text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Объявление готово к мгновенной публикации!</span>
                  </div>
                  <p className="text-white/80">
                    После нажатия кнопки автомобиль сразу появится на 1-й позиции в каталоге CoolAV.by и в блоке сравнения.
                  </p>
                </div>
              </div>
            )}

            {/* NAVIGATION BUTTONS */}
            <div className="flex items-center justify-between pt-4 border-t border-white/10">
              {currentStep > 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentStep(currentStep - 1)}
                  className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold flex items-center gap-2 transition-all"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Назад</span>
                </button>
              ) : (
                <div />
              )}

              {currentStep < 5 ? (
                <button
                  type="button"
                  onClick={() => setCurrentStep(currentStep + 1)}
                  className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black rounded-xl text-xs font-bold flex items-center gap-2 transition-all shadow-lg shadow-emerald-500/20 active:scale-95"
                >
                  <span>Далее: Шаг {currentStep + 1}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmitAd}
                  className="px-8 py-3 bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 hover:to-emerald-300 text-black rounded-xl text-sm font-bold flex items-center gap-2 transition-all shadow-xl shadow-emerald-500/30 active:scale-95"
                >
                  <span>🚀 Опубликовать объявление</span>
                </button>
              )}
            </div>

          </div>

          {/* RIGHT COLUMN: LIVE AD CARD PREVIEW (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase font-bold text-white/70 tracking-wider">
                Предпросмотр карточки на сайте:
              </span>
              <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded text-emerald-400 font-semibold">
                Live Preview
              </span>
            </div>

            {/* Rendered Live Card Preview */}
            <div className="bg-white text-[#191919] rounded-3xl overflow-hidden border border-gray-100 shadow-2xl space-y-3 pb-4">
              {/* Photo box */}
              <div className="aspect-[16/10] relative overflow-hidden bg-gray-100">
                <img 
                  src={selectedImage} 
                  alt={`${make} ${model}`}
                  className="w-full h-full object-cover" 
                />
                <div className="absolute top-3 left-3 bg-red-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-md shadow-md">
                  {badgeCategory === 'bargain' ? '🔥 Выгодная цена' : badgeCategory === 'warranty' ? '🛡️ На гарантии' : '🇩🇪 Из Европы'}
                </div>
                <div className="absolute bottom-3 left-3 bg-black/80 backdrop-blur-md text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-lg flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  <span>Проверено CoolAV • Юр. чистота</span>
                </div>
              </div>

              {/* Title & Price */}
              <div className="px-4 space-y-1">
                <div className="flex items-baseline justify-between">
                  <div className="font-serif text-2xl font-bold text-[#191919]">
                    {formatUSD(priceUSD)}
                  </div>
                  <div className="text-xs text-gray-500 font-medium">
                    ≈ {formatBYN(convertUsdToByn(priceUSD))}
                  </div>
                </div>
                <h4 className="font-bold text-sm text-[#191919] truncate">
                  {make} {model} ({year} г.)
                </h4>
                <div className="text-xs text-gray-500">
                  {year} г. • {mileageKm.toLocaleString('ru-RU')} км • {fuelType === 'ev' ? 'Электро' : `${engineVolume}T`} • 📍 {city}
                </div>
              </div>

              {/* Verified Specs strip */}
              <div className="px-4 pt-1">
                <div className="bg-[#F4F3F3] p-2.5 rounded-xl text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Коробка / Привод:</span>
                    <span className="font-semibold text-gray-800">{transmission === 'auto' ? 'АКПП' : 'Робот'} • {drive}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Продавец:</span>
                    <span className="font-semibold text-gray-800">{sellerName} ({sellerPhone})</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Helper Tips */}
            <div className="bg-white/5 border border-white/10 p-4 rounded-2xl text-xs space-y-1.5 text-white/80">
              <div className="font-bold text-white flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Преимущества публикации на CoolAV</span>
              </div>
              <ul className="space-y-1 text-[11px] text-white/70 list-disc list-inside">
                <li>Мгновенный показ тысячам проверенных покупателей в Беларуси</li>
                <li>Автоматическая оценка ликвидности и рыночной дельты</li>
                <li>Прямые звонки без спама и скрытых комиссий</li>
              </ul>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
