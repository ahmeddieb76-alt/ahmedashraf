import { useState } from 'react';
import { Mail, ShieldCheck, X } from 'lucide-react';
import { Language, UserProfile, UserRole } from '../types/africano';
import { t } from '../data/i18n';
import { authenticateWithPi, isPiBrowserAvailable } from '../services/piNetwork';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  currentUser: UserProfile | null;
  onLogin: (user: UserProfile) => void;
  onLogout: () => void;
}

export function AuthModal({
  open,
  onClose,
  lang,
  currentUser,
  onLogin,
  onLogout,
}: AuthModalProps) {
  const dict = t(lang);
  const [email, setEmail] = useState('ahmeddieb76@gmail.com');
  const [name, setName] = useState(lang === 'ar' ? 'أحمد ديب' : 'Ahmed Dieb');
  const [role, setRole] = useState<UserRole>('buyer');
  const [error, setError] = useState('');
  const [piLoading, setPiLoading] = useState(false);

  if (!open) return null;

  const roleLabels: Record<UserRole, string> = {
    buyer: dict.roleBuyer,
    seller: dict.roleSeller,
    technician: dict.roleTech,
    admin: dict.roleAdmin,
  };

  const handleEmailSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError(
        lang === 'ar' ? 'يرجى إدخال بريد إلكتروني صحيح' : 'Please enter a valid email address'
      );
      return;
    }
    setError('');
    onLogin({
      email: trimmedEmail,
      name: name.trim() || trimmedEmail.split('@')[0],
      role,
      city: lang === 'ar' ? 'القاهرة' : 'Cairo',
      verified: true,
    });
    onClose();
  };

  const handlePiLogin = async () => {
    if (!isPiBrowserAvailable()) {
      setError(
        lang === 'ar'
          ? 'افتح رابط التطبيق داخل متصفح Pi Browser لتسجيل الدخول بحساب Pi مباشرة.'
          : 'Open this app inside Pi Browser to authenticate directly with your Pi account.'
      );
      return;
    }
    try {
      setPiLoading(true);
      setError('');
      const piUser = await authenticateWithPi(true);
      onLogin({
        email: `${piUser.username}@pi.network`,
        name: `@${piUser.username}`,
        role,
        city: lang === 'ar' ? 'القاهرة' : 'Cairo',
        verified: true,
      });
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : lang === 'ar'
            ? 'تعذر الاتصال ببوابة Pi'
            : 'Pi authentication failed'
      );
    } finally {
      setPiLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white dark:bg-[#131A18] border border-neutral-200 dark:border-neutral-800 p-6 space-y-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">
              {currentUser ? dict.account : dict.authTitle}
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {dict.authSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {currentUser ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 p-4 space-y-2 bg-neutral-50 dark:bg-[#0D1311]">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
                  {currentUser.name}
                </span>
                <span className="flex items-center gap-1 text-xs font-semibold text-[#0B6E4F] dark:text-emerald-400">
                  <ShieldCheck className="w-4 h-4" />
                  {roleLabels[currentUser.role]}
                </span>
              </div>
              <p className="text-xs font-mono-num text-neutral-600 dark:text-neutral-400">
                {currentUser.email} · {currentUser.city}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                onLogout();
                onClose();
              }}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-400 text-sm font-semibold hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
            >
              {dict.logout}
            </button>
          </div>
        ) : (
          <form onSubmit={handleEmailSignIn} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                {lang === 'ar' ? 'الاسم' : 'Full Name'}
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] px-3.5 text-sm text-neutral-900 dark:text-neutral-100"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                {dict.phoneLabel}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] px-3.5 text-sm font-mono-num text-neutral-900 dark:text-neutral-100"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                {dict.roleLabel}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['buyer', 'seller', 'technician', 'admin'] as const).map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRole(value)}
                    className={`min-h-[44px] px-2 rounded-xl text-xs font-semibold border transition-colors ${
                      role === value
                        ? 'bg-[#0B6E4F] text-white border-[#0B6E4F]'
                        : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300'
                    }`}
                  >
                    {roleLabels[value]}
                  </button>
                ))}
              </div>
            </div>

            {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}

            <button
              type="submit"
              className="w-full min-h-[48px] rounded-xl bg-[#0B6E4F] hover:bg-[#095a40] text-white font-semibold text-sm flex items-center justify-center gap-2"
            >
              <Mail className="w-4 h-4" />
              <span>{dict.sendOtp}</span>
            </button>

            <button
              type="button"
              onClick={handlePiLogin}
              disabled={piLoading}
              className="w-full min-h-[44px] rounded-xl border border-[#F4B942] bg-[#F4B942]/10 hover:bg-[#F4B942]/20 text-neutral-900 dark:text-[#F4B942] font-semibold text-xs flex items-center justify-center gap-2"
            >
              <span>
                {piLoading
                  ? '...'
                  : lang === 'ar'
                    ? 'تسجيل الدخول عبر Pi Browser (develop.pi)'
                    : 'Sign In with Pi Browser (develop.pi)'}
              </span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
