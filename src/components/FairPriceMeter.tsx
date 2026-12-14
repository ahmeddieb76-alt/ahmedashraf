import { TrendingDown, CheckCircle2, AlertTriangle } from 'lucide-react';
import { CurrencyCode, Language } from '../types/africano';
import { formatCurrency, t } from '../data/i18n';

interface FairPriceMeterProps {
  priceEgp: number;
  marketAvgEgp: number;
  lang: Language;
  currency?: CurrencyCode;
  compact?: boolean;
}

export function getFairPriceVerdict(priceEgp: number, marketAvgEgp: number) {
  const diffPct = Math.round(((priceEgp - marketAvgEgp) / marketAvgEgp) * 100);
  if (diffPct <= -5) {
    return { tier: 'great' as const, diffPct };
  }
  if (diffPct <= 6) {
    return { tier: 'fair' as const, diffPct };
  }
  return { tier: 'high' as const, diffPct };
}

export function FairPriceMeter({
  priceEgp,
  marketAvgEgp,
  lang,
  currency = 'EGP',
  compact = false,
}: FairPriceMeterProps) {
  const dict = t(lang);
  const { tier, diffPct } = getFairPriceVerdict(priceEgp, marketAvgEgp);

  const label =
    tier === 'great'
      ? dict.dealGreat
      : tier === 'fair'
        ? dict.dealFair
        : dict.dealHigh;

  const textTone =
    tier === 'great'
      ? 'text-[#0B6E4F] dark:text-emerald-400'
      : tier === 'fair'
        ? 'text-amber-700 dark:text-[#F4B942]'
        : 'text-rose-700 dark:text-rose-400';

  const Icon =
    tier === 'great'
      ? TrendingDown
      : tier === 'fair'
        ? CheckCircle2
        : AlertTriangle;

  const clampedDiff = Math.max(-25, Math.min(25, diffPct));
  const markerPct = ((clampedDiff + 25) / 50) * 100;

  if (compact) {
    return (
      <div className={`flex items-center gap-1.5 text-xs font-semibold ${textTone}`}>
        <Icon className="w-3.5 h-3.5 shrink-0" />
        <span className="whitespace-nowrap">{label}</span>
        <span className="text-neutral-400 dark:text-neutral-500 font-normal">·</span>
        <span className="tabular-nums font-normal text-neutral-600 dark:text-neutral-400">
          {diffPct > 0 ? `+${diffPct}%` : `${diffPct}%`}
        </span>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131A18] p-4 space-y-3">
      <div className="flex items-center justify-between gap-4">
        <span className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
          {dict.fairPriceTitle}
        </span>
        <div className={`flex items-center gap-1.5 text-sm font-bold ${textTone}`}>
          <Icon className="w-4 h-4 shrink-0" />
          <span>{label}</span>
          <span className="font-mono-num text-xs font-semibold">
            ({diffPct > 0 ? `+${diffPct}%` : `${diffPct}%`})
          </span>
        </div>
      </div>

      <div dir="ltr" className="relative pt-1 pb-2">
        <div className="h-2.5 w-full rounded-full bg-gradient-to-r from-[#0B6E4F] via-[#F4B942] to-rose-500 opacity-85" />
        <div
          className="absolute top-0 w-3.5 h-4 -mt-0.5 rounded-sm bg-neutral-900 dark:bg-white border-2 border-white dark:border-neutral-900 shadow-sm transition-transform"
          style={{
            left: `calc(${markerPct}% - 7px)`,
          }}
        />
      </div>

      <div className="flex items-center justify-between text-xs text-neutral-600 dark:text-neutral-400">
        <span>{dict.marketAvgLabel}</span>
        <span className="font-mono-num font-semibold text-neutral-900 dark:text-neutral-100">
          {formatCurrency(marketAvgEgp, currency, lang)}
        </span>
      </div>
    </div>
  );
}
