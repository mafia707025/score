import { chromium } from 'playwright';
const url='http://localhost:8899/?cb='+Date.now();
const b=await chromium.launch();
const p=await b.newPage({viewport:{width:360,height:800},deviceScaleFactor:2});
await p.goto(url,{waitUntil:'networkidle'}); await p.waitForTimeout(2500);
const secs=['hero','upcoming','register','bracket','hall-of-fame','players','matches'];
for (const s of secs){
  const ok=await p.evaluate((id)=>{const el=document.getElementById(id); if(!el) return false; el.scrollIntoView({block:'start'}); return true;},s);
  await p.waitForTimeout(700);
  await p.screenshot({path:`/downloads/x-${s}.png`});
  console.log(s, ok);
}
await b.close();
