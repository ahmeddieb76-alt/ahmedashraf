import { useState } from 'react';
import { QrCode, Search, ShieldCheck, AlertTriangle, X } from 'lucide-react';
import { Language, Listing } from '../types/africano';
import { t } from '../data/i18n';
import { STOLEN_SERIAL_REGISTRY } from '../data/mockListings';

interface VerifyPassportModalProps {
  open: boolean;
  onClose: () => void;
  listings: Listing[];
  stolenRegistry: string[];
  lang: Language;
  onOpenListing: (listing: Listing) => void;
}

export function VerifyPassportModal({
  open,
  onClose,
  listings,
  stolenRegistry,
  lang,
  onOpenListing,
}: VerifyPassportModalProps) {
  const dict = t(lang);
  const [query, setQuery] = useState('AF-PASS-101');
  const [result, setResult] = useState<
    | { type: 'found'; listing: Listing }
    | { type: 'stolen'; serial: string }
    | { type: 'not_found' }
    | null
  >(null);

  if (!open) return null;

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim().toUpperCase();
    if (!q) return;

    if (stolenRegistry.includes(q) || STOLEN_SERIAL_REGISTRY.includes(q)) {
      setResult({ type: 'stolen', serial: q });
      return;
    }

    const found = listings.find(
      (l) =>
        l.passport.passportId.toUpperCase() === q ||
        l.passport.serialNumber.toUpperCase() === q
    );

    if (found) {
      setResult({ type: 'found', listing: found });
    } else {
      setResult({ type: 'not_found' });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white dark:bg-[#131A18] border border-neutral-200 dark:border-neutral-800 p-6 space-y-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2">
            <QrCode className="w-5 h-5 text-[#0B6E4F] dark:text-emerald-400 shrink-0" />
            <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
              {dict.verifyModalTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
          {dict.verifyModalDesc}
        </p>

        <form onSubmit={handleVerify} className="flex items-center gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={dict.verifySearchPlaceholder}
            className="flex-1 min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] px-3.5 text-sm font-mono-num text-neutral-900 dark:text-neutral-100"
          />
          <button
            type="submit"
            className="min-h-[44px] px-4 rounded-xl bg-[#0B6E4F] hover:bg-[#095a40] text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
          >
            <Search className="w-4 h-4" />
            <span>{dict.verifyNow}</span>
          </button>
        </form>

        <div className="flex flex-wrap gap-2 text-[11px]">
          {['AF-PASS-101', 'AF-PASS-102', 'SN-STOLEN-9981'].map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => setQuery(sample)}
              className="px-2.5 py-1 rounded-lg border border-neutral-200 dark:border-neutral-700 font-mono-num text-neutral-600 dark:text-neutral-300 hover:border-[#0B6E4F]"
            >
              {sample}
            </button>
          ))}
        </div>

        {result?.type === 'found' && (
          <div className="rounded-xl border border-[#0B6E4F]/30 bg-[#0B6E4F]/5 dark:bg-emerald-950/30 p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#0B6E4F] dark:text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
              <span>{dict.stolenCheckClean}</span>
            </div>
            <p className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
              {lang === 'ar' ? result.listing.titleAr : result.listing.titleEn}
            </p>
            <button
              type="button"
              onClick={() => {
                onOpenListing(result.listing);
                onClose();
              }}
              className="mt-1 min-h-[40px] px-4 rounded-xl bg-[#0B6E4F] text-white text-xs font-semibold"
            >
              {lang === 'ar' ? 'عرض تفاصيل الجهاز وجواز السفر' : 'Open Device & Passport'}
            </button>
          </div>
        )}

        {result?.type === 'stolen' && (
          <div className="rounded-xl border border-rose-300 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-rose-700 dark:text-rose-400">
              <AlertTriangle className="w-4 h-4" />
              <span>{dict.stolenCheckFlagged}</span>
            </div>
            <p className="text-xs font-mono-num text-rose-800 dark:text-rose-300">
              {result.serial}
            </p>
          </div>
        )}

        {result?.type === 'not_found' && (
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            {lang === 'ar'
              ? 'لم يتم العثور على هذا الكود في السجلات الحالية.'
              : 'No matching passport or serial found in the registry.'}
          </p>
        )}
      </div>
    </div>
  );
}
