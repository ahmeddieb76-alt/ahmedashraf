import { useState } from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  QrCode,
  PlusCircle,
  CheckCircle2,
} from 'lucide-react';
import {
  Condition,
  Language,
  Listing,
  Order,
  PassportSource,
  UserProfile,
} from '../types/africano';
import { t } from '../data/i18n';
import { STOLEN_SERIAL_REGISTRY } from '../data/mockListings';
import { FairPriceMeter } from './FairPriceMeter';

interface SellerDashboardProps {
  listings: Listing[];
  orders: Order[];
  stolenRegistry: string[];
  lang: Language;
  currentUser: UserProfile | null;
  onPublishListing: (listing: Listing) => void;
}

const CATEGORY_DEFAULT_IMAGES: Record<
  'laptops' | 'storage' | 'ram' | 'cameras' | 'accessories',
  string
> = {
  laptops: '/src/assets/images/product_laptop_thinkpad_1797257103499.jpg',
  storage: '/src/assets/images/product_ssd_nvme_1797257104523.jpg',
  ram: '/src/assets/images/product_ram_ddr4_1797257105490.jpg',
  cameras: '/src/assets/images/product_camera_sony_1797257106549.jpg',
  accessories: '/src/assets/images/hero_africano_showcase_1797257103404.jpg',
};

const CATEGORY_AVG_BENCHMARK: Record<
  'laptops' | 'storage' | 'ram' | 'cameras' | 'accessories',
  number
> = {
  laptops: 34000,
  storage: 5800,
  ram: 6500,
  cameras: 72000,
  accessories: 3200,
};

export function SellerDashboard({
  listings,
  orders,
  stolenRegistry,
  lang,
  currentUser,
  onPublishListing,
}: SellerDashboardProps) {
  const dict = t(lang);

  const [category, setCategory] = useState<
    'laptops' | 'storage' | 'ram' | 'cameras' | 'accessories'
  >('laptops');
  const [titleAr, setTitleAr] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [brand, setBrand] = useState('Dell');
  const [condition, setCondition] = useState<Condition>('like_new');
  const [city, setCity] = useState(lang === 'ar' ? 'القاهرة' : 'Cairo');
  const [priceEgp, setPriceEgp] = useState(29500);
  const [serialNumber, setSerialNumber] = useState('AF-SN-88412');
  const [serialChecked, setSerialChecked] = useState<'idle' | 'clean' | 'flagged'>('idle');
  const [source, setSource] = useState<PassportSource>('technician_verified');
  const [smartHealthPct, setSmartHealthPct] = useState(97);
  const [powerOnHours, setPowerOnHours] = useState(280);
  const [batteryHealthPct, setBatteryHealthPct] = useState(92);
  const [batteryCycles, setBatteryCycles] = useState(85);
  const [shutterCount, setShutterCount] = useState(6200);
  const [notes, setNotes] = useState('');
  const [publishedId, setPublishedId] = useState<string | null>(null);

  const verifiedCount = listings.filter(
    (l) => l.passport.source === 'technician_verified'
  ).length;
  const escrowHeldTotal = orders
    .filter((o) => o.status === 'held_in_escrow' || o.status === 'inspection_window')
    .reduce((sum, o) => sum + o.amountEgp, 0);
  const releasedTotal = orders
    .filter((o) => o.status === 'released')
    .reduce((sum, o) => sum + o.amountEgp, 0);

  const benchmarkAvg = CATEGORY_AVG_BENCHMARK[category];

  const handleCheckSerial = () => {
    const target = serialNumber.trim().toUpperCase();
    const clean =
      !stolenRegistry.includes(target) && !STOLEN_SERIAL_REGISTRY.includes(target);
    setSerialChecked(clean ? 'clean' : 'flagged');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = serialNumber.trim().toUpperCase();
    const isFlagged =
      stolenRegistry.includes(target) || STOLEN_SERIAL_REGISTRY.includes(target);
    if (isFlagged) {
      setSerialChecked('flagged');
      return;
    }

    const numId = Math.floor(200 + Math.random() * 799);
    const passportId = `AF-PASS-${numId}`;
    const newListing: Listing = {
      id: `lst-${numId}`,
      titleAr: titleAr.trim() || `${brand} ${category} موثق`,
      titleEn: titleEn.trim() || `${brand} Verified ${category}`,
      brand: brand.trim() || 'Generic',
      category,
      condition,
      priceEgp: Number(priceEgp) || benchmarkAvg,
      marketAvgEgp: benchmarkAvg,
      cityAr: city,
      cityEn: city,
      imageUrl: CATEGORY_DEFAULT_IMAGES[category],
      specsAr: [
        `الماركة: ${brand}`,
        `السيريال: ${serialNumber}`,
        notes.trim() || 'مفحوص وجاهز للتسليم مع ضمان الضمان المالي',
      ],
      specsEn: [
        `Brand: ${brand}`,
        `Serial: ${serialNumber}`,
        notes.trim() || 'Tested and ready for 48h Escrow delivery',
      ],
      sellerId: 'sel-current',
      sellerNameAr: currentUser?.name || 'بائع أفريكانو',
      sellerNameEn: currentUser?.name || 'Africano Seller',
      sellerVerifiedShop: source === 'technician_verified',
      sellerRating: 4.9,
      sellerSalesCount: 18,
      createdAt: new Date().toISOString(),
      passport: {
        passportId,
        serialNumber: serialNumber.trim(),
        stolenCheck: 'clean',
        source,
        inspectorName:
          source === 'technician_verified'
            ? lang === 'ar'
              ? 'م. كريم طارق (معمل أفريكانو)'
              : 'Eng. Karim Tarek (Africano Lab)'
            : undefined,
        inspectedAt: new Date().toISOString().slice(0, 10),
        qrPayload: `https://africanoshop.africa/passport/${passportId}`,
        notesAr:
          notes.trim() ||
          'تم إدخال بيانات الفحص وتوليد جواز السفر التقني بنجاح.',
        notesEn:
          notes.trim() ||
          'Diagnostic report recorded and Device Passport QR generated.',
        ...(category === 'storage'
          ? {
              smartHealthPct,
              powerOnHours,
              reallocatedSectors: 0,
              readSpeedMbps: 3500,
            }
          : {}),
        ...(category === 'laptops'
          ? {
              batteryHealthPct,
              batteryCycles,
              memoryTestPassed: true,
              smartHealthPct,
            }
          : {}),
        ...(category === 'ram'
          ? {
              memoryTestPassed: true,
              frequencyMhz: 3200,
              ramCapacityGb: 16,
            }
          : {}),
        ...(category === 'cameras'
          ? {
              shutterCount,
              sensorConditionAr: 'سنسور نظيف وخالي من العيوب',
              sensorConditionEn: 'Sensor clean and dust-free',
            }
          : {}),
      },
    };

    onPublishListing(newListing);
    setPublishedId(passportId);
    setTitleAr('');
    setTitleEn('');
    setNotes('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-neutral-900 dark:text-neutral-100">
          {dict.sellerDashTitle}
        </h2>
      </div>

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131A18] p-4">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            {dict.kpiListings}
          </p>
          <p className="mt-1.5 text-2xl font-bold font-mono-num text-neutral-900 dark:text-neutral-100">
            {listings.length}
          </p>
        </div>
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131A18] p-4">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            {dict.kpiVerified}
          </p>
          <p className="mt-1.5 text-2xl font-bold font-mono-num text-[#0B6E4F] dark:text-emerald-400">
            {verifiedCount}
          </p>
        </div>
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131A18] p-4">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            {dict.kpiEscrow}
          </p>
          <p className="mt-1.5 text-2xl font-bold font-mono-num text-amber-600 dark:text-[#F4B942]">
            {escrowHeldTotal.toLocaleString()} {dict.egp}
          </p>
        </div>
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131A18] p-4">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            {dict.kpiReleased}
          </p>
          <p className="mt-1.5 text-2xl font-bold font-mono-num text-neutral-900 dark:text-neutral-100">
            {releasedTotal.toLocaleString()} {dict.egp}
          </p>
        </div>
      </div>

      {/* Guided Listing & Device Passport Generator */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131A18] p-6 space-y-5"
      >
        <div className="flex items-center gap-2">
          <PlusCircle className="w-5 h-5 text-[#0B6E4F] dark:text-emerald-400" />
          <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
            {dict.createListingTitle}
          </h3>
        </div>

        {publishedId && (
          <div className="rounded-xl bg-[#0B6E4F]/10 dark:bg-emerald-950/40 border border-[#0B6E4F]/30 p-4 flex items-center gap-3 text-xs font-semibold text-[#0B6E4F] dark:text-emerald-300">
            <QrCode className="w-5 h-5 shrink-0" />
            <span>
              {lang === 'ar'
                ? `تم نشر الجهاز وإصدار جواز السفر الرقمي ${publishedId} وإضافته للسوق.`
                : `Listing published with QR Device Passport ${publishedId} and ranked in marketplace!`}
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              {dict.fieldCategory}
            </label>
            <select
              value={category}
              onChange={(e) => {
                const next = e.target.value as typeof category;
                setCategory(next);
                setPriceEgp(CATEGORY_AVG_BENCHMARK[next]);
              }}
              className="w-full min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] px-3 text-sm text-neutral-900 dark:text-neutral-100"
            >
              <option value="laptops">{dict.catLaptops}</option>
              <option value="storage">{dict.catStorage}</option>
              <option value="ram">{dict.catRam}</option>
              <option value="cameras">{dict.catCameras}</option>
              <option value="accessories">{dict.catAccessories}</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              {dict.fieldCondition}
            </label>
            <select
              value={condition}
              onChange={(e) => setCondition(e.target.value as Condition)}
              className="w-full min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] px-3 text-sm text-neutral-900 dark:text-neutral-100"
            >
              <option value="new">{dict.condNew}</option>
              <option value="like_new">{dict.condLikeNew}</option>
              <option value="used">{dict.condUsed}</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              {dict.fieldTitleAr}
            </label>
            <input
              type="text"
              value={titleAr}
              onChange={(e) => setTitleAr(e.target.value)}
              placeholder="مثال: ديل لاتيتيود 7420 i7 الجيل ١١"
              className="w-full min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] px-3.5 text-sm text-neutral-900 dark:text-neutral-100"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              {dict.fieldTitleEn}
            </label>
            <input
              type="text"
              value={titleEn}
              onChange={(e) => setTitleEn(e.target.value)}
              placeholder="e.g., Dell Latitude 7420 Core i7 11th Gen"
              className="w-full min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] px-3.5 text-sm text-neutral-900 dark:text-neutral-100"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              {dict.fieldBrand}
            </label>
            <input
              type="text"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] px-3.5 text-sm text-neutral-900 dark:text-neutral-100"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              {dict.fieldCity}
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] px-3.5 text-sm text-neutral-900 dark:text-neutral-100"
            />
          </div>
        </div>

        {/* Serial Check Against Stolen Database */}
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#0D1311] p-4 space-y-2.5">
          <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
            {dict.fieldSerial}{' '}
            <span className="font-normal text-neutral-500">
              ({lang === 'ar' ? 'جرب SN-STOLEN-9981 للاختبار' : 'try SN-STOLEN-9981 to test alert'})
            </span>
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={serialNumber}
              onChange={(e) => {
                setSerialNumber(e.target.value);
                setSerialChecked('idle');
              }}
              className="flex-1 min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#131A18] px-3.5 text-sm font-mono-num text-neutral-900 dark:text-neutral-100"
              required
            />
            <button
              type="button"
              onClick={handleCheckSerial}
              className="min-h-[44px] px-4 rounded-xl border border-neutral-300 dark:border-neutral-700 text-xs font-semibold text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 whitespace-nowrap"
            >
              {dict.checkSerialBtn}
            </button>
          </div>
          {serialChecked === 'clean' && (
            <p className="flex items-center gap-1.5 text-xs font-semibold text-[#0B6E4F] dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              <span>{dict.stolenCheckClean}</span>
            </p>
          )}
          {serialChecked === 'flagged' && (
            <p className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
              <AlertTriangle className="w-4 h-4" />
              <span>{dict.stolenCheckFlagged}</span>
            </p>
          )}
        </div>

        {/* Manual Device Passport Diagnostics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              {dict.fieldPassportSource}
            </label>
            <select
              value={source}
              onChange={(e) => setSource(e.target.value as PassportSource)}
              className="w-full min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] px-3 text-sm text-neutral-900 dark:text-neutral-100"
            >
              <option value="technician_verified">{dict.passportTestedByTech}</option>
              <option value="seller_uploaded">{dict.passportSellerUploaded}</option>
            </select>
          </div>

          {(category === 'laptops' || category === 'storage') && (
            <>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                  {dict.fieldSmartHealth}
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={smartHealthPct}
                  onChange={(e) => setSmartHealthPct(Number(e.target.value))}
                  className="w-full min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] px-3.5 text-sm font-mono-num"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                  {dict.fieldPowerHours}
                </label>
                <input
                  type="number"
                  min={0}
                  value={powerOnHours}
                  onChange={(e) => setPowerOnHours(Number(e.target.value))}
                  className="w-full min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] px-3.5 text-sm font-mono-num"
                />
              </div>
            </>
          )}

          {category === 'laptops' && (
            <>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                  {dict.fieldBatteryHealth}
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={batteryHealthPct}
                  onChange={(e) => setBatteryHealthPct(Number(e.target.value))}
                  className="w-full min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] px-3.5 text-sm font-mono-num"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                  {dict.fieldBatteryCycles}
                </label>
                <input
                  type="number"
                  min={0}
                  value={batteryCycles}
                  onChange={(e) => setBatteryCycles(Number(e.target.value))}
                  className="w-full min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] px-3.5 text-sm font-mono-num"
                />
              </div>
            </>
          )}

          {category === 'cameras' && (
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                {dict.fieldShutterCount}
              </label>
              <input
                type="number"
                min={0}
                value={shutterCount}
                onChange={(e) => setShutterCount(Number(e.target.value))}
                className="w-full min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] px-3.5 text-sm font-mono-num"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              {dict.fieldPrice}
            </label>
            <input
              type="number"
              min={100}
              value={priceEgp}
              onChange={(e) => setPriceEgp(Number(e.target.value))}
              className="w-full min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] px-3.5 text-sm font-mono-num font-bold"
              required
            />
          </div>
        </div>

        {/* Live Fair Price Meter Feedback for Seller */}
        <FairPriceMeter priceEgp={priceEgp} marketAvgEgp={benchmarkAvg} lang={lang} />

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
            {dict.fieldNotes}
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] p-3 text-sm text-neutral-900 dark:text-neutral-100"
          />
        </div>

        <button
          type="submit"
          className="w-full sm:w-auto min-h-[48px] px-6 rounded-xl bg-[#0B6E4F] hover:bg-[#095a40] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>{dict.publishListing}</span>
        </button>
      </form>
    </div>
  );
}
