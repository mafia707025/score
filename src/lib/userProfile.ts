import { supabase } from './supabase';
import { normalizeDigits } from '../utils/championshipLogic';

export interface UserProfile {
  id: string;
  user_code: string | null;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  role: string | null;
}

export interface ProfileInput {
  fullName: string;
  phone: string;
  email: string;
}

const PROFILE_COLUMNS = 'id, user_code, full_name, email, phone, role';

export function cleanPhone(input: string): string {
  return normalizeDigits(input).replace(/[\s\-()+]/g, '');
}

export function isValidPhone(input: string): boolean {
  const cleaned = cleanPhone(input);
  return /^(01[0125]\d{8}|201[0125]\d{8}|\d{10,15})$/.test(cleaned);
}

export function isProfileComplete(profile: UserProfile | null): boolean {
  if (!profile) return false;
  return Boolean(profile.full_name?.trim()) && Boolean(profile.phone?.trim());
}

export async function fetchUserProfile(userId: string): Promise<UserProfile | null> {
  const { data, error } = await supabase
    .from('user_profiles')
    .select(PROFILE_COLUMNS)
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    // 42P01 = الجدول لسه مش موجود، PGRST116 = مفيش صف — الحالتين مش خطأ قاتل
    if (error.code === '42P01' || error.code === 'PGRST116') return null;
    throw new Error('مش قادرين نجيب بيانات حسابك دلوقتي، حاول تاني.');
  }

  return (data as UserProfile | null) ?? null;
}

export async function saveUserProfile(userId: string, input: ProfileInput): Promise<UserProfile> {
  const fullName = input.fullName.trim();
  const phone = cleanPhone(input.phone);
  const email = input.email.trim().toLowerCase();

  const payload = { full_name: fullName, phone, email };

  const { data: updated, error: updateError } = await supabase
    .from('user_profiles')
    .update(payload)
    .eq('id', userId)
    .select(PROFILE_COLUMNS);

  if (updateError) {
    throw new Error('مش قادرين نحفظ بياناتك دلوقتي، حاول تاني.');
  }

  if (updated && updated.length > 0) {
    return updated[0] as UserProfile;
  }

  // مفيش صف لسه (لو التريجر مش شغال) — نعمله بنفسنا
  const { data: inserted, error: insertError } = await supabase
    .from('user_profiles')
    .insert({ id: userId, ...payload, role: 'player', is_active: true })
    .select(PROFILE_COLUMNS)
    .single();

  if (insertError || !inserted) {
    throw new Error('مش قادرين نحفظ بياناتك دلوقتي، حاول تاني.');
  }

  return inserted as UserProfile;
}
