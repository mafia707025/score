import { chromium } from 'playwright';
const url='http://localhost:8899/?cb='+Date.now();
const b=await chromium.launch();
for (const [w,h,tag] of [[360,900,'d360'],[1440,900,'d1440']]) {
  const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1.5});
  await p.goto(url,{waitUntil:'networkidle'}); await p.waitForTimeout(2500);
  const m=await p.evaluate(()=>({iw:innerWidth,sw:document.documentElement.scrollWidth}));
  console.log(tag,JSON.stringify(m));
  await p.screenshot({path:`/downloads/${tag}-full.png`,fullPage:true});
  await b.close();
}
