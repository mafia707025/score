import { useState } from 'react';
import { Loader2, ShieldCheck, X } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
}

function friendlyOAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('provider') && lower.includes('not enabled')) {
    return 'الدخول بجوجل لسه مش مفعّل. كلّمنا على واتساب ونفعّلهولك.';
  }
  if (lower.includes('popup') || lower.includes('closed')) {
    return 'اتقفلت نافذة جوجل قبل ما تخلص — جرّب تاني.';
  }
  if (lower.includes('network') || lower.includes('fetch')) {
    return 'مفيش اتصال بالإنترنت — تحقق من الشبكة وحاول تاني.';
  }
  return 'الدخول بجوجل مش شغال دلوقتي — جرّب تاني بعد شوية.';
}

export function AuthModal({ open, onClose }: AuthModalProps) {
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const handleGoogleSignIn = async () => {
    setError('');
    setSubmitting(true);
    try {
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin + window.location.pathname,
          queryParams: { prompt: 'select_account' },
        },
      });
      if (oauthError) {
        setError(friendlyOAuthError(oauthError.message));
      }
    } catch {
      setError('الدخول بجوجل مش شغال دلوقتي — جرّب تاني بعد شوية.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="الدخول بجوجل"
      className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-900/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-t-3xl border border-slate-200 bg-[#11161E] shadow-2xl sm:rounded-3xl dark:border-[#222C3A] dark:bg-[#13161B]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1.5 w-full bg-gradient-to-l from-[#F5B041] via-[#E5A032] to-[#F5B041]" />

        <div className="p-6 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-extrabold leading-tight text-[#F2F5F9] dark:text-white">
                ادخل بجوجل
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-[#94A2B3]">
                من غير كلمة سر. اختار حساب جوجل وخلاص.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#F2F5F9] dark:text-[#94A2B3] dark:hover:bg-[#222C3A] dark:hover:text-white"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => void handleGoogleSignIn()}
            disabled={submitting}
            className="mt-6 flex min-h-[56px] w-full items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-[#11161E] px-6 py-3.5 text-base font-extrabold text-[#F2F5F9] shadow-sm transition-all hover:border-slate-300 hover:shadow-md active:scale-[0.99] disabled:opacity-60 dark:border-[#222C3A] dark:bg-[#181C22] dark:text-white dark:hover:border-[#3A4350]"
          >
            {submitting ? (
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            ) : (
              <svg viewBox="0 0 48 48" className="h-5 w-5 shrink-0" aria-hidden="true">
                <path
                  fill="#EA4335"
                  d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                />
                <path
                  fill="#4285F4"
                  d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                />
                <path
                  fill="#FBBC05"
                  d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                />
                <path
                  fill="#34A853"
                  d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                />
              </svg>
            )}
            <span>{submitting ? 'بنجهّز الدخول...' : 'المتابعة بحساب جوجل'}</span>
          </button>

          {error && (
            <p
              role="alert"
              className="mt-4 rounded-xl bg-[#2A1A1E] px-4 py-3 text-xs font-semibold leading-relaxed text-[#EF6B6B] dark:bg-[#1B1214] dark:text-[#F3A3A3]"
            >
              {error}
            </p>
          )}

          <div className="mt-5 flex items-start gap-2.5 rounded-2xl bg-slate-50 px-4 py-3 dark:bg-[#181C22]">
            <ShieldCheck
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
            <p className="text-xs leading-relaxed text-slate-600 dark:text-[#94A2B3]">
              بناخد اسمك وإيميلك من جوجل بس. رقم الموبايل بنطلبه بعد كده مرة واحدة عشان
              نتأكد من حجزك ونكلّمك على واتساب.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
