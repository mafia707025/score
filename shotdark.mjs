import { chromium } from 'playwright';
const b = await chromium.launch();
// dark mode 360
const ctx = await b.newContext({ viewport: { width: 360, height: 800 }, isMobile: true, deviceScaleFactor: 2, colorScheme: 'dark' });
const p = await ctx.newPage();
await p.addInitScript(() => { try { localStorage.setItem('score-theme', 'dark'); } catch {} });
await p.goto('http://localhost:4174/score/', { waitUntil: 'networkidle', timeout: 45000 });
await p.waitForTimeout(1400);
await p.screenshot({ path: '/downloads/new-m-dark.png' });
const d = await p.evaluate(() => ({ dark: document.documentElement.classList.contains('dark'), iw: window.innerWidth, sw: document.documentElement.scrollWidth }));
console.log('dark', JSON.stringify(d));
await ctx.close();
// tablet 768
const ctx2 = await b.newContext({ viewport: { width: 768, height: 1024 }, deviceScaleFactor: 2 });
const p2 = await ctx2.newPage();
await p2.goto('http://localhost:4174/score/', { waitUntil: 'networkidle', timeout: 45000 });
await p2.waitForTimeout(1400);
await p2.screenshot({ path: '/downloads/new-t-hero.png' });
console.log('t', JSON.stringify(await p2.evaluate(() => ({ iw: window.innerWidth, sw: document.documentElement.scrollWidth }))));
await b.close();
