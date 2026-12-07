import { supabase } from './supabase';
import { normalizeDigits } from '../utils/championshipLogic';

/**
 * كل حاجات حساب اللاعب بتيجي من Supabase.
 * البروفايل والرصيد من my_profile()، والحركات من my_transactions()،
 * والانضمام من register_with_balance() — الخصم بيحصل على السيرفر بس.
 * كل الأسعار بالعملات، مش بالجنيه.
 */

export interface MyProfile {
  userId: string | null;
  code: string | null;
  fullName: string | null;
  email: string | null;
  phone: string | null;
  gameHandle: string | null;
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

export interface AppNotification {
  id: string;
  title: string | null;
  body: string | null;
  type: string | null;
  isRead: boolean;
  createdAtISO: string | null;
}

export interface StoreItem {
  id: string;
  name: string | null;
  description: string | null;
  priceCoins: number;
  stock: number;
  isActive: boolean;
}

export interface StoreOrder {
  id: string;
  itemName: string | null;
  priceCoins: number | null;
  status: string | null;
  createdAtISO: string | null;
}

export interface CashoutRequest {
  id: string;
  coins: number | null;
  egpAmount: number | null;
  cashNumber: string | null;
  status: string | null;
  createdAtISO: string | null;
}

export type ExchangeMethod = 'vodafone_cash' | 'instant' | 'paypal';

export interface ExchangeRequest {
  id: string;
  coins: number | null;
  method: ExchangeMethod | string | null;
  /** رقم فودافون كاش أو إيميل باي بال حسب الطريقة */
  target: string | null;
  payoutAmount: number | null;
  payoutCurrency: string | null;
  status: string | null;
  createdAtISO: string | null;
}

export interface TopupPackage {
  id: string;
  game: string | null;
  title: string | null;
  inGameAmount: string | null;
  priceCoins: number;
}

export interface TopupOrder {
  id: string;
  game: string | null;
  title: string | null;
  inGameAmount: string | null;
  priceCoins: number | null;
  gameId: string | null;
  status: string | null;
  createdAtISO: string | null;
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

export class BookingNotReadyError extends Error {
  constructor() {
    super('الحجز أونلاين مش متاح دلوقتي — حاول تاني.');
    this.name = 'BookingNotReadyError';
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
    gameHandle: firstString(row, ['game_handle', 'game_name', 'in_game_name']),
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

export function cleanCashNumber(input: string): string {
  return normalizeDigits(input).replace(/[\s\-()+]/g, '');
}

export function isValidCashNumber(input: string): boolean {
  const cleaned = cleanCashNumber(input);
  return /^01[0125]\d{8}$/.test(cleaned);
}

export function isValidPaypalEmail(input: string): boolean {
  const cleaned = normalizeDigits(input).trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleaned);
}

/**
 * حفظ بيانات اللاعب في البروفايل.
 * الأعمدة المسموحة للمستخدم: full_name و phone و game_handle بس —
 * الإيميل بييجي من جوجل وrole/is_active ملك الإدارة،
 * فأي محاولة لكتابتهم بترجع permission denied.
 */
export async function saveMyProfile(
  userId: string,
  input: { fullName: string; phone: string; gameHandle?: string },
): Promise<void> {
  const payload = {
    full_name: input.fullName.trim(),
    phone: cleanPhone(input.phone),
    game_handle: (input.gameHandle ?? '').trim(),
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

const TX_TYPE_LABELS: Record<string, { label: string; direction: BalanceTransaction['direction'] }> = {
  topup: { label: 'شحن رصيد', direction: 'in' },
  tournament_fee: { label: 'رسوم بطولة', direction: 'out' },
  refund: { label: 'استرجاع رصيد', direction: 'in' },
  store_purchase: { label: 'شراء من المتجر', direction: 'out' },
  cashout: { label: 'سحب فلوس', direction: 'out' },
  exchange: { label: 'تبديل عملات', direction: 'out' },
  topup_purchase: { label: 'شحن لعبة', direction: 'out' },
};

/** سجل الشحن والخصم من my_transactions(). */
export async function fetchMyTransactions(): Promise<BalanceTransaction[]> {
  const { data, error } = await supabase.rpc('my_transactions');
  if (error || !data) return [];

  const rows: Row[] = Array.isArray(data) ? (data as Row[]) : [];
  return rows.map((row, index) => {
    const amount = firstNumber(row, ['amount', 'amount_egp', 'value', 'delta', 'change']);
    const rawType = (firstString(row, ['type', 'kind', 'transaction_type', 'direction']) ?? '').toLowerCase();
    const known = TX_TYPE_LABELS[rawType];
    const note = firstString(row, ['note', 'description', 'reason', 'label', 'title', 'reference']);
    let direction: BalanceTransaction['direction'] = known?.direction ?? 'unknown';
    if (!known && amount !== null) {
      direction = amount >= 0 ? 'in' : 'out';
    }

    return {
      id: firstString(row, ['id', 'transaction_id']) ?? `tx-${index}`,
      amount: amount === null ? null : Math.abs(amount),
      direction,
      label: note ?? known?.label ?? (direction === 'in' ? 'شحن رصيد' : 'خصم'),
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

/** إشعارات اللاعب من my_notifications(). */
export async function fetchMyNotifications(limit = 20): Promise<AppNotification[]> {
  const { data, error } = await supabase.rpc('my_notifications', { p_limit: limit });
  if (error || !data) return [];
  const rows: Row[] = Array.isArray(data) ? (data as Row[]) : [];
  return rows.map((row, index) => ({
    id: firstString(row, ['id']) ?? `n-${index}`,
    title: firstString(row, ['title']),
    body: firstString(row, ['body']),
    type: firstString(row, ['type']),
    isRead: row['is_read'] === true,
    createdAtISO: firstString(row, ['created_at']),
  }));
}

export async function markAllNotificationsRead(): Promise<void> {
  await supabase.rpc('mark_all_notifications_read');
}

export async function markNotificationsRead(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  await supabase.rpc('mark_notifications_read', { p_ids: ids });
}

/** منتجات المتجر المفعّلة (قراءة عامة). */
export async function fetchStoreItems(): Promise<StoreItem[]> {
  const { data, error } = await supabase
    .from('store_items')
    .select('id, name, description, price_coins, stock, is_active')
    .eq('is_active', true)
    .order('created_at', { ascending: true });
  if (error || !data) return [];
  return (data as Row[]).map((row) => ({
    id: firstString(row, ['id']) ?? '',
    name: firstString(row, ['name']),
    description: firstString(row, ['description']),
    priceCoins: firstNumber(row, ['price_coins']) ?? 0,
    stock: firstNumber(row, ['stock']) ?? -1,
    isActive: row['is_active'] !== false,
  }));
}

export async function buyStoreItem(itemId: string): Promise<{ orderId: string | null; newBalance: number | null }> {
  const { data, error } = await supabase.rpc('buy_store_item', { p_item_id: itemId });
  if (error) {
    const message = (error.message ?? '').toLowerCase();
    if (message.includes('رصيد') || message.includes('balance')) {
      throw new InsufficientBalanceError();
    }
    if (message.includes('out of stock')) {
      throw new Error('المنتج ده خلص من المخزون.');
    }
    throw new Error('الشراء مشتمش، حاول تاني.');
  }
  const row = asRow(data) ?? {};
  return {
    orderId: firstString(row, ['order_id', 'id']),
    newBalance: firstNumber(row, ['new_balance', 'balance']),
  };
}

/** طلبات اللاعب من المتجر. */
export async function fetchMyOrders(): Promise<StoreOrder[]> {
  const { data, error } = await supabase.rpc('my_orders', { p_limit: 20 });
  if (error || !data) return [];
  const rows: Row[] = Array.isArray(data) ? (data as Row[]) : [];
  return rows.map((row, index) => ({
    id: firstString(row, ['id']) ?? `o-${index}`,
    itemName: firstString(row, ['item_name']),
    priceCoins: firstNumber(row, ['price_coins']),
    status: firstString(row, ['status']),
    createdAtISO: firstString(row, ['created_at']),
  }));
}

/** طلب سحب الرصيد فلوس (فودافون كاش). الخصم بيحصل لما الإدارة توافق. */
export async function requestCashout(
  coins: number,
  cashNumber: string,
): Promise<{ requestId: string | null; egpAmount: number | null }> {
  const { data, error } = await supabase.rpc('request_cashout', {
    p_coins: coins,
    p_cash_number: cleanCashNumber(cashNumber),
  });
  if (error) {
    const message = error.message ?? '';
    if (message.includes('الحد الأدنى')) throw new Error(message);
    if (message.includes('فودافون كاش')) throw new Error(message);
    if (message.includes('رصيد')) throw new InsufficientBalanceError();
    throw new Error('الطلب مشتمش، حاول تاني.');
  }
  const row = asRow(data) ?? {};
  return {
    requestId: firstString(row, ['request_id', 'id']),
    egpAmount: firstNumber(row, ['egp_amount']),
  };
}

/** طلبات السحب بتاعة اللاعب. */
export async function fetchMyCashouts(): Promise<CashoutRequest[]> {
  const { data, error } = await supabase.rpc('my_cashouts', { p_limit: 20 });
  if (error || !data) return [];
  const rows: Row[] = Array.isArray(data) ? (data as Row[]) : [];
  return rows.map((row, index) => ({
    id: firstString(row, ['id']) ?? `c-${index}`,
    coins: firstNumber(row, ['coins']),
    egpAmount: firstNumber(row, ['egp_amount']),
    cashNumber: firstString(row, ['cash_number']),
    status: firstString(row, ['status']),
    createdAtISO: firstString(row, ['created_at']),
  }));
}

/**
 * طلب تبديل عملات (فودافون كاش / سحب فوري / باي بال).
 * الخصم بيحصل لما الإدارة توافق — زي طلب السحب بالظبط.
 */
export async function requestExchange(
  coins: number,
  method: ExchangeMethod,
  target: string,
): Promise<{ requestId: string | null; payoutAmount: number | null; payoutCurrency: string | null }> {
  const { data, error } = await supabase.rpc('request_exchange', {
    p_coins: coins,
    p_method: method,
    p_target: target.trim(),
  });
  if (error) {
    const message = error.message ?? '';
    if (
      message.includes('الحد الأدنى') ||
      message.includes('فودافون كاش') ||
      message.includes('باي بال') ||
      message.includes('عدد عملات') ||
      message.includes('البيانات')
    ) {
      throw new Error(message);
    }
    if (message.includes('رصيد')) throw new InsufficientBalanceError();
    throw new Error('الطلب مشتمش، حاول تاني.');
  }
  const row = asRow(data) ?? {};
  return {
    requestId: firstString(row, ['id']),
    payoutAmount: firstNumber(row, ['payout_amount']),
    payoutCurrency: firstString(row, ['payout_currency']),
  };
}

/** طلبات التبديل بتاعة اللاعب (سحب فودافون / فوري / باي بال). */
export async function fetchMyExchanges(): Promise<ExchangeRequest[]> {
  const { data, error } = await supabase.rpc('my_exchanges', { p_limit: 20 });
  if (error || !data) return [];
  const rows: Row[] = Array.isArray(data) ? (data as Row[]) : [];
  return rows.map((row, index) => {
    const method = firstString(row, ['method']);
    const target =
      method === 'paypal'
        ? firstString(row, ['details'])
        : firstString(row, ['cash_number']);
    return {
      id: firstString(row, ['id']) ?? `x-${index}`,
      coins: firstNumber(row, ['coins']),
      method,
      target,
      payoutAmount: firstNumber(row, ['payout_amount']),
      payoutCurrency: firstString(row, ['payout_currency']),
      status: firstString(row, ['status']),
      createdAtISO: firstString(row, ['created_at']),
    };
  });
}

/** باقات شحن الألعاب المفعّلة (قراءة عامة). */
export async function fetchTopupPackages(): Promise<TopupPackage[]> {
  const { data, error } = await supabase
    .from('topup_packages')
    .select('id, game, title, in_game_amount, price_coins')
    .eq('is_active', true)
    .order('created_at', { ascending: true });
  if (error || !data) return [];
  return (data as Row[]).map((row) => ({
    id: firstString(row, ['id']) ?? '',
    game: firstString(row, ['game']),
    title: firstString(row, ['title']),
    inGameAmount: firstString(row, ['in_game_amount']),
    priceCoins: firstNumber(row, ['price_coins']) ?? 0,
  }));
}

/**
 * شراء باقة شحن لعبة بالعملات — الخصم بيحصل على طول،
 * والطلب بيفضل "مستني" لحد ما الإدارة تشحنها لك في اللعبة.
 */
export async function buyTopupPackage(
  packageId: string,
  gameId: string,
): Promise<{ orderId: string | null }> {
  const { data, error } = await supabase.rpc('buy_topup_package', {
    p_package_id: packageId,
    p_game_id: gameId.trim(),
  });
  if (error) {
    const message = error.message ?? '';
    if (message.includes('رصيد')) throw new InsufficientBalanceError();
    if (message.includes('ID بتاعك')) throw new Error(message);
    if (message.includes('package')) throw new Error('الباقة دي مش متاحة دلوقتي.');
    throw new Error('الشراء مشتمش، حاول تاني.');
  }
  const row = asRow(data) ?? {};
  return { orderId: firstString(row, ['id']) };
}

/** طلبات شحن الألعاب بتاعة اللاعب. */
export async function fetchMyTopupOrders(): Promise<TopupOrder[]> {
  const { data, error } = await supabase.rpc('my_topup_orders', { p_limit: 20 });
  if (error || !data) return [];
  const rows: Row[] = Array.isArray(data) ? (data as Row[]) : [];
  return rows.map((row, index) => ({
    id: firstString(row, ['id']) ?? `t-${index}`,
    game: firstString(row, ['game']),
    title: firstString(row, ['title']),
    inGameAmount: firstString(row, ['in_game_amount']),
    priceCoins: firstNumber(row, ['price_coins']),
    gameId: firstString(row, ['game_id']),
    status: firstString(row, ['status']),
    createdAtISO: firstString(row, ['created_at']),
  }));
}
