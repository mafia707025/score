import { chromium } from 'playwright';

const d = new Date();
const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const rows = [
  { id: 'm1', round: 8, match_number: 1, player1_name: 'أحمد سيد', player2_name: 'عبده عماد', score1: 3, score2: 1, winner_name: 'أحمد سيد', scheduled_at: `${key}T14:30:00+02:00`, table_number: '4', status: 'completed' },
  { id: 'm2', round: 8, match_number: 2, player1_name: 'مصطفى القرعة', player2_name: 'كريم فتحي', scheduled_at: `${key}T16:00:00+02:00`, table_number: '7', status: 'live' },
  { id: 'm3', round: 4, match_number: 1, player1_name: 'أحمد سيد', player2_name: null, scheduled_at: `${key}T19:15:00+02:00`, table_number: '2', status: 'scheduled' },
];

const b = await chromium.launch();
for (const w of [360, 1440]) {
  const p = await b.newPage({ viewport: { width: w, height: 1100 }, deviceScaleFactor: 2 });
  await p.route('**/rest/v1/matches*', (r) =>
    r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(rows) })
  );
  await p.goto('https://mafia707025.github.io/score/?cb=' + Date.now(), { waitUntil: 'networkidle', timeout: 60000 });
  await p.waitForTimeout(2500);
  const el = p.locator('#today-matches');
  await el.scrollIntoViewIfNeeded();
  await p.waitForTimeout(700);
  await el.screenshot({ path: `/downloads/matches-mock-${w}.png` });
  console.log(w, await p.evaluate(() => ({ iw: innerWidth, sw: document.documentElement.scrollWidth })));
  await p.close();
}
await b.close();
