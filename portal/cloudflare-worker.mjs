// Cloudflare-specific request handler. The existing portal view/report functions
// are included at build time; credentials are runtime-only secret bindings.
const base='/siteadmin';
const portalMode='shared';
const web='https://www.autismassessmentsfarnham.co.uk/';
const email='info@promovo.co.uk';
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const headers={'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store, private','X-Robots-Tag':'noindex, nofollow, noarchive','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'same-origin','Content-Security-Policy':"default-src 'none'; script-src 'self'; connect-src 'self'; style-src 'unsafe-inline'; img-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'","Permissions-Policy":"camera=(), microphone=(), geolocation=()"};
const response=(status,html,extra={})=>new Response(html,{status,headers:{...headers,...extra}});
const redirect=(path,extra={})=>response(303,'',{Location:path,...extra});
const cookie=t=>'__Host-portal_session='+t+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age='+(t?21600:0);
const encoder=new TextEncoder();
const hex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
const equal=async(a,b)=>{const x=new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(a))),y=new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(b)));let v=0;for(let i=0;i<x.length;i++)v|=x[i]^y[i];return v===0};
const key=secret=>crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
const token=async secret=>{const data=Date.now()+6*3600000+'.'+hex(crypto.getRandomValues(new Uint8Array(16)));return data+'.'+hex(await crypto.subtle.sign('HMAC',await key(secret),encoder.encode(data)))};
async function authenticated(req,secret){
 const raw=(req.headers.get('cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('__Host-portal_session='))?.slice('__Host-portal_session='.length)||'';
 const p=raw.split('.');
 if(p.length!==3||!/^\d{13}$/.test(p[0])||!/^[a-f0-9]{32}$/.test(p[1])||!/^[a-f0-9]{64}$/.test(p[2])||Number(p[0])<=Date.now()||Number(p[0])>Date.now()+6*3600000+1000)return false;
 return crypto.subtle.verify('HMAC',await key(secret),Uint8Array.from(p[2].match(/../g),x=>parseInt(x,16)),encoder.encode(p[0]+'.'+p[1]));
}
async function body(req){
 if(!/^application\/x-www-form-urlencoded(?:;|$)/i.test(req.headers.get('content-type')||''))throw Error('Invalid form');
 if(Number(req.headers.get('content-length'))>16000)throw Error('Too large');
 const reader=req.body?.getReader();if(!reader)throw Error('Missing body');
 let length=0;const decoder=new TextDecoder();let s='';
 while(true){const {done,value}=await reader.read();if(done)break;length+=value.byteLength;if(length>16000){await reader.cancel();throw Error('Too large')}s+=decoder.decode(value,{stream:true})}
 return new URLSearchParams(s+decoder.decode());
}
// Best-effort per-isolate limits. Add Cloudflare edge rate limiting before public handover.
const attempts=new Map();let globalAttempts=[];
function limit(req){const now=Date.now();for(const [k,v] of attempts)if(v.until<now)attempts.delete(k);globalAttempts=globalAttempts.filter(t=>t>now-600000);const ip=req.headers.get('cf-connecting-ip')||'unknown';let a=attempts.get(ip)||{count:0,until:now+600000};if(a.count>=8||globalAttempts.length>=120)return false;a.count++;attempts.set(ip,a);globalAttempts.push(now);return true;}
export default {async fetch(req,env){
 const url=new URL(req.url);
 if(url.protocol!=='https:'||!['farnham-siteadmin.pages.dev','admin.autismassessmentsfarnham.co.uk'].includes(url.hostname))return response(404,'Not found');
 const path=url.pathname.replace(/\/+$/,'')||'/';
 const password=env.ADMIN_PASSWORD||'',secret=env.SESSION_SECRET||'';
 const configured=password.length>=16&&secret.length>=32;
 const agencyPassword=env.PROMOVO_ADMIN_PASSWORD||'';
 const agencyReady=agencyPassword.length>=20&&agencyPassword!==password;
 const agencySecret=secret+'\u0000promovo-management\u0000'+agencyPassword;
 const role=portalMode!=='client'&&agencyReady&&await authenticated(req,agencySecret)?'agency':portalMode!=='agency'&&await authenticated(req,secret)?'client':'';
 const signIn=(err='')=>portalMode==='agency'?login(err).replace('Welcome back','Promovo management').replace('Sign in to view website reports and request updates.','Private agency access. Manage client requests, review progress and record communications.').replace('Portal password','Management password'):portalMode==='client'?login(err):login(err).replace('</form>',(agencyReady?'<p class="muted">Use your client password or separate Promovo management password.</p>':'')+'</form>');
 let report={};try{const parsed=JSON.parse(env.PORTAL_REPORT_JSON||'{}');if(parsed&&typeof parsed==='object'&&!Array.isArray(parsed))report=parsed}catch{}
 const projectUrl=typeof env.PROJECT_DOCUMENT_URL==='string'&&env.PROJECT_DOCUMENT_URL.startsWith('https://docs.google.com/')?env.PROJECT_DOCUMENT_URL:'';
 /* PORTAL_VIEWS */
 try{
  if(req.method==='GET'&&path==='/robots.txt')return response(200,'User-agent: *\nDisallow: /\n',{'Content-Type':'text/plain; charset=utf-8'});
  if(!configured)return response(503,page('Portal locked','<main class="login"><div class="loginbox">'+brand+'<h1>Secure access not activated</h1><p>The website administrator needs to configure portal access. No private information is available.</p><p><a href="'+web+'">Return to website</a></p></div></main>'));
  if(portalMode==='agency'&&(!agencyReady||!env.WORKSPACE_DB))return response(503,page('Management locked','<main class="login"><div class="loginbox">'+brand+'<h1>Management access not configured</h1><p>Contact the website administrator.</p></div></main>'));
  if(req.method==='GET'&&path==='/')return redirect(base);
  if(req.method==='GET'&&path===base+'/seo-audit.csv'){if(!role)return redirect(base);return response(200,auditCSV(),{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="farnham-seo-audit.csv"'})}
  if(env.WORKSPACE_DB){
   if(role){const handled=await wsHandle(req,env,report,projectUrl,page,role);if(handled)return handled}
   else if(path.startsWith(base+'/image/'))return redirect(base);
  }
  if(req.method==='GET'&&path===base)return response(200,role?dashboard():signIn());
  if(req.method==='POST'){
   if(req.headers.get('origin')!==url.origin)return response(403,signIn('Please reopen the portal directly in your browser and try again.'));
   if(path===base+'/login'){
    if(!(env.WORKSPACE_DB?await wsLoginAllowed(req,env.WORKSPACE_DB,secret):limit(req)))return response(429,signIn('Too many sign-in attempts. Please try again later.'));
    const b=await body(req);const submitted=b.get('password')||'';const agency=portalMode!=='client'&&agencyReady&&await equal(submitted,agencyPassword);const client=portalMode!=='agency'&&await equal(submitted,password);if(!agency&&!client)return response(401,signIn('The password is incorrect.'));
    return redirect(base,{'Set-Cookie':cookie(await token(agency?agencySecret:secret))});
   }
   if(!role)return redirect(base);
   if(path===base+'/logout')return redirect(base,{'Set-Cookie':cookie('')});
   if(path===base+'/request'){
    const b=await body(req);const details=(b.get('details')||'').slice(0,3000).trim();if(!details)return response(400,dashboard('<p class="err">Please describe the requested change.</p>'));
    const kind=(b.get('type')||'Website update').slice(0,60);const subject='Farnham website change request: '+kind;
    const message='Type: '+kind+'\nPriority: '+(b.get('priority')||'Normal').slice(0,30)+'\nPage: '+(b.get('page')||'').slice(0,200)+'\n\n'+details;
    const mailto='mailto:'+email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(message);
    return response(200,dashboard('<div class="notice"><strong>Your email draft is ready.</strong><p>Open your email application to review and send the request. Nothing has been sent or stored.</p><a class="btn" href="'+esc(mailto)+'">Open email draft</a></div>'));
   }
  }
  return response(404,page('Not found','<main class="login"><div class="loginbox"><h1>Page not found</h1><a href="/siteadmin">Return to dashboard</a></div></main>'));
 }catch(err){console.error('Portal request failed:',err?.name||'Error');return response(400,page('Request error','<main class="login"><div class="loginbox"><h1>Unable to process request</h1><a href="/siteadmin">Return to portal</a></div></main>'))}
}};
