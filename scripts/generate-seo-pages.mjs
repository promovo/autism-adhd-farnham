import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {join} from 'node:path';
// Compile only trusted local route declarations; no browser code or external network.
const [a1,a2,a3,a4,shell]=await Promise.all(['app1.js','app2.js','app3.js','app4.js','index.html'].map(p=>readFile(p,'utf8')));
const prefix=a4.slice(0,a4.indexOf('function setMeta('));
const builder=a4.slice(a4.indexOf('function buildSeoGraph('),a4.indexOf('function updateSeo('));
const {routes,seoMeta,legacyCanonical,buildSeoGraph}=new Function([a1,a2,a3,prefix,builder,'return {routes,seoMeta,legacyCanonical,buildSeoGraph};'].join('\n'))();
const origin='https://www.autismassessmentsfarnham.co.uk';
const escape=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const renderPage=(path,canonical=path)=>{
  const d=seoMeta[canonical],html=routes[path]||routes[canonical];if(!d||!html)throw Error("Missing route "+path);
  const speech=canonical==='/ehcp-expert-witness-reports';
  let s=shell.replace(/<meta name="description" content="[^"]*">/,`<meta name="description" content="${escape(d.description)}">`).replace(/<title>[^<]*<\/title>/,`<title>${escape(d.title)}</title>`).replace(/<link rel="canonical" href="[^"]*">/,`<link rel="canonical" href="${origin+canonical}">`).replace(/<script id="seo-schema" type="application\/ld\+json">[\s\S]*?<\/script>/,()=>`<script id="seo-schema" type="application/ld+json">${JSON.stringify(buildSeoGraph(d,html)).replace(/</g,"\\u003c")}</script>`).replace(/<main id="app">[\s\S]*?<\/main>/,()=>`<main id="app">${html}</main>`).replace(/<body data-brand="[^"]*" data-page="[^"]*" data-review-path="[^"]*">/,`<body data-brand="${speech?'speech':'compact'}" data-page="${path==='/'?'home':'inner'}" data-review-path="${path}">`);
  for(const [k,v] of [["og:title",d.title],["og:description",d.description],["og:url",origin+canonical],["og:site_name",speech?"Speech Therapy Farnham":"Autism & ADHD Assessments Farnham"]])s=s.replace(new RegExp('<meta property="'+k+'" content="[^"]*">'),`<meta property="${k}" content="${escape(v)}">`);
  if(speech)s=s.replace(/<meta property="og:image" content="[^"]*">/,'<meta property="og:image" content="https://static.wixstatic.com/media/1e4c48_a7551843cc234d0f9cf207effe2b11f9~mv2.png">');
  s=s.replace(/<meta name="twitter:card" content="summary_large_image">/,'<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'+escape(d.title)+'"><meta name="twitter:description" content="'+escape(d.description)+'">');
  s=s.replaceAll("20261208clientreview1","20261208seo2");
  if(path!=='/')s="<!-- Generated from shared route templates; preview intentionally noindex. -->\n"+s;
  if(!s.includes('noindex,nofollow')||!s.includes('<h1>')||!s.includes(origin+canonical))throw Error("Page validation failed "+path);
  return s;
};
for(const [path,canonical] of [...Object.keys(seoMeta).map(p=>[p,p]),...Object.entries(legacyCanonical)]){
  const folder=path==='/'?'.':path.slice(1);
  await mkdir(folder,{recursive:true});
  // Root may already have Twitter fields or full HTML; remove previously generated Twitter title/description first.
  let out=renderPage(path,canonical);
  out=out.replace(/(<meta name="twitter:title"[^>]*><meta name="twitter:description"[^>]*>)(?:<meta name="twitter:title"[^>]*><meta name="twitter:description"[^>]*>)+/g,'$1');
  await writeFile(join(folder,'index.html'),out,'utf8');
}
await writeFile('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+Object.keys(seoMeta).map(p=>'  <url><loc>'+origin+p+'</loc></url>').join('\n')+'\n</urlset>\n');
console.log('Generated '+Object.keys(seoMeta).length+' canonical pages plus '+Object.keys(legacyCanonical).length+' legacy fallback pages.');
