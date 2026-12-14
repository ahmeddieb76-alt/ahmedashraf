import 'package:flutter/material.dart';
import 'package:qr_flutter/qr_flutter.dart';
import '../../../core/theme/app_theme.dart';
import '../../marketplace/domain/listing_model.dart';

class DevicePassportWidget extends StatelessWidget {
  final DevicePassport passport;
  final String lang;

  const DevicePassportWidget({
    super.key,
    required this.passport,
    required this.lang,
  });

  @override
  Widget build(BuildContext context) {
    final isVerified = passport.source == PassportSource.technicianVerified;

    return Card(
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
        side: BorderSide(color: Theme.of(context).dividerColor),
      ),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(
                  isVerified ? Icons.verified_user : Icons.info_outline,
                  color: isVerified
                      ? AfricanoColors.primaryGreen
                      : AfricanoColors.accentGold,
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        lang == 'ar' ? 'جواز السفر التقني' : 'Device Passport',
                        style: const TextStyle(
                          fontWeight: FontWeight.bold,
                          fontSize: 16,
                        ),
                      ),
                      Text(
                        isVerified
                            ? (lang == 'ar'
                                ? 'مفحوص بمعمل فني أفريكانو'
                                : 'Tested by Africano Technician')
                            : (lang == 'ar'
                                ? 'مرفوع من البائع (غير مفحوص)'
                                : 'Seller-Uploaded (Unverified)'),
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w600,
                          color: isVerified
                              ? AfricanoColors.primaryGreen
                              : Colors.amber.shade700,
                        ),
                      ),
                    ],
                  ),
                ),
                Container(
                  padding: const EdgeInsets.all(6),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: QrImageView(
                    data: passport.qrPayload,
                    size: 64,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            Text(
              '${lang == 'ar' ? 'السيريال:' : 'Serial:'} ${passport.serialNumber} · ${passport.isStolenClean ? (lang == 'ar' ? 'سليم' : 'Clean') : (lang == 'ar' ? 'مُبلّغ عنه' : 'Flagged')}',
              style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600),
            ),
            const SizedBox(height: 12),
            Wrap(
              spacing: 12,
              runSpacing: 8,
              children: [
                if (passport.batteryHealthPct != null)
                  _MetricTile(
                    label: lang == 'ar' ? 'البطارية' : 'Battery',
                    value: '${passport.batteryHealthPct}%',
                  ),
                if (passport.smartHealthPct != null)
                  _MetricTile(
                    label: 'SMART',
                    value: '${passport.smartHealthPct}%',
                  ),
                if (passport.powerOnHours != null)
                  _MetricTile(
                    label: lang == 'ar' ? 'ساعات العمل' : 'Hours',
                    value: '${passport.powerOnHours}h',
                  ),
                if (passport.shutterCount != null)
                  _MetricTile(
                    label: 'Shutter',
                    value: '${passport.shutterCount}',
                  ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _MetricTile extends StatelessWidget {
  final String label;
  final String value;

  const _MetricTile({required this.label, required this.value});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(10),
        border: Border.all(color: Theme.of(context).dividerColor),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(label, style: const TextStyle(fontSize: 11)),
          Text(
            value,
            style: const TextStyle(fontSize: 14, fontWeight: FontWeight.bold),
          ),
        ],
      ),
    );
  }
}
