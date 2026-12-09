import {readFile,writeFile,mkdir,cp,rm,readdir} from 'node:fs/promises';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {optimise} from './image-alt.mjs';
import {localise,carouselSizes} from './localise-media.mjs';
const out='dist';
const canonical='https://www.autismassessmentsfarnham.co.uk';
await rm(out,{recursive:true,force:true});
await mkdir(out,{recursive:true});
const sitemap=await readFile('sitemap.xml','utf8');
const routes=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(x=>new URL(x[1])).map(u=>{if(u.origin!==canonical)throw Error('Unexpected sitemap origin');return u.pathname});
if(routes.length!==27)throw Error('Unexpected canonical route count');
const aliases=['/services','/copy-of-faq','/recommended-services'];
// Keep enquiry pathways functional, but do not target transactional forms in organic search.
const nonIndexable=['/adult-pre-booking','/child-pre-booking'];
const searchRoutes=routes.filter(route=>!nonIndexable.includes(route));
const [a1,a2,a3,a4]=await Promise.all(['app1.js','app2.js','app3.js','app4.js'].map(p=>readFile(p,'utf8')));
const prefix=a4.slice(0,a4.indexOf('function setMeta('));
const routeContent=new Function([a1,a2,a3,prefix,'return routes;'].join('\n'))();
for(const route of [...routes,...aliases,'/siteadmin']){
 const path=join(route.slice(1),'index.html');
 let html=await readFile(path,'utf8');
 if(route!=='/siteadmin'){
   if(!html.includes('<h1>')||!html.includes('noindex,nofollow'))throw Error('Invalid input page: '+route);
   html=html.replace(/<meta name="robots" content="noindex,nofollow">/,(aliases.includes(route)||nonIndexable.includes(route))?'<meta name="robots" content="noindex,follow">':'<meta name="robots" content="index,follow">').replace('preview intentionally noindex','production');
   html=html.replace(/<div\s+class="preview-bar"[^>]*>[\s\S]*?<\/div>/gi,'');
   if(/DEVELOPMENT PREVIEW|class="preview-bar"/i.test(html))throw Error('Development banner leaked into production: '+route);
   if(!routeContent[route])throw Error('Missing prerendered content '+route);
   html=html.replace(/<main id="app">[\s\S]*?<\/main>/,()=>'<main id="app">'+routeContent[route]+'</main>');
   html=html.replace(/(\/(?:app[1-4]\.js|styles\.css|portrait-polish\.(?:css|js)|client-review-nov23\.css|navigation-review\.js)\?v=)[^"']+/g,'$120261209speed1');
 }
 await mkdir(join(out,route.slice(1)),{recursive:true});
 await writeFile(join(out,path),route==='/siteadmin'?html:carouselSizes(localise(optimise(html),{html:true})));
}
for(const file of ['app1.js','app2.js','app3.js','app4.js','styles.css','client-review-nov23.css','portrait-polish.css','portrait-polish.js','navigation-review.js','favicon.svg','logo-header.jpg','logo-main.jpg','sitemap.xml']){
 let contents=await readFile(file);
 if(file==='sitemap.xml')contents=Buffer.from(sitemap.split('\n').filter(line=>!nonIndexable.some(route=>line.includes('<loc>'+canonical+route+'</loc>'))).join('\n'));
 if(/^app[123]\.js$/.test(file))contents=Buffer.from(carouselSizes(localise(optimise(contents.toString()))));
 if(file==='app4.js')contents=Buffer.from(localise(contents.toString(),{metadata:true}).replace("if(/\\.onrender\\.com$/i.test(location.hostname)){","if(false){").replace('function render(path){','function render(path,preserve=false){').replace("  document.getElementById('app').innerHTML=routes[path]||header('Page not found','Please return to the homepage.');","  if(!preserve)document.getElementById('app').innerHTML=routes[path]||header('Page not found','Please return to the homepage.');").replace('\nrender(getReviewRoute());','\nconst initialRoute=getReviewRoute().replace(/\\/+$/,\'\')||\'/\';\nrender(initialRoute,document.body.dataset.prerendered===\'yes\'&&document.body.dataset.reviewPath===initialRoute);'));
 if(file==='app4.js')contents=Buffer.from(contents.toString().replace('  document.title=data.title;','  setMeta(\'robots\', [\'/adult-pre-booking\',\'/child-pre-booking\'].includes(canonicalPath)||legacyCanonical[path]?\'noindex,follow\':\'index,follow\');\n  document.title=data.title;'));
 if(file.endsWith('.css'))contents=Buffer.from(localise(contents.toString(),{css:true}));
 await writeFile(join(out,file),contents);
}
await cp('assets',join(out,'assets'),{recursive:true});
for(const dir of ['images/clinicians','images/why-choose','images/site']){
 await mkdir(join(out,dir),{recursive:true});
 for(const file of await readdir(dir)){
  if(!file.endsWith('.webp')||/backdrop|garden-clean|reference/.test(file))continue;
  await cp(join(dir,file),join(out,dir,file));
 }
}
await cp('SEO-PRODUCTION-ROBOTS.txt',join(out,'robots.txt'));
await cp('_redirects',join(out,'_redirects'));
// Prevent internal review notes from reaching any canonical page or browser-rendered route.
const internalReview=/(?:remain subject to clinical approval|clinically approved before launch|New clinician coming soon|Details to follow|current information states that ADHD assessment|DEVELOPMENT PREVIEW)/i;
const knownRoutes=new Set([...routes,...aliases,'/siteadmin']);
const issues=[];
for(const route of routes){
 const h=await readFile(join(out,route.slice(1),'index.html'),'utf8');
 const main=h.match(/<main id="app">([\s\S]*?)<\/main>/i)?.[1]||'';
 if(internalReview.test(main))throw Error('Internal review wording: '+route);
 if((main.match(/<h1(?:\s[^>]*)?>/gi)||[]).length!==1)issues.push(route+': H1 count');
 if((h.match(/<title>/gi)||[]).length!==1)issues.push(route+': title count');
 if((h.match(/rel="canonical"/gi)||[]).length!==1)issues.push(route+': canonical count');
 for(const m of h.matchAll(/href="(\/[^"#?]*)/g)){
   const target=m[1].replace(/\/$/,'')||'/';
   if(target.startsWith('/images/')){await readFile(join(out,target.slice(1)));continue;}
   if(!knownRoutes.has(target)&&!['/favicon.svg','/styles.css','/portrait-polish.css','/client-review-nov23.css'].includes(target))issues.push(route+': unknown internal link '+target);
 }
}
for(const file of ['app1.js','app2.js','app3.js','app4.js'])if(internalReview.test(await readFile(join(out,file),'utf8')))throw Error('Internal review wording in '+file);
console.log('Launch QA: '+routes.length+' canonical pages checked; '+issues.length+' structural/internal-link warnings. '+JSON.stringify([...new Set(issues)]));
const publicSitemap=await readFile(join(out,'sitemap.xml'),'utf8');
if((publicSitemap.match(/<loc>/g)||[]).length!==searchRoutes.length)throw Error('Unexpected public sitemap count');
for(const route of nonIndexable){const h=await readFile(join(out,route.slice(1),'index.html'),'utf8');if(!h.includes('<meta name="robots" content="noindex,follow">')||publicSitemap.includes('<loc>'+canonical+route+'</loc>'))throw Error('Enquiry route indexing protection failed: '+route);}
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
 if(imgs.size&&!nonIndexable.includes(route)){imageCount+=imgs.size;entries.push('  <url><loc>'+xml(canonical+route)+'</loc>'+[...imgs].map(u=>'<image:image><image:loc>'+xml(u)+'</image:loc></image:image>').join('')+'</url>');}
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
await writeFile(join(out,'_routes.json'),JSON.stringify({version:1,include:['/siteadmin','/siteadmin/*','/promovo-admin','/promovo-admin/*'],exclude:[]}));
await writeFile(join(out,'.assetsignore'),'/_routes.json\n');
await cp('240edd128af343f4a312141fd5579280.txt',join(out,'240edd128af343f4a312141fd5579280.txt'));
await writeFile(join(out,'site-release.txt'),(process.env.CF_PAGES_COMMIT_SHA||execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim())+'\n');
