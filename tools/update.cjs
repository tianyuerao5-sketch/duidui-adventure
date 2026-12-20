'use strict';
// Searches public Xinhua pages. Never retain article bodies or query non-news.cn links.
const fs=require('node:fs'),{execFileSync}=require('node:child_process');
const valid=u=>/^https:\/\/(www|sc)\.news\.cn\/(?:[\w-]+\/)*20\d{6}\/[a-f0-9]{32}\/c\.html$/.test(u);
const clean=t=>t.replace(/<[^>]*>/g,'').replace(/&nbsp;|\s+/g,' ').replace(/&amp;/g,'&').trim();
const key=s=>/三星堆.*金沙遗址.*(国博|中国国家博物馆)/.test(s)?'国博双星展':s.replace(/^(秀我中国|国宝画重点)[丨｜]/,'').replace(/[\s“”‘’：丨｜，。？！、]/g,'');
const related=s=>['镜观·回响丨用匠心修复时光','让“文明印记”焕发新活力 四川推动考古事业高质量发展','国宝画重点丨原来三星堆是彩色的'].includes(s)||!/(文创潮玩|文旅新活力)/.test(s)&&s.includes('三星堆')&&/青铜|文物|遗址|考古|修复|古蜀|发掘|出土|研究|祭祀|金面|发现|文明|保护|拼对|神树|玉器|科技/.test(s);
function get(u){
 return execFileSync('curl',['-fsS','--proto','=https','--max-time','15','--retry','1',u],{encoding:'utf8',maxBuffer:8e6})
}
function parse(url,s){
 const title=clean(s.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]||'').replace(/\s*[-_]新华网.*$/,'');
 const date=s.match(/name="publishdate"\s+content="([\d-]+)"/i)?.[1];
 const time=s.match(/\b\d\d:\d\d:\d\d\b/)?.[0];
 const source=s.match(/来源[：:]\s*(?:<a[^>]*>)?([^<\s]+)/)?.[1];
 if(!valid(url)||!date||date<'2025-07-01'||!url.includes('/'+date.replaceAll('-','')+'/')||!related(title)||title.length>130||!['新华社','新华网','三星堆博物馆'].includes(source))return;
 return {title,date,time:time||'',source,url};
}
async function search(links){
 const {chromium}=require('playwright');
 const b=await chromium.launch(process.env.LOCAL_CHROME?{channel:'chrome'}:{});
 try{
  const p=await b.newPage();p.setDefaultTimeout(12000);
  await p.goto('https://so.news.cn/',{waitUntil:'domcontentloaded'});
  if(/405|阻断/.test(await p.title()+await p.locator('body').innerText()))throw Error('Search unavailable');
  const field=p.locator('input:not([type]):visible,input[type=text]:visible,input[type=search]:visible').first();
  await field.fill('三星堆');await field.press('Enter');
  await p.waitForSelector('a[href*="news.cn/"][href*="/c.html"]');
  for(const [url,title] of await p.locator('a[href]').evaluateAll(a=>a.map(e=>[e.href,e.innerText])))if(valid(url)&&related(title))links.add(url);
  return links.size>0
 }finally{await b.close()}
}
async function main(){
 const db='research.json',items=[],links=new Set(),methods=[];
 function add(o){
  if(o&&valid(o.url)&&related(o.title)&&o.date>='2025-07-01'&&!items.some(x=>x.url===o.url||key(x.title)===key(o.title)))items.push(o)
 }
 if(fs.existsSync(db))for(const row of JSON.parse(fs.readFileSync(db)).items)add(row);
 if(process.env.PREVIOUS&&/^https:\/\/[\w.-]+\.github\.io\//.test(process.env.PREVIOUS)){
  try{for(const row of JSON.parse(get(process.env.PREVIOUS.replace(/\/$/,'')+'/research.json')).items)add(row)}
  catch(e){if(process.env.GITHUB_EVENT_NAME==='schedule')throw e;console.log('No previous publication')}
 }
 if(process.argv.includes('--seed')){
  for(const url of fs.readFileSync('tools/seed.txt','utf8').trim().split(/\s+/))if(valid(url))links.add(url);
  methods.push('原文核验')
 }else{
  try{if(await search(links))methods.push('站内搜索')}catch(e){console.warn('站内搜索未完成，检查公开频道',e.message.slice(0,90))}
  for(const [name,base] of [['新华网首页','https://www.news.cn/'],['四川','https://sc.news.cn/'],['文化','https://www.news.cn/culture/'],['科技','https://www.news.cn/tech/']]){
   try{
    const html=get(base);let count=0;
    for(const [,href,body] of html.matchAll(/<a\b[^>]*?href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)){
     const u=new URL(href,base).href.replace(/^http:/,'https:').split(/[?#]/)[0];
     if(!valid(u))continue;count++;if(related(clean(body)))links.add(u)
    }
    if(count)methods.push(name)
   }catch(e){console.warn(name,e.message.slice(0,80))}
  }
 }
 if(!methods.length)throw Error('No channels reachable, keeping previous listing');
 for(const url of [...links].slice(0,process.argv.includes("--seed")?Infinity:35)){
  if(items.some(o=>o.url===url))continue;
  try{add(parse(url,get(url)))}catch(e){console.warn(e.message.slice(0,120))}
 }
 if(!items.length)throw Error('No valid data');
 items.sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time));
 fs.writeFileSync(db+'.tmp',JSON.stringify({checked:new Date().toISOString(),methods,items:items.slice(0,120)},null,2)+'\n');
 fs.renameSync(db+'.tmp',db);console.log(methods,items.length)
}
main().catch(e=>{console.error(e);process.exitCode=1})
