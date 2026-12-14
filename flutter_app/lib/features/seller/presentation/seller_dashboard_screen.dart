import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/theme/app_theme.dart';
import '../../../data/mock_data.dart';
import '../../marketplace/domain/listing_model.dart';

class SellerDashboardScreen extends ConsumerStatefulWidget {
  const SellerDashboardScreen({super.key});

  @override
  ConsumerState<SellerDashboardScreen> createState() =>
      _SellerDashboardScreenState();
}

class _SellerDashboardScreenState extends ConsumerState<SellerDashboardScreen> {
  final _titleArCtrl = TextEditingController();
  final _titleEnCtrl = TextEditingController();
  final _serialCtrl = TextEditingController(text: 'AF-SN-77120');
  final _priceCtrl = TextEditingController(text: '26000');

  @override
  void dispose() {
    _titleArCtrl.dispose();
    _titleEnCtrl.dispose();
    _serialCtrl.dispose();
    _priceCtrl.dispose();
    super.dispose();
  }

  void _publish() {
    final serial = _serialCtrl.text.trim().toUpperCase();
    if (stolenSerialRegistry.contains(serial)) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Alert: Serial is flagged in stolen-device registry!'),
        ),
      );
      return;
    }

    final id = DateTime.now().millisecondsSinceEpoch % 1000;
    ref.read(listingsProvider.notifier).addListing(
          ListingItem(
            id: 'lst-$id',
            titleAr: _titleArCtrl.text.trim().isEmpty
                ? 'جهاز إلكتروني موثق'
                : _titleArCtrl.text.trim(),
            titleEn: _titleEnCtrl.text.trim().isEmpty
                ? 'Verified Electronics Device'
                : _titleEnCtrl.text.trim(),
            brand: 'Africano Partner',
            category: DeviceCategory.laptops,
            condition: DeviceCondition.likeNew,
            priceEgp: int.tryParse(_priceCtrl.text.trim()) ?? 26000,
            marketAvgEgp: 28000,
            cityAr: 'القاهرة',
            cityEn: 'Cairo',
            sellerName: 'Verified Seller',
            sellerRating: 4.9,
            passport: DevicePassport(
              passportId: 'AF-PASS-$id',
              serialNumber: serial,
              isStolenClean: true,
              source: PassportSource.sellerUploaded,
              inspectedAt: '2026-12-14',
              qrPayload: 'https://africanoshop.africa/passport/AF-PASS-$id',
              batteryHealthPct: 92,
              batteryCycles: 70,
            ),
          ),
        );
    Navigator.of(context).pop();
  }

  @override
  Widget build(BuildContext context) {
    final lang = ref.watch(localeProvider);
    final ar = lang == 'ar';

    return Scaffold(
      appBar: AppBar(
        title: Text(ar ? 'لوحة البائع وإصدار QR' : 'Seller Dashboard & Passport'),
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          TextField(
            controller: _titleArCtrl,
            decoration: InputDecoration(
              labelText: ar ? 'اسم الجهاز بالعربية' : 'Device Title (AR)',
              border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
            ),
          ),
          const SizedBox(height: 12),
          TextField(
            controller: _titleEnCtrl,
            decoration: InputDecoration(
              labelText: ar ? 'اسم الجهاز بالإنجليزية' : 'Device Title (EN)',
              border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
            ),
          ),
          const SizedBox(height: 12),
          TextField(
            controller: _serialCtrl,
            decoration: InputDecoration(
              labelText: ar ? 'السيريال (Serial / IMEI)' : 'Serial / IMEI',
              border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
            ),
          ),
          const SizedBox(height: 12),
          TextField(
            controller: _priceCtrl,
            keyboardType: TextInputType.number,
            decoration: InputDecoration(
              labelText: ar ? 'السعر (ج.م)' : 'Price (EGP)',
              border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
            ),
          ),
          const SizedBox(height: 20),
          SizedBox(
            height: 50,
            child: FilledButton(
              style: FilledButton.styleFrom(
                backgroundColor: AfricanoColors.primaryGreen,
              ),
              onPressed: _publish,
              child: Text(
                ar ? 'نشر وإصدار جواز السفر QR' : 'Publish & Generate QR Passport',
              ),
            ),
          ),
        ],
      ),
    );
  }
}
