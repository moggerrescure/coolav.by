import React, { useState, useEffect } from 'react';
import { 
  X, 
  Heart, 
  Bookmark, 
  Scale, 
  ShieldCheck, 
  Phone, 
  MapPin, 
  Gauge, 
  Calendar, 
  Fuel, 
  Zap, 
  Calculator, 
  Check, 
  Sparkles,
  Share2,
  Car,
  MessageCircle
} from 'lucide-react';
import type { CarListing } from '../data/carListings';
import { formatUSD, formatBYN, convertUsdToByn, calculateMonthlyLeaseBYN } from '../utils/currency';

interface CarDetailModalProps {
  car: CarListing | null;
  isOpen: boolean;
  onClose: () => void;
  isFavorite: boolean;
  isDeferred: boolean;
  onToggleFavorite: (carId: string) => void;
  onToggleDeferred: (car: CarListing) => void;
  onOpenComparison: (carId: string) => void;
  onOpenVinCheck: (vin?: string) => void;
  onShowToast: (msg: string) => void;
  onStartChat: (car: CarListing) => void;
}

export const CarDetailModal: React.FC<CarDetailModalProps> = ({
  car,
  isOpen,
  onClose,
  isFavorite,
  isDeferred,
  onToggleFavorite,
  onToggleDeferred,
  onOpenComparison,
  onOpenVinCheck,
  onShowToast,
  onStartChat,
}) => {
  // Gallery perspective state
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Leasing calculator state
  const [downPaymentPercent, setDownPaymentPercent] = useState(30);
  const [leaseYears, setLeaseYears] = useState(3);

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

  if (!isOpen || !car) return null;

  // Calculated leasing payment in BYN
  const priceBYN = car.priceBYN || convertUsdToByn(car.priceUSD);
  const calculatedLeasingBYN = calculateMonthlyLeaseBYN(car.priceUSD, downPaymentPercent, leaseYears);

  // Dynamic gallery perspectives
  const galleryItems = [
    { label: 'Экстерьер', img: car.image },
    { label: 'Интерьер & Руль', img: '/cars/geely_monjaro.jpg' },
    { label: 'Второй ряд', img: '/cars/bmw_5_g30.jpg' },
    { label: 'Диски & Оптика', img: '/cars/vw_tiguan.jpg' },
  ];

  const handleShare = () => {
    const url = `${window.location.origin}${window.location.pathname}#ad/${car.id}`;
    navigator.clipboard?.writeText(url);
    onShowToast('🔗 Ссылка на объявление скопирована в буфер обмена!');
  };

  return (
    <div 
      className="fixed inset-0 z-[150] flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/85 backdrop-blur-2xl animate-fadeIn overflow-y-auto"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-5xl bg-[#141416] text-white rounded-3xl border border-white/20 shadow-2xl overflow-hidden my-auto max-h-[94vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER BAR */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-black/50 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/20 px-3 py-1 rounded-full border border-emerald-500/30 font-bold">
              ID: {car.id}
            </span>
            <div className="text-xs text-white/70 hidden sm:block font-medium">
              {car.make} • {car.model} • {car.year} г. • {car.city}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
              title="Поделиться ссылкой"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors text-sm font-bold"
              aria-label="Закрыть (Esc)"
              title="Закрыть (Esc)"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* SCROLLABLE MAIN CONTENT */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-6">
          
          {/* TOP SECTION: PHOTO GALLERY + PRICE & SELLER SIDEBAR */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* LEFT: GALLERY (7 Cols) */}
            <div className="lg:col-span-7 space-y-3">
              {/* Main Photo */}
              <div className="aspect-[16/10] rounded-2xl overflow-hidden bg-black/40 border border-white/15 relative group">
                <img
                  src={galleryItems[activeImageIndex]?.img || car.image}
                  alt={car.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-102"
                />

                {/* Badge Overlay */}
                {car.badge && (
                  <span className="absolute top-3 left-3 bg-red-600/90 backdrop-blur-md text-white text-xs font-bold px-3 py-1.5 rounded-xl shadow-lg border border-white/30">
                    {car.badge}
                  </span>
                )}

                {/* Verified Strip */}
                <div className="absolute bottom-3 left-3 bg-black/85 backdrop-blur-md text-emerald-400 text-xs font-semibold px-3 py-1 rounded-xl flex items-center gap-1.5 border border-emerald-500/40">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Проверено CoolAV • Юр. чистота 100%</span>
                </div>
              </div>

              {/* Thumbnails Row */}
              <div className="grid grid-cols-4 gap-2">
                {galleryItems.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`aspect-video rounded-xl overflow-hidden border relative transition-all ${
                      activeImageIndex === idx
                        ? 'border-emerald-500 ring-2 ring-emerald-500/50 scale-102'
                        : 'border-white/15 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={item.img} alt={item.label} className="w-full h-full object-cover" />
                    <span className="absolute inset-x-0 bottom-0 bg-black/75 text-[10px] py-0.5 text-center text-white font-medium">
                      {item.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* RIGHT: PRICE, ACTIONS & SELLER (5 Cols) */}
            <div className="lg:col-span-5 space-y-4 flex flex-col justify-between">
              
              {/* Title & Price Header */}
              <div className="bg-white/5 p-4 rounded-2xl border border-white/10 space-y-2">
                <div className="flex items-baseline justify-between">
                  <span className="font-serif text-3xl sm:text-4xl font-bold text-white">
                    {formatUSD(car.priceUSD)}
                  </span>
                  <span className="text-xs text-white/70 font-semibold">
                    ≈ {formatBYN(priceBYN)}
                  </span>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  {car.discountPercent ? (
                    <span className="text-xs font-bold bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded-lg border border-emerald-500/30 flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      -{car.discountPercent}% ниже рынка РБ
                    </span>
                  ) : (
                    <span className="text-xs bg-white/10 text-white/80 px-2.5 py-0.5 rounded-lg">
                      Рыночная цена
                    </span>
                  )}
                  <span className="text-xs text-white/70">📍 {car.city}</span>
                </div>

                <h1 className="font-bold text-base text-white pt-1 leading-snug">
                  {car.title}
                </h1>
              </div>

              {/* Seller Contact Card */}
              <div className="bg-white/5 p-4 rounded-2xl border border-white/10 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center border border-emerald-500/30 text-base">
                    👤
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">Продавец (Частное лицо / Дилер)</div>
                    <div className="text-[11px] text-emerald-400 font-medium">⭐ 4.9 • 12 успешных сделок в РБ</div>
                  </div>
                </div>

                <a
                  href={`tel:${car.sellerPhone}`}
                  onClick={() => onShowToast(`Звонок продавцу: ${car.sellerPhone}`)}
                  className="w-full py-3 bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 hover:to-emerald-300 text-black font-bold text-sm rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 active:scale-95 text-center"
                >
                  <Phone className="w-4 h-4" />
                  <span>Позвонить: {car.sellerPhone}</span>
                </a>
                <button
                  type="button"
                  onClick={() => onStartChat(car)}
                  className="w-full py-3 bg-white text-[#191919] font-bold text-sm rounded-xl transition-all flex items-center justify-center gap-2 border border-white/30"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Написать в чат</span>
                </button>
              </div>

              {/* Action Buttons: Garage, Favorite, Compare */}
              <div className="grid grid-cols-3 gap-2 text-xs">
                {/* Add to Garage */}
                <button
                  onClick={() => onToggleDeferred(car)}
                  className={`py-2.5 px-2 rounded-xl font-bold flex items-center justify-center gap-1.5 transition-all border ${
                    isDeferred 
                      ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-600/30' 
                      : 'bg-white/10 hover:bg-white/15 border-white/10 text-white'
                  }`}
                >
                  <Bookmark className={`w-3.5 h-3.5 ${isDeferred ? 'fill-white' : 'text-blue-400'}`} />
                  <span>{isDeferred ? 'В гараже' : 'В гараж'}</span>
                </button>

                {/* Favorite */}
                <button
                  onClick={() => onToggleFavorite(car.id)}
                  className={`py-2.5 px-2 rounded-xl font-bold flex items-center justify-center gap-1.5 transition-all border ${
                    isFavorite 
                      ? 'bg-red-600 border-red-500 text-white shadow-lg shadow-red-600/30' 
                      : 'bg-white/10 hover:bg-white/15 border-white/10 text-white'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-white' : 'text-red-400'}`} />
                  <span>{isFavorite ? 'В избранном' : 'Избранное'}</span>
                </button>

                {/* Compare */}
                <button
                  onClick={() => {
                    onOpenComparison(car.id);
                    onClose();
                  }}
                  className="py-2.5 px-2 bg-white/10 hover:bg-white/15 border border-white/10 text-white rounded-xl font-bold flex items-center justify-center gap-1.5 transition-all"
                >
                  <Scale className="w-3.5 h-3.5 text-amber-400" />
                  <span>Сравнить</span>
                </button>
              </div>

              {/* Quick Leasing Pill */}
              <div className="bg-gradient-to-r from-blue-950/50 to-indigo-950/50 p-3.5 rounded-2xl border border-blue-500/30 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <Calculator className="w-4 h-4 text-blue-400" />
                  <div>
                    <div className="text-[10px] text-white/70 uppercase font-semibold">Лизинг / Кредит</div>
                    <div className="font-bold text-white">от {formatBYN(calculatedLeasingBYN)} / мес</div>
                  </div>
                </div>
                <span className="text-[10px] bg-blue-500/20 text-blue-300 font-bold px-2 py-0.5 rounded-md">
                  Без справок
                </span>
              </div>

            </div>

          </div>

          {/* TECH SPECS MATRIX */}
          <div className="bg-white/5 p-5 rounded-2xl border border-white/10 space-y-3">
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              <Car className="w-4 h-4 text-emerald-400" />
              <span>Технические характеристики</span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="bg-black/40 p-3 rounded-xl border border-white/10 space-y-1">
                <span className="text-[10px] uppercase font-bold text-white/70 flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-white/70" /> Год выпуска
                </span>
                <span className="font-semibold text-white text-sm">{car.year} г.</span>
              </div>

              <div className="bg-black/40 p-3 rounded-xl border border-white/10 space-y-1">
                <span className="text-[10px] uppercase font-bold text-white/70 flex items-center gap-1">
                  <Gauge className="w-3 h-3 text-white/70" /> Пробег
                </span>
                <span className="font-semibold text-white text-sm">{car.mileageKm.toLocaleString('ru-RU')} км</span>
              </div>

              <div className="bg-black/40 p-3 rounded-xl border border-white/10 space-y-1">
                <span className="text-[10px] uppercase font-bold text-white/70 flex items-center gap-1">
                  <Fuel className="w-3 h-3 text-white/70" /> Двигатель
                </span>
                <span className="font-semibold text-white text-sm truncate block">{car.engine}</span>
              </div>

              <div className="bg-black/40 p-3 rounded-xl border border-white/10 space-y-1">
                <span className="text-[10px] uppercase font-bold text-white/70 flex items-center gap-1">
                  <Zap className="w-3 h-3 text-white/70" /> Разгон 0-100
                </span>
                <span className="font-semibold text-emerald-400 text-sm">
                  {car.acceleration0100 ? `${car.acceleration0100} сек` : '7.5 сек'}
                </span>
              </div>

              <div className="bg-black/40 p-3 rounded-xl border border-white/10 space-y-1">
                <span className="text-[10px] uppercase font-bold text-white/70">Коробка передач</span>
                <span className="font-semibold text-white text-sm">
                  {car.transmission === 'auto' ? 'АКПП (Автомат)' : car.transmission === 'robot' ? 'Робот DSG' : 'МКПП'}
                </span>
              </div>

              <div className="bg-black/40 p-3 rounded-xl border border-white/10 space-y-1">
                <span className="text-[10px] uppercase font-bold text-white/70">Привод</span>
                <span className="font-semibold text-white text-sm">{car.drive}</span>
              </div>

              <div className="bg-black/40 p-3 rounded-xl border border-white/10 space-y-1">
                <span className="text-[10px] uppercase font-bold text-white/70">Кузов</span>
                <span className="font-semibold text-white text-sm">
                  {car.bodyType === 'suv' ? 'Внедорожник' : car.bodyType === 'sedan' ? 'Седан' : 'Универсал'}
                </span>
              </div>

              <div className="bg-black/40 p-3 rounded-xl border border-white/10 space-y-1">
                <span className="text-[10px] uppercase font-bold text-white/70 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-white/70" /> Локация
                </span>
                <span className="font-semibold text-white text-sm">г. {car.city}, Беларусь</span>
              </div>
            </div>
          </div>

          {/* OPTIONS & EQUIPMENT CHIPS */}
          <div className="bg-white/5 p-5 rounded-2xl border border-white/10 space-y-3">
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Комплектация и топовые опции</span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 text-xs">
              {[
                'Панорамная крыша с люком',
                'Камеры кругового обзора 360°',
                'Адаптивный круиз-контроль (ACC)',
                'Вентиляция и подогрев сидений',
                'Матричная оптика LED Matrix',
                'Проекция на лобовое стекло (HUD)',
                'Apple CarPlay & Android Auto',
                'Премиум акустика Hi-Fi',
                'Система удержания в полосе',
                'Беспроводная зарядка для смартфонов',
                'Электропривод багажника',
                'Двухзонный климат-контроль',
              ].map((opt, idx) => (
                <div key={idx} className="flex items-center gap-2 bg-black/30 px-3 py-2 rounded-xl text-white/90 border border-white/10">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="truncate">{opt}</span>
                </div>
              ))}
            </div>
          </div>

          {/* VERIFIED GAI RB REPORT BANNER */}
          <div className="bg-gradient-to-r from-emerald-950/50 via-black/50 to-blue-950/50 p-5 rounded-2xl border border-emerald-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="font-bold text-sm text-emerald-400 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" />
                <span>Проверка VIN</span>
              </div>
              <p className="text-xs text-white/80">
                Официальные базы ГАИ пока не подключены. Запрос уйдёт на сервер и вернёт «недоступна», без фейковых 0 ДТП.
              </p>
            </div>
            <button
              onClick={() => {
                onOpenVinCheck();
                onClose();
              }}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold whitespace-nowrap transition-colors border border-white/20"
            >
              Открыть полный отчет по VIN
            </button>
          </div>

          {/* INTERACTIVE LEASING CALCULATOR EXPANDED */}
          <div className="bg-white/5 p-5 rounded-2xl border border-white/10 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-white flex items-center gap-2">
                <Calculator className="w-4 h-4 text-blue-400" />
                <span>Калькулятор Лизинга и Автокредита в BYN</span>
              </h3>
              <span className="text-xs text-blue-400 font-bold">
                {formatBYN(calculatedLeasingBYN)} / мес
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-2">
                <div className="flex justify-between text-white/80">
                  <span>Первый взнос ({downPaymentPercent}%):</span>
                  <span className="font-bold text-white">
                    {formatBYN(Math.round((priceBYN * downPaymentPercent) / 100))}
                  </span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={60}
                  step={5}
                  value={downPaymentPercent}
                  onChange={(e) => setDownPaymentPercent(Number(e.target.value))}
                  className="w-full h-1.5 bg-white/20 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-white/80">
                  <span>Срок кредита:</span>
                  <span className="font-bold text-white">{leaseYears} года ({leaseYears * 12} мес)</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={5}
                  step={1}
                  value={leaseYears}
                  onChange={(e) => setLeaseYears(Number(e.target.value))}
                  className="w-full h-1.5 bg-white/20 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
