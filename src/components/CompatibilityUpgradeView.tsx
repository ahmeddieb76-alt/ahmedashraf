import { useMemo, useState } from 'react';
import { Cpu, HardDrive, Wrench, Star, Calendar, CheckCircle2, ArrowRight } from 'lucide-react';
import {
  CertifiedTechnician,
  CompatibilityModel,
  CurrencyCode,
  Language,
  TechnicianBooking,
} from '../types/africano';
import { formatCurrency } from '../data/i18n';

interface CompatibilityUpgradeViewProps {
  models: CompatibilityModel[];
  technicians: CertifiedTechnician[];
  bookings: TechnicianBooking[];
  lang: Language;
  currency: CurrencyCode;
  onShopCompatibleParts: (query: string) => void;
  onBookTechnician: (booking: TechnicianBooking) => void;
}

export function CompatibilityUpgradeView({
  models,
  technicians,
  bookings,
  lang,
  currency,
  onShopCompatibleParts,
  onBookTechnician,
}: CompatibilityUpgradeViewProps) {
  const [searchModel, setSearchModel] = useState('');
  const [selectedModelId, setSelectedModelId] = useState(models[0]?.id ?? '');
  const [complaint, setComplaint] = useState<'slow' | 'low_storage' | 'both'>('both');
  const [selectedTechId, setSelectedTechId] = useState(technicians[0]?.id ?? '');
  const [dateSlot, setDateSlot] = useState('2026-12-16 04:00 PM');
  const [bookedToast, setBookedToast] = useState(false);

  const filteredModels = useMemo(() => {
    const q = searchModel.trim().toLowerCase();
    if (!q) return models;
    return models.filter(
      (m) =>
        m.brand.toLowerCase().includes(q) ||
        m.modelName.toLowerCase().includes(q) ||
        m.ramType.toLowerCase().includes(q)
    );
  }, [models, searchModel]);

  const activeModel =
    models.find((m) => m.id === selectedModelId) ?? filteredModels[0] ?? models[0];

  const bundleEstimateEgp =
    complaint === 'slow' ? 2100 : complaint === 'low_storage' ? 2850 : 4650;
  const newLaptopAvgEgp = 34000;
  const savingsEgp = newLaptopAvgEgp - bundleEstimateEgp;
  const savingsPct = Math.round((savingsEgp / newLaptopAvgEgp) * 100);

  const activeTech =
    technicians.find((tech) => tech.id === selectedTechId) ?? technicians[0];

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTech || !activeModel) return;
    onBookTechnician({
      id: `BK-${Math.floor(1000 + Math.random() * 8999)}`,
      technicianId: activeTech.id,
      technicianName: lang === 'ar' ? activeTech.nameAr : activeTech.nameEn,
      deviceModel: `${activeModel.brand} ${activeModel.modelName}`,
      serviceType:
        complaint === 'slow'
          ? 'RAM Upgrade'
          : complaint === 'low_storage'
            ? 'NVMe SSD Upgrade'
            : 'Full RAM + NVMe SSD Upgrade',
      dateSlot,
      feeEgp: activeTech.feeEgp,
      status: 'scheduled',
    });
    setBookedToast(true);
    setTimeout(() => setBookedToast(false), 3000);
  };

  return (
    <div className="space-y-8">
      {/* 1. Compatibility Checker */}
      <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131A18] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">
              {lang === 'ar'
                ? 'فاحص التوافق الذكي (Compatibility Checker)'
                : lang === 'fr'
                  ? 'Vérificateur de Compatibilité RAM & SSD'
                  : 'Smart Hardware Compatibility Checker'}
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {lang === 'ar'
                ? 'اختر أو ابحث عن موديل جهازك لمعرفة نوع الرامات والهارد المتوافق ١٠٠٪.'
                : 'Select your laptop model to inspect supported RAM type, max capacity, and SSD slots.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="search"
            value={searchModel}
            onChange={(e) => setSearchModel(e.target.value)}
            placeholder={
              lang === 'ar'
                ? 'ابحث بموديل اللاب توب (مثال: ThinkPad T480, Dell 5420)...'
                : 'Search model (e.g., ThinkPad T480, Dell 5420, HP 840)...'
            }
            className="min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] px-3.5 text-sm"
          />

          <select
            value={activeModel?.id ?? ''}
            onChange={(e) => setSelectedModelId(e.target.value)}
            className="min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] px-3.5 text-sm font-semibold"
          >
            {filteredModels.map((m) => (
              <option key={m.id} value={m.id}>
                {m.brand} — {m.modelName}
              </option>
            ))}
          </select>
        </div>

        {activeModel && (
          <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#0D1311] p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <div className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
                  <Cpu className="w-4 h-4 text-[#0B6E4F] dark:text-emerald-400" />
                  <span>{lang === 'ar' ? 'نوع الرامات المدعومة' : 'Supported RAM'}</span>
                </div>
                <p className="mt-1 text-sm font-bold text-neutral-900 dark:text-neutral-100">
                  {activeModel.ramType}
                </p>
              </div>
              <div>
                <div className="text-xs text-neutral-500 dark:text-neutral-400">
                  {lang === 'ar' ? 'الحد الأقصى والفتحات' : 'Max Capacity & Slots'}
                </div>
                <p className="mt-1 text-sm font-bold font-mono-num text-neutral-900 dark:text-neutral-100">
                  {activeModel.maxRamGb} GB ({activeModel.ramSlots} slots)
                </p>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
                  <HardDrive className="w-4 h-4 text-[#0B6E4F] dark:text-emerald-400" />
                  <span>{lang === 'ar' ? 'أنواع الهارد SSD' : 'Supported SSDs'}</span>
                </div>
                <p className="mt-1 text-sm font-bold text-neutral-900 dark:text-neutral-100">
                  {activeModel.ssdTypes.join(' · ')}
                </p>
              </div>
            </div>

            <p className="text-xs text-neutral-600 dark:text-neutral-300">
              {lang === 'ar' ? activeModel.notesAr : activeModel.notesEn}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  onShopCompatibleParts(
                    activeModel.ramType.includes('DDR5') ? 'DDR5' : 'NVMe'
                  )
                }
                className="min-h-[44px] px-5 rounded-xl bg-[#0B6E4F] hover:bg-[#095a40] text-white text-xs font-semibold flex items-center gap-2"
              >
                <span>
                  {lang === 'ar'
                    ? 'تسوق القطع المتوافقة في السوق'
                    : 'Shop Compatible RAM & SSD Parts'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 2. Upgrade-Instead-of-Replace Planner + Certified Technician Booking */}
      <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131A18] p-6 space-y-5">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">
            {lang === 'ar'
              ? 'مخطط الترقية بدل الشراء + حجز فني معتمد'
              : lang === 'fr'
                ? 'Planificateur d’Amélioration & Réservation Technicien'
                : 'Upgrade-Instead-of-Replace Planner & Technician Booking'}
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            {lang === 'ar'
              ? 'اختر شكوى جهازك الحالية لنحسب لك تكلفة الترقية وحجم التوفير مقارنة بشراء لاب توب جديد.'
              : 'Pick your current performance issue to see exact bundle savings vs buying a new laptop.'}
          </p>
        </div>

        {/* Complaint Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {(
            [
              ['slow', lang === 'ar' ? 'بطء وتهنيج (RAM)' : 'Slow Multitasking (RAM)'],
              ['low_storage', lang === 'ar' ? 'المساحة ممتلئة (SSD)' : 'Low Storage (NVMe SSD)'],
              ['both', lang === 'ar' ? 'ترقية شاملة (RAM + SSD)' : 'Full Speed + Storage Bundle'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setComplaint(key)}
              className={`min-h-[44px] px-4 rounded-xl border text-xs font-semibold transition-colors ${
                complaint === key
                  ? 'bg-[#0B6E4F] text-white border-[#0B6E4F]'
                  : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Savings Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-2xl border border-[#0B6E4F]/30 bg-[#0B6E4F]/5 dark:bg-emerald-950/30 p-4">
          <div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {lang === 'ar' ? 'تكلفة باقة الترقية المقترحة' : 'Recommended Upgrade Bundle'}
            </p>
            <p className="mt-1 text-xl font-extrabold font-mono-num text-[#0B6E4F] dark:text-emerald-400">
              {formatCurrency(bundleEstimateEgp, currency, lang)}
            </p>
          </div>
          <div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {lang === 'ar' ? 'متوسط سعر لاب توب جديد مكافئ' : 'Equivalent New Laptop Cost'}
            </p>
            <p className="mt-1 text-xl font-bold font-mono-num text-neutral-700 dark:text-neutral-300 line-through">
              {formatCurrency(newLaptopAvgEgp, currency, lang)}
            </p>
          </div>
          <div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {lang === 'ar' ? 'إجمالي التوفير' : 'Net Savings'}
            </p>
            <p className="mt-1 text-xl font-extrabold font-mono-num text-amber-600 dark:text-[#F4B942]">
              {formatCurrency(savingsEgp, currency, lang)} ({savingsPct}%)
            </p>
          </div>
        </div>

        {/* Book Certified Technician */}
        <form onSubmit={handleBook} className="space-y-4 pt-2 border-t border-neutral-100 dark:border-neutral-800">
          <div className="flex items-center gap-2">
            <Wrench className="w-4 h-4 text-[#0B6E4F] dark:text-emerald-400" />
            <h3 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
              {lang === 'ar' ? 'احجز فني معتمد للتركيب والفحص' : 'Book a Certified Technician for Installation'}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {technicians.map((tech) => {
              const selected = tech.id === selectedTechId;
              return (
                <button
                  key={tech.id}
                  type="button"
                  onClick={() => setSelectedTechId(tech.id)}
                  className={`p-3.5 rounded-xl border text-start space-y-1.5 transition-colors ${
                    selected
                      ? 'border-[#0B6E4F] bg-[#0B6E4F]/10 dark:bg-emerald-950/40'
                      : 'border-neutral-200 dark:border-neutral-700'
                  }`}
                >
                  <p className="text-xs font-bold text-neutral-900 dark:text-neutral-100">
                    {lang === 'ar' ? tech.nameAr : tech.nameEn}
                  </p>
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                    {lang === 'ar' ? tech.specialtyAr : tech.specialtyEn}
                  </p>
                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="flex items-center gap-1 font-semibold text-[#F4B942]">
                      <Star className="w-3.5 h-3.5 fill-[#F4B942]" />
                      <span className="font-mono-num">{tech.rating}</span>
                      <span className="text-neutral-400">({tech.completedJobs})</span>
                    </span>
                    <span className="font-mono-num font-bold text-[#0B6E4F] dark:text-emerald-400">
                      {formatCurrency(tech.feeEgp, currency, lang)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-neutral-400" />
              <select
                value={dateSlot}
                onChange={(e) => setDateSlot(e.target.value)}
                className="min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] px-3 text-xs font-mono-num"
              >
                <option value="2026-12-16 04:00 PM">2026-12-16 · 04:00 PM</option>
                <option value="2026-12-17 01:00 PM">2026-12-17 · 01:00 PM</option>
                <option value="2026-12-18 06:30 PM">2026-12-18 · 06:30 PM</option>
              </select>
            </div>
            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-xl bg-[#0B6E4F] hover:bg-[#095a40] text-white text-xs font-semibold"
            >
              {lang === 'ar' ? 'تأكيد حجز الفني' : 'Confirm Technician Booking'}
            </button>
          </div>

          {bookedToast && (
            <p className="flex items-center gap-1.5 text-xs font-semibold text-[#0B6E4F] dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {lang === 'ar'
                  ? 'تم تأكيد موعد التركيب مع الفني المعتمد بنجاح.'
                  : 'Technician installation appointment confirmed!'}
              </span>
            </p>
          )}
        </form>

        {bookings.length > 0 && (
          <div className="space-y-2 pt-3 border-t border-neutral-100 dark:border-neutral-800">
            <h4 className="text-xs font-bold text-neutral-500 dark:text-neutral-400">
              {lang === 'ar' ? 'مواعيدك المحجوزة' : 'Your Scheduled Technician Visits'}
            </h4>
            <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {bookings.map((b) => (
                <div key={b.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div>
                    <span className="font-mono-num font-bold text-neutral-900 dark:text-neutral-100">
                      {b.id}
                    </span>{' '}
                    · {b.technicianName} · {b.deviceModel} ({b.serviceType})
                  </div>
                  <span className="font-mono-num text-[#0B6E4F] dark:text-emerald-400 font-semibold">
                    {b.dateSlot} · {formatCurrency(b.feeEgp, currency, lang)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
