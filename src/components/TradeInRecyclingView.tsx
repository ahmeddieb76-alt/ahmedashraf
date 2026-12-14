import { useState } from 'react';
import { RefreshCw, Leaf, MapPin, Gift, CheckCircle2 } from 'lucide-react';
import { CurrencyCode, Language, RecyclingHub } from '../types/africano';
import { formatCurrency } from '../data/i18n';

interface TradeInRecyclingViewProps {
  hubs: RecyclingHub[];
  lang: Language;
  currency: CurrencyCode;
  walletCreditEgp: number;
  rewardPoints: number;
  discountCodes: string[];
  onApplyTradeInCredit: (amountEgp: number) => void;
  onSubmitRecycle: (hubId: string, itemLabel: string) => void;
}

export function TradeInRecyclingView({
  hubs,
  lang,
  currency,
  walletCreditEgp,
  rewardPoints,
  discountCodes,
  onApplyTradeInCredit,
  onSubmitRecycle,
}: TradeInRecyclingViewProps) {
  // Trade-in estimator state
  const [tradeCategory, setTradeCategory] = useState<'laptop' | 'camera' | 'storage' | 'ram'>('laptop');
  const [tradeModel, setTradeModel] = useState('Lenovo ThinkPad T480 i5');
  const [tradeCondition, setTradeCondition] = useState<'excellent' | 'good' | 'fair'>('good');
  const [tradeApplied, setTradeApplied] = useState(false);

  // Recycling state
  const [selectedHubId, setSelectedHubId] = useState(hubs[0]?.id ?? '');
  const [recycleItem, setRecycleItem] = useState('Old Dead 2.5" HDD / Faulty Battery');
  const [recycledDone, setRecycledDone] = useState(false);

  const baseValueMap = {
    laptop: 11500,
    camera: 18000,
    storage: 1600,
    ram: 1100,
  };
  const conditionMult = {
    excellent: 1.15,
    good: 1,
    fair: 0.72,
  };
  const estimatedCreditEgp = Math.round(
    baseValueMap[tradeCategory] * conditionMult[tradeCondition]
  );

  const activeHub = hubs.find((h) => h.id === selectedHubId) ?? hubs[0];

  const handleApplyTradeIn = () => {
    onApplyTradeInCredit(estimatedCreditEgp);
    setTradeApplied(true);
    setTimeout(() => setTradeApplied(false), 3000);
  };

  const handleRecycle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeHub || !recycleItem.trim()) return;
    onSubmitRecycle(activeHub.id, recycleItem.trim());
    setRecycledDone(true);
    setTimeout(() => setRecycledDone(false), 3000);
  };

  return (
    <div className="space-y-8">
      {/* Wallet & Rewards Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131A18] p-4">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            {lang === 'ar' ? 'رصيد الاستبدال في محفظتك' : 'Trade-In Wallet Credit'}
          </p>
          <p className="mt-1 text-xl font-extrabold font-mono-num text-[#0B6E4F] dark:text-emerald-400">
            {formatCurrency(walletCreditEgp, currency, lang)}
          </p>
        </div>
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131A18] p-4">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            {lang === 'ar' ? 'نقاط التدوير البيئي' : 'E-Waste Reward Points'}
          </p>
          <p className="mt-1 text-xl font-extrabold font-mono-num text-amber-600 dark:text-[#F4B942]">
            {rewardPoints.toLocaleString()} pts
          </p>
        </div>
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131A18] p-4">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            {lang === 'ar' ? 'أكواد الخصم المكتسبة' : 'Active Discount Vouchers'}
          </p>
          <p className="mt-1 text-sm font-bold font-mono-num text-neutral-900 dark:text-neutral-100">
            {discountCodes.length > 0 ? discountCodes.join(' · ') : '—'}
          </p>
        </div>
      </div>

      {/* 1. Trade-In Instant Estimator */}
      <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131A18] p-6 space-y-5">
        <div className="flex items-center gap-2">
          <RefreshCw className="w-5 h-5 text-[#0B6E4F] dark:text-emerald-400" />
          <h2 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">
            {lang === 'ar'
              ? 'استبدال جهازك القديم فوراً (Trade-In)'
              : lang === 'fr'
                ? 'Estimation de Reprise Instantanée (Trade-In)'
                : 'Instant Trade-In Credit Estimator'}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <select
            value={tradeCategory}
            onChange={(e) => setTradeCategory(e.target.value as typeof tradeCategory)}
            className="min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] px-3 text-sm"
          >
            <option value="laptop">{lang === 'ar' ? 'لاب توب' : 'Laptop'}</option>
            <option value="camera">{lang === 'ar' ? 'كاميرا' : 'Camera'}</option>
            <option value="storage">{lang === 'ar' ? 'هارد SSD/HDD' : 'SSD / HDD'}</option>
            <option value="ram">{lang === 'ar' ? 'رامات' : 'RAM Kit'}</option>
          </select>

          <input
            type="text"
            value={tradeModel}
            onChange={(e) => setTradeModel(e.target.value)}
            className="min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] px-3.5 text-sm"
            placeholder="Model name..."
          />

          <select
            value={tradeCondition}
            onChange={(e) => setTradeCondition(e.target.value as typeof tradeCondition)}
            className="min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] px-3 text-sm"
          >
            <option value="excellent">{lang === 'ar' ? 'ممتازة (كسر زيرو)' : 'Excellent'}</option>
            <option value="good">{lang === 'ar' ? 'جيدة' : 'Good'}</option>
            <option value="fair">{lang === 'ar' ? 'مقبولة' : 'Fair'}</option>
          </select>
        </div>

        <div className="rounded-xl bg-neutral-50 dark:bg-[#0D1311] border border-neutral-200 dark:border-neutral-800 p-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {lang === 'ar' ? 'القيمة التقديرية للاستبدال الفوري' : 'Instant Estimated Trade-In Value'}
            </p>
            <p className="mt-1 text-2xl font-extrabold font-mono-num text-[#0B6E4F] dark:text-emerald-400">
              {formatCurrency(estimatedCreditEgp, currency, lang)}
            </p>
          </div>
          <button
            type="button"
            onClick={handleApplyTradeIn}
            className="min-h-[44px] px-5 rounded-xl bg-[#0B6E4F] hover:bg-[#095a40] text-white text-xs font-semibold"
          >
            {lang === 'ar' ? 'إضافة الرصيد لمحفظتي للشراء' : 'Apply Credit to My Wallet'}
          </button>
        </div>

        {tradeApplied && (
          <p className="flex items-center gap-1.5 text-xs font-semibold text-[#0B6E4F] dark:text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {lang === 'ar'
                ? 'تم إضافة رصيد الاستبدال إلى محفظتك وسيُخصم تلقائياً عند الدفع بالضمان!'
                : 'Trade-in credit added to your wallet and ready at Escrow checkout!'}
            </span>
          </p>
        )}
      </section>

      {/* 2. Pan-African E-Waste Recycling Drop-off Map & Points */}
      <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131A18] p-6 space-y-5">
        <div className="flex items-center gap-2">
          <Leaf className="w-5 h-5 text-[#0B6E4F] dark:text-emerald-400" />
          <h2 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">
            {lang === 'ar'
              ? 'خريطة مراكز تدوير الإلكترونيات ونقاط المكافآت (مصر وأفريقيا)'
              : lang === 'fr'
                ? 'Carte de Recyclage E-Waste & Points de Récompense'
                : 'E-Waste Recycling Drop-Off Map & Reward Points'}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Interactive Pan-African Hub Map Canvas */}
          <div className="lg:col-span-7 relative min-h-[260px] rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-[#0D1311] overflow-hidden p-4">
            <svg
              viewBox="0 0 400 240"
              className="w-full h-full opacity-25 text-[#0B6E4F] dark:text-emerald-400"
              aria-hidden="true"
            >
              <path
                fill="currentColor"
                d="M70,40 L185,25 L260,45 L295,95 L265,170 L210,220 L165,200 L145,140 L85,120 L55,80 Z"
              />
            </svg>

            {hubs.map((hub) => {
              const active = hub.id === selectedHubId;
              return (
                <button
                  key={hub.id}
                  type="button"
                  onClick={() => setSelectedHubId(hub.id)}
                  style={{ left: `${hub.xPct}%`, top: `${hub.yPct}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 min-h-[36px] px-2.5 py-1 rounded-xl border text-[11px] font-semibold flex items-center gap-1 shadow-sm transition-transform ${
                    active
                      ? 'bg-[#0B6E4F] text-white border-[#0B6E4F] scale-105 z-10'
                      : 'bg-white dark:bg-[#131A18] text-neutral-800 dark:text-neutral-200 border-neutral-300 dark:border-neutral-700'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span className="whitespace-nowrap">{hub.country}</span>
                </button>
              );
            })}
          </div>

          {/* Selected Hub & Drop-off Form */}
          <div className="lg:col-span-5 space-y-4">
            {activeHub && (
              <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#0D1311] p-4 space-y-1.5">
                <p className="text-xs font-bold text-[#0B6E4F] dark:text-emerald-400">
                  {lang === 'ar' ? activeHub.cityAr : activeHub.cityEn}
                </p>
                <p className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
                  {lang === 'ar' ? activeHub.nameAr : activeHub.nameEn}
                </p>
                <p className="text-xs text-neutral-600 dark:text-neutral-400">
                  {activeHub.address} · {activeHub.hours}
                </p>
              </div>
            )}

            <form onSubmit={handleRecycle} className="space-y-3">
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                {lang === 'ar'
                  ? 'أدخل القطعة التالفة للتدوير (تحصل على ٢٥٠ نقطة + كود خصم)'
                  : 'Log e-waste item for drop-off (+250 pts & discount code)'}
              </label>
              <input
                type="text"
                value={recycleItem}
                onChange={(e) => setRecycleItem(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] px-3.5 text-sm"
                required
              />
              <button
                type="submit"
                className="w-full min-h-[44px] px-4 rounded-xl bg-[#0B6E4F] hover:bg-[#095a40] text-white text-xs font-semibold flex items-center justify-center gap-2"
              >
                <Gift className="w-4 h-4" />
                <span>
                  {lang === 'ar' ? 'تسجيل التدوير واستلام النقاط' : 'Log Drop-Off & Earn Points'}
                </span>
              </button>
            </form>

            {recycledDone && (
              <p className="flex items-center gap-1.5 text-xs font-semibold text-[#0B6E4F] dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {lang === 'ar'
                    ? 'تم إضافة ٢٥٠ نقطة وكود خصم AFR-ECO-500 لمحفظتك!'
                    : '+250 points & voucher AFR-ECO-500 added to your wallet!'}
                </span>
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
