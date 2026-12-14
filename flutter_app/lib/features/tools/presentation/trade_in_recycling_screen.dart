import 'package:flutter/material.dart';
import '../../../core/theme/app_theme.dart';

class TradeInRecyclingScreen extends StatefulWidget {
  final String lang;
  const TradeInRecyclingScreen({super.key, required this.lang});

  @override
  State<TradeInRecyclingScreen> createState() => _TradeInRecyclingScreenState();
}

class _TradeInRecyclingScreenState extends State<TradeInRecyclingScreen> {
  String _category = 'laptop';
  int _points = 350;

  int get _estimate => switch (_category) {
        'laptop' => 11500,
        'camera' => 18000,
        'storage' => 1600,
        _ => 1100,
      };

  @override
  Widget build(BuildContext context) {
    final ar = widget.lang == 'ar';
    return Scaffold(
      appBar: AppBar(
        title: Text(ar ? 'الاستبدال وتدوير الإلكترونيات' : 'Trade-In & E-Waste'),
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          DropdownButtonFormField<String>(
            value: _category,
            decoration: InputDecoration(
              labelText: ar ? 'نوع الجهاز القديم' : 'Old Device Type',
              border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
            ),
            items: const [
              DropdownMenuItem(value: 'laptop', child: Text('Laptop')),
              DropdownMenuItem(value: 'camera', child: Text('Camera')),
              DropdownMenuItem(value: 'storage', child: Text('HDD / SSD')),
              DropdownMenuItem(value: 'ram', child: Text('RAM')),
            ],
            onChanged: (v) {
              if (v != null) setState(() => _category = v);
            },
          ),
          const SizedBox(height: 16),
          Text(
            ar
                ? 'رصيد الاستبدال المقدر: $_estimate ج.م'
                : 'Estimated Trade-In Credit: $_estimate EGP',
            style: const TextStyle(
              fontSize: 18,
              fontWeight: FontWeight.bold,
              color: AfricanoColors.primaryGreen,
            ),
          ),
          const SizedBox(height: 24),
          ListTile(
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(12),
              side: BorderSide(color: Theme.of(context).dividerColor),
            ),
            leading: const Icon(Icons.recycling, color: AfricanoColors.primaryGreen),
            title: Text(ar ? 'نقاط التدوير البيئي: $_points' : 'E-Waste Points: $_points'),
            subtitle: const Text('Cairo · Alexandria · Lagos · Nairobi · Casablanca'),
            trailing: FilledButton(
              style: FilledButton.styleFrom(
                backgroundColor: AfricanoColors.primaryGreen,
              ),
              onPressed: () => setState(() => _points += 250),
              child: Text(ar ? '+250 نقطة' : '+250 pts'),
            ),
          ),
        ],
      ),
    );
  }
}
