import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Copy, FileText, ShieldCheck } from 'lucide-react';
import { Language } from '../types/africano';

interface LegalPagesViewProps {
  mode: 'privacy' | 'terms';
  lang: Language;
  onSwitchMode: (mode: 'privacy' | 'terms') => void;
  onBackToMarket: () => void;
}

export function LegalPagesView({
  mode,
  lang,
  onSwitchMode,
  onBackToMarket,
}: LegalPagesViewProps) {
  const [copiedUrl, setCopiedUrl] = useState(false);

  const isAr = lang === 'ar';
  const isFr = lang === 'fr';
  const currentUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/${mode}`
      : `/${mode}`;

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const privacyContent = isAr
    ? {
        title: 'سياسة الخصوصية — أفريكانو شوب (Africano Shop)',
        updated: 'آخر تحديث: ديسمبر ٢٠٢٦',
        intro:
          'توضح سياسة الخصوصية هذه كيفية جمع واستخدام وحماية بياناتك عند استخدام منصة أفريكانو شوب (Africano Shop) عبر الويب أو متصفح Pi Browser.',
        sections: [
          {
            heading: '١. البيانات التي نجمعها',
            body: 'نجمع الحد الأدنى اللازم لتشغيل السوق بأمان: البريد الإلكتروني لتسجيل الدخول، اسم المستخدم ومُعرّف Pi Network عند استخدام Pi Sign-In، الأرقام التسلسلية (Serial / IMEI) وتقارير الفحص الفني للأجهزة لإصدار جواز السفر التقني (Device Passport)، وبيانات الطلبات ورسائل التفاوض داخل التطبيق.',
          },
          {
            heading: '٢. كيفية استخدام البيانات',
            body: 'تُستخدم البيانات للتحقق من خلو الأجهزة من بلاغات السرقة، وإصدار شهادات QR للفحص الفني، وإدارة مهلة الضمان المالي (Escrow ٤٨ ساعة)، والتحقق من مدفوعات Pi Network عبر خوادمنا المؤمّنة، وتقديم توصيات التوافق والترقية والاستبدال.',
          },
          {
            heading: '٣. حماية البيانات ومشاركتها',
            body: 'لا نقوم ببيع بياناتك الشخصية لأي أطراف خارجية. تُشارك بيانات الطلب الضرورية فقط مع أطراف المعاملة أو مزودي الدفع المعتمدين (مثل Pi Network أو المحافظ المحلية) لإتمام التسليم والضمان المالي.',
          },
          {
            heading: '٤. حقوقك والتواصل معنا',
            body: 'يحق لك طلب مراجعة بياناتك أو تحديثها أو حذف حسابك في أي وقت بالتواصل عبر البريد الإلكتروني: ahmeddieb76@gmail.com.',
          },
        ],
      }
    : isFr
      ? {
          title: 'Politique de Confidentialité — Africano Shop',
          updated: 'Dernière mise à jour : Décembre 2026',
          intro:
            'Cette politique explique comment Africano Shop collecte, utilise et protège vos informations sur le Web et dans Pi Browser.',
          sections: [
            {
              heading: '1. Données collectées',
              body: 'Nous collectons uniquement les données nécessaires : adresse e-mail, identifiant/nom d’utilisateur Pi Network (lors de la connexion Pi), numéros de série et diagnostics matériels pour le Passeport Appareil QR, ainsi que les commandes sous séquestre.',
            },
            {
              heading: '2. Utilisation des données',
              body: 'Vos données servent à vérifier le registre anti-vol, générer les certificats QR, sécuriser les transactions sous séquestre 48h et valider les paiements Pi Network côté serveur.',
            },
            {
              heading: '3. Sécurité et partage',
              body: 'Nous ne vendons jamais vos données personnelles. Les informations ne sont partagées qu’avec les prestataires nécessaires à l’exécution du paiement et de la livraison.',
            },
            {
              heading: '4. Contact',
              body: 'Pour toute demande d’accès ou de suppression : ahmeddieb76@gmail.com.',
            },
          ],
        }
      : {
          title: 'Privacy Policy — Africano Shop',
          updated: 'Last Updated: December 2026',
          intro:
            'This Privacy Policy explains how Africano Shop collects, uses, and safeguards your data across the web platform and inside Pi Browser.',
          sections: [
            {
              heading: '1. Information We Collect',
              body: 'We collect only the information required to operate a trust-first electronics marketplace: email address for sign-in, Pi Network username and UID (when using Pi Sign-In), hardware serial/IMEI numbers and diagnostic metrics for QR Device Passports, escrow order details, and in-app chat messages.',
            },
            {
              heading: '2. How We Use Information',
              body: 'Your information is used to verify hardware against the stolen-device registry, issue QR Device Passports, manage 48-hour Escrow payment protection and dispute arbitration, approve/complete Pi Network payments securely on our backend, and power upgrade/trade-in tools.',
            },
            {
              heading: '3. Data Protection & Third Parties',
              body: 'We do not sell personal data. Payment references and verification payloads are shared strictly as needed with chosen payment rails (including Pi Platform API) to complete and verify your transactions.',
            },
            {
              heading: '4. Your Rights & Contact',
              body: 'You may request access, correction, or deletion of your account data at any time by contacting ahmeddieb76@gmail.com.',
            },
          ],
        };

  const termsContent = isAr
    ? {
        title: 'شروط الاستخدام — أفريكانو شوب (Africano Shop)',
        updated: 'آخر تحديث: ديسمبر ٢٠٢٦',
        intro:
          'باستخدامك لمنصة أفريكانو شوب (Africano Shop) أو إتمام أي معاملة عبرها أو عبر Pi Browser، فإنك توافق على الشروط والأحكام التالية.',
        sections: [
          {
            heading: '١. نظام الضمان المالي (Escrow ٤٨ ساعة)',
            body: 'تُحجز أموال المشتري بأمان عند الدفع ولا تُحوّل للبائع إلا بعد استلام الجهاز ومطابقته لتقرير جواز السفر التقني خلال مهلة ٤٨ ساعة، أو بعد انتهاء المهلة دون فتح نزاع.',
          },
          {
            heading: '٢. التزامات البائع وفحص السيريال',
            body: 'يلتزم البائع بتقديم بيانات حقيقية ومطابقة للجهاز والرقم التسلسلي. يُحظر تماماً عرض أي أجهزة مسروقة أو مُبلّغ عنها، ويتم تعليق الحساب وحظر السيريال فوراً عند المخالفة.',
          },
          {
            heading: '٣. النزاعات والتحكيم',
            body: 'في حال وجود اختلاف جوهري عن تقرير الفحص، يحق للمشتري فتح نزاع خلال مهلة الـ ٤٨ ساعة وإرفاق الأدلة لتقوم إدارة المنصة بمراجعته وتحرير المبلغ أو رده.',
          },
          {
            heading: '٤. مدفوعات شبكة Pi Network والاستبدال',
            body: 'تخضع المعاملات المنفذة عبر Pi Network لقواعد الشبكة (Testnet أو Mainnet حسب حالة التطبيق). تخضع عروض الاستبدال وإعادة التدوير وحجوزات الفنيين المعتمدين للمعاينة النهائية والتوافر.',
          },
          {
            heading: '٥. التواصل والدعم',
            body: 'للاستفسارات القانونية أو دعم المعاملات، تواصل معنا عبر: ahmeddieb76@gmail.com.',
          },
        ],
      }
    : isFr
      ? {
          title: 'Conditions d’Utilisation — Africano Shop',
          updated: 'Dernière mise à jour : Décembre 2026',
          intro:
            'En utilisant Africano Shop sur le Web ou via Pi Browser, vous acceptez les présentes conditions générales.',
          sections: [
            {
              heading: '1. Protection Séquestre 48h (Escrow)',
              body: 'Les fonds de l’acheteur sont conservés en sécurité et ne sont versés au vendeur qu’après inspection de 48 heures ou expiration du délai sans litige.',
            },
            {
              heading: '2. Engagements du vendeur & Anti-vol',
              body: 'Les vendeurs doivent fournir des numéros de série authentiques et des diagnostics exacts. Tout appareil signalé volé entraîne un blocage immédiat.',
            },
            {
              heading: '3. Litiges et arbitrage',
              body: 'En cas de non-conformité, l’acheteur peut ouvrir un litige avec preuves pendant les 48 heures d’inspection pour arbitrage par l’équipe Africano Shop.',
            },
            {
              heading: '4. Paiements Pi Network & Contact',
              body: 'Les paiements Pi respectent le réseau actif (Testnet/Mainnet). Contact : ahmeddieb76@gmail.com.',
            },
          ],
        }
      : {
          title: 'Terms of Service — Africano Shop',
          updated: 'Last Updated: December 2026',
          intro:
            'By accessing Africano Shop or completing transactions on the web or via Pi Browser, you agree to the following Terms of Service.',
          sections: [
            {
              heading: '1. 48-Hour Escrow Protection',
              body: 'Buyer funds are held securely by Africano Shop upon checkout and are released to the seller only after the buyer confirms hardware match during the 48-hour inspection window (or upon undisputed window expiry).',
            },
            {
              heading: '2. Seller Obligations & Anti-Stolen Policy',
              body: 'Sellers must provide accurate specifications, authentic serial/IMEI numbers, and truthful diagnostic status. Listing stolen or flagged hardware results in immediate removal and permanent restriction.',
            },
            {
              heading: '3. Disputes & Arbitration',
              body: 'If a delivered device materially differs from its QR Device Passport, the buyer may open a dispute within 48 hours with supporting evidence for platform admin review and refund/release determination.',
            },
            {
              heading: '4. Pi Network Payments & Services',
              body: 'Payments processed through Pi Network follow the active network mode (Testnet or Mainnet). Trade-In credits, e-waste drop-offs, and certified technician bookings are subject to physical verification.',
            },
            {
              heading: '5. Contact',
              body: 'For legal inquiries or transaction support, contact us at ahmeddieb76@gmail.com.',
            },
          ],
        };

  const activeDoc = mode === 'privacy' ? privacyContent : termsContent;

  return (
    <section className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToMarket}
          className="min-h-[42px] px-4 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#131A18] text-xs font-semibold flex items-center gap-2 hover:border-[#0B6E4F]"
        >
          {isAr ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
          <span>{isAr ? 'العودة للسوق' : isFr ? 'Retour au marché' : 'Back to Marketplace'}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onSwitchMode('privacy')}
            className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold border transition-colors ${
              mode === 'privacy'
                ? 'bg-[#0B6E4F] text-white border-[#0B6E4F]'
                : 'bg-white dark:bg-[#131A18] border-neutral-200 dark:border-neutral-700'
            }`}
          >
            {isAr ? 'سياسة الخصوصية' : isFr ? 'Confidentialité' : 'Privacy Policy'}
          </button>
          <button
            type="button"
            onClick={() => onSwitchMode('terms')}
            className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold border transition-colors ${
              mode === 'terms'
                ? 'bg-[#0B6E4F] text-white border-[#0B6E4F]'
                : 'bg-white dark:bg-[#131A18] border-neutral-200 dark:border-neutral-700'
            }`}
          >
            {isAr ? 'شروط الاستخدام' : isFr ? 'Conditions' : 'Terms of Service'}
          </button>
        </div>
      </div>

      <article className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131A18] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-neutral-200 dark:border-neutral-800">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-[#0B6E4F] dark:text-emerald-400 text-xs font-bold">
              {mode === 'privacy' ? (
                <ShieldCheck className="w-4 h-4" />
              ) : (
                <FileText className="w-4 h-4" />
              )}
              <span>{activeDoc.updated}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-neutral-900 dark:text-white">
              {activeDoc.title}
            </h1>
            <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
              {activeDoc.intro}
            </p>
          </div>

          <button
            type="button"
            onClick={handleCopyUrl}
            className="min-h-[40px] px-3.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-[#0D1311] text-xs font-semibold flex items-center gap-1.5 shrink-0 hover:border-[#0B6E4F]"
          >
            {copiedUrl ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#0B6E4F]" />
                <span>{isAr ? 'تم نسخ الرابط' : 'Copied URL'}</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[#0B6E4F]" />
                <span>{isAr ? 'نسخ رابط الصفحة' : 'Copy Page URL'}</span>
              </>
            )}
          </button>
        </div>

        <div className="rounded-xl bg-neutral-50 dark:bg-[#0D1311] border border-neutral-200/80 dark:border-neutral-800 px-4 py-2.5 flex items-center justify-between gap-2 text-xs">
          <span className="text-neutral-500 font-semibold shrink-0">
            {isAr ? 'رابط التوثيق المباشر:' : 'Direct URL:'}
          </span>
          <code dir="ltr" className="font-mono-num text-[#0B6E4F] dark:text-emerald-400 truncate">
            {currentUrl}
          </code>
        </div>

        <div className="space-y-5">
          {activeDoc.sections.map((sec) => (
            <div key={sec.heading} className="space-y-1.5">
              <h2 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
                {sec.heading}
              </h2>
              <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                {sec.body}
              </p>
            </div>
          ))}
        </div>
      </article>
    </section>
  );
}
