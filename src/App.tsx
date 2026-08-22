import { useState, useMemo, useEffect } from 'react';
import { 
  Search, Heart, CheckCircle2, Sparkles, 
  MapPin, Gauge, Fuel, Calendar, Scale, ShieldCheck, Activity,
  Bookmark, Car, Phone, RotateCcw, SlidersHorizontal, Award, MessageCircle
} from 'lucide-react';
import { BoomerangVideoBg } from './components/BoomerangVideoBg';
import { DemoModal } from './components/DemoModal';
import { AutoAnalyticsModal } from './components/AutoAnalyticsModal';
import { VinCheckModal } from './components/VinCheckModal';
import { PostAdModal } from './components/PostAdModal';
import { CarDetailModal } from './components/CarDetailModal';
import { GarageTracker } from './components/GarageTracker';
import { AdPickerModal } from './components/AdPickerModal';
import type { DeferredPurchaseCar } from './components/GarageTracker';

import { LIVE_CAR_LISTINGS } from './data/carListings';
import type { CarListing } from './data/carListings';
import { AuthModal } from './components/AuthModal';
import { ChatModal } from './components/ChatModal';
import { AdminPanel } from './components/AdminPanel';
import { useAuth } from './auth/AuthProvider';
import { shouldResumeChatAfterSignIn } from './lib/autora/chatSession';
import { chatStartCopy, startChatGate } from './lib/autora/chatStart';
import { listenRemoteListings, writeUserListing } from './lib/autora/chatStore';
import { mergeCatalog } from './lib/autora/remoteListing';
import { isFirebaseConfigured } from './lib/autora/firebase';
import { uploadListingPhoto } from './lib/autora/photoStore';
import { listenFxRate } from './lib/autora/serverCalls';
import {
  listenUserDocs,
  removeDeferred,
  removeFavorite,
  upsertDeferred,
  upsertFavorite,
  type DeferredDoc,
  type FavoriteDoc,
} from './lib/autora/userStore';
import { setUsdToBynRate } from './utils/currency';

function hydrateListing(car: CarListing): CarListing {
  return {
    ...car,
    sellerId: car.sellerId || `legacy-${car.id}`,
    sellerName: car.sellerName || 'Продавец',
  };
}

const MAKE_MODELS_MAP: Record<string, string[]> = {
  'all': ['Все модели'],
  'Geely': ['Все модели', 'Monjaro', 'Coolray', 'Tugella', 'Atlas Pro', 'Emgrand', 'Okavango'],
  'BMW': ['Все модели', '3-Series', '5-Series', 'X5', 'X6', '7-Series', 'X3'],
  'Volkswagen': ['Все модели', 'Tiguan', 'Passat', 'Golf', 'Touareg', 'Arteon', 'Polo'],
  'Tesla': ['Все модели', 'Model 3', 'Model Y', 'Model S', 'Model X'],
  'Mercedes-Benz': ['Все модели', 'E-Class', 'C-Class', 'GLE', 'S-Class', 'GLC'],
  'Audi': ['Все модели', 'A6', 'A4', 'Q7', 'Q5', 'Q8'],
  'Toyota': ['Все модели', 'Camry', 'RAV4', 'Land Cruiser 300', 'Prado', 'Highlander'],
  'Li Auto': ['Все модели', 'L7', 'L9', 'L6', 'One'],
  'Zeekr': ['Все модели', '001', '007', '009', 'X'],
};

const TICKER_ITEMS = [
  '🔥 Geely Monjaro 2023: -$2,700 ниже рынка (Минск)',
  '📈 Средний чек на av.by в августе: $24,800',
  '⚡ Tesla Model 3 LR: без утильсбора и налога на роскошь',
  '🛡️ Проверено по базам ГАИ за сегодня: +1,420 авто',
  '🇩🇪 Свежий пригон из Мюнхена: BMW 520d G30 M-Sport',
  '🚗 Средний срок продажи проверенных авто: 12 дней',
  '💰 Li Auto L7 Pro: выгода до $3,700 при покупке онлайн',
  '⭐ Volkswagen Tiguan II: ТОП-1 по ликвидности в Беларуси',
];

export function App() {
  const { user, isAdmin, configured, signOut } = useAuth();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [chatListing, setChatListing] = useState<CarListing | null>(null);
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
  const [isPostAdModalOpen, setIsPostAdModalOpen] = useState(false);
  const [isAnalyticsModalOpen, setIsAnalyticsModalOpen] = useState(false);
  const [isVinModalOpen, setIsVinModalOpen] = useState(false);
  const [selectedCarForDetail, setSelectedCarForDetail] = useState<CarListing | null>(null);
  const [analyticsTab, setAnalyticsTab] = useState<'valuation' | 'comparison' | 'market'>('comparison');
  
  // Custom user created listings
  const [userCustomListings, setUserCustomListings] = useState<CarListing[]>(() => {
    try {
      const saved = localStorage.getItem('coolav_user_listings');
      return saved ? (JSON.parse(saved) as CarListing[]).map(hydrateListing) : [];
    } catch {
      return [];
    }
  });

  const [remoteListings, setRemoteListings] = useState<CarListing[]>([]);
  const CAR_LISTINGS = useMemo(
    () => mergeCatalog({ posted: userCustomListings, remote: remoteListings, live: LIVE_CAR_LISTINGS }),
    [remoteListings, userCustomListings],
  );
  
  // Toast Alert Notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Search Engine Filters (av.by style)
  const [searchQuery, setSearchQuery] = useState('');
  const [searchMake, setSearchMake] = useState('all');
  const [searchModel, setSearchModel] = useState('Все модели');
  const [searchYearFrom, setSearchYearFrom] = useState<number>(2015);
  const [searchYearTo, setSearchYearTo] = useState<number>(2026);
  const [searchPriceMax, setSearchPriceMax] = useState<number>(100000);
  const [searchBody, setSearchBody] = useState<string>('all');
  const [searchFuel, setSearchFuel] = useState<string>('all');
  const [searchCity, setSearchCity] = useState<string>('all');
  const [isAdvancedFiltersOpen, setIsAdvancedFiltersOpen] = useState(false);

  // Category Tabs
  const [activeCategoryTab, setActiveCategoryTab] = useState<'all' | 'bargain' | 'ev' | 'europe' | 'warranty' | 'premium'>('all');
  
  // Favorites & Deferred in Garage
  const [favorites, setFavorites] = useState<string[]>([]);
  const [deferredList, setDeferredList] = useState<string[]>([]);

  // On-page Live Comparison Tool state (Using LIVE catalog listings)
  const [compSlot1, setCompSlot1] = useState('list-1');
  const [compSlot2, setCompSlot2] = useState('list-2');
  const [onPagePickerSlot, setOnPagePickerSlot] = useState<1 | 2 | null>(null);

  // Live listings for slot 1 & 2
  const slot1Ad = useMemo(() => {
    return CAR_LISTINGS.find(c => c.id === compSlot1) || CAR_LISTINGS[0];
  }, [CAR_LISTINGS, compSlot1]);

  const slot2Ad = useMemo(() => {
    return CAR_LISTINGS.find(c => c.id === compSlot2) || CAR_LISTINGS[1];
  }, [CAR_LISTINGS, compSlot2]);

  // Interactive Online Valuation state
  const [valMake, setValMake] = useState('Geely');
  const [valYear, setValYear] = useState(2022);
  const [valMileage, setValMileage] = useState(45000);
  const [valCondition, setValCondition] = useState<'excellent' | 'good' | 'average'>('good');

  // Trigger floating toast
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3800);
  };

  // Toggle favorite
  const toggleFavorite = (id: string) => {
    if (favorites.includes(id)) {
      setFavorites(favorites.filter(f => f !== id));
      if (user && configured) void removeFavorite(user.uid, id);
      showToast('Авто удалено из Избранного');
    } else {
      setFavorites([...favorites, id]);
      if (user && configured) void upsertFavorite(user.uid, id);
      showToast('❤️ Автомобиль добавлен в Избранное!');
    }
  };

  // Toggle deferred purchase in Garage
  const toggleDeferredPurchase = (car: CarListing) => {
    const isSaved = deferredList.includes(car.id);
    const stored = localStorage.getItem('coolav_deferred_cars');
    let currentSaved: DeferredPurchaseCar[] = stored ? JSON.parse(stored) : [];

    if (isSaved) {
      const updatedList = deferredList.filter(id => id !== car.id);
      setDeferredList(updatedList);
      currentSaved = currentSaved.filter(c => c.id !== `def-${car.id}` && c.title !== car.title);
      localStorage.setItem('coolav_deferred_cars', JSON.stringify(currentSaved));
      if (user && configured) void removeDeferred(`def-${car.id}`);
      showToast(`Удалено из Отложенных покупок: ${car.title}`);
    } else {
      const updatedList = [...deferredList, car.id];
      setDeferredList(updatedList);

      const newDeferredItem: DeferredPurchaseCar = {
        id: `def-${car.id}`,
        title: car.title,
        make: car.make,
        model: car.model,
        year: car.year,
        currentPriceUSD: car.priceUSD,
        originalPriceUSD: car.marketAvgUSD || Math.round(car.priceUSD * 1.08),
        currentPriceBYN: car.priceBYN,
        priceDropUSD: car.marketAvgUSD ? car.marketAvgUSD - car.priceUSD : 1500,
        priceDropDate: 'Сегодня',
        targetPriceUSD: Math.round(car.priceUSD * 0.95),
        mileageKm: car.mileageKm,
        engine: car.engine,
        transmission: car.transmission === 'auto' ? 'АКПП' : 'Робот DSG',
        drive: car.drive,
        city: car.city,
        image: car.image,
        savedDate: new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' }),
        userNote: `Отложено для покупки. Торг до $${Math.round(car.priceUSD * 0.95).toLocaleString()}.`,
        sellerPhone: car.sellerPhone,
      };

      currentSaved = [newDeferredItem, ...currentSaved.filter(c => c.title !== car.title)];
      localStorage.setItem('coolav_deferred_cars', JSON.stringify(currentSaved));
      if (user && configured) {
        void upsertDeferred({
          id: `def-${car.id}`,
          userId: user.uid,
          listingId: car.id,
          note: newDeferredItem.userNote,
          targetPriceUSD: newDeferredItem.targetPriceUSD,
        });
      }
      showToast(`🚗 «${car.title}» добавлен в Отложенные покупки (Мой Гараж)!`);
    }
  };

  const openAnalytics = (tab: 'valuation' | 'comparison' | 'market') => {
    setAnalyticsTab(tab);
    setIsAnalyticsModalOpen(true);
  };

  // Handle new listing published by user
  const openChatFor = (car: CarListing) => {
    const gate = startChatGate({ viewerId: user?.uid ?? null, sellerId: car.sellerId });
    if (!gate.ok) {
      if (gate.error === 'needAuth') {
        setChatListing(car);
        setIsAuthModalOpen(true);
        showToast(chatStartCopy.needAuth);
        return;
      }
      showToast(chatStartCopy[gate.error]);
      return;
    }
    setChatListing(car);
    setIsChatOpen(true);
  };

  const handleListingCreated = (newCar: CarListing) => {
    const stamped = hydrateListing({
      ...newCar,
      sellerId: user?.uid || `local-${newCar.id}`,
      sellerName: user?.name || newCar.sellerName || 'Продавец',
    });
    const updated = [stamped, ...userCustomListings];
    setUserCustomListings(updated);
    localStorage.setItem('coolav_user_listings', JSON.stringify(updated));
    if (user && configured) {
      const publish = async () => {
        let ready = stamped;
        if (ready.image.startsWith('data:')) {
          try {
            const url = await uploadListingPhoto({
              uid: user.uid,
              listingId: ready.id,
              dataUrl: ready.image,
            });
            ready = { ...ready, image: url };
          } catch {
            // Keep local preview if Storage is not enabled yet.
          }
        }
        await writeUserListing(ready);
      };
      publish().catch(() => {
        showToast('Объявление на сайте есть, в Autora Firestore не записалось');
      });
    }
    showToast(`🎉 Объявление «${stamped.title}» ($${stamped.priceUSD.toLocaleString()}) опубликовано на CoolAV.by!`);

    setTimeout(() => {
      const catalogElem = document.getElementById('catalog');
      if (catalogElem) {
        catalogElem.scrollIntoView({ behavior: 'smooth' });
      }
    }, 200);
  };

  useEffect(() => {
    if (!configured || !isFirebaseConfigured()) return undefined;
    return listenRemoteListings(setRemoteListings, () => {
      // Catalog stays local if Firestore is unreachable.
    });
  }, [configured]);

  useEffect(() => {
    if (!configured || !isFirebaseConfigured()) return undefined;
    return listenFxRate((rate) => {
      if (rate?.usdBYN) setUsdToBynRate(rate.usdBYN);
    }, () => undefined);
  }, [configured]);

  useEffect(() => {
    if (!user || !configured) {
      setFavorites([]);
      setDeferredList([]);
      return undefined;
    }
    const stopFav = listenUserDocs<FavoriteDoc>('autora_favorites', user.uid, (rows) => {
      setFavorites(rows.map((row) => row.listingId));
    }, () => undefined);
    const stopDef = listenUserDocs<DeferredDoc>('autora_deferred', user.uid, (rows) => {
      setDeferredList(rows.map((row) => row.listingId));
    }, () => undefined);
    return () => {
      stopFav();
      stopDef();
    };
  }, [configured, user]);

  useEffect(() => {
    const openFromHash = () => {
      const match = window.location.hash.match(/^#ad\/(.+)$/);
      if (!match) return;
      const car = CAR_LISTINGS.find((item) => item.id === match[1]);
      if (car) setSelectedCarForDetail(car);
    };
    openFromHash();
    window.addEventListener('hashchange', openFromHash);
    return () => window.removeEventListener('hashchange', openFromHash);
  }, [CAR_LISTINGS]);

  useEffect(() => {
    if (
      !shouldResumeChatAfterSignIn({
        signedIn: Boolean(user),
        hasPendingListing: Boolean(chatListing),
        chatAlreadyOpen: isChatOpen,
      })
    ) {
      return;
    }
    const gate = startChatGate({ viewerId: user!.uid, sellerId: chatListing!.sellerId });
    if (gate.ok) setIsChatOpen(true);
  }, [user, chatListing, isChatOpen]);

  const closeChat = () => {
    setIsChatOpen(false);
    setChatListing(null);
  };

  const openInbox = () => {
    setChatListing(null);
    setIsChatOpen(true);
  };

  const handleAuthClosed = () => {
    setIsAuthModalOpen(false);
  };

  // Reset all filters
  // Reset all filters
  const resetFilters = () => {
    setSearchQuery('');
    setSearchMake('all');
    setSearchModel('Все модели');
    setSearchYearFrom(2015);
    setSearchYearTo(2026);
    setSearchPriceMax(100000);
    setSearchBody('all');
    setSearchFuel('all');
    setSearchCity('all');
    setActiveCategoryTab('all');
  };

  // Available models based on selected make
  const availableModels = useMemo(() => {
    return MAKE_MODELS_MAP[searchMake] || ['Все модели'];
  }, [searchMake]);

  // Filtered Listings
  const filteredListings = useMemo(() => {
    return CAR_LISTINGS.filter(car => {
      // Instant text search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesTitle = car.title.toLowerCase().includes(q);
        const matchesMake = car.make.toLowerCase().includes(q);
        const matchesModel = car.model.toLowerCase().includes(q);
        const matchesCity = car.city.toLowerCase().includes(q);
        const matchesEngine = car.engine.toLowerCase().includes(q);
        if (!matchesTitle && !matchesMake && !matchesModel && !matchesCity && !matchesEngine) {
          return false;
        }
      }
      // Make filter
      if (searchMake !== 'all' && car.make.toLowerCase() !== searchMake.toLowerCase()) {
        return false;
      }
      // Model filter
      if (searchModel !== 'Все модели' && !car.title.toLowerCase().includes(searchModel.toLowerCase())) {
        return false;
      }
      // Year filter
      if (car.year < searchYearFrom || car.year > searchYearTo) {
        return false;
      }
      // Price filter
      if (car.priceUSD > searchPriceMax) {
        return false;
      }
      // Body filter
      if (searchBody !== 'all' && car.bodyType !== searchBody) {
        return false;
      }
      // Fuel filter
      if (searchFuel !== 'all' && car.fuelType !== searchFuel) {
        return false;
      }
      // City filter
      if (searchCity !== 'all' && car.city !== searchCity) {
        return false;
      }
      // Category tab
      if (activeCategoryTab !== 'all' && car.category !== activeCategoryTab) {
        return false;
      }
      return true;
    });
  }, [CAR_LISTINGS, searchQuery, searchMake, searchModel, searchYearFrom, searchYearTo, searchPriceMax, searchBody, searchFuel, searchCity, activeCategoryTab]);

  // Live Valuation calculation
  const onPageValuation = useMemo(() => {
    let base = 32000;
    if (valMake === 'Geely') base = 33000;
    if (valMake === 'BMW') base = 38000;
    if (valMake === 'Volkswagen') base = 27000;
    if (valMake === 'Tesla') base = 35000;
    if (valMake === 'Mercedes-Benz') base = 39000;
    if (valMake === 'Toyota') base = 32500;
    if (valMake === 'Li Auto') base = 45000;

    const diff = 2026 - valYear;
    const yearMod = Math.max(0.4, 1 - diff * 0.075);
    const mileMod = Math.max(0.65, 1 - (valMileage / 100000) * 0.12);
    const condMod = valCondition === 'excellent' ? 1.06 : valCondition === 'good' ? 1.0 : 0.92;

    const fair = Math.round(base * yearMod * mileMod * condMod);
    return {
      usd: fair,
      byn: Math.round(fair * 3.28),
      min: Math.round(fair * 0.93),
      max: Math.round(fair * 1.07),
      days: Math.max(8, 22 - (valCondition === 'excellent' ? 5 : 0) + diff * 2),
    };
  }, [valMake, valYear, valMileage, valCondition]);

  return (
    <main className="min-h-screen w-full bg-[#FFFFFF] text-[#191919] selection:bg-[#191919] selection:text-white flex flex-col font-sans relative">
      
      {/* Toast Notification Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-[120] bg-[#191919] text-white px-5 py-3.5 rounded-2xl shadow-2xl border border-white/20 flex items-center gap-3 animate-fadeIn">
          <div className="w-7 h-7 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold text-xs shrink-0">
            <Bookmark className="w-4 h-4" />
          </div>
          <span className="text-xs sm:text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* ======================================================== */}
      {/* 1. FLOATING GLASSMORPHIC ISLAND NAVBAR (OPTION A) */}
      {/* ======================================================== */}
      <div className="fixed top-4 left-0 right-0 z-50 px-3 sm:px-6 w-full max-w-6xl mx-auto pointer-events-none">
        <header className="pointer-events-auto w-full bg-black/65 backdrop-blur-2xl border border-white/20 shadow-[0_20px_50px_rgba(0,0,0,0.6)] rounded-full px-4 sm:px-6 py-2 flex items-center justify-between transition-all duration-300">
          {/* Brand Logo */}
          <a href="#" className="flex items-center gap-2 group shrink-0">
            <div className="w-8 h-8 rounded-full bg-white/15 border border-white/30 flex items-center justify-center font-bold text-white shadow-inner group-hover:scale-105 transition-transform">
              <Scale className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight text-white flex items-center gap-1">
              CoolAV<span className="text-[10px] px-1.5 py-0.5 bg-white/20 text-white rounded-full font-medium">.by</span>
            </span>
          </a>

          {/* Center Navigation Links (Clean, No Wrapping, Pure Luxury) */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2 text-xs font-semibold text-white/80">
            <a 
              href="#catalog" 
              className="px-3.5 py-2 rounded-full hover:text-white hover:bg-white/10 transition-all whitespace-nowrap"
            >
              Каталог
            </a>

            <button 
              onClick={() => openAnalytics('comparison')}
              className="px-3.5 py-2 rounded-full hover:text-white hover:bg-white/10 transition-all flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>Сравнение</span>
              <span className="text-[9px] px-1.5 py-0.2 bg-emerald-500/30 text-emerald-300 border border-emerald-400/40 rounded-full font-bold">AI</span>
            </button>

            <button 
              onClick={() => setIsVinModalOpen(true)}
              className="px-3.5 py-2 rounded-full hover:text-white hover:bg-white/10 transition-all flex items-center gap-1.5 whitespace-nowrap text-blue-300"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Проверка VIN</span>
            </button>

            <a 
              href="#garage" 
              className="px-3.5 py-2 rounded-full hover:text-white hover:bg-white/10 transition-all flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>Мой Гараж</span>
              <span className={`w-4 h-4 rounded-full text-[10px] flex items-center justify-center font-bold transition-all ${
                deferredList.length > 0 ? 'bg-blue-500 text-white animate-pulse shadow-sm shadow-blue-400/50' : 'bg-white/20 text-white'
              }`}>
                {deferredList.length}
              </span>
            </a>

            <button 
              onClick={() => openAnalytics('valuation')}
              className="px-3.5 py-2 rounded-full hover:text-white hover:bg-white/10 transition-all whitespace-nowrap"
            >
              Оценка авто
            </button>
          </nav>

          {/* Right Action Button: Clean White Pill */}
          <div className="flex items-center gap-2 shrink-0">
            {user && (
              <button
                type="button"
                onClick={openInbox}
                className="hidden sm:flex px-3 py-2 rounded-full text-xs font-semibold text-white/90 hover:bg-white/10 items-center gap-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Чаты</span>
              </button>
            )}
            {isAdmin && (
              <button
                type="button"
                onClick={() => setIsAdminOpen(true)}
                className="hidden sm:flex px-3 py-2 rounded-full text-xs font-semibold text-amber-200 hover:bg-white/10"
              >
                Админ
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (user) {
                  void signOut();
                  showToast('Вы вышли');
                  return;
                }
                setIsAuthModalOpen(true);
              }}
              className="hidden md:flex px-3 py-2 rounded-full text-xs font-semibold text-white/90 hover:bg-white/10"
            >
              {user ? user.name.split(' ')[0] : 'Войти'}
            </button>
            <button
              onClick={() => setIsPostAdModalOpen(true)}
              className="px-4 py-2 bg-white hover:bg-gray-100 text-black text-xs sm:text-sm font-bold rounded-full shadow-lg transition-all flex items-center gap-1.5 active:scale-95 whitespace-nowrap"
            >
              <span>+ Подать объявление</span>
            </button>
          </div>
        </header>
      </div>

      {/* ======================================================== */}
      {/* 2. HERO SECTION (4K VIDEO LOOP + SMART AV.BY SEARCH PANEL) */}
      {/* ======================================================== */}
      <section className="relative min-h-[92vh] flex flex-col justify-between items-center overflow-hidden w-full pb-12 pt-24 sm:pt-28">
        {/* Dynamic 4K looping video background */}
        <BoomerangVideoBg videoSrc="/hero_video.mp4" />

        {/* Hero Title & Subtitle */}
        <div className="relative z-10 text-center px-4 sm:px-6 max-w-4xl mx-auto">
          {/* Top Pill Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/50 backdrop-blur-md border border-white/20 text-xs font-semibold text-white mb-4 shadow-xl">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Автомобильный портал нового поколения с AI-аналитикой</span>
          </div>

          {/* Pure White H1 Title */}
          <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl lg:text-7xl leading-[1.08] tracking-tight text-white font-normal drop-shadow-xl text-glow">
            Умная покупка, продажа <br className="hidden sm:inline" />
            и аналитика авто в Беларуси
          </h1>

          {/* Subtitle */}
          <p className="max-w-2xl mx-auto mt-4 text-sm sm:text-base md:text-lg text-gray-200/95 leading-relaxed font-normal bg-transparent p-0 drop-shadow-md">
            Сравнивайте реальные цены av.by, откладывайте машины в персональный гараж с трекингом скидок, сопоставляйте авто лоб в лоб и проверяйте историю по VIN номеру.
          </p>
        </div>

        {/* ======================================================== */}
        {/* POWERFUL AV.BY SEARCH ENGINE WIDGET (КАК НА AV.BY) */}
        {/* ======================================================== */}
        <div className="relative z-10 w-full max-w-5xl px-4 sm:px-6 mt-8">
          <div className="bg-white/95 backdrop-blur-xl border border-white/40 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4">
            
            {/* Quick Text Search Bar */}
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Быстрый поиск по марке, модели, кузову, городу или опциям..."
                className="w-full pl-10 pr-24 py-3 bg-[#F4F3F3] border border-gray-200 rounded-2xl text-xs sm:text-sm font-medium text-[#191919] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-black transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-500 hover:text-black bg-gray-200 px-2 py-0.5 rounded-lg"
                >
                  Очистить
                </button>
              )}
            </div>

            {/* Row 1: Brand, Model, Year, Price Max */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* Brand (Make) */}
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                  Марка автомобиля
                </label>
                <select
                  value={searchMake}
                  onChange={(e) => {
                    setSearchMake(e.target.value);
                    setSearchModel('Все модели');
                  }}
                  className="w-full px-3.5 py-2.5 bg-[#F4F3F3] border border-gray-200 rounded-xl text-sm font-semibold text-[#191919] focus:outline-none focus:ring-2 focus:ring-black"
                >
                  <option value="all">Все марки (18 420)</option>
                  <option value="Geely">Geely (БелДжи)</option>
                  <option value="BMW">BMW</option>
                  <option value="Volkswagen">Volkswagen</option>
                  <option value="Tesla">Tesla</option>
                  <option value="Mercedes-Benz">Mercedes-Benz</option>
                  <option value="Audi">Audi</option>
                  <option value="Toyota">Toyota</option>
                  <option value="Li Auto">Li Auto</option>
                  <option value="Zeekr">Zeekr</option>
                </select>
              </div>

              {/* Model */}
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                  Модель
                </label>
                <select
                  value={searchModel}
                  onChange={(e) => setSearchModel(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F4F3F3] border border-gray-200 rounded-xl text-sm font-semibold text-[#191919] focus:outline-none focus:ring-2 focus:ring-black"
                >
                  {availableModels.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>

              {/* Year Range (Год выпуска) */}
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                  Год: от {searchYearFrom} до {searchYearTo}
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  <select
                    value={searchYearFrom}
                    onChange={(e) => setSearchYearFrom(Number(e.target.value))}
                    className="w-full px-2 py-2.5 bg-[#F4F3F3] border border-gray-200 rounded-xl text-xs font-semibold text-[#191919]"
                  >
                    <option value={2010}>От 2010</option>
                    <option value={2015}>От 2015</option>
                    <option value={2018}>От 2018</option>
                    <option value={2020}>От 2020</option>
                    <option value={2022}>От 2022</option>
                  </select>

                  <select
                    value={searchYearTo}
                    onChange={(e) => setSearchYearTo(Number(e.target.value))}
                    className="w-full px-2 py-2.5 bg-[#F4F3F3] border border-gray-200 rounded-xl text-xs font-semibold text-[#191919]"
                  >
                    <option value={2026}>До 2026</option>
                    <option value={2024}>До 2024</option>
                    <option value={2022}>До 2022</option>
                    <option value={2020}>До 2020</option>
                  </select>
                </div>
              </div>

              {/* Price Max */}
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                  Цена до ($ / BYN)
                </label>
                <select
                  value={searchPriceMax}
                  onChange={(e) => setSearchPriceMax(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-[#F4F3F3] border border-gray-200 rounded-xl text-sm font-semibold text-[#191919] focus:outline-none focus:ring-2 focus:ring-black"
                >
                  <option value={15000}>До $15 000 (≈ 49k BYN)</option>
                  <option value={25000}>До $25 000 (≈ 82k BYN)</option>
                  <option value={35000}>До $35 000 (≈ 114k BYN)</option>
                  <option value={50000}>До $50 000 (≈ 164k BYN)</option>
                  <option value={100000}>Любая цена</option>
                </select>
              </div>
            </div>

            {/* Advanced Filters Expandable Drawer */}
            {isAdvancedFiltersOpen && (
              <div className="pt-3 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-3 gap-3 animate-fadeIn">
                {/* Body Type */}
                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                    Тип кузова
                  </label>
                  <select
                    value={searchBody}
                    onChange={(e) => setSearchBody(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F4F3F3] border border-gray-200 rounded-xl text-xs font-semibold"
                  >
                    <option value="all">Все типы кузова</option>
                    <option value="suv">Внедорожник / Кроссовер</option>
                    <option value="sedan">Седан</option>
                    <option value="wagon">Универсал</option>
                    <option value="coupe">Купе / Лифтбек</option>
                  </select>
                </div>

                {/* Fuel Type */}
                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                    Топливо
                  </label>
                  <select
                    value={searchFuel}
                    onChange={(e) => setSearchFuel(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F4F3F3] border border-gray-200 rounded-xl text-xs font-semibold"
                  >
                    <option value="all">Все типы топлива</option>
                    <option value="gasoline">Бензин</option>
                    <option value="diesel">Дизель</option>
                    <option value="ev">Электро (EV)</option>
                    <option value="hybrid">Гибрид (PHEV/REEV)</option>
                  </select>
                </div>

                {/* City */}
                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                    Город / Область
                  </label>
                  <select
                    value={searchCity}
                    onChange={(e) => setSearchCity(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F4F3F3] border border-gray-200 rounded-xl text-xs font-semibold"
                  >
                    <option value="all">Вся Беларусь</option>
                    <option value="Минск">Минск и обл.</option>
                    <option value="Брест">Брест и обл.</option>
                    <option value="Гродно">Гродно и обл.</option>
                    <option value="Гомель">Гомель и обл.</option>
                    <option value="Витебск">Витебск и обл.</option>
                    <option value="Могилев">Могилев и обл.</option>
                  </select>
                </div>
              </div>
            )}

            {/* Bottom Row: Advanced Filter Toggle + Live Search Submit Button */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-gray-100">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsAdvancedFiltersOpen(!isAdvancedFiltersOpen)}
                  className="px-3 py-2 rounded-xl text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors flex items-center gap-1.5"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>{isAdvancedFiltersOpen ? 'Скрыть доп. фильтры' : 'Расширенные фильтры (Кузов, Топливо, Город)'}</span>
                </button>

                {(searchMake !== 'all' || searchModel !== 'Все модели' || searchPriceMax !== 100000 || searchBody !== 'all' || searchFuel !== 'all' || searchCity !== 'all') && (
                  <button
                    onClick={resetFilters}
                    className="px-3 py-2 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Сбросить</span>
                  </button>
                )}
              </div>

              {/* Live Search Action Button */}
              <a
                href="#catalog"
                className="px-6 py-3 bg-[#191919] hover:bg-black text-white rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 shadow-lg active:scale-95"
              >
                <Search className="w-4 h-4 text-amber-400" />
                <span>Показать {filteredListings.length} {filteredListings.length === 1 ? 'автомобиль' : filteredListings.length < 5 ? 'автомобиля' : 'автомобилей'}</span>
              </a>
            </div>

            {/* Quick 1-Click Filter Tags */}
            <div className="flex items-center gap-2 pt-2 border-t border-gray-100 text-xs overflow-x-auto pb-1">
              <span className="text-gray-400 font-bold whitespace-nowrap text-[11px]">БЫСТРЫЙ ПОДБОР:</span>
              {[
                { label: '🔥 Выгодная цена (-10%)', tag: 'bargain' },
                { label: '⚡ Электромобили', tag: 'ev' },
                { label: '🇩🇪 Из Германии', tag: 'europe' },
                { label: '🛡️ С гарантией', tag: 'warranty' },
                { label: '💎 Премиум класс', tag: 'premium' },
              ].map((item) => (
                <button
                  key={item.tag}
                  onClick={() => setActiveCategoryTab(item.tag as any)}
                  className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-all ${
                    activeCategoryTab === item.tag
                      ? 'bg-[#191919] text-white shadow-sm'
                      : 'bg-[#F4F3F3] text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* 2.5 LIVE MARKET MARQUEE TICKER */}
      {/* ======================================================== */}
      <div className="w-full bg-[#191919] text-white py-3 overflow-hidden border-y border-gray-800 shadow-inner">
        <div className="flex items-center">
          <div className="bg-red-600 text-white text-[10px] font-bold uppercase px-3 py-1 rounded-r-md tracking-wider flex items-center gap-1.5 shrink-0 z-10 shadow-md">
            <Activity className="w-3.5 h-3.5 animate-pulse" />
            <span>LIVE AV.BY РЫНОК</span>
          </div>

          <div className="overflow-hidden flex-1 relative group cursor-pointer" title="Наведите для паузы">
            <div className="animate-marquee group-hover:[animation-play-state:paused] flex items-center gap-8 text-xs font-medium text-white/90 whitespace-nowrap">
              {TICKER_ITEMS.concat(TICKER_ITEMS).map((item, idx) => (
                <span key={idx} className="flex items-center gap-2">
                  <span>{item}</span>
                  <span className="text-white/30">•</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 3. КАТАЛОГ ОБЪЯВЛЕНИЙ (ЦЕНТРИРОВАННЫЙ БАР КАТЕГОРИЙ) */}
      {/* ======================================================== */}
      <section id="catalog" className="py-16 px-4 sm:px-8 md:px-12 max-w-7xl mx-auto w-full">
        
        {/* Centered Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/5 text-[#191919] text-[11px] uppercase tracking-[0.2em] font-semibold mb-2">
            <Award className="w-3.5 h-3.5 text-amber-500" />
            <span>ОБЪЯВЛЕНИЯ AV.BY С ПРОВЕРКОЙ</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl text-[#191919] font-normal">
            Проверенные автомобили с аналитикой цен
          </h2>
          <p className="text-sm text-gray-600 mt-2 max-w-2xl mx-auto">
            Актуальные предложения с оценкой рыночной выгоды, юридической чистоты и возможностью отложить в персональный гараж.
          </p>

          {/* BEAUTIFULLY CENTERED SEGMENTED CATEGORIES BAR */}
          <div className="mt-8 flex justify-center mx-auto">
            <div className="flex items-center justify-center flex-wrap gap-2 p-1.5 bg-[#F4F3F3] border border-gray-200/80 rounded-2xl shadow-xs max-w-4xl">
              <button
                onClick={() => setActiveCategoryTab('all')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                  activeCategoryTab === 'all'
                    ? 'bg-[#191919] text-white shadow-md'
                    : 'text-gray-700 hover:text-black hover:bg-gray-200/60'
                }`}
              >
                <Car className="w-4 h-4" />
                <span>Все авто ({CAR_LISTINGS.length})</span>
              </button>

              <button
                onClick={() => setActiveCategoryTab('bargain')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                  activeCategoryTab === 'bargain'
                    ? 'bg-red-600 text-white shadow-md'
                    : 'text-gray-700 hover:text-black hover:bg-gray-200/60'
                }`}
              >
                <span>🔥 Выгодная цена (-10%)</span>
              </button>

              <button
                onClick={() => setActiveCategoryTab('ev')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                  activeCategoryTab === 'ev'
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-gray-700 hover:text-black hover:bg-gray-200/60'
                }`}
              >
                <span>⚡ Электро & Гибриды</span>
              </button>

              <button
                onClick={() => setActiveCategoryTab('europe')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                  activeCategoryTab === 'europe'
                    ? 'bg-emerald-700 text-white shadow-md'
                    : 'text-gray-700 hover:text-black hover:bg-gray-200/60'
                }`}
              >
                <span>🇩🇪 Из Европы</span>
              </button>

              <button
                onClick={() => setActiveCategoryTab('warranty')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                  activeCategoryTab === 'warranty'
                    ? 'bg-amber-600 text-white shadow-md'
                    : 'text-gray-700 hover:text-black hover:bg-gray-200/60'
                }`}
              >
                <span>🛡️ С гарантией дилера</span>
              </button>

              <button
                onClick={() => setActiveCategoryTab('premium')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                  activeCategoryTab === 'premium'
                    ? 'bg-purple-700 text-white shadow-md'
                    : 'text-gray-700 hover:text-black hover:bg-gray-200/60'
                }`}
              >
                <span>💎 Премиум класс</span>
              </button>
            </div>
          </div>
        </div>

        {/* CAR LISTINGS GRID OR EMPTY STATE */}
        {filteredListings.length === 0 ? (
          <div className="bg-[#141416] border border-white/15 rounded-3xl p-10 sm:p-14 text-center max-w-xl mx-auto shadow-2xl space-y-4 animate-fadeIn my-10 text-white">
            <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-500/30 text-2xl shadow-lg">
              🔍
            </div>
            <h3 className="font-serif text-2xl text-white font-normal">
              По вашему запросу авто не найдены
            </h3>
            <p className="text-sm text-white/70 leading-relaxed">
              Попробуйте изменить критерии поиска, ценовой диапазон или сбросить фильтры, чтобы увидеть все актуальные предложения на CoolAV.by.
            </p>
            <div className="pt-2">
              <button
                onClick={resetFilters}
                className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-sm rounded-xl transition-all shadow-lg shadow-emerald-500/20 active:scale-95 flex items-center gap-2 mx-auto"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Сбросить все фильтры ({CAR_LISTINGS.length} авто)</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          {filteredListings.map((car) => {
            const isFav = favorites.includes(car.id);
            const isDeferred = deferredList.includes(car.id);
            
            // Vibrant badge styles
            const badgeBg = car.badgeStyle === 'red'
              ? 'bg-gradient-to-r from-red-600 to-amber-600 shadow-red-500/30'
              : car.badgeStyle === 'emerald'
              ? 'bg-gradient-to-r from-emerald-600 to-teal-600 shadow-emerald-500/30'
              : car.badgeStyle === 'blue'
              ? 'bg-gradient-to-r from-blue-600 to-cyan-600 shadow-blue-500/30'
              : 'bg-gradient-to-r from-purple-600 to-indigo-600 shadow-purple-500/30';

            return (
              <div
                key={car.id}
                onClick={() => setSelectedCarForDetail(car)}
                className="group bg-white border border-gray-200 rounded-3xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-300 flex flex-col justify-between cursor-pointer"
              >
                {/* Photo & Badges */}
                <div className="relative aspect-[16/10] overflow-hidden bg-gray-100">
                  <img
                    src={car.image}
                    alt={car.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  
                  {/* High Visibility Bright Badge */}
                  {car.badge && (
                    <span className={`absolute top-3 left-3 ${badgeBg} text-white text-xs font-bold px-3 py-1.5 rounded-xl shadow-lg border border-white/40 tracking-wide`}>
                      {car.badge}
                    </span>
                  )}

                  {/* Top Right Actions: Favorite & Deferred in Garage */}
                  <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
                    {/* Add to Garage / Deferred Purchase Button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleDeferredPurchase(car);
                      }}
                      className={`h-9 px-3 rounded-full backdrop-blur-md flex items-center gap-1.5 text-xs font-bold shadow-lg hover:scale-105 transition-transform ${
                        isDeferred 
                          ? 'bg-blue-600 text-white' 
                          : 'bg-white/95 text-gray-700 hover:bg-white'
                      }`}
                      title={isDeferred ? 'Авто в вашем гараже' : 'Отложить покупку в Гараж'}
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${isDeferred ? 'fill-white text-white' : 'text-blue-600'}`} />
                      <span>{isDeferred ? 'В гараже' : 'В гараж'}</span>
                    </button>

                    {/* Favorite Heart Button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(car.id);
                      }}
                      className="w-9 h-9 rounded-full bg-white/95 backdrop-blur-md flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
                      aria-label="В избранное"
                    >
                      <Heart className={`w-4 h-4 ${isFav ? 'text-red-500 fill-red-500' : 'text-gray-700'}`} />
                    </button>
                  </div>

                  {/* Verified Strip */}
                  <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-md text-emerald-800 text-[11px] font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 shadow-md border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Проверено CoolAV • Юр. чистота</span>
                  </div>
                </div>

                {/* Car Details */}
                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Price Block */}
                    <div className="flex items-baseline justify-between mb-2">
                      <div>
                        <span className="font-serif text-2xl sm:text-3xl font-semibold text-[#191919]">
                          ${car.priceUSD.toLocaleString()}
                        </span>
                        <span className="text-xs text-gray-500 ml-2 font-medium">
                          ≈ {car.priceBYN.toLocaleString()} BYN
                        </span>
                      </div>
                      {car.discountPercent && (
                        <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-lg border border-emerald-300">
                          -{car.discountPercent}% ниже рынка
                        </span>
                      )}
                    </div>

                    {/* Title */}
                    <h3 className="font-semibold text-base text-[#191919] group-hover:text-blue-600 transition-colors line-clamp-1">
                      {car.title}
                    </h3>

                    {/* Specs Grid */}
                    <div className="mt-3.5 grid grid-cols-2 gap-2 text-xs text-gray-600 bg-[#F4F3F3]/70 p-3 rounded-xl">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-gray-500" />
                        <span className="font-medium">{car.year} г.</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Gauge className="w-3.5 h-3.5 text-gray-500" />
                        <span className="font-medium">{car.mileageKm.toLocaleString()} км</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Fuel className="w-3.5 h-3.5 text-gray-500" />
                        <span className="truncate font-medium">{car.engine}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-gray-500" />
                        <span className="font-medium">г. {car.city}</span>
                      </div>
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div className="mt-5 pt-4 border-t border-gray-100 flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        showToast(`Связь с продавцом: ${car.sellerPhone}`);
                      }}
                      className="flex-1 py-2.5 bg-[#191919] text-white text-xs font-semibold rounded-xl hover:bg-black transition-colors text-center shadow-sm flex items-center justify-center gap-1.5"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Позвонить</span>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openChatFor(car);
                      }}
                      className="flex-1 py-2.5 bg-blue-50 hover:bg-blue-100 text-blue-800 text-xs font-semibold rounded-xl transition-colors text-center flex items-center justify-center gap-1.5"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Написать</span>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsVinModalOpen(true);
                      }}
                      className="p-2.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl transition-colors"
                      title="Проверить историю по VIN"
                    >
                      <ShieldCheck className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setCompSlot1(car.id);
                        openAnalytics('comparison');
                      }}
                      className="p-2.5 bg-[#F4F3F3] hover:bg-gray-200 text-[#191919] rounded-xl transition-colors"
                      title="Сравнить с другим авто"
                    >
                      <Scale className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        )}
      </section>

      {/* ======================================================== */}
      {/* 4. МОЙ ГАРАЖ & ОТСЛЕЖИВАНИЕ СТОИМОСТИ */}
      {/* ======================================================== */}
      <section id="garage" className="py-16 bg-[#F4F3F3]/90 border-y border-gray-200 px-4 sm:px-8 md:px-12">
        <div className="max-w-6xl mx-auto">
          <GarageTracker 
            signedIn={Boolean(user)}
            onOpenVinModal={() => setIsVinModalOpen(true)}
            onOpenComparison={() => openAnalytics('comparison')}
            onContactSeller={(phone, title) => showToast(`Связь по авто «${title}»: ${phone}`)}
            onOpenCarDetail={(car) => setSelectedCarForDetail(car)}
          />
        </div>
      </section>

      {/* ======================================================== */}
      {/* 5. ON-PAGE DUAL LIVE AD COMPARISON & SEARCH ENGINE */}
      {/* ======================================================== */}
      <section id="comparison" className="py-16 bg-white px-4 sm:px-8 md:px-12">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="text-center max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-black/5 text-[#191919] text-[11px] uppercase tracking-[0.2em] font-semibold mb-2">
              <Scale className="w-3.5 h-3.5 text-amber-500" />
              <span>ЖИВОЙ АНАЛИЗ ОБЪЯВЛЕНИЙ AV.BY</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#191919] font-normal">
              Сравнение 2 реальных объявлений с сайта
            </h2>
            <p className="text-sm text-gray-600 mt-2">
              Найдите любые два активных объявления из каталога по марке и параметрам, чтобы мгновенно сопоставить реальные цены продавцов, пробег, историю и ликвидность.
            </p>
          </div>

          <div className="bg-[#F8F8F8] border border-gray-200/90 rounded-3xl p-5 sm:p-8 shadow-sm space-y-6">
            {/* Top Bar: Subtitle & CoolAV.by Logo Badge */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-200/80">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
                Поиск и выбор живых объявлений:
              </span>

              {/* CoolAV.by Mini Logo Badge */}
              <div className="flex items-center gap-2 px-3.5 py-1.5 bg-[#191919] text-white rounded-full text-xs font-semibold shadow-sm border border-white/10 shrink-0 self-start sm:self-auto">
                <Scale className="w-3.5 h-3.5 text-amber-400" />
                <span>CoolAV<span className="text-amber-400">.by</span> • AI Сравнение</span>
              </div>
            </div>

            {/* Side-by-side Dual Live Ad Slot Cards (av.by Redesign) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* SLOT 1 CARD */}
              <div className="bg-white p-5 sm:p-6 rounded-3xl border border-gray-200/90 shadow-sm space-y-4 flex flex-col justify-between hover:shadow-md transition-shadow">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-blue-600 shadow-xs" />
                      <span className="font-bold text-xs uppercase tracking-wider text-gray-700">Слот 1: Объявление №1</span>
                    </div>
                    <span className="text-[10px] bg-blue-50 text-blue-700 font-bold px-3 py-1 rounded-full border border-blue-200/60">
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
                      <span className="absolute top-2.5 left-2.5 bg-red-600 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-md shadow">
                        {slot1Ad.badge}
                      </span>
                    )}
                    <div className="absolute bottom-2.5 left-2.5 bg-black/75 backdrop-blur-xs text-emerald-400 text-[10px] font-semibold px-2.5 py-0.5 rounded-md flex items-center gap-1">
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
                  onClick={() => setOnPagePickerSlot(1)}
                  className="w-full py-3.5 bg-[#191919] hover:bg-black text-white text-xs font-bold rounded-2xl transition-all flex items-center justify-center gap-2 shadow-sm active:scale-98"
                >
                  <Search className="w-3.5 h-3.5 text-blue-400" />
                  <span>Подобрать другое авто (Слот 1)</span>
                </button>
              </div>

              {/* SLOT 2 CARD */}
              <div className="bg-white p-5 sm:p-6 rounded-3xl border border-gray-200/90 shadow-sm space-y-4 flex flex-col justify-between hover:shadow-md transition-shadow">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-emerald-600 shadow-xs" />
                      <span className="font-bold text-xs uppercase tracking-wider text-gray-700">Слот 2: Объявление №2</span>
                    </div>
                    <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-3 py-1 rounded-full border border-emerald-200/60">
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
                      <span className="absolute top-2.5 left-2.5 bg-red-600 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-md shadow">
                        {slot2Ad.badge}
                      </span>
                    )}
                    <div className="absolute bottom-2.5 left-2.5 bg-black/75 backdrop-blur-xs text-emerald-400 text-[10px] font-semibold px-2.5 py-0.5 rounded-md flex items-center gap-1">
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
                  onClick={() => setOnPagePickerSlot(2)}
                  className="w-full py-3.5 bg-[#191919] hover:bg-black text-white text-xs font-bold rounded-2xl transition-all flex items-center justify-center gap-2 shadow-sm active:scale-98"
                >
                  <Search className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Подобрать другое авто (Слот 2)</span>
                </button>
              </div>
            </div>

            {/* Duplicate comparison notice */}
            {compSlot1 === compSlot2 && (
              <div className="bg-amber-500/15 border border-amber-500/30 text-amber-900 p-3.5 rounded-2xl text-xs font-semibold flex items-center justify-center gap-2 text-center animate-fadeIn">
                <span>⚠️ В обоих слотах выбрано одно и то же авто (<strong>{slot1Ad.title}</strong>). Выберите другое объявление во 2-м слоте для детального сопоставления параметров.</span>
              </div>
            )}

            {/* Live Delta Summary Strip */}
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

            {/* Deep Head-to-Head Comparison Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
              {/* Card 1 Specs */}
              <div className="bg-white p-5 rounded-2xl border border-gray-200/90 shadow-sm space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold px-2.5 py-0.5 bg-blue-100 text-blue-800 rounded-full">
                      Объявление №1
                    </span>
                    <h3 className="font-serif text-xl font-bold text-[#191919] mt-2">{slot1Ad.title}</h3>
                    <div className="text-xs text-gray-500 mt-0.5">{slot1Ad.engine} • {slot1Ad.drive}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-serif text-2xl font-bold text-[#191919]">${slot1Ad.priceUSD.toLocaleString()}</div>
                    <div className="text-xs text-gray-400">≈ {slot1Ad.priceBYN.toLocaleString()} BYN</div>
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between p-2.5 bg-[#F4F3F3] rounded-lg">
                    <span className="text-gray-500">Пробег:</span>
                    <span className="font-semibold text-gray-900">{slot1Ad.mileageKm.toLocaleString()} км</span>
                  </div>
                  <div className="flex justify-between p-2.5 bg-[#F4F3F3] rounded-lg">
                    <span className="text-gray-500">Город и продавец:</span>
                    <span className="font-semibold text-gray-900">📍 {slot1Ad.city}</span>
                  </div>
                  <div className="flex justify-between p-2.5 bg-[#F4F3F3] rounded-lg">
                    <span className="text-gray-500">Проверка VIN:</span>
                    <span className="font-semibold text-emerald-600 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" /> Проверен, без ДТП
                    </span>
                  </div>
                  <div className="flex justify-between p-2.5 bg-[#F4F3F3] rounded-lg">
                    <span className="text-gray-500">Ликвидность на av.by:</span>
                    <span className="font-semibold text-gray-900">{slot1Ad.liquidityDays || 14} дней до продажи</span>
                  </div>
                </div>

                <div className="pt-2 flex items-center gap-2">
                  <a 
                    href={`tel:${slot1Ad.sellerPhone}`}
                    className="flex-1 py-2.5 bg-[#191919] hover:bg-black text-white rounded-xl text-xs font-semibold text-center flex items-center justify-center gap-1.5 transition-all shadow-sm"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Позвонить: {slot1Ad.sellerPhone}</span>
                  </a>
                </div>
              </div>

              {/* Card 2 Specs */}
              <div className="bg-white p-5 rounded-2xl border border-gray-200/90 shadow-sm space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold px-2.5 py-0.5 bg-emerald-100 text-emerald-800 rounded-full">
                      Объявление №2
                    </span>
                    <h3 className="font-serif text-xl font-bold text-[#191919] mt-2">{slot2Ad.title}</h3>
                    <div className="text-xs text-gray-500 mt-0.5">{slot2Ad.engine} • {slot2Ad.drive}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-serif text-2xl font-bold text-[#191919]">${slot2Ad.priceUSD.toLocaleString()}</div>
                    <div className="text-xs text-gray-400">≈ {slot2Ad.priceBYN.toLocaleString()} BYN</div>
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between p-2.5 bg-[#F4F3F3] rounded-lg">
                    <span className="text-gray-500">Пробег:</span>
                    <span className="font-semibold text-gray-900">{slot2Ad.mileageKm.toLocaleString()} км</span>
                  </div>
                  <div className="flex justify-between p-2.5 bg-[#F4F3F3] rounded-lg">
                    <span className="text-gray-500">Город и продавец:</span>
                    <span className="font-semibold text-gray-900">📍 {slot2Ad.city}</span>
                  </div>
                  <div className="flex justify-between p-2.5 bg-[#F4F3F3] rounded-lg">
                    <span className="text-gray-500">Проверка VIN:</span>
                    <span className="font-semibold text-emerald-600 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" /> Проверен, без ДТП
                    </span>
                  </div>
                  <div className="flex justify-between p-2.5 bg-[#F4F3F3] rounded-lg">
                    <span className="text-gray-500">Ликвидность на av.by:</span>
                    <span className="font-semibold text-gray-900">{slot2Ad.liquidityDays || 16} дней до продажи</span>
                  </div>
                </div>

                <div className="pt-2 flex items-center gap-2">
                  <a 
                    href={`tel:${slot2Ad.sellerPhone}`}
                    className="flex-1 py-2.5 bg-[#191919] hover:bg-black text-white rounded-xl text-xs font-semibold text-center flex items-center justify-center gap-1.5 transition-all shadow-sm"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Позвонить: {slot2Ad.sellerPhone}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* 6. AI ОЦЕНКА СТОИМОСТИ АВТО ОНЛАЙН */}
      {/* ======================================================== */}
      <section id="valuation" className="py-16 bg-[#F4F3F3] px-4 sm:px-8 md:px-12 border-t border-gray-200">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="text-center max-w-2xl mx-auto">
            <div className="text-[11px] uppercase tracking-[0.2em] text-[#191919]/50 font-medium">
              ОЦЕНКА ДЛЯ ПРОДАЖИ И ПОКУПКИ
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#191919] font-normal mt-1">
              Узнайте реальную рыночную стоимость авто
            </h2>
            <p className="text-sm text-gray-600 mt-2">
              Анализ более 40 000 реальных сделок и объявлений av.by в Беларуси за последние 90 дней.
            </p>
          </div>

          <div className="bg-white border border-gray-200 rounded-3xl p-6 sm:p-8 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Input Form */}
            <div className="lg:col-span-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Марка авто</label>
                <select
                  value={valMake}
                  onChange={(e) => setValMake(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F4F3F3] border border-gray-200 rounded-xl text-sm font-medium focus:outline-none"
                >
                  <option value="Geely">Geely (БелДжи)</option>
                  <option value="BMW">BMW</option>
                  <option value="Volkswagen">Volkswagen</option>
                  <option value="Tesla">Tesla</option>
                  <option value="Mercedes-Benz">Mercedes-Benz</option>
                  <option value="Toyota">Toyota</option>
                  <option value="Li Auto">Li Auto</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Год выпуска</label>
                  <select
                    value={valYear}
                    onChange={(e) => setValYear(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 bg-[#F4F3F3] border border-gray-200 rounded-xl text-sm font-medium focus:outline-none"
                  >
                    {[2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015].map((y) => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Пробег (км)</label>
                  <input
                    type="number"
                    step={5000}
                    value={valMileage}
                    onChange={(e) => setValMileage(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 bg-[#F4F3F3] border border-gray-200 rounded-xl text-sm font-medium focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Состояние кузова и узлов</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { val: 'excellent', label: 'Идеальное' },
                    { val: 'good', label: 'Хорошее' },
                    { val: 'average', label: 'Требует вложений' },
                  ].map((item) => (
                    <button
                      key={item.val}
                      type="button"
                      onClick={() => setValCondition(item.val as any)}
                      className={`py-2 px-2 text-xs font-semibold rounded-xl border transition-all ${
                        valCondition === item.val
                          ? 'bg-[#191919] text-white border-black shadow-sm'
                          : 'bg-[#F4F3F3] text-gray-700 border-gray-200 hover:bg-gray-200'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Valuation Result */}
            <div className="lg:col-span-6 bg-[#F8F8F8] border border-gray-200/80 rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <div className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                  РЕКОМЕНДОВАННАЯ РЫНОЧНАЯ ЦЕНА AV.BY
                </div>
                <div className="mt-2 flex items-baseline gap-3">
                  <span className="font-serif text-3xl sm:text-4xl font-bold text-[#191919]">
                    ${onPageValuation.usd.toLocaleString()}
                  </span>
                  <span className="text-sm text-gray-500 font-medium">
                    ≈ {onPageValuation.byn.toLocaleString()} BYN
                  </span>
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  Диапазон быстрой продажи: ${onPageValuation.min.toLocaleString()} — ${onPageValuation.max.toLocaleString()}
                </div>

                <div className="mt-6 space-y-2 text-xs">
                  <div className="flex justify-between p-2.5 bg-white rounded-lg border border-gray-100">
                    <span className="text-gray-500">Прогнозируемый срок продажи:</span>
                    <span className="font-bold text-emerald-600">{onPageValuation.days} дней</span>
                  </div>
                  <div className="flex justify-between p-2.5 bg-white rounded-lg border border-gray-100">
                    <span className="text-gray-500">Ликвидность модели:</span>
                    <span className="font-bold text-[#191919]">Высокая (ТОП-3 в Беларуси)</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => openAnalytics('valuation')}
                className="mt-6 w-full py-3 bg-[#191919] hover:bg-black text-white text-xs sm:text-sm font-semibold rounded-xl transition-all shadow-md active:scale-95"
              >
                Разместить объявление по этой цене
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* 7. PREVIEW & FOOTER */}
      {/* ======================================================== */}
      <footer className="bg-[#191919] text-white py-12 px-4 sm:px-8 md:px-12 border-t border-gray-800">
        <div className="max-w-7xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-8 mb-10 text-xs sm:text-sm">
          <div>
            <div className="font-bold text-base mb-3">CoolAV.by</div>
            <p className="text-white/60 text-xs leading-relaxed">
              Ведущий портал аналитики и умной покупки автомобилей в Республике Беларусь.
            </p>
          </div>

          <div>
            <div className="font-semibold text-white mb-3">Города Беларуси</div>
            <ul className="space-y-1.5 text-white/60 text-xs">
              <li>Минск и Минская обл.</li>
              <li>Гродно и Гродненская обл.</li>
              <li>Брест и Брестская обл.</li>
              <li>Гомель, Витебск, Могилев</li>
            </ul>
          </div>

          <div>
            <div className="font-semibold text-white mb-3">Инструменты</div>
            <ul className="space-y-1.5 text-white/60 text-xs">
              <li><button onClick={() => openAnalytics('comparison')} className="hover:text-white">Сравнение 2 авто</button></li>
              <li><button onClick={() => setIsVinModalOpen(true)} className="hover:text-white">Проверка по VIN</button></li>
              <li><button onClick={() => openAnalytics('valuation')} className="hover:text-white">AI Оценка стоимости</button></li>
              <li><a href="#garage" className="hover:text-white">Мой Гараж</a></li>
            </ul>
          </div>

          <div>
            <div className="font-semibold text-white mb-3">Контакты & Сервис</div>
            <ul className="space-y-1.5 text-white/60 text-xs">
              <li>Поддержка: 24/7</li>
              <li>Минск, пр. Победителей</li>
              <li>© 2026 CoolAV.by Все права защищены</li>
            </ul>
          </div>
        </div>
      </footer>

      {/* MODALS */}
      <CarDetailModal
        car={selectedCarForDetail}
        isOpen={!!selectedCarForDetail}
        onClose={() => setSelectedCarForDetail(null)}
        isFavorite={selectedCarForDetail ? favorites.includes(selectedCarForDetail.id) : false}
        isDeferred={selectedCarForDetail ? deferredList.includes(selectedCarForDetail.id) : false}
        onToggleFavorite={toggleFavorite}
        onToggleDeferred={toggleDeferredPurchase}
        onOpenComparison={(carId) => {
          setCompSlot1(carId);
          openAnalytics('comparison');
        }}
        onOpenVinCheck={() => setIsVinModalOpen(true)}
        onShowToast={showToast}
        onStartChat={openChatFor}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={handleAuthClosed}
      />

      <ChatModal
        isOpen={isChatOpen}
        listing={chatListing}
        listings={CAR_LISTINGS}
        onClose={closeChat}
      />

      <AdminPanel
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
      />

      <PostAdModal
        isOpen={isPostAdModalOpen}
        onClose={() => setIsPostAdModalOpen(false)}
        onListingCreated={handleListingCreated}
      />

      <DemoModal
        isOpen={isDemoModalOpen}
        onClose={() => setIsDemoModalOpen(false)}
      />

      <AutoAnalyticsModal
        isOpen={isAnalyticsModalOpen}
        onClose={() => setIsAnalyticsModalOpen(false)}
        initialTab={analyticsTab}
        listings={CAR_LISTINGS}
      />

      <VinCheckModal
        isOpen={isVinModalOpen}
        onClose={() => setIsVinModalOpen(false)}
      />

      {/* On-Page Ad Picker Modal with Alphabetical World Brands Catalog */}
      <AdPickerModal
        isOpen={onPagePickerSlot !== null}
        onClose={() => setOnPagePickerSlot(null)}
        slotNumber={onPagePickerSlot || 1}
        allListings={CAR_LISTINGS}
        currentSelectedCarId={onPagePickerSlot === 1 ? compSlot1 : compSlot2}
        onSelectCar={(selectedCar) => {
          if (onPagePickerSlot === 1) {
            setCompSlot1(selectedCar.id);
          } else {
            setCompSlot2(selectedCar.id);
          }
          setOnPagePickerSlot(null);
          showToast(`В Слот ${onPagePickerSlot} выбрано: ${selectedCar.title}`);
        }}
      />
    </main>
  );
}

export default App;
