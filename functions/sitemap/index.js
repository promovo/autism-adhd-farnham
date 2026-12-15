// Add approved published articles to the public sitemap at request time.
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export async function onRequest({request,env,next}){
 const response=await next();
 if(request.method!=='GET'||new URL(request.url).pathname!=='/sitemap/'||!response.ok||!env.WORKSPACE_DB||!response.headers.get('content-type')?.includes('text/html'))return response;
 try{
  const {results}=await env.WORKSPACE_DB.prepare('SELECT slug,title,description,published_at FROM published_articles WHERE active=1 ORDER BY published_at DESC LIMIT 1000').all();
  const articles=results.filter(r=>/^[a-z0-9-]{1,100}$/.test(r.slug));
  if(!articles.length)return response;
  const base=await response.clone().text();const match=base.match(/data-base-count="(\d+)" data-base-indexable="(\d+)"/);
  if(!match)return response;
  const rows=articles.map(r=>'<li data-directory-page="/blog/'+escape(r.slug)+'"><a href="/blog/'+escape(r.slug)+'/">'+escape(r.title)+'</a><p>'+escape(r.description)+'</p><small>Published <time datetime="'+escape(r.published_at.slice(0,10))+'">'+escape(r.published_at.slice(0,10))+'</time></small></li>').join('');
  const html=base.replace(/(<strong id="sitemap-total">)\d+(<\/strong>)/,(_,a,z)=>a+(Number(match[1])+articles.length)+z).replace(/(<span id="sitemap-eligible">)\d+(<\/span>)/,(_,a,z)=>a+(Number(match[2])+articles.length+1)+z).replace('id="sitemap-published-articles" class="sitemap-group" hidden','id="sitemap-published-articles" class="sitemap-group"').replace('<ul id="sitemap-article-list"></ul>','<ul id="sitemap-article-list">'+rows+'</ul>');
  const headers=new Headers(response.headers);headers.delete('content-length');headers.delete('etag');headers.set('cache-control','no-store');return new Response(html,{status:response.status,headers});
 }catch{return response;}
}
