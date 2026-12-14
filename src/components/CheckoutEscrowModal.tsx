import { useState } from 'react';
import { Lock, ShieldCheck, X, Loader2 } from 'lucide-react';
import {
  CurrencyCode,
  Language,
  Listing,
  Order,
  PaymentMethodId,
} from '../types/africano';
import { formatCurrency, t } from '../data/i18n';
import {
  PAYMENT_PROVIDERS,
  executeSimulatedEscrowPayment,
} from '../services/paymentProviders';

interface CheckoutEscrowModalProps {
  listing: Listing | null;
  lang: Language;
  currency: CurrencyCode;
  walletCreditEgp: number;
  onClose: () => void;
  onOrderCreated: (order: Order, usedCreditEgp: number) => void;
}

export function CheckoutEscrowModal({
  listing,
  lang,
  currency,
  walletCreditEgp,
  onClose,
  onOrderCreated,
}: CheckoutEscrowModalProps) {
  const dict = t(lang);
  const [selectedProvider, setSelectedProvider] =
    useState<PaymentMethodId>('vodafone_cash');
  const [accountInput, setAccountInput] = useState('01012345678');
  const [applyCredit, setApplyCredit] = useState(walletCreditEgp > 0);
  const [submitting, setSubmitting] = useState(false);
  const [payError, setPayError] = useState('');

  if (!listing) return null;

  const escrowFeeEgp = Math.round(listing.priceEgp * 0.015);
  const maxCredit = Math.min(walletCreditEgp, listing.priceEgp);
  const usedCredit = applyCredit ? maxCredit : 0;
  const totalEgp = Math.max(0, listing.priceEgp + escrowFeeEgp - usedCredit);

  const activeConfig =
    PAYMENT_PROVIDERS.find((p) => p.id === selectedProvider) ?? PAYMENT_PROVIDERS[0];

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setPayError('');
    setSubmitting(true);
    try {
      const result = await executeSimulatedEscrowPayment(
        selectedProvider,
        totalEgp,
        accountInput
      );

      if (result.success) {
        const newOrder: Order = {
          id: `ORD-2026-${Math.floor(100 + Math.random() * 899)}`,
          listingId: listing.id,
          listingTitleAr: listing.titleAr,
          listingTitleEn: listing.titleEn,
          imageUrl: listing.imageUrl,
          sellerNameAr: listing.sellerNameAr,
          sellerNameEn: listing.sellerNameEn,
          amountEgp: listing.priceEgp,
          escrowFeeEgp,
          tradeInDiscountEgp: usedCredit,
          paymentMethod: selectedProvider,
          paymentRef: result.reference,
          status: 'inspection_window',
          inspectionEndsAt: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
          createdAt: new Date().toISOString(),
        };
        onOrderCreated(newOrder, usedCredit);
        onClose();
      } else {
        setPayError(
          lang === 'ar'
            ? 'لم تكتمل عملية الدفع — يرجى المحاولة مرة أخرى.'
            : 'Payment did not complete — please try again.'
        );
      }
    } catch (err) {
      setPayError(
        err instanceof Error
          ? err.message
          : lang === 'ar'
            ? 'حدث خطأ أثناء تنفيذ الدفع'
            : 'Payment failed'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#131A18] border border-neutral-200 dark:border-neutral-800 p-6 space-y-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#0B6E4F] dark:text-emerald-400 shrink-0" />
            <h3 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">
              {dict.escrowTitle}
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

        <div className="rounded-xl bg-[#0B6E4F]/5 dark:bg-emerald-950/30 border border-[#0B6E4F]/20 dark:border-emerald-800/40 p-4 space-y-2 text-xs text-neutral-700 dark:text-neutral-200 leading-relaxed">
          <p>{dict.escrowStep1}</p>
          <p>{dict.escrowStep2}</p>
          <p>{dict.escrowStep3}</p>
        </div>

        <form onSubmit={handleCheckout} className="space-y-4">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              {dict.choosePayment}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {PAYMENT_PROVIDERS.map((provider) => {
                const active = selectedProvider === provider.id;
                return (
                  <button
                    key={provider.id}
                    type="button"
                    onClick={() => setSelectedProvider(provider.id)}
                    className={`min-h-[56px] p-3 rounded-xl border text-start transition-colors ${
                      active
                        ? 'border-[#0B6E4F] bg-[#0B6E4F]/10 dark:bg-emerald-950/40'
                        : 'border-neutral-200 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800/60'
                    }`}
                  >
                    <p className="text-xs font-bold text-neutral-900 dark:text-neutral-100">
                      {lang === 'ar'
                        ? provider.nameAr
                        : lang === 'fr'
                          ? provider.nameFr
                          : provider.nameEn}
                    </p>
                    <p className="mt-0.5 text-[11px] text-neutral-500 dark:text-neutral-400">
                      {lang === 'ar'
                        ? provider.subtitleAr
                        : lang === 'fr'
                          ? provider.subtitleFr
                          : provider.subtitleEn}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              {dict.paymentNumberLabel}
            </label>
            <input
              type="text"
              value={accountInput}
              onChange={(e) => setAccountInput(e.target.value)}
              placeholder={
                lang === 'ar' ? activeConfig.placeholderAr : activeConfig.placeholderEn
              }
              className="w-full min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] px-3.5 text-sm font-mono-num"
              required
            />
          </div>

          {walletCreditEgp > 0 && (
            <label className="flex items-center justify-between gap-3 rounded-xl border border-[#F4B942]/50 bg-[#F4B942]/10 px-4 py-3 text-xs font-semibold cursor-pointer">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={applyCredit}
                  onChange={(e) => setApplyCredit(e.target.checked)}
                  className="accent-[#0B6E4F]"
                />
                <span>{dict.tradeInCreditLabel}</span>
              </div>
              <span className="font-mono-num text-[#0B6E4F] dark:text-emerald-400">
                -{formatCurrency(maxCredit, currency, lang)}
              </span>
            </label>
          )}

          <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 p-4 space-y-2 text-sm">
            <div className="flex items-center justify-between text-neutral-600 dark:text-neutral-400">
              <span>{dict.itemPrice}</span>
              <span className="font-mono-num font-semibold text-neutral-900 dark:text-neutral-100">
                {formatCurrency(listing.priceEgp, currency, lang)}
              </span>
            </div>
            <div className="flex items-center justify-between text-neutral-600 dark:text-neutral-400">
              <span>{dict.escrowFee}</span>
              <span className="font-mono-num">
                {formatCurrency(escrowFeeEgp, currency, lang)}
              </span>
            </div>
            {usedCredit > 0 && (
              <div className="flex items-center justify-between text-[#0B6E4F] dark:text-emerald-400">
                <span>{dict.tradeInCreditLabel}</span>
                <span className="font-mono-num font-semibold">
                  -{formatCurrency(usedCredit, currency, lang)}
                </span>
              </div>
            )}
            <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between font-bold text-neutral-900 dark:text-neutral-100">
              <span>{dict.totalDue}</span>
              <span className="font-mono-num text-base text-[#0B6E4F] dark:text-emerald-400">
                {formatCurrency(totalEgp, currency, lang)}
              </span>
            </div>
          </div>

          {payError && (
            <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/30 px-4 py-3 text-xs font-semibold text-rose-700 dark:text-rose-400">
              {payError}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[48px] rounded-xl bg-[#0B6E4F] hover:bg-[#095a40] disabled:opacity-70 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{dict.processingPay}</span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" />
                <span>{dict.confirmEscrowPay}</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
