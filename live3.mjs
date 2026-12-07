import { chromium } from 'playwright';
const b = await chromium.launch();
const out = {};
for (const s of [{n:'m',w:390,h:844,m:true},{n:'d',w:1440,h:900,m:false}]) {
  const ctx = await b.newContext({ viewport: { width: s.w, height: s.h }, isMobile: s.m, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  const bad = [];
  p.on('response', r => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url().slice(-50)); });
  await p.goto('https://mafia707025.github.io/score/?v=f904fb0', { waitUntil: 'networkidle', timeout: 60000 });
  await p.waitForTimeout(2000);
  const btn = p.locator('header button', { hasText: 'دخول' }).first();
  await btn.click();
  await p.waitForTimeout(1200);
  const txt = await p.evaluate(() => document.body.innerText);
  out[s.n] = { bad, hasPasswordField: txt.includes('كلمة السر'), hasGoogle: txt.includes('بحساب جوجل') || txt.includes('بجوجل') };
  await p.screenshot({ path: `/downloads/live-${s.n}-google-auth.png` });
  await ctx.close();
}
console.log(JSON.stringify(out));
await b.close();
