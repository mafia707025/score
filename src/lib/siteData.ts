import type { PublicRegistrationRow, RawMatchRow, TournamentItem, TournamentMatch, TournamentRow } from '../types';
import { buildTournamentList, mapRawMatchRow } from '../utils/championshipLogic';
import { publicSupabase } from './supabase';

export interface SiteData {
  tournaments: TournamentItem[];
  matches: TournamentMatch[];
  /** الأماكن المتاحة بقت محسوبة من عدد الحجوزات — لو مش مسموح نقراها بنخفي العدّاد */
  spotsKnown: boolean;
}

/**
 * بيانات الموقع العامة: البطولات والماتشات بس.
 * الحجوزات بقت مقفولة للقراءة (RLS) بعد ما اتشالت قايمة اللاعبين،
 * فلو القراءة فشلت بنكمّل من غير عدّاد أماكن بدل ما الصفحة تقع.
 */
export async function fetchSiteData(): Promise<SiteData> {
  const [tournamentsRes, registrationsRes, matchesRes] = await Promise.all([
    publicSupabase
      .from('tournaments')
      .select('id, title, game_type, location, date_time, max_spots, entry_fee, prize_pool, status')
      .order('date_time', { ascending: true }),
    publicSupabase.from('registrations').select('id, tournament_id, captain_name, team_name, payment_status, created_at'),
    publicSupabase.from('matches').select('*'),
  ]);

  if (tournamentsRes.error) {
    throw new Error('حصلت مشكلة في تحميل البطولات، حاول تاني.');
  }

  const rawTournaments = (tournamentsRes.data ?? []) as TournamentRow[];
  const spotsKnown = !registrationsRes.error;
  const rawRegistrations = spotsKnown ? ((registrationsRes.data ?? []) as PublicRegistrationRow[]) : [];

  const tournaments = buildTournamentList(rawTournaments, rawRegistrations);

  let matches: TournamentMatch[] = [];
  if (!matchesRes.error) {
    matches = ((matchesRes.data ?? []) as RawMatchRow[])
      .map((row, idx) => mapRawMatchRow(row, idx))
      .filter((item): item is TournamentMatch => item !== null);
  }

  return { tournaments, matches, spotsKnown };
}
