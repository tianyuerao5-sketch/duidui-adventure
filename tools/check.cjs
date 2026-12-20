const {chromium}=require('playwright'),a=require('assert/strict'),fs=require('fs'),http=require('http');
(async()=>{const b=await chromium.launch(process.env.LOCAL_CHROME?{channel:'chrome'}:{});try{
for(const w of [390,1280,740]){
const mobile=w!==1280,p=await b.newPage({isMobile:mobile,hasTouch:mobile,viewport:{width:w,height:w===390?844:w===740?310:800}});p.setDefaultTimeout(15000);p.on('pageerror',err=>console.log('error',err));const click=s=>p.locator('[data-do="'+s+'"]').first().click();
await p.goto(process.argv[2],{timeout:60000});
a.equal(await p.locator('.rotateNote').count(),w===390?1:0);
if(w===390){await p.setViewportSize({width:844,height:390});await p.waitForSelector('.rotateNote',{state:'hidden'});await p.setViewportSize({width:390,height:844})}
await p.evaluate(()=>ShuAlbum.ending());await p.waitForSelector('#savePic:enabled');
for(let i=0;i<2;i++){
 if(i)await p.locator('#leaf').click();
 await p.waitForTimeout(950);
 a.equal(await p.locator('#leaf').evaluate(el=>{let r=el.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.id}),i?'visitSheet':'echoMural');
 a.equal(await p.locator('#noteTab').getAttribute('aria-pressed'),String(!!i));
 const r=await p.locator('.folioGrid button').evaluateAll(bs=>bs.map(b=>{const {x,y,width,height}=b.getBoundingClientRect();return [x,y,width,height].map(Math.round)}));console.log(w,i,r);
 a.equal(new Set(r.map(x=>x.slice(2).join())).size,1);a.equal(r.length,2);a.equal(r[0][1],r[1][1]);
 await p.screenshot({path:'look'+w+i+'.jpg'});
 const d=p.waitForEvent('download');await click('download');const dl=await d;console.log(dl.suggestedFilename());await dl.saveAs('file'+w+i+'.png');if(i&&mobile)await p.keyboard.press('Escape')
}
await p.locator('#turnHint').click();await p.waitForTimeout(800);
a.equal(await p.locator('#muralTab').getAttribute('aria-pressed'),'true');
await click('notePage');await click('muralPage');await click('research');await p.waitForTimeout(300);const dates=await p.locator('.studyItem small').allTextContents();a.ok(dates.length>=16&&dates.at(-1).slice(0,10)>='2025-07-01');a.deepEqual(dates.map(x=>x.slice(0,16)),dates.map(x=>x.slice(0,16)).sort().reverse());console.log(await p.locator('#newsStamp').innerText(),await p.locator('#studyFeed').evaluate(el=>[el.scrollHeight,el.clientHeight]));await p.screenshot({path:'feed'+w+'.jpg'});await p.close()
}}finally{await b.close()}})()
