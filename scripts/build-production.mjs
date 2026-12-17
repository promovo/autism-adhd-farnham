import {readFile,writeFile,mkdir,cp,rm,readdir} from 'node:fs/promises';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {optimise} from './image-alt.mjs';
import {localise,carouselSizes} from './localise-media.mjs';
// Whitespace-only CSS compaction: never reorder rules, rewrite values, or drop selectors.
function compactCSS(css){
 const tokens=css.match(/"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|\/\*[\s\S]*?\*\/|\\[\s\S]|\s+|[^\s"'\\/]+|\//g)||[];
 let out='',space=false;
 for(const token of tokens){
  if(token.startsWith('/*'))continue;
  if(/^\s+$/.test(token)){space=true;continue;}
  if(space&&out&&!/[{;}\s]$/.test(out)&&!/^[{};,]/.test(token))out+=' ';
  out+=token;space=false;
 }
 return out.trim();
}

// Remove only rules where every selector explicitly targets an inner page.
// Preserve shared selectors and conditional at-rules.
function homeReviewCSS(css){
 let removed=0;
 const result=css.replace(/(?<=^|[{}])([^{}]+)\{([^{}]*)\}/g,(rule,selector)=>{
   const selectors=selector.trim().split(',');
   if(selectors.every(s=>/^body\[data-page=(?:"inner"|'inner'|inner)\]/.test(s.trim()))){
     removed++;return '';
   }
   return rule;
 });
 if(!removed)throw Error('Homepage review CSS scoping found no inner rules');
 return result;
}


/* Responsive CTA labels retain the original desktop wording and all original destinations. */
const mobileLabelMap={"Combined Child Autism & ADHD Assessment (Age 5+)":"Child Combined (5+)","Combined Adult Autism & ADHD Assessment":"Adult Combined","Combined Child Autism & ADHD Assessment":"Child Combined","Contact the clinic about support options":"Ask About Support","Learn about post-assessment support":"Post-Assessment Support","Complete Child / Young Person Form":"Child Pre-Booking Form","Child & Young Person Assessments":"Child Assessments","Complete Adult Pre-Booking Form":"Adult Pre-Booking Form","Explore Child Autism Assessment":"Child Autism Assessment","See how the consultation works":"Consultation Process","Open Child / Young Person Form":"Child Pre-Booking Form","Explore Child & Young Person":"Child Assessments","Open Adult Pre-Booking Form":"Adult Pre-Booking Form","How the consultation works":"Consultation Process","Explore Adult Assessments":"Adult Assessments","Complete pre-booking form":"Pre-Booking Form","Child / Young Person Form":"Child Pre-Booking Form","Adult Combined Assessment":"Adult Combined","Child Combined Assessment":"Child Combined","Choose Your Assessment":"Choose Assessment","Read all Google reviews":"Google Reviews","Book a free consultation":"Free Consultation","Book a Free Consultation":"Free Consultation","Explore child assessments":"Child Assessments","Explore adult assessments":"Adult Assessments","Adult Autism Assessment":"Adult Autism Assessment","Child Autism Assessment":"Child Autism Assessment","Meet the clinical team":"Meet the Team","Contact our clinic":"Contact Us","EMAIL US TO ENQUIRE":"EMAIL US","VIEW ON GOOGLE MAPS":"GET DIRECTIONS"};
function mobileButtonLabels(html){
 return html.replace(/(<(a|button)\b[^>]*\bclass="[^"]*\bbtn\b[^"]*"[^>]*>)([\s\S]*?)(<\/\2>)/gi,(all,open,tag,inner,close)=>{
  const plain=inner.replace(/<svg\b[\s\S]*?<\/svg>/gi,'').trim();
  if(/<[^>]+>/.test(plain))return all;
  const key=plain.replace(/&amp;/gi,'&').replace(/&#39;/g,"'").replace(/\s+/g,' ');
  const label=mobileLabelMap[key];
  if(!label||label===key)return all;
  const safe=label.replace(/&/g,'&amp;').replace(/</g,'&lt;');
  const icons=inner.match(/<svg\b[\s\S]*?<\/svg>/gi)?.join('')||'';
  return open+'<span class="cta-label-desktop">'+plain+'</span><span class="cta-label-mobile">'+safe+'</span>'+icons+close;
 });
}


/* Homepage-only base CSS: retain all shared, interactive and ambiguous selectors.
   Drop rules only when every comma-separated selector requires a known inner-page
   class absent from both the prerendered homepage and its runtime. */
function homeBaseCSS(css,homeHTML,runtime){
 const innerClasses='team-grid faq-section faq-group team-page team-profile team-profile-copy fees-grid fee-card fees-availability consultation-form-cards consultation-first consultation-second consultation-third pda-split pda-cards pda-photo post-one post-two post-three prebooking-main prebooking-next prebooking-panel fees-prices fees-current fees-current-inner fees-current-actions fees-support fees-support-grid consultation-booking consultation-booking-btn assessment-clinic-space assessment-overview consultation-call-box assessment-overview-visual assessment-detail-main assessment-detail-lead assessment-five-steps assessment-step assessment-step-number assessment-detail-panels assessment-detail-card assessment-detail-card-copy assessment-detail-price post-advice-visual pda-page pda-section team-profile-placeholder team-disciplines speech-therapy-page assessment-detail-number'.split(' ').filter(c=>!homeHTML.includes(c)&&!runtime.includes(c));
 if(!innerClasses.length)return css;
 const required=new RegExp('\\.('+innerClasses.join('|')+')(?![\\w-])');
 let removed=0;
 const output=css.replace(/(?<=^|[{}])([^{}]+)\{([^{}]*)\}/g,(rule,selector)=>{
  const sel=selector.trim();
  if(sel.startsWith('@')||/[()]/.test(sel))return rule;
  if(sel.split(',').every(part=>required.test(part))){removed++;return '';}
  return rule;
 });
 if((output.match(/\{/g)||[]).length!==(output.match(/\}/g)||[]).length)throw Error('Homepage stylesheet braces unbalanced');
 console.log('Homepage base CSS: removed '+removed+' inner-only rules, '+(css.length-output.length)+' uncompressed bytes');
 return output;
}

const out='dist';
const releaseVersion=(process.env.CF_PAGES_COMMIT_SHA||execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim()).slice(0,12);
const canonical='https://www.autismassessmentsfarnham.co.uk';
// Consent-gated Google tag on all public information routes. Pre-booking, queries and private portals excluded.
let consentScript="(function(){\n'use strict';\nif(location.hostname!=='www.autismassessmentsfarnham.co.uk')return;\nconst key='farnham_analytics_consent_v2';\nconst allowed=new Set([\"/autism-adhd-assessments-surrey\",\"/autism-adhd-assessments-hampshire\",\"/\",\"/choose-your-assessment\",\"/adult-assessments\",\"/child-young-person-assessments\",\"/autism-assessment-under-fives\",\"/adult-autism-assessment\",\"/adult-adhd-assessment\",\"/combined-adult-autism-adhd-assessment\",\"/child-autism-assessment\",\"/child-adhd-assessment\",\"/combined-child-autism-adhd-assessment\",\"/autism-adhd-women\",\"/pda-demand-avoidant-presentation\",\"/how-assessments-work\",\"/fees\",\"/our-team\",\"/faq\",\"/free-consultation\",\"/post-assessment-advice\",\"/local-resources\",\"/privacy-policy\",\"/contact\",\"/ehcp-expert-witness-reports\"]);\nconst route=location.pathname.replace(/\\/+$/,'')||'/';\nfunction safeReferrer(){if(!document.referrer)return true;try{const u=new URL(document.referrer);if(u.search||u.hash)return false;return u.origin===location.origin?allowed.has(u.pathname.replace(/\\/+$/,'')||'/'):u.pathname==='/';}catch{return false}}\nconst eligible=allowed.has(route)&&!location.search&&!location.hash&&safeReferrer();\nlet choice='',loaded=false;\ntry{const s=JSON.parse(localStorage.getItem(key)||'null');if(s&&s.expires>Date.now()&&['allow','deny'].includes(s.value))choice=s.value}catch{}\n// Retain prior rejection; request fresh permission when expanding analytics coverage.\nif(!choice){try{const old=JSON.parse(localStorage.getItem('farnham_analytics_consent_v1')||'null');if(old?.value==='deny'&&old.expires>Date.now())choice='deny'}catch{}}\nfunction save(value){choice=value;try{localStorage.setItem(key,JSON.stringify({value,expires:Date.now()+180*86400000}))}catch{}}\nwindow.dataLayer=window.dataLayer||[];\nwindow.gtag=window.gtag||function(){window.dataLayer.push(arguments)};\nconst denied={analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};\nwindow.gtag('consent','default',denied);\nwindow.gtag('set','ads_data_redaction',true);\nwindow.gtag('set','allow_ad_personalization_signals',false);\nwindow.gtag('set','allow_google_signals',false);\n// Generic analytics defaults avoid sending clinical page titles or URL paths.\n// Direct GA4 configuration avoids loading an unverified Tag Manager container.\nwindow.gtag('set',{page_location:location.origin+'/',page_referrer:location.origin+'/',page_title:'Clinic website',send_page_view:false});\nfunction activate(){\n if(!eligible||choice!=='allow'||loaded)return;\n loaded=true;\n const id='G-5MNQV5SD5Z';\n const generic={page_location:location.origin+'/',page_referrer:location.origin+'/',page_title:'Clinic website',ignore_referrer:true,allow_google_signals:false,allow_ad_personalization_signals:false,send_page_view:false};\n window.gtag('consent','update',{...denied,analytics_storage:'granted'});\n window.gtag('js',new Date());\n window.gtag('config',id,generic);\n // Count a general public website visit without transmitting clinical routes, titles, referrers or form actions.\n window.gtag('event','page_view',{page_location:generic.page_location,page_referrer:generic.page_referrer,page_title:generic.page_title,ignore_referrer:true,send_to:id});\n const s=document.createElement('script');s.async=true;s.referrerPolicy='no-referrer';s.src='https://www.googletagmanager.com/gtag/js?id='+id;document.head.appendChild(s);\n}\nfunction clearCookies(){for(const item of document.cookie.split(';')){const name=item.split('=')[0].trim();if(!/^_ga(?:_|$)|^_gid$|^_gat(?:_|$)/.test(name))continue;for(const domain of ['', '; Domain=autismassessmentsfarnham.co.uk','; Domain=www.autismassessmentsfarnham.co.uk'])document.cookie=name+'=; Max-Age=0; Path=/; Secure; SameSite=Lax'+domain}}\nif(choice==='deny')clearCookies();\nif(choice==='allow')activate();\nwindow.addEventListener('storage',e=>{if(e.key===key)location.reload()});\nwindow.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});\nfunction init(){\n const footer=document.querySelector('footer.footer');if(!footer)return;\n const style=document.createElement('style');style.textContent='.pc-consent{position:fixed;z-index:10000;bottom:12px;left:12px;right:12px;margin:auto;max-width:680px;padding:18px 20px;background:#FDF9F3;color:#214B3B;border:1px solid #66816e;border-radius:12px;box-shadow:0 6px 28px #0003;font:15px/1.5 \"DM Sans\",Arial,sans-serif}.pc-consent[hidden]{display:none!important}.pc-consent h2{font:700 18px/1.3 \"DM Sans\",Arial,sans-serif;margin:0 0 7px}.pc-consent p{margin:0 0 12px}.pc-consent-actions{display:flex;gap:10px;flex-wrap:wrap}.pc-consent-actions button,.pc-cookie-settings{font:600 14px/1.4 \"DM Sans\",Arial,sans-serif;cursor:pointer;border:1px solid #214B3B;border-radius:6px;padding:10px 14px;background:#fff;color:#214B3B}.pc-consent-actions button{flex:1;min-width:130px}.pc-consent-actions button:focus-visible,.pc-cookie-settings:focus-visible{outline:3px solid #C29A1A;outline-offset:3px}.pc-cookie-settings{margin:8px 0;display:inline-block}footer .pc-cookie-settings{display:block;margin:4px 0 0;padding:6px 10px;white-space:normal;min-height:32px;text-align:left}.pc-consent a{color:#214B3B;text-decoration:underline}';document.head.appendChild(style);\n const box=document.createElement('section');box.className='pc-consent';box.setAttribute('aria-label','Optional analytics cookies');box.hidden=true;\n box.innerHTML='<h2>Cookie preferences</h2><p>With your permission, we use Google Analytics and optional analytics cookies across our public information pages to count general website visits. We do not send individual assessment page names, search terms or form information to Google Analytics. We do not load analytics on pre-booking pages, patient forms or private workspaces. Advertising cookies are not enabled. Your choice does not affect access to our services. <a href=\"/privacy-policy\">Privacy policy</a>.</p><div class=\"pc-consent-actions\"><button type=\"button\" data-choice=\"deny\">Reject analytics</button><button type=\"button\" data-choice=\"allow\">Accept analytics</button></div>';\n document.body.appendChild(box);\n const settings=document.createElement('button');settings.type='button';settings.className='pc-cookie-settings';settings.textContent='Cookie preferences';const accessLink=footer.querySelector('a[href*=accessibility-statement]');if(accessLink)accessLink.insertAdjacentElement('afterend',settings);else (footer.querySelector('.footer-bottom')||footer).appendChild(settings);\n settings.addEventListener('click',()=>{box.hidden=false;box.querySelector('button').focus()});\n box.addEventListener('click',e=>{const button=e.target.closest('button[data-choice]');if(!button)return;const value=button.dataset.choice;save(value);box.hidden=true;if(value==='deny'){window.gtag('consent','update',denied);clearCookies();if(loaded){location.reload();return}}else activate();settings.focus({preventScroll:true})});\n // The preferences panel opens only on explicit request; optional analytics remain off without consent.\n}\nif(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();\n})();";
new Function(consentScript); // fail build on syntax error

await rm(out,{recursive:true,force:true});
await mkdir(out,{recursive:true});
const {locationPages}=await import('./location-pages.mjs');
const {inventory,directoryHTML,pageDates}=await import('./page-directory.mjs');
const directoryPath='/sitemap';
const directoryTitle='Autism & ADHD Assessments Farnham | Website Sitemap';
const directoryDescription='Find every public autism and ADHD assessment, specialist support, clinic and UK location page in the Autism Assessments Farnham website directory.';
const newLocationPaths=Object.keys(locationPages).filter(p=>!['/autism-adhd-assessments-surrey','/autism-adhd-assessments-hampshire'].includes(p));
const profilePath='/lisa-mayatt';
const profileTitle="Lisa Mayatt | Founder & Clinical Director | Autism Assessments Farnham";
const profileDescription="Meet Lisa Mayatt, founder and clinical director of Autism Assessments Farnham, a highly specialist speech and language therapist in Farnham, Surrey.";
const profileMain="<section class=\"page-hero\"><div class=\"breadcrumbs\"><a href=\"/\" data-link>Home</a> / <a href=\"/our-team\" data-link>Meet the team</a> / Lisa Mayatt</div><div class=\"eyebrow\">Founder &amp; Clinical Director · Farnham, Surrey</div><h1>Lisa Mayatt</h1><p>Highly Specialist Speech and Language Therapist and founder of Autism Assessments Farnham.</p></section><section class=\"section editorial-section editorial-sage\"><div class=\"editorial-split lisa-profile-layout\"><figure><img class=\"editorial-image lisa-profile-photo\" src=\"/images/clinicians/lisa-mayatt.webp\" alt=\"Lisa Mayatt, Founder and Clinical Director, Highly Specialist Speech and Language Therapist at Autism Assessments Farnham\" width=\"600\" height=\"750\" loading=\"eager\" fetchpriority=\"high\" decoding=\"async\"><figcaption>Lisa Mayatt, Founder &amp; Clinical Director</figcaption></figure><div><div class=\"eyebrow\">Clinical expertise</div><h2>About Lisa Mayatt</h2><p>As founder of Autism Assessments Farnham, Lisa works alongside the multidisciplinary clinical team to support families throughout the assessment process. Her background includes extensive NHS and Local Authority work, ADOS-2 assessment since 2016, and training in ADI-R, 3Di and ACE.</p><p>Her specialist interests include PDA and autism presentations in girls and young women. She also undertakes expert-witness and education work.</p><p><a href=\"https://www.hcpc-uk.org/check-the-register/\" target=\"_blank\" rel=\"noopener noreferrer\">HCPC registered · Check the register</a></p><div class=\"editorial-actions\"><a class=\"btn\" href=\"/our-team\" data-link>Meet the clinical team</a><a class=\"btn\" href=\"/free-consultation\" data-link>Free consultation</a></div></div></div></section>";
const accessibilityPath='/accessibility-statement';
const accessibilityTitle="Accessibility Statement | Autism & ADHD Assessments Farnham";
const accessibilityDescription="Our commitment to website accessibility, how to request adjustments and how to report accessibility difficulties.";
const accessibilityMain="<section class=\"page-hero\"><div class=\"breadcrumbs\"><a href=\"/\" data-link>Home</a> / Accessibility Statement</div><div class=\"eyebrow\">Access for everyone</div><h1>Accessibility Statement</h1><p>We want our website and information to be accessible, clear and easy to use for everyone.</p></section>\n<section class=\"section privacy-page\"><h2>Our commitment to accessibility</h2><div class=\"privacy-block\"><p>Autism Assessments Farnham Ltd is committed to making its website accessible to people with a wide range of needs, including autistic people, people with ADHD, disabled people and people who use assistive technology.</p><p>We aim to work towards the Web Content Accessibility Guidelines (WCAG) 2.2 Level AA, and to improve the website as accessibility issues are identified.</p></div><h2>Using our website</h2><div class=\"privacy-block\"><p>Our aim is to provide clear navigation, readable content, meaningful headings and links, and layouts that adapt to different screen sizes. We aim to support keyboard navigation, browser zoom and assistive technologies.</p><p>You can adjust text size and display settings using your browser or device. If you have difficulty with any feature, please contact us.</p></div><h2>Current accessibility status</h2><div class=\"privacy-block\"><p>We have not yet verified full conformance with WCAG 2.2 Level AA. Some interactive features, images, downloadable documents or external booking and enquiry forms may present accessibility difficulties. We welcome feedback to help us identify and address barriers.</p></div><h2>Requesting information or reasonable adjustments</h2><div class=\"privacy-block\"><p>If you need information in an alternative format, assistance with an enquiry form, or adjustments to support communication, sensory or access needs, please get in touch. We will discuss your individual requirements and available alternatives.</p></div><h2>Reporting accessibility problems</h2><div class=\"privacy-block\"><p>Please tell us which page or feature you were using, the difficulty you experienced and, if helpful, the browser or assistive technology you were using. Please avoid including sensitive clinical information in your accessibility feedback.</p><p>Email: <a href=\"mailto:lisa@autismassessmentsfarnham.co.uk\">lisa@autismassessmentsfarnham.co.uk</a><br>Telephone: <a href=\"tel:+447387697876\">07387 697876</a></p><p>We will review your feedback and aim to provide a suitable alternative where possible.</p><a class=\"btn\" href=\"/contact/\" data-link>Contact our team</a></div><h2>Reviewing this statement</h2><div class=\"privacy-block\"><p>We intend to review this statement as the website changes and accessibility testing is carried out.</p><p><strong>Last updated:</strong> 14 December 2026.</p></div></section>";
const sitemap=(await readFile('sitemap.xml','utf8')).replace('</urlset>',[accessibilityPath,profilePath,directoryPath,...newLocationPaths].map(p=>'  <url><loc>'+canonical+p+'</loc></url>').join('\n')+'\n</urlset>');
const routes=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(x=>new URL(x[1])).map(u=>{if(u.origin!==canonical)throw Error('Unexpected sitemap origin');return u.pathname});
if(routes.length!==30+newLocationPaths.length)throw Error('Unexpected canonical route count');
const aliases=['/services','/copy-of-faq','/recommended-services'];
// Keep enquiry pathways functional, but do not target transactional forms in organic search.
const nonIndexable=['/adult-pre-booking','/child-pre-booking'];
const searchRoutes=routes.filter(route=>!nonIndexable.includes(route));

// Production pages are directory index files. Use the same trailing-slash URLs in every SEO signal.
const publicPath=route=>route==='/'?'/':route.replace(/\/+$/,'')+'/';
const publicRoutes=new Set([...routes,...aliases]);
const legacyTargets={'/services':'/choose-your-assessment','/copy-of-faq':'/local-resources','/recommended-services':'/local-resources'};
const normalPath=path=>publicPath(legacyTargets[path]||path);
function alignLinks(html){
 return html.replace(/(href=["'])(\/[a-z0-9-]+)(?=[#?"'])/gi,(m,p,path)=>publicRoutes.has(path)?p+normalPath(path):m);
}
function alignAbsolute(html){
 return html.replace(/https:\/\/www\.autismassessmentsfarnham\.co\.uk(\/[a-z0-9-]+)(?=[#?"'<\s])/gi,(m,path)=>publicRoutes.has(path)?canonical+normalPath(path):m);
}
// CTR improvements based on the pre-launch Search Console baseline. No new clinical claims.
const searchCopy={
 '/adult-autism-assessment':{"title": "Private Adult Autism Assessment | Farnham, Surrey", "description": "Private adult autism assessment in Farnham, Surrey, for £1,995. Find out what happens at your appointment and what your diagnostic report includes."},
 '/adult-adhd-assessment':{"title": "Private Adult ADHD Assessment | Farnham, Surrey", "description": "Private adult ADHD assessment in Farnham, Surrey, for £1,795. Includes a face-to-face appointment and written report. The clinic does not prescribe medication."},
 '/child-adhd-assessment':{"title": "Private Child ADHD Assessment (5+) | Farnham, Surrey", "description": "Private ADHD assessments for children aged 5 and over in Farnham, Surrey. The £1,795 fee includes a face-to-face appointment and a written report."},
 '/combined-child-autism-adhd-assessment':{"title": "Combined Autism & ADHD Assessment for Children | Farnham", "description": "Explore a combined autism and ADHD assessment for children aged 5 and over in Farnham, Surrey. See what the £2,995 fee covers and how to book."},
 '/combined-adult-autism-adhd-assessment':{"title": "Combined Autism & ADHD Assessment for Adults | Farnham", "description": "A combined adult autism and ADHD assessment in Farnham, Surrey, costs £2,995. Learn how the team considers both conditions and what happens next."},
 '/child-autism-assessment':{"title": "Private Child Autism Assessment (2–17) | Farnham, Surrey", "description": "Private autism assessments for ages 2–17 in Farnham, Surrey. The £1,995 fee includes a face-to-face appointment, a detailed report and a feedback call."},
 '/':{title:'Private Autism & ADHD Assessments Farnham | Surrey Clinic',description:'Private face-to-face autism and ADHD assessments for adults and children in Farnham, Surrey. Typical enquiry-to-clinic wait: 1–3 weeks. Explore fees and assessment options.'},
 '/fees':{title:'Autism & ADHD Assessment Costs & Fees | Farnham, Surrey',description:'Compare private autism, ADHD and combined assessment fees for adults and children in Farnham, Surrey. See what is included, report and feedback arrangements, and how to enquire.'},
 '/faq':{title:'Autism & ADHD Assessment FAQs | Fees, Reports & Wait Times',description:'Find answers about private autism and ADHD assessments in Farnham, Surrey: assessment steps, waiting times, fees, reports, feedback, PDA and female presentation.'},
 '/adult-assessments':{title:'Private Adult Autism & ADHD Assessments | Farnham, Surrey',description:'Explore private adult autism, ADHD and combined assessment pathways at our Farnham clinic. Compare the assessment options, fees and how to get started.'},
 '/pda-demand-avoidant-presentation':{title:'PDA (Demand Avoidance) & Autism Assessment | Farnham',description:'Learn about PDA and demand-avoidant presentations within autism assessment pathways at Autism Assessments Farnham, Surrey. Explore assessment options and support.'}
};
for(const [p,page] of Object.entries(locationPages))searchCopy[p]={title:page.title,description:page.description};
searchCopy[profilePath]={title:profileTitle,description:profileDescription};
searchCopy[directoryPath]={title:directoryTitle,description:directoryDescription};
function updateSearchCopy(html,route){
 const copy=searchCopy[route];if(!copy)return html;
 const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;');
 return html.replace(/<title>[\s\S]*?<\/title>/,()=>'<title>'+esc(copy.title)+'</title>')
 .replace(/(<meta name="description" content=")[^"]*(")/,(_,a,b)=>a+esc(copy.description)+b)
 .replace(/(<meta property="og:title" content=")[^"]*(")/,(_,a,b)=>a+esc(copy.title)+b)
 .replace(/(<meta property="og:description" content=")[^"]*(")/,(_,a,b)=>a+esc(copy.description)+b)
 .replace(/(<meta name="twitter:title" content=")[^"]*(")/,(_,a,b)=>a+esc(copy.title)+b)
 .replace(/(<meta name="twitter:description" content=")[^"]*(")/,(_,a,b)=>a+esc(copy.description)+b)
 .replace(/(<script[^>]*id="seo-schema"[^>]*>)([\s\S]*?)(<\/script>)/,(_,a,b,z)=>{try{const s=JSON.parse(b);for(const node of s['@graph']||[]){if(node['@type']==='WebPage'){node.name=copy.title;node.description=copy.description}}return a+JSON.stringify(s)+z}catch{return a+b+z}});
}

// Ensure the consent allowlist covers every intended public information route.
const analyticsRoutes=searchRoutes.filter(route=>route!==accessibilityPath);
consentScript=consentScript.replace(/const allowed=new Set\(\[[^\n]+\]\);/,'const allowed=new Set('+JSON.stringify(analyticsRoutes)+');').replace("const key='farnham_analytics_consent_v2'","const key='farnham_analytics_consent_v3'").replace("const old=JSON.parse(localStorage.getItem('farnham_analytics_consent_v1')||'null');if(old?.value==='deny'&&old.expires>Date.now())choice='deny'","for(const previous of ['farnham_analytics_consent_v2','farnham_analytics_consent_v1']){const old=JSON.parse(localStorage.getItem(previous)||'null');if(old?.value==='deny'&&old.expires>Date.now())choice='deny'}");
const consentAllowlist=JSON.parse(consentScript.match(/const allowed=new Set\((\[[^\n]+\])\);/)[1]);
if(consentAllowlist.length!==analyticsRoutes.length||analyticsRoutes.some(route=>!consentAllowlist.includes(route)))throw Error('Public consent route coverage mismatch');
const [a1,a2,a3,a4]=await Promise.all(['app1.js','app2.js','app3.js','app4.js'].map(p=>readFile(p,'utf8')));
const a4WithAccessibility=a4.replace('const seoMeta={','routes['+JSON.stringify(accessibilityPath)+']='+JSON.stringify(accessibilityMain)+';\nconst seoMeta={\n'+JSON.stringify(accessibilityPath)+':'+JSON.stringify({title:accessibilityTitle,description:accessibilityDescription,canonical:accessibilityPath})+',');
if(a4WithAccessibility===a4)throw Error('Accessibility route insertion failed');
const a4WithProfile=a4WithAccessibility.replace('const seoMeta={','routes['+JSON.stringify(profilePath)+']='+JSON.stringify(profileMain)+';\nconst seoMeta={\n'+JSON.stringify(profilePath)+':'+JSON.stringify({title:profileTitle,description:profileDescription,canonical:profilePath})+',');
const a4WithLocations=a4WithProfile.replace('const seoMeta={','Object.assign(routes,'+JSON.stringify(Object.fromEntries(Object.entries(locationPages).map(([p,v])=>[p,v.main])))+');\nconst seoMeta={\n'+Object.entries(locationPages).filter(([p])=>newLocationPaths.includes(p)).map(([p,v])=>JSON.stringify(p)+':'+JSON.stringify({title:v.title,description:v.description,canonical:p})).join(',\n')+',');
const prefix=a4WithLocations.slice(0,a4WithLocations.indexOf('function setMeta('));
const rawMeta=new Function([a1,a2,a3,prefix,'return seoMeta;'].join('\n'))();
const pageInventory=inventory([...routes,'/blog'],{...rawMeta,...searchCopy,'/blog':{title:'News & articles | Autism & ADHD Farnham',description:'Information and updates from Autism & ADHD Assessments Farnham.'}},[...nonIndexable,'/blog']);
const directoryMain=directoryHTML(pageInventory);
const listed=[...directoryMain.matchAll(/data-directory-page="([^"]+)"/g)].map(x=>x[1]);
if(listed.length!==pageInventory.length||new Set(listed).size!==listed.length||pageInventory.some(p=>!listed.includes(p.path)))throw Error('HTML sitemap inventory mismatch');
const a4WithDirectory=a4WithLocations.replace('const seoMeta={','routes['+JSON.stringify(directoryPath)+']='+JSON.stringify(directoryMain)+';\nconst seoMeta={\n'+JSON.stringify(directoryPath)+':'+JSON.stringify({title:directoryTitle,description:directoryDescription,canonical:directoryPath})+',');
// Production homepage is already fully prerendered. Do not download or execute
// the route database or SPA renderer for a document which uses native links.
const homeRuntimeStart=a4WithDirectory.indexOf('function wireBrandButtons(){');
const homeRuntimeEnd=a4WithDirectory.indexOf('/* Clinical service terms',homeRuntimeStart);
const menuRuntimeStart=a4WithDirectory.indexOf("const menuToggle=document.querySelector('.menu-toggle');");
const menuRuntimeEnd=a4WithDirectory.indexOf('window.onpopstate=',menuRuntimeStart);
const carouselRuntimeStart=a4WithDirectory.indexOf('/* clinician-carousel-arrow delegated controls */');
if([homeRuntimeStart,homeRuntimeEnd,menuRuntimeStart,menuRuntimeEnd,carouselRuntimeStart].some(n=>n<0))throw Error('Homepage interaction extraction failed');
// Only event-driven behaviour remains at runtime. Initial appearance is built into HTML.
const homeRuntime=[
 "'use strict';",
 a4WithDirectory.slice(menuRuntimeStart,menuRuntimeEnd).split('// Account for the sticky header')[0],
 a4WithDirectory.slice(carouselRuntimeStart)
].join('\n');
new Function(homeRuntime);
await writeFile(join(out,'home-interactions.js'),homeRuntime);
const routeContent=new Function([a1,a2,a3,a4WithDirectory.slice(0,a4WithDirectory.indexOf('function setMeta(')),'return routes;'].join('\n'))();
// The main age range and form belong in the first split section, before the original specialist panel.
const childAutismMain=routeContent['/child-autism-assessment'];
const childSections=[...childAutismMain.matchAll(/<section\b[^>]*>[\s\S]*?<\/section>/g)].map(m=>m[0]);
const [,childIntro,childEarlyYears]=childSections;
if(!childIntro?.includes('class="split"')||!childIntro.includes('<span style="white-space:nowrap;font:inherit!important;letter-spacing:inherit">aged 2–17</span></h2>')||
   !childIntro.includes('href="/child-pre-booking" data-link>Child Pre-Booking Form</a>')||
   childIntro.indexOf('aged 2–17')>childIntro.indexOf('Child Pre-Booking Form')||
   !childEarlyYears?.includes('Joint face-to-face assessment for under-fives')||
   !childEarlyYears.includes('For children aged 2–4')||
   !childEarlyYears.includes('<a class="btn" href="/child-pre-booking" data-link>Child Pre-Booking Form</a>')||
   !childEarlyYears.includes('<a class="btn btn-outline" href="/autism-assessment-under-fives" data-link>Assessments for ages 2–4</a>')||
   childEarlyYears.indexOf('Child Pre-Booking Form')>childEarlyYears.indexOf('Assessments for ages 2–4')||
   childAutismMain.split('href="/autism-assessment-under-fives"').length!==2||
   !childAutismMain.includes('<strong>Age:</strong> 2–17 years.')||
   (childAutismMain.match(/class="section early-years-feature"/g)||[]).length!==1)
   throw Error('Child Autism needs the 2–17 introduction and booking link, then both booking and assessment buttons in the 2–4 panel.');
await writeFile('portal/generated-page-inventory.json',JSON.stringify(pageInventory));
const schemaFunction=a4WithLocations.slice(a4WithLocations.indexOf('function buildSeoGraph('),a4WithLocations.indexOf('function updateSeo('));
const makeProfileGraph=new Function('liveOrigin',schemaFunction+'\nreturn buildSeoGraph;')(canonical);
for(const route of [...routes,...aliases,'/siteadmin']){
 const path=join(route.slice(1),'index.html');
 let html=await readFile(newLocationPaths.includes(route)?'autism-adhd-assessments-surrey/index.html':route===profilePath?'our-team/index.html':route===directoryPath?'privacy-policy/index.html':route===accessibilityPath?'privacy-policy/index.html':path,'utf8');
 if(newLocationPaths.includes(route)){
   const page=locationPages[route];
   html=html.replace(/<head>[\s\S]*?<\/head>/,head=>head.replaceAll(canonical+'/autism-adhd-assessments-surrey',canonical+route).replace(/(<script[^>]*id="seo-schema"[^>]*>)([\s\S]*?)(<\/script>)/,(_,a,b,z)=>{const graph=JSON.parse(b);for(const node of graph['@graph']||[]){if(node['@type']==='BreadcrumbList'){const last=node.itemListElement.at(-1);last.name=page.name;last.item=canonical+route;}}return a+JSON.stringify(graph)+z;}));
   html=html.replace('data-review-path="/autism-adhd-assessments-surrey"','data-review-path="'+route+'"');
 }
 if(route===profilePath){
  html=html.replace(/<head>[\s\S]*?<\/head>/,head=>head.replaceAll(canonical+'/our-team',canonical+profilePath));
  html=html.replace('data-review-path="/our-team"','data-review-path="'+profilePath+'"');
 }
 if(route===directoryPath){
  html=html.replace(/<head>[\s\S]*?<\/head>/,head=>head.replaceAll(canonical+'/privacy-policy',canonical+directoryPath));
  html=html.replace('data-review-path="/privacy-policy"','data-review-path="'+directoryPath+'"');
 }
 if(route===accessibilityPath){
   html=html.replaceAll(canonical+'/privacy-policy',canonical+accessibilityPath).replaceAll('Privacy Policy','Accessibility Statement').replaceAll('Privacy and data handling information for Autism &amp; ADHD Assessments Farnham.',accessibilityDescription).replaceAll('Privacy and data handling information for Autism & ADHD Assessments Farnham.',accessibilityDescription).replaceAll('data-review-path="/privacy-policy"','data-review-path="/accessibility-statement"');
 }
 if(route!=='/siteadmin'){
   if(!html.includes('<h1>')||!html.includes('noindex,nofollow'))throw Error('Invalid input page: '+route);
   html=html.replace(/<meta name="robots" content="noindex,nofollow">/,(aliases.includes(route)||nonIndexable.includes(route))?'<meta name="robots" content="noindex,follow">':'<meta name="robots" content="index,follow">').replace('preview intentionally noindex','production');
   html=html.replaceAll('Private Autism, ADHD and combined assessments in Farnham, Surrey.','Private Autism, ADHD and combined<br>assessments in Farnham, Surrey. Welcoming clients from across the UK.');
   // Accessibility statement link on every public page.
   const privacyFooter='<a href="/privacy-policy" data-link>Privacy & data handling</a>';
   const accessFooter='<a href="/accessibility-statement" data-link>Accessibility statement</a>';
   html=html.includes(privacyFooter)?html.replace(privacyFooter,privacyFooter+accessFooter):html.replace('<div class="footer-bottom">','<div class="footer-bottom">'+accessFooter);
   if(!html.includes(accessFooter))throw Error('Missing accessibility footer link: '+route);
   // Separate local navigation and website policies without adding another footer column.
   html=html.replace(/<footer class="footer">[\s\S]*?<\/footer>/,footer=>{
     const areaLinks=[...footer.matchAll(/<a\s+href="\/autism-adhd-assessments-(?:surrey|hampshire)\/?"[^>]*>[\s\S]*?<\/a>/g)].map(match=>match[0]);
     if(areaLinks.length===2){
       for(const link of areaLinks)footer=footer.replace(link,'');
       footer=footer.replace(/(<a\s+href="\/contact\/?"[^>]*>[\s\S]*?<\/a>)/,'$1<div class="footer-subgroup" style="margin-top:24px"><strong style="display:block;text-transform:uppercase;font-family:DM Sans,Arial,sans-serif;font-size:14px;font-weight:600;letter-spacing:.065em;line-height:1.4;margin:0 0 12px">AREAS SERVED</strong>'+areaLinks.join('')+'<details class="footer-location-list"><summary>More local areas</summary>'+newLocationPaths.filter(p=>locationPages[p].slug===locationPages[p].region).map(p=>'<a href="'+p+'" data-link>'+locationPages[p].name+'</a>').join('')+'<a href="/sitemap" data-link>View all locations</a>'+'</details></div>');
     }
     footer=footer.replace(privacyFooter+accessFooter,'<div class="footer-subgroup" style="margin-top:24px"><strong style="display:block;text-transform:uppercase;font-family:DM Sans,Arial,sans-serif;font-size:14px;font-weight:600;letter-spacing:.065em;line-height:1.4;margin:0 0 12px">WEBSITE INFORMATION</strong>'+privacyFooter+accessFooter+'</div>');
     return footer;
   });
   // Lisa's 14 December amendments apply to the shared header, footer and reviews on every page.
   html=html.replace(/https:\/\/www\.google\.com\/maps\/search\/\?api=1(?:&amp;|&)query=(?:The\+Annexe\+3\+Leigh\+Lane\+Farnham\+GU9\+8HP|3%20Leigh%20Lane%2C%20Farnham%2C%20Surrey%20GU9%208HP)/g,'https://www.google.com/maps/search/?api=1&query=Autism%20Assessments%20Farnham&query_place_id=ChIJI6on1B0tdEgRGyBduzPQizM');
   html=html.replaceAll('serving Surrey and North Hampshire.','welcoming clients from across the UK, including Surrey and North Hampshire.');
   html=html.replaceAll('https://share.google/MRKA1njH1vPKj84og','https://www.google.com/maps/search/?api=1&amp;query=Autism%20Assessments%20Farnham&amp;query_place_id=ChIJI6on1B0tdEgRGyBduzPQizM');
   // Manually verified Google review snapshot: update only from the correct business profile.
   // Use exact publicly displayed reviewer names and short verified excerpts of published feedback; do not include assessment details.
   html=html.replaceAll('Rated 5.0 by families and clients','Read our latest Google reviews').replace(/<div class="google-rating-row">[\s\S]*?<\/div>/g,()=>"<div class=\"google-rating-row\"><span class=\"google-score\">5.0 out of 5</span><span class=\"google-stars\" aria-label=\"5 out of 5 stars\">★★★★★</span><span class=\"google-count\">21 Google reviews</span></div><div class=\"google-review-checked\">Last checked <time datetime=\"2026-12-15\">15 December 2026</time></div>");
   html=html.replace(/(<div class="google-review-grid">)[\s\S]*?<\/article>(?=\s*<\/div>)/g,(_,opening)=>opening+"<article class=\"google-review-card\"><div class=\"google-stars\" aria-label=\"5 out of 5 stars\">★★★★★</div><p>“The entire process was thorough, professional and handled with genuine care and understanding.”</p><div class=\"google-review-meta\"><strong>Sara Wiesinger · Latest review</strong><time datetime=\"2026-11-20\">20 November 2026</time></div></article>\n<article class=\"google-review-card\"><div class=\"google-stars\" aria-label=\"5 out of 5 stars\">★★★★★</div><p>“We would highly recommend the team to any family going through a similar journey.”</p><div class=\"google-review-meta\"><strong>Charlotte Howard</strong><time datetime=\"2026-10-21\">21 October 2026</time></div></article>\n<article class=\"google-review-card\"><div class=\"google-stars\" aria-label=\"5 out of 5 stars\">★★★★★</div><p>“We were extremely satisfied with the service and would wholeheartedly recommend it.”</p><div class=\"google-review-meta\"><strong>Tara Coe</strong><time datetime=\"2026-04-07\">7 April 2026</time></div></article>");
   html=html.replace('<a href="/child-autism-assessment" data-link>Child Autism Assessment</a>','<a href="/child-autism-assessment" data-link>Child Autism Assessment</a><a href="/autism-assessment-under-fives" data-link>Under-five Autism Assessment (Ages 2–4)</a>');
   html=html.replace('Our National Autistic Society listing','Listed in the National Autistic Society’s Autism Services Directory');
   html=html.replace('<div class="footer-bottom">',"<div class=\"footer-regulatory-row\" style=\"grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;padding:16px 0\"><div><strong>Professional registration &amp; safeguarding</strong><p style=\"margin:4px 0 0\">All staff hold enhanced DBS checks.</p></div><div style=\"display:flex;flex-direction:column;align-items:flex-end;gap:8px;margin-left:auto;max-width:100%\"><span>Check individual clinician registrations</span><div class=\"footer-regulatory-controls\" style=\"display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:10px\"><a href=\"https://www.hcpc-uk.org/check-the-register/\" target=\"_blank\" rel=\"noopener noreferrer\" aria-label=\"Check HCPC registered register\" style=\"display:inline-flex;align-items:center;justify-content:center;width:94px;height:82px;box-sizing:border-box;padding:8px;background:white;border-radius:6px\"><img src=\"/assets/regulators/hcpc.png\" alt=\"HCPC registered\" width=\"78\" height=\"66\" style=\"display:block;width:100%;height:100%;object-fit:contain\"></a><a href=\"https://www.gmc-uk.org/registers\" target=\"_blank\" rel=\"noopener noreferrer\" aria-label=\"Check General Medical Council register\" style=\"display:inline-flex;align-items:center;justify-content:center;width:94px;height:82px;box-sizing:border-box;padding:8px;background:white;border-radius:6px\"><img src=\"/assets/regulators/gmc.png\" alt=\"General Medical Council\" width=\"78\" height=\"66\" style=\"display:block;width:100%;height:100%;object-fit:contain\"></a><a href=\"https://www.nmc.org.uk/registration/search-the-register/\" target=\"_blank\" rel=\"noopener noreferrer\" aria-label=\"Check Nursing and Midwifery Council register\" style=\"display:inline-flex;align-items:center;justify-content:center;width:94px;height:82px;box-sizing:border-box;padding:8px;background:white;border-radius:6px\"><img src=\"/assets/regulators/nmc.png\" alt=\"Nursing and Midwifery Council\" width=\"78\" height=\"66\" style=\"display:block;width:100%;height:100%;object-fit:contain\"></a></div></div></div><div class=\"footer-bottom\">");
   html=html.replace(/(<div class="footer-bottom">\s*<span>[\s\S]*?)(<\/span>)/,(_,a,z)=>a+' <a class="footer-sitemap-link" href="/sitemap" data-link>Sitemap</a>'+z);
   html=html.replace('<span>Web design by <a','<span style="margin-left:auto!important;text-align:right">Web design by <a');
   html=html.replace(/<div\s+class="preview-bar"[^>]*>[\s\S]*?<\/div>/gi,'');
   if(/DEVELOPMENT PREVIEW|class="preview-bar"/i.test(html))throw Error('Development banner leaked into production: '+route);
   if(!routeContent[route])throw Error('Missing prerendered content '+route);
   html=html.replace('<head>','<head><script id="promovo-analytics-consent">'+consentScript+'</script>');
   html=html.replace(/<main id="app">[\s\S]*?<\/main>/,()=>'<main id="app">'+routeContent[route]+'</main>');
   const pricedAssessment=["/adult-autism-assessment", "/adult-adhd-assessment", "/child-adhd-assessment", "/combined-child-autism-adhd-assessment", "/combined-adult-autism-adhd-assessment", "/child-autism-assessment"].includes(route);
   if(pricedAssessment||route===directoryPath||route===profilePath||route==='/our-team'||route==='/'||Object.hasOwn(locationPages,route)){
     const oldGraph=html.match(/<script[^>]*id="seo-schema"[^>]*>([\s\S]*?)<\/script>/)?.[1];
     const web=oldGraph?JSON.parse(oldGraph)['@graph']?.find(x=>x['@type']==='WebPage'):null;
     const info=searchCopy[route]||{title:web?.name||'Meet the clinical team | Autism Assessments Farnham',description:web?.description||'Meet our multidisciplinary clinical team.'};
     const graph=makeProfileGraph({...info,canonical:route},routeContent[route]);
     if(pricedAssessment){
       const offer=graph['@graph'].find(n=>n['@type']==='Service')?.offers;
       if(!offer||!info.description.includes('£'+offer.price.toLocaleString('en-GB')))throw Error('Check assessment fee '+route);
     }
     html=html.replace(/(<script[^>]*id="seo-schema"[^>]*>)[\s\S]*?(<\/script>)/,(_,a,z)=>a+JSON.stringify(graph)+z);
     if(route===profilePath)html=html.replace(/(<meta property="og:image" content=")[^"]+(")/,(_,a,z)=>a+canonical+'/images/clinicians/lisa-mayatt.webp'+z);
   }
   // Accessible visible labels, semantic headings and stable portrait geometry.
   html=html.replaceAll('aria-label="Autism &amp; ADHD Assessments Farnham home"','aria-label="Autism &amp; ADHD Farnham home"').replaceAll('aria-label="Autism & ADHD Assessments Farnham home"','aria-label="Autism &amp; ADHD Farnham home"');
   if(route==='/'){
     html=html.replace(/(<main id="app">)[\s\S]*?(<\/main>)/,main=>main.replace(/<h4\b/g,'<h3').replace(/<\/h4>/g,'</h3>'));
     // Build the portrait wrappers ahead of time instead of mutating every image after paint.
     html=html.replace(/(<a class="clinician-card[^"]*"[^>]*>\s*)(<img\b[^>]*>)/g,'$1<span class="portrait-frame">$2</span>');
     // Static wrappers already fulfil the portrait script's sole purpose on home.
     if(html.includes('class="portrait-frame"'))html=html.replace(/<script\s+src="\/portrait-polish\.js[^"]*"[^>]*><\/script>/g,'');
   }
   // Emit the final homepage DOM without requiring a post-load rearrangement.
   if(route==='/'){
     const local=html.match(/<section\b[^>]*class="[^"]*\blocal-reach-section\b[^"]*"[^>]*>[\s\S]*?<\/section>/i);
     if(local){html=html.replace(local[0],'').replace('<footer class="footer">',()=>local[0]+'<footer class="footer">');}
     html=html.replace(/(<footer class="footer">[\s\S]*?<\/footer>)/,footer=>footer.replace(/<span>\s*South Farnham, Surrey\s*<\/span>/,'<a href="https://www.google.com/maps/search/?api=1&amp;query=Autism%20Assessments%20Farnham&amp;query_place_id=ChIJI6on1B0tdEgRGyBduzPQizM" target="_blank" rel="noopener noreferrer" aria-label="The Annexe, 3 Leigh Lane, Farnham, Surrey GU9 8HP — view on Google Maps">The Annexe, 3 Leigh Lane<br>Farnham, Surrey GU9 8HP</a>'));
     // Preserve the precise approved button styles without applying thousands of CSSOM writes after load.
     const buttonStyle="background:var(--home-cta-bg,#C29A1A)!important;background-color:var(--home-cta-bg,#C29A1A)!important;border-color:var(--home-cta-bg,#C29A1A)!important;color:#102E20!important;font-family:DM Sans,Arial,sans-serif!important;font-size:var(--public-cta-font,13px)!important;font-weight:700!important;font-style:normal!important;letter-spacing:var(--public-cta-tracking,.065em)!important;line-height:1.35!important;text-transform:uppercase!important;box-shadow:var(--home-cta-shadow,0 3px 10px rgba(35,66,45,.10))!important;transform:var(--home-cta-transform,translateY(0))!important";
     html=html.replace(/<(?:a|button)\b[^>]*>/gi,tag=>{
       if(!/\bclass="[^"]*\bbtn\b[^"]*"/.test(tag))return tag;
       if(/\bstyle="/.test(tag))return tag.replace(/style="([^"]*)"/,(_,old)=>'style="'+old.replace(/;?$/,';')+buttonStyle+'"');
       return tag.replace(/>$/,' style="'+buttonStyle+'">');
     });
   }
   // The live homepage needs only its own interactions; all other routes remain unchanged.
   if(route==='/'){
     html=html.replace(/<script\s+src="\/app[1-4]\.js[^"]*"[^>]*><\/script>/g,'');
     html=html.replace(/(<script\s+src="\/navigation-review\.js[^>]*>)/,'<script defer src="/home-interactions.js?v='+releaseVersion+'"></script>$1');
     if(!html.includes('/home-interactions.js?v='))throw Error('Homepage interaction script missing');
     // These pages are native documents; no initial client navigation or route replacement.
     if(/<script\s+src="\/app[1-4]\.js/.test(html))throw Error('Homepage route bundle still present');
   }
   // Expose the already-prioritised hero photo as a real, static image for LCP.
   // Only the first hero within main is changed. Its original colour veil remains CSS.
   html=html.replace(/(<main id="app">\s*<section\b[^>]*class="[^"]*\b(?:mock-hero|page-hero)\b[^"]*"[^>]*>)/,opening=>opening+"<picture class=\"hero-media\" aria-hidden=\"true\"><source media=\"(max-width: 760px)\" srcset=\"/images/site/woodland-mobile.webp\"><img src=\"/images/site/woodland.webp\" srcset=\"/images/site/woodland.webp 1600w\" sizes=\"100vw\" alt=\"Sunlight through woodland trees\" width=\"1600\" height=\"1066\" loading=\"eager\" fetchpriority=\"high\" decoding=\"async\"></picture>");
   html=html.replace(/(\/(?:app[1-4]\.js|styles\.css|portrait-polish\.(?:css|js)|client-review-nov23\.css|navigation-review\.js)\?v=)[^"']+/g,(_,prefix)=>prefix+releaseVersion);
 }
 await mkdir(join(out,route.slice(1)),{recursive:true});
 let outputHtml=route==='/siteadmin'?html:carouselSizes(localise(optimise(alignAbsolute(alignLinks(updateSearchCopy(html,route)))),{html:true}));
 // Strip the public homepage verification label after all prerendering and media transformations.
 // Keep review publication dates and the private reporting timestamp unchanged.
 if(route==='/'){
   outputHtml=outputHtml.replace('/client-review-nov23.css?','/home-review.css?').replace('/styles.css?','/home-styles.css?');
   outputHtml=outputHtml.replace(/<div\b[^>]*class="[^"]*\bgoogle-review-checked\b[^"]*"[^>]*>[\s\S]*?<\/div>/gi,'');
   if(/google-review-checked|Last checked\s*(?:<[^>]+>\s*)*15 December 2026/i.test(outputHtml))throw Error('Unwanted homepage review verification label');
 }
 if(route!=='/siteadmin')outputHtml=mobileButtonLabels(outputHtml);
 await writeFile(join(out,path),outputHtml);
}
for(const file of ['app1.js','app2.js','app3.js','app4.js','styles.css','client-review-nov23.css','portrait-polish.css','portrait-polish.js','navigation-review.js','favicon.svg','logo-header.jpg','logo-main.jpg','sitemap.xml']){
 let contents=file==='app4.js'?Buffer.from(a4WithDirectory):await readFile(file);
 if(file==='sitemap.xml')contents=Buffer.from('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+pageInventory.filter(p=>p.indexable).map(p=>'  <url><loc>'+canonical+p.url+'</loc>'+(p.lastUpdated?'<lastmod>'+p.lastUpdated+'</lastmod>':'')+'</url>').join('\n')+'\n</urlset>\n');
 if(/^app[123]\.js$/.test(file))contents=Buffer.from(carouselSizes(localise(optimise(alignLinks(contents.toString())))));
 if(file==='app4.js')contents=Buffer.from(localise(contents.toString(),{metadata:true}).replace("if(/\\.onrender\\.com$/i.test(location.hostname)){","if(false){").replace('function render(path){','function render(path,preserve=false){').replace("  document.getElementById('app').innerHTML=routes[path]||header('Page not found','Please return to the homepage.');","  if(!preserve)document.getElementById('app').innerHTML=routes[path]||header('Page not found','Please return to the homepage.');").replace('\nrender(getReviewRoute());','\nconst initialRoute=getReviewRoute().replace(/\\/+$/,\'\')||\'/\';\nrender(initialRoute,document.body.dataset.prerendered===\'yes\'&&document.body.dataset.reviewPath===initialRoute);'));
 if(file==='app4.js')contents=Buffer.from(contents.toString().replace('  document.title=data.title;','  setMeta(\'robots\', [\'/adult-pre-booking\',\'/child-pre-booking\'].includes(canonicalPath)||legacyCanonical[path]?\'noindex,follow\':\'index,follow\');\n  document.title=data.title;'));
 if(file==='app4.js'){const js=contents.toString();const needle='    a.onclick=e=>{';if(!js.includes(needle))throw Error('Navigation guard not found');contents=Buffer.from(js.replace(needle,needle+'\n      // Fresh documents isolate public analytics from clinical routes.\n      if(location.hostname===\'www.autismassessmentsfarnham.co.uk\')return;'));}
 if(file==='app4.js'){
   let js=contents.toString();
   // Route keys remain slashless internally; URLs and metadata use the public directory paths.
   js=js.replace('function buildSeoGraph(data,html){','function publicPath(path){return path==="/"?"/":path.replace(/\\/+$/,"")+"/";}\nfunction buildSeoGraph(data,html){');
   js=js.replaceAll('liveOrigin+data.canonical','liveOrigin+publicPath(data.canonical)')
     .replaceAll('liveOrigin+path}}','liveOrigin+publicPath(path)}}')
     .replaceAll("liveOrigin+'/fees'","liveOrigin+'/fees/'")
     .replaceAll("liveOrigin+'/our-team#'","liveOrigin+'/our-team/#'")
     .replaceAll("'/ehcp-expert-witness-reports#service'","'/ehcp-expert-witness-reports/#service'")
     .replaceAll("liveOrigin+'/ehcp-expert-witness-reports'","liveOrigin+'/ehcp-expert-witness-reports/'")
     .replace("return path+hash;","return publicPath(path)+hash;")
     .replace("const path=u.searchParams.get('review')||u.pathname;","const path=(u.searchParams.get('review')||u.pathname).replace(/\\/+$/,'')||'/';");
   js=js.replace('function setMeta(name,content){','const publicSeoCopy='+JSON.stringify(searchCopy)+';\nfor(const [path,copy] of Object.entries(publicSeoCopy))if(seoMeta[path])Object.assign(seoMeta[path],copy);\nfunction setMeta(name,content){');
   js=alignLinks(js);
   new Function(js); // Syntax-check generated browser JavaScript before deploying.
   contents=Buffer.from(js);
 }

 if(file.endsWith('.css'))contents=Buffer.from(compactCSS(localise(contents.toString(),{css:true})));
 await writeFile(join(out,file),contents);
 if(file==='client-review-nov23.css')await writeFile(join(out,'home-review.css'),homeReviewCSS(contents.toString()));
 if(file==='styles.css')await writeFile(join(out,'home-styles.css'),homeBaseCSS(contents.toString(),await readFile(join(out,'index.html'),'utf8'),homeRuntime));
}
await cp('assets',join(out,'assets'),{recursive:true});
for(const dir of ['images/clinicians','images/why-choose','images/site']){
 await mkdir(join(out,dir),{recursive:true});
 for(const file of await readdir(dir)){
  if(!file.endsWith('.webp')||/backdrop|garden-clean|reference/.test(file))continue;
  await cp(join(dir,file),join(out,dir,file));
 }
}
await writeFile(join(out,'robots.txt'),(await readFile('SEO-PRODUCTION-ROBOTS.txt','utf8')).trimEnd()+'\nSitemap: '+canonical+'/blog/sitemap.xml\n');
const redirectLines=[...routes.filter(route=>route!=='/').map(route=>route+' '+publicPath(route)+' 301'),...Object.entries(legacyTargets).flatMap(([from,to])=>[from+' '+publicPath(to)+' 301',publicPath(from)+' '+publicPath(to)+' 301'])];
await writeFile(join(out,'_redirects'),redirectLines.join('\n')+'\n');
// Prevent internal review notes from reaching any canonical page or browser-rendered route.
const internalReview=/(?:remain subject to clinical approval|clinically approved before launch|New clinician coming soon|Details to follow|current information states that ADHD assessment|DEVELOPMENT PREVIEW)/i;
const knownRoutes=new Set([...routes,...aliases,'/siteadmin','/blog']);
const issues=[];
for(const route of routes){
 const h=await readFile(join(out,route.slice(1),'index.html'),'utf8');
 const main=h.match(/<main id="app">([\s\S]*?)<\/main>/i)?.[1]||'';
 if(internalReview.test(main))throw Error('Internal review wording: '+route);
 if((main.match(/<h1(?:\s[^>]*)?>/gi)||[]).length!==1)issues.push(route+': H1 count');
 if((h.match(/<title>/gi)||[]).length!==1)issues.push(route+': title count');
 if((h.match(/rel="canonical"/gi)||[]).length!==1||!h.includes('href="'+canonical+publicPath(route)+'"'))throw Error('Canonical URL mismatch: '+route);
 for(const m of h.matchAll(/href="(\/[^"#?]*)/g)){
   const target=m[1].replace(/\/$/,'')||'/';
   if(target.startsWith('/images/')){await readFile(join(out,target.slice(1)));continue;}
   if(!knownRoutes.has(target)&&!['/favicon.svg','/styles.css','/home-styles.css','/portrait-polish.css','/client-review-nov23.css','/home-review.css','/sitemap.xml','/image-sitemap.xml'].includes(target))issues.push(route+': unknown internal link '+target);
 }
}
for(const file of ['app1.js','app2.js','app3.js','app4.js'])if(internalReview.test(await readFile(join(out,file),'utf8')))throw Error('Internal review wording in '+file);
console.log('Launch QA: '+routes.length+' canonical pages checked; '+issues.length+' structural/internal-link warnings. '+JSON.stringify([...new Set(issues)]));
for(const route of routes){const h=await readFile(join(out,route.slice(1),'index.html'),'utf8');if((h.match(/id="promovo-analytics-consent"/g)||[]).length!==1)throw Error('Consent setup missing or duplicated: '+route);}
if(/G-5MNQV5SD5Z|GTM-5ZFTWQPC|GTM-W79X5BPC/.test(await readFile(join(out,'siteadmin','index.html'),'utf8')))throw Error('Google tag leaked into private portal');
if(consentScript.includes('GTM-')||!consentScript.includes('G-5MNQV5SD5Z'))throw Error('Unexpected analytics tag configuration');
const publicSitemap=await readFile(join(out,'sitemap.xml'),'utf8');
if((publicSitemap.match(/<loc>/g)||[]).length!==searchRoutes.length||searchRoutes.some(route=>!publicSitemap.includes('<loc>'+canonical+publicPath(route)+'</loc>')))throw Error('Unexpected public sitemap URL or count');
for(const route of nonIndexable){const h=await readFile(join(out,route.slice(1),'index.html'),'utf8');if(!h.includes('<meta name="robots" content="noindex,follow">')||publicSitemap.includes('<loc>'+canonical+publicPath(route)+'</loc>'))throw Error('Enquiry route indexing protection failed: '+route);}
console.log('Production build: '+searchRoutes.length+' indexable canonical pages, '+nonIndexable.length+' noindex enquiry routes, protected admin gateway, 3 legacy fallbacks; development and source files excluded.');

// Generate a Google image sitemap from the actual published HTML (not decorative CSS).
const xml=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
let imageCount=0,altCount=0,externalCount=0;const uniqueImages=new Set(),entries=[];
for(const route of routes){
 const h=await readFile(join(out,route.slice(1),'index.html'),'utf8');
 const main=h.match(/<main id="app">([\s\S]*?)<\/main>/i)?.[1]||'';
 for(const m of h.matchAll(/<img\b[^>]*>/gi)){
   const alt=m[0].match(/\balt="([^"]*)"/i);
   if(!alt||!alt[1].trim())throw Error('Missing descriptive ALT: '+route+' '+m[0].slice(0,120));
   altCount++;
 }
 const imgs=new Set();
 for(const m of main.matchAll(/<img\b[^>]*>/gi)){
   const raw=m[0].match(/\bsrc="([^"]+)"/i)?.[1];
   if(!raw)continue;
   const u=new URL(raw.replaceAll('&amp;','&'),canonical);
   if(u.protocol!=='https:')continue;
   // Use the exact src URL shown on the page; repeated images use the same URL.
   if(u.origin===canonical)await readFile(join(out,u.pathname.slice(1)));
   else externalCount++;
   imgs.add(u.href);uniqueImages.add(u.href);
 }
 if(imgs.size&&!nonIndexable.includes(route)){imageCount+=imgs.size;entries.push('  <url><loc>'+xml(canonical+publicPath(route))+'</loc>'+[...imgs].map(u=>'<image:image><image:loc>'+xml(u)+'</image:loc></image:image>').join('')+'</url>');}
}
await writeFile(join(out,'image-sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'+entries.join('\n')+'\n</urlset>\n');
console.log('Image SEO QA: '+altCount+' HTML image instances have nonempty ALT; '+uniqueImages.size+' unique content images, '+imageCount+' page/image associations, '+entries.length+' image-bearing pages; '+externalCount+' external image references.');

// Google Search Console ownership verification for the live site.
await cp('google838fa7d524116537.html',join(out,'google838fa7d524116537.html'));

// Verify the production output is independent of the former Wix image CDN.
for(const route of [...routes,...aliases]){
 const h=await readFile(join(out,route.slice(1),'index.html'),'utf8');
 if(/wixstatic\.com|wixsite\.com|wix\.com/i.test(h))throw Error('Former host reference in '+route);
 for(const m of h.matchAll(/\bsrcset="([^"]+)"/gi))for(const item of m[1].split(',')){
  const p=item.trim().split(/\s+/)[0].split('?')[0];if(p.startsWith('/images/'))await readFile(join(out,p.slice(1)));
 }
}
if(externalCount)throw Error('External content image reference remains');
console.log('Media QA: all published content images are local; responsive variants exist; initial prerendered page retained.');

// Only these private routes invoke Pages Functions; public assets stay static.
execFileSync(process.execPath,['scripts/build-admin-cloudflare.mjs','--main-site'],{stdio:'inherit'});
await writeFile(join(out,'_routes.json'),JSON.stringify({version:1,include:['/siteadmin','/siteadmin/*','/promovo-admin','/promovo-admin/*','/blog','/blog/*','/sitemap','/sitemap/','/social-media/*'],exclude:[]}));
await writeFile(join(out,'.assetsignore'),'/_routes.json\n');
await cp('240edd128af343f4a312141fd5579280.txt',join(out,'240edd128af343f4a312141fd5579280.txt'));
await writeFile(join(out,'site-release.txt'),(process.env.CF_PAGES_COMMIT_SHA||execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim())+'\n');
