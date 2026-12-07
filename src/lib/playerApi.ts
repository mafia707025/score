import { supabase } from './supabase';
import { normalizeDigits } from '../utils/championshipLogic';

/**
 * كل حاجات حساب اللاعب بتيجي من Supabase.
 * البروفايل والرصيد من my_profile()، والحركات من my_transactions()،
 * والانضمام من register_with_balance() — الخصم بيحصل على السيرفر بس.
 */

export interface MyProfile {
  userId: string | null;
  code: string | null;
  fullName: string | null;
  email: string | null;
  phone: string | null;
  role: string | null;
  balance: number | null;
}

export interface BalanceTransaction {
  id: string;
  amount: number | null;
  direction: 'in' | 'out' | 'unknown';
  label: string | null;
  createdAtISO: string | null;
  balanceAfter: number | null;
}

export class BookingNotReadyError extends Error {
  constructor() {
    super('الحجز أونلاين لسه بيتفعّل — كلّمنا على واتساب ونحجزلك.');
    this.name = 'BookingNotReadyError';
  }
}

export class SessionExpiredError extends Error {
  constructor() {
    super('جلسة الدخول انتهت — سجّل دخول تاني وأكمل الحجز.');
    this.name = 'SessionExpiredError';
  }
}

export class AlreadyRegisteredError extends Error {
  constructor() {
    super('انت مسجل في البطولة دي بالفعل — مكانك محفوظ.');
    this.name = 'AlreadyRegisteredError';
  }
}

export class InsufficientBalanceError extends Error {
  constructor() {
    super('رصيدك مش كافي — اشحن رصيدك الأول.');
    this.name = 'InsufficientBalanceError';
  }
}

type Row = Record<string, unknown>;

function firstString(row: Row, keys: string[]): string | null {
  for (const key of keys) {
    const value = row[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
    if (typeof value === 'number') return String(value);
  }
  return null;
}

function firstNumber(row: Row, keys: string[]): number | null {
  for (const key of keys) {
    const value = row[key];
    if (typeof value === 'number' && Number.isFinite(value)) return value;
    if (typeof value === 'string' && value.trim() && Number.isFinite(Number(value))) {
      return Number(value);
    }
  }
  return null;
}

function asRow(value: unknown): Row | null {
  if (Array.isArray(value)) {
    const first = value[0];
    return first && typeof first === 'object' ? (first as Row) : null;
  }
  return value && typeof value === 'object' ? (value as Row) : null;
}

function mapProfileRow(row: Row, userId: string | null): MyProfile {
  return {
    userId,
    code: firstString(row, ['user_code', 'player_code', 'code', 'member_code', 'id']),
    fullName: firstString(row, ['full_name', 'name', 'display_name', 'player_name']),
    email: firstString(row, ['email']),
    phone: firstString(row, ['phone', 'whatsapp', 'mobile']),
    role: firstString(row, ['role']),
    balance: firstNumber(row, ['balance', 'balance_egp', 'wallet_balance', 'credit', 'current_balance']),
  };
}

/** بيقرأ البروفايل عن طريق my_profile()، ولو مش متاحة بيرجع للجدول مباشرة. */
export async function fetchMyProfile(userId: string | null): Promise<MyProfile | null> {
  const { data: rpcData, error: rpcError } = await supabase.rpc('my_profile');
  if (!rpcError) {
    const row = asRow(rpcData);
    if (row) return mapProfileRow(row, userId);
  }

  if (!userId) return null;

  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error || !data) return null;
  return mapProfileRow(data as Row, userId);
}

export function isProfileComplete(profile: MyProfile | null): boolean {
  if (!profile) return false;
  return Boolean(profile.fullName?.trim()) && Boolean(profile.phone?.trim());
}

export function cleanPhone(input: string): string {
  return normalizeDigits(input).replace(/[\s\-()+]/g, '');
}

export function isValidPhone(input: string): boolean {
  const cleaned = cleanPhone(input);
  return /^(01[0125]\d{8}|201[0125]\d{8}|\d{10,15})$/.test(cleaned);
}

/**
 * حفظ اسم ورقم اللاعب في البروفايل.
 * الأعمدة المسموحة للمستخدم: full_name و phone بس — الإيميل بييجي من جوجل
 * وrole/is_active ملك الإدارة، فأي محاولة لكتابتهم بترجع permission denied.
 */
export async function saveMyProfile(
  userId: string,
  input: { fullName: string; phone: string },
): Promise<void> {
  const payload = {
    full_name: input.fullName.trim(),
    phone: cleanPhone(input.phone),
  };

  const { data, error } = await supabase
    .from('user_profiles')
    .update(payload)
    .eq('id', userId)
    .select('id');

  if (error) {
    throw new Error('مش قادرين نحفظ بياناتك دلوقتي، حاول تاني.');
  }
  if (data && data.length > 0) return;

  // مفيش صف لسه (لو التريجر مش شغال) — نعمل الصف بالأعمدة المسموحة بس
  const { error: insertError } = await supabase
    .from('user_profiles')
    .insert({ id: userId, ...payload });

  if (insertError) {
    throw new Error('مش قادرين نحفظ بياناتك دلوقتي، حاول تاني.');
  }
}

/** سجل الشحن والخصم من my_transactions(). */
export async function fetchMyTransactions(): Promise<BalanceTransaction[]> {
  const { data, error } = await supabase.rpc('my_transactions');
  if (error || !data) return [];

  const rows: Row[] = Array.isArray(data) ? (data as Row[]) : [];
  return rows.map((row, index) => {
    const amount = firstNumber(row, ['amount', 'amount_egp', 'value', 'delta', 'change']);
    const rawType = (firstString(row, ['type', 'kind', 'transaction_type', 'direction']) ?? '').toLowerCase();
    let direction: BalanceTransaction['direction'] = 'unknown';
    if (rawType.includes('top') || rawType.includes('deposit') || rawType.includes('credit') || rawType.includes('charge_up')) {
      direction = 'in';
    } else if (rawType.includes('deduct') || rawType.includes('withdraw') || rawType.includes('debit') || rawType.includes('book') || rawType.includes('charge')) {
      direction = 'out';
    } else if (amount !== null) {
      direction = amount >= 0 ? 'in' : 'out';
    }

    return {
      id: firstString(row, ['id', 'transaction_id']) ?? `tx-${index}`,
      amount: amount === null ? null : Math.abs(amount),
      direction,
      label: firstString(row, ['description', 'reason', 'note', 'label', 'title', 'reference']),
      createdAtISO: firstString(row, ['created_at', 'created', 'inserted_at', 'date_time', 'at']),
      balanceAfter: firstNumber(row, ['balance_after', 'balance', 'running_balance']),
    };
  });
}

export interface BookingResult {
  registrationId: string | null;
  newBalance: number | null;
}

/**
 * الانضمام للبطولة — الخصم كله على السيرفر عن طريق register_with_balance.
 * ممنوع أي خصم من المتصفح.
 */
export async function registerWithBalance(
  tournamentId: string,
  teamName: string,
): Promise<BookingResult> {
  const { data, error } = await supabase.rpc('register_with_balance', {
    p_tournament_id: tournamentId,
    p_team_name: teamName,
  });

  if (error) {
    const code = error.code ?? '';
    const message = (error.message ?? '').toLowerCase();
    if (code === 'PGRST202' || code === '42883' || message.includes('could not find the function')) {
      throw new BookingNotReadyError();
    }
    if (
      code === 'PGRST301' ||
      code === '401' ||
      message.includes('login required') ||
      message.includes('jwt') ||
      message.includes('not authenticated')
    ) {
      throw new SessionExpiredError();
    }
    if (
      code === '23505' ||
      message.includes('already') ||
      message.includes('duplicate') ||
      message.includes('مسجل')
    ) {
      throw new AlreadyRegisteredError();
    }
    if (message.includes('balance') || message.includes('رصيد') || code === '23514') {
      throw new InsufficientBalanceError();
    }
    throw new Error('الحجز مشتمش، حاول تاني.');
  }

  const row = asRow(data) ?? {};
  return {
    registrationId: firstString(row, ['registration_id', 'id']),
    newBalance: firstNumber(row, ['new_balance', 'balance', 'balance_after']),
  };
}
