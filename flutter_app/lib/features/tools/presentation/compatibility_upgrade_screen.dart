import 'package:flutter/material.dart';
import '../../../core/theme/app_theme.dart';

class CompatibilityUpgradeScreen extends StatefulWidget {
  final String lang;
  const CompatibilityUpgradeScreen({super.key, required this.lang});

  @override
  State<CompatibilityUpgradeScreen> createState() =>
      _CompatibilityUpgradeScreenState();
}

class _CompatibilityUpgradeScreenState
    extends State<CompatibilityUpgradeScreen> {
  String _selectedModel = 'Lenovo ThinkPad T480 / T490';
  String _complaint = 'both';

  final Map<String, Map<String, String>> _db = const {
    'Lenovo ThinkPad T480 / T490': {
      'ram': 'DDR4 SO-DIMM 2400/2666MHz (Max 64GB, 2 slots)',
      'ssd': 'M.2 NVMe PCIe Gen3 + 2.5" SATA III',
    },
    'Dell Latitude 5420 / 7420': {
      'ram': 'DDR4 SO-DIMM 3200MHz (Max 64GB)',
      'ssd': 'M.2 NVMe PCIe Gen4 x4 (2280)',
    },
    'HP EliteBook 840 G7 / G8': {
      'ram': 'DDR4 SO-DIMM 3200MHz (Max 64GB)',
      'ssd': 'M.2 NVMe PCIe Gen3/Gen4 (2280)',
    },
  };

  @override
  Widget build(BuildContext context) {
    final ar = widget.lang == 'ar';
    final info = _db[_selectedModel]!;
    final bundleCost = _complaint == 'slow'
        ? 2100
        : _complaint == 'low_storage'
            ? 2850
            : 4650;
    final savings = 34000 - bundleCost;

    return Scaffold(
      appBar: AppBar(
        title: Text(ar ? 'فاحص التوافق والترقية' : 'Compatibility & Upgrade'),
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          DropdownButtonFormField<String>(
            value: _selectedModel,
            decoration: InputDecoration(
              labelText: ar ? 'اختر موديل اللاب توب' : 'Select Laptop Model',
              border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
            ),
            items: _db.keys
                .map((k) => DropdownMenuItem(value: k, child: Text(k)))
                .toList(),
            onChanged: (val) {
              if (val != null) setState(() => _selectedModel = val);
            },
          ),
          const SizedBox(height: 14),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('RAM: ${info['ram']}',
                      style: const TextStyle(fontWeight: FontWeight.bold)),
                  const SizedBox(height: 6),
                  Text('SSD: ${info['ssd']}'),
                ],
              ),
            ),
          ),
          const SizedBox(height: 16),
          SegmentedButton<String>(
            segments: [
              ButtonSegment(value: 'slow', label: Text(ar ? 'بطء' : 'Slow')),
              ButtonSegment(
                  value: 'low_storage', label: Text(ar ? 'مساحة' : 'Storage')),
              ButtonSegment(value: 'both', label: Text(ar ? 'شاملة' : 'Bundle')),
            ],
            selected: {_complaint},
            onSelectionChanged: (val) => setState(() => _complaint = val.first),
          ),
          const SizedBox(height: 16),
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: AfricanoColors.primaryGreen.withValues(alpha: 0.08),
              borderRadius: BorderRadius.circular(14),
            ),
            child: Text(
              ar
                  ? 'تكلفة الترقية: $bundleCost ج.م — توفر $savings ج.م مقارنة بشراء جهاز جديد!'
                  : 'Upgrade bundle: $bundleCost EGP — Save $savings EGP vs buying new!',
              style: const TextStyle(fontWeight: FontWeight.bold),
            ),
          ),
        ],
      ),
    );
  }
}
