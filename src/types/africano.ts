export type Language = 'ar' | 'en' | 'fr';

export type CurrencyCode = 'EGP' | 'NGN' | 'KES' | 'MAD';

export type UserRole = 'buyer' | 'seller' | 'technician' | 'admin';

export type Category =
  | 'all'
  | 'laptops'
  | 'storage'
  | 'ram'
  | 'cameras'
  | 'accessories';

export type Condition = 'new' | 'like_new' | 'used';

export type PassportSource = 'technician_verified' | 'seller_uploaded';

export type StolenCheckStatus = 'clean' | 'flagged';

export interface DevicePassport {
  passportId: string;
  serialNumber: string;
  stolenCheck: StolenCheckStatus;
  source: PassportSource;
  inspectorName?: string;
  inspectedAt: string;
  qrPayload: string;
  notesAr: string;
  notesEn: string;
  notesFr?: string;
  smartHealthPct?: number;
  powerOnHours?: number;
  reallocatedSectors?: number;
  readSpeedMbps?: number;
  batteryHealthPct?: number;
  batteryCycles?: number;
  memoryTestPassed?: boolean;
  frequencyMhz?: number;
  ramCapacityGb?: number;
  shutterCount?: number;
  sensorConditionAr?: string;
  sensorConditionEn?: string;
}

export interface ReviewItem {
  id: string;
  author: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Listing {
  id: string;
  titleAr: string;
  titleEn: string;
  titleFr?: string;
  brand: string;
  category: Exclude<Category, 'all'>;
  condition: Condition;
  priceEgp: number;
  marketAvgEgp: number;
  cityAr: string;
  cityEn: string;
  imageUrl: string;
  specsAr: string[];
  specsEn: string[];
  sellerId: string;
  sellerNameAr: string;
  sellerNameEn: string;
  sellerVerifiedShop: boolean;
  sellerRating: number;
  sellerSalesCount: number;
  passport: DevicePassport;
  reviews?: ReviewItem[];
  approved?: boolean;
  createdAt: string;
}

export type PaymentMethodId =
  | 'vodafone_cash'
  | 'instapay'
  | 'fawry'
  | 'cod'
  | 'mpesa'
  | 'mtn_momo'
  | 'pi_pay';

export type EscrowStatus =
  | 'held_in_escrow'
  | 'inspection_window'
  | 'released'
  | 'disputed'
  | 'refunded';

export interface Order {
  id: string;
  listingId: string;
  listingTitleAr: string;
  listingTitleEn: string;
  imageUrl: string;
  sellerNameAr: string;
  sellerNameEn: string;
  amountEgp: number;
  escrowFeeEgp: number;
  tradeInDiscountEgp?: number;
  paymentMethod: PaymentMethodId;
  paymentRef: string;
  status: EscrowStatus;
  inspectionEndsAt: string;
  createdAt: string;
  disputeReason?: string;
  disputeEvidence?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'buyer' | 'seller';
  text: string;
  timestamp: string;
}

export interface ChatThread {
  listingId: string;
  listingTitleAr: string;
  listingTitleEn: string;
  sellerNameAr: string;
  sellerNameEn: string;
  messages: ChatMessage[];
}

export interface UserProfile {
  email: string;
  phone?: string;
  name: string;
  role: UserRole;
  city: string;
  verified: boolean;
}

export interface CompatibilityModel {
  id: string;
  brand: string;
  modelName: string;
  ramType: string;
  maxRamGb: number;
  ramSlots: number;
  ssdTypes: string[];
  notesAr: string;
  notesEn: string;
}

export interface CertifiedTechnician {
  id: string;
  nameAr: string;
  nameEn: string;
  cityAr: string;
  cityEn: string;
  specialtyAr: string;
  specialtyEn: string;
  rating: number;
  completedJobs: number;
  feeEgp: number;
}

export interface TechnicianBooking {
  id: string;
  technicianId: string;
  technicianName: string;
  deviceModel: string;
  serviceType: string;
  dateSlot: string;
  feeEgp: number;
  status: 'scheduled' | 'completed';
}

export interface RecyclingHub {
  id: string;
  nameAr: string;
  nameEn: string;
  country: 'EG' | 'NG' | 'KE' | 'MA';
  cityAr: string;
  cityEn: string;
  address: string;
  hours: string;
  xPct: number;
  yPct: number;
}

export interface ListingReport {
  id: string;
  listingId: string;
  listingTitle: string;
  reason: string;
  createdAt: string;
  status: 'open' | 'resolved';
}
