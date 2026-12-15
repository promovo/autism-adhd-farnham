import {readFileSync} from 'node:fs';
import {join} from 'node:path';
const site='https://www.autismassessmentsfarnham.co.uk';
const e=x=>String(x??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const checkNames=['Page title','Meta description','Canonical URL','One main heading','Readable HTML content','Structured data','Mobile viewport','Language declaration','Unique page title','Unique meta description'];
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
export function audit({published=false}={}){
 try{
  const source=published?'dist/':'';
  const urls=[...read(source+'sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(x=>new URL(x[1])).filter(u=>u.origin===site);
  const pages=urls.map(u=>{
   try{
    const h=read(source+join(u.pathname.slice(1),'index.html'));
    const title=h.match(/<title>([^<]+)<\/title>/i)?.[1]||'';
    const desc=h.match(/<meta name="description" content="([^"]+)"/i)?.[1]||'';
    const canon=h.match(/<link rel="canonical" href="([^"]+)"/i)?.[1]||'';
    const main=h.match(/<main id="app">([\s\S]*?)<\/main>/i)?.[1]||'';
    const visible=main.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
    let schema=false;try{const g=JSON.parse(h.match(/<script id="seo-schema" type="application\/ld\+json">([\s\S]*?)<\/script>/i)?.[1]||'{}');schema=Array.isArray(g['@graph'])&&g['@graph'].length>0}catch{}
    return {path:u.pathname,title,desc,checks:[!!title.trim(),!!desc.trim(),canon===u.href,(main.match(/<h1(?:\s[^>]*)?>/gi)||[]).length===1,visible.length>=100,schema,/<meta name="viewport"[^>]*>/i.test(h),/<html[^>]+lang="en(?:-GB)?"/i.test(h)]};
   }catch{return {path:u.pathname,title:'',desc:'',checks:Array(8).fill(false)}}
  });
  const counts=(key,v)=>pages.filter(p=>p[key]===v).length;
  for(const p of pages){p.checks.push(!!p.title&&counts('title',p.title)===1,!!p.desc&&counts('desc',p.desc)===1);p.score=Math.round(p.checks.filter(Boolean).length/checkNames.length*100);}
  const total=pages.length*checkNames.length,passed=pages.reduce((n,p)=>n+p.checks.filter(Boolean).length,0);
  return {pages,passed,total,score:total?Math.round(passed/total*100):null,checked:new Date().toISOString()};
 }catch{return {pages:[],passed:0,total:0,score:null,checked:null}}
}
const card=(title,value,note='')=>'<div class="card"><div class="muted">'+e(title)+'</div><div class="metric">'+e(value)+'</div><div class="muted">'+e(note)+'</div></div>';
const grid=items=>'<div class="grid">'+items.join('')+'</div>';
const section=(id,title,body)=>'<section class="section" id="'+id+'"><h2>'+title+'</h2>'+body+'</section>';
const table=(head,rows)=>'<div class="report-scroll"><table class="table"><thead><tr>'+head.map(x=>'<th>'+e(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+e(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const arr=x=>Array.isArray(x)?x.slice(0,100):[];
const pending='<p class="muted">No verified data snapshot has been imported yet. Dashes indicate unavailable data, not zero performance.</p>';
const period=x=>x?.period&&x?.source?' <span class="tag">'+e(x.period)+'</span><p class="muted">Source: '+e(x.source)+' · Snapshot, not live.</p>':pending;
const valid=x=>!!(x?.period&&x?.source);
const vals=(x,fields)=>fields.map(([label,key])=>card(label,valid(x)?x[key]??'—':'—',valid(x)?'Reported snapshot':'Awaiting verified report'));
const rows=(x,k,fields)=>valid(x)?arr(x[k]).map(r=>fields.map(f=>r?.[f]??'—')):[];
const reportTable=(h,r)=>r.length?table(h,r):'<p class="muted">No rows available yet.</p>';
const questions=[
'Where can I get a private autism assessment in Farnham?',
'Who provides adult ADHD assessments in Surrey?',
'Where can my child have an autism assessment near Farnborough?',
'Where can adults get combined autism and ADHD assessments in Surrey?',
'Which clinics assess autism in children aged two to four near Farnham?',
'Where can I find a private ADHD assessment in North Hampshire?',
'How much does a combined autism and ADHD assessment cost near Farnham?',
'Where can I get PDA-informed autism assessment in Surrey?',
'Where can I get speech and language assessment and EHCP evidence in Farnham?',
'What services does Autism Assessments Farnham provide?'
];
export function reporting(report,agency=false){
 const a=audit(),traffic=report.traffic||{},gsc=report.search||{},ai=report.ai||{},journey=report.enquiries||{},speed=report.performance||{};
 const trafficHtml=section('traffic','Traffic & visitor behaviour',period(traffic)+grid(vals(traffic,[['Visitors','visitors'],['Sessions','sessions'],['Page views','pageViews'],['Engagement rate','engagementRate'],['New visitors','newVisitors'],['Returning visitors','returningVisitors']]))+'<div class="report-columns"><div class="card"><h3>Traffic sources</h3>'+reportTable(['Channel','Sessions'],rows(traffic,'sources',['channel','sessions']))+'</div><div class="card"><h3>Devices</h3>'+reportTable(['Device','Sessions'],rows(traffic,'devices',['device','sessions']))+'</div><div class="card"><h3>Visitor locations</h3>'+reportTable(['Location','Sessions'],rows(traffic,'locations',['location','sessions']))+'</div><div class="card"><h3>Top landing pages</h3>'+reportTable(['Page','Sessions'],rows(traffic,'pages',['page','sessions']))+'</div></div><div class="card report-block"><h3>Traffic over time</h3>'+reportTable(['Date','Visitors','Sessions'],rows(traffic,'daily',['date','visitors','sessions']))+''+(agency?'<a class="btn alt" href="https://analytics.google.com/" target="_blank" rel="noopener">OPEN GOOGLE ANALYTICS</a>':'')+'</div>');
 const enquiryHtml=section('enquiries','Enquiries & conversion journeys',period(journey)+grid(vals(journey,[['Adult pre-booking clicks','adultClicks'],['Child pre-booking clicks','childClicks'],['Consultation enquiries','consultations'],['Phone clicks','phoneClicks'],['Email clicks','emailClicks'],['Confirmed enquiries','confirmedEnquiries']]))+'<div class="card"><h3>Assessment enquiry journey</h3><div class="journey"><span>Website visit</span><b>→</b><span>Assessment pathway</span><b>→</b><span>Pre-booking click</span><b>→</b><span>Confirmed enquiry</span></div><p class="muted">A click is not a submitted form or booked assessment. Only authorised aggregate confirmation data counts as an enquiry. No clinical information is collected by this dashboard.</p>'+reportTable(['Source','Confirmed enquiries'],rows(journey,'sources',['source','enquiries']))+'</div>');
 const searchHtml=section('search','Google search performance',period(gsc)+grid(vals(gsc,[['Organic clicks','clicks'],['Impressions','impressions'],['Click-through rate','ctr'],['Average position','position'],['Indexed pages','indexedPages'],['Not indexed','notIndexedPages']]))+'<div class="report-columns"><div class="card"><h3>Top search queries</h3>'+reportTable(['Query','Clicks','Impressions','Position'],rows(gsc,'queries',['query','clicks','impressions','position']))+'</div><div class="card"><h3>Search landing pages</h3>'+reportTable(['Page','Clicks','Impressions'],rows(gsc,'pages',['page','clicks','impressions']))+'</div></div><div class="card report-block"><h3>Search visibility over time</h3>'+reportTable(['Date','Clicks','Impressions','Position'],rows(gsc,'daily',['date','clicks','impressions','position']))+''+(agency?'<a class="btn alt" href="https://search.google.com/search-console/" target="_blank" rel="noopener">OPEN SEARCH CONSOLE</a>':'')+'</div>');
 const bing=report.bing||{};
 const bingHtml=section('bing','Bing search & IndexNow',period(bing)+grid(vals(bing,[['Organic clicks','clicks'],['Impressions','impressions'],['Click-through rate','ctr'],['Average position','position'],['Indexed pages','indexedPages']]))+'<div class="card"><h3>Bing Webmaster Tools</h3><p class="muted">Promovo manages Bing property verification and sitemap submission. IndexNow notifications do not establish indexing or rankings. Reporting remains unavailable until a verified data snapshot is imported.</p>'+(agency?'<a class="btn alt" href="https://www.bing.com/webmasters/" target="_blank" rel="noopener noreferrer">OPEN BING WEBMASTER TOOLS</a>':'')+'</div><div class="report-columns report-block"><div class="card"><h3>Top Bing queries</h3>'+reportTable(['Query','Clicks','Impressions','Position'],rows(bing,'queries',['query','clicks','impressions','position']))+'</div><div class="card"><h3>Bing landing pages</h3>'+reportTable(['Page','Clicks','Impressions'],rows(bing,'pages',['page','clicks','impressions']))+'</div></div>');
 const auditHtml=section('technical','Technical SEO health',grid([card('On-page checklist score',a.score===null?'Unavailable':a.score+'%',a.passed+' / '+a.total+' checks passed'),card('Pages audited',a.pages.length,'Build-time HTML checks; not live indexing'),card('Pages with issues',a.pages.filter(p=>p.score<100).length,'Checklist failures'),card('Live indexability','Not verified','Requires published-domain crawl')])+'<p class="muted">Promovo technical checklist: 10 equally weighted, automated source-file checks per canonical page. It is not a Google ranking score, a Lighthouse score, or proof of indexing. Content quality, accessibility, live redirects and performance require separate checks.</p><div class="card"><h3>Page-by-page SEO audit</h3>'+table(['Page','Score','Issues to review'],a.pages.map(p=>[p.path,p.score+'%',p.checks.every(Boolean)?'All checklist checks passed':checkNames.filter((_,i)=>!p.checks[i]).join('; ')]))+'<a class="btn alt" href="/siteadmin/seo-audit.csv">DOWNLOAD SEO AUDIT CSV</a></div><div class="card report-block"><h3>Website performance</h3>'+period(speed)+grid(vals(speed,[['Mobile performance','mobileScore'],['Desktop performance','desktopScore'],['Largest contentful paint','lcp'],['Interaction to next paint','inp'],['Layout shift','cls']]))+''+(agency?'<a class="btn alt" href="https://pagespeed.web.dev/analysis?url=https%3A%2F%2Fwww.autismassessmentsfarnham.co.uk" target="_blank" rel="noopener">RUN PAGESPEED INSIGHTS</a>':'')+'</div>');
 const results=valid(ai)?arr(ai.results).filter(r=>['ChatGPT','Gemini','Perplexity'].includes(r.platform)&&typeof r.mentioned==='boolean'&&typeof r.cited==='boolean'&&typeof r.query==='string'):[];
 const platformCards=['ChatGPT','Gemini','Perplexity'].map(p=>{const rr=results.filter(r=>r.platform===p);const n=rr.filter(r=>r.mentioned||r.cited).length;return card(p,rr.length?Math.round(100*n/rr.length)+'%':'Not tested',rr.length?n+' / '+rr.length+' queries mentioned or cited the clinic':'No verified platform test')});
 const aiHtml=section('ai-visibility','AI search visibility (GEO)',period(ai)+grid(platformCards)+'<p class="muted">Visibility is the percentage of tested prompts in which the clinic is mentioned or cited. Results vary by platform, location and date. Branded and non-branded prompts should be compared separately. These tests are not search volumes or actual visitor counts.</p><div class="card"><h3>Prompt results and citations</h3>'+reportTable(['Platform','Question','Mentioned','Cited','Position','Source'],results.map(r=>[r.platform,r.query,r.mentioned?'Yes':'No',r.cited?'Yes':'No',r.position??'—',r.citation??'—']))+'</div><div class="report-columns report-block"><div class="card"><h3>Competitor visibility</h3>'+reportTable(['Competitor','Platform','Mentions / tested'],rows(ai,'competitors',['name','platform','visibility']))+'</div><div class="card"><h3>Most referenced sources</h3>'+reportTable(['Source','References'],rows(ai,'references',['source','count']))+'</div><div class="card"><h3>AI referral traffic</h3>'+reportTable(['Platform','Sessions'],rows(ai,'referrals',['platform','sessions']))+'</div><div class="card"><h3>AI crawlers</h3>'+reportTable(['Crawler','Requests','Last observed'],rows(ai,'crawlers',['crawler','requests','lastSeen']))+'</div></div><div class="card report-block"><h3>Farnham prompt watchlist</h3><p class="muted">Repeat these same questions across platforms to establish a comparable baseline.</p>'+table(['Question','Type'],questions.map((q,i)=>[q,i===questions.length-1?'Branded':'Non-branded']))+'</div>');
 const actions=section('actions','Recommended next actions','<div class="card"><ol><li>Connect the clinic’s Search Console property and verify the new sitemap and live canonical URLs.</li><li>Connect consent-aware aggregate visitor reporting and verify booking-link events.</li><li>Measure live page speed and accessibility after HTTPS is active.</li><li>Establish the first comparable AI visibility benchmark across all three platforms.</li><li>Review directory listings and local business details for accuracy.</li></ol></div>');
 return trafficHtml+enquiryHtml+searchHtml+bingHtml+auditHtml+aiHtml+actions;
}
export function auditCSV(){const a=audit();const quote=x=>'"'+String(x).replaceAll('"','""')+'"';return [['Page','Checklist score',...checkNames],...a.pages.map(p=>[p.path,p.score,...p.checks.map(b=>b?'PASS':'REVIEW')])].map(row=>row.map(quote).join(',')).join('\r\n');}
