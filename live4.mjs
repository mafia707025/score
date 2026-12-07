import { chromium } from 'playwright';
const b = await chromium.launch();
const out = {};
for (const s of [{n:'m',w:390,h:844,m:true},{n:'t',w:768,h:1024,m:false},{n:'d',w:1440,h:900,m:false}]) {
  const ctx = await b.newContext({ viewport: { width: s.w, height: s.h }, isMobile: s.m, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  const bad = []; p.on('response', r => { if (r.status() >= 400) bad.push(r.status()+' '+r.url().slice(-40)); });
  await p.goto('https://mafia707025.github.io/score/?v=05524dc', { waitUntil: 'networkidle', timeout: 60000 });
  await p.waitForTimeout(1800);
  const res = await p.evaluate(() => {
    const small = Array.from(document.querySelectorAll('*')).filter(e=>{const t=getComputedStyle(e).fontSize; return parseFloat(t)<12 && e.textContent && e.textContent.trim() && e.children.length===0;}).length;
    const tiny = Array.from(document.querySelectorAll('button')).filter(b=>{const r=b.getBoundingClientRect(); return r.height>0 && r.height<40;}).map(b=>(b.textContent||'').trim().slice(0,18));
    return { sw: document.documentElement.scrollWidth, iw: window.innerWidth, small, tinyButtons: tiny.slice(0,5) };
  });
  out[s.n] = { ...res, bad };
  await ctx.close();
}
console.log(JSON.stringify(out));
await b.close();
