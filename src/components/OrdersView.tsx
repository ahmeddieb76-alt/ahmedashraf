import { useState } from 'react';
import { ShieldCheck, Clock, CheckCircle2, AlertTriangle } from 'lucide-react';
import { Language, Order } from '../types/africano';
import { t } from '../data/i18n';
import { getProviderLabel } from '../services/paymentProviders';

interface OrdersViewProps {
  orders: Order[];
  lang: Language;
  onReleaseOrder: (orderId: string) => void;
  onDisputeOrder: (orderId: string, reason: string, evidence: string) => void;
}

export function OrdersView({
  orders,
  lang,
  onReleaseOrder,
  onDisputeOrder,
}: OrdersViewProps) {
  const dict = t(lang);
  const [disputingId, setDisputingId] = useState<string | null>(null);
  const [reason, setReason] = useState('');
  const [evidence, setEvidence] = useState('');

  if (orders.length === 0) {
    return (
      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131A18] p-12 text-center space-y-2">
        <ShieldCheck className="w-10 h-10 text-[#0B6E4F] dark:text-emerald-400 mx-auto" />
        <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
          {dict.ordersEmpty}
        </h3>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 max-w-md mx-auto">
          {dict.ordersEmptyDesc}
        </p>
      </div>
    );
  }

  const handleSubmitDispute = (e: React.FormEvent, orderId: string) => {
    e.preventDefault();
    if (!reason.trim()) return;
    onDisputeOrder(orderId, reason.trim(), evidence.trim());
    setDisputingId(null);
    setReason('');
    setEvidence('');
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-neutral-900 dark:text-neutral-100">
        {dict.ordersTitle}
      </h2>

      <div className="space-y-4">
        {orders.map((order) => {
          const hoursLeft = Math.max(
            0,
            Math.round(
              (new Date(order.inspectionEndsAt).getTime() - Date.now()) /
                (1000 * 60 * 60)
            )
          );

          const statusMeta = {
            held_in_escrow: {
              label: dict.statusHeld,
              color: 'text-amber-700 dark:text-[#F4B942]',
              Icon: Clock,
            },
            inspection_window: {
              label: `${dict.statusInspection} (${hoursLeft}h)`,
              color: 'text-[#0B6E4F] dark:text-emerald-400',
              Icon: Clock,
            },
            released: {
              label: dict.statusReleased,
              color: 'text-[#0B6E4F] dark:text-emerald-400',
              Icon: CheckCircle2,
            },
            disputed: {
              label: dict.statusDisputed,
              color: 'text-rose-700 dark:text-rose-400',
              Icon: AlertTriangle,
            },
            refunded: {
              label: dict.statusRefunded,
              color: 'text-neutral-700 dark:text-neutral-300',
              Icon: CheckCircle2,
            },
          }[order.status];

          const StatusIcon = statusMeta.Icon;

          return (
            <div
              key={order.id}
              className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131A18] p-5 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <img
                    src={order.imageUrl}
                    alt={lang === 'ar' ? order.listingTitleAr : order.listingTitleEn}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-xl object-cover bg-neutral-100 dark:bg-neutral-800 shrink-0"
                  />
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                      <span className="font-mono-num font-semibold text-neutral-800 dark:text-neutral-200">
                        {order.id}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{getProviderLabel(order.paymentMethod, lang)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num">{order.paymentRef}</span>
                    </div>
                    <h3 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
                      {lang === 'ar' ? order.listingTitleAr : order.listingTitleEn}
                    </h3>
                    <div className={`flex items-center gap-1.5 text-xs font-semibold ${statusMeta.color}`}>
                      <StatusIcon className="w-4 h-4 shrink-0" />
                      <span>{statusMeta.label}</span>
                    </div>
                  </div>
                </div>

                <div className="text-start sm:text-end shrink-0">
                  <p className="text-lg font-bold font-mono-num text-neutral-900 dark:text-neutral-100">
                    {(order.amountEgp + order.escrowFeeEgp).toLocaleString()} {dict.egp}
                  </p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {lang === 'ar' ? order.sellerNameAr : order.sellerNameEn}
                  </p>
                </div>
              </div>

              {order.status === 'disputed' && order.disputeReason && (
                <div className="rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 p-3.5 text-xs space-y-1 text-rose-800 dark:text-rose-300">
                  <p className="font-bold">{order.disputeReason}</p>
                  {order.disputeEvidence && <p>{order.disputeEvidence}</p>}
                </div>
              )}

              {(order.status === 'inspection_window' ||
                order.status === 'held_in_escrow') && (
                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-neutral-100 dark:border-neutral-800">
                  <button
                    type="button"
                    onClick={() => onReleaseOrder(order.id)}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0B6E4F] hover:bg-[#095a40] text-white text-xs font-semibold transition-colors"
                  >
                    {dict.confirmReleaseBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDisputingId(disputingId === order.id ? null : order.id)
                    }
                    className="min-h-[44px] px-4 py-2 rounded-xl border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-400 text-xs font-semibold hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                  >
                    {dict.openDisputeBtn}
                  </button>
                </div>
              )}

              {disputingId === order.id && (
                <form
                  onSubmit={(e) => handleSubmitDispute(e, order.id)}
                  className="pt-3 border-t border-neutral-100 dark:border-neutral-800 space-y-3"
                >
                  <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder={dict.disputeReasonPlaceholder}
                    rows={2}
                    className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] p-3 text-xs text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-rose-500"
                    required
                  />
                  <input
                    type="text"
                    value={evidence}
                    onChange={(e) => setEvidence(e.target.value)}
                    placeholder={dict.disputeEvidencePlaceholder}
                    className="w-full min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] px-3 text-xs text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-rose-500"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      className="min-h-[44px] px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
                    >
                      {dict.submitDispute}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDisputingId(null)}
                      className="min-h-[44px] px-4 rounded-xl border border-neutral-200 dark:border-neutral-700 text-xs font-semibold"
                    >
                      {dict.cancel}
                    </button>
                  </div>
                </form>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
