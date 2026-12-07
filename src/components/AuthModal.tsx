import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Loader2, ShieldCheck, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { MuRexLogoFull } from './MuRexLogo';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
}

/** أي فشل في الدخول بيعرض الرسالة الثابتة دي بس — من غير تفاصيل تقنية. */
export const LOGIN_ERROR_MESSAGE = 'حصل مشكلة في الدخول، جرّب تاني';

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
      if (oauthError) setError(LOGIN_ERROR_MESSAGE);
    } catch {
      setError(LOGIN_ERROR_MESSAGE);
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="الدخول بجوجل"
      className="fixed inset-0 z-[100] flex items-end justify-center bg-[#0F172A]/45 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-3xl bg-surface p-6 shadow-2xl sm:rounded-3xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <MuRexLogoFull className="w-36" />
            <h2 className="mt-4 font-display text-2xl font-extrabold leading-tight text-ink">ادخل بجوجل</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              من غير كلمة سر. اختار حساب جوجل وخلاص.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-2"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => void handleGoogleSignIn()}
          disabled={submitting}
          className="mt-6 flex min-h-[56px] w-full items-center justify-center gap-3 rounded-2xl border border-hairline bg-surface px-6 py-3.5 text-base font-extrabold text-ink transition-colors hover:border-gold disabled:opacity-60"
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
          <p role="alert" className="mt-4 rounded-xl bg-danger-bg px-4 py-3 text-xs font-bold leading-relaxed text-danger">
            {error}
          </p>
        )}

        <div className="mt-5 flex items-start gap-2.5 rounded-2xl bg-canvas px-4 py-3">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
          <p className="text-xs leading-relaxed text-muted">
            بناخد اسمك وإيميلك من جوجل بس. رقم الموبايل بنطلبه بعد كده مرة واحدة.
          </p>
        </div>
      </div>
    </div>,
    document.body,
  );
}
