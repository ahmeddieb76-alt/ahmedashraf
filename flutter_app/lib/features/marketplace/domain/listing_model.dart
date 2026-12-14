enum DeviceCategory { laptops, storage, ram, cameras, accessories }

enum DeviceCondition { brandNew, likeNew, used }

enum PassportSource { technicianVerified, sellerUploaded }

class DevicePassport {
  final String passportId;
  final String serialNumber;
  final bool isStolenClean;
  final PassportSource source;
  final String? inspectorName;
  final String inspectedAt;
  final String qrPayload;
  final int? smartHealthPct;
  final int? powerOnHours;
  final int? reallocatedSectors;
  final int? batteryHealthPct;
  final int? batteryCycles;
  final bool? memoryTestPassed;
  final int? shutterCount;

  const DevicePassport({
    required this.passportId,
    required this.serialNumber,
    required this.isStolenClean,
    required this.source,
    this.inspectorName,
    required this.inspectedAt,
    required this.qrPayload,
    this.smartHealthPct,
    this.powerOnHours,
    this.reallocatedSectors,
    this.batteryHealthPct,
    this.batteryCycles,
    this.memoryTestPassed,
    this.shutterCount,
  });
}

class ListingItem {
  final String id;
  final String titleAr;
  final String titleEn;
  final String brand;
  final DeviceCategory category;
  final DeviceCondition condition;
  final int priceEgp;
  final int marketAvgEgp;
  final String cityAr;
  final String cityEn;
  final String sellerName;
  final double sellerRating;
  final DevicePassport passport;

  const ListingItem({
    required this.id,
    required this.titleAr,
    required this.titleEn,
    required this.brand,
    required this.category,
    required this.condition,
    required this.priceEgp,
    required this.marketAvgEgp,
    required this.cityAr,
    required this.cityEn,
    required this.sellerName,
    required this.sellerRating,
    required this.passport,
  });
}
