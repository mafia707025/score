export type GameCategory = 'billiards' | 'playstation';

export type GameFilter = 'all' | GameCategory;

export type TournamentStatus = 'open' | 'full' | 'finished';

export type RegistrationStatus = 'pending' | 'confirmed' | 'cancelled';

export type BracketRoundKey = 64 | 32 | 16 | 8 | 4 | 2;

export interface TournamentItem {
  id: string;
  title: string;
  gameType: string;
  category: GameCategory;
  location: string;
  dateTimeISO: string;
  maxSpots: number;
  entryFee: number;
  prizePool: number;
  status: TournamentStatus;
  confirmedCount: number;
  registeredCount: number;
  remainingSpots: number;
}

/** Public player row — intentionally omits phone/whatsapp numbers */
export interface PublicPlayer {
  id: string;
  tournamentId: string;
  playerName: string;
  paymentStatus: RegistrationStatus;
  createdAtISO: string;
}

export interface TournamentMatch {
  id: string;
  tournamentId: string | null;
  round: BracketRoundKey;
  matchNumber: number;
  player1Name: string | null;
  player2Name: string | null;
  score1: number | null;
  score2: number | null;
  winnerName: string | null;
  scheduledAtISO: string | null;
  tableNumber: string | null;
  nextMatchNumber: number | null;
  status: 'scheduled' | 'live' | 'completed';
}

export interface BracketSlot {
  code: string;
  round: BracketRoundKey;
  matchNumber: number;
  feedsIntoCode: string | null;
  feedsIntoSlot: 1 | 2 | null;
  player1Placeholder: string;
  player2Placeholder: string;
  match: TournamentMatch | null;
}

export interface Champion {
  id: string;
  name: string;
  gameType: string;
  category: GameCategory;
  wins: number;
  photoUrl: string | null;
  lastWinDate: string;
}

export interface PlayerRegistrationInput {
  playerName: string;
  whatsapp: string;
}

export interface PlayerRegistrationErrors {
  playerName?: string;
  whatsapp?: string;
}

export interface RegistrationConfirmation {
  id: string;
  tournamentTitle: string;
  playerName: string;
  whatsapp: string;
  entryFee: number;
}

export interface ChampionshipData {
  tournaments: TournamentItem[];
  primaryTournament: TournamentItem | null;
  players: PublicPlayer[];
  matches: TournamentMatch[];
  matchesTableAvailable: boolean;
  champions: Champion[];
}

// Raw Supabase row interfaces
export interface TournamentRow {
  id: string | number;
  title: string;
  game_type: string;
  location: string;
  date_time: string;
  max_spots: number;
  entry_fee: number;
  prize_pool: number;
  status: string;
}

export interface PublicRegistrationRow {
  id: string | number;
  tournament_id: string | number;
  captain_name: string | null;
  team_name: string | null;
  payment_status: string | null;
  created_at: string | null;
}

export interface HallOfFameRow {
  id: string | number;
  team_name: string;
  game_type: string | null;
  wins_count: number;
  photo_url: string | null;
  last_win_date: string | null;
}

export type RawMatchRow = Record<string, unknown>;
