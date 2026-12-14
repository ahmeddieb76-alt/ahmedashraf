import 'package:flutter/material.dart';
import '../../../core/payments/payment_provider.dart';
import '../../../core/theme/app_theme.dart';
import '../../marketplace/domain/listing_model.dart';

class EscrowCheckoutScreen extends StatefulWidget {
  final ListingItem listing;
  final String lang;

  const EscrowCheckoutScreen({
    super.key,
    required this.listing,
    required this.lang,
  });

  @override
  State<EscrowCheckoutScreen> createState() => _EscrowCheckoutScreenState();
}

class _EscrowCheckoutScreenState extends State<EscrowCheckoutScreen> {
  PaymentMethodId _selected = PaymentMethodId.vodafoneCash;
  final _accountCtrl = TextEditingController(text: '01012345678');
  bool _loading = false;

  @override
  void dispose() {
    _accountCtrl.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    setState(() => _loading = true);
    final provider = egyptPaymentProviders.firstWhere((p) => p.id == _selected);
    final receipt = await provider.holdInEscrow(
      amountEgp: widget.listing.priceEgp,
      accountRef: _accountCtrl.text.trim(),
    );
    if (!mounted) return;
    setState(() => _loading = false);

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(
          widget.lang == 'ar'
              ? 'تم حجز المبلغ في الضمان المالي (${receipt.reference}) — مهلة الفحص ٤٨ ساعة نشطة'
              : 'Funds locked in Escrow (${receipt.reference}) — 48h inspection window active',
        ),
      ),
    );
    Navigator.of(context).pop();
  }

  @override
  Widget build(BuildContext context) {
    final ar = widget.lang == 'ar';
    final escrowFee = (widget.listing.priceEgp * 0.015).round();
    final total = widget.listing.priceEgp + escrowFee;

    return Scaffold(
      appBar: AppBar(
        title: Text(ar ? 'الدفع بالضمان المالي' : 'Escrow Checkout'),
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Container(
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: AfricanoColors.primaryGreen.withValues(alpha: 0.08),
              borderRadius: BorderRadius.circular(14),
            ),
            child: Text(
              ar
                  ? 'يتم حجز المبلغ لدى أفريكانو شوب لمدة ٤٨ ساعة بعد الاستلام للتأكد من مطابقة جواز السفر التقني.'
                  : 'Funds are held safely by Africano Shop for a 48-hour inspection window after delivery.',
              style: const TextStyle(fontSize: 13),
            ),
          ),
          const SizedBox(height: 16),
          ...egyptPaymentProviders.map(
            (provider) => RadioListTile<PaymentMethodId>(
              value: provider.id,
              groupValue: _selected,
              activeColor: AfricanoColors.primaryGreen,
              title: Text(provider.label(widget.lang)),
              subtitle: Text(provider.subtitle(widget.lang)),
              onChanged: (val) {
                if (val != null) setState(() => _selected = val);
              },
            ),
          ),
          const SizedBox(height: 12),
          TextField(
            controller: _accountCtrl,
            decoration: InputDecoration(
              labelText: ar ? 'رقم المحفظة / الحساب' : 'Wallet / Account Ref',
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
              onPressed: _loading ? null : _submit,
              child: _loading
                  ? const CircularProgressIndicator(color: Colors.white)
                  : Text(
                      ar
                          ? 'تأكيد وحجز $total ج.م بالضمان'
                          : 'Lock $total EGP in Escrow',
                    ),
            ),
          ),
        ],
      ),
    );
  }
}
