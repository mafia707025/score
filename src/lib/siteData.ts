import type { RawMatchRow, TournamentItem, TournamentMatch, TournamentRow } from '../types';
import { buildTournamentList, mapRawMatchRow } from '../utils/championshipLogic';
import { publicSupabase } from './supabase';

export interface SiteData {
  tournaments: TournamentItem[];
  matches: TournamentMatch[];
  /** الأماكن المتاحة محسوبة من RPC — لو مش مسموح نقراها بنخفي العدّاد */
  spotsKnown: boolean;
}

type SpotsRow = Record<string, unknown>;

function readSpots(value: unknown): { confirmed: number; registered: number } | null {
  const row: SpotsRow | null = Array.isArray(value)
    ? ((value[0] as SpotsRow | undefined) ?? null)
    : ((value as SpotsRow | null) ?? null);
  if (!row) return null;
  const registered = row['registered_count'];
  const regNum = typeof registered === 'number' ? registered : Number(registered);
  if (!Number.isFinite(regNum)) return null;
  // الـ RPC بيرجع عدد المسجلين غير الملغي (مؤكد + مستني) — بنعتبره
  // المؤكد عشان العدّاد ميعرضش أماكن أكتر من الحقيقة.
  return { registered: regNum, confirmed: regNum };
}

/**
 * بيانات الموقع العامة: البطولات والماتشات بس.
 * عدد الأماكن بييجي من RPC tournament_spots (العدّاد الرسمي من السيرفر)،
 * فلو القراءة فشلت بنكمّل من غير عدّاد أماكن بدل ما الصفحة تقع.
 */
export async function fetchSiteData(): Promise<SiteData> {
  const [tournamentsRes, matchesRes] = await Promise.all([
    publicSupabase
      .from('tournaments')
      .select('id, title, game_type, location, date_time, max_spots, entry_fee, prize_pool, status')
      .order('date_time', { ascending: true }),
    publicSupabase.from('matches').select('*'),
  ]);

  if (tournamentsRes.error) {
    throw new Error('حصلت مشكلة في تحميل البطولات، حاول تاني.');
  }

  const rawTournaments = (tournamentsRes.data ?? []) as TournamentRow[];

  const counts = new Map<string, { confirmed: number; registered: number }>();
  let spotsKnown = true;
  await Promise.all(
    rawTournaments.map(async (row) => {
      const { data, error } = await publicSupabase.rpc('tournament_spots', {
        p_tournament_id: row.id,
      });
      if (error) {
        spotsKnown = false;
        return;
      }
      const parsed = readSpots(data);
      if (parsed) counts.set(String(row.id), parsed);
      else spotsKnown = false;
    }),
  );

  const tournaments = buildTournamentList(rawTournaments, counts);

  let matches: TournamentMatch[] = [];
  if (!matchesRes.error) {
    matches = ((matchesRes.data ?? []) as RawMatchRow[])
      .map((row, idx) => mapRawMatchRow(row, idx))
      .filter((item): item is TournamentMatch => item !== null);
  }

  return { tournaments, matches, spotsKnown };
}
