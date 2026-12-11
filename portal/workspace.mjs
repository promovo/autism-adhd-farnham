
// Main-site workspace, deliberately separate from the public site and legacy Render portal.
// D1 stores business-only requests and communication events; no clinical records.
const wsNav=[['overview','Overview'],['insights','Insights & updates'],['help','Ask Promovo'],['website','My website & images'],['requests','Change requests'],['communications','Communications'],['analytics','Website analytics'],['seo','SEO & AI search'],['ads','Google Ads'],['local','Local visibility'],['reports','Reports & documents'],['settings','Connections & settings']];
const wsPages=[['/','Home'],['/choose-your-assessment','Choose your assessment'],['/adult-assessments','Adult assessments'],['/adult-adhd-assessment','Adult ADHD'],['/adult-autism-assessment','Adult autism'],['/combined-adult-autism-adhd-assessment','Adult combined'],['/child-young-person-assessments','Child assessments'],['/child-adhd-assessment','Child ADHD'],['/child-autism-assessment','Child autism'],['/combined-child-autism-adhd-assessment','Child combined'],['/autism-assessment-under-fives','Under-fives'],['/autism-adhd-women','Women'],['/pda-demand-avoidant-presentation','PDA'],['/how-assessments-work','How it works'],['/post-assessment-advice','Post-assessment advice'],['/fees','Fees'],['/our-team','Meet the team'],['/faq','FAQs'],['/local-resources','Local resources'],['/contact','Contact'],['/free-consultation','Free consultation'],['/adult-pre-booking','Adult pre-booking'],['/child-pre-booking','Child pre-booking'],['/ehcp-expert-witness-reports','Speech therapy'],['/autism-adhd-assessments-surrey','Surrey'],['/autism-adhd-assessments-hampshire','Hampshire'],['/privacy-policy','Privacy policy'],['All pages','Across the website']];
const wsImages=[
 ['woodland','Woodland background'],['consultation','Consultation setting'],['adult-assessment','Adult assessment'],['child-assessment','Child assessment'],['farnham-clinic','Farnham clinic'],['pda','PDA illustration'],['clinic-logo','Clinic logo'],['speech-therapy-logo','Speech Therapy logo']
].map(([id,label])=>({id:'site/'+id,label,src:'/images/site/'+id+'.webp'})).concat([
 ['lisa-mayatt','Lisa Mayatt'],['dr-gopal-venkat','Dr Gopal Venkat'],['dr-joseph-chukwu','Dr Joseph Chukwu'],['dr-aimee-hayter','Dr Aimee Hayter'],['dr-daniela-di-basilio','Dr Daniela Di Basilio'],['nordette-small','Nordette Small'],['karen-cooper','Karen Cooper'],['beccy-muggeridge','Beccy Muggeridge'],['deepika-sharma','Deepika Sharma'],['jess-wilson','Jess Wilson'],['sarah-grieve','Sarah Grieve']
].map(([id,label])=>({id:'clinicians/'+id,label,src:'/images/clinicians/'+id+'-320.webp'})),[
 ['highly-specialist-professionals','Specialist professionals'],['extensive-nhs-experience','NHS experience'],['recognised-assessment-tools','Assessment tools'],['multidisciplinary-approach','Multidisciplinary team'],['personalised-process','Personalised process'],['clear-reports-next-steps','Reports and next steps']
].map(([id,label])=>({id:'why-choose/'+id,label,src:'/images/why-choose/'+id+'.webp'})));
const wsTypes=['Website content','Image or design change','New page or feature','SEO','Google Ads','Technical issue','Other','Performance update','Website help'];
const wsCSS='.workspace .side{position:sticky;top:0;height:100vh;overflow:auto}.workspace .side nav{gap:3px}.workspace .side nav a{padding:9px 12px}.workspace .content{max-width:1450px;margin:0 auto}.workspace .hero{background:linear-gradient(110deg,#214b3b,#426c52);color:#fff9ed;padding:28px}.workspace .hero .eyebrow,.workspace .hero .muted{color:#e6d9a8}.workspace .hero .btn{background:#f9edce;color:#214b3b;border-color:#f9edce}.workspace .hero .btn.alt{background:transparent;color:#fff;border-color:#bbcdbd}.workspace .card{box-shadow:0 4px 18px #214b3b08}.workspace .grid{grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr))}.ws-kicker{font-size:11px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:#8b6d11}.ws-chart{display:grid;gap:9px;margin:16px 0}.ws-bar-row{display:grid;grid-template-columns:minmax(92px,1fr) 2fr auto;gap:10px;align-items:center;font-size:12px}.ws-bar-track{height:13px;background:#e7ede4;border-radius:5px;overflow:hidden}.ws-bar-track span{display:block;height:100%;background:#648b6c;border-radius:5px}.ws-bar-row strong{font-variant-numeric:tabular-nums}.ws-chart-label{overflow-wrap:anywhere}.ws-media-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(155px,1fr));gap:14px}.ws-image{padding:10px;display:flex;flex-direction:column;gap:9px}.ws-image img{width:100%;height:120px;object-fit:contain;background:#edf0e9;border-radius:8px}.ws-image .btn{font-size:12px;padding:8px}.ws-status{display:inline-block;border-radius:20px;padding:3px 9px;font-size:12px;background:#e7ede4;color:#214b3b;font-weight:650}.ws-events{list-style:none;padding:0;margin:0}.ws-events li{border-left:2px solid #d0ddcb;padding:5px 0 15px 15px;margin-left:5px}.ws-detail{white-space:pre-wrap;overflow-wrap:anywhere}.ws-date{display:flex;align-items:end;gap:10px;flex-wrap:wrap}.ws-date>div{flex:1 1 140px}.ws-date label{margin-top:0}.ws-inline{display:inline-block;margin:5px 8px 5px 0}.workspace .btn:focus-visible,.workspace button:focus-visible,.workspace input:focus-visible,.workspace select:focus-visible,.workspace textarea:focus-visible{outline:3px solid #c29a1a;outline-offset:2px}.workspace .table td{vertical-align:top}.ws-small{font-size:12px}.ws-note{border-left:3px solid #c29a1a;padding:10px 13px;background:#f9f0df;margin:10px 0}.ws-media-grid .card{min-width:0}.ws-status-complete{background:#d8ebd8}.ws-status-progress{background:#f4e7c7}.ws-link{color:#214b3b;text-decoration:underline}.ws-file{font-size:12px;overflow-wrap:anywhere}.ws-nav-heading{color:#d9e6d8;font-size:11px;letter-spacing:.1em;text-transform:uppercase;padding:0 12px}@media(max-width:800px){.workspace .side{position:static;height:auto}.workspace .side nav{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}.workspace .side nav a{padding:9px 8px}.workspace .content{padding:20px 14px}.workspace .hero{padding:20px}.ws-bar-row{grid-template-columns:minmax(76px,1fr) 1.25fr auto;gap:6px}.ws-media-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}';
const wsLink=(href,label,alt=true)=>'<a class="btn'+(alt?' alt':'')+'" href="'+esc(href)+'">'+esc(label)+'</a>';
const wsExternal=(href,label)=>'<a class="btn alt" href="'+esc(href)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>';
const wsView=(view,extra='')=>base+'?view='+encodeURIComponent(view)+extra;
const wsSection=(title,body)=>'<section class="section"><h2>'+esc(title)+'</h2>'+body+'</section>';
const wsMetric=(label,value,note='')=>'<div class="card"><div class="muted">'+esc(label)+'</div><div class="metric">'+esc(value??'—')+'</div><small>'+esc(note)+'</small></div>';
const wsGrid=(...cells)=>'<div class="grid">'+cells.join('')+'</div>';
const wsTime=s=>{const d=new Date(s);return Number.isFinite(d.getTime())?new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeStyle:'short',timeZone:'Europe/London'}).format(d):'—'};
const wsPageLabel=p=>wsPages.find(x=>x[0]===p)?.[1]||p;
const wsImageLabel=id=>wsImages.find(x=>x.id===id)?.label||id;
const wsStatus=s=>'<span class="ws-status'+(s==='Completed'?' ws-status-complete':s==='In progress'?' ws-status-progress':'')+'">'+esc(s)+'</span>';
const wsSelect=(name,options,chosen='')=>'<select id="'+name+'" name="'+name+'">'+options.map(([v,l])=>'<option value="'+esc(v)+'"'+(v===chosen?' selected':'')+'>'+esc(l)+'</option>').join('')+'</select>';
const wsSafeNumber=v=>{if(typeof v==='number')return Number.isFinite(v)&&v>=0?v:null;if(typeof v!=='string'||!/^[$£€]?\s*\d[\d,]*(?:\.\d+)?%?$/.test(v.trim()))return null;const n=Number(v.replace(/[$£€,%\s]/g,''));return Number.isFinite(n)&&n>=0?n:null};
const wsFmt=n=>new Intl.NumberFormat('en-GB',{maximumFractionDigits:2}).format(n);
function wsBars(title,items,note='',units=''){
 const data=items.map(x=>({label:String(x.label??''),value:wsSafeNumber(x.value)})).filter(x=>x.label&&x.value!==null).slice(0,30);
 if(!data.length)return '<div class="card"><h3>'+esc(title)+'</h3><p class="muted">No verified values available for this chart yet.</p></div>';
 const max=Math.max(1,...data.map(x=>x.value));
 return '<div class="card"><h3>'+esc(title)+'</h3>'+(note?'<p class="muted">'+esc(note)+'</p>':'')+'<div class="ws-chart" role="group" aria-label="'+esc(title)+'">'+data.map(x=>'<div class="ws-bar-row"><span class="ws-chart-label">'+esc(x.label)+'</span><div class="ws-bar-track" aria-hidden="true"><span style="width:'+Math.min(100,100*x.value/max).toFixed(2)+'%"></span></div><strong>'+esc(units+wsFmt(x.value))+'</strong></div>').join('')+'</div><small>Scale starts at zero; maximum shown '+esc(units+wsFmt(max))+'.</small></div>';
}
const wsValid=r=>!!(r?.period&&r?.source);
const wsNote=r=>wsValid(r)?String(r.period)+' · '+String(r.source)+' · reported snapshot, not live':'No connected reporting data';
const wsSeries=(r,field,k,label)=>wsValid(r)&&Array.isArray(r[field])?r[field].map(x=>({label:x?.[label],value:x?.[k]})):[];

function wsDaily(r,params){
 if(!wsValid(r)||!Array.isArray(r.daily))return [];
 let data=r.daily.filter(x=>x&&typeof x.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x.date)&&Number.isFinite(Date.parse(x.date))).sort((a,b)=>a.date.localeCompare(b.date));
 const from=params.get('from')||'',to=params.get('to')||'';
 if(/^\d{4}-\d{2}-\d{2}$/.test(from))data=data.filter(x=>x.date>=from);
 if(/^\d{4}-\d{2}-\d{2}$/.test(to))data=data.filter(x=>x.date<=to);
 return data.slice(-30);
}
function wsDateForm(view,params){return '<form class="card ws-date" method="get" action="'+base+'"><input type="hidden" name="view" value="'+esc(view)+'"><div><label for="from">Chart start date</label><input id="from" name="from" type="date" value="'+esc(params.get('from')||'')+'"></div><div><label for="to">Chart end date</label><input id="to" name="to" type="date" value="'+esc(params.get('to')||'')+'"></div><button type="submit">Apply dates</button>'+wsLink(wsView(view),'Reset')+'<p class="muted" style="flex-basis:100%;margin:0">Applies only to available dated chart rows (up to 30 most recent days in the range). Summary cards and original tables retain their stated snapshot period. Missing days are not treated as zero.</p></form>'}
function wsSource(name,r,url,detail){return '<div class="card"><h3>'+esc(name)+'</h3><p class="muted">'+esc(detail)+'</p><span class="ws-status">'+(wsValid(r)?'Snapshot available':'Data connection needed')+'</span><p class="muted" style="margin-top:9px">'+esc(wsNote(r))+'</p>'+wsExternal(url,'Open account')+'</div>'}
function wsLayout(page,view,title,body,role='client'){
 return page(title,'<div class="shell workspace"><aside class="side"><div class="brand"><span class="mark" aria-hidden="true">∞</span><span>Autism &amp; ADHD<br>FARNHAM<br><small>Client workspace</small></span></div><div class="ws-nav-heading">Website management</div><nav aria-label="Dashboard sections">'+wsNav.filter(([v])=>v!=='settings'||role==='agency').map(([v,l])=>'<a href="'+wsView(v)+'"'+(v===view?' class="active" aria-current="page"':'')+'>'+esc(l)+'</a>').join('')+'</nav><div class="end"><form action="'+base+'/logout" method="post"><button class="logout">Sign out</button></form></div></aside><main class="content"><div class="top"><div><div class="eyebrow">Promovo · Website management</div><h1>'+esc(title)+'</h1><p class="muted">Autism &amp; ADHD Assessments Farnham</p></div>'+wsLink(wsView('help'),'Request an update or help',false)+'</div>'+body+'<p class="footer">Private website management workspace. Do not enter patient or clinical information. Managed by Promovo Creative Marketing.</p></main></div>').replace('</style>',wsCSS+'</style>');
}
async function wsRows(db,sql,args=[]){const p=db.prepare(sql);return (await (args.length?p.bind(...args):p).all()).results||[]}
async function wsOne(db,sql,args=[]){const p=db.prepare(sql);return (args.length?p.bind(...args):p).first()}
const wsEvent=(db,id,kind,actor,summary,now=new Date().toISOString())=>db.prepare('INSERT INTO request_events(request_id,created_at,kind,actor,summary) VALUES(?,?,?,?,?)').bind(id,now,kind,actor,summary);
function wsHistory(rows){return rows.length?'<ol class="ws-events">'+rows.map(r=>'<li><strong>'+esc(r.kind)+'</strong> <small>'+esc(r.request_id||'')+' · '+esc(r.actor)+' · '+esc(wsTime(r.created_at))+'</small><div class="ws-detail">'+esc(r.summary)+'</div></li>').join('')+'</ol>':'<p class="muted">No activity has been recorded yet.</p>'}
function wsRequestForm(params){
 const image=wsImages.some(x=>x.id===params.get('image'))?params.get('image'):'';
 const selectedPage=wsPages.some(x=>x[0]===params.get('page'))?params.get('page'):'/';
 return '<div class="card"><h2>Request a website update</h2><p>Choose the page and type of change, then describe exactly what should be changed. The request is saved immediately; it does not publish anything to the website.</p><div class="notice">Website changes only. Never include patient details, medical reports, appointment information, or identifiable clinical photographs.</div><form method="post" action="'+base+'/request" enctype="multipart/form-data"><div class="formgrid"><div><label for="type">Type of update</label>'+wsSelect('type',wsTypes.map(x=>[x,x]),image?'Image or design change':'Website content')+'</div><div><label for="priority">Priority</label>'+wsSelect('priority',[['Normal','Normal'],['Time-sensitive','Time-sensitive']],'Normal')+'</div></div><label for="page">Website page</label>'+wsSelect('page',wsPages,selectedPage)+'<label for="subject">Short title</label><input id="subject" name="subject" required maxlength="120" placeholder="e.g. Replace the photograph on the homepage"><label for="details">What should we change?</label><textarea id="details" name="details" required maxlength="3000" placeholder="Current wording or image, new wording or image, and any design notes"></textarea><label for="image_ref">Existing image to change (optional)</label>'+wsSelect('image_ref',[['','No existing image selected'],...wsImages.map(x=>[x.id,x.label])],image)+(image?'<p class="muted">Selected image: '+esc(wsImageLabel(image))+'</p>':'')+'<label for="attachment">Replacement image or screenshot (optional)</label><input id="attachment" name="attachment" type="file" accept="image/jpeg,image/png,image/webp"><p class="muted">One JPG, PNG or WebP image, maximum 1 MB. Larger images can be shared via a restricted project Google Drive link in the notes. Use only approved website imagery. Uploaded files are private, not published.</p><label><input type="checkbox" name="confirm" value="yes" style="width:auto" required> I confirm this request contains no patient or sensitive clinical information.</label><button type="submit">Submit &amp; save request</button></form></div>';
}
function wsRequestTable(rows){return rows.length?'<div class="report-scroll"><table class="table"><thead><tr><th>Reference</th><th>Request</th><th>Priority</th><th>Status</th><th>Updated</th></tr></thead><tbody>'+rows.map(r=>'<tr><td><a class="ws-link" href="'+wsView('requests','&id='+encodeURIComponent(r.id))+'">'+esc(r.id)+'</a></td><td><strong>'+esc(r.subject)+'</strong><br><small>'+esc(wsPageLabel(r.page))+' · '+esc(r.category)+'</small></td><td>'+esc(r.priority)+'</td><td>'+wsStatus(r.status)+'</td><td>'+esc(wsTime(r.updated_at))+'</td></tr>').join('')+'</tbody></table></div>':'<p class="muted">No website requests yet. Your first submitted request will appear here.</p>'}
const wsPostForm=(path,id,label,alt=false)=>'<form class="ws-inline" method="post" action="'+base+'/'+path+'"><input type="hidden" name="id" value="'+esc(id)+'"><button'+(alt?' class="btn alt"':'')+' type="submit">'+esc(label)+'</button></form>';
async function wsRequestDetail(db,id,role){
 const r=await wsOne(db,'SELECT * FROM requests WHERE id=?',[id]);if(!r)return '<div class="notice">Request not found.</div>';
 const events=await wsRows(db,'SELECT * FROM request_events WHERE request_id=? ORDER BY id DESC LIMIT 100',[id]);
 const img=await wsOne(db,'SELECT filename,mime,length(bytes) AS size FROM request_images WHERE request_id=?',[id]);
 const mails=await wsRows(db,'SELECT * FROM mail_records WHERE request_id=? ORDER BY occurred_at DESC LIMIT 100',[id]);
 return '<div class="card"><p class="muted">'+esc(r.id)+' · Created '+esc(wsTime(r.created_at))+'</p><h2>'+esc(r.subject)+'</h2>'+wsStatus(r.status)+'<p class="muted" style="margin-top:10px">'+esc(wsPageLabel(r.page))+' · '+esc(r.category)+' · '+esc(r.priority)+'</p><p class="ws-detail">'+esc(r.details)+'</p>'+(r.image_ref?'<p>Existing image: '+esc(wsImageLabel(r.image_ref))+'</p>':'')+(img?'<p class="ws-file">Private attachment: '+esc(img.filename)+' ('+wsFmt(Math.ceil(img.size/1024))+' KB) '+wsLink(base+'/image/'+encodeURIComponent(id),'Download')+'</p>':'')+(wsInfoRequest(r)?wsInfoPanel(r,role):wsReviewPanel(r,role))+'<div class="line"></div><h3>Notify Promovo</h3><p class="muted">Your request is already stored. Prepare an email containing its reference and project link. Email is not sent automatically.</p>'+wsPostForm('email',id,'Prepare notification email')+wsPostForm('email-record',id,'Record email sent by me',true)+'<p class="muted">A self-reported send is not mailbox or delivery confirmation.</p><div class="line"></div><form method="post" action="'+base+'/comment"><input type="hidden" name="id" value="'+esc(id)+'"><label for="comment">Add a clarification</label><textarea id="comment" name="comment" required maxlength="1500" placeholder="Website-related notes only, no patient information"></textarea><button type="submit">Save note</button></form></div><div class="card report-block"><h2>Request history</h2>'+wsHistory(events)+'</div><div class="card report-block"><h2>Recorded mailbox communications</h2>'+wsMailTable(mails)+'</div>';
}
function wsReportSection(report,ids,agency=false){const s=reporting(report,agency);const pieces=[...s.matchAll(/<section class="section" id="([^"]+)">[\s\S]*?<\/section>/g)];return pieces.filter(m=>ids.includes(m[1])).map(m=>m[0]).join('')}
async function wsLegacyWix(db,kind){
 if(!db)return '';
 let s;
 try{const row=await wsOne(db,"SELECT payload FROM marketing_snapshots WHERE source=? ORDER BY period_end DESC LIMIT 1",['Wix historical']);s=row?JSON.parse(row.payload):null}catch{return ''}
 if(!s?.period||!s?.source||!s[kind])return '';
 const a=s[kind],num=(v)=>v!==null&&v!==''&&Number.isFinite(Number(v))?Number(v):'—',gbp=(v)=>num(v)==='—'?'—':'£'+num(v).toFixed(2),pct=(v)=>num(v)==='—'?'—':num(v).toFixed(2)+'%';
 const metrics=kind==='ads'?[
 wsMetric('Spend',gbp(a.spend)),wsMetric('Impressions',num(a.impressions)),wsMetric('Clicks',num(a.clicks)),wsMetric('CTR',pct(a.ctr)),wsMetric('Average CPC',gbp(a.cpc)),wsMetric('Tracked leads',num(a.leads)),wsMetric('Cost per tracked lead',gbp(a.cpl)),wsMetric('Tracked calls',num(a.trackedCalls)),wsMetric('Tracked bookings',num(a.trackedBookings))
 ]:[wsMetric('Sessions',num(a.sessions)),wsMetric('Visitors',num(a.visitors)),wsMetric('Page views',num(a.pageViews)),wsMetric('Bounce rate',pct(a.bounceRate)),wsMetric('Paid search sessions',num(a.paidSearch)),wsMetric('Organic search sessions',num(a.organic)),wsMetric('Direct sessions',num(a.direct)),wsMetric('Mobile sessions',num(a.mobile))];
 const comparison=kind==='ads'?'<p>Previous comparable 30-day period: '+esc(gbp(a.priorSpend))+' spent, '+esc(num(a.priorLeads))+' tracked leads, '+esc(gbp(a.priorCpl))+' per lead. Tracked leads are not confirmed appointments.</p>':'<p>Historical website traffic is not GA4 data and does not measure traffic on the replacement Cloudflare website.</p>';
 return '<section class="report-block"><div class="card"><h2>Historical Wix '+(kind==='ads'?'advertising':'website analytics')+'</h2><p class="muted">'+esc(s.period)+' · '+esc(s.source)+' · Fixed reporting snapshot, not live.</p>'+comparison+'</div>'+wsGrid(...metrics)+'</section>';
}

// Confirmed form submissions: aggregate, clinic-attested counts only; no patient or response data.
function wsLocalDate(now=new Date()){
 const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
 const get=t=>parts.find(p=>p.type===t)?.value;
 return get('year')+'-'+get('month')+'-'+get('day');
}
async function wsEnquiryTotals(db){
 const today=wsLocalDate(),end=new Date(today+'T00:00:00Z');end.setUTCDate(end.getUTCDate()-1);
 const start=new Date(end);start.setUTCDate(start.getUTCDate()-29);
 const from=start.toISOString().slice(0,10),to=end.toISOString().slice(0,10);
 let entries=[];
 try{entries=await wsRows(db,"SELECT period_end,payload FROM marketing_snapshots WHERE source=? AND period_end BETWEEN ? AND ? ORDER BY period_end DESC",['Confirmed form totals',from,to])}catch{return '<div class="card report-block"><h2>Confirmed form submissions</h2><p>Reporting unavailable.</p></div>'}
 const records=entries.map(row=>{try{const p=JSON.parse(row.payload);return {day:row.period_end,count:p.submissions,role:p.recordedBy}}catch{return null}}).filter(r=>r&&Number.isInteger(r.count)&&r.count>=0);
 const sum=records.reduce((n,r)=>n+r.count,0);
 const latest=records[0];
 return '<section class="report-block"><div class="card"><h2>Confirmed form submissions</h2><p>Adult and child forms combined. Counts are recorded by the clinic or Promovo after checking the form owners’ totals. These are submissions, not necessarily unique enquiries or confirmed bookings.</p><p class="muted">'+esc(from)+' to '+esc(to)+' · '+records.length+' of 30 days recorded. Unreported days are unknown, not zero.</p></div>'+wsGrid(wsMetric('Recorded submissions',records.length?sum:'—',records.length===30?'Complete 30-day count':'Partial reporting coverage'),wsMetric('Days recorded',records.length+'/30'),wsMetric('Latest recorded day',latest?.day||'—'))+'<div class="card"><h3>Record or correct a daily total</h3><p>Enter only the combined number of genuine form submissions received that day. Do not enter names, email addresses, assessment types, patient details or clinical responses. An existing date will be replaced with the corrected total.</p><form method="post" action="'+base+'/enquiry-total"><div class="formgrid"><div><label for="enquiry-date">Date (UK)</label><input type="date" name="date" id="enquiry-date" max="'+esc(to)+'" value="'+esc(to)+'" required></div><div><label for="enquiry-count">Confirmed submissions</label><input type="number" name="count" id="enquiry-count" min="0" max="10000" step="1" required></div></div><label><input type="checkbox" name="attest" value="yes" required style="width:auto"> I checked the combined form totals and excluded tests, spam and known duplicates.</label><button>Save verified daily count</button></form></div>'+(records.length?'<div class="card report-scroll"><h3>Recorded daily totals</h3><table class="table"><thead><tr><th>Date</th><th>Submissions</th><th>Recorded by</th></tr></thead><tbody>'+records.map(r=>'<tr><td>'+esc(r.day)+'</td><td>'+esc(r.count)+'</td><td>'+esc(r.role)+'</td></tr>').join('')+'</tbody></table></div>':'')+'</section>';
}



const wsReportCatalog=[["traffic","Traffic & visitors",[["traffic-time","Traffic over time","Sessions and visitors over time","traffic","daily","sessions","date","Sessions"],["visitor-time","Visitors over time","Unique visitors over time","traffic","daily","visitors","date","Visitors"],["traffic-sources","Traffic sources","Visits by acquisition channel","traffic","sources","sessions","channel","Sessions"],["traffic-devices","Traffic by device","Mobile, desktop and tablet","traffic","devices","sessions","device","Sessions"],["traffic-locations","Traffic by location","Aggregate visitor locations","traffic","locations","sessions","location","Sessions"],["landing-pages","Landing pages","Most visited entry pages","traffic","pages","sessions","page","Sessions"],["engagement","Visitor engagement","Engagement rate and engaged sessions","traffic","summary","engagementRate","","Engagement rate"],["returning-visitors","New and returning visitors","Audience mix","traffic","summary","returningVisitors","","Returning visitors"]]],["search","Organic search & SEO",[["organic-time","Organic search over time","Google organic clicks by day","gsc","daily","clicks","date","Clicks"],["impressions-time","Search impressions over time","Google search visibility by day","gsc","daily","impressions","date","Impressions"],["ctr-time","Organic click-through rate","CTR over time","gsc","daily","ctr","date","CTR (%)"],["position-time","Average Google position","Average search position over time","gsc","daily","position","date","Position"],["search-queries","Search keywords","Approved aggregate search-query performance","gsc","queries","clicks","query","Clicks"],["search-pages","Search landing pages","Organic performance by page","gsc","pages","clicks","page","Clicks"],["indexing","Google indexing","Distinct indexed content pages","gsc","indexing","","","Indexed pages"],["technical","Technical SEO audit","Page checks, canonicals and SEO health","audit","summary","","","Checklist"],["speed","Website speed","Mobile and desktop performance","health","summary","mobileScore","","Mobile score"],["ai-visibility","AI search visibility","Verified mentions and citations","ai","results","mentioned","platform","Mentions"],["bing","Bing search performance","Organic clicks on Bing","bing","daily","clicks","date","Clicks"]]],["behaviour","Behaviour & enquiries",[["button-clicks","Button clicks","Most-used general website buttons","behaviour","buttons","clicks","label","Clicks"],["button-time","Button clicks over time","General website interaction trends","behaviour","daily","clicks","date","Clicks"],["page-visits","Page visits","Aggregate page visit performance","traffic","pages","sessions","page","Sessions"],["contact-clicks","Contact clicks over time","Phone, email and general contact interactions","enquiries","daily","contactClicks","date","Clicks"],["form-time","Form submissions over time","Confirmed aggregate website submissions","confirmed","daily","submissions","date","Submissions"],["conversion","Enquiry conversion rate","Verified visits and confirmed enquiries","enquiries","summary","conversionRate","","Conversion rate"],["journey","Website enquiry journey","Aggregate steps from visits to enquiries","enquiries","sources","enquiries","source","Enquiries"]]],["paid","Paid search & local visibility",[["ads-clicks","Google Ads clicks over time","Paid campaign clicks","ads","daily","clicks","date","Clicks"],["ads-spend","Google Ads spend over time","Advertising spend","ads","daily","spend","date","Spend (£)"],["ads-leads","Google Ads tracked leads","Tracked leads, not booked appointments","ads","daily","leads","date","Leads"],["ads-campaigns","Google Ads campaign performance","Clicks by campaign","ads","campaigns","clicks","campaign","Clicks"],["ads-cpl","Cost per tracked lead","Verified ad spend per tracked lead","ads","summary","cpl","","Cost per lead (£)"],["local-views","Google Business Profile views","Local visibility","local","summary","views","","Views"],["local-actions","Google Business Profile actions","Website clicks, calls and directions","local","summary","websiteClicks","","Website clicks"]]],["summary","Summary reports",[["monthly","Monthly performance report","Dated overview of verified results","summary","summary","","","Performance"],["historical","Previous Wix performance","Historical website and ad reporting","legacy","summary","","","Historical report"]]]];
const wsReportList=wsReportCatalog.flatMap(([group,label,items])=>items.map(x=>({id:x[0],title:x[1],desc:x[2],source:x[3],series:x[4],metric:x[5],label:x[6],unit:x[7],group,groupLabel:label})));
const wsReportById=id=>wsReportList.find(r=>r.id===id);
const wsReportRequest=r=>wsView('help','&report='+encodeURIComponent(r.id));
const wsReportSource=(r,data)=>data[r.source]||{};
function wsReportAvailable(r,data){const s=wsReportSource(r,data);if(['audit','summary'].includes(r.source))return true;if(r.source==='legacy')return !!data.legacy?.available;if(r.source==='confirmed')return !!data.confirmed?.available;if(r.series==='indexing')return !!s.indexing;if(r.series==='summary')return wsValid(s)&&wsSafeNumber(s[r.metric])!==null;return wsValid(s)&&Array.isArray(s[r.series])&&s[r.series].some(x=>wsSafeNumber(x?.[r.metric])!==null);}
function wsReportLibrary(p,data,projectUrl){
 const group=p.get('group')||'',query=(p.get('q')||'').slice(0,100).toLowerCase().trim();
 const filters='<form method="get" action="'+base+'" class="card ws-date"><input type="hidden" name="view" value="reports"><div><label for="q">Search reports</label><input id="q" name="q" value="'+esc(p.get('q')||'')+'" placeholder="e.g. button clicks, organic search"></div><div><label for="group">Report category</label>'+wsSelect('group',[['','All categories'],...wsReportCatalog.map(([k,l])=>[k,l])],group)+'</div><button>Find reports</button>'+wsLink(wsView('reports'),'Reset')+'</form>';
 let h='<div class="hero"><div class="eyebrow">Website analytics</div><h2>All reports</h2><p>Explore your website, search, engagement and marketing performance. View an available report or request a fresh review from Promovo.</p></div>'+filters;
 for(const [key,label] of wsReportCatalog){if(group&&key!==group)continue;const items=wsReportList.filter(r=>r.group===key&&(!query||(r.title+' '+r.desc).toLowerCase().includes(query)));if(!items.length)continue;h+='<section class="report-block"><h2>'+esc(label)+'</h2><div class="grid">'+items.map(r=>'<article class="card"><span class="ws-status">'+(wsReportAvailable(r,data)?'Report available':'Data / tracking required')+'</span><h3 style="margin-top:12px">'+esc(r.title)+'</h3><p class="muted">'+esc(r.desc)+'</p><div class="links">'+wsLink(wsView('reports','&report='+r.id),'View report',false)+wsLink(wsReportRequest(r),'Request update')+'</div></article>').join('')+'</div></section>'}
 return h+'<div class="card report-block"><h3>Project documents</h3>'+(projectUrl?wsExternal(projectUrl,'Open project document'):'<p class="muted">Project document not available.</p>')+' '+wsLink(base+'/seo-audit.csv','Download SEO audit')+'</div>';
}
async function wsSingleReport(r,p,data,db,role){
 const s=wsReportSource(r,data),available=wsReportAvailable(r,data);let content='<div class="card"><div class="ws-kicker">'+esc(r.groupLabel)+'</div><h2>'+esc(r.title)+'</h2><p>'+esc(r.desc)+'</p><p class="muted">'+esc(wsValid(s)?wsNote(s):'Verified reporting only. Missing data is not zero.')+'</p><div class="links">'+wsLink(wsReportRequest(r),'Request fresh report',false)+wsLink(wsView('reports'),'All reports')+'</div></div>';
 if(r.source==='legacy')return content+await wsLegacyWix(db,'traffic')+await wsLegacyWix(db,'ads');
 if(r.source==='confirmed')return content+await wsEnquiryTotals(db);
 if(r.source==='audit')return content+wsReportSection({},['technical'],role==='agency');
 if(r.source==='summary')return content+wsGrid(wsMetric('Google search clicks',wsValid(data.gsc)?data.gsc.clicks:'—',wsNote(data.gsc)),wsMetric('Google search impressions',wsValid(data.gsc)?data.gsc.impressions:'—',wsNote(data.gsc)),wsMetric('Website visitors',wsValid(data.traffic)?data.traffic.visitors:'—',wsNote(data.traffic)),wsMetric('Google Ads clicks',wsValid(data.ads)?data.ads.clicks:'—',wsNote(data.ads)))+await wsInsights(db,true);
 if(r.series==='indexing'&&s.indexing)return content+wsGrid(wsMetric('Indexed content pages',s.indexing.indexedEitherVariant??'—'),wsMetric('Content pages inspected',s.indexing.inspected??'—'),wsMetric('Awaiting indexing',s.indexing.notIndexedEitherVariant??'—'))+'<div class="card"><p>'+esc(s.indexing.note)+'</p><small>Checked '+esc(s.indexing.checkedDate)+'</small></div>';
 if(!available)return content+'<div class="card report-block"><h3>Data not available yet</h3><p>Promovo has not imported enough verified data for this report. Some reports need additional consent-aware tracking, property access or aggregate records. Request an update and we will review availability. No figures have been estimated.</p></div>';
 if(r.series==='summary')return content+wsGrid(wsMetric(r.unit,wsFmt(wsSafeNumber(s[r.metric])),wsNote(s)));
 let list=r.series==='daily'?wsDaily(s,p):s[r.series];list=list.map(x=>({label:String(x?.[r.label]??''),value:wsSafeNumber(x?.[r.metric])})).filter(x=>x.label&&x.value!==null).slice(0,30);
 const dateForm=r.series==='daily'?'<form class="card ws-date" method="get" action="'+base+'"><input type="hidden" name="view" value="reports"><input type="hidden" name="report" value="'+esc(r.id)+'"><div><label for="from">From</label><input id="from" name="from" type="date" value="'+esc(p.get('from')||'')+'"></div><div><label for="to">To</label><input id="to" name="to" type="date" value="'+esc(p.get('to')||'')+'"></div><button>Apply dates</button></form>':'';
 return content+dateForm+wsBars(r.unit,list,wsNote(s))+'<div class="card report-block"><h3>Report data</h3><div class="report-scroll"><table class="table"><thead><tr><th>'+esc(r.label==='date'?'Date':'Category')+'</th><th>'+esc(r.unit)+'</th></tr></thead><tbody>'+list.map(x=>'<tr><td>'+esc(x.label)+'</td><td>'+esc(wsFmt(x.value))+'</td></tr>').join('')+'</tbody></table></div></div>';
}
// Notification delivery is event-driven and optional: no polling, no user-entered content in alerts.
async function wsNotifyRequest(env,db,id,kind,now){
 const url='https://www.autismassessmentsfarnham.co.uk/promovo-admin?view=requests&id='+encodeURIComponent(id);
 const text='New SiteAdmin '+kind+' from Autism Assessments Farnham. Reference: '+id+'. Open management: '+url;
 let state='Notification pending configuration';
 try{
  if(env.SITEADMIN_BREVO_API_KEY&&env.SITEADMIN_NOTIFICATION_SENDER){
   const result=await fetch('https://api.brevo.com/v3/smtp/email',{method:'POST',headers:{'api-key':env.SITEADMIN_BREVO_API_KEY,'Content-Type':'application/json',accept:'application/json'},body:JSON.stringify({sender:{email:env.SITEADMIN_NOTIFICATION_SENDER,name:'Promovo SiteAdmin'},to:[{email:'info@promovo.co.uk'}],subject:'SiteAdmin: new request '+id,textContent:text}),signal:AbortSignal.timeout(8000)});
   const response=await result.json().catch(()=>({}));state=result.ok&&response.messageId?'Email accepted by provider':'Email notification failed';
  }
 }catch{state='Email notification failed'}
 try{await wsEvent(db,id,state,'System','Agency-only notification; no patient information or message contents sent.',now).run()}catch{}
 // ChatGPT inbound events require an authorised event endpoint; do not create a public trigger.
}

const wsInsightTopics=['Website performance','Google visibility & SEO','Website traffic','Google Ads','Local visibility','Website help'];
const wsInfoRequest=r=>['Performance update','Website help'].includes(r.category);
async function wsInsights(db,full=false){
 let rows=[];
 try{rows=await wsRows(db,"SELECT snapshot_id,period_end,payload FROM marketing_snapshots WHERE source=? ORDER BY period_end DESC,snapshot_id DESC LIMIT ?",['Site insight',full?50:3])}catch{}
 const items=rows.flatMap(r=>{try{const x=JSON.parse(r.payload);return x.title&&x.summary&&x.evidence?[{...x,date:r.period_end}]:[]}catch{return []}});
 return '<section class="report-block"><div class="card" style="border-left:4px solid #648b6c;background:#f8faf5"><div class="ws-kicker">Your website progress</div><h2>Insights &amp; updates</h2><p>Recent verified milestones, improvements and useful findings from Promovo. Each update is dated and includes its evidence.</p><div class="links">'+wsLink(wsView('help','&topic=Website%20performance'),'Request recent site performance update',false)+wsLink(wsView('help'),'Ask Promovo for help')+(!full?wsLink(wsView('insights'),'View all updates'):'')+'</div></div><div class="grid">'+(items.length?items.map(x=>'<article class="card"><span class="ws-status">'+esc(x.topic||'Website update')+'</span><p class="muted ws-small">'+esc(x.date)+'</p><h3>'+esc(x.title)+'</h3><p class="ws-detail">'+esc(x.summary)+'</p><small>Evidence: '+esc(x.evidence)+'</small>'+(x.topic==='Google visibility & SEO'?'<p>'+wsLink(wsView('seo'),'View SEO report')+'</p>':'')+'</article>').join(''):'<div class="card"><p class="muted">Verified updates will appear here as new findings are recorded.</p></div>')+'</div><p class="muted ws-small">Updates are evidence-based, not live predictions. We report setbacks and limitations when relevant, as well as positive progress.</p></section>';
}
function wsHelpForm(p){
 const requestedReport=wsReportById(p.get('report'));const topic=requestedReport?({traffic:'Website traffic',search:'Google visibility & SEO',paid:'Google Ads',behaviour:'Website performance',summary:'Website performance'}[requestedReport.group]||'Website performance'):wsInsightTopics.includes(p.get('topic'))?p.get('topic'):'Website performance';
 return '<div class="hero"><div class="eyebrow">Your website support</div><h2>Ask Promovo</h2><p>What would you like to know about your website? Request a fresh performance review, ask a question, or get help with the website.</p></div><div class="card report-block"><h3>How can we help?</h3><p class="muted">Requests are saved privately for Promovo to review. This is an asynchronous support workspace, not an instant AI chat. You can follow the response and add a clarification in Change requests.</p><form method="post" action="'+base+'/help-request">'+(requestedReport?'<input type="hidden" name="report" value="'+esc(requestedReport.id)+'"><p class="ws-note">Requesting report: '+esc(requestedReport.title)+'</p>':'')+'<label for="topic">What would you like an update on?</label>'+wsSelect('topic',wsInsightTopics.map(x=>[x,x]),topic)+'<label for="question">Your question or extra details (optional for performance updates)</label><textarea name="question" id="question" maxlength="1500" placeholder="For example, are the new pages ranking yet? How is our website performing?"></textarea><label><input type="checkbox" name="confirm" value="yes" required style="width:auto"> I confirm this is a website/business request and contains no patient or clinical information.</label><button type="submit">Send request to Promovo</button></form><p class="muted">Your request and its status will appear in the workspace. Agency email alerts are sent only when the notification connection is configured.</p>'+wsLink(wsView('requests'),'Track existing requests')+' '+wsLink(wsView('insights'),'Read recent updates')+'</div>';
}
function wsInsightPublishForm(){return '<div class="card report-block"><h3>Publish a verified update</h3><p class="muted">Agency only. Record a new factual milestone or finding, not an unsupported claim.</p><form method="post" action="'+base+'/publish-insight"><label for="topic">Topic</label>'+wsSelect('topic',wsInsightTopics.map(x=>[x,x]))+'<label for="title">Headline</label><input name="title" id="title" maxlength="120" required><label for="summary">Update</label><textarea name="summary" id="summary" maxlength="1500" required></textarea><label for="evidence">Source, measurement period and verification date</label><input name="evidence" id="evidence" maxlength="300" required><label><input type="checkbox" name="attest" value="yes" required style="width:auto"> I verified the evidence and included no patient information.</label><button>Publish update to client dashboard</button></form></div>'}
function wsInfoPanel(r,role){
 const done=r.status==='Completed';
 return '<div class="line"></div><h3>Promovo response</h3>'+(r.review_note?'<p class="ws-detail">'+esc(r.review_note)+'</p>':'<p class="muted">Your request is saved. A response will appear here when reviewed.</p>')+(role==='agency'&&!done&&r.status!=='Cancelled'?'<form method="post" action="'+base+'/answer-request"><input type="hidden" name="id" value="'+esc(r.id)+'"><input type="hidden" name="updated" value="'+esc(r.updated_at)+'"><label for="answer">Verified response</label><textarea name="answer" id="answer" maxlength="1500" required></textarea><label for="evidence">Evidence / source</label><input name="evidence" id="evidence" maxlength="300" required><label><input type="checkbox" name="attest" value="yes" required style="width:auto"> Verified and contains no clinical or patient information.</label><button>Save response and complete request</button></form>':'')+'<p>'+wsLink(wsView('insights'),'Read website insights')+'</p>';
}

async function wsDashboard(req,env,report,projectUrl,page,role='client',extra=''){
 const db=env.WORKSPACE_DB,u=new URL(req.url),p=u.searchParams;
 const view=wsNav.some(x=>x[0]===p.get('view')&&(x[0]!=='settings'||role==='agency'))?p.get('view'):'overview';
 const title=wsNav.find(x=>x[0]===view)[1];
 let ga4=null;
 try{const row=await wsOne(db,"SELECT payload FROM marketing_snapshots WHERE source=? ORDER BY period_end DESC LIMIT 1",['GA4 aggregate']);const parsed=row?JSON.parse(row.payload):null;if(parsed?.propertyId==='568937261'&&parsed?.period&&parsed?.verifiedDate)ga4=parsed}catch{}
 let gscSnapshot=null;
 try{const row=await wsOne(db,"SELECT payload FROM marketing_snapshots WHERE source=? ORDER BY period_end DESC LIMIT 1",['GSC aggregate']);const parsed=row?JSON.parse(row.payload):null;if(parsed?.siteUrl==='https://www.autismassessmentsfarnham.co.uk/'&&parsed?.period&&parsed?.verifiedDate)gscSnapshot=parsed}catch{}
 const ads=report.ads||{},traffic=ga4||report.traffic||{},gsc=gscSnapshot||report.search||{},bing=report.bing||{},local=report.local||{},health=report.performance||{};
 const agency=role==='agency';
 const gscStatus=gscSnapshot?'<section class="report-block"><div class="card"><h2>Google Search Console</h2><span class="ws-status">'+(agency?'Verified Google owner connection':'Reporting managed by Promovo')+'</span><p class="muted">'+esc(gscSnapshot.period)+' · Last refreshed '+esc(gscSnapshot.verifiedDate)+' · Google search data, not real-time.</p>'+(agency?wsExternal('https://search.google.com/search-console?resource_id=https%3A%2F%2Fwww.autismassessmentsfarnham.co.uk%2F','Open Search Console'):'')+'</div>'+wsGrid(wsMetric('Google clicks',gscSnapshot.clicks??'—'),wsMetric('Google impressions',gscSnapshot.impressions??'—'),wsMetric('Click-through rate',typeof gscSnapshot.ctr==='number'?gscSnapshot.ctr.toFixed(2)+'%':'—'),wsMetric('Average position',typeof gscSnapshot.position==='number'?gscSnapshot.position.toFixed(1):'—'))+(gscSnapshot.indexing?'<div class="card"><h3>Index coverage</h3><p>'+esc(gscSnapshot.indexing.indexedEitherVariant)+' of '+esc(gscSnapshot.indexing.inspected)+' public page topics have an indexed URL variant. Checked '+esc(gscSnapshot.indexing.checkedDate)+'.</p><p>'+esc(gscSnapshot.indexing.note)+'</p><p>Pending pages: '+esc((gscSnapshot.indexing.pending||[]).join(', '))+'</p></div>':'')+'</section>':'';
 const ga4Status=ga4&&agency?'<div class="card report-block"><h3>Google Analytics 4 connection</h3><span class="ws-status">API access verified · '+esc(ga4.verifiedDate)+'</span><p>Property '+esc(ga4.propertyId)+' · Measurement '+esc(ga4.measurementId)+'</p><p class="muted">'+esc(ga4.period)+' · Latest imported aggregate report, not live. '+(ga4.collectionVerified?'Website collection verified.':'Website event collection not yet verified; zero recorded activity is not proof of zero website traffic.')+'</p><p>Enhanced measurement: '+(ga4.enhancedMeasurement===false?'Disabled':'Check configuration')+' · Google Signals: '+(ga4.googleSignals===false?'Disabled':'Check configuration')+'</p><p>'+esc(ga4.tagManagerStatus||'Tag Manager status not checked')+'</p>'+wsExternal('https://analytics.google.com/analytics/web/#/p568937261/reports/intelligenthome','Open GA4 property')+'</div>':ga4?'<div class="card report-block"><h3>Website analytics</h3><p class="muted">'+esc(ga4.period)+' · Last refreshed '+esc(ga4.verifiedDate)+' · Report managed by Promovo. '+(ga4.collectionVerified?'Website collection verified.':'Website data collection is still being verified; missing activity is not proof of zero visits.')+'</p></div>':'';
 let content='';
 if(view==='overview'){
  const totals=await wsOne(db,"SELECT COUNT(*) AS total, COALESCE(SUM(CASE WHEN status NOT IN ('Completed','Cancelled') THEN 1 ELSE 0 END),0) AS open, COALESCE(SUM(CASE WHEN status='Completed' THEN 1 ELSE 0 END),0) AS done FROM requests");
  const history=await wsRows(db,'SELECT request_id,created_at,kind,actor,summary FROM request_events ORDER BY id DESC LIMIT 8');
  const a=audit();
  content=await wsInsights(db)+'<div class="hero"><div class="eyebrow">Your private workspace</div><h2>Welcome to your website dashboard</h2><p>Manage website changes, view marketing reports, and keep track of project communications.</p><div class="links">'+wsLink(wsView('requests','&new=1'),'Request a website change',false)+wsExternal(web,'View live website')+'</div></div>'+
  wsGrid(wsMetric('Open requests',totals?.open??0,'Saved in your workspace'),wsMetric('Completed requests',totals?.done??0,'Recorded by Promovo'),wsMetric('Website visitors',wsValid(traffic)?traffic.visitors:'—',wsValid(traffic)?traffic.period:'Awaiting verified report'),wsMetric('Google search clicks',wsValid(gsc)?gsc.clicks:'—',wsValid(gsc)?gsc.period:'Awaiting verified report'),wsMetric('SEO checklist',a.score===null?'—':a.score+'%','Automated source checks, not rankings'),wsMetric('Google Ads clicks',wsValid(ads)?ads.clicks:'—',wsValid(ads)?ads.period:'Awaiting verified report'))+
  '<div class="report-columns">'+wsBars('Request status',[{label:'Open',value:totals?.open??0},{label:'Completed',value:totals?.done??0}],'Actual saved requests')+wsBars('Paid search activity',wsValid(ads)?[{label:'Impressions',value:ads.impressions},{label:'Clicks',value:ads.clicks}]:[],wsNote(ads))+'</div><div class="card report-block"><h2>Recent activity</h2>'+wsHistory(history)+wsLink(wsView('communications'),'View communications')+'</div>';
 }else if(view==='insights'){
  content=await wsInsights(db,true)+(role==='agency'?wsInsightPublishForm():'');
 }else if(view==='help'){
  content=wsHelpForm(p);
 }else if(view==='website'){
  content='<div class="card"><h2>Manage your website</h2><p>View the live site or choose a page and image to request a replacement. Changes are reviewed by Promovo before publication.</p><div class="links">'+wsExternal(web,'Visit live site')+wsLink(wsView('requests','&new=1'),'Request a new page')+'</div></div><div class="card report-block"><h2>Website pages</h2><div class="report-scroll"><table class="table"><thead><tr><th>Page</th><th>Actions</th></tr></thead><tbody>'+wsPages.filter(x=>x[0].startsWith('/')).map(([url,label])=>'<tr><td>'+esc(label)+'</td><td>'+wsExternal(new URL(url,web).href,'View')+' '+wsLink(wsView('requests','&new=1&page='+encodeURIComponent(url)),'Request edit')+'</td></tr>').join('')+'</tbody></table></div></div><h2 class="report-block">Website image library</h2><p class="muted">Select an existing website image to request a replacement. The library uses approved public assets only.</p><div class="ws-media-grid">'+wsImages.map(x=>'<div class="card ws-image"><img src="'+esc(x.src)+'" alt="'+esc(x.label)+'" loading="lazy" decoding="async"><strong>'+esc(x.label)+'</strong>'+wsLink(wsView('requests','&new=1&image='+encodeURIComponent(x.id)),'Request replacement')+'</div>').join('')+'</div>';
 }else if(view==='requests'){
  const selected=p.get('id');
  if(selected)content=wsLink(wsView('requests'),'All requests')+await wsRequestDetail(db,selected,role);
  else{const status=p.get('status')||'';const filter=['Received','In progress','Awaiting approval','Completed','Cancelled'].includes(status)?status:'';const rows=await wsRows(db,'SELECT id,subject,category,page,priority,status,updated_at FROM requests'+(filter?' WHERE status=?':'')+' ORDER BY updated_at DESC LIMIT 200',filter?[filter]:[]);content=(p.get('new')==='1'||p.has('image')||p.has('page')?wsRequestForm(p):'<div class="hero"><h2>Website requests</h2><p>Submit a change and follow its progress. Every submission receives a permanent reference.</p>'+wsLink(wsView('requests','&new=1'),'New request',false)+'</div>')+'<div class="card report-block"><h2>Request log</h2><form method="get" action="'+base+'" class="ws-date"><input type="hidden" name="view" value="requests"><div><label for="status">Filter status</label>'+wsSelect('status',[['','All requests'],...['Received','In progress','Awaiting approval','Completed','Cancelled'].map(x=>[x,x])],filter)+'</div><button>Filter</button></form>'+wsRequestTable(rows)+'</div>'}
 }else if(view==='communications'){
  const events=await wsRows(db,'SELECT request_id,created_at,kind,actor,summary FROM request_events ORDER BY id DESC LIMIT 200');
  const mails=await wsRows(db,'SELECT * FROM mail_records ORDER BY occurred_at DESC LIMIT 200');
  content='<div class="card"><h2>Project communications</h2><p>Request submissions, clarifications and notification activity are recorded here. Email drafts, self-reported sends and confirmed mail events are distinct. Inbox synchronisation is not connected.</p>'+wsHistory(events)+'</div><div class="card report-block"><h2>Mailbox history</h2>'+wsMailTable(mails)+'</div>';
 }else if(view==='analytics'){
  const daily=wsDaily(traffic,p);
  content=wsDateForm(view,p)+'<div class="report-columns report-block">'+wsBars('Sessions over time',daily.map(x=>({label:x.date,value:x.sessions})),wsNote(traffic))+wsBars('Visitors over time',daily.map(x=>({label:x.date,value:x.visitors})),wsNote(traffic))+wsBars('Traffic channels',wsSeries(traffic,'sources','sessions','channel'),wsNote(traffic))+wsBars('Device breakdown',wsSeries(traffic,'devices','sessions','device'),wsNote(traffic))+'</div><div class="report-block">'+wsReportSection(report,['traffic','enquiries'],agency)+'</div>';
  content=ga4Status+content+await wsEnquiryTotals(db);
  content+=await wsLegacyWix(db,'traffic');
 }else if(view==='seo'){
  const daily=wsDaily(gsc,p),bdaily=wsDaily(bing,p);
  content=gscStatus+wsDateForm(view,p)+'<div class="report-columns report-block">'+wsBars('Google clicks over time',daily.map(x=>({label:x.date,value:x.clicks})),wsNote(gsc))+wsBars('Google impressions over time',daily.map(x=>({label:x.date,value:x.impressions})),wsNote(gsc))+wsBars('Top Google search queries',wsSeries(gsc,'queries','clicks','query'),wsNote(gsc))+wsBars('Bing clicks over time',bdaily.map(x=>({label:x.date,value:x.clicks})),wsNote(bing))+'</div><div class="report-block">'+wsReportSection(report,agency?['search','bing','technical','ai-visibility','actions']:['search','bing','technical','ai-visibility'],agency)+'</div>';
 }else if(view==='ads'){
  const daily=wsDaily(ads,p),yes=wsValid(ads);
  content='<div class="hero"><h2>Google Ads performance</h2><p>Review verified campaign spend, clicks and tracked conversions here. Historical Wix reporting is identified separately. Promovo manages account connections.</p>'+(agency?wsExternal('https://ads.google.com/','Open Google Ads'):'')+'</div><p class="muted">'+esc(wsNote(ads))+'</p>'+wsGrid(wsMetric('Impressions',yes?ads.impressions:'—'),wsMetric('Clicks',yes?ads.clicks:'—'),wsMetric('CTR',yes?ads.ctr:'—'),wsMetric('Spend',yes?ads.spend:'—'),wsMetric('Average CPC',yes?ads.cpc:'—'),wsMetric('Tracked leads',yes?ads.leads:'—','Historical tracking; verify genuine enquiries'))+wsDateForm(view,p)+'<div class="report-columns report-block">'+wsBars('Ad clicks by day',daily.map(x=>({label:x.date,value:x.clicks})),wsNote(ads))+wsBars('Ad spend by day',daily.map(x=>({label:x.date,value:x.spend})),wsNote(ads),'£')+wsBars('Campaign clicks',wsSeries(ads,'campaigns','clicks','campaign'),wsNote(ads))+wsBars('Reported ad activity',yes?[{label:'Impressions',value:ads.impressions},{label:'Clicks',value:ads.clicks}]:[],wsNote(ads))+'</div>';
  content+=await wsLegacyWix(db,'ads');
 }else if(view==='local'){
  let publicLocal=null;try{const row=await wsOne(db,"SELECT payload FROM marketing_snapshots WHERE source=? ORDER BY period_end DESC LIMIT 1",['Local public listing']);const p=row?JSON.parse(row.payload):null;if(p?.siteUrl==='https://www.autismassessmentsfarnham.co.uk/'&&p?.verifiedDate)publicLocal=p}catch{}
  const profile=publicLocal?'<section class="report-block"><div class="card"><h2>Public Google Maps listing</h2><p>'+esc(publicLocal.name)+' · '+esc(publicLocal.category)+'</p><p>'+esc(publicLocal.address)+' · '+esc(publicLocal.telephone)+'</p><p class="muted">Public listing snapshot checked '+esc(publicLocal.verifiedDate)+'. Ownership and private performance reporting are not yet verified.</p>'+wsExternal(publicLocal.mapsUrl,'View Google Maps listing')+'</div>'+wsGrid(wsMetric('Public star rating',publicLocal.rating+'/5'),wsMetric('Public reviews',publicLocal.reviewCount))+'<div class="card"><h3>Local directory citations</h3>'+publicLocal.directories.map(d=>'<p>'+wsExternal(d.url,d.name)+'<br><small>'+esc(d.status)+'</small></p>').join('')+'<p class="muted">Next: confirm business profile ownership, website link, clinic hours, appropriate service categories and legacy directory information. No reviews or clinical responses are stored.</p></div></section>':'';
  content=profile+(agency?wsSource('Google Business Profile',local,'https://business.google.com/','Local discovery, website visits, calls and directions.'):'<div class="card"><h3>Google Business Profile performance</h3><p class="muted">'+esc(wsValid(local)?wsNote(local):'Awaiting verified reporting from Promovo.')+'</p></div>')+wsGrid(wsMetric('Profile views',wsValid(local)?local.views:'—'),wsMetric('Website clicks',wsValid(local)?local.websiteClicks:'—'),wsMetric('Call clicks',wsValid(local)?local.calls:'—'),wsMetric('Direction requests',wsValid(local)?local.directions:'—'))+wsBars('Local search terms',wsSeries(local,'queries','impressions','query'),wsNote(local));
 }else if(view==='reports'){
  const hasSource=async source=>{try{return !!(await wsOne(db,'SELECT snapshot_id FROM marketing_snapshots WHERE source=? LIMIT 1',[source]))}catch{return false}};const data={traffic,gsc,ads,bing,local,health,ai:report.ai||{},enquiries:report.enquiries||{},behaviour:report.behaviour||{},confirmed:{available:await hasSource('Confirmed form totals')},summary:{},audit:{},legacy:{available:await hasSource('Wix historical')}};const requested=wsReportById(p.get('report'));
  content=requested?await wsSingleReport(requested,p,data,db,role):wsReportLibrary(p,data,projectUrl);
 }else{
  content=ga4Status+gscStatus+'<div class="card"><h2>Manage client reporting connections</h2><p>Promovo manages provider authorisation, property access and reporting imports. Use the relevant account links below and obtain client permission when required. Never request or store passwords in the client portal. Provider authorisation and data import are separate steps.</p></div><div class="notice">Connection status reflects imported, verified snapshots, not authenticated live API access. No client health or appointment data is collected.</div>'+wsGrid(wsSource('Google Search Console',gsc,'https://search.google.com/search-console/','Organic clicks, impressions, ranking and indexing.'),wsSource('Google Analytics 4',traffic,'https://analytics.google.com/','Visitor behaviour and traffic sources.'),wsSource('Google Ads',ads,'https://ads.google.com/','Campaign performance from the clinic’s own account.'),wsSource('Bing Webmaster Tools',bing,'https://www.bing.com/webmasters/','Search performance and indexing.'),wsSource('Google Business Profile',local,'https://business.google.com/','Local search visibility.'),wsSource('PageSpeed Insights',health,'https://pagespeed.web.dev/analysis?url=https%3A%2F%2Fwww.autismassessmentsfarnham.co.uk%2F','Measured page performance.'),'<div class="card"><h3>Request database</h3><span class="ws-status">Connected</span><p>Private project requests and communication history are stored in Cloudflare D1.</p></div>','<div class="card"><h3>Mail delivery</h3><span class="ws-status">Not connected</span><p>Request alerts use a submission-triggered email connection. Configure the verified sender and private API secret before activation.</p></div>');
 }
 return wsLayout(page,view,title,'<p class="muted">Signed in as '+(role==='agency'?'Promovo management':'Client')+'</p>'+extra+content,role);
}
// Server-side bounded upload: no SVG, HTML, PDF, or arbitrary content. Never serve inline.
async function wsForm(req){
 const ct=req.headers.get('content-type')||'',multipart=/^multipart\/form-data;\s*boundary=/i.test(ct),limit=multipart?1100000:16000;
 if(!multipart&&!/^application\/x-www-form-urlencoded(?:;|$)/i.test(ct))throw Error('Invalid form type');
 if(Number(req.headers.get('content-length'))>limit)throw Error('Image exceeds 1 MB');
 const reader=req.body?.getReader();if(!reader)throw Error('Missing body');
 let size=0;const parts=[];
 while(true){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>limit){await reader.cancel();throw Error('Request too large')}parts.push(value)}
 return new Response(new Blob(parts),{headers:{'Content-Type':ct}}).formData();
}
function wsText(form,k,max){return typeof form.get(k)==='string'?form.get(k).trim().slice(0,max):''}
function wsMime(bytes){
 const a=new Uint8Array(bytes),starts=(p)=>p.every((v,i)=>a[i]===v);
 if(a.length>=12&&starts([255,216,255]))return 'image/jpeg';
 if(a.length>=24&&starts([137,80,78,71,13,10,26,10]))return 'image/png';
 if(a.length>=16&&starts([82,73,70,70])&&[87,69,66,80].every((x,i)=>a[i+8]===x))return 'image/webp';
 return '';
}
const wsId=()=> 'FAR-'+hex(crypto.getRandomValues(new Uint8Array(8))).toUpperCase();
async function wsLoginAllowed(req,db,secret){
 // Stable per-client pseudonymous limit, shared across worker isolates. No raw IP persisted.
 const ip=req.headers.get('cf-connecting-ip')||'unknown';
 const now=Date.now(),window=Math.floor(now/600000);
 const bucket=hex(await crypto.subtle.sign('HMAC',await key(secret),encoder.encode('portal-login:'+ip+':'+window)));
 const result=await db.batch([db.prepare('DELETE FROM login_limits WHERE expires<=?').bind(now),db.prepare('INSERT INTO login_limits(bucket,attempts,expires) VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET attempts=attempts+1 RETURNING attempts').bind(bucket,(window+1)*600000)]);
 return Number(result[1].results?.[0]?.attempts||99)<=8;
}
async function wsHandle(req,env,report,projectUrl,page,role='client'){
 const db=env.WORKSPACE_DB,url=new URL(req.url),path=url.pathname.replace(/\/+$/,'');
 if(req.method==='GET'&&path===base){if(url.searchParams.get('view')==='settings'&&role!=='agency')return redirect(wsView('overview'));return response(200,await wsDashboard(req,env,report,projectUrl,page,role));}
 if(req.method==='GET'&&path.startsWith(base+'/image/')){
  const id=path.slice((base+'/image/').length);
  if(!/^FAR-[A-F0-9]{16}$/.test(id))return response(404,'Attachment not found');
  const a=await wsOne(db,'SELECT mime,bytes FROM request_images WHERE request_id=?',[id]);
  if(!a)return response(404,'Attachment not found');
  const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[a.mime];if(!ext)return response(404,'Attachment unavailable');
  return new Response(new Uint8Array(a.bytes),{headers:{...headers,'Content-Type':a.mime,'Content-Disposition':'attachment; filename="'+id+'.'+ext+'"'}});
 }
 if(req.method!=='POST'||![base+'/request',base+'/comment',base+'/email',base+'/email-record',base+'/status',base+'/decision',base+'/mail-log',base+'/enquiry-total',base+'/help-request',base+'/publish-insight',base+'/answer-request'].includes(path))return null;
 if(req.headers.get('origin')!==url.origin)return response(403,'Invalid request origin');
 let f;try{f=await wsForm(req)}catch{return response(400,wsLayout(page,'requests','Request not saved','<div class="notice">The request or attachment is too large or invalid. Please return to the form and use a JPG, PNG or WebP under 1 MB.</div>'+wsLink(wsView('requests','&new=1'),'Back to request form')))}
 const now=new Date().toISOString();
 if(path===base+'/help-request'){
  const topic=wsText(f,'topic',80),question=wsText(f,'question',1500),requestedReport=wsReportById(wsText(f,'report',80));
  if(!wsInsightTopics.includes(topic)||wsText(f,'confirm',10)!=='yes'||(topic==='Website help'&&!question))return response(400,wsLayout(page,'help','Request not saved','<div class="notice">Choose a topic, include a question for website help, and confirm privacy.</div>'+wsLink(wsView('help'),'Return to support')));
  const category=requestedReport?'Performance update':topic==='Website help'?'Website help':'Performance update',subject=requestedReport?'Report: '+requestedReport.title:'Request: '+topic,details=requestedReport?'Please provide a current verified '+requestedReport.title+' report. '+question:question||'Please review the latest available website performance and provide a dated, evidence-based update.';
  const id=wsId();
  await db.batch([db.prepare('INSERT INTO requests(id,created_at,category,page,subject,details,priority,status,image_ref,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?)').bind(id,now,category,'All pages',subject,details,'Normal','Received','',now),wsEvent(db,id,'Support request received',role==='agency'?'Promovo':'Client',subject,now)]);
  if(role==='client')await wsNotifyRequest(env,db,id,'information request',now);
  return redirect(wsView('requests','&id='+encodeURIComponent(id)));
 }
 if(path===base+'/publish-insight'){
  if(role!=='agency')return response(403,'Promovo access required');
  const topic=wsText(f,'topic',80),title=wsText(f,'title',120),summary=wsText(f,'summary',1500),evidence=wsText(f,'evidence',300);
  if(!wsInsightTopics.includes(topic)||!title||!summary||!evidence||wsText(f,'attest',4)!=='yes')return response(400,'Enter a verified headline, update and evidence.');
  const day=wsLocalDate(),id='insight-'+now+'-'+wsId(),payload=JSON.stringify({topic,title,summary,evidence});
  await db.prepare('INSERT INTO marketing_snapshots(snapshot_id,period_end,source,payload) VALUES(?,?,?,?)').bind(id,day,'Site insight',payload).run();
  return redirect(wsView('insights'));
 }
 if(path===base+'/answer-request'){
  if(role!=='agency')return response(403,'Promovo access required');
  const id=wsText(f,'id',30),answer=wsText(f,'answer',1500),evidence=wsText(f,'evidence',300),updated=wsText(f,'updated',40);
  if(!/^FAR-[A-F0-9]{16}$/.test(id)||!answer||!evidence||wsText(f,'attest',4)!=='yes')return response(400,'A verified response and evidence are required.');
  const r=await wsOne(db,'SELECT * FROM requests WHERE id=?',[id]);
  if(!r||!wsInfoRequest(r)||!['Received','In progress'].includes(r.status)||r.updated_at!==updated)return response(409,'Request changed or is no longer awaiting a response.');
  const note=answer+'\n\nEvidence: '+evidence;
  const result=await db.batch([db.prepare("UPDATE requests SET status='Completed',review_note=?,updated_at=? WHERE id=? AND updated_at=? AND status IN ('Received','In progress') AND category IN ('Performance update','Website help')").bind(note,now,id,updated),db.prepare('INSERT INTO request_events(request_id,created_at,kind,actor,summary) SELECT ?,?,?,?,? WHERE changes()=1').bind(id,now,'Response completed','Promovo',note)]);
  if(result[0].meta?.changes!==1)return response(409,'Request changed. Reopen before responding.');
  return redirect(wsView('requests','&id='+encodeURIComponent(id)));
 }
 if(path===base+'/enquiry-total'){
  if(!['client','agency'].includes(role))return response(403,'Private workspace access required');
  const day=wsText(f,'date',10),raw=wsText(f,'count',6),value=Number(raw);
  const stamp=new Date(day+'T00:00:00Z');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Number.isFinite(stamp.getTime())||stamp.toISOString().slice(0,10)!==day||day>=wsLocalDate()||!(/^(0|[1-9]\d{0,4})$/).test(raw)||value>10000||wsText(f,'attest',4)!=='yes')return response(400,'Enter a valid completed date, confirmed count and attestation. No data was saved.');
  const payload=JSON.stringify({submissions:value,recordedBy:role==='agency'?'Promovo':'Clinic',recordedAt:now,source:'Attested aggregate form count'});
  await db.prepare("INSERT INTO marketing_snapshots(snapshot_id,period_end,source,payload) VALUES(?,?,?,?) ON CONFLICT(snapshot_id) DO UPDATE SET payload=excluded.payload").bind('enquiry-'+day,day,'Confirmed form totals',payload).run();
  return redirect(wsView('analytics'));
 }
 if(path===base+'/request'){
  const type=wsText(f,'type',60),priority=wsText(f,'priority',30),pg=wsText(f,'page',200),subject=wsText(f,'subject',120),details=wsText(f,'details',3000),image=wsText(f,'image_ref',100);
  if(!wsTypes.includes(type)||!['Normal','Time-sensitive'].includes(priority)||!wsPages.some(x=>x[0]===pg)||!subject||!details||wsText(f,'confirm',10)!=='yes'||(image&&!wsImages.some(x=>x.id===image)))return response(400,wsLayout(page,'requests','Request not saved','<div class="notice">Please complete the title, page, details and privacy confirmation.</div>'+wsLink(wsView('requests','&new=1'),'Return to form')));
  const id=wsId(),file=f.get('attachment');
  let upload=null;
  if(file&&typeof file!=='string'&&file.size>0){
   if(file.size>1048576)return response(400,wsLayout(page,'requests','Image too large','<div class="notice">Maximum attachment size is 1 MB. Use a restricted Drive link for larger files.</div>'+wsLink(wsView('requests','&new=1'),'Return')));
   const bytes=await file.arrayBuffer(),mime=wsMime(bytes);
   if(!mime||file.type!==mime)return response(400,wsLayout(page,'requests','Unsupported image','<div class="notice">Use a valid JPG, PNG or WebP image.</div>'+wsLink(wsView('requests','&new=1'),'Return')));
   upload={bytes,mime,filename:id+'.'+{'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[mime]};
  }
  const statements=[db.prepare('INSERT INTO requests(id,created_at,category,page,subject,details,priority,status,image_ref,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?)').bind(id,now,type,pg,subject,details,priority,'Received',image,now),wsEvent(db,id,'Request received',role==='agency'?'Promovo':'Client',subject,now)];
  if(upload){statements.push(db.prepare('INSERT INTO request_images(request_id,filename,mime,bytes,created_at) VALUES(?,?,?,?,?)').bind(id,upload.filename,upload.mime,upload.bytes,now),wsEvent(db,id,'Image attached',role==='agency'?'Promovo':'Client','Private website image or screenshot attached.',now))}
  await db.batch(statements);
  if(role==='client')await wsNotifyRequest(env,db,id,'website change request',now);
  return redirect(wsView('requests','&id='+encodeURIComponent(id)));
 }
 const id=wsText(f,'id',30);
 if(!/^FAR-[A-F0-9]{16}$/.test(id))return response(404,'Request not found');
 const r=await wsOne(db,'SELECT * FROM requests WHERE id=?',[id]);if(!r)return response(404,'Request not found');
 const lifecycle=await wsLifecycle(db,f,r,role,path,now);if(lifecycle)return lifecycle;
 if(path===base+'/comment'){
  const comment=wsText(f,'comment',1500);if(!comment)return response(400,'Please enter a note');
  await db.batch([wsEvent(db,id,'Clarification added',role==='agency'?'Promovo':'Client',comment,now),db.prepare("UPDATE requests SET updated_at=?, status=CASE WHEN category IN ('Performance update','Website help') AND status='Completed' AND ?='client' THEN 'Received' ELSE status END WHERE id=?").bind(now,role,id)]);
  if(role==='client')await wsNotifyRequest(env,db,id,'follow-up',now);
  return redirect(wsView('requests','&id='+encodeURIComponent(id)));
 }
 if(path===base+'/email-record'){
  await wsEvent(db,id,'Email sent — self-reported',role==='agency'?'Promovo':'Client','Client recorded that they sent the notification. Mailbox and delivery not verified.',now).run();
  return redirect(wsView('requests','&id='+encodeURIComponent(id)));
 }
 // Log the generated draft, not delivery. The client chooses whether to send.
 const subject='Website change request '+id+' — '+r.subject;
 const message='Hello Promovo,\n\nA website change request has been saved in the Farnham workspace.\nReference: '+id+'\nPage: '+wsPageLabel(r.page)+'\nPriority: '+r.priority+'\n\nPlease review the request here:\n'+web+'siteadmin?view=requests&id='+id+'\n\nThank you.';
 const mailto='mailto:'+email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(message);
 await wsEvent(db,id,'Notification draft prepared',role==='agency'?'Promovo':'Client','Email draft to '+email+' · '+subject+' · not sent.',now).run();
 return response(200,wsLayout(page,'requests','Email draft ready','<div class="card"><h2>Request '+esc(id)+' is saved</h2><p>Open your email application to send the notification. No email has been sent by this dashboard.</p><a class="btn" href="'+esc(mailto)+'">Open email draft</a> '+wsLink(wsView('requests','&id='+encodeURIComponent(id)),'Return to request')+'</div>'));
}

const wsApprovalLink=s=>{try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password&&['www.autismassessmentsfarnham.co.uk','autismassessmentsfarnham.co.uk','autism-adhd-farnham-review-v2.onrender.com','autism-adhd-farnham.pages.dev','autism-adhd-farnham-backup.spring-glitter-a4eb.workers.dev'].includes(u.hostname)&&!/^\/(?:siteadmin|promovo-admin)(?:\/|$)/.test(u.pathname)?u.href:''}catch{return ''}};
function wsReviewPanel(r,role){
 const id='<input type="hidden" name="id" value="'+esc(r.id)+'"><input type="hidden" name="version" value="'+esc(r.review_version||0)+'"><input type="hidden" name="updated" value="'+esc(r.updated_at)+'">';
 const note=r.review_note?'<p class="ws-detail">'+esc(r.review_note)+'</p>':'';
 const url=wsApprovalLink(r.review_url||'');
 let h='<div class="line"></div><h3>Review &amp; approval</h3>'+note+(url?wsExternal(url,'View revision'):'')+(r.approved_at?'<p class="ws-note">Approved by client '+esc(wsTime(r.approved_at))+'. Publication and final checks are separate.</p>':'');
 if(role==='agency'){
  let actions=[];
  if(r.status==='Received'||r.status==='Awaiting approval')actions.push(['In progress','Start / resume work']);
  if(['Received','In progress','Awaiting approval'].includes(r.status))actions.push(['Awaiting approval','Send revision for approval'],['Cancelled','Cancel request']);
  if(r.status==='Awaiting approval'&&r.approved_at)actions.push(['Completed','Mark published and completed']);
  if(actions.length)h+='<form method="post" action="'+base+'/status">'+id+'<label for="next_status">Next step</label>'+wsSelect('next_status',actions)+'<label for="review_url">Review / live URL (required for approval and completion)</label><input id="review_url" name="review_url" type="url" maxlength="500" value="'+esc(url)+'"><label for="review_note">Update or completion note</label><textarea id="review_note" name="review_note" required maxlength="1500" placeholder="Explain what has changed or what the client should review"></textarea><button>Save status update</button></form>';
  h+='<div class="line"></div><h3>Record a project email</h3><p class="muted">Log an existing email from the mailbox, not a draft. This records your attestation, not automatic delivery confirmation. No email is sent here.</p><form method="post" action="'+base+'/mail-log">'+id+'<div class="formgrid"><div><label for="direction">Direction</label>'+wsSelect('direction',[['Outgoing','Sent by Promovo'],['Incoming','Received by Promovo']])+'</div><div><label for="occurred_at">Date (UTC)</label><input type="datetime-local" name="occurred_at" id="occurred_at" required></div></div><label for="address">Other party email</label><input type="email" id="address" name="address" maxlength="254" required><label for="mail_subject">Email subject</label><input id="mail_subject" name="mail_subject" maxlength="180" required><label for="evidence">Mailbox message reference</label><input id="evidence" name="evidence" maxlength="200" required placeholder="Message ID or Sent-folder reference"><label><input type="checkbox" name="attest" value="yes" required style="width:auto"> I checked the relevant mailbox entry; no patient information is included.</label><button>Save email record</button></form>';
 }else if(r.status==='Awaiting approval'&&!r.approved_at){
  h+='<form method="post" action="'+base+'/decision">'+id+'<label for="decision_note">Review feedback (required when requesting amendments)</label><textarea id="decision_note" name="decision_note" maxlength="1500"></textarea><div class="links"><button name="decision" value="approve">Approve this revision</button><button class="btn alt" name="decision" value="revise">Request further changes</button></div><p class="muted">Approval records your decision only. It does not publish or change the website.</p></form>';
 }
 return h;
}
const wsMailTable=records=>records.length?'<div class="report-scroll"><table class="table"><thead><tr><th>Date</th><th>Direction</th><th>Other party</th><th>Subject / request</th><th>Evidence</th></tr></thead><tbody>'+records.map(r=>'<tr><td>'+esc(wsTime(r.occurred_at))+'</td><td>'+esc(r.direction)+'</td><td>'+esc(r.address)+'</td><td>'+esc(r.subject)+'<br><a href="'+wsView('requests','&id='+encodeURIComponent(r.request_id))+'">'+esc(r.request_id)+'</a></td><td>'+esc(r.evidence_ref)+'<br><small>Mailbox entry recorded manually by Promovo; delivery not verified.</small></td></tr>').join('')+'</tbody></table></div>':'<p class="muted">No mailbox records yet.</p>';
async function wsLifecycle(db,f,r,role,path,now){
 const id=r.id;
 if(path===base+'/mail-log'){
  if(role!=='agency')return response(403,'Promovo access required');
  const direction=wsText(f,'direction',20),address=wsText(f,'address',254),subject=wsText(f,'mail_subject',180),evidence=wsText(f,'evidence',200),dt=wsText(f,'occurred_at',40);
  const stamp=Date.parse(dt+'Z');
  if(!['Outgoing','Incoming'].includes(direction)||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)||!subject||!evidence||!Number.isFinite(stamp)||stamp>Date.now()+60000||wsText(f,'attest',4)!=='yes')return response(400,'Invalid mailbox record. Return to the request and check the fields.');
  await db.batch([db.prepare('INSERT INTO mail_records(request_id,occurred_at,recorded_at,direction,address,subject,evidence_ref) VALUES(?,?,?,?,?,?,?)').bind(id,new Date(stamp).toISOString(),now,direction,address,subject,evidence),wsEvent(db,id,'Mailbox record added','Promovo',direction+' email: '+subject+' · '+address+' · manually recorded; delivery not verified.',now)]);
  return redirect(wsView('requests','&id='+encodeURIComponent(id)));
 }
 if(path!==base+'/status'&&path!==base+'/decision')return null;
 if(wsText(f,'updated',40)!==r.updated_at||wsText(f,'version',12)!==String(r.review_version||0))return response(409,'This request has changed. Reopen it before submitting.');
 let status=r.status,url=r.review_url||'',note=r.review_note||'',version=r.review_version||0,approved=r.approved_at||'',kind,summary;
 if(path===base+'/status'){
  if(role!=='agency')return response(403,'Promovo access required');
  const next=wsText(f,'next_status',30),newNote=wsText(f,'review_note',1500),newUrl=wsApprovalLink(wsText(f,'review_url',500));
  const allowed=(next==='In progress'&&['Received','Awaiting approval'].includes(r.status))||(next==='Awaiting approval'&&['Received','In progress','Awaiting approval'].includes(r.status))||(next==='Cancelled'&&['Received','In progress','Awaiting approval'].includes(r.status))||(next==='Completed'&&r.status==='Awaiting approval'&&!!approved);
  if(!allowed||!newNote||(['Awaiting approval','Completed'].includes(next)&&!newUrl))return response(400,'Invalid status transition or missing review link / note.');
  status=next;note=newNote;url=newUrl||url;
  if(next!=='Completed'){approved='';version+=1;}
  kind='Status updated';summary=r.status+' → '+status+' · '+newNote+(url?' · '+url:'');
 }else{
  if(role!=='client')return response(403,'Client approval required');
  const d=wsText(f,'decision',12),feedback=wsText(f,'decision_note',1500);
  if(r.status!=='Awaiting approval'||approved||!['approve','revise'].includes(d)||(d==='revise'&&!feedback))return response(400,'No current revision awaiting this decision.');
  if(d==='approve'){approved=now;kind='Revision approved';summary='Client approved revision '+version+(feedback?' · '+feedback:'');}
  else{status='In progress';approved='';version+=1;kind='Further changes requested';summary=feedback;}
 }
 const result=await db.batch([
  db.prepare('UPDATE requests SET status=?,review_url=?,review_note=?,review_version=?,approved_at=?,updated_at=? WHERE id=? AND updated_at=? AND review_version=?').bind(status,url,note,version,approved,now,id,r.updated_at,r.review_version||0),
  db.prepare('INSERT INTO request_events(request_id,created_at,kind,actor,summary) SELECT ?,?,?,?,? WHERE changes()=1').bind(id,now,kind,role==='agency'?'Promovo':'Client',summary)
 ]);
 if(result[0].meta?.changes!==1)return response(409,'The request changed. Reopen it before submitting.');
 return redirect(wsView('requests','&id='+encodeURIComponent(id)));
}
