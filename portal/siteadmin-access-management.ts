import { createClient } from "npm:@supabase/supabase-js@2.49.4";
const CLIENT="3106798e-b660-48f6-b880-eeaa5debe0f9";
const EMAIL=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const json=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
Deno.serve(async req=>{
 if(req.method!=="POST")return json({error:"Method not allowed"},405);
 const token=req.headers.get("authorization")?.match(/^Bearer ([A-Za-z0-9_.-]{20,8000})$/)?.[1];
 if(!token)return json({error:"Owner sign-in required"},401);
 try{
  const db=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,{auth:{persistSession:false,autoRefreshToken:false}});
  const auth=await db.auth.getUser(token),actor=auth.data.user;
  if(auth.error||!actor?.id||!actor.email_confirmed_at||actor.is_anonymous)return json({error:"Owner sign-in required"},401);
  const [profile,agency]=await Promise.all([db.from("profiles").select("role,active").eq("id",actor.id).maybeSingle(),db.from("siteadmin_memberships").select("access_role,active").eq("client_id",CLIENT).eq("user_id",actor.id).maybeSingle()]);
  if(profile.error||agency.error)return json({error:"Permission check unavailable"},503);
  if(profile.data?.role!=="owner"||profile.data?.active!==true||agency.data?.access_role!=="agency"||agency.data?.active!==true)return json({error:"Owner permission required"},403);
  if(Number(req.headers.get("content-length")||0)>8192)return json({error:"Request too large"},413);
  const raw=await req.text();if(raw.length>8192)return json({error:"Request too large"},413);
  const b=JSON.parse(raw);if(!b||Array.isArray(b)||typeof b!=="object")return json({error:"Invalid request"},400);
  if(b.action==="list"){
    const list=await db.from("siteadmin_memberships").select("user_id,active,created_at,updated_at").eq("client_id",CLIENT).eq("access_role","client").order("created_at",{ascending:true}).limit(250);
    if(list.error)return json({error:"Membership list unavailable"},503);
    const users=await Promise.all(list.data.map(async m=>{const {data,error}=await db.auth.admin.getUserById(m.user_id);if(error||!data.user)throw Error("User lookup unavailable");return {id:m.user_id,email:data.user.email||"",active:m.active,verified:!!data.user.email_confirmed_at,last_sign_in:data.user.last_sign_in_at||null,created_at:m.created_at,updated_at:m.updated_at};}));
    return json({ok:true,users});
  }
  if(!["authorize","revoke","restore"].includes(b.action)||b.confirm!==true)return json({error:"Confirm the requested access change"},400);
  let uid:string|undefined;
  if(b.action==="authorize"){
    const address=typeof b.email==="string"?b.email.trim().toLowerCase():"";
    if(!EMAIL.test(address)||address.length>254)return json({error:"Enter a valid email address"},400);
    if(address===actor.email?.toLowerCase())return json({error:"The Promovo owner account is protected"},409);
    const p=await db.from("profiles").select("id,role,active").ilike("email",address.replace(/[\\%_]/g,"\\$&")).maybeSingle();
    if(p.error)return json({error:"Account lookup unavailable"},503);
    if(p.data){if(p.data.active!==false||p.data.role==="owner")return json({error:"An internal agency account cannot be added as a client"},409);uid=p.data.id;}
    if(!uid){
      for(let page=1;page<=20;page++){
        const found=await db.auth.admin.listUsers({page,perPage:100});if(found.error)return json({error:"Account lookup unavailable"},503);
        const u=found.data.users.find(x=>x.email?.toLowerCase()===address);if(u){uid=u.id;break}
        if(found.data.users.length<100)break;
        if(page===20)return json({error:"Account directory limit reached"},503);
      }
    }
    if(!uid){
      const created=await db.auth.admin.generateLink({type:"invite",email:address});
      if(created.error||created.data.user?.email?.toLowerCase()!==address||!created.data.user?.id)return json({error:"Account could not be created; no invitation was sent"},409);
      uid=created.data.user.id;
    }
    const target=await db.auth.admin.getUserById(uid);if(target.error||target.data.user?.email?.toLowerCase()!==address)return json({error:"Account identity mismatch"},409);
    const targetProfile=await db.from("profiles").select("id,active,role").eq("id",uid).maybeSingle();
    if(targetProfile.error)return json({error:"Profile lookup unavailable"},503);
    if(!targetProfile.data){
      const created=await db.from("profiles").insert({id:uid,email:address,full_name:address.split("@")[0],role:"assistant",active:false});
      if(created.error)return json({error:"Account created but workspace profile is unavailable; retry"},503);
    }else if(targetProfile.data.active!==false||targetProfile.data.role==="owner")return json({error:"Internal accounts are protected"},409);
  }else{
    uid=typeof b.id==="string"&&UUID.test(b.id)?b.id:undefined;
    if(!uid)return json({error:"Invalid client account"},400);
    const existing=await db.from("siteadmin_memberships").select("access_role,active").eq("client_id",CLIENT).eq("user_id",uid).maybeSingle();
    if(existing.error)return json({error:"Membership lookup unavailable"},503);
    if(existing.data?.access_role!=="client")return json({error:"Client membership not found"},404);
  }
  const result=await db.rpc("siteadmin_manage_client_access",{p_actor:actor.id,p_client:CLIENT,p_target:uid,p_active:b.action!=="revoke"});
  if(result.error)return json({error:result.error.code==="42501"?"Protected account or insufficient permission":"Access change not completed"},result.error.code==="42501"?403:409);
  return json({ok:true,changed:result.data?.changed===true,active:result.data?.active===true,email_sent:false});
 }catch{return json({error:"Access management unavailable; verify status before retrying"},503)}
});