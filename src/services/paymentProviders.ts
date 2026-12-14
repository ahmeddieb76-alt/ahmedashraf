import { Language, PaymentMethodId } from '../types/africano';
import { createPiEscrowPayment, isPiBrowserAvailable } from './piNetwork';

export interface PaymentProviderConfig {
  id: PaymentMethodId;
  nameAr: string;
  nameEn: string;
  nameFr: string;
  subtitleAr: string;
  subtitleEn: string;
  subtitleFr: string;
  placeholderAr: string;
  placeholderEn: string;
  region: 'EG' | 'AFRICA' | 'GLOBAL';
  supportsEscrow: boolean;
}

export interface PaymentResult {
  success: boolean;
  reference: string;
  providerId: PaymentMethodId;
}

/**
 * Pluggable payment layer designed for Egypt launch (Vodafone Cash, InstaPay,
 * Fawry, COD) plus Africa Mobile Money (M-Pesa, MTN) and Developer Pay / Pi Wallet readiness.
 */
export const PAYMENT_PROVIDERS: PaymentProviderConfig[] = [
  {
    id: 'vodafone_cash',
    nameAr: 'فودافون كاش',
    nameEn: 'Vodafone Cash',
    nameFr: 'Vodafone Cash',
    subtitleAr: 'حجز فوري من محفظة الهاتف في حساب الضمان',
    subtitleEn: 'Instant mobile wallet hold into Escrow vault',
    subtitleFr: 'Blocage instantané depuis portefeuille mobile',
    placeholderAr: '010XXXXXXXX',
    placeholderEn: '010XXXXXXXX',
    region: 'EG',
    supportsEscrow: true,
  },
  {
    id: 'instapay',
    nameAr: 'إنستاباي (InstaPay)',
    nameEn: 'InstaPay Egypt',
    nameFr: 'InstaPay Égypte',
    subtitleAr: 'تحويل لحظي برقم الهاتف أو عنوان IPA',
    subtitleEn: 'Instant bank-to-escrow via IPA or mobile',
    subtitleFr: 'Virement bancaire instantané vers séquestre',
    placeholderAr: 'username@instapay أو 01XXXXXXXXX',
    placeholderEn: 'username@instapay or 01XXXXXXXXX',
    region: 'EG',
    supportsEscrow: true,
  },
  {
    id: 'fawry',
    nameAr: 'فوري (Fawry Pay)',
    nameEn: 'Fawry Pay',
    nameFr: 'Fawry Pay',
    subtitleAr: 'دفع بكود مرجعي لدى أقرب ماكينة فوري',
    subtitleEn: 'Pay via reference code at any Fawry outlet',
    subtitleFr: 'Payer par code de référence Fawry',
    placeholderAr: 'رقم الموبايل لاستلام كود فوري',
    placeholderEn: 'Mobile number for Fawry code',
    region: 'EG',
    supportsEscrow: true,
  },
  {
    id: 'cod',
    nameAr: 'الدفع عند الاستلام (مع فحص ٤٨ ساعة)',
    nameEn: 'Cash on Delivery (48h Inspection)',
    nameFr: 'Paiement à la livraison (48h)',
    subtitleAr: 'ادفع للمندوب عند المعاينة وتوثيق الاستلام',
    subtitleEn: 'Pay courier on delivery with recorded inspection',
    subtitleFr: 'Paiement au livreur avec inspection',
    placeholderAr: 'العنوان التفصيلي للتسليم',
    placeholderEn: 'Delivery street address',
    region: 'EG',
    supportsEscrow: true,
  },
  {
    id: 'mpesa',
    nameAr: 'إم-بيسا (M-Pesa — كينيا/أفريقيا)',
    nameEn: 'M-Pesa Mobile Money (KES)',
    nameFr: 'M-Pesa Mobile Money',
    subtitleAr: 'دفع أفريقي عبر الهاتف (جاهز للتوسع)',
    subtitleEn: 'Pan-African mobile money rail (expansion plug-in)',
    subtitleFr: 'Paiement mobile africain (extension)',
    placeholderAr: '+254 7XX XXX XXX',
    placeholderEn: '+254 7XX XXX XXX',
    region: 'AFRICA',
    supportsEscrow: true,
  },
  {
    id: 'mtn_momo',
    nameAr: 'MTN موبايل موني (نيجيريا/أفريقيا)',
    nameEn: 'MTN MoMo (NGN / Pan-Africa)',
    nameFr: 'MTN MoMo',
    subtitleAr: 'محفظة MTN للتحويل الفوري للضمان',
    subtitleEn: 'MTN Mobile Money escrow settlement',
    subtitleFr: 'Règlement séquestre MTN MoMo',
    placeholderAr: '+234 80X XXX XXXX',
    placeholderEn: '+234 80X XXX XXXX',
    region: 'AFRICA',
    supportsEscrow: true,
  },
  {
    id: 'pi_pay',
    nameAr: 'بوابة الدفع / Pi Developer Pay (جاهزة للربط)',
    nameEn: 'Developer Pay / Pi Domain Checkout',
    nameFr: 'Portail Développeur / Pi Pay',
    subtitleAr: 'محاكاة الدفع عبر بوابة المطورين ودومين الدفع',
    subtitleEn: 'Connects to /api/escrow/webhook & custom Pay domain',
    subtitleFr: 'Connecté au webhook /api/escrow/webhook',
    placeholderAr: '@username أو Pay Wallet ID',
    placeholderEn: '@username or Pay Wallet ID',
    region: 'GLOBAL',
    supportsEscrow: true,
  },
];

export async function executeSimulatedEscrowPayment(
  providerId: PaymentMethodId,
  amountEgp: number,
  _accountInput: string
): Promise<PaymentResult> {
  if (providerId === 'pi_pay' && isPiBrowserAvailable()) {
    // Convert EGP to Pi reference amount (minimum 0.01 Pi)
    const amountPi = Math.max(0.01, Number((amountEgp / 1500).toFixed(2)));
    const piRes = await createPiEscrowPayment({
      amountPi,
      memo: `Africano Shop Escrow (${amountEgp} EGP)`,
      metadata: { amountEgp, escrow: true },
      sandbox: true,
    });
    return {
      success: true,
      reference: `PI-${piRes.txid.slice(0, 8).toUpperCase()}`,
      providerId,
    };
  }

  const prefixMap: Record<PaymentMethodId, string> = {
    vodafone_cash: 'VFC',
    instapay: 'IPA',
    fawry: 'FWR',
    cod: 'COD',
    mpesa: 'MPS',
    mtn_momo: 'MTN',
    pi_pay: 'PI',
  };
  const randomCode = Math.floor(100000 + Math.random() * 900000);
  const reference = `${prefixMap[providerId]}-${randomCode}`;

  try {
    await fetch('/api/escrow/webhook', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: providerId,
        reference,
        status: 'held_in_escrow',
        amount: amountEgp,
      }),
    });
  } catch {
    // Offline fallback continues cleanly
  }

  return {
    success: true,
    reference,
    providerId,
  };
}

export function getProviderLabel(id: PaymentMethodId, lang: Language): string {
  const found = PAYMENT_PROVIDERS.find((p) => p.id === id);
  if (!found) return id;
  if (lang === 'ar') return found.nameAr;
  if (lang === 'fr') return found.nameFr;
  return found.nameEn;
}
