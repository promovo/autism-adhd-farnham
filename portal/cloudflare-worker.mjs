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

const accountPrivacy=web+(portalMode==='agency'?'promovo-admin':'site'+'admin')+'/account-privacy';
const accountSupport='<a href="mailto:info@promovo.co.uk">Contact Promovo</a> · <a href="'+accountPrivacy+'">Privacy policy</a>';
const passwordAdvice='Use at least 8 characters. We recommend a longer, unique passphrase (15 or more characters). A password manager can help.';
function acceptablePassword(p){return typeof p==='string'&&[...p].length>=8&&new TextEncoder().encode(p).length<=72&&!/^(password[0-9!]*|12345678[0-9]*|qwertyuiop|letmein123|promovo123|farnham123|autism123|abcdefgh|11111111|00000000)$/i.test(p)}
const accountFooter='<div style="border-top:1px solid #dee5d8;margin-top:24px;padding-top:16px;font-size:13px;color:#667469"><p>Private business workspace. Not a patient or clinical portal.</p><p>'+accountSupport+'</p></div>';
function accountScreen(page,title,sub,inside){return page(title,'<main class="login"><div class="loginbox"><div style="font-size:12px;font-weight:bold;letter-spacing:1.5px;color:#557461;margin-bottom:20px">PROMOVO · SITEADMIN</div><div class="eyebrow">Your private workspace</div><h1>'+esc(title)+'</h1><p>'+esc(sub)+'</p>'+inside+accountFooter+'</div></main>')}
const accountError=e=>e?'<p class="err" role="alert">'+esc(e)+'</p>':'';
function passwordFields(){return '<p class="muted">'+esc(passwordAdvice)+'</p><label for="new_password">New password</label><div style="position:relative"><input id="new_password" name="new_password" type="password" autocomplete="new-password" minlength="8" maxlength="72" required></div><label for="repeat_password">Confirm password</label><input id="repeat_password" name="repeat_password" type="password" autocomplete="new-password" minlength="8" maxlength="72" required><label style="display:flex;align-items:center;gap:8px;font-weight:normal"><input style="width:auto" type="checkbox" data-show-password> Show passwords</label><script src="'+base+'/account-ui.js" defer></script>'}
const accountScript="document.querySelectorAll('[data-show-password]').forEach(function(c){c.addEventListener('change',function(){document.querySelectorAll('input[autocomplete=\\\"new-password\\\"],input[autocomplete=\\\"current-password\\\"]').forEach(function(p){p.type=c.checked?'text':'password'})})});";
const setupCookieName=portalMode==='agency'?'__Host-promovo_setup':'__Host-farnham_setup';
const setupCookie=(value,seconds=0)=>setupCookieName+'='+value+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age='+seconds;
const setupRead=req=>(req.headers.get('cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(setupCookieName+'='))?.slice(setupCookieName.length+1)||'';
const setupHash=async t=>hex(new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(t))));
const validEmailToken=t=>typeof t==='string'&&/^(?:[a-fA-F0-9]{56}|[a-fA-F0-9]{64})$/.test(t);
const accountUrl=role=>web+(role==='agency'?'promovo-admin':'site'+'admin');
const accountMailReady=env=>!!env.SITEADMIN_BREVO_API_KEY&&env.SITEADMIN_NOTIFICATION_SENDER==='info@promovo.co.uk';
// Only an authorised client event reaches this function. Keep the notice separate
// from the client email; never copy a token, URL with a token, or password.
async function sendSecurityAlert(env,address,event,delivery='',siteKey='farnham'){
 if(!accountMailReady(env))return false;
 const labels={'activation-requested':'Account activation link requested','reset-requested':'Password reset link requested','activated':'Account activated successfully','reset-completed':'Password reset completed','password-changed':'Password changed successfully','setup-completed':'Account password setup completed'};
 const label=Object.hasOwn(labels,event)?labels[event]:null;if(!label||typeof address!=='string'||address.length>254||!/^\S+@\S+\.\S+$/.test(address))return false;
 const identity=siteKey==='aisling'?{site:'Oncology Massage Care',short:'Oncology Massage Care',url:'https://oncology-massage-care-c6fe651e59e6.spring-glitter-a4eb.workers.dev/siteadmin'}:{site:'Autism & ADHD Assessments Farnham',short:'Farnham',url:accountUrl('client')};
 const timestamp=new Date().toISOString(),{site,url}=identity,mailStatus={accepted:'Client email accepted by provider (delivery not confirmed)',rejected:'Client email rejected by provider',uncertain:'Client email delivery uncertain'}[delivery]||'';
 const textContent=['SiteAdmin security notification',label,'Client email: '+address,'Website: '+site+' ('+url+')','Date/time (UTC): '+timestamp,mailStatus,'No password or secure account link is included.'].filter(Boolean).join('\n');
 try{
  const r=await fetch('https://api.brevo.com/v3/smtp/email',{method:'POST',headers:{'api-key':env.SITEADMIN_BREVO_API_KEY,'Content-Type':'application/json',accept:'application/json'},body:JSON.stringify({sender:{email:'info@promovo.co.uk',name:'Promovo | SiteAdmin Security'},to:[{email:'info@promovo.co.uk'}],subject:'SiteAdmin security: '+label+' — '+identity.short,textContent,tags:['siteadmin-security-alert',event]}),redirect:'manual',signal:AbortSignal.timeout(4000)});
  const b=await r.json().catch(()=>null);if(!r.ok||!b?.messageId){console.warn('SiteAdmin security alert not accepted:',event,r.status);return false}return true;
 }catch(e){console.warn('SiteAdmin security alert delivery uncertain:',event,e?.name||'Error');return false}
}
// Dedicated alert-only credential: the receiving endpoint stores only a digest.
const aislingAlertDigest='12da0757ca3e8a3967e41ad70e82bb62441700e4a895758fd292dbb741092dd5';
async function receiveAislingSecurityAlert(req,env,secret){
 if(req.method!=='POST'||portalMode!=='client')return response(405,'Unavailable');
 const raw=req.headers.get('x-siteadmin-alert-key')||'';
 if(!/^[a-f0-9]{64}$/.test(raw)||!await equal(await setupHash(raw),aislingAlertDigest))return response(403,'Forbidden');
 if(!env.WORKSPACE_DB||!accountMailReady(env))return response(503,'Unavailable');
 const fields=await body(req),address=(fields.get('email')||'').trim().toLowerCase(),event=fields.get('event');
 if(!['activation-requested','reset-requested','activated','reset-completed','password-changed'].includes(event)||address.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address))return response(400,'Invalid event');
 if(!await accountAddressAllowed(env.WORKSPACE_DB,secret,'aisling-alert:'+event+':'+address))return response(429,'Too many events');
 const sent=await sendSecurityAlert(env,address,event,'','aisling');
 return response(sent?200:503,sent?'Accepted':'Unable to confirm notification');
}
// Register each workspace with its own credential digest and fixed destination.
// Never accept a URL, sender, subject or message from a requesting browser.
const deliverySites=[{digest:'2f0dc32397a857f541d445c381d27296be8b7b1ee040f12846a188814d49e2ee',name:'Oncology Massage Care',origin:'https://oncology-massage-care-c6fe651e59e6.spring-glitter-a4eb.workers.dev',key:'aisling'}];
async function deliverWorkspaceLink(req,env,secret){
 if(req.method!=='POST'||portalMode!=='client')return response(405,'Unavailable');
 const key=req.headers.get('x-workspace-delivery')||'';
 if(!/^[a-f0-9]{64}$/.test(key))return response(403,'Forbidden');
 const digest=await setupHash(key),site=deliverySites.find(s=>s.digest===digest);
 if(!site)return response(403,'Forbidden');
 if(!accountMailReady(env)||!env.WORKSPACE_DB)return response(503,'Unavailable');
 const f=await body(req),address=f.get('email')||'',kind=f.get('kind'),token=f.get('token')||'';
 if(!['welcome','reset'].includes(kind)||!/^[a-f0-9]{64}$/.test(token)||address.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address))return response(400,'Invalid');
 if(!await accountAddressAllowed(env.WORKSPACE_DB,secret,'delivery:'+site.key+':'+address.toLowerCase()))return response(429,'Limited');
 const welcome=kind==='welcome',action=welcome?'Set up your account':'Reset your password';
 const link=site.origin+'/siteadmin#setup='+kind+'.'+token;
 const title=site.name+' | SiteAdmin';
 const note=(welcome?'Your email address is already authorised. Set your password now without waiting for approval. This single-use link expires in 48 hours.':'This single-use link expires in 60 minutes.')+' Choose a password of at least 12 characters. If the link expires, request a new one from SiteAdmin.';
 const help='If you did not request this email, ignore it. For help, contact info@promovo.co.uk.';
 const mail={sender:{email:'info@promovo.co.uk',name:'Promovo | SiteAdmin'},to:[{email:address,contactPixelTrackingConsent:false}],subject:action+' – '+title,textContent:[title,action,link,note,help].join('\n\n'),htmlContent:'<div style="font:16px/1.6 Arial;color:#112947"><h2>'+esc(title)+'</h2><p>'+note+'</p><p><a style="display:inline-block;background:#006f70;color:white;padding:12px 20px;border-radius:8px" href="'+esc(link)+'">'+action+'</a></p><p>'+help+'</p></div>',tags:['siteadmin-'+kind]};
 let delivery='uncertain';
 try{
  const r=await fetch('https://api.brevo.com/v3/smtp/email',{method:'POST',headers:{'api-key':env.SITEADMIN_BREVO_API_KEY,'Content-Type':'application/json',accept:'application/json'},body:JSON.stringify(mail),redirect:'manual',signal:AbortSignal.timeout(7500)});
  if(r.ok&&(await r.json()).messageId)delivery='accepted';else if(r.status>=400&&r.status<500)delivery='rejected';
 }catch{}
 await sendSecurityAlert(env,address,welcome?'activation-requested':'reset-requested',delivery,site.key);
 return response(delivery==='accepted'?200:delivery==='rejected'?422:503,delivery);
}
function accountEmail(type,link,role){
 const invite=type==='invite',title=invite?'Welcome to SiteAdmin':'Reset your password',action=invite?'Set up my account':'Choose a new password',intro=invite?'Your private website and marketing workspace is ready. Create your password using the secure link below, then sign in with your invited email address.':'We received a request to reset the password for your SiteAdmin account. Use the secure link below to choose a new password.';
 const portal=accountUrl(role),privacy=portal+'/account-privacy',support='info@promovo.co.uk',safe=esc(link),fresh=portal+(invite?'/create-account':'/forgot-password');
 const timing='This single-use link expires 60 minutes after it is sent. Open the link and press Continue within that time. Once your email is verified, you have 10 minutes to save your password.';
 const html='<!doctype html><html lang="en"><body style="margin:0;padding:0;background:#edf1ed;color:#263d32;font-family:Arial,Helvetica,sans-serif"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#edf1ed"><tr><td align="center" style="padding:32px 14px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #dce5dc"><tr><td style="background:#214b3b;color:#fff;padding:26px 32px"><p style="margin:0;font-size:12px;letter-spacing:2px;color:#e6d9a8">PROMOVO CREATIVE MARKETING</p><p style="margin:8px 0 0;font-size:25px;font-weight:bold">SiteAdmin</p></td></tr><tr><td style="padding:32px"><p style="margin:0 0 10px;color:#557461;font-size:13px;letter-spacing:1px">YOUR PRIVATE WORKSPACE</p><h1 style="margin:0 0 16px;font-size:27px;line-height:1.25;color:#214b3b">'+esc(title)+'</h1><p style="font-size:16px;line-height:1.65;margin:0 0 24px">'+esc(intro)+'</p><p style="padding:14px;background:#edf1ed;border-radius:8px;font-size:15px;line-height:1.6;color:#214b3b"><strong>This link expires in 60 minutes.</strong><br>Open the link and press Continue within 60 minutes of this email being sent. Once verified, you have 10 minutes to save your password.</p><table role="presentation" cellpadding="0" cellspacing="0"><tr><td bgcolor="#214b3b" style="border-radius:7px"><a href="'+safe+'" style="display:inline-block;padding:15px 24px;color:#ffffff;text-decoration:none;font-weight:bold;font-size:16px">'+esc(action)+'</a></td></tr></table><p style="margin:24px 0 8px;font-size:13px;line-height:1.6;color:#56675b">This link can only be used once. If it expires, <a style="color:#214b3b" href="'+esc(fresh)+'">request a new secure link</a>. If you were not expecting this email, ignore it or contact us.</p><p style="font-size:12px;line-height:1.6;overflow-wrap:anywhere;word-break:break-all">Button not working? Copy this link into your browser:<br><a href="'+safe+'" style="color:#214b3b">'+safe+'</a></p><p style="margin:24px 0 0;font-size:15px;line-height:1.6">Best wishes,<br><strong>Promovo Creative Marketing</strong></p></td></tr><tr><td style="background:#f4f6f1;padding:22px 32px;font-size:12px;line-height:1.8;color:#596b5e"><a style="color:#214b3b" href="'+esc(portal)+'">Sign in to SiteAdmin</a> &nbsp;·&nbsp; <a style="color:#214b3b" href="mailto:'+support+'">Account support</a> &nbsp;·&nbsp; <a style="color:#214b3b" href="'+esc(privacy)+'">Privacy policy</a><br>Account service email, not a marketing subscription. Never share your password or this link.</td></tr></table></td></tr></table></body></html>';
 return {subject:invite?'Welcome to SiteAdmin – set up your account':'SiteAdmin – reset your password',htmlContent:html,textContent:title+'\n\n'+intro+'\n\n'+action+': '+link+'\n\n'+timing+' Request a new secure link from '+fresh+' if needed. If unexpected, ignore this email.\n\nAccount support: '+support+'\nPrivacy: '+privacy+'\n\nPromovo Creative Marketing'};
}
async function sendAccountEmail(env,address,type,t,role){
 if(!accountMailReady(env)||!validEmailToken(t))return 'unconfigured';
 const link=accountUrl(role)+(type==='invite'?'/accept-invite':'/reset-password')+'?token_hash='+encodeURIComponent(t);
 const content=accountEmail(type,link,role);
 let delivery='uncertain';
 try{const r=await fetch('https://api.brevo.com/v3/smtp/email',{method:'POST',headers:{'api-key':env.SITEADMIN_BREVO_API_KEY,'Content-Type':'application/json',accept:'application/json'},body:JSON.stringify({...content,sender:{email:'info@promovo.co.uk',name:'Promovo | SiteAdmin'},replyTo:{email:'info@promovo.co.uk',name:'Promovo support'},to:[{email:address,contactPixelTrackingConsent:false}],tags:['siteadmin-account-'+type]}),redirect:'manual',signal:AbortSignal.timeout(10000)});const b=await r.json().catch(()=>null);delivery=r.ok&&b?.messageId?'accepted':r.status>=400&&r.status<500?'rejected':'uncertain'}catch{}
 if(role==='client')await sendSecurityAlert(env,address,type==='invite'?'activation-requested':'reset-requested',delivery);
 return delivery;
}
async function requestAccountEmail(env,address,role){
 if(!accountMailReady(env)||!env.SITEADMIN_ACCOUNT_EMAIL_SECRET)return 'unconfigured';
 try{const r=await fetch(env.SITEADMIN_SUPABASE_URL+'/functions/v1/'+'siteadmin-account-email',{method:'POST',headers:{apikey:env.SITEADMIN_SUPABASE_KEY,'x-siteadmin-bridge':env.SITEADMIN_ACCOUNT_EMAIL_SECRET,'Content-Type':'application/json'},body:JSON.stringify({email:address,role}),redirect:'manual',signal:AbortSignal.timeout(10000)});const a=await r.json().catch(()=>null);if(!r.ok)return 'unavailable';if(!validEmailToken(a?.token_hash)||!['invite','recovery'].includes(a?.type))return 'not-eligible';return sendAccountEmail(env,address,a.type,a.token_hash,role)}catch{return 'unavailable'}
}
async function accountAddressAllowed(db,secret,address){
 const now=Date.now(),window=Math.floor(now/900000),bucket=hex(await crypto.subtle.sign('HMAC',await key(secret),encoder.encode('account-email:'+address.toLowerCase()+':'+window)));
 const r=await db.prepare('INSERT INTO login_limits(bucket,attempts,expires) VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET attempts=attempts+1 RETURNING attempts').bind(bucket,(window+1)*900000).first();
 return Number(r?.attempts||99)<=2;
}

function centralLoginForm(env,legacyHTML,allowLegacy=true){
 if(!centralConfigured(env))return legacyHTML;
 const legacy=legacyHTML.match(/<form method="post" action="[^"]+\/login">[\s\S]*?<\/form>/);
 if(!legacy)return legacyHTML;
 const account='<div class="eyebrow" style="margin-top:18px">Individual account</div><form method="post" action="'+base+'/account-login"><label for="account_email">Email address</label><input id="account_email" name="email" type="email" autocomplete="username" required maxlength="254"><label for="account_password">Password</label><input id="account_password" name="password" type="password" autocomplete="current-password" required maxlength="256"><label style="display:flex;align-items:center;gap:8px;font-weight:normal"><input style="width:auto" type="checkbox" data-show-password> Show password</label><script src="'+base+'/account-ui.js" defer></script><button type="submit">Sign in securely</button></form><p style="margin:14px 0"><a href="'+base+'/forgot-password">Forgot your password?</a></p><p class="muted" style="margin-top:12px">'+(portalMode==='agency'?'Use your existing Promovo account.':'Sign in with your registered email address and password.')+'</p>'+(portalMode==='client'?'<div style="border-top:1px solid #dee5d8;margin-top:22px;padding-top:20px"><h2 style="font-size:20px;margin:0 0 8px">New to SiteAdmin?</h2><p>Set up your individual client account using your authorised email address.</p><a class="btn alt" style="display:block;text-align:center" href="'+base+'/create-account">Create an account</a></div>':'')+(allowLegacy?'<details style="margin-top:18px;padding-top:16px;border-top:1px solid #dee5d8"><summary style="cursor:pointer;font-weight:600">Use original portal password instead</summary>'+legacy[0]+'</details>':'');
 return (portalMode==='client'?legacyHTML.replace('<h1>Welcome back</h1>','<h1>Welcome to SiteAdmin</h1>').replace('Sign in to view website reports and request updates.','Your private website and digital marketing workspace.'):legacyHTML).replace(legacy[0],()=>account+accountFooter);
}
function centralAccountPage(identity,page,message=''){
 return accountScreen(page,'My account','Manage your own sign-in details and account security.','<div style="padding:16px;background:#f1f5ee;border-radius:8px"><strong>'+esc(identity.email)+'</strong><p class="muted" style="margin:6px 0 0">Email address · '+esc(identity.role==='agency'?'Promovo administrator':'Client account')+'</p><p class="muted">To change your sign-in email, contact Promovo so we can verify the new address.</p></div>'+accountError(message)+'<h2 style="margin-top:24px">Change password</h2><form method="post" action="'+base+'/account-password"><label for="current">Current password</label><input id="current" name="current" type="password" autocomplete="current-password" required maxlength="256">'+passwordFields()+'<button type="submit">Save new password</button></form><p class="muted">Changing your password signs you out. Sign in again using your new password.</p><p><a href="'+base+'/forgot-password">Forgot your current password?</a></p><h2 style="margin-top:24px">Session</h2><form method="post" action="'+base+'/logout"><button class="btn alt">Sign out</button></form><p><a href="'+base+'">Back to dashboard</a></p>');
}


// Owner-only access manager. Client access is a workspace membership, never an
// internal agency role or a direct database permission. Email is always separate.
async function caCall(env,access,payload){
 try{
  const r=await fetch(env.SITEADMIN_SUPABASE_URL+'/functions/v1/'+'siteadmin-farnham-access-management',{method:'POST',headers:{apikey:env.SITEADMIN_SUPABASE_KEY,Authorization:'Bearer '+access,'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(payload),redirect:'manual',signal:AbortSignal.timeout(20000)});
  const b=await r.json().catch(()=>null);
  if(!r.ok||b?.ok!==true)return {ok:false,status:r.status,error:typeof b?.error==='string'?b.error:'Access service unavailable. No change confirmed.'};
  return b;
 }catch{return {ok:false,status:503,error:'Access service unavailable. Check the account list before retrying.'}}
}
const caDate=value=>{if(!value)return 'Not recorded';const date=new Date(value);return Number.isNaN(date.getTime())?'Not recorded':new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeStyle:'short',timeZone:'Europe/London'}).format(date)};
function caRow(user){
 const status=!user.active?'Access removed':user.verified?'Email verified':'Awaiting activation';
 const type=user.active?'revoke':'restore',label=user.active?'Remove access':'Restore access';
 const confirm=(user.active?'I confirm removal from this workspace.':'I confirm restoration of access to this workspace.');
 const form=(action,button,caption)=>'<form method="post" action="'+base+'/client-access" style="margin:10px 0"><input type="hidden" name="action" value="'+esc(action)+'"><input type="hidden" name="id" value="'+esc(user.id)+'"><label style="display:flex;align-items:flex-start;gap:8px;font-weight:normal"><input type="checkbox" name="confirm" value="yes" required style="width:auto;margin-top:3px"> '+esc(caption)+'</label><button class="btn alt" type="submit" style="margin-top:8px">'+esc(button)+'</button></form>';
 return '<div class="card" style="min-width:0;padding:20px"><div style="display:flex;gap:12px;justify-content:space-between;align-items:flex-start;flex-wrap:wrap"><h3 style="overflow-wrap:anywhere;margin:0">'+esc(user.email)+'</h3><span class="ws-status">'+esc(status)+'</span></div><p class="muted">Client only · Account last sign-in (any workspace): '+esc(caDate(user.last_sign_in))+'</p><details><summary style="cursor:pointer;font-weight:600">Manage this account</summary>'+form(type,label,confirm)+(user.active?form('send',user.verified?'Send password reset link':'Send setup link','I confirm an account email may be sent to this address.'):'')+'</details></div>';
}
function caPage(page,users,message='',status=200){
 const active=users.filter(u=>u.active).length,waiting=users.filter(u=>u.active&&!u.verified).length,removed=users.length-active;
 const header='<div class="ws-growth-summary"><div class="card"><p class="muted">Authorised</p><div class="metric">'+active+'</div></div><div class="card"><p class="muted">Awaiting activation</p><div class="metric">'+waiting+'</div></div><div class="card"><p class="muted">Access removed</p><div class="metric">'+removed+'</div></div></div>';
 const add='<div class="card" style="margin:18px 0"><h2>Authorise a client email</h2><p>Grant access to this Farnham workspace only. This does not send an email. The client can request their own secure password setup link, or you can send one separately below.</p><form method="post" action="'+base+'/client-access"><input type="hidden" name="action" value="authorize"><label for="client_access_email">Email address</label><input id="client_access_email" name="email" type="email" maxlength="254" autocomplete="email" required><label style="display:flex;align-items:flex-start;gap:8px;font-weight:normal"><input type="checkbox" name="confirm" value="yes" required style="width:auto;margin-top:3px"> I confirm this email should have client access to Farnham.</label><button type="submit">Authorise email address</button></form></div>';
 const note='<div class="ws-fast-note"><strong>Client access only.</strong> Removing an address blocks its individual login to this workspace immediately. It does not delete the account or revoke other workspaces. The old shared portal password is a separate access method; retire it after individual-account testing.</div>';
 const contents=(message?'<div class="'+(status>=400?'err':'notice')+'" role="status" style="margin-bottom:16px">'+esc(message)+'</div>':'')+header+add+'<h2>Client accounts</h2><div class="ws-wide-stack">'+(users.length?users.map(caRow).join(''):'<div class="card">No authorised client accounts.</div>')+'</div>'+note+'<div class="card" style="margin-top:18px"><h2>Test as a client</h2><p>Authorise one of your own test mailboxes and open the client account-creation link in a private browser window. Do not use the Promovo owner login for a client test.</p><a class="btn alt" href="'+web+'site'+'admin/create-account" target="_blank" rel="noopener noreferrer">Open client account setup</a></div>';
 return response(status,wsLayout(page,'client-access','Manage client access',contents,'agency','<div class="ws-top-actions"><a class="btn alt" href="'+base+'?view=settings">Connections &amp; settings</a><a class="btn alt" href="'+base+'/account">My account</a></div>'));
}
async function caHandle(req,env,page,identity,access,secret,url){
 if(portalMode!=='agency')return response(403,'Forbidden');
 if(identity?.role!=='agency')return response(403,accountScreen(page,'Individual owner sign-in required','Only the verified Promovo owner account can manage client access. The original portal password cannot grant or revoke accounts.','<form method="post" action="'+base+'/logout"><button>Sign out and use your individual account</button></form><p><a href="'+base+'">Back to management</a></p>'));
 if(req.method!=='GET'&&req.method!=='POST')return response(405,'Method not allowed');
 if(req.method==='POST'&&req.headers.get('origin')!==url.origin)return response(403,'Invalid request origin');
 let message='',status=200;
 if(req.method==='POST'){
  if(!await wsLoginAllowed(req,env.WORKSPACE_DB,secret))return response(429,'Too many access changes. Please try later.');
  const f=await body(req),action=f.get('action'),id=f.get('id'),address=(f.get('email')||'').trim().toLowerCase();
  if(f.get('confirm')!=='yes'){message='Confirm the access action before proceeding.';status=400}
  else if(action==='send'){
   const list=await caCall(env,access,{action:'list'});const user=list.ok&&Array.isArray(list.users)?list.users.find(u=>u.id===id&&u.active):null;
   if(!user){message='Only an authorised client address can receive an account link.';status=403}
   else if(!await accountAddressAllowed(env.WORKSPACE_DB,secret,user.email)){message='Too many account-link requests for this address. Wait before retrying.';status=429}
   else{const mail=await requestAccountEmail(env,user.email,'client');const outcomes={accepted:'Email provider accepted the secure link. Delivery is not yet confirmed.',rejected:'Email provider rejected the request. Check sender configuration before retrying.',uncertain:'Email delivery outcome is uncertain. Check email-provider logs before retrying.','not-eligible':'This account is no longer eligible. Check the access list.',unconfigured:'Account email is not configured.',unavailable:'Account email service unavailable. No delivery confirmed.'};message=outcomes[mail]||'No email delivery confirmed.';status=mail==='accepted'?200:503}
  }else if(['authorize','revoke','restore'].includes(action)){
   const result=await caCall(env,access,{action,confirm:true,...(action==='authorize'?{email:address}:{id})});
   if(result.ok){message=action==='revoke'?'Individual access removed. Other workspaces and account history are unchanged.':action==='restore'?'Individual client access restored. No email sent.':'Email authorised for this workspace. No email sent.'}
   else{message=result.error;status=result.status>=400?result.status:503}
  }else{message='Unknown account action.';status=400}
 }
 const list=await caCall(env,access,{action:'list'});
 if(!list.ok||!Array.isArray(list.users))return response(503,wsLayout(page,'client-access','Manage client access','<div class="card"><h2>Access list unavailable</h2><p>'+esc(message?message+' '+(list.error||''):(list.error||'Please try later.'))+'</p><a class="btn alt" href="'+base+'?view=client-access">Reload access list</a></div>','agency'));
 return caPage(page,list.users,message,status);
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
 // Once individual client accounts are enabled, never accept the shared client password or its existing cookies.
 const legacyClientAllowed=env.SITEADMIN_CENTRAL_CLIENTS_ENABLED!=='1';
 const role=access?(identity?.role||''):portalMode!=='client'&&agencyReady&&await authenticated(req,agencySecret)?'agency':legacyClientAllowed&&portalMode!=='agency'&&await authenticated(req,secret)?'client':'';
 const legacySignIn=(err='')=>portalMode==='agency'?login(err).replace('Welcome back','Promovo management').replace('Sign in to view website reports and request updates.','Private agency access. Manage client requests, review progress and record communications.').replace('Portal password','Management password'):portalMode==='client'?login(err):login(err).replace('</form>',(agencyReady?'<p class="muted">Use your client password or separate Promovo management password.</p>':'')+'</form>');
 const signIn=(err='')=>portalMode==='client'&&!legacyClientAllowed&&!centralConfigured(env)?accountScreen(page,'Secure sign-in temporarily unavailable','Individual account sign-in is not configured. Please contact Promovo.',accountError(err)):centralLoginForm(env,legacySignIn(err),portalMode==='agency'?agencyReady:legacyClientAllowed);
 let report={};try{const parsed=JSON.parse(env.PORTAL_REPORT_JSON||'{}');if(parsed&&typeof parsed==='object'&&!Array.isArray(parsed))report=parsed}catch{}
 const projectUrl=typeof env.PROJECT_DOCUMENT_URL==='string'&&env.PROJECT_DOCUMENT_URL.startsWith('https://docs.google.com/')?env.PROJECT_DOCUMENT_URL:'';
 /* PORTAL_VIEWS */
 try{
  if(req.method==='GET'&&path==='/robots.txt')return response(200,'User-agent: *\nDisallow: /\n',{'Content-Type':'text/plain; charset=utf-8'});
  if(!configured)return response(503,page('Portal locked','<main class="login"><div class="loginbox">'+brand+'<h1>Secure access not activated</h1><p>The website administrator needs to configure portal access. No private information is available.</p><p><a href="'+web+'">Return to website</a></p></div></main>'));
  if(portalMode==='agency'&&((!agencyReady&&!centralConfigured(env))||!env.WORKSPACE_DB))return response(503,page('Management locked','<main class="login"><div class="loginbox">'+brand+'<h1>Management access not configured</h1><p>Contact the website administrator.</p></div></main>'));
  if(req.method==='GET'&&path==='/')return redirect(base);
  if(req.method==='GET'&&path===base+'/account-privacy')return response(200,accountScreen(page,'Account privacy & security','How we use account information in your private SiteAdmin workspace.','<h2>What we use</h2><p>Your business email address, account permissions, authentication events and business workspace activity are used to provide access, support and maintain security. Promovo receives security notifications when an authorised client requests an account link, activates an account or successfully resets or changes a password. These notifications never contain passwords or secure account links. Passwords are handled by our authentication provider; Promovo does not receive your chosen password by email.</p><h2>Service providers</h2><p>SiteAdmin uses Cloudflare for hosting and workspace records, Supabase for account authentication, and Brevo for account emails. Access is restricted by your individual account and workspace permissions.</p><h2>Your choices</h2><p>Account emails are service communications, separate from optional marketing. To request access, correction, deletion or assistance with your business account, contact info@promovo.co.uk. Sign out when using a shared device. Never include patient, diagnostic or clinical information in this workspace.</p><p><a href="'+web+'privacy-policy/">Clinic website privacy policy</a></p><p><a href="'+base+'">Return to SiteAdmin</a></p>'));
  if(path===base+'/internal-workspace-email')return deliverWorkspaceLink(req,env,secret);
  if(path===base+'/internal-security-alert')return receiveAislingSecurityAlert(req,env,secret);
  if(req.method==='GET'&&path===base+'/account-ui.js')return response(200,accountScript,{'Content-Type':'application/javascript; charset=utf-8'});
  if((path===base+'/forgot-password'||(portalMode==='client'&&path===base+'/create-account'))&&centralConfigured(env)&&env.WORKSPACE_DB){
   const creating=path===base+'/create-account';
   const form=(err='')=>accountScreen(page,creating?'Create your account':'Forgot your password?',creating?'Enter the email address authorised by Promovo for your client workspace. We will email you a secure link to verify your address and choose a password.':'Enter your registered email address. If your account is eligible, we will send a secure link to reset your password.',accountError(err)+'<p><strong>Your secure link will expire after 60 minutes.</strong> Request it when you are ready to choose your password.</p><form method="post" action="'+base+(creating?'/create-account':'/forgot-password')+'"><label for="recovery_email">Email address</label><input id="recovery_email" name="email" type="email" autocomplete="email" required maxlength="254"><button type="submit">Send secure link</button></form><p><a href="'+base+'">Back to sign in</a></p>'+(portalMode==='client'&&!creating?'<p>First time here? <a href="'+base+'/create-account">Create an account</a></p>':''));
   if(req.method==='GET')return response(200,form());
   if(req.method!=='POST'||req.headers.get('origin')!==url.origin)return response(403,'Invalid request origin');
   if(!accountMailReady(env)||!env.SITEADMIN_ACCOUNT_EMAIL_SECRET)return response(503,form('Account email is temporarily unavailable. Please contact Promovo.'));
   if(!await wsLoginAllowed(req,env.WORKSPACE_DB,secret))return response(429,form('Too many requests. Please try again later.'));
   const f=await body(req),address=(f.get('email')||'').trim().toLowerCase();
   if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)||address.length>254)return response(400,form('Enter a valid email address.'));
   if(await accountAddressAllowed(env.WORKSPACE_DB,secret,address))await requestAccountEmail(env,address,portalMode==='agency'?'agency':'client');
   return response(200,accountScreen(page,'Check your inbox',creating?'If your email address has been authorised for access to this SiteAdmin workspace, you will receive an email with a secure link to create your account.':'If your email address has been authorised for access to this SiteAdmin workspace, you will receive an email with a secure link to reset your password.','<p><strong>Your secure link expires 60 minutes after it is sent.</strong> Open the link and press Continue before it expires. Once verified, you have 10 minutes to save your password.</p><p>Please check your inbox and junk folder. If your link has expired, <a href="'+base+(creating?'/create-account':'/forgot-password')+'">request a new secure link</a>. If you have not received an email, contact Promovo to check your access.</p><a class="btn" href="'+base+'">Return to sign in</a>'));
  }
  if((path===base+'/accept-invite'&&portalMode==='client'||path===base+'/reset-password')&&centralConfigured(env)&&env.WORKSPACE_DB){
   const invite=path===base+'/accept-invite',type=invite?'invite':'recovery';
   const view=(t='',error='')=>accountScreen(page,invite?'Welcome to your workspace':'Reset your password',invite?'Activate your account using your secure invitation.':'Confirm your secure link to choose a new password.',accountError(error)+(validEmailToken(t)?'<p><strong>This secure link expires 60 minutes after it is sent.</strong> Press Continue before it expires. Once verified, you have 10 minutes to choose and save your password.</p><form method="post" action="'+base+(invite?'/accept-invite':'/reset-password')+'"><input type="hidden" name="token_hash" value="'+esc(t)+'"><button type="submit">'+(invite?'Continue to account setup':'Continue to reset password')+'</button></form>':'<p>This link is incomplete, expired or has already been used.</p><a class="btn" href="'+base+(invite?'/create-account':'/forgot-password')+'">Request a new link</a>')+'<p><a href="'+base+'">Back to sign in</a></p>');
   // no-referrer makes a browser's form POST Origin null. strict-origin preserves
   // the origin check without revealing the invitation token in a Referer header.
   if(req.method==='GET')return response(200,view(url.searchParams.get('token_hash')||''),{'Referrer-Policy':'strict-origin'});
   if(req.method!=='POST'||req.headers.get('origin')!==url.origin)return response(403,'Invalid request origin');
   if(!await wsLoginAllowed(req,env.WORKSPACE_DB,secret))return response(429,view('','Too many attempts. Please try again later.'));
   const f=await body(req),t=f.get('token_hash');
   if(!validEmailToken(t))return response(400,view('','Invalid link.'));
   let session=null;try{session=await centralFetch(env,'/auth/v1/verify',null,'POST',{token_hash:t,type})}catch{}
   const verified=await centralIdentity(env,session?.access_token);
   if(!verified)return response(401,view('','This link is expired, used, or not authorised for this workspace.'));
   const hash=await setupHash(session.access_token),expires=Date.now()+Math.min(600,Number(session.expires_in)||600)*1000;
   await env.WORKSPACE_DB.batch([env.WORKSPACE_DB.prepare('DELETE FROM account_setup_sessions WHERE expires<=?').bind(Date.now()),env.WORKSPACE_DB.prepare('INSERT INTO account_setup_sessions(token_hash,expires,user_id,consumed,setup_kind) VALUES(?,?,?,0,?)').bind(hash,expires,verified.id,type)]);
   const h=new Headers(headers);h.set('Location',base+'/choose-password');h.set('Referrer-Policy','strict-origin');h.append('Set-Cookie',setupCookie(session.access_token,Math.min(600,Number(session.expires_in)||600)));h.append('Set-Cookie',centralCookie('',0));h.append('Set-Cookie',cookie(''));return new Response('',{status:303,headers:h});
  }
  if(path===base+'/choose-password'&&centralConfigured(env)&&env.WORKSPACE_DB){
   const setup=setupRead(req),verified=setup?await centralIdentity(env,setup):null;
   const hash=verified?await setupHash(setup):'',record=verified?await env.WORKSPACE_DB.prepare('SELECT user_id,expires,consumed,setup_kind FROM account_setup_sessions WHERE token_hash=?').bind(hash).first():null;
   if(!verified||!record||record.user_id!==verified.id||record.expires<=Date.now()||record.consumed!==0)return response(401,accountScreen(page,'Link expired','Please request another secure link to continue.','<a class="btn" href="'+base+'/forgot-password">Request a new link</a>'));
   const form=(err='')=>accountScreen(page,'Choose your password','Your email address has been verified. Please choose and save your password within 10 minutes of verification to access the workspace.','<p style="padding:12px;background:#f1f5ee;border-radius:8px"><strong>'+esc(verified.email)+'</strong></p>'+accountError(err)+'<form method="post" action="'+base+'/choose-password">'+passwordFields()+'<button type="submit">Save password &amp; continue</button></form>');
   if(req.method==='GET')return response(200,form(),{'Referrer-Policy':'strict-origin'});
   if(req.method!=='POST'||req.headers.get('origin')!==url.origin)return response(403,'Invalid request origin');
   if(!await wsLoginAllowed(req,env.WORKSPACE_DB,secret))return response(429,form('Too many attempts. Please try again later.'));
   const f=await body(req),pw=f.get('new_password')||'';
   if(!acceptablePassword(pw)||pw!==f.get('repeat_password'))return response(400,form('Choose a unique password of at least 8 characters and make sure both entries match.'));
   const claim=await env.WORKSPACE_DB.prepare('UPDATE account_setup_sessions SET consumed=1 WHERE token_hash=? AND consumed=0 AND expires>?').bind(hash,Date.now()).run();if(claim.meta?.changes!==1)return response(409,form('This setup session is no longer valid. Request a fresh link.'));
   let updated=null;try{updated=await centralFetch(env,'/auth/v1/user',setup,'PUT',{password:pw})}catch{}
   if(updated?.id!==verified.id)return response(400,accountScreen(page,'Password not saved','The authentication service did not confirm the change. Request a fresh link to try again.','<a class="btn" href="'+base+'/forgot-password">Request a fresh link</a>'));
   await env.WORKSPACE_DB.prepare('DELETE FROM account_setup_sessions WHERE token_hash=?').bind(hash).run();
   if(verified.role==='client')await sendSecurityAlert(env,verified.email,record.setup_kind==='invite'?'activated':record.setup_kind==='recovery'?'reset-completed':'setup-completed');
   try{await centralFetch(env,'/auth/v1/logout?scope=global',setup,'POST')}catch{}
   const h=new Headers(headers);h.set('Location',base+'?password-saved=1');h.append('Set-Cookie',setupCookie('',0));h.append('Set-Cookie',centralCookie('',0));h.append('Set-Cookie',cookie(''));return new Response('',{status:303,headers:h});
  }
  if((path===base&&url.searchParams.get('view')==='client-access')||path===base+'/client-access')return caHandle(req,env,page,identity,access,secret,url);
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
   const sent=await sendAccountEmail(env,'eva@promovo.co.uk','invite',t,'client');
   const message=sent==='accepted'?'Brevo accepted the branded invitation. Check the Eva inbox.':sent==='rejected'?'Brevo rejected the invitation. Check sender verification and API key permissions.':'Delivery outcome uncertain. Check Brevo logs before retrying.';
   return response(200,view(message));
  }
  if(req.method==='GET'&&path===base+'/account')return identity?response(200,centralAccountPage(identity,page)):redirect(base);
  if(req.method==='GET'&&path===base+'/seo-audit.csv'){if(!role)return redirect(base);return response(200,auditCSV(),{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="farnham-seo-audit.csv"'})}
  if(env.WORKSPACE_DB){
   if(role){const handled=await wsHandle(req,env,report,projectUrl,page,role);if(handled){if(identity&&req.method==='GET'&&path===base&&handled.headers.get('content-type')?.includes('text/html')){const html=await handled.text();return new Response(html.replace('<div class="ws-top-actions">','<div class="ws-top-actions"><a class="btn alt" href="'+base+'/account">My account</a>').replace('<div class="end"><form','<div class="end"><p><a href="'+base+'/account" style="color:inherit">My account</a></p><form'),{status:handled.status,headers:handled.headers})}return handled}}
   else if(path.startsWith(base+'/image/'))return redirect(base);
  }
  if(req.method==='GET'&&path===base){
   if(!role&&url.searchParams.get('connection-check')==='1'&&centralConfigured(env)){
    let available=false;try{const r=await fetch(env.SITEADMIN_SUPABASE_URL+'/auth/v1/health',{headers:{apikey:env.SITEADMIN_SUPABASE_KEY,Accept:'application/json'},redirect:'manual',signal:AbortSignal.timeout(5000)});available=r.ok}catch{}
    return response(available?200:503,signIn(available?'Authentication connection available. Sign in with your individual account.':'Authentication connection unavailable (reference AUTH-CONNECTION).'));
   }
   return response(200,role?dashboard():signIn(url.searchParams.get('password-saved')==='1'?'Your password has been saved. Sign in below with your email and new password.':''));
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
    if(!current||current.length>256||!acceptablePassword(next)||next!==b.get('repeat_password'))return response(400,centralAccountPage(identity,page,'Check your current password and choose a unique new password of at least 8 characters. Both entries must match.'));
    const verified=await centralFetch(env,'/auth/v1/token?grant_type=password',null,'POST',{email:identity.email,password:current});
    const check=await centralIdentity(env,verified?.access_token);
    if(check?.id!==identity.id)return response(401,centralAccountPage(identity,page,'Your current password could not be verified. Try again or request a reset link.'));
    const changed=await centralFetch(env,'/auth/v1/user',verified.access_token,'PUT',{password:next});
    if(!changed?.id||changed.id!==identity.id)return response(400,centralAccountPage(identity,page,'The new password could not be saved. Try a different, longer password.'));
    if(identity.role==='client')await sendSecurityAlert(env,identity.email,'password-changed');
    try{await centralFetch(env,'/auth/v1/logout?scope=global',verified.access_token,'POST')}catch{}
    const h=new Headers(headers);h.set('Location',base+'?password-saved=1');h.append('Set-Cookie',centralCookie('',0));h.append('Set-Cookie',setupCookie('',0));h.append('Set-Cookie',cookie(''));return new Response('',{status:303,headers:h});
   }
   if(path===base+'/login'){
    if(portalMode==='client'&&!legacyClientAllowed)return response(403,signIn('The original shared password has been retired. Sign in with your authorised email address and individual password.'));
    if(!(env.WORKSPACE_DB?await wsLoginAllowed(req,env.WORKSPACE_DB,secret):limit(req)))return response(429,signIn('Too many sign-in attempts. Please try again later.'));
    const b=await body(req);const submitted=b.get('password')||'';const agency=portalMode!=='client'&&agencyReady&&await equal(submitted,agencyPassword);const client=legacyClientAllowed&&portalMode!=='agency'&&await equal(submitted,password);if(!agency&&!client)return response(401,signIn('The password is incorrect.'));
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
