const {chromium}=require('playwright'),a=require('assert/strict'),fs=require('fs'),http=require('http');
(async()=>{const b=await chromium.launch({});try{
for(const w of [390,1280,740]){
const mobile=w!==1280,p=await b.newPage({isMobile:mobile,hasTouch:mobile,viewport:{width:w,height:w===390?844:w===740?310:800}});p.setDefaultTimeout(15000);p.on('pageerror',err=>console.log('error',err));const click=s=>p.locator('[data-do="'+s+'"]').first().click();
await p.goto(process.argv[2],{timeout:60000});
a.equal(await p.locator('.rotateNote').count(),w===390?1:0);
if(w===390){await p.setViewportSize({width:844,height:390});await p.waitForSelector('.rotateNote',{state:'hidden'});await p.setViewportSize({width:390,height:844})}
await p.evaluate(()=>ShuAlbum.ending());await p.waitForSelector('#savePic:enabled');
for(let i=0;i<2;i++){
 if(i)await click('notePage');
 const r=await p.locator('.folioGrid button').evaluateAll(bs=>bs.map(b=>{const {x,y,width,height}=b.getBoundingClientRect();return [x,y,width,height].map(Math.round)}));console.log(w,i,r);
 a.equal(new Set(r.map(x=>x.slice(2).join())).size,1);a.equal(r[0][0],r[2][0]);a.equal(r[1][0],r[3][0]);
 await p.screenshot({path:'look'+w+i+'.jpg'});
 const d=p.waitForEvent('download');await click('download');const dl=await d;console.log(dl.suggestedFilename());await dl.saveAs('file'+w+i+'.png');if(i&&mobile)await p.keyboard.press('Escape')
}
await click('muralPage');await click('research');await p.waitForTimeout(300);console.log(await p.locator('#newsStamp').innerText(),await p.locator('#studyFeed').evaluate(el=>[el.scrollHeight,el.clientHeight]));await p.screenshot({path:'feed'+w+'.jpg'});await p.close()
}}finally{await b.close()}})()
