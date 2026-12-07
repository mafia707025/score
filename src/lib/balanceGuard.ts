import { useCallback } from 'react';
import type { MyProfile } from './playerApi';
import { formatCoins } from '../utils/coins';

/**
 * قاعدة واحدة للرصيد في كل الموقع: **الرصيد المجهول مش صفر**.
 *
 * لو قراءة البروفايل فشلت (شبكة، جلسة منتهية، RPC رجع شكل غريب) الرصيد
 * بيبقى `null` — وساعتها:
 *   - مينفعش نعرضه 0، بنعرض «—».
 *   - مينفعش نعتبره "يكفي" — أي زرار بيصرف عملات يتقفل.
 *
 * السبب: العميل اللي شايف 0 ممكن يفتكره رصيده الحقيقي، واللي شايف
 * "يكفي" ممكن يحجز ويفشل بعد ما ضغط. الاتنين معلومة غلط للي بيدفع.
 */
export function isBalanceKnown(profile: MyProfile | null | undefined): boolean {
  return profile?.balance != null && Number.isFinite(profile.balance);
}

/** الرصيد كرقم لو معروف، وإلا `null` — استخدمه مع `canAfford`. */
export function knownBalance(profile: MyProfile | null | undefined): number | null {
  return isBalanceKnown(profile) ? (profile as MyProfile).balance : null;
}

/** «—» لما الرصيد مجهول، والعملات لما يكون معروف. */
export function balanceText(profile: MyProfile | null | undefined): string {
  const value = knownBalance(profile);
  return value === null ? '—' : formatCoins(value);
}

/** الرصيد المجهول = مش كفاية. عشان محدش يحجز وهو مش شايف رصيده. */
export function canAfford(profile: MyProfile | null | undefined, fee: number): boolean {
  const value = knownBalance(profile);
  return value !== null && value >= fee;
}

/**
 * نفس القاعدة في هوك جاهز للاستخدام في أي كومبوننت:
 *
 *   const { known, balance, display, canAfford } = useBalanceGuard(profile);
 */
export function useBalanceGuard(profile: MyProfile | null | undefined) {
  const value = knownBalance(profile);
  const known = value !== null;
  const check = useCallback(
    (fee: number) => value !== null && value >= fee,
    [value],
  );
  return {
    known,
    balance: value,
    display: value === null ? '—' : formatCoins(value),
    canAfford: check,
  };
}
