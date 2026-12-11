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

const centralCookieName=portalMode==='agency'?'__Host-promovo_account':'__Host-siteadmin_account';
const centralCookie=(value,seconds=0)=>centralCookieName+'='+value+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age='+seconds;
const centralConfigured=env=>env.SITEADMIN_SUPABASE_URL==='https://ttmijeznufwdwuienrsz.supabase.co'&&typeof env.SITEADMIN_SUPABASE_KEY==='string'&&env.SITEADMIN_SUPABASE_KEY.startsWith('sb_publishable_')&&/^[a-f0-9-]{36}$/.test(env.SITEADMIN_CLIENT_ID||'')&&(portalMode==='agency'||env.SITEADMIN_CENTRAL_CLIENTS_ENABLED==='1');
const centralRead=req=>(req.headers.get('cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(centralCookieName+'='))?.slice(centralCookieName.length+1)||'';
async function centralFetch(env,path,access,method='GET',payload){
 const headers={'apikey':env.SITEADMIN_SUPABASE_KEY,'Accept':'application/json'};
 if(access)headers.Authorization='Bearer '+access;
 if(payload!==undefined)headers['Content-Type']='application/json';
 const r=await fetch(env.SITEADMIN_SUPABASE_URL+path,{method,headers,body:payload===undefined?undefined:JSON.stringify(payload),redirect:'manual',signal:AbortSignal.timeout(10000)});
 if(!r.ok)return null;return await r.json().catch(()=>null);
}
async function centralPasswordSignIn(env,address,pw){
 try{
  const r=await fetch(env.SITEADMIN_SUPABASE_URL+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:env.SITEADMIN_SUPABASE_KEY,'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({email:address,password:pw}),redirect:'manual',signal:AbortSignal.timeout(15000)});
  const b=await r.json().catch(()=>null);
  if(r.ok&&b?.access_token)return {session:b};
  if(r.status===429)return {reason:'limited'};
  if(b?.error_code==='invalid_credentials'||b?.error_code==='email_not_confirmed'||b?.error_code==='user_banned')return {reason:'credentials'};
  if(r.status===400||r.status===422)return {reason:'rejected'};
  console.warn('SiteAdmin authentication service status:',r.status);
  return {reason:'service'};
 }catch(e){console.warn('SiteAdmin authentication connection failed:',e?.name||'Error');return {reason:'service'}}
}
async function centralIdentity(env,access){
 if(!centralConfigured(env)||!access||access.length>8000||!/^[A-Za-z0-9_.-]+$/.test(access))return null;
 try{
  const user=await centralFetch(env,'/auth/v1/user',access);
  if(!user?.id||!user.email_confirmed_at||user.is_anonymous)return null;
  const rows=await centralFetch(env,'/rest/v1/'+'siteadmin_memberships?select=access_role,active&client_id=eq.'+encodeURIComponent(env.SITEADMIN_CLIENT_ID)+'&user_id=eq.'+encodeURIComponent(user.id)+'&active=eq.true',access);
  const role=rows?.length===1?rows[0].access_role:null;
  if(role!==(portalMode==='agency'?'agency':'client'))return null;
  if(role==='agency'){
   const profile=await centralFetch(env,'/rest/v1/profiles?select=role,active&id=eq.'+encodeURIComponent(user.id),access);
   if(profile?.length!==1||profile[0].role!=='owner'||profile[0].active!==true)return null;
  }
  return {id:user.id,email:user.email||'',role};
 }catch{return null}
}
function centralLoginForm(env,legacyHTML,allowLegacy=true){
 if(!centralConfigured(env))return legacyHTML;
 const legacy=legacyHTML.match(/<form method="post" action="[^"]+\/login">[\s\S]*?<\/form>/);
 if(!legacy)return legacyHTML;
 const account='<div class="eyebrow" style="margin-top:18px">Individual account</div><form method="post" action="'+base+'/account-login"><label for="account_email">Email address</label><input id="account_email" name="email" type="email" autocomplete="username" required maxlength="254"><label for="account_password">Password</label><input id="account_password" name="password" type="password" autocomplete="current-password" required maxlength="256"><button type="submit">Sign in securely</button></form><p class="muted" style="margin-top:12px">'+(portalMode==='agency'?'Use your existing Promovo account.':'Use your individual account once your invitation has been activated.')+'</p>'+(allowLegacy?'<details style="margin-top:18px;padding-top:16px;border-top:1px solid #dee5d8"><summary style="cursor:pointer;font-weight:600">Use original portal password instead</summary>'+legacy[0]+'</details>':'');
 return legacyHTML.replace(legacy[0],()=>account);
}
function centralAccountPage(identity,page){
 return page('My account','<main class="login"><div class="loginbox"><h1>My account</h1><p>Signed in as '+esc(identity.email)+'</p><p>Access is linked to your individual Promovo account.</p><h2>Change password</h2><form method="post" action="'+base+'/account-password"><label for="current">Current password</label><input id="current" name="current" type="password" autocomplete="current-password" required maxlength="256"><label for="new_password">New password (at least 12 characters)</label><input id="new_password" name="new_password" type="password" autocomplete="new-password" minlength="12" maxlength="128" required><label for="repeat_password">Confirm new password</label><input id="repeat_password" name="repeat_password" type="password" autocomplete="new-password" minlength="12" maxlength="128" required><button>Change password</button></form><p>After changing your password, sign in again.</p><form method="post" action="'+base+'/logout"><button>Sign out</button></form><p><a href="'+base+'">Back to dashboard</a></p></div></main>');
}

export default {async fetch(req,env){
 const url=new URL(req.url);
 if(url.protocol!=='https:'||!['farnham-siteadmin.pages.dev','admin.autismassessmentsfarnham.co.uk'].includes(url.hostname))return response(404,'Not found');
 const path=url.pathname.replace(/\/+$/,'')||'/';
 const password=env.ADMIN_PASSWORD||'',secret=env.SESSION_SECRET||'';
 const configured=password.length>=16&&secret.length>=32;
 const agencyPassword=env.PROMOVO_ADMIN_PASSWORD||'';
 const agencyReady=agencyPassword.length>=20&&agencyPassword!==password;
 const agencySecret=secret+'\u0000promovo-management\u0000'+agencyPassword;
 const access=centralRead(req),identity=access?await centralIdentity(env,access):null;
 const role=access?(identity?.role||''):portalMode!=='client'&&agencyReady&&await authenticated(req,agencySecret)?'agency':portalMode!=='agency'&&await authenticated(req,secret)?'client':'';
 const legacySignIn=(err='')=>portalMode==='agency'?login(err).replace('Welcome back','Promovo management').replace('Sign in to view website reports and request updates.','Private agency access. Manage client requests, review progress and record communications.').replace('Portal password','Management password'):portalMode==='client'?login(err):login(err).replace('</form>',(agencyReady?'<p class="muted">Use your client password or separate Promovo management password.</p>':'')+'</form>');
 const signIn=(err='')=>centralLoginForm(env,legacySignIn(err),portalMode!=='agency'||agencyReady);
 let report={};try{const parsed=JSON.parse(env.PORTAL_REPORT_JSON||'{}');if(parsed&&typeof parsed==='object'&&!Array.isArray(parsed))report=parsed}catch{}
 const projectUrl=typeof env.PROJECT_DOCUMENT_URL==='string'&&env.PROJECT_DOCUMENT_URL.startsWith('https://docs.google.com/')?env.PROJECT_DOCUMENT_URL:'';
 /* PORTAL_VIEWS */
 try{
  if(req.method==='GET'&&path==='/robots.txt')return response(200,'User-agent: *\nDisallow: /\n',{'Content-Type':'text/plain; charset=utf-8'});
  if(!configured)return response(503,page('Portal locked','<main class="login"><div class="loginbox">'+brand+'<h1>Secure access not activated</h1><p>The website administrator needs to configure portal access. No private information is available.</p><p><a href="'+web+'">Return to website</a></p></div></main>'));
  if(portalMode==='agency'&&((!agencyReady&&!centralConfigured(env))||!env.WORKSPACE_DB))return response(503,page('Management locked','<main class="login"><div class="loginbox">'+brand+'<h1>Management access not configured</h1><p>Contact the website administrator.</p></div></main>'));
  if(req.method==='GET'&&path==='/')return redirect(base);
  if(portalMode==='client'&&path===base+'/accept-invite'&&centralConfigured(env)&&env.WORKSPACE_DB){
   const validToken=t=>typeof t==='string'&&/^(?:[a-fA-F0-9]{56}|[a-fA-F0-9]{64})$/.test(t);
   const invitePage=(t='',err='')=>page('Activate your account','<main class="login"><div class="loginbox">'+brand+'<h1>Create your password</h1><p>Activate your individual client account. Choose a password of at least 12 characters.</p>'+(err?'<p class="err">'+esc(err)+'</p>':'')+(validToken(t)?'<form method="post" action="'+base+'/accept-invite"><input type="hidden" name="token_hash" value="'+esc(t)+'"><label for="new_password">New password</label><input id="new_password" name="new_password" type="password" autocomplete="new-password" minlength="12" maxlength="128" required><label for="repeat_password">Confirm password</label><input id="repeat_password" name="repeat_password" type="password" autocomplete="new-password" minlength="12" maxlength="128" required><button type="submit">Activate account</button></form>':'<p>This invitation link is invalid or incomplete. Please ask Promovo for a new invitation.</p>')+'<p><a href="'+base+'">Back to sign in</a></p></div></main>');
   if(req.method==='GET')return response(200,invitePage(url.searchParams.get('token_hash')||''),{'Referrer-Policy':'no-referrer'});
   if(req.method!=='POST'||req.headers.get('origin')!==url.origin)return response(403,'Invalid request origin');
   if(!await wsLoginAllowed(req,env.WORKSPACE_DB,secret))return response(429,invitePage('','Too many attempts. Please try again later.'));
   const b=await body(req),t=b.get('token_hash'),pw=b.get('new_password')||'';
   if(!validToken(t)||pw.length<12||pw.length>128||pw!==b.get('repeat_password'))return response(400,invitePage(t,'Check that your passwords match and meet the length requirement.'));
   let session=null;try{session=await centralFetch(env,'/auth/v1/verify',null,'POST',{token_hash:t,type:'invite'})}catch{}
   const verified=await centralIdentity(env,session?.access_token);
   if(!verified)return response(401,invitePage('','This invitation is expired, already used, or not authorised for this workspace.'));
   let updated=null;try{updated=await centralFetch(env,'/auth/v1/user',session.access_token,'PUT',{password:pw})}catch{}
   if(updated?.id!==verified.id)return response(400,invitePage('','Password setup could not be completed. Please request a new invitation.'));
   try{await centralFetch(env,'/auth/v1/logout?scope=global',session.access_token,'POST')}catch{}
   const h=new Headers(headers);h.set('Location',base);h.append('Set-Cookie',centralCookie('',0));h.append('Set-Cookie',cookie(''));return new Response('',{status:303,headers:h});
  }
  if(portalMode==='agency'&&path===base+'/test-client-invite'){
   if(identity?.role!=='agency')return response(403,page('Owner sign-in required','<main class="login"><div class="loginbox"><h1>Sign in with your individual Promovo account</h1><p>For security, client invitations require the central owner login, not the shared management password.</p><a href="'+base+'">Return to management</a></div></main>'));
   const configuredMail=!!env.SITEADMIN_BREVO_API_KEY&&env.SITEADMIN_NOTIFICATION_SENDER==='info@promovo.co.uk';
   const view=(message='',form=false)=>page('Test client invitation','<main class="login"><div class="loginbox">'+brand+'<h1>Test client invitation</h1><p>To: eva@promovo.co.uk</p><p>From: info@promovo.co.uk</p><p>This is a client-only invitation for the existing test account. Lisa will not be contacted.</p>'+(message?'<p class="notice">'+esc(message)+'</p>':'')+(form?'<form method="post" action="'+base+'/test-client-invite"><label><input type="checkbox" name="confirm" value="yes" required style="width:auto"> Send a fresh single-use invitation to my Eva mailbox.</label><button type="submit">Send test invitation</button></form>':'')+'<p><a href="'+base+'?view=settings">Back to connections</a></p></div></main>');
   if(!configuredMail)return response(503,view('Brevo is not configured.'));
   if(req.method==='GET')return response(200,view('',true));
   if(req.method!=='POST'||req.headers.get('origin')!==url.origin)return response(403,'Invalid request origin');
   const b=await body(req);if(b.get('confirm')!=='yes')return response(400,view('Confirm the invitation first.',true));
   if(!await wsLoginAllowed(req,env.WORKSPACE_DB,secret))return response(429,view('Too many attempts. Please try later.'));
   let invite=null;try{invite=await centralFetch(env,'/functions/v1/'+'siteadmin-test-invite',access,'POST',{})}catch{}
   const t=invite?.token_hash;if(typeof t!=='string'||!/^(?:[a-f0-9]{56}|[a-f0-9]{64})$/i.test(t))return response(409,view('An invitation could not be generated. Check whether the test account has already been activated.'));
   const link='https://www.autismassessmentsfarnham.co.uk/'+'siteadmin/accept-invite?token_hash='+encodeURIComponent(t);
   let message='Delivery outcome uncertain. Check Brevo transactional logs before retrying.';
   try{
    const r=await fetch('https://api.brevo.com/v3/smtp/email',{method:'POST',headers:{'api-key':env.SITEADMIN_BREVO_API_KEY,'Content-Type':'application/json',accept:'application/json'},body:JSON.stringify({sender:{email:'info@promovo.co.uk',name:'Promovo Creative Marketing'},to:[{email:'eva@promovo.co.uk',contactPixelTrackingConsent:false}],subject:'Test invitation – Farnham SiteAdmin client account',textContent:'Hi Pippa,\n\nCreate your individual client account password using this single-use invitation:\n'+link+'\n\nChoose at least 12 characters, then sign in using eva@promovo.co.uk. This is a client-only test. Keep this link private and use it promptly.\n\nBest wishes,\nPromovo Creative Marketing',tags:['siteadmin-test-invite']}),signal:AbortSignal.timeout(10000)});
    const result=await r.json().catch(()=>({}));if(r.ok&&result.messageId)message='Brevo accepted the invitation email. Open the Eva inbox and follow the activation link.';else if(!r.ok&&r.status>=400&&r.status<500)message='Brevo rejected the invitation email. Check sender verification and API key permissions.';
   }catch{}
   return response(200,view(message));
  }
  if(req.method==='GET'&&path===base+'/account')return identity?response(200,centralAccountPage(identity,page)):redirect(base);
  if(req.method==='GET'&&path===base+'/seo-audit.csv'){if(!role)return redirect(base);return response(200,auditCSV(),{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="farnham-seo-audit.csv"'})}
  if(env.WORKSPACE_DB){
   if(role){const handled=await wsHandle(req,env,report,projectUrl,page,role);if(handled){if(identity&&req.method==='GET'&&path===base&&handled.headers.get('content-type')?.includes('text/html')){const html=await handled.text();return new Response(html.replace('<div class="ws-top-actions"','<a class="btn alt" href="'+base+'/account">My account</a><div class="ws-top-actions"'),{status:handled.status,headers:handled.headers})}return handled}}
   else if(path.startsWith(base+'/image/'))return redirect(base);
  }
  if(req.method==='GET'&&path===base){
   if(!role&&url.searchParams.get('connection-check')==='1'&&centralConfigured(env)){
    let available=false;try{const r=await fetch(env.SITEADMIN_SUPABASE_URL+'/auth/v1/health',{headers:{apikey:env.SITEADMIN_SUPABASE_KEY,Accept:'application/json'},redirect:'manual',signal:AbortSignal.timeout(5000)});available=r.ok}catch{}
    return response(available?200:503,signIn(available?'Authentication connection available. Sign in with your individual account.':'Authentication connection unavailable (reference AUTH-CONNECTION).'));
   }
   return response(200,role?dashboard():signIn());
  }
  if(req.method==='POST'){
   if(req.headers.get('origin')!==url.origin)return response(403,signIn('Please reopen the portal directly in your browser and try again.'));
   if(path===base+'/account-login'){
    if(!centralConfigured(env)||!env.WORKSPACE_DB)return response(403,signIn('Account login not enabled.'));
    if(!await wsLoginAllowed(req,env.WORKSPACE_DB,secret))return response(429,signIn('Too many sign-in attempts. Try again later.'));
    const b=await body(req),address=(b.get('email')||'').trim(),pw=b.get('password')||'';
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)||!pw||pw.length>256)return response(401,signIn('Unable to sign in.'));
    const attempt=await centralPasswordSignIn(env,address,pw),signed=attempt.session;
    if(!signed){
     const messages={limited:'Too many sign-in attempts. Please try again later.',credentials:'Unable to sign in with this email and password. Use your individual account password, not the old portal password.',rejected:'Unable to sign in with this account. Check your email and password.',service:'The authentication service is temporarily unavailable. Please contact Promovo (reference AUTH-CONNECTION).'};
     return response(attempt.reason==='service'?503:attempt.reason==='limited'?429:401,signIn(messages[attempt.reason]||'Unable to sign in.'));
    }
    const verified=await centralIdentity(env,signed.access_token);
    if(!verified)return response(401,signIn('Your account was authenticated, but workspace access could not be verified. Contact Promovo (reference AUTH-ACCESS).'));
    const h=new Headers(headers);h.set('Location',base);h.append('Set-Cookie',cookie(''));h.append('Set-Cookie',centralCookie(signed.access_token,Math.min(3600,Math.max(1,Number(signed.expires_in)||3600))));return new Response('',{status:303,headers:h});
   }
   if(path===base+'/account-password'){
    if(!identity||!env.WORKSPACE_DB)return redirect(base);
    if(!await wsLoginAllowed(req,env.WORKSPACE_DB,secret))return response(429,centralAccountPage(identity,page));
    const b=await body(req),current=b.get('current')||'',next=b.get('new_password')||'';
    if(!current||current.length>256||next.length<12||next.length>128||next!==b.get('repeat_password'))return response(400,centralAccountPage(identity,page));
    const verified=await centralFetch(env,'/auth/v1/token?grant_type=password',null,'POST',{email:identity.email,password:current});
    const check=await centralIdentity(env,verified?.access_token);
    if(check?.id!==identity.id)return response(401,centralAccountPage(identity,page));
    const changed=await centralFetch(env,'/auth/v1/user',verified.access_token,'PUT',{password:next});
    if(!changed?.id||changed.id!==identity.id)return response(400,centralAccountPage(identity,page));
    try{await centralFetch(env,'/auth/v1/logout?scope=global',verified.access_token,'POST')}catch{}
    const h=new Headers(headers);h.set('Location',base);h.append('Set-Cookie',centralCookie('',0));h.append('Set-Cookie',cookie(''));return new Response('',{status:303,headers:h});
   }
   if(path===base+'/login'){
    if(!(env.WORKSPACE_DB?await wsLoginAllowed(req,env.WORKSPACE_DB,secret):limit(req)))return response(429,signIn('Too many sign-in attempts. Please try again later.'));
    const b=await body(req);const submitted=b.get('password')||'';const agency=portalMode!=='client'&&agencyReady&&await equal(submitted,agencyPassword);const client=portalMode!=='agency'&&await equal(submitted,password);if(!agency&&!client)return response(401,signIn('The password is incorrect.'));
    if(access){const h=new Headers(headers);h.set('Location',base);h.append('Set-Cookie',centralCookie('',0));h.append('Set-Cookie',cookie(await token(agency?agencySecret:secret)));return new Response('',{status:303,headers:h})}
    return redirect(base,{'Set-Cookie':cookie(await token(agency?agencySecret:secret))});
   }
   if(path===base+'/logout'){if(access){try{await centralFetch(env,'/auth/v1/logout?scope=local',access,'POST')}catch{}const h=new Headers(headers);h.set('Location',base);h.append('Set-Cookie',centralCookie('',0));h.append('Set-Cookie',cookie(''));return new Response('',{status:303,headers:h})}return redirect(base,{'Set-Cookie':cookie('')});}
   if(!role)return redirect(base);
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
