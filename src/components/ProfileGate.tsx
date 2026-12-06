import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Loader2, UserRound } from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import {
  fetchUserProfile,
  isProfileComplete,
  isValidPhone,
  saveUserProfile,
  type UserProfile,
} from '../lib/userProfile';

function suggestedName(user: User): string {
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const candidates = [meta.full_name, meta.name, meta.display_name];
  for (const value of candidates) {
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return '';
}

export function ProfileGate() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [checked, setChecked] = useState(false);
  const [open, setOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadProfile = useCallback(async (nextUser: User | null) => {
    if (!nextUser) {
      setProfile(null);
      setOpen(false);
      setChecked(true);
      return;
    }
    try {
      const row = await fetchUserProfile(nextUser.id);
      setProfile(row);
      if (!isProfileComplete(row)) {
        setFullName((prev) => prev || row?.full_name || suggestedName(nextUser));
        setPhone((prev) => prev || row?.phone || '');
        setOpen(true);
      } else {
        setOpen(false);
      }
    } catch {
      // لو القراءة فشلت منسيبش المستخدم عالق في مودال
      setOpen(false);
    } finally {
      setChecked(true);
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    void supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      const sessionUser = data.session?.user ?? null;
      setUser(sessionUser);
      void loadProfile(sessionUser);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      const sessionUser = session?.user ?? null;
      setUser(sessionUser);
      void loadProfile(sessionUser);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [loadProfile]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');

    const cleanName = fullName.trim();
    if (cleanName.length < 3) {
      setError('اكتب اسمك الكامل (3 حروف على الأقل).');
      return;
    }
    if (!isValidPhone(phone)) {
      setError('اكتب رقم موبايل صح (مثال: 01060291032).');
      return;
    }
    if (!user) {
      setError('لازم تدخل حسابك الأول.');
      return;
    }

    setSaving(true);
    try {
      const saved = await saveUserProfile(user.id, {
        fullName: cleanName,
        phone,
        email: user.email ?? '',
      });
      setProfile(saved);
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حصلت مشكلة — حاول تاني.');
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setOpen(false);
  };

  if (!checked || !user || !open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="كمّل بيانات حسابك"
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 p-4"
    >
      <div className="w-full max-w-sm rounded-2xl border border-[#E2E6EC] bg-white p-6 shadow-2xl dark:border-[#262C34] dark:bg-[#13161B]">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#FEF3C7] text-[#92400E] dark:bg-[#123322] dark:text-[#F5C675]">
            <UserRound className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="font-display text-lg font-extrabold text-[#0F172A] dark:text-white">
            كمّل بيانات حسابك
          </h2>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-[#64748B] dark:text-[#9AA3AD]">
          محتاجين اسمك ورقم موبايلك عشان نحجز مكانك في البطولة ونأكد حجزك بسهولة.
          {profile?.user_code ? ` كود حسابك: ${profile.user_code}` : ''}
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="profile-name"
              className="mb-1.5 block text-sm font-bold text-[#0F172A] dark:text-[#E6ECF3]"
            >
              الاسم الكامل
            </label>
            <input
              id="profile-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="مثال: أحمد سامي محمود"
              autoComplete="name"
              className="min-h-[48px] w-full rounded-xl border border-[#E2E6EC] bg-[#F6F8FB] px-4 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#F5B041] focus:outline-none dark:border-[#262C34] dark:bg-[#0B0D10] dark:text-white dark:placeholder:text-[#667082]"
            />
          </div>

          <div>
            <label
              htmlFor="profile-phone"
              className="mb-1.5 block text-sm font-bold text-[#0F172A] dark:text-[#E6ECF3]"
            >
              رقم الموبايل (واتساب)
            </label>
            <input
              id="profile-phone"
              type="tel"
              dir="ltr"
              inputMode="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="01060291032"
              autoComplete="tel"
              className="min-h-[48px] w-full rounded-xl border border-[#E2E6EC] bg-[#F6F8FB] px-4 py-2.5 text-left text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#F5B041] focus:outline-none dark:border-[#262C34] dark:bg-[#0B0D10] dark:text-white dark:placeholder:text-[#667082]"
            />
          </div>

          <div>
            <span className="mb-1.5 block text-sm font-bold text-[#0F172A] dark:text-[#E6ECF3]">
              البريد الإلكتروني
            </span>
            <p
              dir="ltr"
              className="min-h-[48px] w-full rounded-xl border border-[#E2E6EC] bg-[#F1F5F9] px-4 py-3 text-left text-sm text-[#475569] dark:border-[#262C34] dark:bg-[#1E242B] dark:text-[#9AA3AD]"
            >
              {user.email ?? '—'}
            </p>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl bg-[#FDECEC] px-4 py-3 text-xs font-semibold text-[#B91C1C] dark:bg-[#1B1214] dark:text-[#F4B4B2]"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[#F5B041] px-6 py-3 text-base font-extrabold text-[#0B0D10] transition-colors hover:bg-[#E5A032] disabled:opacity-60"
          >
            {saving && <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />}
            <span>{saving ? 'جاري الحفظ...' : 'حفظ البيانات'}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="w-full text-center text-xs font-semibold text-[#64748B] underline-offset-4 hover:underline dark:text-[#9AA3AD]"
          >
            تسجيل الخروج
          </button>
        </form>
      </div>
    </div>
  );
}
