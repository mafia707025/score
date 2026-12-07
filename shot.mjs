import { chromium } from 'playwright';

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const now = Math.floor(Date.now() / 1000);
const fakeJwt = [
  b64({ alg: 'HS256', typ: 'JWT' }),
  b64({ sub: '11111111-1111-4111-8111-111111111111', exp: now + 86400, aud: 'authenticated', role: 'authenticated', email: 'player@example.com' }),
  'sig',
].join('.');

const session = {
  access_token: fakeJwt,
  refresh_token: 'fake-refresh',
  token_type: 'bearer',
  expires_in: 86400,
  expires_at: now + 86400,
  user: {
    id: '11111111-1111-4111-8111-111111111111',
    aud: 'authenticated',
    role: 'authenticated',
    email: 'player@example.com',
    user_metadata: { full_name: 'أحمد سيد' },
    app_metadata: {},
    created_at: new Date().toISOString(),
  },
};

const profile = {
  user_code: 'M-1042',
  full_name: 'أحمد سيد',
  email: 'player@example.com',
  phone: '01060291032',
  role: 'player',
  balance: 450,
};

const txs = [
  { id: 't1', type: 'topup', amount: 500, description: 'شحن رصيد — كاش', created_at: '2026-12-05T18:20:00+02:00', balance_after: 500 },
  { id: 't2', type: 'deduct', amount: 150, description: 'اشتراك بطولة سكور الكبرى', created_at: '2026-12-06T13:05:00+02:00', balance_after: 350 },
  { id: 't3', type: 'topup', amount: 100, description: 'شحن رصيد — فودافون كاش', created_at: '2026-12-07T02:10:00+02:00', balance_after: 450 },
];

const browser = await chromium.launch();

async function anonShots() {
  for (const w of [320, 360, 1440]) {
    const p = await browser.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: 2 });
    const errs = [];
    p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 120)); });
    await p.goto('http://localhost:8899/', { waitUntil: 'networkidle', timeout: 60000 });
    await p.waitForTimeout(1500);
    const info = await p.evaluate(() => ({
      iw: innerWidth,
      sw: document.documentElement.scrollWidth,
      sections: [...document.querySelectorAll('section[id]')].map((s) => s.id),
    }));
    console.log('anon', w, JSON.stringify(info), 'errs', errs.length, errs.slice(0, 2));
    await p.screenshot({ path: `/downloads/light-${w}.png`, fullPage: true });
    await p.close();
  }
}

async function loggedInShots() {
  const p = await browser.newPage({ viewport: { width: 360, height: 900 }, deviceScaleFactor: 2 });
  await p.addInitScript((s) => {
    window.localStorage.setItem('sb-uelswcyubvftqshewqyo-auth-token', JSON.stringify(s));
  }, session);
  await p.route('**/rest/v1/rpc/my_profile', (r) =>
    r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(profile) }),
  );
  await p.route('**/rest/v1/rpc/my_transactions', (r) =>
    r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(txs) }),
  );
  await p.route('**/auth/v1/user*', (r) =>
    r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(session.user) }),
  );
  await p.route('**/rest/v1/matches*', (r) => {
    const d = new Date();
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const rows = [
      { id: 'm1', round: 8, match_number: 1, player1_name: 'أحمد سيد', player2_name: 'عبده عماد', score1: 3, score2: 1, winner_name: 'أحمد سيد', scheduled_at: `${key}T14:30:00+02:00`, table_number: '4', status: 'completed' },
      { id: 'm2', round: 4, match_number: 2, player1_name: 'مصطفى القرعة', player2_name: 'أحمد سيد', scheduled_at: `${key}T19:15:00+02:00`, table_number: '2', status: 'scheduled' },
    ];
    return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(rows) });
  });

  await p.goto('http://localhost:8899/', { waitUntil: 'networkidle', timeout: 60000 });
  await p.waitForTimeout(2000);
  console.log('logged-in header:', await p.evaluate(() => document.querySelector('header')?.innerText.replace(/\n/g, ' | ')));
  for (const id of ['balance', 'progress', 'booking']) {
    const el = p.locator('#' + id);
    await el.scrollIntoViewIfNeeded();
    await p.waitForTimeout(400);
    await el.screenshot({ path: `/downloads/light-${id}-360.png` });
  }
  await p.screenshot({ path: '/downloads/light-loggedin-360.png', fullPage: true });
  await p.close();
}

await anonShots();
await loggedInShots();
await browser.close();
