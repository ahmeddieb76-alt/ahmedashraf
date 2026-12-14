import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../features/marketplace/domain/listing_model.dart';

const List<String> stolenSerialRegistry = [
  'SN-STOLEN-9981',
  'PF3X-STOLEN-004',
  'C02Z-REPORTED-77',
];

final List<ListingItem> initialMockListings = [
  const ListingItem(
    id: 'lst-101',
    titleAr: 'لينوفو ثينك باد X1 كاربون Gen 10',
    titleEn: 'Lenovo ThinkPad X1 Carbon Gen 10',
    brand: 'Lenovo',
    category: DeviceCategory.laptops,
    condition: DeviceCondition.likeNew,
    priceEgp: 31500,
    marketAvgEgp: 35000,
    cityAr: 'مدينة نصر، القاهرة',
    cityEn: 'Nasr City, Cairo',
    sellerName: 'NileTech Certified Store',
    sellerRating: 4.9,
    passport: DevicePassport(
      passportId: 'AF-PASS-101',
      serialNumber: 'PF4A-8821-X1C10',
      isStolenClean: true,
      source: PassportSource.technicianVerified,
      inspectorName: 'Eng. Karim Tarek (#04)',
      inspectedAt: '2026-12-10',
      qrPayload: 'https://africanoshop.africa/passport/AF-PASS-101',
      batteryHealthPct: 94,
      batteryCycles: 68,
      memoryTestPassed: true,
      smartHealthPct: 99,
      powerOnHours: 310,
    ),
  ),
  const ListingItem(
    id: 'lst-102',
    titleAr: 'كاميرا سوني Alpha A7 IV + عدسة 50mm',
    titleEn: 'Sony Alpha A7 IV + 50mm f/1.8 Lens',
    brand: 'Sony',
    category: DeviceCategory.cameras,
    condition: DeviceCondition.likeNew,
    priceEgp: 74000,
    marketAvgEgp: 76500,
    cityAr: 'الدقي، الجيزة',
    cityEn: 'Dokki, Giza',
    sellerName: 'Expo Camera Studio',
    sellerRating: 4.8,
    passport: DevicePassport(
      passportId: 'AF-PASS-102',
      serialNumber: 'SN-A7M4-391042',
      isStolenClean: true,
      source: PassportSource.technicianVerified,
      inspectorName: 'Eng. Omar El-Shazly (#09)',
      inspectedAt: '2026-12-11',
      qrPayload: 'https://africanoshop.africa/passport/AF-PASS-102',
      shutterCount: 8420,
    ),
  ),
  const ListingItem(
    id: 'lst-103',
    titleAr: 'هارد كورسير MP600 PRO 2TB NVMe Gen4',
    titleEn: 'Corsair MP600 PRO 2TB NVMe Gen4 SSD',
    brand: 'Corsair',
    category: DeviceCategory.storage,
    condition: DeviceCondition.used,
    priceEgp: 5400,
    marketAvgEgp: 6200,
    cityAr: 'سموحة، الإسكندرية',
    cityEn: 'Smouha, Alexandria',
    sellerName: 'Alex Hardware Pro',
    sellerRating: 4.9,
    passport: DevicePassport(
      passportId: 'AF-PASS-103',
      serialNumber: 'COR-2TB-774129',
      isStolenClean: true,
      source: PassportSource.technicianVerified,
      inspectorName: 'Eng. Karim Tarek (#04)',
      inspectedAt: '2026-12-12',
      qrPayload: 'https://africanoshop.africa/passport/AF-PASS-103',
      smartHealthPct: 98,
      powerOnHours: 412,
      reallocatedSectors: 0,
    ),
  ),
];

final localeProvider = StateProvider<String>((ref) => 'ar');

final listingsProvider = StateNotifierProvider<ListingsNotifier, List<ListingItem>>(
  (ref) => ListingsNotifier(),
);

class ListingsNotifier extends StateNotifier<List<ListingItem>> {
  ListingsNotifier() : super(initialMockListings);

  void addListing(ListingItem item) {
    state = [item, ...state];
  }
}
