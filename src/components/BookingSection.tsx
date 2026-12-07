import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Gamepad2,
  Loader2,
  LogIn,
  RefreshCw,
  UserRound,
  Wallet,
} from 'lucide-react';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import type { TournamentItem } from '../types';
import {
  fetchMyProfile,
  isProfileComplete,
  registerWithBalance,
  saveMyProfile,
  type BookingResult,
  type MyProfile,
} from '../lib/playerApi';
import { formatCoins } from '../utils/coins';

/** أقصى محاولة حجز كل 15 ثانية — حماية بسيطة من تكرار الضغط */
const ATTEMPT_COOLDOWN_MS = 15000;

type ErrorKind = 'error' | 'balance' | 'already' | 'session';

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
  const inFlightRef = useRef(false);
  const preAttemptBalanceRef = useRef<number | null>(null);
  const [errorKind, setErrorKind] = useState<ErrorKind>('error');
  const [deductedAnyway, setDeductedAnyway] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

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
  const balanceKnown = balance !== null;
  const canAfford = balanceKnown ? balance >= fee : false;

  // لو الخصم حصل والسيرفر رد بخطأ، لازم نقول للمستخدم بصراحة قبل أي محاولة تانية
  useEffect(() => {
    const before = preAttemptBalanceRef.current;
    if (!error || before === null || balance === null) return;
    if (balance < before) {
      setDeductedAnyway(true);
      preAttemptBalanceRef.current = balance;
    }
  }, [balance, error]);

  const handleRefreshBalance = async () => {
    setRefreshing(true);
    try {
      if (user) await fetchMyProfile(user.id);
    } catch {
      // لو القراءة فشلت برضه، الرسالة اللي على الشاشة كفاية
    } finally {
      setRefreshing(false);
      window.location.reload();
    }
  };

  const handleBook = async () => {
    if (!current) return;
    if (inFlightRef.current) return;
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
    inFlightRef.current = true;
    setSubmitting(true);
    setError('');
    setDone(null);
    setDeductedAnyway(false);
    preAttemptBalanceRef.current = balance;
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
      const name = err instanceof Error ? err.name : '';
      setErrorKind(
        name === 'InsufficientBalanceError'
          ? 'balance'
          : name === 'AlreadyRegisteredError'
            ? 'already'
            : name === 'SessionExpiredError'
              ? 'session'
              : 'error',
      );
      setError(err instanceof Error ? err.message : 'الحجز مشتمش، حاول تاني.');
      setCooldownUntil(lastAttemptRef.current + ATTEMPT_COOLDOWN_MS);
      setNow(Date.now());
      // نقرا الرصيد من السيرفر تاني: لو الخصم حصل والسيرفر رد بخطأ، الرصيد هيبان متغير
      if (user) {
        try {
          const fresh = await fetchMyProfile(user.id);
          const before = preAttemptBalanceRef.current;
          if (fresh?.balance != null && before != null && fresh.balance < before) {
            setDeductedAnyway(true);
          }
        } catch {
          // تجاهل — التحذير بيظهر برضه لو الرصيد اتغير عن طريق الـ props
        }
      }
    } finally {
      inFlightRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <section id="booking" className="scroll-mt-20 py-10 sm:py-14">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <p className="text-xs font-extrabold tracking-wide text-gold-dark">الحجز</p>
        <h2 className="font-display mt-1 text-2xl font-extrabold text-ink sm:text-3xl">
          احجز مكانك
        </h2>

        <div className="card mt-6 p-5 sm:p-6">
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
          ) : !balanceKnown ? (
            <div className="flex flex-col items-start gap-3">
              <p className="inline-flex items-start gap-2 text-sm font-bold text-danger">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                مش قادرين نقرا رصيدك دلوقتي، فمش هنسمح بالحجز لحد ما يظهر — متحاولش تحجز من غير ما
                تشوف رصيدك.
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void handleRefreshBalance()}
                  disabled={refreshing}
                  className="btn-ghost text-sm"
                >
                  <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
                  حدّث رصيدي
                </button>
                <button type="button" onClick={onSignIn} className="btn-gold text-sm">
                  سجّل دخول تاني
                </button>
              </div>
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

              <div className="rounded-xl bg-canvas p-4">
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
                  رصيدك مش كافي — اشحن رصيدك من الإدارة أو وكيل الشحن.
                </p>
              )}

              {deductedAnyway && (
                <p
                  role="alert"
                  className="rounded-xl border border-gold/50 bg-gold/10 px-4 py-3 text-sm font-extrabold text-ink"
                >
                  <AlertTriangle className="ml-1 inline h-4 w-4 text-gold-dark" aria-hidden="true" />
                  رصيدك اتخصم فعلاً — يبدو إن الحجز تم رغم رسالة الخطأ. بص على «تقدمك» الأول، ومتحاولش
                  تحجز تاني لنفس البطولة.
                </p>
              )}

              {error && (
                <div role="alert" className="rounded-xl bg-danger-bg px-4 py-3 text-sm font-bold text-danger">
                  <p>{error}</p>
                  {errorKind === 'session' && (
                    <button type="button" onClick={onSignIn} className="mt-2 text-sm font-extrabold underline">
                      سجّل دخول تاني
                    </button>
                  )}
                </div>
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

              {!done && (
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
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
