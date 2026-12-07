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
      <div className="w-full max-w-sm rounded-2xl border border-[#222C3A] bg-[#11161E] p-6 shadow-2xl dark:border-[#222C3A] dark:bg-[#13161B]">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#2A2317] text-[#F5B041] dark:bg-[#0E141B] dark:text-[#F8CE8A]">
            <UserRound className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="font-display text-lg font-extrabold text-[#F2F5F9] dark:text-white">
            كمّل بيانات حسابك
          </h2>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-[#94A2B3] dark:text-[#94A2B3]">
          محتاجين اسمك ورقم موبايلك عشان نحجز مكانك في البطولة ونأكد حجزك بسهولة.
          {profile?.user_code ? ` كود حسابك: ${profile.user_code}` : ''}
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="profile-name"
              className="mb-1.5 block text-sm font-bold text-[#F2F5F9] dark:text-[#F2F5F9]"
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
              className="min-h-[48px] w-full rounded-xl border border-[#222C3A] bg-[#080C11] px-4 py-2.5 text-sm text-[#F2F5F9] placeholder:text-[#94A2B3] focus:border-[#F5B041] focus:outline-none dark:border-[#222C3A] dark:bg-[#0E141B] dark:text-white dark:placeholder:text-[#94A2B3]"
            />
          </div>

          <div>
            <label
              htmlFor="profile-phone"
              className="mb-1.5 block text-sm font-bold text-[#F2F5F9] dark:text-[#F2F5F9]"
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
              className="min-h-[48px] w-full rounded-xl border border-[#222C3A] bg-[#080C11] px-4 py-2.5 text-left text-sm text-[#F2F5F9] placeholder:text-[#94A2B3] focus:border-[#F5B041] focus:outline-none dark:border-[#222C3A] dark:bg-[#0E141B] dark:text-white dark:placeholder:text-[#94A2B3]"
            />
          </div>

          <div>
            <span className="mb-1.5 block text-sm font-bold text-[#F2F5F9] dark:text-[#F2F5F9]">
              البريد الإلكتروني
            </span>
            <p
              dir="ltr"
              className="min-h-[48px] w-full rounded-xl border border-[#222C3A] bg-[#0E141B] px-4 py-3 text-left text-sm text-[#94A2B3] dark:border-[#222C3A] dark:bg-[#222C3A] dark:text-[#94A2B3]"
            >
              {user.email ?? '—'}
            </p>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl bg-[#2A1A1E] px-4 py-3 text-xs font-semibold text-[#EF6B6B] dark:bg-[#1B1214] dark:text-[#F3A3A3]"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[#F5B041] px-6 py-3 text-base font-extrabold text-[#0B0F14] transition-colors hover:bg-[#E5A032] disabled:opacity-60"
          >
            {saving && <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />}
            <span>{saving ? 'جاري الحفظ...' : 'حفظ البيانات'}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="w-full text-center text-xs font-semibold text-[#94A2B3] underline-offset-4 hover:underline dark:text-[#94A2B3]"
          >
            تسجيل الخروج
          </button>
        </form>
      </div>
    </div>
  );
}
