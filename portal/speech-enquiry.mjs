const allowed=new Set(['https://www.autismassessmentsfarnham.co.uk','https://autismassessmentsfarnham.co.uk','https://autism-adhd-farnham-review-v2.onrender.com']);
const services=new Set(['Speech and language assessment','EHCP advice or evidence','Expert witness / tribunal report','Other speech and language enquiry']);
const limits=new Map();
let global=[];
export async function handleSpeechEnquiry(req,res){
  const origin=req.headers.origin||'';
  const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Vary':'Origin'};
  if(allowed.has(origin))headers['Access-Control-Allow-Origin']=origin;
  const reply=(status,body)=>{res.writeHead(status,headers);res.end(JSON.stringify(body))};
  if(!allowed.has(origin))return reply(403,{ok:false,message:'Request not permitted.'});
  if(req.method!=='POST')return reply(405,{ok:false,message:'Please submit the enquiry form.'});
  const apiKey=process.env.BREVO_API_KEY,sender=process.env.FORM_SENDER_EMAIL;
  if(!apiKey||!sender)return reply(503,{ok:false,message:'Online enquiry delivery is not yet available.'});
  const now=Date.now();
  for(const [k,v] of limits)if(v.until<now)limits.delete(k);
  global=global.filter(x=>x>now-600000);
  const ip=String(req.headers['x-forwarded-for']||req.socket.remoteAddress||'').split(',').pop().trim();
  const attempts=limits.get(ip)||{count:0,until:now+600000};
  if(attempts.count>=5||global.length>=25)return reply(429,{ok:false,message:'Too many submissions. Please try again later.'});
  attempts.count++;limits.set(ip,attempts);global.push(now);
  if(!String(req.headers['content-type']||'').startsWith('application/x-www-form-urlencoded'))return reply(415,{ok:false,message:'Unsupported form submission.'});
  let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>16000)return reply(413,{ok:false,message:'Enquiry is too long.'})}
  const form=new URLSearchParams(raw),get=k=>(form.get(k)||'').trim();
  const name=get('name'),email=get('email'),service=get('service'),message=get('message');
  if(get('website'))return reply(400,{ok:false,message:'Unable to accept this enquiry.'});
  if(!name||name.length>100||email.length>180||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!services.has(service)||!message||message.length>1500||get('consent')!=='yes')return reply(400,{ok:false,message:'Please check all fields and confirm consent.'});
  try{
    const r=await fetch('https://api.brevo.com/v3/smtp/email',{method:'POST',headers:{'api-key':apiKey,'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({sender:{name:'Speech Therapy Farnham website',email:sender},to:[{email:'speechtherapyfarnham@gmail.com'}],replyTo:{email},subject:'Website enquiry — '+service,textContent:'Name: '+name+'\nEmail: '+email+'\nService: '+service+'\n\n'+message}),signal:AbortSignal.timeout(12000)});
    if(!r.ok)return reply(502,{ok:false,message:'The delivery service could not confirm your enquiry.'});
    const data=await r.json();if(!data.messageId)return reply(502,{ok:false,message:'Delivery could not be confirmed.'});
    return reply(200,{ok:true});
  }catch{return reply(502,{ok:false,message:'The delivery service could not confirm your enquiry.'})}
}
