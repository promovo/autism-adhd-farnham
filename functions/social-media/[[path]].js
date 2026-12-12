// Public, unguessable, immutable social creative URLs for Meta's media fetcher.
// No private drafts or unrelated workspace attachments can be retrieved here.
export async function onRequest({request,env}){
 const u=new URL(request.url),m=u.pathname.match(/^\/social-media\/([a-f0-9]{48})\.jpg$/);
 const h={'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow, noarchive','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
 if(u.hostname!=='www.autismassessmentsfarnham.co.uk'||!['GET','HEAD'].includes(request.method)||!m||!env.WORKSPACE_DB)return new Response('Not found',{status:404,headers:h});
 try{
  const a=await env.WORKSPACE_DB.prepare("SELECT a.bytes FROM social_assets a JOIN social_jobs j ON j.asset_id=a.id AND j.content_id=a.content_id WHERE a.id=? AND j.state IN ('sending','published') AND j.due_at<=? AND j.updated_at>=? LIMIT 1").bind(m[1],new Date().toISOString(),new Date(Date.now()-172800000).toISOString()).first();
  if(!a?.bytes)return new Response('Not found',{status:404,headers:h});
  const data=new Uint8Array(a.bytes);return new Response(request.method==='HEAD'?null:data,{headers:{...h,'Content-Type':'image/jpeg','Content-Length':String(data.byteLength)}});
 }catch{return new Response('Not found',{status:404,headers:h})}
}