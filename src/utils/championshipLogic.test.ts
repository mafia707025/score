import test from 'node:test';
import assert from 'node:assert/strict';
import type { PublicRegistrationRow, RawMatchRow, TournamentRow } from '../types';
import {
  buildFullKnockoutBracket,
  buildTournamentList,
  calculateTournamentCountdown,
  filterTodaysMatches,
  filterTournamentsByGame,
  isSafeHttpUrl,
  mapPublicPlayers,
  mapRawMatchRow,
  normalizeGameCategory,
} from './championshipLogic';

test('buildTournamentList and filterTournamentsByGame categorize both games and sort open/nearest first', () => {
  const tournaments: TournamentRow[] = [
    {
      id: 'fc-1',
      title: 'بطولة فيفا موبايل',
      game_type: 'فيفا موبايل',
      location: 'أونلاين',
      date_time: '2026-12-06T17:00:00Z',
      max_spots: 16,
      entry_fee: 50,
      prize_pool: 500,
      status: 'full',
    },
    {
      id: 'pool-64',
      title: 'بطولة بلياردو موبايل الكبرى',
      game_type: 'بلياردو موبايل',
      location: 'أونلاين',
      date_time: '2026-12-10T18:00:00Z',
      max_spots: 64,
      entry_fee: 100,
      prize_pool: 15000,
      status: 'open',
    },
  ];

  // العدّاد بييجي من RPC tournament_spots على السيرفر
  const counts = new Map<string, { confirmed: number; registered: number }>([
    ['pool-64', { confirmed: 2, registered: 2 }],
  ]);

  const list = buildTournamentList(tournaments, counts);
  assert.equal(list.length, 2);
  // Open nearest date first, full at bottom
  assert.equal(list[0].id, 'pool-64');
  assert.equal(list[1].id, 'fc-1');

  assert.equal(list[0].registeredCount, 2);
  assert.equal(list[0].confirmedCount, 2);
  assert.equal(list[0].remainingSpots, 62);

  assert.equal(filterTournamentsByGame(list, 'pool').length, 1);
  assert.equal(filterTournamentsByGame(list, 'fc-mobile').length, 1);
  assert.equal(filterTournamentsByGame(list, 'all').length, 2);
  assert.equal(normalizeGameCategory('بلياردو موبايل'), 'pool');
  assert.equal(normalizeGameCategory('فيفا موبايل'), 'fc-mobile');
  assert.equal(normalizeGameCategory('8 Ball Pool'), 'pool');
  assert.equal(normalizeGameCategory('FC Mobile'), 'fc-mobile');
});

test('mapPublicPlayers exposes only player names and status with zero phone fields', () => {
  const rows: PublicRegistrationRow[] = [
    { id: 1, tournament_id: 'b1', captain_name: 'طارق عماد', team_name: 'طارق عماد', payment_status: 'pending', created_at: '2026-12-03T09:00:00Z' },
    { id: 2, tournament_id: 'b1', captain_name: 'أحمد سامي', team_name: 'أحمد سامي', payment_status: 'confirmed', created_at: '2026-12-03T09:05:00Z' },
    { id: 3, tournament_id: 'b1', captain_name: 'ملغي', team_name: 'ملغي', payment_status: 'cancelled', created_at: '2026-12-03T09:10:00Z' },
  ];

  const players = mapPublicPlayers(rows, 'b1');
  assert.equal(players.length, 2);
  assert.equal(players[0].playerName, 'أحمد سامي');
  assert.equal(players[0].paymentStatus, 'confirmed');
  assert.equal(players[1].playerName, 'طارق عماد');
  assert.equal('whatsapp' in players[0], false);
});

test('buildFullKnockoutBracket constructs all 6 rounds (63 matches) and propagates winners to next round', () => {
  const rawMatches: RawMatchRow[] = [
    {
      id: 'm1',
      round: 64,
      match_number: 1,
      player1_name: 'أحمد سامي',
      player2_name: 'كريم طارق',
      score1: 5,
      score2: 2,
      winner_name: 'أحمد سامي',
      table_number: '1',
      scheduled_at: '2026-12-03T18:00:00Z',
    },
    {
      id: 'm2',
      round: 64,
      match_number: 2,
      player1_name: 'يوسف خالد',
      player2_name: 'عمر نبيل',
      score1: 3,
      score2: 5,
      winner_name: 'عمر نبيل',
      table_number: '2',
      scheduled_at: '2026-12-03T18:30:00Z',
    },
  ];

  const mapped = rawMatches.map((r, i) => mapRawMatchRow(r, i)!);
  const bracket = buildFullKnockoutBracket(mapped);

  assert.equal(bracket[64].length, 32);
  assert.equal(bracket[32].length, 16);
  assert.equal(bracket[16].length, 8);
  assert.equal(bracket[8].length, 4);
  assert.equal(bracket[4].length, 2);
  assert.equal(bracket[2].length, 1);

  assert.equal(bracket[64][0].feedsIntoCode, 'م32-1');
  assert.equal(bracket[64][1].feedsIntoCode, 'م32-1');
  assert.equal(bracket[32][0].match?.player1Name, 'أحمد سامي');
  assert.equal(bracket[32][0].match?.player2Name, 'عمر نبيل');
  assert.equal(bracket[4][0].feedsIntoCode, 'النهائي');
});

test('filterTodaysMatches filters strictly to today date', () => {
  const refDate = new Date('2026-12-03T12:00:00');
  const mToday = mapRawMatchRow(
    { id: '1', round: 64, match_number: 1, player1_name: 'أحمد', player2_name: 'سالم', scheduled_at: '2026-12-03T19:00:00', table_number: '3' },
    0,
  )!;
  const mTomorrow = mapRawMatchRow(
    { id: '2', round: 64, match_number: 2, player1_name: 'علي', player2_name: 'حسن', scheduled_at: '2026-12-04T19:00:00', table_number: '4' },
    1,
  )!;

  const todays = filterTodaysMatches([mTomorrow, mToday], refDate);
  assert.equal(todays.length, 1);
  assert.equal(todays[0].id, '1');
});

test('isSafeHttpUrl rejects javascript: URLs', () => {
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('https://example.com'), true);
});

test('calculateTournamentCountdown computes days, hours, and minutes accurately from date_time', () => {
  const nowMs = Date.parse('2026-12-03T12:00:00Z');
  const upcoming = calculateTournamentCountdown('2026-12-06T17:45:00Z', nowMs);
  assert.deepEqual(upcoming, { status: 'upcoming', days: 3, hours: 5, minutes: 45 });

  const started = calculateTournamentCountdown('2026-12-03T11:59:00Z', nowMs);
  assert.deepEqual(started, { status: 'started', days: 0, hours: 0, minutes: 0 });

  const unscheduled = calculateTournamentCountdown(null, nowMs);
  assert.deepEqual(unscheduled, { status: 'unscheduled', days: 0, hours: 0, minutes: 0 });
});
