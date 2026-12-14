import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  ShieldCheck,
  ShieldAlert,
  Heart,
  Star,
  MessageSquare,
  Store,
  PackageCheck,
  PlusCircle,
  Moon,
  Sun,
  QrCode,
  X,
  ArrowUpRight,
  Wrench,
  Flag,
  Shield,
} from 'lucide-react';
import {
  Category,
  ChatThread,
  CompatibilityModel,
  Condition,
  CurrencyCode,
  Language,
  Listing,
  ListingReport,
  Order,
  TechnicianBooking,
  UserProfile,
} from './types/africano';
import { formatCurrency, t } from './data/i18n';
import {
  CERTIFIED_TECHNICIANS,
  INITIAL_CHATS,
  INITIAL_COMPATIBILITY_DB,
  INITIAL_LISTINGS,
  INITIAL_ORDERS,
  RECYCLING_HUBS,
  STOLEN_SERIAL_REGISTRY,
} from './data/mockListings';
import { FairPriceMeter, getFairPriceVerdict } from './components/FairPriceMeter';
import { DevicePassportCard } from './components/DevicePassportCard';
import { AuthModal } from './components/AuthModal';
import { CheckoutEscrowModal } from './components/CheckoutEscrowModal';
import { ChatDrawer } from './components/ChatDrawer';
import { OrdersView } from './components/OrdersView';
import { SellerDashboard } from './components/SellerDashboard';
import { VerifyPassportModal } from './components/VerifyPassportModal';
import { CompatibilityUpgradeView } from './components/CompatibilityUpgradeView';
import { TradeInRecyclingView } from './components/TradeInRecyclingView';
import { AdminPanel } from './components/AdminPanel';
import { LegalPagesView } from './components/LegalPagesView';

type ActiveTab = 'market' | 'tools' | 'sell' | 'orders' | 'chat' | 'admin' | 'privacy' | 'terms';
type ToolsSubTab = 'upgrade' | 'tradein';
type SortOption = 'verified_rank' | 'price_asc' | 'price_desc' | 'best_deal';

function getInitialTabFromUrl(): ActiveTab {
  if (typeof window === 'undefined') return 'market';
  const path = window.location.pathname.toLowerCase();
  const pageParam = new URLSearchParams(window.location.search).get('page')?.toLowerCase();
  if (path === '/privacy' || path.endsWith('/privacy') || pageParam === 'privacy') {
    return 'privacy';
  }
  if (path === '/terms' || path.endsWith('/terms') || pageParam === 'terms') {
    return 'terms';
  }
  return 'market';
}

function loadState<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [lang, setLang] = useState<Language>(() =>
    loadState<Language>('africano_lang', 'ar')
  );
  const [currency, setCurrency] = useState<CurrencyCode>(() =>
    loadState<CurrencyCode>('africano_currency', 'EGP')
  );
  const [darkMode, setDarkMode] = useState<boolean>(() =>
    loadState<boolean>('africano_dark', false)
  );
  const [activeTab, setActiveTab] = useState<ActiveTab>(getInitialTabFromUrl);
  const [toolsSubTab, setToolsSubTab] = useState<ToolsSubTab>('upgrade');

  const [listings, setListings] = useState<Listing[]>(() =>
    loadState<Listing[]>('africano_listings', INITIAL_LISTINGS)
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    loadState<Order[]>('africano_orders', INITIAL_ORDERS)
  );
  const [chats, setChats] = useState<ChatThread[]>(() =>
    loadState<ChatThread[]>('africano_chats', INITIAL_CHATS)
  );
  const [favorites, setFavorites] = useState<string[]>(() =>
    loadState<string[]>('africano_favorites', [])
  );
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() =>
    loadState<UserProfile | null>('africano_user', null)
  );

  // Phase 2 & 3 persistent states
  const [compatibilityModels, setCompatibilityModels] = useState<CompatibilityModel[]>(() =>
    loadState<CompatibilityModel[]>('africano_compat_db', INITIAL_COMPATIBILITY_DB)
  );
  const [techBookings, setTechBookings] = useState<TechnicianBooking[]>(() =>
    loadState<TechnicianBooking[]>('africano_tech_bookings', [])
  );
  const [walletCreditEgp, setWalletCreditEgp] = useState<number>(() =>
    loadState<number>('africano_wallet_credit', 0)
  );
  const [rewardPoints, setRewardPoints] = useState<number>(() =>
    loadState<number>('africano_reward_points', 350)
  );
  const [discountCodes, setDiscountCodes] = useState<string[]>(() =>
    loadState<string[]>('africano_discount_codes', [])
  );
  const [reports, setReports] = useState<ListingReport[]>(() =>
    loadState<ListingReport[]>('africano_reports', [])
  );
  const [stolenRegistry, setStolenRegistry] = useState<string[]>(() =>
    loadState<string[]>('africano_stolen_registry', STOLEN_SERIAL_REGISTRY)
  );

  // Filters & search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category>('all');
  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [maxPriceEgp, setMaxPriceEgp] = useState<number>(0);
  const [selectedCondition, setSelectedCondition] = useState<'all' | Condition>('all');
  const [onlyTechVerified, setOnlyTechVerified] = useState(false);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('verified_rank');

  // Modals / active selections
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [checkoutListing, setCheckoutListing] = useState<Listing | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [activeChatListingId, setActiveChatListingId] = useState<string | null>(
    INITIAL_CHATS[0]?.listingId ?? null
  );

  // Reviews & reporting inside Product Detail
  const [reviewText, setReviewText] = useState('');
  const [reviewStars, setReviewStars] = useState(5);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');

  const dict = t(lang);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('africano_lang', JSON.stringify(lang));
  }, [lang]);

  useEffect(() => {
    const handlePopState = () => {
      setActiveTab(getInitialTabFromUrl());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    if (typeof window !== 'undefined') {
      const targetPath = tab === 'privacy' ? '/privacy' : tab === 'terms' ? '/terms' : '/';
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
      if (tab === 'privacy' || tab === 'terms') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  useEffect(() => {
    localStorage.setItem('africano_currency', JSON.stringify(currency));
  }, [currency]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('africano_dark', JSON.stringify(darkMode));
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('africano_listings', JSON.stringify(listings));
  }, [listings]);

  useEffect(() => {
    localStorage.setItem('africano_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('africano_chats', JSON.stringify(chats));
  }, [chats]);

  useEffect(() => {
    localStorage.setItem('africano_favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('africano_user', JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('africano_compat_db', JSON.stringify(compatibilityModels));
  }, [compatibilityModels]);

  useEffect(() => {
    localStorage.setItem('africano_tech_bookings', JSON.stringify(techBookings));
  }, [techBookings]);

  useEffect(() => {
    localStorage.setItem('africano_wallet_credit', JSON.stringify(walletCreditEgp));
  }, [walletCreditEgp]);

  useEffect(() => {
    localStorage.setItem('africano_reward_points', JSON.stringify(rewardPoints));
  }, [rewardPoints]);

  useEffect(() => {
    localStorage.setItem('africano_discount_codes', JSON.stringify(discountCodes));
  }, [discountCodes]);

  useEffect(() => {
    localStorage.setItem('africano_reports', JSON.stringify(reports));
  }, [reports]);

  useEffect(() => {
    localStorage.setItem('africano_stolen_registry', JSON.stringify(stolenRegistry));
  }, [stolenRegistry]);

  const availableBrands = useMemo(
    () => Array.from(new Set(listings.map((l) => l.brand))).sort(),
    [listings]
  );

  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = listings.filter((item) => {
      if (item.approved === false) return false;
      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }
      if (selectedBrand !== 'all' && item.brand !== selectedBrand) {
        return false;
      }
      if (maxPriceEgp > 0 && item.priceEgp > maxPriceEgp) {
        return false;
      }
      if (selectedCondition !== 'all' && item.condition !== selectedCondition) {
        return false;
      }
      if (onlyTechVerified && item.passport.source !== 'technician_verified') {
        return false;
      }
      if (onlyFavorites && !favorites.includes(item.id)) {
        return false;
      }
      if (q) {
        const hay = [
          item.titleAr,
          item.titleEn,
          item.brand,
          item.cityAr,
          item.cityEn,
          item.passport.passportId,
          ...item.specsAr,
          ...item.specsEn,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'verified_rank') {
        const aRank = a.passport.source === 'technician_verified' ? 1 : 0;
        const bRank = b.passport.source === 'technician_verified' ? 1 : 0;
        if (bRank !== aRank) return bRank - aRank;
        return a.priceEgp - b.priceEgp;
      }
      if (sortBy === 'price_asc') return a.priceEgp - b.priceEgp;
      if (sortBy === 'price_desc') return b.priceEgp - a.priceEgp;
      const aDiff = getFairPriceVerdict(a.priceEgp, a.marketAvgEgp).diffPct;
      const bDiff = getFairPriceVerdict(b.priceEgp, b.marketAvgEgp).diffPct;
      return aDiff - bDiff;
    });
  }, [
    listings,
    searchQuery,
    selectedCategory,
    selectedBrand,
    maxPriceEgp,
    selectedCondition,
    onlyTechVerified,
    onlyFavorites,
    favorites,
    sortBy,
  ]);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const getCategoryLabel = (cat: Listing['category']) => {
    const map: Record<Listing['category'], string> = {
      laptops: dict.catLaptops,
      storage: dict.catStorage,
      ram: dict.catRam,
      cameras: dict.catCameras,
      accessories: dict.catAccessories,
    };
    return map[cat];
  };

  const getConditionLabel = (cond: Condition) => {
    const map: Record<Condition, string> = {
      new: dict.condNew,
      like_new: dict.condLikeNew,
      used: dict.condUsed,
    };
    return map[cond];
  };

  const handleOpenChatForListing = (listing: Listing) => {
    setChats((prev) => {
      const exists = prev.some((th) => th.listingId === listing.id);
      if (exists) return prev;
      return [
        {
          listingId: listing.id,
          listingTitleAr: listing.titleAr,
          listingTitleEn: listing.titleEn,
          sellerNameAr: listing.sellerNameAr,
          sellerNameEn: listing.sellerNameEn,
          messages: [
            {
              id: `m-${Date.now()}`,
              sender: 'seller',
              text:
                lang === 'ar'
                  ? `أهلاً بك! جهاز ${listing.titleAr} متاح ومعه جواز سفر ${listing.passport.passportId}. تفضل بسؤالك.`
                  : `Hello! ${listing.titleEn} is available with Device Passport ${listing.passport.passportId}. How can I help?`,
              timestamp: new Date().toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              }),
            },
          ],
        },
        ...prev,
      ];
    });
    setActiveChatListingId(listing.id);
    setSelectedListing(null);
    setActiveTab('chat');
  };

  const handleSendMessage = (listingId: string, text: string) => {
    const nowTime = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    setChats((prev) =>
      prev.map((th) =>
        th.listingId === listingId
          ? {
              ...th,
              messages: [
                ...th.messages,
                {
                  id: `m-${Date.now()}`,
                  sender: 'buyer',
                  text,
                  timestamp: nowTime,
                },
              ],
            }
          : th
      )
    );

    setTimeout(() => {
      setChats((prev) =>
        prev.map((th) =>
          th.listingId === listingId
            ? {
                ...th,
                messages: [
                  ...th.messages,
                  {
                    id: `m-${Date.now() + 1}`,
                    sender: 'seller',
                    text:
                      lang === 'ar'
                        ? 'تم استلام رسالتك — الجهاز مطابق تماماً لتقرير الفحص ويمكننا التسليم عبر نظام الضمان المالي ٤٨ ساعة.'
                        : 'Received! Everything matches the Device Passport report and we ship with 48h Escrow protection.',
                    timestamp: new Date().toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    }),
                  },
                ],
              }
            : th
        )
      );
    }, 600);
  };

  const handleOrderCreated = (order: Order, usedCreditEgp: number) => {
    setOrders((prev) => [order, ...prev]);
    if (usedCreditEgp > 0) {
      setWalletCreditEgp((prev) => Math.max(0, prev - usedCreditEgp));
    }
    setActiveTab('orders');
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedListing || !reviewText.trim()) return;
    const newRev = {
      id: `rev-${Date.now()}`,
      author: currentUser?.name || (lang === 'ar' ? 'مشتري موثق' : 'Verified Buyer'),
      rating: reviewStars,
      comment: reviewText.trim(),
      date: new Date().toISOString().slice(0, 10),
    };
    setListings((prev) =>
      prev.map((l) =>
        l.id === selectedListing.id
          ? { ...l, reviews: [newRev, ...(l.reviews ?? [])] }
          : l
      )
    );
    setSelectedListing((prev) =>
      prev ? { ...prev, reviews: [newRev, ...(prev.reviews ?? [])] } : null
    );
    setReviewText('');
  };

  const handleSubmitReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedListing || !reportReason.trim()) return;
    setReports((prev) => [
      {
        id: `REP-${Date.now()}`,
        listingId: selectedListing.id,
        listingTitle: lang === 'ar' ? selectedListing.titleAr : selectedListing.titleEn,
        reason: reportReason.trim(),
        createdAt: new Date().toISOString(),
        status: 'open',
      },
      ...prev,
    ]);
    setReportReason('');
    setReportOpen(false);
  };

  const scrollToCatalog = () => {
    const el = document.getElementById('marketplace-catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-[#0B100E] text-[#111815] dark:text-[#F1F5F3] pb-20 md:pb-8">
      {/* Clean 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#101614]/95 backdrop-blur-md border-b border-neutral-200 dark:border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text wordmark */}
          <button
            type="button"
            onClick={() => navigateTab('market')}
            className="text-lg font-extrabold tracking-tight text-[#0B6E4F] dark:text-emerald-400 whitespace-nowrap shrink-0"
          >
            {dict.brand}
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold">
            {(
              [
                ['market', dict.navMarket],
                ['tools', dict.navServices],
                ['sell', dict.navSell],
                ['orders', dict.navOrders],
                ['admin', dict.navAdmin],
              ] as const
            ).map(([tab, label]) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => navigateTab(tab)}
                  className={`min-h-[44px] px-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#0B6E4F] text-[#0B6E4F] dark:text-emerald-400'
                      : 'border-transparent text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <button
            type="button"
            onClick={() => setAuthOpen(true)}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0B6E4F] hover:bg-[#095a40] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            {currentUser ? currentUser.name : dict.signIn}
          </button>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-8">
        {/* Workspace Utility Toolbar: Languages (AR/EN/FR), Multi-Currency, Dark/Light, QR Verify, Chat */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-neutral-200/80 dark:border-neutral-800/80">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setVerifyOpen(true)}
              className="min-h-[40px] px-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#131A18] text-xs font-semibold hover:border-[#0B6E4F] flex items-center gap-1.5 whitespace-nowrap"
            >
              <QrCode className="w-3.5 h-3.5 text-[#0B6E4F] dark:text-emerald-400" />
              <span>{dict.heroCtaVerify}</span>
            </button>
            <button
              type="button"
              onClick={() => navigateTab('chat')}
              className="min-h-[40px] px-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#131A18] text-xs font-semibold hover:border-[#0B6E4F] flex items-center gap-1.5 whitespace-nowrap"
            >
              <MessageSquare className="w-3.5 h-3.5 text-[#0B6E4F] dark:text-emerald-400" />
              <span>{dict.tabChat}</span>
            </button>
            {walletCreditEgp > 0 && (
              <span className="text-xs font-mono-num font-semibold text-[#0B6E4F] dark:text-emerald-400 px-2">
                {lang === 'ar' ? 'رصيدك:' : 'Wallet:'} {formatCurrency(walletCreditEgp, currency, lang)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Multi-Currency Selector */}
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              aria-label="Currency"
              className="min-h-[40px] px-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#131A18] text-xs font-mono-num font-semibold"
            >
              <option value="EGP">EGP (Egypt)</option>
              <option value="NGN">NGN (Nigeria)</option>
              <option value="KES">KES (Kenya)</option>
              <option value="MAD">MAD (Morocco)</option>
            </select>

            {/* 3-Language Selector: AR / EN / FR */}
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value as Language)}
              aria-label="Language"
              className="min-h-[40px] px-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#131A18] text-xs font-semibold"
            >
              <option value="ar">العربية (RTL)</option>
              <option value="en">English</option>
              <option value="fr">Français</option>
            </select>

            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              aria-label={darkMode ? dict.lightMode : dict.darkMode}
              className="min-h-[40px] min-w-[40px] px-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#131A18] flex items-center justify-center shrink-0"
            >
              {darkMode ? <Sun className="w-4 h-4 text-[#F4B942]" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {activeTab === 'market' && (
          <>
            {/* Hero Showcase */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131A18] overflow-hidden">
              <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-center space-y-5">
                <p className="text-xs font-semibold text-[#0B6E4F] dark:text-emerald-400">
                  {dict.brandSub} · {currency}
                </p>
                <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-neutral-900 dark:text-white leading-tight [text-wrap:balance]">
                  {dict.heroTitle}
                </h1>
                <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-300 leading-relaxed max-w-xl">
                  {dict.heroSubtitle}
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={scrollToCatalog}
                    className="min-h-[48px] px-6 py-2.5 rounded-xl bg-[#0B6E4F] hover:bg-[#095a40] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    {dict.heroCtaBrowse}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('tools')}
                    className="min-h-[48px] px-5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 text-sm font-semibold hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap"
                  >
                    {dict.navServices}
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6 relative min-h-[220px] lg:min-h-[340px]">
                <img
                  src="/src/assets/images/hero_africano_showcase_1797257103404.jpg"
                  alt={dict.heroTitle}
                  referrerPolicy="no-referrer"
                  className="w-full h-full lg:h-full object-cover"
                />
              </div>
            </section>

            {/* Upgrade & Trade-In Callout */}
            <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131A18] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
                  {dict.tradeInBannerTitle}
                </h2>
                <p className="text-xs text-neutral-600 dark:text-neutral-400">
                  {dict.tradeInBannerSub}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setToolsSubTab('upgrade');
                    setActiveTab('tools');
                  }}
                  className="min-h-[42px] px-4 rounded-xl bg-[#0B6E4F] text-white text-xs font-semibold whitespace-nowrap"
                >
                  {lang === 'ar' ? 'فاحص التوافق والترقية' : 'Upgrade & Compatibility'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setToolsSubTab('tradein');
                    setActiveTab('tools');
                  }}
                  className="min-h-[42px] px-4 rounded-xl border border-neutral-300 dark:border-neutral-700 text-xs font-semibold whitespace-nowrap"
                >
                  {lang === 'ar' ? 'استبدال وتدوير' : 'Trade-In & Recycle'}
                </button>
              </div>
            </section>

            {/* Marketplace Catalog */}
            <section id="marketplace-catalog" className="space-y-5">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="relative flex-1 max-w-xl">
                  <Search className="w-4 h-4 text-neutral-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={dict.searchPlaceholder}
                    className="w-full min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#131A18] ps-10 pe-4 text-sm"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <select
                    value={selectedBrand}
                    onChange={(e) => setSelectedBrand(e.target.value)}
                    aria-label="Brand"
                    className="min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#131A18] px-3 text-xs font-semibold"
                  >
                    <option value="all">
                      {lang === 'ar' ? 'كل الماركات' : lang === 'fr' ? 'Toutes marques' : 'All Brands'}
                    </option>
                    {availableBrands.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>

                  <select
                    value={maxPriceEgp}
                    onChange={(e) => setMaxPriceEgp(Number(e.target.value))}
                    aria-label="Max Price"
                    className="min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#131A18] px-3 text-xs font-mono-num font-semibold"
                  >
                    <option value={0}>
                      {lang === 'ar' ? 'كل الأسعار' : lang === 'fr' ? 'Tous prix' : 'Any Price'}
                    </option>
                    <option value={10000}>≤ {formatCurrency(10000, currency, lang)}</option>
                    <option value={35000}>≤ {formatCurrency(35000, currency, lang)}</option>
                    <option value={60000}>≤ {formatCurrency(60000, currency, lang)}</option>
                  </select>

                  <select
                    value={selectedCondition}
                    onChange={(e) =>
                      setSelectedCondition(e.target.value as 'all' | Condition)
                    }
                    className="min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#131A18] px-3 text-xs font-semibold"
                  >
                    <option value="all">{dict.allConditions}</option>
                    <option value="new">{dict.condNew}</option>
                    <option value="like_new">{dict.condLikeNew}</option>
                    <option value="used">{dict.condUsed}</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => setOnlyTechVerified(!onlyTechVerified)}
                    className={`min-h-[44px] px-3.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap ${
                      onlyTechVerified
                        ? 'bg-[#0B6E4F] text-white border-[#0B6E4F]'
                        : 'border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#131A18]'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>{dict.onlyVerified}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setOnlyFavorites(!onlyFavorites)}
                    className={`min-h-[44px] px-3.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap ${
                      onlyFavorites
                        ? 'bg-[#F4B942] text-neutral-950 border-[#F4B942]'
                        : 'border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#131A18]'
                    }`}
                  >
                    <Heart className="w-4 h-4 shrink-0" />
                    <span>{dict.favoritesOnly}</span>
                  </button>

                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#131A18] px-3 text-xs font-semibold"
                  >
                    <option value="verified_rank">{dict.sortVerifiedRank}</option>
                    <option value="best_deal">{dict.sortBestDeal}</option>
                    <option value="price_asc">{dict.sortPriceAsc}</option>
                    <option value="price_desc">{dict.sortPriceDesc}</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {(
                    [
                      ['all', dict.allCategories],
                      ['laptops', dict.catLaptops],
                      ['storage', dict.catStorage],
                      ['ram', dict.catRam],
                      ['cameras', dict.catCameras],
                      ['accessories', dict.catAccessories],
                    ] as const
                  ).map(([cat, label]) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 ${
                        selectedCategory === cat
                          ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                          : 'bg-white dark:bg-[#131A18] border border-neutral-200 dark:border-neutral-800'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <span className="text-xs font-mono-num text-neutral-500 dark:text-neutral-400">
                  {filteredListings.length} {dict.resultsCount}
                </span>
              </div>

              {filteredListings.length === 0 ? (
                <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131A18] p-12 text-center space-y-3">
                  <h3 className="text-base font-bold">{dict.emptyTitle}</h3>
                  <p className="text-xs text-neutral-500 max-w-md mx-auto">{dict.emptyDesc}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('all');
                      setSelectedBrand('all');
                      setMaxPriceEgp(0);
                      setSelectedCondition('all');
                      setOnlyTechVerified(false);
                      setOnlyFavorites(false);
                    }}
                    className="min-h-[44px] px-5 rounded-xl bg-[#0B6E4F] text-white text-xs font-semibold"
                  >
                    {dict.resetFilters}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredListings.map((item) => {
                    const isFav = favorites.includes(item.id);
                    const isTech = item.passport.source === 'technician_verified';
                    const title = lang === 'ar' ? item.titleAr : item.titleEn;
                    const city = lang === 'ar' ? item.cityAr : item.cityEn;

                    return (
                      <article
                        key={item.id}
                        className="group rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131A18] overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
                      >
                        <div>
                          <div className="relative aspect-[4/3] bg-neutral-100 dark:bg-[#0D1311] overflow-hidden">
                            <button
                              type="button"
                              onClick={() => setSelectedListing(item)}
                              className="w-full h-full block text-start"
                            >
                              <img
                                src={item.imageUrl}
                                alt={title}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleFavorite(item.id)}
                              aria-label="Favorite"
                              className="absolute top-3 end-3 min-h-[40px] min-w-[40px] rounded-full bg-white/90 dark:bg-neutral-900/90 backdrop-blur-sm flex items-center justify-center border border-neutral-200/80 dark:border-neutral-700"
                            >
                              <Heart
                                className={`w-4 h-4 ${
                                  isFav ? 'fill-rose-500 text-rose-500' : ''
                                }`}
                              />
                            </button>
                          </div>

                          <div className="p-4 space-y-2.5">
                            <div className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400 truncate">
                              <span>{getCategoryLabel(item.category)}</span>
                              <span aria-hidden="true">·</span>
                              <span>{getConditionLabel(item.condition)}</span>
                              <span aria-hidden="true">·</span>
                              <span className="truncate">{city}</span>
                            </div>

                            <button
                              type="button"
                              onClick={() => setSelectedListing(item)}
                              className="block text-start w-full"
                            >
                              <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100 line-clamp-2 group-hover:text-[#0B6E4F] dark:group-hover:text-emerald-400">
                                {title}
                              </h3>
                            </button>

                            <div
                              className={`flex items-center gap-1.5 text-xs font-semibold ${
                                isTech
                                  ? 'text-[#0B6E4F] dark:text-emerald-400'
                                  : 'text-amber-700 dark:text-[#F4B942]'
                              }`}
                            >
                              {isTech ? (
                                <ShieldCheck className="w-4 h-4 shrink-0" />
                              ) : (
                                <ShieldAlert className="w-4 h-4 shrink-0" />
                              )}
                              <span className="truncate">
                                {isTech
                                  ? dict.passportTestedByTech
                                  : dict.passportSellerUploaded}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="px-4 pb-4 pt-3 border-t border-neutral-100 dark:border-neutral-800/80 flex items-center justify-between gap-2">
                          <div>
                            <p className="text-lg font-extrabold font-mono-num text-neutral-900 dark:text-white">
                              {formatCurrency(item.priceEgp, currency, lang)}
                            </p>
                            <FairPriceMeter
                              priceEgp={item.priceEgp}
                              marketAvgEgp={item.marketAvgEgp}
                              lang={lang}
                              currency={currency}
                              compact
                            />
                          </div>

                          <button
                            type="button"
                            onClick={() => setSelectedListing(item)}
                            className="min-h-[44px] px-3.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 hover:bg-[#0B6E4F] hover:text-white text-xs font-semibold flex items-center gap-1 whitespace-nowrap shrink-0"
                          >
                            <span>{lang === 'ar' ? 'التفاصيل' : 'Inspect'}</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}

        {activeTab === 'tools' && (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setToolsSubTab('upgrade')}
                className={`min-h-[44px] px-5 rounded-xl text-xs font-semibold border ${
                  toolsSubTab === 'upgrade'
                    ? 'bg-[#0B6E4F] text-white border-[#0B6E4F]'
                    : 'bg-white dark:bg-[#131A18] border-neutral-200 dark:border-neutral-700'
                }`}
              >
                {lang === 'ar'
                  ? 'فاحص التوافق ومخطط الترقية'
                  : 'Compatibility & Upgrade Planner'}
              </button>
              <button
                type="button"
                onClick={() => setToolsSubTab('tradein')}
                className={`min-h-[44px] px-5 rounded-xl text-xs font-semibold border ${
                  toolsSubTab === 'tradein'
                    ? 'bg-[#0B6E4F] text-white border-[#0B6E4F]'
                    : 'bg-white dark:bg-[#131A18] border-neutral-200 dark:border-neutral-700'
                }`}
              >
                {lang === 'ar'
                  ? 'الاستبدال الفوري وتدوير الإلكترونيات'
                  : 'Trade-In & E-Waste Recycling'}
              </button>
            </div>

            {toolsSubTab === 'upgrade' ? (
              <CompatibilityUpgradeView
                models={compatibilityModels}
                technicians={CERTIFIED_TECHNICIANS}
                bookings={techBookings}
                lang={lang}
                currency={currency}
                onShopCompatibleParts={(q) => {
                  setSearchQuery(q);
                  setSelectedCategory('all');
                  setActiveTab('market');
                }}
                onBookTechnician={(booking) =>
                  setTechBookings((prev) => [booking, ...prev])
                }
              />
            ) : (
              <TradeInRecyclingView
                hubs={RECYCLING_HUBS}
                lang={lang}
                currency={currency}
                walletCreditEgp={walletCreditEgp}
                rewardPoints={rewardPoints}
                discountCodes={discountCodes}
                onApplyTradeInCredit={(amt) =>
                  setWalletCreditEgp((prev) => prev + amt)
                }
                onSubmitRecycle={() => {
                  setRewardPoints((prev) => prev + 250);
                  if (!discountCodes.includes('AFR-ECO-500')) {
                    setDiscountCodes((prev) => [...prev, 'AFR-ECO-500']);
                  }
                }}
              />
            )}
          </div>
        )}

        {activeTab === 'sell' && (
          <SellerDashboard
            listings={listings}
            orders={orders}
            stolenRegistry={stolenRegistry}
            lang={lang}
            currentUser={currentUser}
            onPublishListing={(newListing) => setListings((prev) => [newListing, ...prev])}
          />
        )}

        {activeTab === 'orders' && (
          <OrdersView
            orders={orders}
            lang={lang}
            onReleaseOrder={(orderId) =>
              setOrders((prev) =>
                prev.map((o) => (o.id === orderId ? { ...o, status: 'released' } : o))
              )
            }
            onDisputeOrder={(orderId, reason, evidence) =>
              setOrders((prev) =>
                prev.map((o) =>
                  o.id === orderId
                    ? { ...o, status: 'disputed', disputeReason: reason, disputeEvidence: evidence }
                    : o
                )
              )
            }
          />
        )}

        {activeTab === 'chat' && (
          <ChatDrawer
            threads={chats}
            activeListingId={activeChatListingId}
            lang={lang}
            onSelectThread={(id) => setActiveChatListingId(id)}
            onSendMessage={handleSendMessage}
          />
        )}

        {activeTab === 'admin' && (
          <AdminPanel
            listings={listings}
            orders={orders}
            reports={reports}
            compatibilityModels={compatibilityModels}
            stolenRegistry={stolenRegistry}
            lang={lang}
            currency={currency}
            onResolveDispute={(orderId, resolution) =>
              setOrders((prev) =>
                prev.map((o) =>
                  o.id === orderId ? { ...o, status: resolution } : o
                )
              )
            }
            onResolveReport={(reportId, removeListing) => {
              const target = reports.find((r) => r.id === reportId);
              setReports((prev) =>
                prev.map((r) =>
                  r.id === reportId ? { ...r, status: 'resolved' } : r
                )
              );
              if (removeListing && target) {
                setListings((prev) =>
                  prev.map((l) =>
                    l.id === target.listingId ? { ...l, approved: false } : l
                  )
                );
              }
            }}
            onAddCompatibilityModel={(model) =>
              setCompatibilityModels((prev) => [model, ...prev])
            }
            onAddStolenSerial={(serial) =>
              setStolenRegistry((prev) =>
                prev.includes(serial) ? prev : [...prev, serial]
              )
            }
            onUpdateMarketAvg={(listingId, newAvgEgp) =>
              setListings((prev) =>
                prev.map((l) =>
                  l.id === listingId ? { ...l, marketAvgEgp: newAvgEgp } : l
                )
              )
            }
            onToggleListingApproval={(listingId) =>
              setListings((prev) =>
                prev.map((l) =>
                  l.id === listingId
                    ? { ...l, approved: l.approved === false ? true : false }
                    : l
                )
              )
            }
          />
        )}

        {(activeTab === 'privacy' || activeTab === 'terms') && (
          <LegalPagesView
            mode={activeTab}
            lang={lang}
            onSwitchMode={(mode) => navigateTab(mode)}
            onBackToMarket={() => navigateTab('market')}
          />
        )}
      </main>

      {/* Clean Footer with Privacy Policy & Terms of Service Links */}
      <footer className="max-w-7xl w-full mx-auto px-4 sm:px-6 pt-4 pb-6 border-t border-neutral-200/80 dark:border-neutral-800/80 flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-500 dark:text-neutral-400">
        <span>
          © {new Date().getFullYear()} {dict.brand} · {dict.brandSub}
        </span>
        <div className="flex items-center gap-4">
          <a
            href="/privacy"
            onClick={(e) => {
              e.preventDefault();
              navigateTab('privacy');
            }}
            className="hover:text-[#0B6E4F] dark:hover:text-emerald-400 font-semibold transition-colors"
          >
            {lang === 'ar'
              ? 'سياسة الخصوصية'
              : lang === 'fr'
                ? 'Politique de confidentialité'
                : 'Privacy Policy'}
          </a>
          <span aria-hidden="true">·</span>
          <a
            href="/terms"
            onClick={(e) => {
              e.preventDefault();
              navigateTab('terms');
            }}
            className="hover:text-[#0B6E4F] dark:hover:text-emerald-400 font-semibold transition-colors"
          >
            {lang === 'ar'
              ? 'شروط الاستخدام'
              : lang === 'fr'
                ? "Conditions d'utilisation"
                : 'Terms of Service'}
          </a>
        </div>
      </footer>

      {/* Product Detail Contiguous Modal (with Reviews & Report Listing) */}
      {selectedListing && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={() => setSelectedListing(null)}
        >
          <div
            className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#131A18] border border-neutral-200 dark:border-neutral-800 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 bg-white/95 dark:bg-[#131A18]/95 backdrop-blur-md px-5 py-3.5 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-neutral-500 truncate">
                <span>{getCategoryLabel(selectedListing.category)}</span>
                <span aria-hidden="true">·</span>
                <span>{getConditionLabel(selectedListing.condition)}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num">{selectedListing.passport.passportId}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setReportOpen(!reportOpen)}
                  className="min-h-[38px] px-3 rounded-xl border border-neutral-200 dark:border-neutral-700 text-xs font-semibold text-rose-600 dark:text-rose-400 flex items-center gap-1"
                >
                  <Flag className="w-3.5 h-3.5" />
                  <span>{dict.reportListing}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedListing(null)}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {reportOpen && (
              <form
                onSubmit={handleSubmitReport}
                className="px-6 py-4 bg-rose-50 dark:bg-rose-950/30 border-b border-rose-200 dark:border-rose-900 flex flex-wrap items-center gap-2"
              >
                <input
                  type="text"
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  placeholder={lang === 'ar' ? 'سبب الإبلاغ للإدارة...' : 'Reason for reporting to Admin...'}
                  className="flex-1 min-h-[40px] rounded-xl border border-rose-300 dark:border-rose-800 bg-white dark:bg-[#0D1311] px-3 text-xs"
                  required
                />
                <button
                  type="submit"
                  className="min-h-[40px] px-4 rounded-xl bg-rose-600 text-white text-xs font-semibold"
                >
                  {dict.send}
                </button>
              </form>
            )}

            <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-6 space-y-5">
                <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-neutral-100 dark:bg-[#0D1311] border border-neutral-200 dark:border-neutral-800">
                  <img
                    src={selectedListing.imageUrl}
                    alt={lang === 'ar' ? selectedListing.titleAr : selectedListing.titleEn}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 space-y-2.5">
                  <h4 className="text-xs font-bold text-neutral-500">{dict.specsTitle}</h4>
                  <ul className="space-y-1.5 text-sm">
                    {(lang === 'ar' ? selectedListing.specsAr : selectedListing.specsEn).map(
                      (spec) => (
                        <li key={spec} className="flex items-start gap-2">
                          <span className="text-[#0B6E4F] dark:text-emerald-400 font-bold">·</span>
                          <span>{spec}</span>
                        </li>
                      )
                    )}
                  </ul>
                </div>

                <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs text-neutral-500">{dict.sellerCardTitle}</p>
                    <p className="text-sm font-bold">
                      {lang === 'ar'
                        ? selectedListing.sellerNameAr
                        : selectedListing.sellerNameEn}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-neutral-600 dark:text-neutral-400">
                      <span className="flex items-center gap-1 font-semibold text-[#F4B942]">
                        <Star className="w-3.5 h-3.5 fill-[#F4B942]" />
                        <span className="font-mono-num">{selectedListing.sellerRating}</span>
                      </span>
                      <span>·</span>
                      <span className="font-mono-num">
                        {selectedListing.sellerSalesCount} {dict.salesCompleted}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleOpenChatForListing(selectedListing)}
                    className="min-h-[44px] px-4 rounded-xl border border-neutral-200 dark:border-neutral-700 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <MessageSquare className="w-4 h-4 text-[#0B6E4F] dark:text-emerald-400" />
                    <span>{dict.chatWithSeller}</span>
                  </button>
                </div>

                {/* Buyer Reviews */}
                <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 space-y-3">
                  <h4 className="text-xs font-bold text-neutral-500">{dict.reviewsTitle}</h4>
                  {(selectedListing.reviews ?? []).map((rev) => (
                    <div key={rev.id} className="text-xs space-y-0.5 pb-2 border-b border-neutral-100 dark:border-neutral-800">
                      <div className="flex items-center justify-between font-bold">
                        <span>{rev.author}</span>
                        <span className="text-[#F4B942] font-mono-num">{rev.rating}/5</span>
                      </div>
                      <p className="text-neutral-600 dark:text-neutral-300">{rev.comment}</p>
                    </div>
                  ))}
                  <form onSubmit={handleAddReview} className="flex gap-2">
                    <select
                      value={reviewStars}
                      onChange={(e) => setReviewStars(Number(e.target.value))}
                      className="min-h-[40px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] px-2 text-xs font-mono-num"
                    >
                      <option value={5}>5 ★</option>
                      <option value={4}>4 ★</option>
                      <option value={3}>3 ★</option>
                    </select>
                    <input
                      type="text"
                      value={reviewText}
                      onChange={(e) => setReviewText(e.target.value)}
                      placeholder={dict.addReviewPlaceholder}
                      className="flex-1 min-h-[40px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] px-3 text-xs"
                    />
                    <button
                      type="submit"
                      className="min-h-[40px] px-3 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-xs font-semibold"
                    >
                      {dict.submitReview}
                    </button>
                  </form>
                </div>
              </div>

              <div className="lg:col-span-6 space-y-5">
                <div className="space-y-2">
                  <h2 className="text-xl sm:text-2xl font-extrabold leading-snug">
                    {lang === 'ar' ? selectedListing.titleAr : selectedListing.titleEn}
                  </h2>
                  <p className="text-2xl font-extrabold font-mono-num text-[#0B6E4F] dark:text-emerald-400">
                    {formatCurrency(selectedListing.priceEgp, currency, lang)}
                  </p>
                </div>

                <FairPriceMeter
                  priceEgp={selectedListing.priceEgp}
                  marketAvgEgp={selectedListing.marketAvgEgp}
                  lang={lang}
                  currency={currency}
                />

                <DevicePassportCard
                  passport={selectedListing.passport}
                  category={selectedListing.category}
                  lang={lang}
                  deviceTitle={
                    lang === 'ar' ? selectedListing.titleAr : selectedListing.titleEn
                  }
                />

                <button
                  type="button"
                  onClick={() => {
                    const target = selectedListing;
                    setSelectedListing(null);
                    setCheckoutListing(target);
                  }}
                  className="w-full min-h-[50px] rounded-xl bg-[#0B6E4F] hover:bg-[#095a40] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors shadow-sm"
                >
                  <ShieldCheck className="w-5 h-5" />
                  <span>{dict.buyWithEscrow}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Tab Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-16 bg-white/95 dark:bg-[#101614]/95 backdrop-blur-md border-t border-neutral-200 dark:border-neutral-800 grid grid-cols-5 items-center">
        {(
          [
            ['market', dict.navMarket, Store],
            ['tools', dict.navServices, Wrench],
            ['sell', dict.navSell, PlusCircle],
            ['orders', dict.navOrders, PackageCheck],
            ['admin', dict.navAdmin, Shield],
          ] as const
        ).map(([tab, label, Icon]) => {
          const active = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => navigateTab(tab)}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-1 ${
                active
                  ? 'text-[#0B6E4F] dark:text-emerald-400 font-bold'
                  : 'text-neutral-500 dark:text-neutral-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] truncate max-w-[68px]">{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Modals */}
      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        lang={lang}
        currency={currency}
        walletCreditEgp={walletCreditEgp}
        rewardPoints={rewardPoints}
        discountCodes={discountCodes}
        currentUser={currentUser}
        onLogin={setCurrentUser}
        onLogout={() => setCurrentUser(null)}
      />

      <CheckoutEscrowModal
        listing={checkoutListing}
        lang={lang}
        currency={currency}
        walletCreditEgp={walletCreditEgp}
        onClose={() => setCheckoutListing(null)}
        onOrderCreated={handleOrderCreated}
      />

      <VerifyPassportModal
        open={verifyOpen}
        onClose={() => setVerifyOpen(false)}
        listings={listings}
        stolenRegistry={stolenRegistry}
        lang={lang}
        onOpenListing={(listing) => setSelectedListing(listing)}
      />
    </div>
  );
}
