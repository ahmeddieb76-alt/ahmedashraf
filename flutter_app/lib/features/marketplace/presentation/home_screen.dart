import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/theme/app_theme.dart';
import '../../../data/mock_data.dart';
import '../../escrow/presentation/escrow_checkout_screen.dart';
import '../../passport/presentation/device_passport_widget.dart';
import '../../seller/presentation/seller_dashboard_screen.dart';
import '../domain/listing_model.dart';

class HomeScreen extends ConsumerStatefulWidget {
  const HomeScreen({super.key});

  @override
  ConsumerState<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends ConsumerState<HomeScreen> {
  DeviceCategory? _selectedCategory;
  String _search = '';

  @override
  Widget build(BuildContext context) {
    final lang = ref.watch(localeProvider);
    final listings = ref.watch(listingsProvider);
    final ar = lang == 'ar';

    final filtered = listings.where((item) {
      if (_selectedCategory != null && item.category != _selectedCategory) {
        return false;
      }
      if (_search.trim().isNotEmpty) {
        final q = _search.toLowerCase();
        return item.titleAr.toLowerCase().contains(q) ||
            item.titleEn.toLowerCase().contains(q) ||
            item.brand.toLowerCase().contains(q);
      }
      return true;
    }).toList()
      ..sort((a, b) {
        final aRank = a.passport.source == PassportSource.technicianVerified ? 1 : 0;
        final bRank = b.passport.source == PassportSource.technicianVerified ? 1 : 0;
        return bRank.compareTo(aRank);
      });

    return Scaffold(
      appBar: AppBar(
        title: Text(ar ? 'أفريكانو شوب' : 'Africano Shop'),
        actions: [
          TextButton(
            onPressed: () {
              ref.read(localeProvider.notifier).state = ar ? 'en' : 'ar';
            },
            child: Text(ar ? 'EN' : 'عربي'),
          ),
          IconButton(
            icon: const Icon(Icons.add_box_outlined),
            onPressed: () {
              Navigator.of(context).push(
                MaterialPageRoute(
                  builder: (_) => const SellerDashboardScreen(),
                ),
              );
            },
          ),
        ],
      ),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.all(16),
            child: TextField(
              onChanged: (val) => setState(() => _search = val),
              decoration: InputDecoration(
                prefixIcon: const Icon(Icons.search),
                hintText: ar
                    ? 'ابحث عن لاب توب، SSD، رامات، كاميرا...'
                    : 'Search laptops, SSD, RAM, cameras...',
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(14),
                ),
              ),
            ),
          ),
          SizedBox(
            height: 44,
            child: ListView(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(horizontal: 16),
              children: [
                _CatBtn(
                  label: ar ? 'الكل' : 'All',
                  active: _selectedCategory == null,
                  onTap: () => setState(() => _selectedCategory = null),
                ),
                ...DeviceCategory.values.map(
                  (cat) => _CatBtn(
                    label: cat.name.toUpperCase(),
                    active: _selectedCategory == cat,
                    onTap: () => setState(() => _selectedCategory = cat),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 12),
          Expanded(
            child: ListView.separated(
              padding: const EdgeInsets.all(16),
              itemCount: filtered.length,
              separatorBuilder: (_, __) => const SizedBox(height: 12),
              itemBuilder: (context, index) {
                final item = filtered[index];
                return InkWell(
                  borderRadius: BorderRadius.circular(16),
                  onTap: () {
                    showModalBottomSheet(
                      context: context,
                      isScrollControlled: true,
                      builder: (_) => DraggableScrollableSheet(
                        expand: false,
                        initialChildSize: 0.85,
                        builder: (_, ctrl) => ListView(
                          controller: ctrl,
                          padding: const EdgeInsets.all(16),
                          children: [
                            Text(
                              ar ? item.titleAr : item.titleEn,
                              style: const TextStyle(
                                fontSize: 18,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                            const SizedBox(height: 8),
                            Text(
                              '${item.priceEgp} EGP',
                              style: const TextStyle(
                                fontSize: 20,
                                fontWeight: FontWeight.w800,
                                color: AfricanoColors.primaryGreen,
                              ),
                            ),
                            const SizedBox(height: 16),
                            DevicePassportWidget(
                              passport: item.passport,
                              lang: lang,
                            ),
                            const SizedBox(height: 16),
                            SizedBox(
                              height: 50,
                              child: FilledButton(
                                style: FilledButton.styleFrom(
                                  backgroundColor: AfricanoColors.primaryGreen,
                                ),
                                onPressed: () {
                                  Navigator.of(context).pop();
                                  Navigator.of(context).push(
                                    MaterialPageRoute(
                                      builder: (_) => EscrowCheckoutScreen(
                                        listing: item,
                                        lang: lang,
                                      ),
                                    ),
                                  );
                                },
                                child: Text(
                                  ar
                                      ? 'شراء بحماية الضمان المالي'
                                      : 'Buy with 48h Escrow Protection',
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    );
                  },
                  child: Card(
                    child: Padding(
                      padding: const EdgeInsets.all(14),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            ar ? item.titleAr : item.titleEn,
                            style: const TextStyle(
                              fontSize: 15,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                          const SizedBox(height: 6),
                          Text(
                            '${item.priceEgp} EGP · ${ar ? item.cityAr : item.cityEn}',
                            style: const TextStyle(
                              fontWeight: FontWeight.w700,
                              color: AfricanoColors.primaryGreen,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}

class _CatBtn extends StatelessWidget {
  final String label;
  final bool active;
  final VoidCallback onTap;

  const _CatBtn({
    required this.label,
    required this.active,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(right: 8),
      child: ChoiceChip(
        label: Text(label),
        selected: active,
        onSelected: (_) => onTap(),
      ),
    );
  }
}
