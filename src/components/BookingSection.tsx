import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Gamepad2, Loader2, LogIn, UserRound, Wallet } from 'lucide-react';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import type { TournamentItem } from '../types';
import {
  isProfileComplete,
  registerWithBalance,
  saveMyProfile,
  type BookingResult,
  type MyProfile,
} from '../lib/playerApi';
import { formatCoins } from '../utils/coins';
import { canAfford as canAffordWith, isBalanceKnown } from '../lib/balanceGuard';

/** أقصى محاولة حجز كل 15 ثانية — حماية بسيطة من تكرار الضغط */
const ATTEMPT_COOLDOWN_MS = 15000;

interface BookingSectionProps {
  tournaments: TournamentItem[];
  selectedTournamentId: string | null;
  user: SupabaseUser | null;
  profile: MyProfile | null;
  onSelectTournament: (id: string) => void;
  onSignIn: () => void;
  onCompleteProfile: () => void;
  onBooked: (result: BookingResult) => void;
}

export function BookingSection({
  tournaments,
  selectedTournamentId,
  user,
  profile,
  onSelectTournament,
  onSignIn,
  onCompleteProfile,
  onBooked,
}: BookingSectionProps) {
  const openTournaments = useMemo(
    () => tournaments.filter((t) => t.status === 'open' && t.remainingSpots > 0),
    [tournaments],
  );

  const current = useMemo(() => {
    if (selectedTournamentId) {
      const found = tournaments.find((t) => t.id === selectedTournamentId);
      if (found) return found;
    }
    return openTournaments[0] ?? tournaments[0] ?? null;
  }, [selectedTournamentId, tournaments, openTournaments]);

  const [gameHandle, setGameHandle] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState<{ newBalance: number | null; tournament: string } | null>(null);
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const [now, setNow] = useState(Date.now());
  const lastAttemptRef = useRef(0);

  useEffect(() => {
    if (cooldownUntil <= Date.now()) return;
    const timer = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(timer);
  }, [cooldownUntil]);

  const cooldownLeft = Math.max(0, Math.ceil((cooldownUntil - now) / 1000));

  useEffect(() => {
    setGameHandle((prev) => prev || profile?.gameHandle || '');
  }, [profile?.gameHandle]);

  useEffect(() => {
    setError('');
    setDone(null);
  }, [current?.id]);

  const loggedIn = Boolean(user);
  const profileReady = loggedIn && isProfileComplete(profile);
  const balance = profile?.balance ?? null;
  const fee = current?.entryFee ?? 0;
  // الرصيد المجهول مش «يكفي» — القاعدة المشتركة في lib/balanceGuard
  const balanceKnown = isBalanceKnown(profile);
  const canAfford = canAffordWith(profile, fee);

  const handleBook = async () => {
    if (!current) return;
    const nowMs = Date.now();
    if (nowMs - lastAttemptRef.current < ATTEMPT_COOLDOWN_MS) {
      setError('استنى شوية قبل ما تحاول تاني.');
      setCooldownUntil(lastAttemptRef.current + ATTEMPT_COOLDOWN_MS);
      setNow(nowMs);
      return;
    }
    if (!loggedIn) {
      onSignIn();
      return;
    }
    if (!profileReady) {
      onCompleteProfile();
      return;
    }
    const handle = gameHandle.trim();
    if (handle.length < 2) {
      setError('اكتب اسمك داخل اللعبة الأول.');
      return;
    }
    setSubmitting(true);
    setError('');
    setDone(null);
    lastAttemptRef.current = Date.now();
    try {
      const result = await registerWithBalance(current.id, handle);
      // حفظ اسم اللعبة في البروفايل لو لسه مش متسجل
      if (user && (!profile?.gameHandle || profile.gameHandle.trim() !== handle)) {
        try {
          await saveMyProfile(user.id, {
            fullName: profile?.fullName ?? '',
            phone: profile?.phone ?? '',
            gameHandle: handle,
          });
        } catch {
          // الحجز تم — حفظ الاسم خطوة اختيارية
        }
      }
      setDone({ newBalance: result.newBalance, tournament: current.title });
      onBooked(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'الحجز مشتمش، حاول تاني.');
      setCooldownUntil(lastAttemptRef.current + ATTEMPT_COOLDOWN_MS);
      setNow(Date.now());
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="booking" className="scroll-mt-[104px] py-10 sm:py-14">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <p className="eyebrow text-xs font-extrabold tracking-wide text-gold-dark">الحجز</p>
        <h2 className="font-display mt-1 text-2xl font-extrabold text-ink sm:text-3xl">
          احجز مكانك
        </h2>

        <div className="card card-in mt-6 p-5 sm:p-6">
          {!loggedIn ? (
            <div className="flex flex-col items-start gap-3">
              <p className="inline-flex items-center gap-2 text-sm font-bold text-ink">
                <LogIn className="h-4 w-4 text-gold" aria-hidden="true" />
                لازم تسجّل دخول الأول عشان تحجز.
              </p>
              <button type="button" onClick={onSignIn} className="btn-gold px-5 text-sm">
                سجّل دخول
              </button>
            </div>
          ) : !profileReady ? (
            <div className="flex flex-col items-start gap-3">
              <p className="inline-flex items-center gap-2 text-sm font-bold text-ink">
                <UserRound className="h-4 w-4 text-gold" aria-hidden="true" />
                كمّل بياناتك الأول (الاسم والموبايل) وبعدها تقدر تحجز.
              </p>
              <button type="button" onClick={onCompleteProfile} className="btn-gold px-5 text-sm">
                كمّل بياناتك
              </button>
            </div>
          ) : !current ? (
            <p className="text-sm font-bold text-muted">مفيش بطولات متاحة للحجز دلوقتي.</p>
          ) : (
            <div className="space-y-4">
              {openTournaments.length > 1 && (
                <label className="block">
                  <span className="text-xs font-extrabold text-muted">البطولة</span>
                  <select
                    value={current.id}
                    onChange={(e) => onSelectTournament(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-hairline bg-surface px-3 py-3 text-sm font-bold text-ink"
                  >
                    {openTournaments.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <div className="rounded-2xl border border-gold/25 bg-gradient-to-b from-gold/10 to-transparent p-4">
                <p className="font-display text-base font-extrabold text-ink">{current.title}</p>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-bold text-muted tabular-nums">
                  <span>الاشتراك: {formatCoins(fee)}</span>
                  <span className="inline-flex items-center gap-1">
                    <Wallet className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                    رصيدك: {balance === null ? '—' : formatCoins(balance)}
                  </span>
                </div>
              </div>

              <label className="block">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-muted">
                  <Gamepad2 className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                  اسمك داخل اللعبة
                </span>
                <input
                  type="text"
                  value={gameHandle}
                  onChange={(e) => setGameHandle(e.target.value)}
                  placeholder="مثال: Ahmed_FC_99"
                  dir="ltr"
                  className="mt-1.5 w-full rounded-xl border border-hairline bg-surface px-3 py-3 text-left text-sm font-bold text-ink placeholder:text-placeholder focus:border-gold focus:outline-none"
                />
                <span className="mt-1 block text-[11px] font-semibold text-muted">
                  ده الاسم اللي هيلعب بيه خصمك — لازم يطابق اسمك في اللعبة.
                </span>
              </label>

              {!canAfford && (
                <p className="rounded-xl bg-danger-bg px-4 py-3 text-sm font-bold text-danger">
                  {balanceKnown
                    ? 'رصيدك مش كافي — اشحن رصيدك من الإدارة أو وكيل الشحن.'
                    : 'مش قادرين نقرا رصيدك دلوقتي — حدّث الصفحة وجرّب تاني، ومتحاولش تحجز قبل ما تشوف رصيدك.'}
                </p>
              )}

              {error && (
                <p role="alert" className="rounded-xl bg-danger-bg px-4 py-3 text-sm font-bold text-danger">
                  {error}
                </p>
              )}

              {done && (
                <div className="rounded-xl border border-gold/40 bg-gold/10 p-4">
                  <p className="inline-flex items-center gap-2 font-display text-base font-extrabold text-ink">
                    <CheckCircle2 className="h-5 w-5 text-success" aria-hidden="true" />
                    تم حجز مكانك في {done.tournament}
                  </p>
                  <p className="mt-1 text-sm font-bold text-muted tabular-nums">
                    رصيدك بعد الحجز: {done.newBalance === null ? '—' : formatCoins(done.newBalance)}
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={() => void handleBook()}
                disabled={submitting || !canAfford || cooldownLeft > 0}
                className="btn-gold w-full text-sm sm:w-auto"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    بنحجز...
                  </>
                ) : cooldownLeft > 0 ? (
                  `استنى ${cooldownLeft} ثانية`
                ) : (
                  `احجز واخصم ${formatCoins(fee)}`
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
