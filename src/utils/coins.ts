/**
 * عملات SCORE — كل حاجة في الموقع بالعملات مش بالجنيه.
 * الشراء: 1 عملة = 1 جنيه. السحب فلوس: 1 عملة = 0.80 جنيه
 * (سعر البيع أقل من سعر الشراء عمدًا عشان محدش يشتري عملات
 * ويبيعها بنفس السعر).
 */

export const CASHOUT_RATE = 0.8;
export const CASHOUT_MIN_COINS = 100;

export interface RechargePackage {
  coins: number;
  bonus: number;
  total: number;
}

export const RECHARGE_PACKAGES: RechargePackage[] = [
  { coins: 100, bonus: 0, total: 100 },
  { coins: 250, bonus: 25, total: 275 },
  { coins: 500, bonus: 75, total: 575 },
  { coins: 1000, bonus: 200, total: 1200 },
];

/** صيغة العملة بالعربي: 1 عملة، 2 عملتان، 3–10 عملات، 11+ عملة */
export function formatCoins(value: number | null | undefined): string {
  const n = Math.trunc(Math.abs(Number(value) || 0));
  const shown = n.toLocaleString('en-US');
  if (n === 1) return '1 عملة';
  if (n === 2) return 'عملتان';
  if (n >= 3 && n <= 10) return `${shown} عملات`;
  return `${shown} عملة`;
}

export function formatCoinsShort(value: number | null | undefined): string {
  return formatCoins(value);
}

export function cashoutEgp(coins: number): number {
  return Math.round(coins * CASHOUT_RATE * 100) / 100;
}

export function isValidCashoutRate(rate: number): boolean {
  return Number.isFinite(rate) && rate >= 0.1 && rate < 1;
}

export function isValidCashoutMinCoins(min: number): boolean {
  return Number.isInteger(min) && min >= 10;
}
