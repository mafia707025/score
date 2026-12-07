import { useState, type FormEvent } from 'react';
import { Check, CheckCircle2, Clock, Copy, Loader2, MessageCircle } from 'lucide-react';
import {
  BILLIARDS_IMAGES,
  CHAMPIONSHIP_RULES,
  TOURNAMENT_STATUS_LABELS,
  VODAFONE_CASH_NUMBER,
} from '../data/constants';
import type {
  PlayerRegistrationErrors,
  PlayerRegistrationInput,
  RegistrationConfirmation,
  TournamentItem,
} from '../types';
import {
  buildIndividualWhatsAppUrl,
  getGameCategoryLabel,
  validateIndividualRegistration,
} from '../utils/championshipLogic';

interface RegistrationSectionProps {
  tournaments: TournamentItem[];
  selectedTournament: TournamentItem | null;
  loading: boolean;
  onSelectTournament: (tournamentId: string) => void;
  onRegisterPlayer: (
    tournament: TournamentItem,
    input: PlayerRegistrationInput,
  ) => Promise<RegistrationConfirmation>;
}

export function RegistrationSection({
  tournaments,
  selectedTournament,
  loading,
  onSelectTournament,
  onRegisterPlayer,
}: RegistrationSectionProps) {
  const [playerName, setPlayerName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [errors, setErrors] = useState<PlayerRegistrationErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<RegistrationConfirmation | null>(null);
  const [copied, setCopied] = useState(false);
  const [chalkImgError, setChalkImgError] = useState(false);

  const openTournaments = tournaments.filter((t) => t.status === 'open' && t.remainingSpots > 0);
  const activeTournament = selectedTournament ?? openTournaments[0] ?? tournaments[0] ?? null;

  const canRegister =
    !loading &&
    activeTournament !== null &&
    activeTournament.status === 'open' &&
    activeTournament.remainingSpots > 0;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!activeTournament || !canRegister) return;

    const input: PlayerRegistrationInput = { playerName, whatsapp };
    const validationErrors = validateIndividualRegistration(input);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitError('');
    setSubmitting(true);
    try {
      const created = await onRegisterPlayer(activeTournament, input);
      setConfirmation(created);
      setPlayerName('');
      setWhatsapp('');
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'حصلت مشكلة في التسجيل، حاول تاني.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyNumber = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(VODAFONE_CASH_NUMBER);
      } else {
        const tempInput = document.createElement('input');
        tempInput.value = VODAFONE_CASH_NUMBER;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    }
  };

  const whatsAppUrl = confirmation
    ? buildIndividualWhatsAppUrl({
        tournamentTitle: confirmation.tournamentTitle,
        playerName: confirmation.playerName,
        whatsapp: confirmation.whatsapp,
        entryFee: confirmation.entryFee,
      })
    : '';

  return (
    <section id="register" className="border-b border-white/10 bg-[#0E141B] py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Right Column (7 cols): Quick Registration Form + Vodafone Cash */}
          <div className="rounded-[20px] border border-white/10 bg-[#11161E] p-6 sm:p-8 lg:col-span-7">
            <div className="border-b border-white/10 pb-5">
              <p className="text-xs font-extrabold tracking-wide text-[#F5B041]">التسجيل في البطولة</p>
              <h2 className="font-display mt-1.5 text-2xl font-extrabold text-white sm:text-3xl">
                سجّل اسمك واحجز مكانك
              </h2>
              <p className="mt-2 text-sm text-[#94A2B3]">
                اكتب اسمك الكامل ورقم الواتساب بس — رقم تليفونك بيكون سري ومبيظهرش لأي حد.
              </p>
            </div>

            {confirmation ? (
              <div className="mt-6 space-y-5" role="status" aria-live="polite">
                <div className="flex items-start gap-3 rounded-[16px] border border-[#F5B041]/25 bg-[#F5B041]/[0.07] p-4">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#F5B041]"
                    aria-hidden="true"
                  />
                  <div className="text-sm leading-relaxed text-[#C9D3DF]">
                    <p className="font-display text-base font-extrabold text-[#F2F5F9]">تم تسجيلك بنجاح!</p>
                    <p className="mt-1 text-xs text-[#C9D3DF]">
                      البطولة: <strong className="text-white">{confirmation.tournamentTitle}</strong>{' '}
                      · اللاعب: <strong className="text-white">{confirmation.playerName}</strong> ·
                      رسوم الاشتراك:{' '}
                      <strong className="text-white tabular-nums">
                        {confirmation.entryFee} جنيه
                      </strong>
                    </p>
                  </div>
                </div>

                <div className="rounded-[20px] border border-white/10 bg-[#11161E] p-5">
                  <p className="text-xs font-semibold text-[#94A2B3]">
                    حوّل رسوم الاشتراك على فودافون كاش على الرقم ده:
                  </p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <span
                      dir="ltr"
                      data-testid="vodafone-cash-number"
                      className="font-brand text-3xl font-extrabold tracking-wider text-[#F5B041] tabular-nums"
                    >
                      {VODAFONE_CASH_NUMBER}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyNumber}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/15 bg-[#13161B] px-4 py-2 text-sm font-bold text-white transition-colors hover:border-[#F5B041] hover:text-[#F5B041]"
                    >
                      {copied ? (
                        <>
                          <Check className="h-4 w-4 text-[#F5B041]" aria-hidden="true" />
                          <span className="text-[#F5B041]">تم النسخ</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" aria-hidden="true" />
                          <span>نسخ الرقم</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="mt-4 flex items-start gap-2.5 border-t border-white/10 pt-3.5 text-xs leading-relaxed text-[#C9D3DF]">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#F5B041]" aria-hidden="true" />
                    <p>
                      مكانك محجوز لمدة <strong className="text-white">30 دقيقة</strong> بس، ابعتلنا
                      صورة التحويل على واتساب عشان نأكد اشتراكك.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <a
                    href={whatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="whatsapp-confirm-link"
                    className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full bg-[#F5B041] px-5 py-3 text-sm font-extrabold text-[#0B0F14] transition-colors hover:bg-[#E5A032]"
                  >
                    <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>ابعت صورة التحويل على واتساب</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => setConfirmation(null)}
                    className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-white/15 bg-transparent px-5 py-3 text-sm font-bold text-[#C9D3DF] transition-colors hover:border-white/35 hover:text-white"
                  >
                    سجّل لاعب تاني
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
                {!loading && !canRegister && (
                  <div className="rounded-xl border border-[#F5B041]/30 bg-[#1B1810] px-4 py-3.5 text-sm font-semibold text-[#F8CE8A]">
                    {!activeTournament
                      ? 'مفيش بطولة مفتوحة للتسجيل دلوقتي — أول ما البطولة تنزل هتقدر تسجّل من هنا على طول.'
                      : `التسجيل مقفول دلوقتي (${TOURNAMENT_STATUS_LABELS[activeTournament.status]}).`}
                  </div>
                )}

                {openTournaments.length > 0 && (
                  <div>
                    <label
                      htmlFor="reg-tournament-select"
                      className="mb-2 block text-sm font-bold text-[#F2F5F9]"
                    >
                      اختار البطولة
                    </label>
                    <select
                      id="reg-tournament-select"
                      value={activeTournament?.id ?? ''}
                      onChange={(e) => onSelectTournament(e.target.value)}
                      className="min-h-[48px] w-full rounded-xl border border-white/15 bg-[#0E141B] px-4 py-2.5 text-sm font-bold text-white focus:border-[#F5B041] focus:outline-none"
                    >
                      {openTournaments.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.title} ({getGameCategoryLabel(item.category)} — {item.entryFee} جنيه)
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="reg-player-name"
                    className="mb-2 block text-sm font-bold text-[#F2F5F9]"
                  >
                    اسمك الكامل
                  </label>
                  <input
                    id="reg-player-name"
                    type="text"
                    value={playerName}
                    disabled={!canRegister || submitting}
                    onChange={(e) => {
                      setPlayerName(e.target.value);
                      if (errors.playerName) {
                        setErrors((prev) => ({ ...prev, playerName: undefined }));
                      }
                    }}
                    placeholder="مثال: أحمد سامي محمود"
                    autoComplete="name"
                    className="min-h-[48px] w-full rounded-xl border border-white/15 bg-[#0E141B] px-4 py-2.5 text-sm text-white placeholder:text-[#94A2B3] focus:border-[#F5B041] focus:outline-none disabled:opacity-50"
                  />
                  {errors.playerName && (
                    <p role="alert" className="mt-1.5 text-xs font-semibold text-[#EF6B6B]">
                      {errors.playerName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="reg-whatsapp"
                    className="mb-2 block text-sm font-bold text-[#F2F5F9]"
                  >
                    رقم الواتساب (للتواصل وتأكيد حجزك بس)
                  </label>
                  <input
                    id="reg-whatsapp"
                    type="tel"
                    inputMode="tel"
                    dir="ltr"
                    value={whatsapp}
                    disabled={!canRegister || submitting}
                    onChange={(e) => {
                      setWhatsapp(e.target.value);
                      if (errors.whatsapp) {
                        setErrors((prev) => ({ ...prev, whatsapp: undefined }));
                      }
                    }}
                    placeholder="01060291032"
                    autoComplete="tel"
                    className="min-h-[48px] w-full rounded-xl border border-white/15 bg-[#0E141B] px-4 py-2.5 text-left text-sm text-white tabular-nums placeholder:text-[#94A2B3] focus:border-[#F5B041] focus:outline-none disabled:opacity-50"
                  />
                  {errors.whatsapp && (
                    <p role="alert" className="mt-1.5 text-xs font-semibold text-[#EF6B6B]">
                      {errors.whatsapp}
                    </p>
                  )}
                </div>

                {/* Always-visible Vodafone Cash info box with working Copy button */}
                <div className="rounded-xl border border-[#2A3646]/60 bg-[#0E141B] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-[#94A2B3]">
                        الدفع عبر فودافون كاش لتأكيد الحجز:
                      </p>
                      <p
                        dir="ltr"
                        data-testid="vodafone-cash-number"
                        className="font-brand mt-1 text-2xl font-extrabold tracking-wider text-[#F5B041] tabular-nums text-right"
                      >
                        {VODAFONE_CASH_NUMBER}
                      </p>
                    </div>
                    <button
                      type="button"
                      data-testid="copy-vodafone-btn"
                      onClick={handleCopyNumber}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/15 bg-[#13161B] px-4 py-2 text-xs font-extrabold text-white transition-colors hover:border-[#F5B041] hover:text-[#F5B041]"
                    >
                      {copied ? (
                        <>
                          <Check className="h-4 w-4 text-[#F5B041]" aria-hidden="true" />
                          <span className="text-[#F5B041]">تم النسخ</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" aria-hidden="true" />
                          <span>نسخ الرقم</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {submitError && (
                  <p
                    role="alert"
                    className="rounded-xl border border-[#D9534F]/40 bg-[#1B1214] px-4 py-3 text-xs font-semibold text-[#F3A3A3]"
                  >
                    {submitError}
                  </p>
                )}

                <div className="pt-1">
                  <button
                    type="submit"
                    disabled={!canRegister || submitting}
                    className={`flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-base font-extrabold transition-colors ${
                      canRegister && !submitting
                        ? 'bg-[#F5B041] text-[#F2F5F9] hover:bg-[#E5A032]'
                        : 'cursor-not-allowed bg-[#0E141B] text-[#94A2B3] dark:bg-[#232A33] dark:text-[#94A2B3]'
                    }`}
                  >
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                    <span>
                      {submitting
                        ? 'جاري التسجيل...'
                        : canRegister
                          ? 'سجّل دلوقتي'
                          : 'التسجيل مقفول دلوقتي'}
                    </span>
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Left Column (5 cols): Rules & Billiards Visual */}
          <div id="rules" className="space-y-6 lg:col-span-5">
            <div className="overflow-hidden rounded-[20px] border border-white/10 bg-[#11161E]">
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#171F29]">
                {!chalkImgError ? (
                  <img loading="lazy" decoding="async"
                    src={BILLIARDS_IMAGES.chalkCue}
                    alt="طباشير البلياردو وطرف عصا اللعب على طاولة البلياردو الخضراء"
                    referrerPolicy="no-referrer"
                    onError={() => setChalkImgError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#171F29] text-sm font-bold text-[#C9D3DF]">
                    قوانين البطولات
                  </div>
                )}
              </div>

              <div className="border-b border-white/10 px-5 py-3.5">
                <h3 className="font-display text-lg font-extrabold text-[#F5B041]">
                  قوانين الاشتراك واللعب
                </h3>
              </div>

              <div className="divide-y divide-white/10 p-5">
                {CHAMPIONSHIP_RULES.map((rule) => (
                  <div key={rule.number} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex items-baseline gap-3">
                      <span className="font-brand text-xl font-extrabold text-[#F5B041] tabular-nums">
                        {rule.number}
                      </span>
                      <h4 className="font-display text-base font-bold text-white">{rule.title}</h4>
                    </div>
                    <p className="mt-1.5 pr-7 text-xs leading-relaxed text-[#94A2B3]">
                      {rule.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
