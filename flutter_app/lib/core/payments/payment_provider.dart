enum PaymentMethodId {
  vodafoneCash,
  instapay,
  fawry,
  cod,
}

class PaymentReceipt {
  final bool success;
  final String reference;
  final PaymentMethodId methodId;

  const PaymentReceipt({
    required this.success,
    required this.reference,
    required this.methodId,
  });
}

/// Pluggable payment abstraction so regional providers (e.g. M-Pesa, MTN MoMo)
/// can be registered without modifying checkout UI screens.
abstract class EscrowPaymentProvider {
  PaymentMethodId get id;
  String label(String lang);
  String subtitle(String lang);
  Future<PaymentReceipt> holdInEscrow({
    required int amountEgp,
    required String accountRef,
  });
}

class VodafoneCashProvider implements EscrowPaymentProvider {
  @override
  PaymentMethodId get id => PaymentMethodId.vodafoneCash;

  @override
  String label(String lang) =>
      lang == 'ar' ? 'فودافون كاش' : 'Vodafone Cash';

  @override
  String subtitle(String lang) => lang == 'ar'
      ? 'حجز فوري من محفظة الهاتف في حساب الضمان'
      : 'Instant mobile wallet hold into Escrow vault';

  @override
  Future<PaymentReceipt> holdInEscrow({
    required int amountEgp,
    required String accountRef,
  }) async {
    await Future.delayed(const Duration(milliseconds: 500));
    return PaymentReceipt(
      success: true,
      reference: 'VFC-${DateTime.now().millisecondsSinceEpoch % 1000000}',
      methodId: id,
    );
  }
}

class InstaPayProvider implements EscrowPaymentProvider {
  @override
  PaymentMethodId get id => PaymentMethodId.instapay;

  @override
  String label(String lang) =>
      lang == 'ar' ? 'إنستاباي (InstaPay)' : 'InstaPay Egypt';

  @override
  String subtitle(String lang) => lang == 'ar'
      ? 'تحويل لحظي برقم الهاتف أو عنوان IPA'
      : 'Instant bank transfer via IPA or mobile';

  @override
  Future<PaymentReceipt> holdInEscrow({
    required int amountEgp,
    required String accountRef,
  }) async {
    await Future.delayed(const Duration(milliseconds: 500));
    return PaymentReceipt(
      success: true,
      reference: 'IPA-${DateTime.now().millisecondsSinceEpoch % 1000000}',
      methodId: id,
    );
  }
}

class FawryProvider implements EscrowPaymentProvider {
  @override
  PaymentMethodId get id => PaymentMethodId.fawry;

  @override
  String label(String lang) => lang == 'ar' ? 'فوري (Fawry)' : 'Fawry Pay';

  @override
  String subtitle(String lang) => lang == 'ar'
      ? 'كود مرجعي للدفع في أقرب منفذ فوري'
      : 'Pay via reference code at any Fawry outlet';

  @override
  Future<PaymentReceipt> holdInEscrow({
    required int amountEgp,
    required String accountRef,
  }) async {
    await Future.delayed(const Duration(milliseconds: 500));
    return PaymentReceipt(
      success: true,
      reference: 'FWR-${DateTime.now().millisecondsSinceEpoch % 1000000}',
      methodId: id,
    );
  }
}

class CodEscrowProvider implements EscrowPaymentProvider {
  @override
  PaymentMethodId get id => PaymentMethodId.cod;

  @override
  String label(String lang) =>
      lang == 'ar' ? 'الدفع عند الاستلام' : 'Cash on Delivery (48h Inspection)';

  @override
  String subtitle(String lang) => lang == 'ar'
      ? 'ادفع للمندوب عند المعاينة وتوثيق الاستلام'
      : 'Pay courier on delivery with recorded inspection';

  @override
  Future<PaymentReceipt> holdInEscrow({
    required int amountEgp,
    required String accountRef,
  }) async {
    await Future.delayed(const Duration(milliseconds: 300));
    return PaymentReceipt(
      success: true,
      reference: 'COD-${DateTime.now().millisecondsSinceEpoch % 1000000}',
      methodId: id,
    );
  }
}

final List<EscrowPaymentProvider> egyptPaymentProviders = [
  VodafoneCashProvider(),
  InstaPayProvider(),
  FawryProvider(),
  CodEscrowProvider(),
];
