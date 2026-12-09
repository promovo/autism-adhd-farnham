import admin from './generated-main-admin.mjs';
const headers={'Cache-Control':'no-store, private','X-Robots-Tag':'noindex, nofollow, noarchive','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'same-origin'};
export async function onRequest(context){
 const {request,env}=context;
 const url=new URL(request.url);
 const path=url.pathname.replace(/\/+$/,'');
 if(url.hostname!=='www.autismassessmentsfarnham.co.uk')return new Response(null,{status:302,headers:{...headers,Location:'https://www.autismassessmentsfarnham.co.uk/siteadmin'}});
 const active=env.ADMIN_PORTAL_ACTIVE==='yes'&&typeof env.ADMIN_PASSWORD==='string'&&env.ADMIN_PASSWORD.length>=16&&typeof env.SESSION_SECRET==='string'&&env.SESSION_SECRET.length>=32;
 // Until cutover is explicitly activated, keep the working Render gateway.
 if(!active){
  if(request.method==='GET'&&path==='/siteadmin'){
   const result=await context.next();
   const h=new Headers(result.headers);for(const [k,v] of Object.entries(headers))h.set(k,v);
   return new Response(result.body,{status:result.status,headers:h});
  }
  return new Response('Portal migration not activated.',{status:503,headers});
 }
 return admin.fetch(request,env);
}
