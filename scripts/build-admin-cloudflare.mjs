import {readFile,writeFile,mkdir,rm} from 'node:fs/promises';
import {webcrypto} from 'node:crypto';
import assert from 'node:assert/strict';
import {audit} from '../portal/reporting.mjs';
const server=await readFile('portal/server.mjs','utf8');
const reporting=await readFile('portal/reporting.mjs','utf8');
const worker=await readFile('portal/cloudflare-worker.mjs','utf8');
const workspace=await readFile('portal/workspace.mjs','utf8');
const mainSite=process.argv.includes('--main-site');
const {inventory,pageGroups}=await import('./page-directory.mjs');
const basePaths=[...pageGroups.flatMap(([,pages])=>pages.map(([p])=>p)),'/sitemap'];
const noindex=['/adult-pre-booking','/child-pre-booking'];
const pageInventory=mainSite?JSON.parse(await readFile('portal/generated-page-inventory.json','utf8')):inventory(basePaths,{},noindex);
const a=audit({published:mainSite});
if(mainSite)assert.equal(a.pages.length,pageInventory.filter(p=>p.indexable).length,'SEO snapshot must cover all indexable published routes');
else assert(a.pages.length>0,'Source SEO snapshot must not be empty');
const pageInventoryCode='const wsPageInventory='+JSON.stringify(pageInventory.map(p=>{const auditPage=a.pages.find(x=>x.path.replace(/\/$/,'')===p.path.replace(/\/$/,''));return {...p,title:p.title||auditPage?.title||'',description:p.description||auditPage?.desc||'',score:auditPage?.score??null};}))+';\n';
const viewStart=server.indexOf('const style='),viewEnd=server.indexOf('const server=http.createServer');
assert(viewStart>=0&&viewEnd>viewStart);
const views=server.slice(viewStart,viewEnd).replace('Website review stage','Website live').replace('View website preview','View live website').replace('Connect after launch','Connection needed').replace('Website preview','Live website').replace('Review the current redesign before launch.','Visit the published website.');
const auditStart=reporting.indexOf('const read='),auditEnd=reporting.indexOf('const card=',auditStart);
assert(auditStart>=0&&auditEnd>auditStart);
const reportCode=reporting.slice(0,auditStart).replace(/^import .+;\r?\n/gm,'')+'export function audit(){return '+JSON.stringify(a)+';}\n'+reporting.slice(auditEnd);
assert(worker.includes('/* PORTAL_VIEWS */'));
const rawModule=reportCode+'\n'+pageInventoryCode+workspace+'\n'+(mainSite?worker.replace("['farnham-siteadmin.pages.dev','admin.autismassessmentsfarnham.co.uk']","['www.autismassessmentsfarnham.co.uk']"):worker).replace('/* PORTAL_VIEWS */',()=>views);
const moduleCode=mainSite?rawModule.replace("const portalMode='shared';","const portalMode='client';"):rawModule;
// Dedicated generated module keeps all navigation and form endpoints within the agency area.
// Restore the public-review URL guard after the path substitution.
const managementCode=rawModule.replace("const portalMode='shared';","const portalMode='agency';").replaceAll('/siteadmin','/promovo-admin').replaceAll('__Host-portal_session','__Host-promovo_session');
globalThis.crypto??=webcrypto;
const {default:app}=await import('data:text/javascript;base64,'+Buffer.from(moduleCode).toString('base64'));
const managementApp=mainSite?(await import('data:text/javascript;base64,'+Buffer.from(managementCode).toString('base64'))).default:null;
const appFor=path=>path.startsWith('/promovo-admin')?managementApp:app;
const origin=mainSite?'https://www.autismassessmentsfarnham.co.uk':'https://farnham-siteadmin.pages.dev';
const env={ADMIN_PASSWORD:'test-only-placeholder-not-real',SESSION_SECRET:'test-only-session-key-not-for-deployment-123456'};
const get=(path,config=env,headers={})=>appFor(path).fetch(new Request(origin+path,{headers}),config);
const post=(path,fields,headers={})=>app.fetch(new Request(origin+path,{method:'POST',headers:{origin,...headers},body:new URLSearchParams(fields)}),env);
assert.equal((await get('/siteadmin',{})).status,503);
const login=await get('/siteadmin');assert.equal(login.status,200);assert((await login.text()).includes('Welcome back'));
assert.equal((await get('/siteadmin/seo-audit.csv')).status,303);
assert.equal((await post('/siteadmin/login',{password:'bad'})).status,401);
assert.equal((await post('/siteadmin/login',{password:env.ADMIN_PASSWORD},{origin:'https://example.com'})).status,403);
const signed=await post('/siteadmin/login',{password:env.ADMIN_PASSWORD});assert.equal(signed.status,303);
const set=signed.headers.get('set-cookie');assert(set.includes('HttpOnly')&&set.includes('Secure')&&set.includes('SameSite=Strict'));
const cookie=set.split(';')[0];
const dashboard=await get('/siteadmin',env,{cookie});assert.equal(dashboard.status,200);assert((await dashboard.text()).includes('Your website dashboard'));
const csv=await get('/siteadmin/seo-audit.csv',env,{cookie});assert.equal(csv.status,200);assert((await csv.text()).includes('Checklist score'));
const draft=await post('/siteadmin/request',{type:'SEO',details:'Synthetic build test'},{cookie});assert.equal(draft.status,200);assert((await draft.text()).includes('Nothing has been sent or stored.'));
if(mainSite){
 const mock={prepare(sql){return {bind(){return this},async all(){return {results:[]}},async first(){return sql.includes('COUNT(*)')?{total:0,open:0,done:0}:null}}}};
 const bound={...env,WORKSPACE_DB:mock,PORTAL_REPORT_JSON:JSON.stringify({ads:{period:'Synthetic test period',source:'Synthetic build only',impressions:100,clicks:10}})};
 const overview=await get('/siteadmin',bound,{cookie});assert.equal(overview.status,200);const html=await overview.text();assert(html.includes('Welcome to your digital marketing dashboard')&&html.includes('Paid search activity'));
 const library=await get('/siteadmin?view=website',bound,{cookie});assert.equal(library.status,200);assert((await library.text()).includes('Request replacement'));
 const reqForm=await get('/siteadmin?view=requests&new=1',bound,{cookie});assert.equal(reqForm.status,200);assert((await reqForm.text()).includes('Submit &amp; save request'));
 const blocked=await get('/siteadmin/image/FAR-AAAAAAAAAAAAAAAA',bound);assert.equal(blocked.status,303);
 const testAgency='synthetic-management-password-not-for-deployment';
 const agencyConfig={...bound,PROMOVO_ADMIN_PASSWORD:testAgency};
 const syntheticPost=(path,fields,config,headers={})=>appFor(path).fetch(new Request(origin+path,{method:'POST',headers:{origin,...headers},body:new URLSearchParams(fields)}),config);
 const loginMock={prepare(sql){return {bind(){return this}}},async batch(){return [{},{results:[{attempts:1}]}]}};
 const adminEnv={...env,PROMOVO_ADMIN_PASSWORD:testAgency,WORKSPACE_DB:loginMock};
 const signedAgency=await syntheticPost('/promovo-admin/login',{password:testAgency},adminEnv);
 assert.equal(signedAgency.status,303);
 const agencyCookie=signedAgency.headers.get('set-cookie').split(';')[0];
 const centralEnv={...agencyConfig,SITEADMIN_SUPABASE_URL:'https://ttmijeznufwdwuienrsz.supabase.co',SITEADMIN_SUPABASE_KEY:'sb_publishable_synthetic',SITEADMIN_CLIENT_ID:'3106798e-b660-48f6-b880-eeaa5debe0f9',SITEADMIN_CENTRAL_CLIENTS_ENABLED:'0'};
 const testAccess='synthetic.test.token';let membershipRole='agency',memberActive=true,profileActive=true;
 let accessRows=[{id:'11111111-1111-4111-8111-111111111111',email:'client-test@example.com',active:true,verified:false,last_sign_in:null}];let accessWrites=0;
 const originalFetch=globalThis.fetch;
 try{
  globalThis.fetch=async(input,options)=>{const u=new URL(input);if(u.hostname!=='ttmijeznufwdwuienrsz.supabase.co')throw Error('Unexpected external request during account test');
   if(u.pathname==='/auth/v1/token')return Response.json({access_token:testAccess,expires_in:3600});
   if(u.pathname==='/auth/v1/user')return Response.json({id:'26fa2926-1ac5-41fa-b690-b6f85c892395',email:'synthetic@example.com',email_confirmed_at:'2026-01-01',is_anonymous:false});
   if(u.pathname==='/rest/v1/siteadmin_memberships')return Response.json(memberActive?[{access_role:membershipRole,active:true}]:[]);
   if(u.pathname==='/rest/v1/profiles')return Response.json([{role:'owner',active:profileActive}]);
   if(u.pathname==='/functions/v1/siteadmin-farnham-access-management'){
    assert.equal(options.headers.Authorization,'Bearer '+testAccess);const b=JSON.parse(options.body);
    if(b.action==='list')return Response.json({ok:true,users:accessRows});
    accessWrites++;assert.equal(b.confirm,true);
    if(b.action==='authorize'){accessRows.push({id:'22222222-2222-4222-8222-222222222222',email:b.email,active:true,verified:false,last_sign_in:null});}
    else{const row=accessRows.find(x=>x.id===b.id);if(!row)return Response.json({error:'Client membership not found'},{status:404});row.active=b.action==='restore';}
    return Response.json({ok:true,email_sent:false});
   }
   if(u.pathname==='/auth/v1/logout')return Response.json({});
   throw Error('Unexpected account API path');
  };
  const accountLoginPage=await get('/promovo-admin',centralEnv);const accountLoginHtml=await accountLoginPage.text();assert(accountLoginHtml.includes('Individual account')&&accountLoginHtml.includes('Email address')&&accountLoginHtml.includes('Use original portal password instead'));assert(accountLoginHtml.indexOf('/promovo-admin/account-login')<accountLoginHtml.indexOf('/promovo-admin/login')&&accountLoginHtml.indexOf('/promovo-admin/account-login')<accountLoginHtml.lastIndexOf('</div></main>'));
  for(const invalidLegacy of ['', 'short',centralEnv.ADMIN_PASSWORD]){
   const envNoLegacy={...centralEnv,PROMOVO_ADMIN_PASSWORD:invalidLegacy};
   const loginPage=await get('/promovo-admin',envNoLegacy);assert.equal(loginPage.status,200);const h=await loginPage.text();assert(h.includes('/promovo-admin/account-login')&&!h.includes('Use original portal password instead')&&!h.includes('Management access not configured'));
   const ownerHome=await get('/promovo-admin',envNoLegacy,{cookie:'__Host-promovo_account='+testAccess});assert.equal(ownerHome.status,200);assert((await ownerHome.text()).includes('Signed in as Promovo management'));
   const disabledLegacy=await syntheticPost('/promovo-admin/login',{password:invalidLegacy},{...envNoLegacy,WORKSPACE_DB:loginMock});assert.equal(disabledLegacy.status,401);
  }
  const loginEnv={...centralEnv,WORKSPACE_DB:loginMock};
  const newLogin=await syntheticPost('/promovo-admin/account-login',{email:'synthetic@example.com',password:'synthetic-password'},loginEnv);assert.equal(newLogin.status,303);assert(newLogin.headers.get('set-cookie').includes('__Host-promovo_account='+testAccess));
  const centralSession='__Host-promovo_account='+testAccess;
  const accountHome=await get('/promovo-admin',centralEnv,{cookie:centralSession});assert.equal(accountHome.status,200);assert((await accountHome.text()).includes('My account'));
  const account=await get('/promovo-admin/account',centralEnv,{cookie:centralSession});assert((await account.text()).includes('Change password'));
  memberActive=false;const revoked=await get('/promovo-admin',centralEnv,{cookie:centralSession});assert(!(await revoked.text()).includes('Signed in as Promovo management'));
  memberActive=true;membershipRole='client';const wrongRole=await get('/promovo-admin',centralEnv,{cookie:centralSession});assert(!(await wrongRole.text()).includes('Signed in as Promovo management'));
  membershipRole='agency';profileActive=false;const inactive=await get('/promovo-admin',centralEnv,{cookie:centralSession});assert(!(await inactive.text()).includes('Signed in as Promovo management'));
  profileActive=true;
  const accessPath='/promovo-admin?view=client-access',accessSubmit='/promovo-admin/client-access',target=accessRows[0].id;
  const accessPage=await get(accessPath,centralEnv,{cookie:centralSession});assert.equal(accessPage.status,200);const accessHTML=await accessPage.text();assert(accessHTML.includes('Manage client access')&&accessHTML.includes('client-test@example.com')&&accessHTML.includes('Authorise email address')&&accessHTML.includes('Remove access'));
  assert.equal((await get(accessPath,centralEnv,{cookie:agencyCookie})).status,403);
  assert.equal((await get(accessPath,centralEnv)).status,403);
  assert.equal((await syntheticPost(accessSubmit,{action:'revoke',id:target,confirm:'yes'},loginEnv,{cookie:centralSession,origin:'https://example.com'})).status,403);
  assert.equal((await syntheticPost(accessSubmit,{action:'authorize',email:'new-test@example.com'},loginEnv,{cookie:centralSession})).status,400);assert.equal(accessWrites,0);
  const added=await syntheticPost(accessSubmit,{action:'authorize',email:'NEW-test@example.com',confirm:'yes'},loginEnv,{cookie:centralSession});assert.equal(added.status,200);assert((await added.text()).includes('No email sent'));assert.equal(accessRows[1].email,'new-test@example.com');
  const removedAccess=await syntheticPost(accessSubmit,{action:'revoke',id:target,confirm:'yes'},loginEnv,{cookie:centralSession});assert.equal(removedAccess.status,200);assert.equal(accessRows[0].active,false);assert((await removedAccess.text()).includes('Access removed'));
  const restoredAccess=await syntheticPost(accessSubmit,{action:'restore',id:target,confirm:'yes'},loginEnv,{cookie:centralSession});assert.equal(restoredAccess.status,200);assert.equal(accessRows[0].active,true);
  membershipRole='client';assert.equal((await get(accessPath,centralEnv,{cookie:centralSession})).status,403);
  assert.equal((await get('/siteadmin?view=client-access',{...centralEnv,SITEADMIN_CENTRAL_CLIENTS_ENABLED:'1'},{cookie:'__Host-siteadmin_account='+testAccess})).status,403);
  assert.equal((await syntheticPost('/siteadmin/client-access',{action:'authorize',email:'forbidden@example.com',confirm:'yes'},{...loginEnv,SITEADMIN_CENTRAL_CLIENTS_ENABLED:'1'},{cookie:'__Host-siteadmin_account='+testAccess})).status,403);
  assert.equal(accessWrites,3);membershipRole='agency';
  console.log('Client access management checks: individual owner only, client denial, cross-origin denial, explicit confirmation, add, revoke, restore, no implicit email.');
  assert.equal((await syntheticPost('/siteadmin/account-login',{email:'synthetic@example.com',password:'synthetic-password'},loginEnv)).status,403);
  const clientEnabledEnv={...centralEnv,SITEADMIN_CENTRAL_CLIENTS_ENABLED:'1'};
  const sharedDenied=await syntheticPost('/siteadmin/login',{password:env.ADMIN_PASSWORD},{...clientEnabledEnv,WORKSPACE_DB:loginMock});assert.equal(sharedDenied.status,403);assert((await sharedDenied.text()).includes('shared password has been retired'));
  const legacySessionDenied=await get('/siteadmin',clientEnabledEnv,{cookie});assert(!(await legacySessionDenied.text()).includes('Signed in as Client'));
  assert.equal((await get('/siteadmin/seo-audit.csv',clientEnabledEnv,{cookie})).status,303);
  const brokenCentral={...clientEnabledEnv,SITEADMIN_SUPABASE_KEY:''};const brokenPage=await get('/siteadmin',brokenCentral);assert(!(await brokenPage.text()).includes('action="/siteadmin/login"'));
  const clientLogin=await get('/siteadmin',clientEnabledEnv);const clientLoginHTML=await clientLogin.text();assert(!clientLoginHTML.includes('Use original portal password instead')&&!clientLoginHTML.includes('action="/siteadmin/login"'));assert(clientLoginHTML.includes('/siteadmin/account-login')&&clientLoginHTML.includes('Welcome to SiteAdmin')&&!clientLoginHTML.includes('Welcome back')&&clientLoginHTML.includes('/siteadmin/create-account')&&clientLoginHTML.includes('/siteadmin/forgot-password'));
  assert.equal((await syntheticPost('/siteadmin/account-login',{email:'synthetic@example.com',password:'synthetic-password'},{...clientEnabledEnv,WORKSPACE_DB:loginMock})).status,401);
  membershipRole='client';
  const approvedClient=await syntheticPost('/siteadmin/account-login',{email:'synthetic@example.com',password:'synthetic-password'},{...clientEnabledEnv,WORKSPACE_DB:loginMock});assert.equal(approvedClient.status,303);assert(approvedClient.headers.get('set-cookie').includes('__Host-siteadmin_account='+testAccess));
  const clientCentral=await get('/siteadmin',clientEnabledEnv,{cookie:'__Host-siteadmin_account='+testAccess});assert((await clientCentral.text()).includes('Signed in as Client'));
  memberActive=false;const revokedClient=await get('/siteadmin',clientEnabledEnv,{cookie:'__Host-siteadmin_account='+testAccess});assert(!(await revokedClient.text()).includes('Signed in as Client'));memberActive=true;membershipRole='agency';

  membershipRole='client';let setupRecord=null,verifiedCalls=0,changedCalls=0;
  const setupDb={prepare(sql){return {args:[],bind(...args){this.args=args;return this},async first(){return sql.includes('account_setup_sessions')?setupRecord:{attempts:1}},async run(){if(sql.startsWith('UPDATE account_setup_sessions')){if(!setupRecord||setupRecord.consumed)return {meta:{changes:0}};setupRecord.consumed=1;}if(sql.startsWith('DELETE FROM account_setup_sessions'))setupRecord=null;return {meta:{changes:1}}},sql}},async batch(stmts){for(const x of stmts)if(x.sql.startsWith('INSERT INTO account_setup_sessions'))setupRecord={expires:x.args[1],user_id:x.args[2],consumed:0,setup_kind:x.args[3]};return [{},{results:[{attempts:1}]}]}};
  const setupEnv={...clientEnabledEnv,WORKSPACE_DB:setupDb,SITEADMIN_BREVO_API_KEY:'synthetic',SITEADMIN_NOTIFICATION_SENDER:'info@promovo.co.uk',SITEADMIN_ACCOUNT_EMAIL_SECRET:'synthetic'};
  let mailPayload=null,mailType='recovery',alertMails=[],alertFailure=false;const authMock=globalThis.fetch;
  globalThis.fetch=async(input,options)=>{const u=new URL(input);
   if(u.hostname==='api.brevo.com'){const m=JSON.parse(options.body);if(m.tags?.includes('siteadmin-security-alert')){alertMails.push(m);if(alertFailure)return Response.json({error:'synthetic rejection'},{status:503});}else mailPayload=m;return Response.json({messageId:'synthetic'})}
   if(u.pathname==='/functions/v1/siteadmin-account-email')return Response.json(mailType==='ineligible'?{}:{type:mailType,token_hash:'a'.repeat(56)});
   if(u.pathname==='/auth/v1/verify'){verifiedCalls++;return Response.json({access_token:testAccess,expires_in:3600})}
   if(u.pathname==='/auth/v1/user'&&options?.method==='PUT'){changedCalls++;return Response.json({id:'26fa2926-1ac5-41fa-b690-b6f85c892395'})}
   return authMock(input,options);
  };
  const forgot=await get('/siteadmin/forgot-password',setupEnv);assert.equal(forgot.status,200);const forgotHtml=await forgot.text();assert(forgotHtml.includes('Send secure link')&&forgotHtml.includes('60 minutes'));
  const createAccount=await get('/siteadmin/create-account',setupEnv);assert.equal(createAccount.status,200);const createHTML=await createAccount.text();assert(createHTML.includes('Create your account')&&createHTML.includes('authorised by Promovo')&&createHTML.includes('60 minutes')&&createHTML.includes('action="/siteadmin/create-account"'));
  assert.equal((await syntheticPost('/siteadmin/create-account',{email:'synthetic@example.com'},setupEnv,{origin:'https://example.com'})).status,403);
  const privacy=await get('/siteadmin/account-privacy',setupEnv);assert.equal(privacy.status,200);assert((await privacy.text()).includes('Brevo'));
  const invite=await get('/siteadmin/accept-invite?token_hash='+'a'.repeat(56),setupEnv);assert.equal(invite.status,200);assert.equal(invite.headers.get('referrer-policy'),'strict-origin','Browser form Origin must remain present without disclosing invitation token');const inviteHtml=await invite.text();assert(inviteHtml.includes('Continue to account setup')&&inviteHtml.includes('60 minutes')&&inviteHtml.includes('10 minutes'));assert.equal(verifiedCalls,0);
  const reset=await get('/siteadmin/reset-password?token_hash='+'a'.repeat(56),setupEnv);assert.equal(reset.headers.get('referrer-policy'),'strict-origin');const resetHtml=await reset.text();assert(resetHtml.includes('Continue to reset password')&&resetHtml.includes('60 minutes')&&resetHtml.includes('10 minutes'));
  for(const originHeader of ['null','https://example.com'])assert.equal((await syntheticPost('/siteadmin/accept-invite',{token_hash:'a'.repeat(56)},setupEnv,{origin:originHeader})).status,403);assert.equal(verifiedCalls,0);
  const verify=await syntheticPost('/siteadmin/accept-invite',{token_hash:'a'.repeat(56)},setupEnv);assert.equal(verify.status,303);assert.equal(verify.headers.get('referrer-policy'),'strict-origin');assert.equal(verify.headers.get('location'),'/siteadmin/choose-password');assert.equal(verifiedCalls,1);
  const setupCookie='__Host-farnham_setup='+testAccess;
  const passwordPage=await get('/siteadmin/choose-password',setupEnv,{cookie:setupCookie});assert.equal(passwordPage.status,200);assert.equal(passwordPage.headers.get('referrer-policy'),'strict-origin');const passwordHtml=await passwordPage.text();assert(passwordHtml.includes('minlength="8"')&&passwordHtml.includes('10 minutes'));
  for(const originHeader of ['null','https://example.com'])assert.equal((await syntheticPost('/siteadmin/choose-password',{new_password:'test-unique-synthetic',repeat_password:'test-unique-synthetic'},setupEnv,{cookie:setupCookie,origin:originHeader})).status,403);assert.equal(changedCalls,0);
  const badPassword=await syntheticPost('/siteadmin/choose-password',{new_password:'12345678',repeat_password:'12345678'},setupEnv,{cookie:setupCookie});assert.equal(badPassword.status,400);assert.equal(changedCalls,0);assert.equal(alertMails.length,0);
  const saved=await syntheticPost('/siteadmin/choose-password',{new_password:'test-unique-synthetic',repeat_password:'test-unique-synthetic'},setupEnv,{cookie:setupCookie});assert.equal(saved.status,303);assert.equal(changedCalls,1);assert.equal(alertMails.length,1);assert(alertMails[0].tags.includes('activated'));
  assert.equal((await get('/siteadmin/choose-password',setupEnv,{cookie:setupCookie})).status,401);
  const requested=await syntheticPost('/siteadmin/forgot-password',{email:'synthetic@example.com'},setupEnv);assert.equal(requested.status,200);const requestedHtml=await requested.text();assert(requestedHtml.includes('Check your inbox')&&requestedHtml.includes('60 minutes')&&requestedHtml.includes('10 minutes'));assert(mailPayload.htmlContent.includes('Choose a new password')&&mailPayload.htmlContent.includes('/siteadmin/reset-password')&&mailPayload.htmlContent.includes('Privacy policy'));assert(mailPayload.textContent.includes('single-use'));assert(alertMails.at(-1).tags.includes('reset-requested'));for(const copy of [mailPayload.htmlContent,mailPayload.textContent])assert(copy.includes('60 minutes')&&copy.includes('10 minutes'));
  mailType='invite';const invited=await syntheticPost('/siteadmin/create-account',{email:'synthetic@example.com'},setupEnv);assert.equal(invited.status,200);assert((await invited.text()).includes('60 minutes'));assert(mailPayload.htmlContent.includes('/siteadmin/accept-invite')&&mailPayload.htmlContent.includes('/siteadmin/create-account'));assert(alertMails.at(-1).tags.includes('activation-requested'));for(const copy of [mailPayload.htmlContent,mailPayload.textContent])assert(copy.includes('60 minutes')&&copy.includes('10 minutes'));
  assert.equal(alertMails.length,3);
  const alertRelayPath='/siteadmin/internal-security-alert';
  assert.equal((await get(alertRelayPath,setupEnv)).status,405);
  assert.equal((await syntheticPost(alertRelayPath,{email:'synthetic@example.com',event:'activated'},setupEnv)).status,403);
  assert.equal(alertMails.length,3);
  if(process.env.SITEADMIN_RELAY_TEST_TOKEN){
   const delivery=await appFor(alertRelayPath).fetch(new Request(origin+alertRelayPath,{method:'POST',headers:{'x-siteadmin-alert-key':process.env.SITEADMIN_RELAY_TEST_TOKEN,'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({email:'synthetic@example.com',event:'activated'})}),setupEnv);
   assert.equal(delivery.status,200);assert(alertMails.at(-1).subject.includes('Oncology Massage Care'));assert(alertMails.at(-1).textContent.includes('synthetic@example.com'));alertMails.pop();
  }
  const resetVerify=await syntheticPost('/siteadmin/reset-password',{token_hash:'a'.repeat(56)},setupEnv);assert.equal(resetVerify.status,303);
  const resetSaved=await syntheticPost('/siteadmin/choose-password',{new_password:'test-unique-synthetic-2',repeat_password:'test-unique-synthetic-2'},setupEnv,{cookie:setupCookie});assert.equal(resetSaved.status,303);assert(alertMails.at(-1).tags.includes('reset-completed'));
  alertFailure=true;const directChange=await syntheticPost('/siteadmin/account-password',{current:'synthetic-old',new_password:'test-unique-synthetic-3',repeat_password:'test-unique-synthetic-3'},setupEnv,{cookie:'__Host-siteadmin_account='+testAccess});assert.equal(directChange.status,303);assert(alertMails.at(-1).tags.includes('password-changed'));alertFailure=false;
  const count=alertMails.length;mailType='ineligible';const unapproved=await syntheticPost('/siteadmin/create-account',{email:'unauthorised@example.com'},setupEnv);assert.equal(unapproved.status,200);assert.equal(alertMails.length,count);
  for(const alert of alertMails){assert.equal(alert.to.length,1);assert.equal(alert.to[0].email,'info@promovo.co.uk');assert(alert.textContent.includes('synthetic@example.com')&&alert.textContent.includes('Farnham')&&alert.textContent.includes('Date/time (UTC)'));assert(!JSON.stringify(alert).includes('token_hash')&&!JSON.stringify(alert).includes('a'.repeat(56))&&!JSON.stringify(alert).includes('test-unique-synthetic')&&!JSON.stringify(alert).includes('synthetic.test.token'));}
  console.log('Security alerts: activation requested/completed, reset requested/completed, direct password change, mail failure does not block password change, no alerts for unapproved addresses or failed setup, no token/password leakage.');
  membershipRole='agency';globalThis.fetch=authMock;
  assert.equal((await syntheticPost('/promovo-admin/account-login',{email:'synthetic@example.com',password:'synthetic-password'},loginEnv,{origin:'https://example.com'})).status,403);
 }finally{globalThis.fetch=originalFetch}
 console.log('Central account checks: owner login, site membership, revoked and wrong-role access rejected, client migration disabled, origin protection and private account page.');

 const agencyHome=await get('/promovo-admin',agencyConfig,{cookie:agencyCookie});assert.equal(agencyHome.status,200);assert((await agencyHome.text()).includes('Signed in as Promovo management'));
 const clientHome=await get('/siteadmin',agencyConfig,{cookie});assert((await clientHome.text()).includes('Signed in as Client'));

 // Marketing content flow: client request, agency draft, client review, stale revision and verified publication.
 let marketingItem=null,marketingEvents=[];
 const marketingDb={prepare(sql){return {sql,args:[],bind(...args){this.args=args;return this},async all(){if(sql.includes('FROM marketing_content_events'))return {results:marketingEvents};if(sql.includes('FROM marketing_content'))return {results:marketingItem?[marketingItem]:[]};return {results:[]}},async first(){if(sql.includes('FROM marketing_content WHERE'))return marketingItem&&marketingItem.id===this.args[0]?marketingItem:null;return sql.includes('COUNT(*)')?{total:0,open:0,done:0}:null}}},async batch(stmts){const st=stmts[0],a=st.args;let changed=1;
  if(st.sql.startsWith('INSERT INTO marketing_content(')){marketingItem={id:a[0],channel:a[1],title:a[2],brief:a[3],platform:a[4],target_date:a[5],status:'Requested',revision:1,created_at:a[6],updated_at:a[7],draft:'',publication_url:'',publication_evidence:''};}
  else if(st.sql.startsWith('UPDATE marketing_content SET')){if(marketingItem.id!==a[7]||marketingItem.revision!==a[8]||marketingItem.status!==a[9])changed=0;else Object.assign(marketingItem,{status:a[0],draft:a[1],platform:a[2],target_date:a[3],publication_url:a[4],publication_evidence:a[5],updated_at:a[6],revision:marketingItem.revision+1});}
  if(changed){const e=stmts[1].args;marketingEvents.unshift({actor:e[1],kind:e.length===3?'Content requested':e[2],note:e.length===3?'':e[3],created_at:e[e.length-1]});}return [{meta:{changes:changed}},{meta:{changes:changed}}]}};
 const marketingEnv={...agencyConfig,WORKSPACE_DB:marketingDb};
 const marketingHome=await get('/siteadmin?view=marketing',marketingEnv,{cookie});assert.equal(marketingHome.status,200);const marketingHtml=await marketingHome.text();assert(marketingHtml.includes('Your digital marketing workspace')&&marketingHtml.includes('Newsletters')&&marketingHtml.includes('Blog &amp; articles')&&marketingHtml.includes('Email marketing')&&marketingHtml.includes('Social media')&&marketingHtml.includes('Content calendar'));
 const createMarketing=await syntheticPost('/siteadmin/marketing-request',{channel:'blog',title:'Synthetic article',brief:'Business content only',platform:'Website',target_date:'2027-01-12',confirm:'yes'},marketingEnv,{cookie});assert.equal(createMarketing.status,303);assert.equal(marketingItem.status,'Requested');
 const marketingId=marketingItem.id;
 const postMarketing=(which,action,revision,fields={})=>syntheticPost(which+'/marketing-update',{id:marketingId,action,revision:String(revision),confirm:'yes',...fields},marketingEnv,{cookie:which==='/promovo-admin'?agencyCookie:cookie});
 assert.equal((await postMarketing('/siteadmin','draft',1,{draft:'Forbidden',share:'yes'})).status,403);
 assert.equal((await postMarketing('/promovo-admin','draft',1,{draft:'Private synthetic draft',share:'no',platform:'Website',target_date:'2027-01-12'})).status,303);
 const privateView=await get('/siteadmin?view=blog&item='+marketingId,marketingEnv,{cookie});assert(!(await privateView.text()).includes('Private synthetic draft'));
 assert.equal((await postMarketing('/promovo-admin','draft',2,{draft:'Public review synthetic draft',share:'yes',platform:'Website',target_date:'2027-01-12'})).status,303);
 const reviewView=await get('/siteadmin?view=blog&item='+marketingId,marketingEnv,{cookie});assert((await reviewView.text()).includes('Approve content'));
 assert.equal((await postMarketing('/siteadmin','review',2,{decision:'approve'})).status,409);
 assert.equal((await postMarketing('/siteadmin','review',3,{decision:'changes',feedback:'Please revise'})).status,303);
 assert.equal((await postMarketing('/promovo-admin','draft',4,{draft:'Final synthetic draft',share:'yes',platform:'Website',target_date:'2027-01-12'})).status,303);
 assert.equal((await postMarketing('/siteadmin','review',5,{decision:'approve'})).status,303);
 assert.equal((await postMarketing('/siteadmin','published',6,{evidence:'Synthetic'})).status,403);
 assert.equal((await postMarketing('/promovo-admin','published',6,{evidence:'Verified synthetic publication',publication_url:'https://example.com/article'})).status,303);
 assert.equal(marketingItem.status,'Published');
 const calendarView=await get('/siteadmin?view=calendar',marketingEnv,{cookie});assert((await calendarView.text()).includes('Synthetic article'));
 assert.equal((await syntheticPost('/siteadmin/marketing-request',{channel:'blog',title:'Blocked',brief:'Blocked',confirm:'yes'},marketingEnv,{cookie,origin:'https://example.com'})).status,403);
 console.log('Marketing workflow checks: channel navigation, private drafts, revisions, review, stale decisions, publication evidence, role separation and calendar passed.');

 const blogSource=await readFile('functions/blog/[[path]].js','utf8');
 const {onRequest:publicBlog}=await import('data:text/javascript;base64,'+Buffer.from(blogSource).toString('base64'));
 const publishedFixture={slug:'synthetic-article',title:'Synthetic <script>title</script>',description:'Synthetic description',body:'Approved paragraph.\n\n<script>alert(1)</script>',published_at:'2026-12-12T12:00:00Z'};
 let publicActive=false;
 const blogDb={prepare(sql){assert(sql.includes('FROM published_articles')&&sql.includes('active=1'));return {slug:null,bind(slug){this.slug=slug;return this},async all(){return {results:publicActive?[publishedFixture]:[]}},async first(){return publicActive&&this.slug===publishedFixture.slug?publishedFixture:null}}}};
 const blogGet=path=>publicBlog({request:new Request(origin+path),env:{WORKSPACE_DB:blogDb}});
 const emptyBlog=await blogGet('/blog/');assert.equal(emptyBlog.status,200);assert((await emptyBlog.text()).includes('noindex,follow'));
 assert.equal((await blogGet('/blog/synthetic-article/')).status,404);
 publicActive=true;const publicArticle=await blogGet('/blog/synthetic-article/');assert.equal(publicArticle.status,200);const articleHtml=await publicArticle.text();assert(articleHtml.includes('Approved paragraph.')&&articleHtml.includes('&lt;script&gt;')&&!articleHtml.includes('<script>alert(1)</script>'));
 const articleSitemap=await blogGet('/blog/sitemap.xml');assert((await articleSitemap.text()).includes('/blog/synthetic-article/'));
 publicActive=false;assert.equal((await blogGet('/blog/synthetic-article/')).status,404);
 assert.equal((await syntheticPost('/siteadmin/marketing-publish',{id:marketingId,revision:'7',action:'blog-publish',confirm:'yes'},marketingEnv,{cookie})).status,403);
 console.log('Public blog checks: private drafts unavailable, only published snapshot served, escaped content, sitemap and withdrawal verified.');

 const socialHome=await get('/siteadmin?view=social',marketingEnv,{cookie});assert.equal(socialHome.status,200);assert((await socialHome.text()).includes('Promovo Social Studio'));
 assert.equal((await syntheticPost('/siteadmin/social-schedule',{id:marketingId,revision:'7',action:'queue',confirm:'yes'},marketingEnv,{cookie})).status,403);
 assert.equal((await syntheticPost('/promovo-admin/social-schedule',{id:marketingId,revision:'7',action:'queue',confirm:'yes'},marketingEnv,{cookie:agencyCookie,origin:'https://example.com'})).status,403);
 const mediaSource=await readFile('functions/social-media/[[path]].js','utf8');
 const {onRequest:publicMedia}=await import('data:text/javascript;base64,'+Buffer.from(mediaSource).toString('base64'));
 let availableMedia=false;const mediaDb={prepare(sql){assert(sql.includes("j.state IN ('sending','published')"));return {bind(){return this},async first(){return availableMedia?{bytes:[255,216,255,217]}:null}}}};
 const mediaRequest=()=>publicMedia({request:new Request(origin+'/social-media/'+'a'.repeat(48)+'.jpg'),env:{WORKSPACE_DB:mediaDb}});
 assert.equal((await mediaRequest()).status,404);availableMedia=true;const media=await mediaRequest();assert.equal(media.status,200);assert.equal(media.headers.get('content-type'),'image/jpeg');
 const socialEngineSource=await readFile('portal/social-engine.mjs','utf8');
 const {default:engine}=await import('data:text/javascript;base64,'+Buffer.from(socialEngineSource).toString('base64'));
 assert.equal((await engine.fetch(new Request('https://public.example.com/status'),{})).status,404);
 const engineDb={prepare(){return {bind(){return this},async first(){return null}}}};
 const engineStatus=await engine.fetch(new Request('https://social-engine.internal/status'),{WORKSPACE_DB:engineDb});assert.equal(engineStatus.status,200);assert.equal((await engineStatus.json()).configured,false);
 console.log('Social Studio checks: navigation, client scheduling rejected, origin checks, private media, private engine and disconnected state passed.');


 const mockRow={id:'FAR-AAAAAAAAAAAAAAAA',created_at:'2026-01-01T00:00:00.000Z',updated_at:'2026-01-01T00:00:00.000Z',status:'Awaiting approval',review_version:1,review_url:'https://www.autismassessmentsfarnham.co.uk/',review_note:'Synthetic test',approved_at:'',subject:'Synthetic test',page:'/',details:'Synthetic',category:'SEO',priority:'Normal'};
 const roleMock={prepare(sql){return {bind(){return this},async all(){return {results:[]}},async first(){return sql.startsWith('SELECT * FROM requests')?mockRow:null}}},async batch(){return [{meta:{changes:1}},{meta:{changes:1}}]}};
 const roleEnv={...agencyConfig,WORKSPACE_DB:roleMock};
 const ticketPayload={id:mockRow.id,updated:mockRow.updated_at,action:'archive',confirm:'yes'};
 assert.equal((await syntheticPost('/siteadmin/ticket-manage',ticketPayload,roleEnv,{cookie})).status,403);
 assert.equal((await syntheticPost('/promovo-admin/ticket-manage',ticketPayload,roleEnv,{cookie:agencyCookie,origin:'https://example.com'})).status,403);
 assert.equal((await syntheticPost('/promovo-admin/ticket-manage',{...ticketPayload,updated:'stale'},roleEnv,{cookie:agencyCookie})).status,409);
 assert.equal((await syntheticPost('/promovo-admin/ticket-manage',ticketPayload,roleEnv,{cookie:agencyCookie})).status,303);
 assert.equal((await syntheticPost('/promovo-admin/ticket-manage',{...ticketPayload,action:'delete',delete_ref:mockRow.id},roleEnv,{cookie:agencyCookie})).status,400);
 mockRow.archived_at='2026-12-14T12:00:00.000Z';
 const hiddenTicket=await get('/siteadmin?view=communications&id='+mockRow.id,roleEnv,{cookie});assert((await hiddenTicket.text()).includes('Request not found'));
 const archivedTicket=await get('/promovo-admin?view=communications&id='+mockRow.id,roleEnv,{cookie:agencyCookie});assert((await archivedTicket.text()).includes('Permanently delete ticket'));
 assert.equal((await syntheticPost('/siteadmin/comment',{id:mockRow.id,comment:'Synthetic',confirm:'yes'},roleEnv,{cookie})).status,404);
 assert.equal((await syntheticPost('/promovo-admin/ticket-manage',{...ticketPayload,action:'restore'},roleEnv,{cookie:agencyCookie})).status,303);
 mockRow.archived_at='';
 console.log('Ticket management checks: agency-only archive, restore, confirmation, stale revision and hidden client access passed.');


 // All provider access belongs to agency management, including inherited report links.
 const providerLink=/href="https:\/\/(?:analytics\.google\.com|search\.google\.com\/search-console|ads\.google\.com|business\.google\.com|www\.bing\.com\/webmasters|pagespeed\.web\.dev)/i;
 const reportMock={prepare(sql){return {args:[],bind(...args){this.args=args;return this},async all(){return {results:[]}},async first(){if(this.args[0]==='GA4 aggregate')return {payload:JSON.stringify({propertyId:'568937261',measurementId:'G-SYNTHETIC',period:'Test',verifiedDate:'2026-12-11',source:'GA4'})};if(this.args[0]==='GSC aggregate')return {payload:JSON.stringify({siteUrl:'https://www.autismassessmentsfarnham.co.uk/',period:'Test',verifiedDate:'2026-12-11',source:'GSC',clicks:5,daily:[{date:'2026-12-07',clicks:2,impressions:100,ctr:2,position:20},{date:'2026-12-08',clicks:3,impressions:100,ctr:3,position:18}]})};return sql.includes('COUNT(*)')?{total:0,open:0,done:0}:null}}}};
 const reportEnv={...agencyConfig,WORKSPACE_DB:reportMock};
 for(const view of ['overview','insights','help','website','requests','communications','analytics','seo','ads','local','reports']){
  const resp=await get('/siteadmin?view='+view,reportEnv,{cookie});assert.equal(resp.status,200);const h=await resp.text();
  assert(!providerLink.test(h),'Provider account link exposed to client in '+view);
  assert(!h.includes('Connections &amp; settings'),'Settings navigation exposed to client in '+view);
  assert(!h.includes('G-SYNTHETIC'),'Client sees agency measurement metadata');
 }
 const reportLibrary=await get('/siteadmin?view=reports',reportEnv,{cookie});const libraryHtml=await reportLibrary.text();assert(libraryHtml.includes('Organic search over time')&&libraryHtml.includes('Button clicks over time')&&libraryHtml.includes('Generate report')&&!providerLink.test(libraryHtml));
 const singleReport=await get('/siteadmin?view=reports&report=organic-time',reportEnv,{cookie});assert.equal(singleReport.status,200);const generated=await singleReport.text();assert(generated.includes('Generate report')&&generated.includes('Line chart')&&generated.includes('Report data'));
 const filteredReport=await get('/siteadmin?view=reports&report=organic-time&range=custom&from=2026-12-07&to=2026-12-08&chart=bar&metric=ctr',reportEnv,{cookie});assert.equal(filteredReport.status,200);const filtered=await filteredReport.text();assert(filtered.includes('CTR (%)')&&filtered.includes('bar chart')&&filtered.includes('2 / 2'));
 const quoteRequestForm=await get('/siteadmin?view=quotes&new=1',reportEnv,{cookie});assert.equal(quoteRequestForm.status,200);const quoteRequestHtml=await quoteRequestForm.text();assert(quoteRequestHtml.includes('Submit quote request')&&quoteRequestHtml.includes('Upload up to 3 images')&&quoteRequestHtml.includes('do not need to enter your contact details again')&&!quoteRequestHtml.includes('name="contact_email"')&&!quoteRequestHtml.includes('name="contact_name"'));
 const comms=await get('/siteadmin?view=communications',reportEnv,{cookie});assert((await comms.text()).includes('Your conversations'));
 const quoteImageUnauth=await get('/siteadmin/quote-image/FAR-AAAAAAAAAAAAAAAA/1',reportEnv);assert(!quoteImageUnauth.headers.get('content-type')?.startsWith('image/'));
 const reportRequest=await get('/siteadmin?view=help&report=button-time',reportEnv,{cookie});assert((await reportRequest.text()).includes('Requesting report: Button clicks over time'));
 const testSpeed={siteUrl:'https://www.autismassessmentsfarnham.co.uk/',verifiedDate:'2026-12-17',period:'Synthetic PageSpeed test',source:'Google PageSpeed Insights (synthetic)',mobileScore:91,desktopScore:98,reportUrl:'https://pagespeed.web.dev/analysis/synthetic',lab:{mobile:{lcp:2.1},desktop:{lcp:0.9}},field:{mobile:{lcp:null,inp:null},desktop:null},pages:[{path:'/fees/',mobileScore:93,desktopScore:99,mobileLcp:1.9,desktopLcp:0.7,reportUrl:'https://pagespeed.web.dev/analysis/synthetic-fees'}],audit:{date:'2026-12-17',tests:2,failed:0,results:[{path:'/fees/',device:'mobile',performanceScore:89,lcpMs:3100,accessibilityScore:97}]}};
 const speedEnv=snapshot=>({...reportEnv,WORKSPACE_DB:{prepare(sql){const original=reportMock.prepare(sql),first=original.first;original.first=async function(){if(this.args[0]==='Performance aggregate')return {payload:JSON.stringify(snapshot)};return first.call(this)};return original}}});
 const clientSpeed=await get('/siteadmin?view=reports&report=speed',speedEnv(testSpeed),{cookie});assert.equal(clientSpeed.status,200);const clientSpeedHtml=await clientSpeed.text();assert(clientSpeedHtml.includes('91/100')&&clientSpeedHtml.includes('98/100')&&clientSpeedHtml.includes('1.9 s')&&clientSpeedHtml.includes('97/100')&&clientSpeedHtml.includes('Real-user Core Web Vitals')&&!providerLink.test(clientSpeedHtml));
 const agencySpeed=await get('/promovo-admin?view=reports&report=speed',speedEnv(testSpeed),{cookie:agencyCookie});assert.equal(agencySpeed.status,200);assert((await agencySpeed.text()).includes('https://pagespeed.web.dev/analysis/synthetic-fees'));
 const wrongSpeed=await get('/siteadmin?view=reports&report=speed',speedEnv({...testSpeed,siteUrl:'https://example.com/'}),{cookie});assert(!(await wrongSpeed.text()).includes('91/100'));
 const privateSpeed=await get('/siteadmin?view=reports&report=speed',speedEnv(testSpeed));assert(!(await privateSpeed.text()).includes('91/100'));
 console.log('Dated performance report checks: source identity, missing field metrics, agency-only evidence links, authentication.');
 console.log('Report library tests: individual report views, report-specific requests and no direct provider links.');

 // Commercial area: client sees only offered/approved records, management owns prices and invoice records.
 for(const view of ['recommendations','quotes','billing']){
   const resp=await get('/siteadmin?view='+view,reportEnv,{cookie});assert.equal(resp.status,200);const h=await resp.text();assert(!providerLink.test(h));assert(!h.includes('Create a tailored quotation')&&!h.includes('Add tailored recommendation')&&!h.includes('Link or reconcile a Dubsado invoice'));
 }
 const recAgency=await get('/promovo-admin?view=recommendations',reportEnv,{cookie:agencyCookie});assert((await recAgency.text()).includes('Add tailored recommendation'));
 const quoteAgency=await get('/promovo-admin?view=quotes',reportEnv,{cookie:agencyCookie});assert((await quoteAgency.text()).includes('Create a tailored quotation'));
 const q={id:'Q-FAR-AAAAAAAAAAAAAAAA',title:'Synthetic quote',kind:'One-off',amount_pence:10000,tax_terms:'Test',payment_terms:'Test',scope:'Test scope',rationale:'Test rationale',status:'Offered',valid_until:'2099-12-31',updated_at:'2026-12-11T00:00:00.000Z'};
 let quoteBatch=[];
 const quoteMock={prepare(sql){return {sql,args:[],bind(...args){this.args=args;return this},async first(){return sql.includes('commercial_quotes WHERE id=')?q:null},async all(){return {results:[]}},async run(){return {meta:{changes:1}}}}},async batch(stmts){quoteBatch=stmts;return stmts.map(()=>({meta:{changes:1}}))}};
 const quoteEnv={...agencyConfig,WORKSPACE_DB:quoteMock};
 const quoteInput={quote_id:q.id,updated:q.updated_at,decision:'approve',confirm:'yes'};
 const simplifiedRequest={subject:'Synthetic website brief',brief:'Test business website request',kind:'Both / please advise',budget:'Not sure / please advise',confirm:'yes'};
 const requestResult=await syntheticPost('/siteadmin/quote-request',simplifiedRequest,quoteEnv,{cookie});assert.equal(requestResult.status,303);assert(requestResult.headers.get('location').includes('view=communications'));assert(quoteBatch[0].args.includes('Quotation'));
 assert.equal((await syntheticPost('/siteadmin/client-contact-save',{contact_name:'Test',email:'test@example.com',source:'Test',confirm:'yes'},quoteEnv,{cookie})).status,403);

 assert.equal((await syntheticPost('/siteadmin/quote-create',{},quoteEnv,{cookie})).status,403);
 assert.equal((await syntheticPost('/siteadmin/invoice-save',{},quoteEnv,{cookie})).status,403);
 assert.equal((await syntheticPost('/siteadmin/recommendation-save',{},quoteEnv,{cookie})).status,403);
 assert.equal((await syntheticPost('/promovo-admin/quote-decision',quoteInput,quoteEnv,{cookie:agencyCookie})).status,403);
 assert.equal((await syntheticPost('/siteadmin/quote-decision',{...quoteInput,updated:'stale'},quoteEnv,{cookie})).status,409);
 assert.equal((await syntheticPost('/siteadmin/quote-decision',quoteInput,quoteEnv,{cookie})).status,303);
 assert(quoteBatch.length===3&&quoteBatch[0].sql.includes("status='Approved'")&&quoteBatch[1].sql.includes('INSERT INTO requests'));
 console.log('Commercial checks: client-safe recommendation, quote and billing views, agency-only writes, stale approval rejection, atomic quote/work creation.');
 const growth=await get('/siteadmin?view=recommendations',reportEnv,{cookie});const growthHtml=await growth.text();assert.equal(growth.status,200);assert(growthHtml.includes('Your growth roadmap')&&growthHtml.includes('ws-service-panel')&&growthHtml.includes('360°'));
 for(const view of ["overview","website","insights","communications","requests","analytics","seo","ads","local","reports","marketing","newsletter","blog","email","social","calendar","growth","recommendations","offers","quotes","billing","help","submit"]){
   const result=await get('/siteadmin?view='+view,reportEnv,{cookie});
   assert.equal(result.status,200,view);
   const body=await result.text();
   assert(!/Ask Eva|Eva conversation|view=eva|chat=open|data-eva-root|\/eva-client\.js/i.test(body),'Client Eva link in '+view);
   if(view==='social')assert(body.includes('Social media planner'));
 }
 const clientEva=await get('/siteadmin?view=eva&question=search',reportEnv,{cookie});assert.equal(clientEva.status,303);assert(clientEva.headers.get('location').includes('view=help'));
 const eva=await get('/promovo-admin?view=eva&question=search',reportEnv,{cookie:agencyCookie});const evaHtml=await eva.text();assert.equal(eva.status,200);assert(evaHtml.includes('Meet Eva')&&evaHtml.includes('Send message')&&evaHtml.includes('Conversation log')&&!providerLink.test(evaHtml));
 const actionCentre=await get('/siteadmin',reportEnv,{cookie});const actionHtml=await actionCentre.text();assert(actionHtml.includes('Action centre')&&actionHtml.includes('Ask Promovo')&&!actionHtml.includes('>Ask Eva<')&&!actionHtml.includes('data-eva-root')&&!actionHtml.includes('/eva-client.js'));
 const offersView=await get('/siteadmin?view=offers',reportEnv,{cookie});const offersHtml=await offersView.text();assert(offersHtml.includes('Special offers')&&!offersHtml.includes('Publish special offer'));
 const privateEva=await get('/siteadmin?view=eva&question=search',reportEnv);assert(!(await privateEva.text()).includes('Google recorded 5 clicks'));
 console.log('Growth workspace checks: sectioned service layout, action centre, verified-data Eva, private offers and authentication.');
 const panel=await get('/promovo-admin?view=reports&report=organic-time&eva_question=search',reportEnv,{cookie:agencyCookie});const panelHtml=await panel.text();assert.equal(panel.status,200);assert(panelHtml.includes('ws-chat-launcher" open')&&panelHtml.includes('Send message')&&panelHtml.includes('/eva-client.js')&&panelHtml.includes('Submit a request')&&panelHtml.includes('Organic search over time'));
 const manual=await get('/siteadmin?view=submit',reportEnv,{cookie});const manualHtml=await manual.text();assert(manualHtml.includes('Choose the type of request')&&manualHtml.includes('Request a quote')&&manualHtml.includes('Website change'));
 const panelRequest=await syntheticPost('/siteadmin/help-request',{topic:'Website help',question:'Synthetic business question',channel:'eva',confirm:'yes'},quoteEnv,{cookie});assert.equal(panelRequest.status,303);assert(panelRequest.headers.get('location').includes('view=communications'));
 const clientLog=await get('/siteadmin?view=eva-log',reportEnv,{cookie});assert.equal(clientLog.status,303);assert(clientLog.headers.get('location').includes('view=help'));
 const log=await get('/promovo-admin?view=eva-log',reportEnv,{cookie:agencyCookie});assert.equal(log.status,200);assert((await log.text()).includes('Eva conversation log'));
 assert.equal((await get('/siteadmin/eva-client.js',reportEnv,{cookie})).status,403);assert.equal((await get('/siteadmin/eva-history',reportEnv,{cookie})).status,403);
 const js=await get('/promovo-admin/eva-client.js',reportEnv,{cookie:agencyCookie});assert.equal(js.status,200);assert(js.headers.get('content-type').includes('javascript'));
 const chatBody={message:'Explain organic search',confirm:true,conversation_id:''};
 const chatRequest=(config,originValue=origin,auth=agencyCookie)=>appFor('/promovo-admin/eva-chat').fetch(new Request(origin+'/promovo-admin/eva-chat',{method:'POST',headers:{origin:originValue,cookie:auth,'Content-Type':'application/json'},body:JSON.stringify(chatBody)}),config);
 const aiMock={...quoteEnv,EVA_AI:{async fetch(){return Response.json({answer:'Organic search is unpaid search traffic.'})}}};
 const clientChat=await appFor('/siteadmin/eva-chat').fetch(new Request(origin+'/siteadmin/eva-chat',{method:'POST',headers:{origin,cookie,'Content-Type':'application/json'},body:JSON.stringify(chatBody)}),aiMock);assert.equal(clientChat.status,403);
 const live=await chatRequest(aiMock);assert.equal(live.status,200);assert((await live.json()).answer.includes('unpaid'));assert(quoteBatch.some(x=>x.sql.includes('INSERT INTO eva_messages')));
 assert.equal((await chatRequest(aiMock,'https://example.com')).status,403);
 const noAI=await chatRequest(quoteEnv);assert.equal(noAI.status,503);
 const source=await get('/siteadmin',reportEnv,{cookie});const sh=await source.text();assert(sh.indexOf('>Overview</a>')<sh.indexOf('>My website &amp; images</a>')&&sh.indexOf('>My website &amp; images</a>')<sh.indexOf('>Insights &amp; updates</a>'));
 console.log('Eva live chat checks: authenticated script, live-response binding, conversation logging, origin rejection and navigation order.');
 const privatePanel=await get('/siteadmin?view=reports&eva_question=search',reportEnv);assert(!(await privatePanel.text()).includes('Google recorded 5 clicks'));
 console.log('Header chat checks: expanded Eva panel retains report context, manual request centre, saved chat request redirects to thread, authentication.');
 const grow=await get('/siteadmin?view=growth',reportEnv,{cookie});const growHtml=await grow.text();assert.equal(grow.status,200);assert(growHtml.includes('Ready-to-approve quotations')&&growHtml.includes('What we recommend for you')&&growHtml.includes('24 hours or less')&&growHtml.includes('ws-growth-button')&&!providerLink.test(growHtml));
 const growQuoteMock={prepare(sql){return {sql,args:[],bind(...args){this.args=args;return this},async first(){return null},async all(){return {results:sql.includes("commercial_quotes WHERE status='Offered'")?[{...q}]:[]}}}}};
 const growQuoteEnv={...reportEnv,WORKSPACE_DB:growQuoteMock};const growQuote=await get('/siteadmin?view=growth',growQuoteEnv,{cookie});const growQuoteHtml=await growQuote.text();assert(growQuoteHtml.includes('Synthetic quote')&&growQuoteHtml.includes('Approve quotation')&&growQuoteHtml.includes('quote-decision')&&growQuoteHtml.includes('Approval records acceptance only'));
 const commsGrowth=await get('/siteadmin?view=communications',reportEnv,{cookie});const commsGrowthHtml=await commsGrowth.text();assert(!commsGrowthHtml.includes('chat=open')&&!commsGrowthHtml.includes('Eva conversation log')&&commsGrowthHtml.includes('Ask Promovo'));
 const navMatch=growHtml.match(/<aside class="side">([\s\S]*?)<\/aside>/);assert(navMatch&&!navMatch[1].includes('>Ask Eva</a>')&&!navMatch[1].includes('>Eva conversations</a>')&&navMatch[1].includes('Grow your business'));
 console.log('Growth snapshot checks: top action, direct acceptance of active quotes, no fabricated prices, compact navigation and Eva access in communications.');
 const directSettings=await get('/siteadmin?view=settings',reportEnv,{cookie});assert.equal(directSettings.status,303);assert(directSettings.headers.get('location').includes('view=overview'));
 const managementSettings=await get('/promovo-admin?view=settings',reportEnv,{cookie:agencyCookie});assert.equal(managementSettings.status,200);const mh=await managementSettings.text();assert(mh.includes('Manage client reporting connections')&&providerLink.test(mh)&&mh.includes('Connections &amp; settings'));
 const fallbackClient=await get('/siteadmin',env,{cookie});assert(!providerLink.test(await fallbackClient.text()));
 console.log('Client reporting permissions: no provider account links on 11 client views or fallback, direct settings route redirected, agency connection links retained.');


 // Insights and support use the existing authenticated workspace and role separation.
 assert(html.includes('Insights &amp; updates')&&html.includes('Request recent site performance update'));
 const insightPage=await get('/siteadmin?view=insights',bound,{cookie});assert.equal(insightPage.status,200);assert(!(await insightPage.text()).includes('Publish a verified update'));
 const ask=await get('/siteadmin?view=help',bound,{cookie});assert.equal(ask.status,200);assert((await ask.text()).includes('Send request to Promovo'));
 const agencyInsights=await get('/promovo-admin?view=insights',agencyConfig,{cookie:agencyCookie});assert((await agencyInsights.text()).includes('Publish a verified update'));
 let saved=[];
 const supportMock={prepare(sql){return {bind(...args){this.args=args;this.sql=sql;return this}}},async batch(statements){saved=statements;return statements.map(()=>({meta:{changes:1}}))}};
 const supportEnv={...bound,WORKSPACE_DB:supportMock};
 assert.equal((await syntheticPost('/siteadmin/help-request',{topic:'Website performance',confirm:'yes'},supportEnv,{cookie})).status,303);
 assert(saved[0].args.includes('Performance update')&&saved[0].args.includes('Received'));
 assert.equal((await syntheticPost('/siteadmin/help-request',{topic:'Website performance'},supportEnv,{cookie})).status,400);
 assert.equal((await syntheticPost('/siteadmin/publish-insight',{topic:'Website performance',title:'Test',summary:'Test',evidence:'Test',attest:'yes'},supportEnv,{cookie})).status,403);
 assert.equal((await syntheticPost('/siteadmin/answer-request',{id:mockRow.id,answer:'Test',evidence:'Test',attest:'yes'},supportEnv,{cookie})).status,403);
 assert.equal((await syntheticPost('/siteadmin/help-request',{topic:'Website performance',confirm:'yes'},supportEnv,{cookie,origin:'https://example.com'})).status,403);
 const unsignedHelp=await get('/siteadmin?view=help',bound);assert(!(await unsignedHelp.text()).includes('Send request to Promovo'));
 console.log('Insights and support checks: overview, archive, help form, saved request, privacy confirmation, origin check and agency-only publishing/answering passed.');

 const payload={id:mockRow.id,version:'1',updated:mockRow.updated_at,next_status:'Completed',review_note:'Test',review_url:mockRow.review_url};
 assert.equal((await syntheticPost('/siteadmin/status',payload,roleEnv,{cookie})).status,403);
 assert.equal((await syntheticPost('/promovo-admin/status',payload,roleEnv,{cookie:agencyCookie})).status,400);
 assert.equal((await syntheticPost('/promovo-admin/decision',{...payload,decision:'approve'},roleEnv,{cookie:agencyCookie})).status,403);
 assert.equal((await syntheticPost('/siteadmin/decision',{...payload,decision:'approve'},roleEnv,{cookie})).status,303);
 assert.equal((await syntheticPost('/siteadmin/mail-log',{...payload},roleEnv,{cookie})).status,403);
 for(const [prefix,session] of [['/siteadmin',cookie],['/promovo-admin',agencyCookie]]){
  const thread=await get(prefix+'?view=communications&id='+mockRow.id,roleEnv,{cookie:session});assert.equal(thread.status,200);const threadHtml=await thread.text();assert(threadHtml.includes(prefix==='/promovo-admin'?'Reply to client':'Reply to Promovo')&&threadHtml.includes('Send reply')&&!threadHtml.includes('Prepare notification email')&&!threadHtml.includes('Record email sent by me')&&!threadHtml.includes('Record a project email')&&!threadHtml.includes('Recorded mailbox communications'));
  for(const endpoint of ['email','email-record','mail-log'])assert.equal((await syntheticPost(prefix+'/'+endpoint,{id:mockRow.id},roleEnv,{cookie:session})).status,403);
  const reply=await syntheticPost(prefix+'/comment',{id:mockRow.id,comment:'Synthetic conversation reply',confirm:'yes',return_view:'communications'},roleEnv,{cookie:session});assert.equal(reply.status,303);assert(reply.headers.get('location').includes('view=communications'));
 }
 console.log('Dashboard communication checks: client and agency can reply in thread; legacy manual mail actions disabled.');

 assert.equal((await syntheticPost('/siteadmin/decision',{...payload,updated:'stale',decision:'approve'},roleEnv,{cookie})).status,409);
 assert.equal((await syntheticPost('/promovo-admin/login',{password:env.ADMIN_PASSWORD},adminEnv)).status,401);
 assert.equal((await syntheticPost('/siteadmin/login',{password:testAgency},adminEnv)).status,401);
 assert.equal((await get('/promovo-admin',agencyConfig,{cookie})).status,200);
 assert((await (await get('/promovo-admin',agencyConfig,{cookie})).text()).includes('Promovo management'));
 assert(!(await (await get('/promovo-admin',agencyConfig,{cookie})).text()).includes('Signed in as Promovo management'));
 assert((await (await get('/siteadmin',agencyConfig,{cookie:agencyCookie})).text()).includes('Welcome back'));
 assert.equal((await syntheticPost('/promovo-admin/status',payload,roleEnv,{cookie})).status,303);
 assert(agencyCookie.startsWith('__Host-promovo_session='));
 assert.equal((await get('/promovo-admin',bound)).status,503);
 console.log('Separate URL checks: client password rejected by management; management password rejected by client; separate cookies, locked configuration, server-side access checks passed.');
 console.log('Role separation and review tests: client/agency login, restricted status and mail actions, approval, stale-version rejection passed.');
 console.log('Workspace smoke tests: authenticated overview, charts, image library, request form and blocked unauthenticated attachments passed.');
}
const logout=await post('/siteadmin/logout',{}, {cookie});assert.equal(logout.status,303);assert(logout.headers.get('set-cookie').includes('Max-Age=0'));
assert.equal((await get('/siteadmin',env,{cookie:'__Host-portal_session=invalid'})).status,200);
if(mainSite){await writeFile('portal/generated-main-admin.mjs',moduleCode);await writeFile('portal/generated-management-admin.mjs',managementCode);console.log('Main-domain admin authentication tests passed; generated server module is not published as a static asset.');process.exit(0)}
await rm('dist-admin',{recursive:true,force:true});await mkdir('dist-admin',{recursive:true});
await writeFile('dist-admin/_worker.js',moduleCode);
await writeFile('dist-admin/index.html','<!doctype html><html lang="en"><head><meta name="robots" content="noindex,nofollow"><title>Private portal</title></head><body>Private portal</body></html>');
await writeFile('dist-admin/robots.txt','User-agent: *\nDisallow: /\n');
console.log('Cloudflare admin build: page audit snapshot, locked-state, login, origin check, protected dashboard and CSV, draft-only request and logout tests passed.');
