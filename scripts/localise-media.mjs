const mapping={"9df129_f75ba9bd8b0c4912a56ba86336124a33":"woodland","9df129_2c0f16c9196b4758ae81172ece8199a6":"consultation","1e4c48_a9c89c4ca40149bda7b52846b60470a5":"adult-assessment","1e4c48_9664c65ab8164b88af06e5d6bd150ab1":"child-assessment","9df129_89da401792f2406193c2bd6d42908174":"farnham-clinic","9df129_5f815130a5a54154a6d84b03f59a7582":"pda","1e4c48_a7551843cc234d0f9cf207effe2b11f9":"speech-therapy-logo","1e4c48_6e4874f00b294c42add7876f8644f89b":"clinic-logo"};
const report={"woodland":{"original_bytes":1422275,"full":{"width":1600,"height":1066,"bytes":241978},"mobile":{"width":768,"height":512,"bytes":63660}},"consultation":{"original_bytes":1235022,"full":{"width":1100,"height":736,"bytes":274928},"mobile":{"width":600,"height":402,"bytes":85254}},"adult-assessment":{"original_bytes":77868,"full":{"width":1100,"height":576,"bytes":36076},"mobile":{"width":600,"height":314,"bytes":16500}},"child-assessment":{"original_bytes":76953,"full":{"width":1100,"height":576,"bytes":35426},"mobile":{"width":600,"height":314,"bytes":17830}},"farnham-clinic":{"original_bytes":1186232,"full":{"width":1100,"height":825,"bytes":51732},"mobile":{"width":600,"height":450,"bytes":19828}},"pda":{"original_bytes":4538338,"full":{"width":1000,"height":1333,"bytes":562022},"mobile":{"width":600,"height":800,"bytes":218106}},"speech-therapy-logo":{"original_bytes":49605,"full":{"width":432,"height":242,"bytes":16508}},"clinic-logo":{"original_bytes":26803,"full":{"width":500,"height":500,"bytes":10970}},"lisa-mayatt":{"320":{"width":320,"height":400,"bytes":19038},"480":{"width":480,"height":600,"bytes":34444},"original_bytes":79050},"dr-gopal-venkat":{"320":{"width":320,"height":400,"bytes":21822},"480":{"width":480,"height":600,"bytes":43542},"original_bytes":95186},"dr-joseph-chukwu":{"320":{"width":320,"height":400,"bytes":19080},"480":{"width":480,"height":600,"bytes":30032},"original_bytes":62076},"dr-aimee-hayter":{"320":{"width":320,"height":400,"bytes":15016},"480":{"width":480,"height":600,"bytes":24500},"original_bytes":51714},"dr-daniela-di-basilio":{"320":{"width":320,"height":400,"bytes":13766},"480":{"width":480,"height":600,"bytes":23822},"original_bytes":54856},"nordette-small":{"320":{"width":320,"height":400,"bytes":13170},"480":{"width":480,"height":600,"bytes":23240},"original_bytes":53046},"karen-cooper":{"320":{"width":320,"height":400,"bytes":16514},"480":{"width":480,"height":600,"bytes":29722},"original_bytes":66470},"beccy-muggeridge":{"320":{"width":320,"height":400,"bytes":22536},"480":{"width":480,"height":600,"bytes":43666},"original_bytes":100850},"deepika-sharma":{"320":{"width":320,"height":400,"bytes":14868},"480":{"width":480,"height":600,"bytes":25918},"original_bytes":54622},"jess-wilson":{"320":{"width":320,"height":400,"bytes":23098},"480":{"width":480,"height":600,"bytes":46974},"original_bytes":107532},"sarah-grieve":{"320":{"width":320,"height":400,"bytes":17648},"480":{"width":480,"height":600,"bytes":33994},"original_bytes":78586}};

const origin='https://www.autismassessmentsfarnham.co.uk';
export function localise(s,{metadata=false,css=false,html=false}={}){
 s=s.replace(/<link\b[^>]*href="https:\/\/static\.wixstatic\.com"[^>]*>/gi,'');
 s=s.replace(/https:\/\/static\.wixstatic\.com\/media\/([a-z0-9_]+)~mv2\.(?:jpg|png|webp)(?:\/[^\s"'`<>()\\]*)?/gi,(all,id)=>{
  if(!mapping[id])throw Error('Unmapped external media: '+id);
  return (metadata?origin:'')+'/images/site/'+mapping[id]+'.webp';
 });
 if(css){
  s=s.replace(/url\(['"]?\/images\/site\/woodland\.webp['"]?\)/g,'var(--local-woodland-image)');
  s+="\n:root{--local-woodland-image:url('/images/site/woodland.webp')}@media(max-width:760px){:root{--local-woodland-image:url('/images/site/woodland-mobile.webp')}}\n";
  return s;
 }
 s=s.replace(/<img\b[^>]*>/gi,tag=>{
  const src=tag.match(/\bsrc="([^"]+)"/i)?.[1]||'';
  const path=src.split('?')[0];
  const name=path.match(/\/images\/(?:site|clinicians)\/([^/]+)\.webp$/)?.[1];
  const row=report[name];
  const portrait=path.startsWith('/images/clinicians/')&&row?.['320'];
  const logo=/\/images\/site\/(?:speech-therapy-logo|clinic-logo)\.webp$/.test(path);
  const extra=[];
  if(portrait){
   if(!/\bsrcset=/.test(tag))extra.push('srcset="'+path.replace('.webp','-320.webp')+' 320w, '+path.replace('.webp','-480.webp')+' 480w, '+src+' 600w"');
   if(!/\bsizes=/.test(tag))extra.push('sizes="(max-width: 760px) 320px, 275px"');
   if(!/\bwidth=/.test(tag))extra.push('width="600" height="750"');
  }else if(row?.full){
   if(!/\bwidth=/.test(tag))extra.push('width="'+row.full.width+'" height="'+row.full.height+'"');
   if(row.mobile&&!/\bsrcset=/.test(tag)){
    extra.push('srcset="'+path.replace('.webp','-mobile.webp')+' '+row.mobile.width+'w, '+path+' '+row.full.width+'w"');
    extra.push('sizes="(max-width: 760px) 92vw, 50vw"');
   }
  }
  if(!logo&&!/\bloading=/.test(tag))extra.push('loading="lazy"');
  if(!/\bdecoding=/.test(tag))extra.push('decoding="async"');
  return extra.length?tag.replace(/\/?>$/,m=>' '+extra.join(' ')+m):tag;
 });
 if(html){
  const i=s.indexOf('<body');
  if(i>0)s=s.slice(0,i).replace(/(?<![a-z0-9.])\/images\/site\/[a-z0-9-]+\.webp/g,m=>origin+m)+s.slice(i);
  s=s.replace(/(<script\s+src="\/(?:app[1-4]|navigation-review|portrait-polish)\.js[^"]*")>/g,'$1 defer>');
  s=s.replace(/<body /,'<body data-prerendered="yes" ');
  s=s.replace(/(<span class="brand-legacy"[^>]*>\s*<img\b)(?![^>]*\bloading=)/g,'$1 loading="lazy"');
  s=s.replace('</head>','<link rel="preload" as="image" href="/images/site/woodland-mobile.webp" media="(max-width: 760px)" fetchpriority="high"><link rel="preload" as="image" href="/images/site/woodland.webp" media="(min-width: 761px)" fetchpriority="high"></head>');
 }
 if(/(?:https?:\/\/|\/\/)(?:[^\/\s"'<>]+\.)?(?:wixstatic\.com|wixsite\.com|wix\.com)\b/i.test(s))throw Error('Wix runtime reference remains');
 return s;
}
export function carouselSizes(s){return s.replace(/(<a class="clinician-card[^"]*"[^>]*>\s*(?:<span class="portrait-frame">\s*)?<img\b[^>]*?)sizes="[^"]*"/g,'$1sizes="(max-width: 760px) max(176px, calc(56vw - 48px)), (max-width: 1100px) 28vw, 19vw"')}
