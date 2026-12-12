// Private Social Studio engine. Each deployment has its own D1 and provider secrets.
// Do not expose this worker on a public URL. Only the authenticated SiteAdmin service calls it.
const json=(v,status=200)=>Response.json(v,{status,headers:{'Cache-Control':'no-store'}});
const numeric=s=>typeof s==='string'&&/^[0-9]{3,40}$/.test(s);
const configured=e=>numeric(e.SOCIAL_META_PAGE_ID)&&typeof e.SOCIAL_META_PAGE_TOKEN==='string'&&e.SOCIAL_META_PAGE_TOKEN.length>=30;
const graphVersion=e=>/^v[0-9]{1,2}\.0$/.test(e.SOCIAL_META_GRAPH_VERSION||'')?e.SOCIAL_META_GRAPH_VERSION:'v27.0';
async function graph(e,path,params={},method='GET'){
 if(!/^[a-zA-Z0-9_]+(?:\/[a-zA-Z0-9_]+)?$/.test(path))throw Error('Invalid graph route');
 const u=new URL('https://graph.facebook.com/'+graphVersion(e)+'/'+path);
 const q=new URLSearchParams(params),headers={Authorization:'Bearer '+e.SOCIAL_META_PAGE_TOKEN,Accept:'application/json'};
 if(method==='GET')u.search=q.toString();else headers['Content-Type']='application/x-www-form-urlencoded';
 const r=await fetch(u,{method,headers,body:method==='GET'?undefined:q.toString(),redirect:'manual',signal:AbortSignal.timeout(15000)});
 const b=await r.json().catch(()=>null);
 return {ok:r.ok&&!b?.error,status:r.status,data:b};
}
async function accounts(e){
 const out={facebook:null,instagram:null,configured:configured(e)};
 if(!out.configured)return out;
 try{
  const p=await graph(e,'me',{fields:'id,name'});
  if(!p.ok||String(p.data?.id)!==e.SOCIAL_META_PAGE_ID||!p.data?.name)return out;
  out.facebook={id:String(p.data.id),name:String(p.data.name).slice(0,120)};
  if(numeric(e.SOCIAL_META_IG_ID)){
   const i=await graph(e,e.SOCIAL_META_PAGE_ID,{fields:'instagram_business_account{id,username}'});
   const a=i.data?.instagram_business_account;
   if(i.ok&&String(a?.id)===e.SOCIAL_META_IG_ID&&a.username)out.instagram={id:String(a.id),name:'@'+String(a.username).slice(0,100)};
  }
 }catch{}
 return out;
}
const now=()=>new Date().toISOString();
const one=(db,s,...p)=>db.prepare(s).bind(...p).first();
async function state(db,id,s,detail,provider=''){
 await db.prepare('UPDATE social_jobs SET state=?,detail=?,provider_id=?,updated_at=? WHERE id=? AND state=?').bind(s,detail,provider,now(),id,'sending').run();
}
async function finish(db,j,provider){
 const t=now();
 await db.batch([
 db.prepare("UPDATE social_jobs SET state='published',provider_id=?,detail='Provider confirmed publication',updated_at=? WHERE id=? AND state='sending'").bind(provider,t,j.id),
 db.prepare("UPDATE marketing_content SET status='Published',publication_evidence=?,revision=revision+1,updated_at=? WHERE id=? AND revision=? AND status='Approved' AND EXISTS(SELECT 1 FROM social_jobs WHERE id=? AND state='published')").bind('Confirmed '+j.network+' publication · '+provider,t,j.content_id,j.revision,j.id),
 db.prepare("INSERT INTO marketing_content_events(content_id,actor,kind,note,created_at) SELECT ?,'System','Social publication confirmed',?,? WHERE changes()=1").bind(j.content_id,j.network+' · '+provider,t)
 ]);
}
function publicMedia(e,id){
 if(!/^[a-f0-9]{48}$/.test(id||''))return null;
 if(e.SOCIAL_PUBLIC_ORIGIN!=='https://www.autismassessmentsfarnham.co.uk')return null;
 return e.SOCIAL_PUBLIC_ORIGIN+'/social-media/'+id+'.jpg';
}
async function publish(e,j,continuing=false){
 const db=e.WORKSPACE_DB;
 try{
  const c=await one(db,"SELECT id,revision,status,channel,draft,platform FROM marketing_content WHERE id=?",j.content_id);
  if(!c||c.status!=='Approved'||c.channel!=='social'||c.revision!==j.revision||c.draft!==j.caption||c.platform.toLowerCase()!==j.network){await state(db,j.id,'blocked','Approved revision no longer matches.');return;}
  const a=await accounts(e),target=a[j.network];
  if(!target||target.id!==j.account_id){await state(db,j.id,'blocked','Authorised destination is unavailable or changed.');return;}
  const media=j.asset_id?publicMedia(e,j.asset_id):null;
  if(j.asset_id&&!media||j.network==='instagram'&&!media){await state(db,j.id,'blocked','Approved image unavailable.');return;}
  if(j.network==='facebook'){
   const r=await graph(e,target.id+(media?'/photos':'/feed'),media?{url:media,caption:j.caption,published:'true'}:{message:j.caption},'POST');
   if(r.ok&&/^[0-9_]{3,100}$/.test(String(r.data?.post_id||r.data?.id||''))){await finish(db,j,String(r.data.post_id||r.data.id));return;}
   await state(db,j.id,r.status>=400&&r.status<500?'blocked':'uncertain','Facebook did not confirm publication. Review provider before any retry.');return;
  }
  let container=continuing?j.provider_id:'';
  if(!container){
   const created=await graph(e,target.id+'/media',{image_url:media,caption:j.caption},'POST');
   container=String(created.data?.id||'');
   if(!created.ok||!numeric(container)){await state(db,j.id,created.status>=400&&created.status<500?'blocked':'uncertain','Instagram media creation not confirmed. Review before retrying.');return;}
  }
  const check=await graph(e,container,{fields:'status_code'});
  if(!check.ok){await state(db,j.id,'blocked','Instagram container status not confirmed. No publish attempted.',container);return;}
  if(check.data.status_code==='IN_PROGRESS'){
   if(Date.now()-Date.parse(j.due_at)>1800000){await state(db,j.id,'blocked','Instagram image did not become ready in time. No publish attempted.',container);return;}
   await state(db,j.id,'sending','instagram-container-pending',container);return;
  }
  if(check.data.status_code!=='FINISHED'){await state(db,j.id,'blocked','Instagram image is not ready. No publish attempted.',container);return;}
  const posted=await graph(e,target.id+'/media_publish',{creation_id:container},'POST');
  if(posted.ok&&numeric(String(posted.data?.id||''))){await finish(db,j,String(posted.data.id));return;}
  await state(db,j.id,posted.status>=400&&posted.status<500?'blocked':'uncertain','Instagram publication not confirmed. Review provider before any retry.',container);
 }catch{await state(db,j.id,'uncertain','Provider or database outcome uncertain. Do not automatically retry.').catch(()=>{});}
}
async function tick(e){
 const db=e.WORKSPACE_DB,t=now();
 await db.prepare("INSERT INTO social_engine_health(id,last_run) VALUES('scheduler',?) ON CONFLICT(id) DO UPDATE SET last_run=excluded.last_run").bind(t).run();
 // Never replay a write whose outcome might be uncertain. A pending container only has read-status checks.
 const pending=await one(db,"SELECT * FROM social_jobs WHERE state='sending' AND detail='instagram-container-pending' ORDER BY due_at LIMIT 1");
 if(pending){
  const c=await db.prepare("UPDATE social_jobs SET detail='checking Instagram container',updated_at=? WHERE id=? AND state='sending' AND detail='instagram-container-pending'").bind(t,pending.id).run();
  if(c.meta?.changes===1)await publish(e,pending,true);return;
 }
 const j=await one(db,"SELECT * FROM social_jobs WHERE state='queued' AND due_at<=? ORDER BY due_at LIMIT 1",t);
 if(!j)return;
 const claim=await db.prepare("UPDATE social_jobs SET state='sending',detail='Publication attempt claimed',updated_at=? WHERE id=? AND state='queued'").bind(t,j.id).run();
 if(claim.meta?.changes!==1)return;
 if(Date.now()-Date.parse(j.due_at)>86400000){await state(db,j.id,'blocked','Schedule expired; manual review required.');return;}
 await publish(e,j);
}
async function refresh(e,id){
 const db=e.WORKSPACE_DB,j=await one(db,"SELECT * FROM social_jobs WHERE id=? AND state='published'",id);
 if(!j||!/^[0-9_]{3,100}$/.test(j.provider_id))return json({error:'Published job not found'},404);
 const a=await accounts(e);if(a[j.network]?.id!==j.account_id)return json({error:'Account unavailable'},409);
 try{
  const r=await graph(e,j.provider_id,j.network==='facebook'?{fields:'id,permalink_url,likes.summary(true).limit(0),comments.summary(true).limit(0),shares'}:{fields:'id,permalink,like_count,comments_count'});
  if(!r.ok)return json({error:'Provider metrics unavailable'},503);
  const d=r.data,stats={};
  for(const [k,v] of Object.entries(j.network==='facebook'?{likes:d.likes?.summary?.total_count,comments:d.comments?.summary?.total_count,shares:d.shares?.count}:{likes:d.like_count,comments:d.comments_count}))if(Number.isFinite(v)&&v>=0)stats[k]=v;
  const raw=d.permalink_url||d.permalink||'';let link='';
  try{const u=new URL(raw);if(u.protocol==='https:'&&['www.facebook.com','facebook.com','www.instagram.com','instagram.com'].includes(u.hostname))link=u.href}catch{}
  await db.batch([db.prepare("UPDATE social_jobs SET stats=?,checked_at=? WHERE id=? AND state='published'").bind(JSON.stringify(stats),now(),id),db.prepare("UPDATE marketing_content SET publication_url=? WHERE id=? AND status='Published' AND ?<>''").bind(link,j.content_id,link)]);
  return json({ok:true});
 }catch{return json({error:'Provider metrics unavailable'},503)}
}
export default {
 async fetch(req,e){
  const u=new URL(req.url);if(u.hostname!=='social-engine.internal')return json({error:'Not found'},404);const p=u.pathname;
  if(req.method==='GET'&&p==='/status'){
   const a=await accounts(e),h=await one(e.WORKSPACE_DB,"SELECT last_run FROM social_engine_health WHERE id='scheduler'");
   return json({...a,lastRun:h?.last_run||null});
  }
  if(req.method==='POST'&&p==='/refresh'){
   const b=await req.json().catch(()=>null);if(!/^SOC-[A-F0-9]{16}$/.test(b?.id||''))return json({error:'Invalid job'},400);
   return refresh(e,b.id);
  }
  return json({error:'Not found'},404);
 },
 async scheduled(_event,e,ctx){ctx.waitUntil(tick(e))}
};
