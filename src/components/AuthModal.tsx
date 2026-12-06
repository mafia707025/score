import { useState, type FormEvent } from 'react';
import { Loader2, LogIn, UserPlus, X } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
}

function friendlyAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'البريد أو كلمة السر غلط — حاول تاني.';
  }
  if (lower.includes('user already registered') || lower.includes('already exists')) {
    return 'الحساب ده موجود بالفعل — ادخل بيه من تبويب الدخول.';
  }
  if (lower.includes('password') && lower.includes('6')) {
    return 'كلمة السر لازم تكون 6 حروف على الأقل.';
  }
  if (lower.includes('email')) {
    return 'اكتب بريد إلكتروني صح.';
  }
  if (lower.includes('network') || lower.includes('fetch')) {
    return 'مفيش اتصال بالإنترنت — تحقق من الشبكة وحاول تاني.';
  }
  return 'حصلت مشكلة — حاول تاني.';
}

export function AuthModal({ open, onClose }: AuthModalProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setInfo('');

    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('اكتب بريد إلكتروني صح.');
      return;
    }
    if (password.length < 6) {
      setError('كلمة السر لازم تكون 6 حروف على الأقل.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signin') {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (signInError) {
          setError(friendlyAuthError(signInError.message));
          return;
        }
        setPassword('');
        onClose();
      } else {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
        });
        if (signUpError) {
          setError(friendlyAuthError(signUpError.message));
          return;
        }
        if (data.session) {
          setPassword('');
          onClose();
        } else {
          setInfo('تم إنشاء حسابك — افتح بريدك وأكّد الحساب، وبعدين ادخل من هنا.');
        }
      }
    } catch {
      setError('حصلت مشكلة — حاول تاني.');
    } finally {
      setSubmitting(false);
    }
  };

  const switchMode = (next: 'signin' | 'signup') => {
    setMode(next);
    setError('');
    setInfo('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'signin' ? 'تسجيل الدخول' : 'إنشاء حساب جديد'}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-2xl border border-[#E2E6EC] bg-white p-6 shadow-2xl dark:border-[#262C34] dark:bg-[#13161B]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-extrabold text-[#0F172A] dark:text-white">
            {mode === 'signin' ? 'تسجيل الدخول' : 'إنشاء حساب جديد'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A] dark:text-[#9AA3AD] dark:hover:bg-[#1E242B] dark:hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Signin / Signup tabs */}
        <div className="mt-4 flex gap-2 rounded-xl bg-[#F1F5F9] p-1 dark:bg-[#1E242B]">
          <button
            type="button"
            onClick={() => switchMode('signin')}
            className={`flex-1 rounded-lg py-2 text-sm font-extrabold transition-colors ${
              mode === 'signin'
                ? 'bg-[#F5B041] text-[#0B0D10]'
                : 'text-[#64748B] hover:text-[#0F172A] dark:text-[#9AA3AD] dark:hover:text-white'
            }`}
          >
            دخول
          </button>
          <button
            type="button"
            onClick={() => switchMode('signup')}
            className={`flex-1 rounded-lg py-2 text-sm font-extrabold transition-colors ${
              mode === 'signup'
                ? 'bg-[#F5B041] text-[#0B0D10]'
                : 'text-[#64748B] hover:text-[#0F172A] dark:text-[#9AA3AD] dark:hover:text-white'
            }`}
          >
            حساب جديد
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="auth-email"
              className="mb-1.5 block text-sm font-bold text-[#0F172A] dark:text-[#E6ECF3]"
            >
              البريد الإلكتروني
            </label>
            <input
              id="auth-email"
              type="email"
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              autoComplete="email"
              className="min-h-[48px] w-full rounded-xl border border-[#E2E6EC] bg-[#F6F8FB] px-4 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#F5B041] focus:outline-none dark:border-[#262C34] dark:bg-[#0B0D10] dark:text-white dark:placeholder:text-[#667082]"
            />
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="mb-1.5 block text-sm font-bold text-[#0F172A] dark:text-[#E6ECF3]"
            >
              كلمة السر
            </label>
            <input
              id="auth-password"
              type="password"
              dir="ltr"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="6 حروف على الأقل"
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              className="min-h-[48px] w-full rounded-xl border border-[#E2E6EC] bg-[#F6F8FB] px-4 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#F5B041] focus:outline-none dark:border-[#262C34] dark:bg-[#0B0D10] dark:text-white dark:placeholder:text-[#667082]"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-xl bg-[#FDECEC] px-4 py-3 text-xs font-semibold text-[#B91C1C] dark:bg-[#1B1214] dark:text-[#F4B4B2]">
              {error}
            </p>
          )}
          {info && (
            <p className="rounded-xl bg-[#E6F4EC] px-4 py-3 text-xs font-semibold text-[#14532D] dark:bg-[#123C29] dark:text-[#C2E3D1]">
              {info}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[#F5B041] px-6 py-3 text-base font-extrabold text-[#0B0D10] transition-colors hover:bg-[#E5A032] disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            ) : mode === 'signin' ? (
              <LogIn className="h-5 w-5" aria-hidden="true" />
            ) : (
              <UserPlus className="h-5 w-5" aria-hidden="true" />
            )}
            <span>
              {submitting
                ? 'جاري التحميل...'
                : mode === 'signin'
                  ? 'ادخل حسابك'
                  : 'اعمل حسابك'}
            </span>
          </button>
        </form>

        <p className="mt-4 text-center text-xs leading-relaxed text-[#64748B] dark:text-[#9AA3AD]">
          حسابك بيخلي تسجيلك في البطولات أسهل، وبياناتك بتفضل محفوظة في حسابك بس.
        </p>
      </div>
    </div>
  );
}
