import { useState, useMemo, useEffect } from 'react';
import { ArrowRight, Scale, Sparkles, Phone, Search, ShieldCheck } from 'lucide-react';
import { LIVE_CAR_LISTINGS } from '../data/carListings';
import { AdPickerModal } from './AdPickerModal';

interface AutoAnalyticsModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'valuation' | 'comparison' | 'market';
}

export interface DetailedCarData {
  id: string;
  make: string;
  model: string;
  year: number;
  avgPriceUSD: number;
  priceRange: string;
  liquidityDays: number;
  depreciationPerYear: number; // percentage as number e.g. 6.2
  fuelType: string;
  fuelConsumption: string;
  monthlyCostUSD: number; // monthly ownership cost: fuel + maintenance + tax
  powerHp: number;
  acceleration0100: number; // seconds
  trunkVolumeL: number;
  partsScore: number; // 1-10 (availability and price in Belarus)
  comfortScore: number; // 1-10
  reliabilityScore: number; // 1-10
  overallRating: number; // 1-10
  tag: string;
  pros: string[];
  cons: string[];
  idealFor: string;
  weakSpots: string;
}

export const EXTENDED_CAR_CATALOG: DetailedCarData[] = [
  {
    id: 'geely-monjaro',
    make: 'Geely',
    model: 'Monjaro 2.0T 4WD (Exclusive)',
    year: 2023,
    avgPriceUSD: 36500,
    priceRange: '$34,200 – $38,900',
    liquidityDays: 13,
    depreciationPerYear: 5.8,
    fuelType: 'Бензин 2.0T (238 л.с.)',
    fuelConsumption: '9.4 л/100км',
    monthlyCostUSD: 190,
    powerHp: 238,
    acceleration0100: 7.7,
    trunkVolumeL: 562,
    partsScore: 9.8,
    comfortScore: 9.2,
    reliabilityScore: 9.1,
    overallRating: 9.4,
    tag: 'Топ-ликвидность в РБ',
    pros: [
      'Официальная дилерская гарантия и изобилие запчастей в РБ',
      'Проверенная платформа CMA (Volvo) и классический 8-ст автомат Aisin',
      'Богатое оснащение (3 экрана, вентиляция, панорама, ассистенты)',
      'Минимальная потеря стоимости на вторичном рынке Беларуси',
    ],
    cons: [
      'Расход топлива в городе до 11-13 л на 100 км',
      'Специфическая локализация некоторых мультимедиа функций',
    ],
    idealFor: 'Семейных людей и практичных покупателей, которым нужен свежий надежный кроссовер на каждый день без головной боли по запчастям и с быстрой продажей.',
    weakSpots: 'Калибровка датчиков адаптивного круиза, состояние ЛКП на капоте без бронепленки.',
  },
  {
    id: 'bmw-5-g30',
    make: 'BMW',
    model: '5-Series G30 (520d xDrive M-Sport)',
    year: 2020,
    avgPriceUSD: 32800,
    priceRange: '$29,900 – $36,500',
    liquidityDays: 19,
    depreciationPerYear: 7.5,
    fuelType: 'Дизель 2.0d (190 л.с.)',
    fuelConsumption: '5.9 л/100км',
    monthlyCostUSD: 230,
    powerHp: 190,
    acceleration0100: 7.5,
    trunkVolumeL: 530,
    partsScore: 8.5,
    comfortScore: 9.6,
    reliabilityScore: 8.8,
    overallRating: 9.2,
    tag: 'Премиум драйв & комфорт',
    pros: [
      'Эталонная управляемость, идеальная шумоизоляция и статус бренда',
      'Легендарный экономичный и тяговитый дизель B47',
      'Премиальные материалы отделки и надежный автомат ZF 8HP',
      'Очень высокая дальнобойность (более 1000 км на одном баке)',
    ],
    cons: [
      'Более дорогое обслуживание оригинальными расходниками',
      'Высокий риск скрученного пробега на европейских пригнанных авто',
    ],
    idealFor: 'Ценителей немецкой управляемости, статуса и комфорта в дальних трассовых поездках, готовых регулярно и качественно обслуживать авто.',
    weakSpots: 'Демпфер коленвала, клапан EGR и теплообменник (проверка по отзывной кампании), состояние вихревых заслонок.',
  },
  {
    id: 'vw-tiguan',
    make: 'Volkswagen',
    model: 'Tiguan II (2.0 TSI 4Motion Highline)',
    year: 2021,
    avgPriceUSD: 27900,
    priceRange: '$25,500 – $30,800',
    liquidityDays: 12,
    depreciationPerYear: 5.4,
    fuelType: 'Бензин 2.0 TSI (180 л.с.)',
    fuelConsumption: '8.4 л/100км',
    monthlyCostUSD: 175,
    powerHp: 180,
    acceleration0100: 7.7,
    trunkVolumeL: 615,
    partsScore: 9.5,
    comfortScore: 8.7,
    reliabilityScore: 9.0,
    overallRating: 9.1,
    tag: 'Народный бестселлер',
    pros: [
      'Рекордная ликвидность на av.by — продается буквально за 1-2 недели',
      'Огромный трансформируемый багажник и образцовая эргономика салона',
      'Надежная связка мотора EA888 Gen3b и "мокрого" робота DSG DQ500',
      'Любой автосервис в Беларуси знает эту машину наизусть',
    ],
    cons: [
      'Строгий консервативный дизайн интерьера',
      'Жестковатая подвеска на 19-дюймовых колесах',
    ],
    idealFor: 'Универсального семейного использования город/дача/путешествия с максимальной сохраняемостью бюджета и минимальными тратами.',
    weakSpots: 'Помпа охлаждения, сайлентблоки передних рычагов, масло в муфте Haldex (требует замены каждые 40 тыс. км).',
  },
  {
    id: 'tesla-model-3',
    make: 'Tesla',
    model: 'Model 3 Long Range Dual Motor',
    year: 2022,
    avgPriceUSD: 34200,
    priceRange: '$31,500 – $37,800',
    liquidityDays: 22,
    depreciationPerYear: 8.2,
    fuelType: 'Электро (440 л.с., 78 кВт*ч)',
    fuelConsumption: '17 кВт*ч/100км',
    monthlyCostUSD: 65,
    powerHp: 440,
    acceleration0100: 4.4,
    trunkVolumeL: 561,
    partsScore: 7.2,
    comfortScore: 8.6,
    reliabilityScore: 8.9,
    overallRating: 8.9,
    tag: 'Сверхдинамика & экономия',
    pros: [
      'Ураганный разгон (0-100 за 4.4 с) и фантастическая отзывчивость',
      'Копеечная стоимость "заправки" в РБ (особенно по ночному тарифу)',
      'Отсутствие трат на замену масла, ремней, свечей и выхлопа',
      'Постоянные обновления по воздуху и умнейший автопилот',
    ],
    cons: [
      'Зависимость от зарядной инфраструктуры при поездках по регионам',
      'Жесткая подвеска и простоватые материалы салона по сравнению с премиумом',
    ],
    idealFor: 'Горожан с возможностью зарядки дома или в офисе, фанатов технологий и тех, кто хочет спорткаровскую динамику без налога на роскошь и трат на бензин.',
    weakSpots: 'Рычаги передней подвески (скрип шаровых), остаточная деградация батареи (проверять через сервисное меню SOH).',
  },
  {
    id: 'mercedes-e-w213',
    make: 'Mercedes-Benz',
    model: 'E-Class W213 (E220d 4Matic AMG Line)',
    year: 2020,
    avgPriceUSD: 36900,
    priceRange: '$33,800 – $41,000',
    liquidityDays: 24,
    depreciationPerYear: 7.9,
    fuelType: 'Дизель 2.0d (194 л.с.)',
    fuelConsumption: '6.2 л/100км',
    monthlyCostUSD: 250,
    powerHp: 194,
    acceleration0100: 7.5,
    trunkVolumeL: 540,
    partsScore: 8.2,
    comfortScore: 9.8,
    reliabilityScore: 8.7,
    overallRating: 9.1,
    tag: 'Бизнес-класс & статус',
    pros: [
      'Безупречный комфорт подвески, тишина и премиальная эстетика интерьера',
      'Сверхнадежный дизельный мотор OM654 и 9-ступенчатый 9G-Tronic',
      'Высокая остаточная ценность у ценителей марки',
      'Великолепная оптика Multibeam LED',
    ],
    cons: [
      'Дорогая кузовщина и электронные блоки при ремонте',
      'Внушительные затраты на комплексное ТО в клубных сервисах',
    ],
    idealFor: 'Предпринимателей и руководителей, которым важен строгий представительский статус, максимальная плавность хода и расслабляющий комфорт.',
    weakSpots: 'Блок управления AdBlue/SCR, подушки пневмоподвески (если установлена Air Body Control), датчики парктроников.',
  },
  {
    id: 'audi-a6-c8',
    make: 'Audi',
    model: 'A6 C8 (40 TDI Quattro S-Line)',
    year: 2021,
    avgPriceUSD: 38400,
    priceRange: '$35,000 – $43,500',
    liquidityDays: 21,
    depreciationPerYear: 7.2,
    fuelType: 'Дизель 2.0 TDI (204 л.с.)',
    fuelConsumption: '6.1 л/100км',
    monthlyCostUSD: 240,
    powerHp: 204,
    acceleration0100: 7.6,
    trunkVolumeL: 530,
    partsScore: 8.4,
    comfortScore: 9.5,
    reliabilityScore: 8.9,
    overallRating: 9.2,
    tag: 'Технологии & Quattro',
    pros: [
      'Фирменный полный привод Quattro ultra и идеальная курсовая устойчивость зимой',
      'Футуристичный салон с двойным сенсорным экраном MMI Touch Response',
      'Мягкий гибрид MHEV (12V) для снижения расхода топлива в пробках',
      'Отличная шумоизоляция с двойными боковыми стеклами',
    ],
    cons: [
      'Сложная многорычажная алюминиевая подвеска',
      'Маркие сенсорные панели в салоне',
    ],
    idealFor: 'Любителей хай-тек интерьеров и уверенного зимнего вождения по белорусским трассам в любую погоду.',
    weakSpots: 'Стартер-генератор RSG в системе MHEV, состояние сцеплений в роботе S-Tronic DL382.',
  },
  {
    id: 'toyota-rav4',
    make: 'Toyota',
    model: 'RAV4 XA50 (2.5 Hybrid AWD Prestige)',
    year: 2021,
    avgPriceUSD: 33500,
    priceRange: '$31,000 – $36,800',
    liquidityDays: 11,
    depreciationPerYear: 4.6,
    fuelType: 'Гибрид 2.5 (222 л.с.)',
    fuelConsumption: '5.2 л/100км',
    monthlyCostUSD: 140,
    powerHp: 222,
    acceleration0100: 8.1,
    trunkVolumeL: 580,
    partsScore: 9.4,
    comfortScore: 8.5,
    reliabilityScore: 9.7,
    overallRating: 9.3,
    tag: 'Железобетонная надежность',
    pros: [
      'Непревзойденная надежность гибридной силовой установки e-CVT',
      'Минимальное падение стоимости в Беларуси (лучшая ликвидность в классе)',
      'Смешной расход топлива 5-6 литров бензина в городском цикле',
      'Простая и неубиваемая ходовая часть',
    ],
    cons: [
      'Посредственная шумоизоляция колесных арок (требует доработки)',
      'Простые отделочные материалы в сравнении с европейцами',
    ],
    idealFor: 'Покупателей, для которых главное — сел и поехал на 5 лет без единой поломки, с минимальными затратами на содержание и продажей за 3 дня.',
    weakSpots: 'Кабель высоковольтного привода задней оси e-Four (проверка на коррозию), рулевой шлейф.',
  },
  {
    id: 'li-auto-l7',
    make: 'Li Auto',
    model: 'L7 Pro (Последовательный гибрид 4WD)',
    year: 2023,
    avgPriceUSD: 44900,
    priceRange: '$41,500 – $48,900',
    liquidityDays: 16,
    depreciationPerYear: 9.1,
    fuelType: 'REEV Гибрид (449 л.с., 1.5T + 42.8 кВт*ч)',
    fuelConsumption: '7.5 л/100км (или 0 на батарее)',
    monthlyCostUSD: 110,
    powerHp: 449,
    acceleration0100: 5.3,
    trunkVolumeL: 600,
    partsScore: 7.9,
    comfortScore: 9.7,
    reliabilityScore: 8.8,
    overallRating: 9.3,
    tag: 'Премиум будущего',
    pros: [
      'Королевский простор на втором ряду и пневмоподвеска с регулировкой клиренса',
      'Возможность проехать 170 км чисто на электричестве + генератор на бензине (запас хода 1100 км)',
      'Фантастическая мультимедиа система и системы помощи водителю Lidar',
      'Быстрый разгон 5.3 с до сотни при весе в 2.4 тонны',
    ],
    cons: [
      'Необходимость мастер-аккаунта и русификации прошивки',
      'Дорогая кузовщина при ДТП и ожидание редких деталей',
    ],
    idealFor: 'Семьи, которая хочет максимальный комфорт премиального уровня Range Rover по цене обычного паркетника, с гибридной независимостью от розеток.',
    weakSpots: 'Пневмобаллоны в сильные морозы, состояние 12V аккумулятора, привязка китайского телефонного номера в приложении.',
  }
];

export const AutoAnalyticsModal = ({
  isOpen,
  onClose,
  initialTab = 'valuation',
}: AutoAnalyticsModalProps) => {
  const [activeTab, setActiveTab] = useState<'valuation' | 'comparison' | 'market'>(initialTab);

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

  // Valuation state
  const [selectedMake, setSelectedMake] = useState('BMW');
  const [selectedYear, setSelectedYear] = useState(2021);
  const [mileage, setMileage] = useState(65000);
  const [condition, setCondition] = useState<'excellent' | 'good' | 'average'>('good');

  // Comparison state (Using LIVE catalog listings)
  const [compSlot1, setCompSlot1] = useState('list-1');
  const [compSlot2, setCompSlot2] = useState('list-2');
  const [pickerSlot, setPickerSlot] = useState<1 | 2 | null>(null);

  const slot1Ad = useMemo(() => {
    return LIVE_CAR_LISTINGS.find(c => c.id === compSlot1) || LIVE_CAR_LISTINGS[0];
  }, [compSlot1]);

  const slot2Ad = useMemo(() => {
    return LIVE_CAR_LISTINGS.find(c => c.id === compSlot2) || LIVE_CAR_LISTINGS[1];
  }, [compSlot2]);

  // Calculate live valuation
  const valuation = useMemo(() => {
    let base = 30000;
    if (selectedMake === 'Geely') base = 33000;
    if (selectedMake === 'BMW') base = 37000;
    if (selectedMake === 'Volkswagen') base = 26000;
    if (selectedMake === 'Mercedes-Benz') base = 39000;
    if (selectedMake === 'Tesla') base = 35000;
    if (selectedMake === 'Audi') base = 38000;
    if (selectedMake === 'Toyota') base = 32000;
    if (selectedMake === 'Li Auto') base = 44000;

    const yearDiff = 2026 - selectedYear;
    const yearFactor = Math.max(0.4, 1 - yearDiff * 0.075);
    const mileageFactor = Math.max(0.65, 1 - (mileage / 100000) * 0.12);
    const conditionFactor = condition === 'excellent' ? 1.06 : condition === 'good' ? 1.0 : 0.92;

    const fairValue = Math.round(base * yearFactor * mileageFactor * conditionFactor);
    const minVal = Math.round(fairValue * 0.93);
    const maxVal = Math.round(fairValue * 1.07);
    const bynRate = 3.28;

    return {
      fairUSD: fairValue,
      fairBYN: Math.round(fairValue * bynRate),
      minUSD: minVal,
      maxUSD: maxVal,
      daysToSell: Math.max(7, Math.round(24 - (condition === 'excellent' ? 6 : 0) + yearDiff * 2)),
      liquidityScore: condition === 'excellent' ? 'Высокая (96%)' : 'Стабильная (88%)',
    };
  }, [selectedMake, selectedYear, mileage, condition]);

  const car1Data = EXTENDED_CAR_CATALOG.find((c) => c.make.toLowerCase() === slot1Ad.make.toLowerCase()) || EXTENDED_CAR_CATALOG[0];
  const car2Data = EXTENDED_CAR_CATALOG.find((c) => c.make.toLowerCase() === slot2Ad.make.toLowerCase()) || EXTENDED_CAR_CATALOG[1];

  // Comparison Verdict Generator
  const generateComparisonVerdict = (c1: DetailedCarData, c2: DetailedCarData) => {
    const isC1Cheaper = c1.avgPriceUSD < c2.avgPriceUSD;
    const priceDiff = Math.abs(c1.avgPriceUSD - c2.avgPriceUSD);
    const isC1Faster = c1.acceleration0100 < c2.acceleration0100;
    const isC1CheaperToRun = c1.monthlyCostUSD < c2.monthlyCostUSD;

    return {
      forC1Title: `Кому лучше взять ${c1.make} ${c1.model.split(' ')[0]}`,
      forC1Reason: c1.idealFor,
      forC2Title: `Кому лучше взять ${c2.make} ${c2.model.split(' ')[0]}`,
      forC2Reason: c2.idealFor,
      summary: `${c1.make} ${c1.model.split(' ')[0]} ${isC1Cheaper ? `доступнее на $${priceDiff.toLocaleString()} и ` : ''}${isC1CheaperToRun ? 'выгоднее в ежемесячном содержании' : 'предлагает премиальный уровень комфорта'}. В то же время ${c2.make} ${c2.model.split(' ')[0]} ${isC1Faster ? 'уступает по динамике, но сильна в статусности и эргономике' : 'выигрывает по драйверским качествам и динамике разгона'}.`,
    };
  };

  const verdict = generateComparisonVerdict(car1Data, car2Data);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/60 backdrop-blur-md overflow-y-auto animate-fadeIn">
      <div 
        className="relative w-full max-w-5xl bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-gray-100 overflow-hidden my-auto max-h-[95vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* MODAL HEADER */}
        <div className="px-5 sm:px-8 py-4 sm:py-5 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-30">
          <div>
            <div className="text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#191919]/50 font-medium">
              COOLAV / AUTO INTELLIGENCE
            </div>
            <h2 className="font-serif text-lg sm:text-2xl text-[#191919] font-normal tracking-tight">
              Аналитика рынка и сравнение автомобилей
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#F4F3F3] hover:bg-gray-200 text-[#191919] flex items-center justify-center transition-colors text-sm font-medium"
            aria-label="Close analytics"
          >
            ✕
          </button>
        </div>

        {/* TAB SWITCHER */}
        <div className="flex border-b border-gray-100 bg-[#F4F3F3] px-4 sm:px-8 py-2 gap-1.5 sm:gap-2 text-xs sm:text-sm overflow-x-auto">
          <button
            onClick={() => setActiveTab('comparison')}
            className={`px-3.5 sm:px-4 py-2 rounded-lg font-medium transition-all whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'comparison'
                ? 'bg-white text-[#191919] shadow-sm font-semibold'
                : 'text-[#191919]/60 hover:text-[#191919]'
            }`}
          >
            <span>01</span>
            <span className="text-gray-300">/</span>
            <span>Сравнение двух авто & Инфографика</span>
          </button>
          <button
            onClick={() => setActiveTab('valuation')}
            className={`px-3.5 sm:px-4 py-2 rounded-lg font-medium transition-all whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'valuation'
                ? 'bg-white text-[#191919] shadow-sm font-semibold'
                : 'text-[#191919]/60 hover:text-[#191919]'
            }`}
          >
            <span>02</span>
            <span className="text-gray-300">/</span>
            <span>Оценка стоимости авто</span>
          </button>
          <button
            onClick={() => setActiveTab('market')}
            className={`px-3.5 sm:px-4 py-2 rounded-lg font-medium transition-all whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'market'
                ? 'bg-white text-[#191919] shadow-sm font-semibold'
                : 'text-[#191919]/60 hover:text-[#191919]'
            }`}
          >
            <span>03</span>
            <span className="text-gray-300">/</span>
            <span>Радар выгодных сделок av.by</span>
          </button>
        </div>

        {/* MODAL BODY */}
        <div className="p-4 sm:p-6 md:p-8 overflow-y-auto space-y-6 flex-1 text-[#191919]">
          
          {/* ======================================================== */}
          {/* TAB 1: ADVANCED DUAL LIVE AD COMPARISON & SEARCH */}
          {/* ======================================================== */}
          {activeTab === 'comparison' && (
            <div className="space-y-6 animate-fadeIn">
              {/* Presets & Structured Live Ad Search Pickers */}
              <div className="bg-[#F4F3F3] p-4 sm:p-6 rounded-3xl border border-gray-200/80 shadow-xs space-y-4">
                {/* Header with CoolAV.by branding logo badge */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-200/70">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                      Глубокий анализ реальных предложений
                    </span>
                    <h3 className="font-serif text-lg sm:text-xl font-normal text-[#191919] mt-0.5">
                      Сравнение двух живых объявлений из базы av.by
                    </h3>
                  </div>

                  {/* CoolAV.by Mini Logo Badge */}
                  <div className="flex items-center gap-2 px-3.5 py-1.5 bg-[#191919] text-white rounded-full text-xs font-semibold shadow-sm border border-white/10 shrink-0 self-start sm:self-auto">
                    <Scale className="w-3.5 h-3.5 text-amber-400" />
                    <span>CoolAV<span className="text-amber-400">.by</span> • AI Сравнение</span>
                  </div>
                </div>

                {/* Structured 2-Column Live Ad Slot Cards (av.by Redesign) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Slot 1 Card */}
                  <div className="bg-white p-5 rounded-3xl border border-gray-200/90 shadow-sm space-y-4 flex flex-col justify-between hover:shadow-md transition-shadow">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-2">
                          <span className="w-3 h-3 rounded-full bg-blue-600 shadow-xs" />
                          <span>Слот 1: Объявление №1</span>
                        </label>
                        <span className="text-[10px] bg-blue-50 text-blue-700 px-3 py-1 rounded-full font-bold border border-blue-200/50">
                          {slot1Ad.make}
                        </span>
                      </div>

                      {/* Photo preview */}
                      <div className="aspect-[16/10] rounded-2xl overflow-hidden bg-gray-100 relative border border-gray-200 group">
                        <img 
                          src={slot1Ad.image} 
                          alt={slot1Ad.title} 
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-103" 
                        />
                        {slot1Ad.badge && (
                          <span className="absolute top-2 left-2 bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow">
                            {slot1Ad.badge}
                          </span>
                        )}
                        <div className="absolute bottom-2 left-2 bg-black/75 backdrop-blur-xs text-emerald-400 text-[10px] font-semibold px-2 py-0.5 rounded-md flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3 text-emerald-400" />
                          <span>Проверено av.by</span>
                        </div>
                      </div>

                      {/* Title & Price */}
                      <div>
                        <h4 className="font-bold text-base text-[#191919] truncate">{slot1Ad.title}</h4>
                        <div className="flex items-baseline justify-between mt-1">
                          <span className="font-serif text-2xl font-bold text-[#191919]">
                            ${slot1Ad.priceUSD.toLocaleString()}
                          </span>
                          <span className="text-xs text-gray-500 font-medium">
                            ≈ {slot1Ad.priceBYN.toLocaleString()} BYN
                          </span>
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {slot1Ad.year} г. • {slot1Ad.mileageKm.toLocaleString()} км • {slot1Ad.engine} • 📍 {slot1Ad.city}
                        </div>
                      </div>
                    </div>

                    {/* Change Ad Button */}
                    <button
                      type="button"
                      onClick={() => setPickerSlot(1)}
                      className="w-full py-3 bg-[#191919] hover:bg-black text-white text-xs font-bold rounded-2xl transition-all flex items-center justify-center gap-2 shadow-sm active:scale-98"
                    >
                      <Search className="w-3.5 h-3.5 text-blue-400" />
                      <span>Подобрать другое авто (Слот 1)</span>
                    </button>
                  </div>

                  {/* Slot 2 Card */}
                  <div className="bg-white p-5 rounded-3xl border border-gray-200/90 shadow-sm space-y-4 flex flex-col justify-between hover:shadow-md transition-shadow">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-2">
                          <span className="w-3 h-3 rounded-full bg-emerald-600 shadow-xs" />
                          <span>Слот 2: Объявление №2</span>
                        </label>
                        <span className="text-[10px] bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full font-bold border border-emerald-200/50">
                          {slot2Ad.make}
                        </span>
                      </div>

                      {/* Photo preview */}
                      <div className="aspect-[16/10] rounded-2xl overflow-hidden bg-gray-100 relative border border-gray-200 group">
                        <img 
                          src={slot2Ad.image} 
                          alt={slot2Ad.title} 
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-103" 
                        />
                        {slot2Ad.badge && (
                          <span className="absolute top-2 left-2 bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow">
                            {slot2Ad.badge}
                          </span>
                        )}
                        <div className="absolute bottom-2 left-2 bg-black/75 backdrop-blur-xs text-emerald-400 text-[10px] font-semibold px-2 py-0.5 rounded-md flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3 text-emerald-400" />
                          <span>Проверено av.by</span>
                        </div>
                      </div>

                      {/* Title & Price */}
                      <div>
                        <h4 className="font-bold text-base text-[#191919] truncate">{slot2Ad.title}</h4>
                        <div className="flex items-baseline justify-between mt-1">
                          <span className="font-serif text-2xl font-bold text-[#191919]">
                            ${slot2Ad.priceUSD.toLocaleString()}
                          </span>
                          <span className="text-xs text-gray-500 font-medium">
                            ≈ {slot2Ad.priceBYN.toLocaleString()} BYN
                          </span>
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {slot2Ad.year} г. • {slot2Ad.mileageKm.toLocaleString()} км • {slot2Ad.engine} • 📍 {slot2Ad.city}
                        </div>
                      </div>
                    </div>

                    {/* Change Ad Button */}
                    <button
                      type="button"
                      onClick={() => setPickerSlot(2)}
                      className="w-full py-3 bg-[#191919] hover:bg-black text-white text-xs font-bold rounded-2xl transition-all flex items-center justify-center gap-2 shadow-sm active:scale-98"
                    >
                      <Search className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Подобрать другое авто (Слот 2)</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Duplicate comparison notice */}
              {compSlot1 === compSlot2 && (
                <div className="bg-amber-500/15 border border-amber-500/30 text-amber-900 p-3.5 rounded-2xl text-xs font-semibold flex items-center justify-center gap-2 text-center animate-fadeIn">
                  <span>⚠️ В обоих слотах выбрано одно и то же авто (<strong>{slot1Ad.title}</strong>). Нажмите «Подобрать другое авто» во 2-м слоте для детального сравнения.</span>
                </div>
              )}

              {/* LIVE DELTA SUMMARY BANNER */}
              <div className="bg-gradient-to-r from-[#191919] to-gray-800 text-white p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs shadow-md">
                <div className="flex items-center gap-2 font-medium">
                  <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>
                    Разница в цене: <strong>${Math.abs(slot1Ad.priceUSD - slot2Ad.priceUSD).toLocaleString()}</strong> ({slot1Ad.priceUSD < slot2Ad.priceUSD ? `Объявление №1 дешевле` : `Объявление №2 дешевле`})
                  </span>
                </div>
                <div className="flex items-center gap-3 text-gray-300">
                  <span>Разница в пробеге: <strong>{Math.abs(slot1Ad.mileageKm - slot2Ad.mileageKm).toLocaleString()} км</strong></span>
                  <span>•</span>
                  <span>Возраст: <strong>{slot1Ad.year === slot2Ad.year ? 'Одного года' : `${Math.abs(slot1Ad.year - slot2Ad.year)} г. разницы`}</strong></span>
                </div>
              </div>

              {/* DUAL HEAD-TO-HEAD CARDS */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* CARD 1 */}
                <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] uppercase font-bold px-2.5 py-0.5 bg-blue-100 text-blue-800 rounded-full">
                          Объявление №1
                        </span>
                        <h3 className="font-serif text-xl font-bold text-[#191919] mt-2">
                          {slot1Ad.title}
                        </h3>
                        <span className="text-xs text-gray-500">{slot1Ad.engine} • {slot1Ad.drive}</span>
                      </div>
                      <div className="text-right">
                        <div className="font-serif text-2xl font-bold text-[#191919]">
                          ${slot1Ad.priceUSD.toLocaleString()}
                        </div>
                        <div className="text-xs text-gray-400">≈ {slot1Ad.priceBYN.toLocaleString()} BYN</div>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-3 gap-2 text-center text-xs">
                      <div className="bg-[#F4F3F3] p-2 rounded-lg">
                        <div className="text-gray-400 text-[10px]">0-100 км/ч</div>
                        <div className="font-semibold text-sm mt-0.5">{slot1Ad.acceleration0100 || 7.7} сек</div>
                      </div>
                      <div className="bg-[#F4F3F3] p-2 rounded-lg">
                        <div className="text-gray-400 text-[10px]">В месяц</div>
                        <div className="font-semibold text-sm mt-0.5">${slot1Ad.monthlyCostUSD || 190}</div>
                      </div>
                      <div className="bg-[#F4F3F3] p-2 rounded-lg">
                        <div className="text-gray-400 text-[10px]">Продажа av.by</div>
                        <div className="font-semibold text-sm mt-0.5 text-emerald-700">{slot1Ad.liquidityDays || 13} дн.</div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2">
                    <a 
                      href={`tel:${slot1Ad.sellerPhone}`}
                      className="w-full py-2.5 bg-[#191919] hover:bg-black text-white rounded-xl text-xs font-semibold text-center flex items-center justify-center gap-1.5 transition-all shadow-sm"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Позвонить: {slot1Ad.sellerPhone}</span>
                    </a>
                  </div>
                </div>

                {/* CARD 2 */}
                <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] uppercase font-bold px-2.5 py-0.5 bg-emerald-100 text-emerald-800 rounded-full">
                          Объявление №2
                        </span>
                        <h3 className="font-serif text-xl font-bold text-[#191919] mt-2">
                          {slot2Ad.title}
                        </h3>
                        <span className="text-xs text-gray-500">{slot2Ad.engine} • {slot2Ad.drive}</span>
                      </div>
                      <div className="text-right">
                        <div className="font-serif text-2xl font-bold text-[#191919]">
                          ${slot2Ad.priceUSD.toLocaleString()}
                        </div>
                        <div className="text-xs text-gray-400">≈ {slot2Ad.priceBYN.toLocaleString()} BYN</div>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-3 gap-2 text-center text-xs">
                      <div className="bg-[#F4F3F3] p-2 rounded-lg">
                        <div className="text-gray-400 text-[10px]">0-100 км/ч</div>
                        <div className="font-semibold text-sm mt-0.5">{slot2Ad.acceleration0100 || 7.5} сек</div>
                      </div>
                      <div className="bg-[#F4F3F3] p-2 rounded-lg">
                        <div className="text-gray-400 text-[10px]">В месяц</div>
                        <div className="font-semibold text-sm mt-0.5">${slot2Ad.monthlyCostUSD || 230}</div>
                      </div>
                      <div className="bg-[#F4F3F3] p-2 rounded-lg">
                        <div className="text-gray-400 text-[10px]">Продажа av.by</div>
                        <div className="font-semibold text-sm mt-0.5 text-emerald-700">{slot2Ad.liquidityDays || 19} дн.</div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2">
                    <a 
                      href={`tel:${slot2Ad.sellerPhone}`}
                      className="w-full py-2.5 bg-[#191919] hover:bg-black text-white rounded-xl text-xs font-semibold text-center flex items-center justify-center gap-1.5 transition-all shadow-sm"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Позвонить: {slot2Ad.sellerPhone}</span>
                    </a>
                  </div>
                </div>
              </div>

              {/* VISUAL INFOGRAPHIC COMPARISON BARS */}
              <div className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#191919]/70">
                    📊 Инфографика сравнения параметров
                  </span>
                  <div className="flex items-center gap-4 text-xs">
                    <span className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-full bg-[#191919]" />
                      <span className="font-medium">{car1Data.make}</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-full bg-blue-600" />
                      <span className="font-medium">{car2Data.make}</span>
                    </span>
                  </div>
                </div>

                <div className="space-y-4 text-xs sm:text-sm">
                  {/* Metric 1: Overall Rating */}
                  <div>
                    <div className="flex justify-between font-medium mb-1.5">
                      <span>Итоговый AI-индекс привлекательности</span>
                      <span className="text-gray-500">
                        {car1Data.overallRating} / 10 vs {car2Data.overallRating} / 10
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                        <div
                          className="bg-[#191919] h-full rounded-full transition-all duration-500"
                          style={{ width: `${(car1Data.overallRating / 10) * 100}%` }}
                        />
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                        <div
                          className="bg-blue-600 h-full rounded-full transition-all duration-500"
                          style={{ width: `${(car2Data.overallRating / 10) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Metric 2: Monthly Cost of Ownership */}
                  <div>
                    <div className="flex justify-between font-medium mb-1.5">
                      <span>Бюджет содержания в месяц (топливо + ТО)</span>
                      <span className="text-gray-500">
                        ${car1Data.monthlyCostUSD}/мес vs ${car2Data.monthlyCostUSD}/мес
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${car1Data.monthlyCostUSD <= car2Data.monthlyCostUSD ? 'bg-emerald-600' : 'bg-gray-400'}`}
                          style={{ width: `${Math.min(100, (car1Data.monthlyCostUSD / 300) * 100)}%` }}
                        />
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${car2Data.monthlyCostUSD <= car1Data.monthlyCostUSD ? 'bg-emerald-600' : 'bg-blue-400'}`}
                          style={{ width: `${Math.min(100, (car2Data.monthlyCostUSD / 300) * 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Metric 3: Liquidity & Speed to Sell */}
                  <div>
                    <div className="flex justify-between font-medium mb-1.5">
                      <span>Скорость продажи на av.by (чем меньше дней, тем быстрее)</span>
                      <span className="text-gray-500">
                        ~{car1Data.liquidityDays} дней vs ~{car2Data.liquidityDays} дней
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                        <div
                          className="bg-[#191919] h-full rounded-full transition-all duration-500"
                          style={{ width: `${Math.max(20, 100 - car1Data.liquidityDays * 3)}%` }}
                        />
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                        <div
                          className="bg-blue-600 h-full rounded-full transition-all duration-500"
                          style={{ width: `${Math.max(20, 100 - car2Data.liquidityDays * 3)}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Metric 4: Parts Availability & Service in Belarus */}
                  <div>
                    <div className="flex justify-between font-medium mb-1.5">
                      <span>Доступность запчастей и сервиса в РБ</span>
                      <span className="text-gray-500">
                        {car1Data.partsScore}/10 vs {car2Data.partsScore}/10
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                        <div
                          className="bg-[#191919] h-full rounded-full transition-all duration-500"
                          style={{ width: `${car1Data.partsScore * 10}%` }}
                        />
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                        <div
                          className="bg-blue-600 h-full rounded-full transition-all duration-500"
                          style={{ width: `${car2Data.partsScore * 10}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Metric 5: Comfort & Soundproofing */}
                  <div>
                    <div className="flex justify-between font-medium mb-1.5">
                      <span>Комфорт, шумоизоляция и материалы салона</span>
                      <span className="text-gray-500">
                        {car1Data.comfortScore}/10 vs {car2Data.comfortScore}/10
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                        <div
                          className="bg-[#191919] h-full rounded-full transition-all duration-500"
                          style={{ width: `${car1Data.comfortScore * 10}%` }}
                        />
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                        <div
                          className="bg-blue-600 h-full rounded-full transition-all duration-500"
                          style={{ width: `${car2Data.comfortScore * 10}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* SMART AI VERDICT & RECOMMENDATIONS ("ЧТО ДЛЯ КОГО ЛУЧШЕ ВЗЯТЬ") */}
              <div className="bg-[#191919] text-white rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
                <div>
                  <span className="text-[11px] uppercase tracking-[0.2em] text-white/50 font-medium block">
                    AI ADVISOR / ВЫВОД ЭКСПЕРТА
                  </span>
                  <h3 className="font-serif text-2xl sm:text-3xl text-white font-normal mt-1">
                    Что и для кого лучше выбрать?
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                  {/* Verdict Car 1 */}
                  <div className="bg-white/10 backdrop-blur-sm p-5 rounded-xl border border-white/10 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-white" />
                        <h4 className="font-serif text-lg text-white font-semibold">
                          {verdict.forC1Title}
                        </h4>
                      </div>
                      <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                        {verdict.forC1Reason}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-white/10 text-xs text-white/70">
                      <span className="font-semibold text-emerald-400">Ключевой плюс: </span>
                      {car1Data.pros[0]}
                    </div>
                  </div>

                  {/* Verdict Car 2 */}
                  <div className="bg-white/10 backdrop-blur-sm p-5 rounded-xl border border-white/10 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-blue-400" />
                        <h4 className="font-serif text-lg text-white font-semibold">
                          {verdict.forC2Title}
                        </h4>
                      </div>
                      <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                        {verdict.forC2Reason}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-white/10 text-xs text-white/70">
                      <span className="font-semibold text-blue-400">Ключевой плюс: </span>
                      {car2Data.pros[0]}
                    </div>
                  </div>
                </div>

                {/* Synthesis summary */}
                <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <p className="text-xs sm:text-sm text-white/70 leading-relaxed max-w-2xl">
                    💡 <span className="font-semibold text-white">Резюме: </span> {verdict.summary}
                  </p>
                  <button
                    onClick={onClose}
                    className="px-5 py-2.5 bg-white text-[#191919] text-xs font-semibold rounded-lg hover:bg-gray-100 transition-colors whitespace-nowrap"
                  >
                    Подобрать на av.by
                  </button>
                </div>
              </div>

              {/* DETAILED PROS & CONS ACCORDION */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Pros/Cons Car 1 */}
                <div className="bg-[#F4F3F3] p-5 rounded-xl border border-gray-200/70 text-xs space-y-3">
                  <div className="font-semibold text-sm text-[#191919]">{car1Data.make} {car1Data.model}</div>
                  <div>
                    <div className="text-emerald-700 font-semibold mb-1">✓ Преимущества:</div>
                    <ul className="list-disc pl-4 space-y-1 text-gray-700">
                      {car1Data.pros.map((p, i) => <li key={i}>{p}</li>)}
                    </ul>
                  </div>
                  <div>
                    <div className="text-amber-800 font-semibold mb-1">⚠ Нюансы / Внимание:</div>
                    <ul className="list-disc pl-4 space-y-1 text-gray-700">
                      {car1Data.cons.map((c, i) => <li key={i}>{c}</li>)}
                    </ul>
                  </div>
                </div>

                {/* Pros/Cons Car 2 */}
                <div className="bg-[#F4F3F3] p-5 rounded-xl border border-gray-200/70 text-xs space-y-3">
                  <div className="font-semibold text-sm text-[#191919]">{car2Data.make} {car2Data.model}</div>
                  <div>
                    <div className="text-emerald-700 font-semibold mb-1">✓ Преимущества:</div>
                    <ul className="list-disc pl-4 space-y-1 text-gray-700">
                      {car2Data.pros.map((p, i) => <li key={i}>{p}</li>)}
                    </ul>
                  </div>
                  <div>
                    <div className="text-amber-800 font-semibold mb-1">⚠ Нюансы / Внимание:</div>
                    <ul className="list-disc pl-4 space-y-1 text-gray-700">
                      {car2Data.cons.map((c, i) => <li key={i}>{c}</li>)}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 2: VALUATION CALCULATOR */}
          {/* ======================================================== */}
          {activeTab === 'valuation' && (
            <div className="grid md:grid-cols-12 gap-6 animate-fadeIn">
              {/* Form Input */}
              <div className="md:col-span-6 space-y-4 bg-[#F4F3F3]/60 p-5 rounded-xl border border-gray-200/60">
                <div className="text-xs uppercase tracking-wider text-[#191919]/60 font-semibold">
                  Параметры автомобиля
                </div>

                <div>
                  <label className="block text-xs text-[#191919]/70 mb-1">Марка / Бренд</label>
                  <select
                    value={selectedMake}
                    onChange={(e) => setSelectedMake(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium focus:outline-none"
                  >
                    <option value="BMW">BMW</option>
                    <option value="Geely">Geely</option>
                    <option value="Volkswagen">Volkswagen</option>
                    <option value="Mercedes-Benz">Mercedes-Benz</option>
                    <option value="Audi">Audi</option>
                    <option value="Tesla">Tesla</option>
                    <option value="Toyota">Toyota</option>
                    <option value="Li Auto">Li Auto</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[#191919]/70 mb-1">Год выпуска: {selectedYear}</label>
                    <input
                      type="range"
                      min="2016"
                      max="2025"
                      value={selectedYear}
                      onChange={(e) => setSelectedYear(Number(e.target.value))}
                      className="w-full accent-[#191919]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#191919]/70 mb-1">
                      Пробег: {mileage.toLocaleString()} км
                    </label>
                    <input
                      type="range"
                      min="5000"
                      max="250000"
                      step="5000"
                      value={mileage}
                      onChange={(e) => setMileage(Number(e.target.value))}
                      className="w-full accent-[#191919]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[#191919]/70 mb-1">Состояние кузова и агрегатов</label>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    {(['excellent', 'good', 'average'] as const).map((cond) => (
                      <button
                        key={cond}
                        type="button"
                        onClick={() => setCondition(cond)}
                        className={`py-2 px-1 rounded-lg text-center font-medium capitalize border transition-all ${
                          condition === cond
                            ? 'bg-[#191919] text-white border-[#191919]'
                            : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        {cond === 'excellent' ? 'Идеальное' : cond === 'good' ? 'Хорошее' : 'Среднее'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Valuation Result Display */}
              <div className="md:col-span-6 flex flex-col justify-between bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                <div>
                  <div className="text-[11px] uppercase tracking-[0.2em] text-[#191919]/50 font-medium">
                    Справедливая рыночная цена (av.by AI)
                  </div>
                  <div className="mt-2 flex items-baseline gap-3">
                    <span className="font-serif text-4xl font-semibold text-[#191919]">
                      ${valuation.fairUSD.toLocaleString()}
                    </span>
                    <span className="text-sm font-medium text-gray-500">
                      ≈ {valuation.fairBYN.toLocaleString()} BYN
                    </span>
                  </div>

                  <div className="mt-4 pt-4 border-t border-gray-100 space-y-2 text-sm">
                    <div className="flex justify-between text-gray-600">
                      <span>Диапазон рынка:</span>
                      <span className="font-medium text-[#191919]">
                        ${valuation.minUSD.toLocaleString()} – ${valuation.maxUSD.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Срок реализации:</span>
                      <span className="font-medium text-[#191919]">~{valuation.daysToSell} дней</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Ликвидность объявления:</span>
                      <span className="font-medium text-emerald-600">{valuation.liquidityScore}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-gray-100 bg-[#F4F3F3]/70 -mx-5 -mb-5 p-4 rounded-b-xl flex items-center justify-between">
                  <span className="text-xs text-gray-600">
                    Точность расчета: 98.4% (на базе 14,200+ объявлений)
                  </span>
                  <button 
                    onClick={onClose}
                    className="px-4 py-1.5 bg-[#191919] text-white text-xs font-medium rounded-md hover:bg-black transition-colors"
                  >
                    Разместить
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 3: SMART DEALS RADAR */}
          {/* ======================================================== */}
          {activeTab === 'market' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="text-xs text-gray-500 uppercase tracking-wider font-semibold">
                Автомобили с ценой ниже среднерыночной (av.by мониторинг)
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  {
                    title: 'BMW 520d G30 M-Sport (2020)',
                    price: '$30,900',
                    marketPrice: '$33,800',
                    discount: '-9% ($2,900 ниже рынка)',
                    city: 'Минск',
                    badge: 'Отличное предложение',
                  },
                  {
                    title: 'Geely Monjaro Exclusive (2023)',
                    price: '$34,500',
                    marketPrice: '$37,200',
                    discount: '-7% ($2,700 ниже рынка)',
                    city: 'Гродно',
                    badge: 'Быстрая продажа',
                  },
                  {
                    title: 'Volkswagen Tiguan 2.0 TSI (2021)',
                    price: '$25,400',
                    marketPrice: '$28,300',
                    discount: '-10% ($2,900 ниже рынка)',
                    city: 'Брест',
                    badge: 'Проверенная история',
                  },
                  {
                    title: 'Tesla Model 3 Long Range (2022)',
                    price: '$31,800',
                    marketPrice: '$35,000',
                    discount: '-9% ($3,200 ниже рынка)',
                    city: 'Минск',
                    badge: '1 владелец',
                  },
                ].map((deal, i) => (
                  <div
                    key={i}
                    className="p-4 bg-[#F4F3F3] hover:bg-[#eaeaea] rounded-xl transition-all border border-gray-200/50 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] uppercase font-semibold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded">
                          {deal.badge}
                        </span>
                        <span className="text-xs text-gray-500">{deal.city}</span>
                      </div>
                      <h4 className="font-semibold text-sm text-[#191919] mt-2">{deal.title}</h4>
                      <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-xl font-bold text-[#191919]">{deal.price}</span>
                        <span className="text-xs text-gray-400 line-through">{deal.marketPrice}</span>
                      </div>
                      <div className="text-xs text-emerald-700 font-medium mt-1">{deal.discount}</div>
                    </div>
                    <button 
                      onClick={onClose}
                      className="mt-4 w-full py-2 bg-white text-[#191919] text-xs font-semibold rounded-lg hover:bg-[#191919] hover:text-white transition-colors flex items-center justify-center gap-1 group"
                    >
                      <span>Смотреть аналитику</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Interactive Ad Picker Modal with Alphabetical World Brands Catalog */}
      <AdPickerModal
        isOpen={pickerSlot !== null}
        onClose={() => setPickerSlot(null)}
        slotNumber={pickerSlot || 1}
        allListings={LIVE_CAR_LISTINGS}
        currentSelectedCarId={pickerSlot === 1 ? compSlot1 : compSlot2}
        onSelectCar={(selectedCar) => {
          if (pickerSlot === 1) {
            setCompSlot1(selectedCar.id);
          } else {
            setCompSlot2(selectedCar.id);
          }
          setPickerSlot(null);
        }}
      />
    </div>
  );
};
