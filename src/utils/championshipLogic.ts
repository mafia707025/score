import {
  VODAFONE_CASH_NUMBER,
  WHATSAPP_INTERNATIONAL_NUMBER,
} from '../data/constants';
import type {
  BracketRoundKey,
  BracketSlot,
  Champion,
  GameCategory,
  GameFilter,
  HallOfFameRow,
  PlayerRegistrationErrors,
  PlayerRegistrationInput,
  PublicPlayer,
  PublicRegistrationRow,
  RawMatchRow,
  RegistrationStatus,
  TournamentItem,
  TournamentMatch,
  TournamentRow,
  TournamentStatus,
} from '../types';

const ARABIC_MONTHS = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];

export const BRACKET_ROUNDS: {
  key: BracketRoundKey;
  label: string;
  shortLabel: string;
  matchCount: number;
  codePrefix: string;
}[] = [
  { key: 64, label: 'دور الـ 64', shortLabel: 'الـ 64', matchCount: 32, codePrefix: 'م64' },
  { key: 32, label: 'دور الـ 32', shortLabel: 'الـ 32', matchCount: 16, codePrefix: 'م32' },
  { key: 16, label: 'دور الـ 16', shortLabel: 'الـ 16', matchCount: 8, codePrefix: 'م16' },
  { key: 8, label: 'ربع النهائي', shortLabel: 'ربع النهائي', matchCount: 4, codePrefix: 'ربع' },
  { key: 4, label: 'نصف النهائي', shortLabel: 'نصف النهائي', matchCount: 2, codePrefix: 'نصف' },
  { key: 2, label: 'النهائي', shortLabel: 'النهائي', matchCount: 1, codePrefix: 'النهائي' },
];

export function normalizeGameCategory(raw: string | null | undefined): GameCategory {
  const val = (raw ?? '').trim().toLowerCase();
  if (
    val.includes('play') ||
    val.includes('ps') ||
    val.includes('fifa') ||
    val.includes('pes') ||
    val.includes('fc') ||
    val.includes('بلاي')
  ) {
    return 'playstation';
  }
  return 'billiards';
}

export function getGameCategoryLabel(category: GameCategory): string {
  if (category === 'playstation') return 'بلايستيشن';
  
  return 'بلياردو';
}

export function getParticipantUnitLabel(category: GameCategory): string {
  return 'لاعب';
}

export function normalizeTournamentStatus(raw: string | null | undefined): TournamentStatus {
  const val = (raw ?? '').trim().toLowerCase();
  if (val === 'finished' || val === 'منتهية') return 'finished';
  if (val === 'full' || val === 'مكتملة' || val === 'اكتمل العدد') return 'full';
  return 'open';
}

export function normalizeRegistrationStatus(raw: string | null | undefined): RegistrationStatus {
  const val = (raw ?? '').trim().toLowerCase();
  if (val === 'confirmed' || val === 'paid' || val === 'مؤكد') return 'confirmed';
  if (val === 'cancelled' || val === 'canceled' || val === 'ملغي') return 'cancelled';
  return 'pending';
}

export function isSafeHttpUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function buildTournamentList(
  tournaments: TournamentRow[],
  registrations: PublicRegistrationRow[],
): TournamentItem[] {
  const countsByTournament = new Map<string, { confirmed: number; registered: number }>();

  for (const reg of registrations) {
    const tId = String(reg.tournament_id);
    const status = normalizeRegistrationStatus(reg.payment_status);
    if (status === 'cancelled') continue;
    const prev = countsByTournament.get(tId) ?? { confirmed: 0, registered: 0 };
    prev.registered += 1;
    if (status === 'confirmed') {
      prev.confirmed += 1;
    }
    countsByTournament.set(tId, prev);
  }

  const items: TournamentItem[] = tournaments.map((row) => {
    const id = String(row.id);
    const maxSpots = Math.max(1, Number(row.max_spots) || 64);
    const counts = countsByTournament.get(id) ?? { confirmed: 0, registered: 0 };
    const rawStatus = normalizeTournamentStatus(row.status);
    const effectiveStatus: TournamentStatus =
      rawStatus === 'finished'
        ? 'finished'
        : rawStatus === 'full' || counts.confirmed >= maxSpots
          ? 'full'
          : 'open';

    const remainingSpots =
      effectiveStatus === 'full' || effectiveStatus === 'finished'
        ? 0
        : Math.max(0, maxSpots - counts.confirmed);

    return {
      id,
      title: row.title ?? 'بطولة SCORE في الفيوم',
      gameType: row.game_type ?? 'billiards',
      category: normalizeGameCategory(row.game_type),
      location: row.location ?? 'الفيوم',
      dateTimeISO: row.date_time ?? '',
      maxSpots,
      entryFee: Number(row.entry_fee) || 0,
      prizePool: Number(row.prize_pool) || 0,
      status: effectiveStatus,
      confirmedCount: counts.confirmed,
      registeredCount: counts.registered,
      remainingSpots,
    };
  });

  const statusRank: Record<TournamentStatus, number> = {
    open: 0,
    full: 1,
    finished: 2,
  };

  // Sort: open first, nearest date first, fewest remaining spots first; full/finished at bottom
  return items.sort((a, b) => {
    const rankDiff = statusRank[a.status] - statusRank[b.status];
    if (rankDiff !== 0) return rankDiff;

    const timeA = Date.parse(a.dateTimeISO || '');
    const timeB = Date.parse(b.dateTimeISO || '');
    const safeA = Number.isNaN(timeA) ? Number.MAX_SAFE_INTEGER : timeA;
    const safeB = Number.isNaN(timeB) ? Number.MAX_SAFE_INTEGER : timeB;
    if (safeA !== safeB) return safeA - safeB;

    return a.remainingSpots - b.remainingSpots;
  });
}

export function filterTournamentsByGame(
  tournaments: TournamentItem[],
  filter: GameFilter,
): TournamentItem[] {
  if (filter === 'all') return tournaments;
  return tournaments.filter((item) => item.category === filter);
}

export function mapPublicPlayers(
  rows: PublicRegistrationRow[],
  tournamentId: string | null,
): PublicPlayer[] {
  const active = rows
    .filter((row) => {
      if (tournamentId && String(row.tournament_id) !== tournamentId) return false;
      return normalizeRegistrationStatus(row.payment_status) !== 'cancelled';
    })
    .map((row) => ({
      id: String(row.id),
      tournamentId: String(row.tournament_id),
      playerName: (row.captain_name || row.team_name || 'لاعب مسجل').trim(),
      paymentStatus: normalizeRegistrationStatus(row.payment_status),
      createdAtISO: row.created_at ?? '',
    }));

  return active.sort((a, b) => {
    const rankA = a.paymentStatus === 'confirmed' ? 0 : 1;
    const rankB = b.paymentStatus === 'confirmed' ? 0 : 1;
    if (rankA !== rankB) return rankA - rankB;
    return Date.parse(a.createdAtISO || '0') - Date.parse(b.createdAtISO || '0');
  });
}

function readStringField(row: RawMatchRow, keys: string[]): string | null {
  for (const key of keys) {
    const value = row[key];
    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
    if (typeof value === 'number' && Number.isFinite(value)) {
      return String(value);
    }
  }
  return null;
}

function readNumberField(row: RawMatchRow, keys: string[]): number | null {
  for (const key of keys) {
    const value = row[key];
    if (typeof value === 'number' && Number.isFinite(value)) {
      return value;
    }
    if (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))) {
      return Number(value);
    }
  }
  return null;
}

export function normalizeBracketRound(raw: unknown): BracketRoundKey | null {
  if (typeof raw === 'number') {
    if (raw === 64 || raw === 1) return 64;
    if (raw === 32 || raw === 2) return 32;
    if (raw === 16 || raw === 3) return 16;
    if (raw === 8 || raw === 4) return 8;
    if (raw === 4 || raw === 5) return 4;
    if (raw === 2 || raw === 6) return 2;
  }

  const text = String(raw ?? '')
    .trim()
    .toLowerCase();
  if (!text) return null;

  if (text.includes('64') || text === 'r64' || text === 'round_64') return 64;
  if (text.includes('32') || text === 'r32' || text === 'round_32') return 32;
  if (text.includes('16') || text === 'r16' || text === 'round_16') return 16;
  if (
    text === '8' ||
    text === 'qf' ||
    text.includes('quarter') ||
    text.includes('ربع')
  ) {
    return 8;
  }
  if (
    text === '4' ||
    text === 'sf' ||
    text.includes('semi') ||
    text.includes('نصف')
  ) {
    return 4;
  }
  if (text === '2' || text === 'final' || text === 'f' || text.includes('النهائي')) {
    return 2;
  }

  return null;
}

export function mapRawMatchRow(row: RawMatchRow, index: number): TournamentMatch | null {
  const round = normalizeBracketRound(
    row.round ?? row.round_number ?? row.round_name ?? row.stage,
  );
  if (!round) return null;

  const id = readStringField(row, ['id']) ?? `match-${round}-${index + 1}`;
  const matchNumber =
    readNumberField(row, ['match_number', 'match_order', 'slot_number', 'slot', 'bracket_position']) ??
    index + 1;

  const player1Name = readStringField(row, ['player1_name', 'player_1_name', 'player1', 'player_1']);
  const player2Name = readStringField(row, ['player2_name', 'player_2_name', 'player2', 'player_2']);
  const score1 = readNumberField(row, ['score1', 'player1_score', 'player_1_score']);
  const score2 = readNumberField(row, ['score2', 'player2_score', 'player_2_score']);
  const winnerName = readStringField(row, ['winner_name', 'winner']);
  const scheduledAtISO = readStringField(row, [
    'scheduled_at',
    'match_time',
    'date_time',
    'starts_at',
  ]);
  const tableNumber = readStringField(row, ['table_number', 'table_no', 'table_name', 'table']);
  const nextMatchNumber = readNumberField(row, ['next_match_number', 'next_slot']);
  const rawStatus = (readStringField(row, ['status']) ?? '').toLowerCase();

  let status: TournamentMatch['status'] = 'scheduled';
  if (winnerName || rawStatus === 'completed' || rawStatus === 'finished' || rawStatus === 'done') {
    status = 'completed';
  } else if (rawStatus === 'live' || rawStatus === 'in_progress' || rawStatus === 'playing') {
    status = 'live';
  }

  return {
    id,
    tournamentId: readStringField(row, ['tournament_id']),
    round,
    matchNumber: Math.max(1, Math.round(matchNumber)),
    player1Name,
    player2Name,
    score1,
    score2,
    winnerName,
    scheduledAtISO,
    tableNumber,
    nextMatchNumber,
    status,
  };
}

export function getMatchCode(round: BracketRoundKey, matchNumber: number): string {
  if (round === 2) return 'النهائي';
  const meta = BRACKET_ROUNDS.find((r) => r.key === round);
  return `${meta?.codePrefix ?? `د${round}`}-${matchNumber}`;
}

export function buildFullKnockoutBracket(
  matches: TournamentMatch[],
): Record<BracketRoundKey, BracketSlot[]> {
  const byRoundAndNum = new Map<string, TournamentMatch>();
  const roundCounters: Record<BracketRoundKey, number> = {
    64: 0,
    32: 0,
    16: 0,
    8: 0,
    4: 0,
    2: 0,
  };

  for (const match of matches) {
    const meta = BRACKET_ROUNDS.find((r) => r.key === match.round);
    if (!meta) continue;
    let slotNum = match.matchNumber;
    if (slotNum < 1 || slotNum > meta.matchCount || byRoundAndNum.has(`${match.round}-${slotNum}`)) {
      roundCounters[match.round] += 1;
      slotNum = Math.min(meta.matchCount, roundCounters[match.round]);
    }
    byRoundAndNum.set(`${match.round}-${slotNum}`, { ...match, matchNumber: slotNum });
  }

  const bracket = {} as Record<BracketRoundKey, BracketSlot[]>;

  for (let rIdx = 0; rIdx < BRACKET_ROUNDS.length; rIdx += 1) {
    const roundMeta = BRACKET_ROUNDS[rIdx];
    const prevMeta = rIdx > 0 ? BRACKET_ROUNDS[rIdx - 1] : null;
    const nextMeta = rIdx < BRACKET_ROUNDS.length - 1 ? BRACKET_ROUNDS[rIdx + 1] : null;
    const slots: BracketSlot[] = [];

    for (let m = 1; m <= roundMeta.matchCount; m += 1) {
      const code = getMatchCode(roundMeta.key, m);
      const nextMatchNum = nextMeta ? Math.ceil(m / 2) : null;
      const feedsIntoCode =
        nextMeta && nextMatchNum ? getMatchCode(nextMeta.key, nextMatchNum) : null;
      const feedsIntoSlot: 1 | 2 | null = nextMeta ? (m % 2 === 1 ? 1 : 2) : null;

      let existingMatch = byRoundAndNum.get(`${roundMeta.key}-${m}`) ?? null;

      let p1Placeholder = 'مستني القرعة';
      let p2Placeholder = 'مستني القرعة';

      if (prevMeta) {
        const feeder1Num = m * 2 - 1;
        const feeder2Num = m * 2;
        const feeder1Slot = bracket[prevMeta.key]?.[feeder1Num - 1];
        const feeder2Slot = bracket[prevMeta.key]?.[feeder2Num - 1];

        p1Placeholder = `الكسبان من ${getMatchCode(prevMeta.key, feeder1Num)}`;
        p2Placeholder = `الكسبان من ${getMatchCode(prevMeta.key, feeder2Num)}`;

        const propagatedP1 = feeder1Slot?.match?.winnerName ?? null;
        const propagatedP2 = feeder2Slot?.match?.winnerName ?? null;

        if (!existingMatch && (propagatedP1 || propagatedP2)) {
          existingMatch = {
            id: `derived-${roundMeta.key}-${m}`,
            tournamentId: null,
            round: roundMeta.key,
            matchNumber: m,
            player1Name: propagatedP1,
            player2Name: propagatedP2,
            score1: null,
            score2: null,
            winnerName: null,
            scheduledAtISO: null,
            tableNumber: null,
            nextMatchNumber: nextMatchNum,
            status: 'scheduled',
          };
        } else if (existingMatch) {
          existingMatch = {
            ...existingMatch,
            player1Name: existingMatch.player1Name || propagatedP1,
            player2Name: existingMatch.player2Name || propagatedP2,
          };
        }
      }

      slots.push({
        code,
        round: roundMeta.key,
        matchNumber: m,
        feedsIntoCode,
        feedsIntoSlot,
        player1Placeholder: p1Placeholder,
        player2Placeholder: p2Placeholder,
        match: existingMatch,
      });
    }

    bracket[roundMeta.key] = slots;
  }

  return bracket;
}

export function getLocalDateKey(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function filterTodaysMatches(
  matches: TournamentMatch[],
  referenceDate: Date = new Date(),
): TournamentMatch[] {
  const todayKey = getLocalDateKey(referenceDate);

  return matches
    .filter((match) => {
      if (!match.scheduledAtISO) return false;
      const localPrefix = match.scheduledAtISO.match(/^(\d{4}-\d{2}-\d{2})$/);
      if (localPrefix) return localPrefix[1] === todayKey;

      const parsed = new Date(match.scheduledAtISO);
      if (Number.isNaN(parsed.getTime())) return false;
      return getLocalDateKey(parsed) === todayKey;
    })
    .sort((a, b) => {
      const tA = Date.parse(a.scheduledAtISO ?? '');
      const tB = Date.parse(b.scheduledAtISO ?? '');
      return (Number.isNaN(tA) ? 0 : tA) - (Number.isNaN(tB) ? 0 : tB);
    });
}

export function mapChampionRow(row: HallOfFameRow): Champion {
  const category = normalizeGameCategory(row.game_type);
  return {
    id: String(row.id),
    name: row.team_name ?? '',
    gameType: getGameCategoryLabel(category),
    category,
    wins: Math.max(0, Number(row.wins_count) || 0),
    photoUrl: isSafeHttpUrl(row.photo_url) ? row.photo_url : null,
    lastWinDate: row.last_win_date ?? '',
  };
}

export function sortChampions(champions: Champion[]): Champion[] {
  return champions.slice().sort((a, b) => b.wins - a.wins);
}

export function formatArabicDateTime(dateTimeISO: string | null | undefined): string {
  if (!dateTimeISO) return '';

  const localMatch = dateTimeISO.match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})$/);
  if (localMatch) {
    return composeArabicDateTime(
      Number(localMatch[1]),
      Number(localMatch[2]) - 1,
      Number(localMatch[3]),
      Number(localMatch[4]),
      Number(localMatch[5]),
    );
  }

  const parsed = new Date(dateTimeISO);
  if (!Number.isNaN(parsed.getTime())) {
    return composeArabicDateTime(
      parsed.getFullYear(),
      parsed.getMonth(),
      parsed.getDate(),
      parsed.getHours(),
      parsed.getMinutes(),
    );
  }

  return dateTimeISO;
}

export function formatArabicTimeOnly(dateTimeISO: string | null | undefined): string {
  if (!dateTimeISO) return 'غير محدد';
  const localMatch = dateTimeISO.match(/^\d{4}-\d{2}-\d{2}[T ](\d{2}):(\d{2})$/);
  let hour24: number;
  let minute: number;

  if (localMatch) {
    hour24 = Number(localMatch[1]);
    minute = Number(localMatch[2]);
  } else {
    const parsed = new Date(dateTimeISO);
    if (Number.isNaN(parsed.getTime())) return dateTimeISO;
    hour24 = parsed.getHours();
    minute = parsed.getMinutes();
  }

  const isPM = hour24 >= 12;
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const period = isPM ? 'مساءً' : 'صباحاً';
  const minPart = minute === 0 ? '' : `:${String(minute).padStart(2, '0')}`;
  return `${hour12}${minPart} ${period}`;
}

function composeArabicDateTime(
  year: number,
  monthIdx: number,
  day: number,
  hour24: number,
  minute: number,
): string {
  const monthName = ARABIC_MONTHS[monthIdx] ?? '';
  const isPM = hour24 >= 12;
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const period = isPM ? 'مساءً' : 'صباحاً';
  const timePart =
    minute === 0 ? `${hour12}` : `${hour12}:${String(minute).padStart(2, '0')}`;
  return `${day} ${monthName} ${year} — الساعة ${timePart} ${period}`;
}

export function formatArabicDate(dateValue: string | null | undefined): string {
  if (!dateValue) return '';
  const isoMatch = dateValue.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const monthIdx = Number(isoMatch[2]) - 1;
    const day = Number(isoMatch[3]);
    const monthName = ARABIC_MONTHS[monthIdx] ?? '';
    if (monthName) {
      return `${day} ${monthName} ${year}`;
    }
  }
  return dateValue;
}

export function getRoundLabel(round: BracketRoundKey): string {
  return BRACKET_ROUNDS.find((r) => r.key === round)?.label ?? `دور الـ ${round}`;
}

export function normalizeDigits(input: string): string {
  const arabicIndic = '٠١٢٣٤٥٦٧٨٩';
  const easternArabic = '۰۱۲۳۴۵۶۷۸۹';
  return input
    .split('')
    .map((ch) => {
      const idx1 = arabicIndic.indexOf(ch);
      if (idx1 !== -1) return String(idx1);
      const idx2 = easternArabic.indexOf(ch);
      if (idx2 !== -1) return String(idx2);
      return ch;
    })
    .join('');
}

export function validateIndividualRegistration(
  input: PlayerRegistrationInput,
): PlayerRegistrationErrors {
  const errors: PlayerRegistrationErrors = {};

  if (!input.playerName.trim() || input.playerName.trim().length < 2) {
    errors.playerName = 'اكتب اسمك الكامل صح';
  }

  const cleanedPhone = normalizeDigits(input.whatsapp).replace(/[\s\-()+]/g, '');
  const isValidPhone = /^(01[0125]\d{8}|201[0125]\d{8}|\d{10,15})$/.test(cleanedPhone);
  if (!cleanedPhone || !isValidPhone) {
    errors.whatsapp = 'اكتب رقم واتساب صح (مثال: 01060291032)';
  }

  return errors;
}

export function buildIndividualWhatsAppUrl(params: {
  tournamentTitle: string;
  playerName: string;
  whatsapp: string;
  entryFee: number;
}): string {
  const lines = [
    'السلام عليكم، عايز أأكد تسجيلي في بطولة SCORE:',
    `البطولة: ${params.tournamentTitle}`,
    `الاسم: ${params.playerName}`,
    `رقم الواتساب: ${params.whatsapp}`,
    `رسوم الاشتراك: ${params.entryFee} جنيه`,
    `هحوّل على فودافون كاش ${VODAFONE_CASH_NUMBER} وهبعت صورة التحويل دلوقتي.`,
  ];

  return `https://wa.me/${WHATSAPP_INTERNATIONAL_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export interface TournamentCountdown {
  status: 'upcoming' | 'started' | 'unscheduled';
  days: number;
  hours: number;
  minutes: number;
}

export function calculateTournamentCountdown(
  dateTimeISO: string | null | undefined,
  nowMs: number = Date.now(),
): TournamentCountdown {
  if (!dateTimeISO || !dateTimeISO.trim()) {
    return { status: 'unscheduled', days: 0, hours: 0, minutes: 0 };
  }

  const targetMs = Date.parse(dateTimeISO);
  if (Number.isNaN(targetMs)) {
    return { status: 'unscheduled', days: 0, hours: 0, minutes: 0 };
  }

  const diffMs = targetMs - nowMs;
  if (diffMs <= 0) {
    return { status: 'started', days: 0, hours: 0, minutes: 0 };
  }

  const totalMinutes = Math.floor(diffMs / 60_000);
  const days = Math.floor(totalMinutes / (24 * 60));
  const hours = Math.floor((totalMinutes % (24 * 60)) / 60);
  const minutes = totalMinutes % 60;

  return { status: 'upcoming', days, hours, minutes };
}
