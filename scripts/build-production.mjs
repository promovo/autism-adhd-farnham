import {readFile,writeFile,mkdir,cp,rm,readdir} from 'node:fs/promises';
import {join} from 'node:path';
const out='dist';
const canonical='https://www.autismassessmentsfarnham.co.uk';
await rm(out,{recursive:true,force:true});
await mkdir(out,{recursive:true});
const sitemap=await readFile('sitemap.xml','utf8');
const routes=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(x=>new URL(x[1])).map(u=>{if(u.origin!==canonical)throw Error('Unexpected sitemap origin');return u.pathname});
if(routes.length!==27)throw Error('Unexpected canonical route count');
const aliases=['/services','/copy-of-faq','/recommended-services'];
for(const route of [...routes,...aliases,'/siteadmin']){
 const path=join(route.slice(1),'index.html');
 let html=await readFile(path,'utf8');
 if(route!=='/siteadmin'){
   if(!html.includes('<h1>')||!html.includes('noindex,nofollow'))throw Error('Invalid input page: '+route);
   html=html.replace(/<meta name="robots" content="noindex,nofollow">/,aliases.includes(route)?'<meta name="robots" content="noindex,follow">':'<meta name="robots" content="index,follow">').replace('preview intentionally noindex','production');
   html=html.replace(/<div\s+class="preview-bar"[^>]*>[\s\S]*?<\/div>/gi,'');
   if(/DEVELOPMENT PREVIEW|class="preview-bar"/i.test(html))throw Error('Development banner leaked into production: '+route);
   html=html.replace(/20261208(?:seo2|forms1|emailonly|contactdesign)/g,'20261208production1');
 }
 await mkdir(join(out,route.slice(1)),{recursive:true});
 await writeFile(join(out,path),html);
}
for(const file of ['app1.js','app2.js','app3.js','app4.js','styles.css','client-review-nov23.css','portrait-polish.css','portrait-polish.js','navigation-review.js','favicon.svg','logo-header.jpg','logo-main.jpg','sitemap.xml']){
 let contents=await readFile(file);
 if(file==='app4.js')contents=Buffer.from(contents.toString().replace("if(/\\.onrender\\.com$/i.test(location.hostname)){","if(false){"));
 await writeFile(join(out,file),contents);
}
await cp('assets',join(out,'assets'),{recursive:true});
for(const dir of ['images/clinicians','images/why-choose']){
 await mkdir(join(out,dir),{recursive:true});
 for(const file of await readdir(dir)){
  if(!file.endsWith('.webp')||/backdrop|garden-clean|reference/.test(file))continue;
  await cp(join(dir,file),join(out,dir,file));
 }
}
await cp('SEO-PRODUCTION-ROBOTS.txt',join(out,'robots.txt'));
console.log('Production build: '+routes.length+' indexable canonical pages, protected admin gateway, 3 legacy fallbacks; development and source files excluded.');
