const origin='https://www.autismassessmentsfarnham.co.uk';
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const head={'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; style-src 'self' 'unsafe-inline'; img-src 'self'; font-src 'self'; frame-ancestors 'none'; base-uri 'none'"};
const urlFor=s=>origin+'/blog/'+s+'/';
function layout(title,description,path,content,indexable=true){
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escape(title)+' | Autism &amp; ADHD Farnham</title><meta name="description" content="'+escape(description)+'"><meta name="robots" content="'+(indexable?'index,follow':'noindex,follow')+'"><link rel="canonical" href="'+escape(origin+path)+'"><link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/styles.css"><style>body{margin:0;background:#fdf9f3;color:#294b3b;font-family:Arial,sans-serif;line-height:1.65}.blog-head{background:#e6eee1;padding:18px max(clamp(32px,4.5vw,80px),calc((100% - 1440px)/2));display:flex;flex-wrap:wrap;gap:24px;align-items:center;justify-content:space-between}.blog-head a{color:#294b3b;text-decoration:none}.blog-head nav{display:flex;gap:22px;flex-wrap:wrap}.blog-main{box-sizing:border-box;max-width:1488px;width:100%;margin:0 auto;padding:60px clamp(24px,4.5vw,80px) 70px}.blog-main > :is(p,h1,h2,article){max-width:920px;margin-inline:auto}.blog-main > .blog-card{max-width:none}@media(max-width:760px){.blog-head,.blog-footer{padding-inline:24px}.blog-main{padding-inline:24px}}.blog-main h1{font-size:clamp(30px,5vw,48px);line-height:1.2;margin:10px 0 24px}.blog-main h2{font-size:24px;line-height:1.3}.blog-main p{font-size:17px;white-space:pre-wrap;overflow-wrap:anywhere}.blog-card{background:#fff;border:1px solid #d7e1d3;border-radius:12px;padding:25px;margin:18px 0}.blog-card a,.blog-main a{color:#214b3b}.blog-footer{background:#214b3b;color:#fff9ed;padding:30px max(clamp(32px,4.5vw,80px),calc((100% - 1440px)/2))}.blog-footer a{color:#fff9ed}.blog-meta{font-size:14px;color:#557461}</style></head><body><header class="blog-head"><a href="/"><strong>Autism &amp; ADHD Farnham</strong></a><nav aria-label="Main navigation"><a href="/">Home</a><a href="/choose-your-assessment/">Assessments</a><a href="/blog/">Articles</a><a href="/contact/">Contact</a></nav></header><main class="blog-main">'+content+'</main><footer class="blog-footer"><p>Autism Assessments Farnham Ltd · Private autism and ADHD assessments in Farnham, Surrey.</p><p><a href="/privacy-policy/">Privacy policy</a> · <a href="/contact/">Contact the clinic</a></p></footer></body></html>';
}
export async function onRequest({request,env}){
 const u=new URL(request.url);if(request.method!=='GET'&&request.method!=='HEAD')return new Response('Method not allowed',{status:405,headers:head});
 if(u.hostname!=='www.autismassessmentsfarnham.co.uk')return new Response('',{status:302,headers:{Location:origin+'/blog/','Cache-Control':'no-store'}});
 const path=u.pathname,slug=path.replace(/^\/blog\/?/,'').replace(/\/$/,'');
 try{
  const db=env.WORKSPACE_DB;if(!db)return new Response('Temporarily unavailable',{status:503,headers:head});
  if(slug==='sitemap.xml'){
   const {results}=await db.prepare('SELECT slug,published_at FROM published_articles WHERE active=1 ORDER BY published_at DESC LIMIT 1000').all();
   return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+(results.length?'<url><loc>'+origin+'/blog/</loc></url>':'')+results.map(r=>'<url><loc>'+escape(urlFor(r.slug))+'</loc><lastmod>'+escape(r.published_at.slice(0,10))+'</lastmod></url>').join('')+'</urlset>',{headers:{...head,'Content-Type':'application/xml; charset=utf-8'}});
  }
  if(!slug){
   if(path!=='/blog/')return new Response('',{status:301,headers:{Location:origin+'/blog/'}});
   const {results}=await db.prepare('SELECT slug,title,description,published_at FROM published_articles WHERE active=1 ORDER BY published_at DESC LIMIT 200').all();
   const cards=results.map(r=>'<article class="blog-card"><div class="blog-meta">'+escape(r.published_at.slice(0,10))+'</div><h2><a href="'+escape(urlFor(r.slug))+'">'+escape(r.title)+'</a></h2><p>'+escape(r.description)+'</p><a href="'+escape(urlFor(r.slug))+'">Read article</a></article>').join('');
   return new Response(layout('News & articles','Information and updates from Autism & ADHD Assessments Farnham.','/blog/','<h1>News &amp; articles</h1><p>Information and updates from our clinic.</p>'+(cards||'<p>New articles will be available here when published.</p>'),results.length>0),{headers:head});
  }
  if(!/^[a-z0-9-]{1,100}$/.test(slug))return new Response('Not found',{status:404,headers:head});
  const r=await db.prepare('SELECT slug,title,body,description,published_at FROM published_articles WHERE slug=? AND active=1').bind(slug).first();
  if(!r)return new Response(layout('Article not found','Return to our articles.','/blog/','<h1>Article not found</h1><a href="/blog/">All articles</a>',false),{status:404,headers:head});
  if(path!=='/blog/'+slug+'/')return new Response('',{status:301,headers:{Location:urlFor(slug)}});
  const paragraphs=r.body.split(/\n\s*\n/).map(p=>'<p>'+escape(p)+'</p>').join('');
  return new Response(layout(r.title,r.description,'/blog/'+slug+'/','<a href="/blog/">← All articles</a><article><h1>'+escape(r.title)+'</h1><div class="blog-meta">Published '+escape(r.published_at.slice(0,10))+'</div>'+paragraphs+'</article><p><a href="/contact/">Contact our clinic</a></p>'),{headers:head});
 }catch{return new Response('Temporarily unavailable',{status:503,headers:head})}
}