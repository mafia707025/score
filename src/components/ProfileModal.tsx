import { useEffect, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { Loader2, UserRound, X } from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import { isProfileComplete, isValidPhone, saveMyProfile, type MyProfile } from '../lib/playerApi';

interface ProfileModalProps {
  open: boolean;
  user: User | null;
  profile: MyProfile | null;
  onClose: () => void;
  onSaved: () => void;
}

function suggestedName(user: User | null): string {
  if (!user) return '';
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  for (const value of [meta.full_name, meta.name, meta.display_name]) {
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return '';
}

export function ProfileModal({ open, user, profile, onClose, onSaved }: ProfileModalProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setFullName(profile?.fullName ?? suggestedName(user));
    setPhone(profile?.phone ?? '');
    setError('');
  }, [open, profile?.fullName, profile?.phone, user]);

  if (!open) return null;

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
      await saveMyProfile(user.id, { fullName: cleanName, phone, email: user.email ?? '' });
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حصلت مشكلة — حاول تاني.');
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="كمّل بيانات حسابك"
      className="fixed inset-0 z-[110] flex items-end justify-center bg-[#0F172A]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[rgba(245,176,65,0.16)] text-[#A86F0C]">
              <UserRound className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="font-display text-lg font-extrabold text-[#0F172A]">بياناتك</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#5C6B7F] hover:bg-[#EEF2F7]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-[#5C6B7F]">
          محتاجين اسمك ورقم موبايلك عشان نحجز مكانك في البطولة.
          {profile?.code ? ` كود حسابك: ${profile.code}` : ''}
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-sm font-bold text-[#0F172A]">الاسم الكامل</span>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="مثال: أحمد سامي محمود"
              autoComplete="name"
              className="min-h-[48px] w-full rounded-xl border border-[#E3E9F1] bg-white px-4 text-sm text-[#0F172A] placeholder:text-[#93A1B3] focus:border-[#F5B041] focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-bold text-[#0F172A]">رقم الموبايل (واتساب)</span>
            <input
              type="tel"
              dir="ltr"
              inputMode="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="01060291032"
              autoComplete="tel"
              className="min-h-[48px] w-full rounded-xl border border-[#E3E9F1] bg-white px-4 text-left text-sm text-[#0F172A] placeholder:text-[#93A1B3] focus:border-[#F5B041] focus:outline-none"
            />
          </label>

          <div>
            <span className="mb-1.5 block text-sm font-bold text-[#0F172A]">البريد الإلكتروني</span>
            <p
              dir="ltr"
              className="min-h-[48px] w-full rounded-xl bg-[#F6F8FB] px-4 py-3 text-left text-sm text-[#5C6B7F]"
            >
              {user?.email ?? '—'}
            </p>
          </div>

          {error && (
            <p role="alert" className="rounded-xl bg-[#FDEEEE] px-4 py-3 text-xs font-bold text-[#D64545]">
              {error}
            </p>
          )}

          <button type="submit" disabled={saving} className="btn-gold w-full">
            {saving && <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />}
            <span>{saving ? 'بنحفظ...' : 'حفظ البيانات'}</span>
          </button>
        </form>
      </div>
    </div>,
    document.body,
  );
}

export function profileNeedsSetup(profile: MyProfile | null): boolean {
  return !isProfileComplete(profile);
}
