import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, Info, Loader2, LogIn, RefreshCw, UserRound, Wallet } from 'lucide-react';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import { BALANCE_BOOKING_ENABLED, WHATSAPP_DIRECT_URL, WHATSAPP_TOPUP_URL } from '../data/constants';
import type { TournamentItem } from '../types';
import {
  isProfileComplete,
  registerWithBalance,
  type BookingResult,
  type MyProfile,
} from '../lib/playerApi';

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
  onRefreshAccount: () => Promise<void>;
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
  onRefreshAccount,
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

  const [teamName, setTeamName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [errorKind, setErrorKind] = useState<ErrorKind>('error');
  const [done, setDone] = useState<{
    newBalance: number | null;
    registrationId: string | null;
    tournament: string;
  } | null>(null);
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const [now, setNow] = useState(Date.now());
  const lastAttemptRef = useRef(0);
  const inFlightRef = useRef(false);
  const [refreshing, setRefreshing] = useState(false);
  const [deductedAnyway, setDeductedAnyway] = useState(false);
  const preAttemptBalanceRef = useRef<number | null>(null);

  useEffect(() => {
    if (cooldownUntil <= Date.now()) return;
    const timer = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(timer);
  }, [cooldownUntil]);

  const cooldownLeft = Math.max(0, Math.ceil((cooldownUntil - now) / 1000));

  useEffect(() => {
    setTeamName((prev) => prev || profile?.fullName || '');
  }, [profile?.fullName]);

  useEffect(() => {
    setError('');
    setDone(null);
    setDeductedAnyway(false);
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

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await onRefreshAccount();
    } finally {
      setRefreshing(false);
    }
  };

  const handleBook = async () => {
    if (!current) return;
    if (inFlightRef.current) return;
    const nowMs = Date.now();
    if (nowMs - lastAttemptRef.current < ATTEMPT_COOLDOWN_MS) {
      setError('استنى شوية قبل ما تحاول تاني.');
      setErrorKind('error');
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
    inFlightRef.current = true;
    setSubmitting(true);
    setError('');
    setDone(null);
    setDeductedAnyway(false);
    preAttemptBalanceRef.current = balance;
    lastAttemptRef.current = Date.now();
    try {
      const result = await registerWithBalance(current.id, teamName.trim() || profile?.fullName || '');
      setDone({
        newBalance: result.newBalance,
        registrationId: result.registrationId,
        tournament: current.title,
      });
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
      await onRefreshAccount().catch(() => undefined);
    } finally {
      inFlightRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <section id="booking" className="scroll-mt-20 py-10 sm:py-14">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <p className="text-xs font-extrabold tracking-wide text-[#A86F0C]">الحجز</p>
        <h2 className="font-display mt-1 text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
          احجز مكانك
        </h2>

        {!BALANCE_BOOKING_ENABLED ? (
          <div className="card mt-6 p-5 sm:p-6">
            <div className="flex items-start gap-3 rounded-xl bg-[rgba(245,176,65,0.10)] p-4">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#A86F0C]" aria-hidden="true" />
              <div>
                <p className="text-sm font-extrabold text-[#0F172A]">الحجز أونلاين لسه بيتفعّل</p>
                <p className="mt-1 text-sm leading-relaxed text-[#5C6B7F]">
                  دلوقتي مفيش أي خصم من رصيدك ولا أي حجز بيتأكد من الموقع. لحد ما يشتغل، احجز معانا
                  على واتساب والإدارة بتأكد مكانك.
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a href={WHATSAPP_DIRECT_URL} target="_blank" rel="noreferrer" className="btn-gold text-sm">
                احجز على واتساب
              </a>
              {!loggedIn && (
                <button type="button" onClick={onSignIn} className="btn-ghost text-sm">
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  سجّل دخول (اختياري)
                </button>
              )}
            </div>

            {loggedIn && current && (
              <div className="mt-4 rounded-xl bg-[#F6F8FB] p-4">
                <p className="font-display text-base font-extrabold text-[#0F172A]">{current.title}</p>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-bold text-[#5C6B7F] tabular-nums">
                  <span>الاشتراك: {fee} جنيه</span>
                  <span className="inline-flex items-center gap-1">
                    <Wallet className="h-3.5 w-3.5 text-[#F5B041]" aria-hidden="true" />
                    رصيدك: {balance === null ? '—' : `${balance} جنيه`}
                  </span>
                </div>
                {!profileReady && (
                  <button type="button" onClick={onCompleteProfile} className="btn-ghost mt-3 text-xs">
                    <UserRound className="h-4 w-4" aria-hidden="true" />
                    كمّل بياناتك
                  </button>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="card mt-6 p-5 sm:p-6">
            {!loggedIn ? (
              <div className="flex flex-col items-start gap-3">
                <p className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                  <LogIn className="h-4 w-4 text-[#F5B041]" aria-hidden="true" />
                  لازم تسجّل دخول الأول عشان تحجز.
                </p>
                <p className="text-sm text-[#5C6B7F]">
                  الحجز بيتخصم من رصيدك فورًا، ومكانك بيتأكد على طول.
                </p>
                <button type="button" onClick={onSignIn} className="btn-gold px-5 text-sm">
                  سجّل دخول
                </button>
              </div>
            ) : !profileReady ? (
              <div className="flex flex-col items-start gap-3">
                <p className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                  <UserRound className="h-4 w-4 text-[#F5B041]" aria-hidden="true" />
                  كمّل بياناتك الأول (الاسم والموبايل) وبعدها تقدر تحجز.
                </p>
                <button type="button" onClick={onCompleteProfile} className="btn-gold px-5 text-sm">
                  كمّل بياناتك
                </button>
              </div>
            ) : !balanceKnown ? (
              <div className="flex flex-col items-start gap-3">
                <p className="inline-flex items-start gap-2 text-sm font-bold text-[#D64545]">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  مش قادرين نقرا رصيدك دلوقتي، فمش هنسمح بالحجز لحد ما يظهر. متحاولش تحجز من غير ما
                  تشوف رصيدك.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void handleRefresh()}
                    disabled={refreshing}
                    className="btn-ghost text-sm"
                  >
                    <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
                    حدّث رصيدي
                  </button>
                  <a href={WHATSAPP_DIRECT_URL} target="_blank" rel="noreferrer" className="btn-gold text-sm">
                    كلّمنا على واتساب
                  </a>
                </div>
              </div>
            ) : !current ? (
              <p className="text-sm font-bold text-[#5C6B7F]">مفيش بطولات متاحة للحجز دلوقتي.</p>
            ) : (
              <div className="space-y-4">
                {openTournaments.length > 1 && (
                  <label className="block">
                    <span className="text-xs font-extrabold text-[#5C6B7F]">البطولة</span>
                    <select
                      value={current.id}
                      onChange={(e) => onSelectTournament(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#E3E9F1] bg-white px-3 py-3 text-sm font-bold text-[#0F172A]"
                    >
                      {openTournaments.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.title}
                        </option>
                      ))}
                    </select>
                  </label>
                )}

                <div className="rounded-xl bg-[#F6F8FB] p-4">
                  <p className="font-display text-base font-extrabold text-[#0F172A]">{current.title}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-bold text-[#5C6B7F] tabular-nums">
                    <span>الاشتراك: {fee} جنيه</span>
                    <span className="inline-flex items-center gap-1">
                      <Wallet className="h-3.5 w-3.5 text-[#F5B041]" aria-hidden="true" />
                      رصيدك: {balance === null ? '—' : `${balance} جنيه`}
                    </span>
                  </div>
                </div>

                <label className="block">
                  <span className="text-xs font-extrabold text-[#5C6B7F]">الاسم في القرعة</span>
                  <input
                    type="text"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    placeholder="اسمك زي ما تحب يظهر"
                    className="mt-1.5 w-full rounded-xl border border-[#E3E9F1] bg-white px-3 py-3 text-sm font-bold text-[#0F172A] placeholder:font-normal placeholder:text-[#93A1B3]"
                  />
                </label>

                <div aria-live="polite" className="space-y-3">
                  {!canAfford && (
                    <div className="rounded-xl bg-[#FDEEEE] p-4">
                      <p className="text-sm font-bold text-[#D64545]">رصيدك مش كافي — اشحن رصيدك الأول.</p>
                      <a
                        href={WHATSAPP_TOPUP_URL}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2 inline-flex items-center gap-1 text-sm font-extrabold text-[#A86F0C] underline"
                      >
                        اشحن رصيدك على واتساب
                      </a>
                    </div>
                  )}

                  {deductedAnyway && (
                    <div className="rounded-xl border border-[rgba(245,176,65,0.5)] bg-[rgba(245,176,65,0.12)] p-4">
                      <p className="inline-flex items-start gap-2 text-sm font-extrabold text-[#0F172A]">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#A86F0C]" aria-hidden="true" />
                        رصيدك اتخصم فعلاً — يبدو إن الحجز تم رغم رسالة الخطأ. بص على «تقدمك» الأول،
                        ومتحاولش تحجز تاني لنفس البطولة.
                      </p>
                    </div>
                  )}

                  {error && (
                    <div
                      className={`rounded-xl p-4 ${
                        errorKind === 'already'
                          ? 'bg-[#EEF2F7] text-[#0F172A]'
                          : 'bg-[#FDEEEE] text-[#D64545]'
                      }`}
                    >
                      <p className="inline-flex items-start gap-2 text-sm font-bold">
                        {errorKind === 'already' && (
                          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                        )}
                        {error}
                      </p>
                      {errorKind === 'balance' && (
                        <a
                          href={WHATSAPP_TOPUP_URL}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-2 inline-block text-sm font-extrabold underline"
                        >
                          اشحن رصيدك على واتساب
                        </a>
                      )}
                      {errorKind === 'session' && (
                        <button
                          type="button"
                          onClick={onSignIn}
                          className="mt-2 inline-block text-sm font-extrabold underline"
                        >
                          سجّل دخول تاني
                        </button>
                      )}
                      {errorKind === 'error' && (
                        <a
                          href={WHATSAPP_DIRECT_URL}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-2 inline-block text-sm font-extrabold underline"
                        >
                          كلّمنا على واتساب
                        </a>
                      )}
                    </div>
                  )}

                  {done && (
                    <div className="rounded-xl border border-[rgba(245,176,65,0.4)] bg-[rgba(245,176,65,0.10)] p-4">
                      <p className="inline-flex items-center gap-2 font-display text-base font-extrabold text-[#0F172A]">
                        <CheckCircle2 className="h-5 w-5 text-[#1F8A5B]" aria-hidden="true" />
                        تم حجز مكانك في {done.tournament}
                      </p>
                      <p className="mt-1 text-sm font-bold text-[#5C6B7F] tabular-nums">
                        رصيدك بعد الحجز: {done.newBalance === null ? '—' : `${done.newBalance} جنيه`}
                      </p>
                      {done.registrationId && (
                        <p className="mt-0.5 text-xs font-bold text-[#5C6B7F]">
                          رقم الحجز:{' '}
                          <span className="font-brand text-sm tracking-wide text-[#0F172A]" dir="ltr">
                            {done.registrationId.slice(0, 8).toUpperCase()}
                          </span>
                        </p>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          document.getElementById('progress')?.scrollIntoView({ behavior: 'smooth' })
                        }
                        className="btn-ghost mt-3 text-xs"
                      >
                        شوف ماتشاتك في «تقدمك»
                      </button>
                    </div>
                  )}
                </div>

                <p className="text-xs font-semibold text-[#5C6B7F]">
                  المبلغ بيتخصم من رصيدك على السيرفر، ومش بيتخصم تاني لو ضغطت مرتين.
                </p>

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
                    `احجز واخصم ${fee} جنيه`
                  )}
                </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
