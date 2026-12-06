import type {
  ChampionshipData,
  HallOfFameRow,
  PlayerRegistrationInput,
  PublicRegistrationRow,
  RawMatchRow,
  RegistrationConfirmation,
  TournamentItem,
  TournamentMatch,
  TournamentRow,
} from '../types';
import {
  buildTournamentList,
  mapChampionRow,
  mapPublicPlayers,
  mapRawMatchRow,
  normalizeDigits,
  sortChampions,
} from '../utils/championshipLogic';
import { supabase } from './supabase';

function toFriendlyError(error: { message?: string; code?: string } | null, fallback: string): Error {
  if (!error) return new Error(fallback);
  if (error.code === '42501') {
    return new Error('مقدرناش نكمّل العملية دلوقتي، حاول تاني.');
  }
  return new Error(fallback);
}

export async function fetchChampionshipData(): Promise<ChampionshipData> {
  // NEVER select whatsapp in public registrations query to protect player privacy
  const [tournamentsRes, registrationsRes, hallOfFameRes, matchesRes] = await Promise.all([
    supabase
      .from('tournaments')
      .select('id, title, game_type, location, date_time, max_spots, entry_fee, prize_pool, status')
      .order('date_time', { ascending: true }),
    supabase
      .from('registrations')
      .select('id, tournament_id, captain_name, team_name, payment_status, created_at')
      .order('created_at', { ascending: true }),
    supabase
      .from('hall_of_fame')
      .select('id, team_name, game_type, wins_count, photo_url, last_win_date')
      .order('wins_count', { ascending: false }),
    supabase.from('matches').select('*'),
  ]);

  if (tournamentsRes.error) {
    throw toFriendlyError(tournamentsRes.error, 'حصلت مشكلة في تحميل البطولات، حاول تاني');
  }
  if (registrationsRes.error) {
    throw toFriendlyError(registrationsRes.error, 'حصلت مشكلة في تحميل قائمة اللاعبين، حاول تاني');
  }
  if (hallOfFameRes.error) {
    throw toFriendlyError(hallOfFameRes.error, 'حصلت مشكلة في تحميل لوحة الشرف، حاول تاني');
  }

  const rawTournaments = (tournamentsRes.data ?? []) as TournamentRow[];
  const rawRegistrations = (registrationsRes.data ?? []) as PublicRegistrationRow[];
  const rawChampions = (hallOfFameRes.data ?? []) as HallOfFameRow[];

  const tournaments = buildTournamentList(rawTournaments, rawRegistrations);
  const primaryTournament = tournaments[0] ?? null;
  const players = mapPublicPlayers(rawRegistrations, null);
  const champions = sortChampions(rawChampions.map(mapChampionRow));

  // Gracefully treat missing matches table as empty draw rather than fatal error
  let matchesTableAvailable = true;
  let matches: TournamentMatch[] = [];

  if (matchesRes.error) {
    const code = matchesRes.error.code ?? '';
    const msg = (matchesRes.error.message ?? '').toLowerCase();
    if (
      code === 'PGRST205' ||
      code === '42P01' ||
      msg.includes('could not find the table') ||
      msg.includes('does not exist')
    ) {
      matchesTableAvailable = false;
      matches = [];
    } else {
      throw toFriendlyError(matchesRes.error, 'حصلت مشكلة في تحميل جدول المباريات، حاول تاني');
    }
  } else {
    const rawMatches = (matchesRes.data ?? []) as RawMatchRow[];
    matches = rawMatches
      .map((row, idx) => mapRawMatchRow(row, idx))
      .filter((item): item is TournamentMatch => item !== null);
  }

  return {
    tournaments,
    primaryTournament,
    players,
    matches,
    matchesTableAvailable,
    champions,
  };
}

export async function registerIndividualPlayerInSupabase(
  tournament: TournamentItem,
  input: PlayerRegistrationInput,
): Promise<RegistrationConfirmation> {
  const cleanName = input.playerName.trim();
  const cleanPhone = normalizeDigits(input.whatsapp).trim();

  const { data, error } = await supabase
    .from('registrations')
    .insert({
      tournament_id: tournament.id,
      captain_name: cleanName,
      team_name: cleanName,
      whatsapp: cleanPhone,
      payment_status: 'pending',
    })
    .select('id')
    .single();

  if (error || !data) {
    throw toFriendlyError(error, 'حصلت مشكلة في التسجيل، حاول تاني');
  }

  return {
    id: String(data.id),
    tournamentTitle: tournament.title,
    playerName: cleanName,
    whatsapp: cleanPhone,
    entryFee: tournament.entryFee,
  };
}
