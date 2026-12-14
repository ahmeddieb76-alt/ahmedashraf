import { useEffect, useState } from 'react';
import {
  ShieldAlert,
  Gavel,
  Database,
  Globe,
  CheckCircle2,
  Plus,
  Users,
  Eye,
  EyeOff,
} from 'lucide-react';
import {
  CompatibilityModel,
  CurrencyCode,
  Language,
  Listing,
  ListingReport,
  Order,
} from '../types/africano';
import { formatCurrency } from '../data/i18n';

interface AdminPanelProps {
  listings: Listing[];
  orders: Order[];
  reports: ListingReport[];
  compatibilityModels: CompatibilityModel[];
  stolenRegistry: string[];
  lang: Language;
  currency: CurrencyCode;
  onResolveDispute: (orderId: string, resolution: 'released' | 'refunded') => void;
  onResolveReport: (reportId: string, removeListing: boolean) => void;
  onAddCompatibilityModel: (model: CompatibilityModel) => void;
  onAddStolenSerial: (serial: string) => void;
  onUpdateMarketAvg: (listingId: string, newAvgEgp: number) => void;
  onToggleListingApproval: (listingId: string) => void;
}

export function AdminPanel({
  listings,
  orders,
  reports,
  compatibilityModels,
  stolenRegistry,
  lang,
  currency,
  onResolveDispute,
  onResolveReport,
  onAddCompatibilityModel,
  onAddStolenSerial,
  onUpdateMarketAvg,
  onToggleListingApproval,
}: AdminPanelProps) {
  const [section, setSection] = useState<'disputes' | 'listings' | 'compat' | 'prices' | 'domains'>('disputes');

  // Compatibility form
  const [brand, setBrand] = useState('HP');
  const [modelName, setModelName] = useState('');
  const [ramType, setRamType] = useState('DDR4 SO-DIMM 3200MHz');
  const [maxRamGb, setMaxRamGb] = useState(64);
  const [ssdType, setSsdType] = useState('M.2 NVMe PCIe Gen4 (2280)');

  // Stolen serial input
  const [newSerial, setNewSerial] = useState('');

  // Domain & Pi Developer Portal Config
  const [customDomain, setCustomDomain] = useState('africanoshop.africa');
  const [paymentDomain, setPaymentDomain] = useState('pay.africanoshop.africa');
  const [developerAppId, setDeveloperAppId] = useState('');
  const [validationKey, setValidationKey] = useState('');
  const [piSandbox, setPiSandbox] = useState(true);
  const [domainSaved, setDomainSaved] = useState(false);

  useEffect(() => {
    fetch('/api/domain-config')
      .then((res) => res.json())
      .then((data) => {
        if (data?.customDomain) setCustomDomain(data.customDomain);
        if (data?.paymentDomain) setPaymentDomain(data.paymentDomain);
        if (typeof data?.developerAppId === 'string') {
          setDeveloperAppId(data.developerAppId);
        }
        if (typeof data?.validationKey === 'string') {
          setValidationKey(data.validationKey);
        }
        if (typeof data?.piSandbox === 'boolean') {
          setPiSandbox(data.piSandbox);
        }
      })
      .catch(() => {});
  }, []);

  const disputedOrders = orders.filter((o) => o.status === 'disputed');
  const openReports = reports.filter((r) => r.status === 'open');

  const handleSaveDomainConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch('/api/domain-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customDomain,
          paymentDomain,
          developerAppId,
          validationKey,
          piSandbox,
        }),
      });
    } catch {
      // ignore offline
    }
    setDomainSaved(true);
    setTimeout(() => setDomainSaved(false), 3000);
  };

  const handleAddModel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modelName.trim()) return;
    onAddCompatibilityModel({
      id: `comp-${Date.now()}`,
      brand: brand.trim(),
      modelName: modelName.trim(),
      ramType: ramType.trim(),
      maxRamGb: Number(maxRamGb) || 32,
      ramSlots: 2,
      ssdTypes: [ssdType.trim()],
      notesAr: 'تمت الإضافة عبر لوحة الإدارة.',
      notesEn: 'Added via Admin Compatibility Database.',
    });
    setModelName('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-neutral-900 dark:text-neutral-100">
            {lang === 'ar'
              ? 'لوحة إدارة المنصة (Admin Web Panel)'
              : lang === 'fr'
                ? 'Panneau d’Administration'
                : 'Platform Admin Web Panel'}
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            {lang === 'ar'
              ? 'تحكيم نزاعات الضمان · مراجعة البلاغات · قاعدة التوافق والأسعار · إعداد الدومين وبوابة المطورين'
              : 'Escrow arbitration · Listing moderation · Compatibility & price DB · Domain & Developer Pay readiness'}
          </p>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {(
            [
              ['disputes', lang === 'ar' ? 'النزاعات والبلاغات' : 'Disputes & Reports'],
              ['listings', lang === 'ar' ? 'الإعلانات والمستخدمون' : 'Listings & Users'],
              ['compat', lang === 'ar' ? 'قاعدة التوافق' : 'Compatibility DB'],
              ['prices', lang === 'ar' ? 'أسعار السوق' : 'Price Benchmarks'],
              ['domains', lang === 'ar' ? 'الدومين وبوابة الدفع' : 'Domains & Pay Portal'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSection(id)}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold border transition-colors ${
                section === id
                  ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 border-transparent'
                  : 'border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#131A18]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {section === 'disputes' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Escrow Disputes */}
          <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131A18] p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Gavel className="w-4 h-4 text-[#0B6E4F] dark:text-emerald-400" />
              <h3 className="text-sm font-bold">
                {lang === 'ar' ? 'نزاعات الضمان المفتوحة' : 'Open Escrow Disputes'} (
                {disputedOrders.length})
              </h3>
            </div>

            {disputedOrders.length === 0 ? (
              <p className="text-xs text-neutral-500">
                {lang === 'ar' ? 'لا توجد نزاعات مفتوحة حالياً.' : 'No open disputes right now.'}
              </p>
            ) : (
              <div className="space-y-3">
                {disputedOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="rounded-xl border border-neutral-200 dark:border-neutral-800 p-4 space-y-2"
                  >
                    <p className="text-xs font-mono-num font-bold">{ord.id}</p>
                    <p className="text-sm font-semibold">
                      {lang === 'ar' ? ord.listingTitleAr : ord.listingTitleEn}
                    </p>
                    <p className="text-xs text-rose-600 dark:text-rose-400">
                      {ord.disputeReason}
                    </p>
                    {ord.disputeEvidence && (
                      <p className="text-xs text-neutral-500">{ord.disputeEvidence}</p>
                    )}
                    <div className="flex items-center gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => onResolveDispute(ord.id, 'refunded')}
                        className="min-h-[40px] px-3 rounded-xl bg-rose-600 text-white text-xs font-semibold"
                      >
                        {lang === 'ar' ? 'استرداد للمشتري' : 'Refund Buyer'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onResolveDispute(ord.id, 'released')}
                        className="min-h-[40px] px-3 rounded-xl bg-[#0B6E4F] text-white text-xs font-semibold"
                      >
                        {lang === 'ar' ? 'تحرير للبائع' : 'Release to Seller'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Reported Listings + Stolen Serial Registry */}
          <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131A18] p-5 space-y-4">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-[#F4B942]" />
              <h3 className="text-sm font-bold">
                {lang === 'ar' ? 'بلاغات الإعلانات وسجل السيريال المسروق' : 'Listing Reports & Stolen Registry'}
              </h3>
            </div>

            {openReports.length === 0 ? (
              <p className="text-xs text-neutral-500">
                {lang === 'ar' ? 'لا توجد بلاغات معلقة.' : 'No pending listing reports.'}
              </p>
            ) : (
              <div className="space-y-3">
                {openReports.map((rep) => (
                  <div
                    key={rep.id}
                    className="rounded-xl border border-neutral-200 dark:border-neutral-800 p-3.5 space-y-2 text-xs"
                  >
                    <p className="font-bold">{rep.listingTitle}</p>
                    <p className="text-rose-600 dark:text-rose-400">{rep.reason}</p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => onResolveReport(rep.id, true)}
                        className="min-h-[36px] px-3 rounded-lg bg-rose-600 text-white font-semibold"
                      >
                        {lang === 'ar' ? 'حذف الإعلان' : 'Remove Listing'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onResolveReport(rep.id, false)}
                        className="min-h-[36px] px-3 rounded-lg border border-neutral-300 dark:border-neutral-700 font-semibold"
                      >
                        {lang === 'ar' ? 'تجاهل البلاغ' : 'Dismiss'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 space-y-2">
              <p className="text-xs font-semibold">
                {lang === 'ar' ? 'إضافة سيريال لقائمة الحظر' : 'Flag Serial in Stolen Database'}
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSerial}
                  onChange={(e) => setNewSerial(e.target.value)}
                  placeholder="SN-..."
                  className="flex-1 min-h-[40px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] px-3 text-xs font-mono-num"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newSerial.trim()) return;
                    onAddStolenSerial(newSerial.trim().toUpperCase());
                    setNewSerial('');
                  }}
                  className="min-h-[40px] px-3 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-xs font-semibold"
                >
                  {lang === 'ar' ? 'حظر' : 'Flag'}
                </button>
              </div>
              <p className="text-[11px] font-mono-num text-neutral-500">
                {stolenRegistry.join(' · ')}
              </p>
            </div>
          </div>
        </div>
      )}

      {section === 'listings' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131A18] p-5 space-y-4">
            <h3 className="text-sm font-bold">
              {lang === 'ar'
                ? 'مراجعة واعتماد الإعلانات'
                : 'Listings Moderation & Approval'}
            </h3>
            <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {listings.map((item) => {
                const isApproved = item.approved !== false;
                return (
                  <div
                    key={item.id}
                    className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-0.5 max-w-sm">
                      <p className="font-bold text-neutral-900 dark:text-neutral-100">
                        {lang === 'ar' ? item.titleAr : item.titleEn}
                      </p>
                      <p className="font-mono-num text-neutral-500">
                        {item.passport.passportId} · {item.passport.serialNumber} ·{' '}
                        {formatCurrency(item.priceEgp, currency, lang)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleListingApproval(item.id)}
                      className={`min-h-[38px] px-3 rounded-xl font-semibold flex items-center gap-1.5 border ${
                        isApproved
                          ? 'border-emerald-200 dark:border-emerald-900 text-[#0B6E4F] dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30'
                          : 'border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30'
                      }`}
                    >
                      {isApproved ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      <span>
                        {isApproved
                          ? lang === 'ar'
                            ? 'مفعّل (اضغط للإخفاء)'
                            : 'Active (Hide)'
                          : lang === 'ar'
                            ? 'مخفي (اضغط للتفعيل)'
                            : 'Hidden (Approve)'}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131A18] p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#0B6E4F] dark:text-emerald-400" />
              <h3 className="text-sm font-bold">
                {lang === 'ar' ? 'المتاجر والبائعون الموثقون' : 'Sellers & Verified Shops'}
              </h3>
            </div>
            <div className="space-y-2.5">
              {Array.from(
                new Map(
                  listings.map((l) => [
                    l.sellerId,
                    {
                      id: l.sellerId,
                      name: lang === 'ar' ? l.sellerNameAr : l.sellerNameEn,
                      verified: l.sellerVerifiedShop,
                      rating: l.sellerRating,
                      sales: l.sellerSalesCount,
                    },
                  ])
                ).values()
              ).map((seller) => (
                <div
                  key={seller.id}
                  className="rounded-xl border border-neutral-200 dark:border-neutral-800 p-3 flex items-center justify-between text-xs"
                >
                  <div>
                    <p className="font-bold text-neutral-900 dark:text-neutral-100">
                      {seller.name}
                    </p>
                    <p className="text-neutral-500 font-mono-num">
                      ★ {seller.rating} · {seller.sales}{' '}
                      {lang === 'ar' ? 'عملية' : 'sales'}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-lg font-semibold ${
                      seller.verified
                        ? 'bg-[#0B6E4F]/10 text-[#0B6E4F] dark:text-emerald-400'
                        : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
                    }`}
                  >
                    {seller.verified
                      ? lang === 'ar'
                        ? 'متجر موثق'
                        : 'Verified Shop'
                      : lang === 'ar'
                        ? 'فردي'
                        : 'Individual'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {section === 'compat' && (
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131A18] p-5 space-y-5">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-[#0B6E4F] dark:text-emerald-400" />
            <h3 className="text-sm font-bold">
              {lang === 'ar' ? 'توسيع قاعدة بيانات التوافق' : 'Extend Compatibility Database'}
            </h3>
          </div>

          <form onSubmit={handleAddModel} className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            <input
              type="text"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="Brand"
              className="min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] px-3 text-xs"
            />
            <input
              type="text"
              value={modelName}
              onChange={(e) => setModelName(e.target.value)}
              placeholder="Model (e.g. ProBook 450 G9)"
              className="min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] px-3 text-xs"
              required
            />
            <input
              type="text"
              value={ramType}
              onChange={(e) => setRamType(e.target.value)}
              placeholder="RAM Type"
              className="min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] px-3 text-xs"
            />
            <input
              type="text"
              value={ssdType}
              onChange={(e) => setSsdType(e.target.value)}
              placeholder="SSD Type"
              className="min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] px-3 text-xs"
            />
            <button
              type="submit"
              className="min-h-[44px] px-4 rounded-xl bg-[#0B6E4F] text-white text-xs font-semibold flex items-center justify-center gap-1"
            >
              <Plus className="w-4 h-4" />
              <span>{lang === 'ar' ? 'إضافة موديل' : 'Add Model'}</span>
            </button>
          </form>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="border-b border-neutral-200 dark:border-neutral-800 text-neutral-500">
                <tr>
                  <th className="py-2 text-start">Brand & Model</th>
                  <th className="py-2 text-start">RAM</th>
                  <th className="py-2 text-start">Max</th>
                  <th className="py-2 text-start">SSD</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {compatibilityModels.map((m) => (
                  <tr key={m.id}>
                    <td className="py-2.5 font-semibold">
                      {m.brand} {m.modelName}
                    </td>
                    <td className="py-2.5">{m.ramType}</td>
                    <td className="py-2.5 font-mono-num">{m.maxRamGb} GB</td>
                    <td className="py-2.5">{m.ssdTypes.join(', ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {section === 'prices' && (
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131A18] p-5 space-y-4">
          <h3 className="text-sm font-bold">
            {lang === 'ar'
              ? 'معايرة متوسط أسعار السوق (Fair Price Meter DB)'
              : 'Market Price Benchmarks Calibration'}
          </h3>
          <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
            {listings.map((item) => (
              <div
                key={item.id}
                className="py-3 flex flex-wrap items-center justify-between gap-4 text-xs"
              >
                <div className="max-w-md">
                  <p className="font-bold text-neutral-900 dark:text-neutral-100">
                    {lang === 'ar' ? item.titleAr : item.titleEn}
                  </p>
                  <p className="text-neutral-500 font-mono-num">
                    {lang === 'ar' ? 'السعر المعروض:' : 'Listed:'}{' '}
                    {formatCurrency(item.priceEgp, currency, lang)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-neutral-500">
                    {lang === 'ar' ? 'متوسط السوق (EGP):' : 'Market Avg (EGP):'}
                  </span>
                  <input
                    type="number"
                    value={item.marketAvgEgp}
                    onChange={(e) =>
                      onUpdateMarketAvg(item.id, Number(e.target.value) || item.marketAvgEgp)
                    }
                    className="w-28 min-h-[38px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] px-3 font-mono-num font-bold"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'domains' && (
        <form
          onSubmit={handleSaveDomainConfig}
          className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131A18] p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-[#0B6E4F] dark:text-emerald-400" />
            <h3 className="text-base font-bold">
              {lang === 'ar'
                ? 'ربط الدومينات وبوابة المطورين والدفع (Developer & Pay Domain)'
                : 'Domain, Developer Portal & Payment Webhook Config'}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold">Primary App Domain</label>
              <input
                type="text"
                value={customDomain}
                onChange={(e) => setCustomDomain(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] px-3 text-xs font-mono-num"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold">Payment / Pi Domain</label>
              <input
                type="text"
                value={paymentDomain}
                onChange={(e) => setPaymentDomain(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] px-3 text-xs font-mono-num"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold">Pi Developer App ID</label>
              <input
                type="text"
                value={developerAppId}
                onChange={(e) => setDeveloperAppId(e.target.value)}
                placeholder="africano-shop"
                className="w-full min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] px-3 text-xs font-mono-num"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold">
                Pi Validation Key (/validation-key.txt)
              </label>
              <input
                type="text"
                value={validationKey}
                onChange={(e) => setValidationKey(e.target.value)}
                placeholder="Paste validation key from develop.pi..."
                className="w-full min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] px-3 text-xs font-mono-num"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={piSandbox}
              onChange={(e) => setPiSandbox(e.target.checked)}
              className="accent-[#0B6E4F]"
            />
            <span>
              {lang === 'ar'
                ? 'تشغيل وضع التجربة (Pi Testnet / Sandbox Mode)'
                : 'Enable Pi Testnet / Sandbox Mode'}
            </span>
          </label>

          <div className="rounded-xl bg-neutral-50 dark:bg-[#0D1311] border border-neutral-200 dark:border-neutral-800 p-4 space-y-1.5 text-xs text-neutral-600 dark:text-neutral-300 font-mono-num">
            <p>Validation File: GET /validation-key.txt</p>
            <p>Pi Approve API: POST /api/pi/approve</p>
            <p>Pi Complete API: POST /api/pi/complete</p>
            <p>Env Variables: PI_API_KEY, PI_VALIDATION_KEY, PI_SANDBOX</p>
          </div>

          <button
            type="submit"
            className="min-h-[44px] px-5 rounded-xl bg-[#0B6E4F] hover:bg-[#095a40] text-white text-xs font-semibold"
          >
            {lang === 'ar' ? 'حفظ إعدادات الدومين و Pi Network' : 'Save Domain & Pi Network Config'}
          </button>

          {domainSaved && (
            <p className="flex items-center gap-1.5 text-xs font-semibold text-[#0B6E4F] dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {lang === 'ar'
                  ? 'تم تحديث إعدادات الدومين و Pi Developer Portal على الخادم بنجاح.'
                  : 'Domain & Pi Developer Portal settings saved to server.'}
              </span>
            </p>
          )}
        </form>
      )}
    </div>
  );
}
