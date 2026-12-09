import {readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
const origin='https://www.autismassessmentsfarnham.co.uk';
const key='240edd128af343f4a312141fd5579280';
const sha=process.env.GITHUB_SHA||execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const before=process.env.BEFORE_SHA||'';
const urls=s=>[...s.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]).filter(s=>{const u=new URL(s);return u.origin===origin&&!u.pathname.startsWith('/siteadmin')});
const current=urls(await readFile('sitemap.xml','utf8'));
let removed=[];
if(/^[0-9a-f]{40}$/.test(before)&&!/^0+$/.test(before)){
 try{removed=urls(execFileSync('git',['show',before+':sitemap.xml'],{encoding:'utf8'})).filter(x=>!current.includes(x))}catch{}
}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function get(path){return fetch(origin+path+'?revision='+sha,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(15000)})}
let published=false;
for(let i=0;i<24;i++){
 try{const r=await get('/site-release.txt');if(r.ok&&(await r.text()).trim()===sha){published=true;break}}catch{}
 await wait(15000);
}
if(!published)throw Error('Deployment not verified; no URLs submitted');
const ownership=await get('/'+key+'.txt');
if(!ownership.ok||(await ownership.text()).trim()!==key)throw Error('Public IndexNow key missing; no URLs submitted');
const sitemap=await get('/sitemap.xml');
if(!sitemap.ok)throw Error('Live sitemap unavailable');
const live=urls(await sitemap.text());
if(live.length!==current.length||current.some(u=>!live.includes(u)))throw Error('Live sitemap does not match repository');
const urlList=[...new Set([...current,...removed])];
const res=await fetch('https://api.indexnow.org/indexnow',{method:'POST',headers:{'Content-Type':'application/json; charset=utf-8'},body:JSON.stringify({host:new URL(origin).hostname,key,keyLocation:origin+'/'+key+'.txt',urlList}),signal:AbortSignal.timeout(30000)});
console.log('IndexNow response HTTP '+res.status+' for '+urlList.length+' canonical or removed public URLs.');
if(![200,202].includes(res.status))throw Error('IndexNow submission not accepted: '+res.status);
if(res.status===202)console.log('Accepted for key validation; indexing is not guaranteed.');
