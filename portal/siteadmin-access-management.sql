create or replace function public.siteadmin_manage_client_access(p_actor uuid,p_client uuid,p_target uuid,p_active boolean)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare old_active boolean; old_role text; now_at timestamptz := now();
begin
  if p_actor=p_target or p_active is null or not exists(select 1 from public.profiles p join public.siteadmin_memberships m on m.user_id=p.id where p.id=p_actor and p.role='owner' and p.active and m.client_id=p_client and m.access_role='agency' and m.active) then raise exception 'Owner permission required' using errcode='42501'; end if;
  perform pg_advisory_xact_lock(hashtextextended(p_client::text||':'||p_target::text,0));
  select active,access_role into old_active,old_role from public.siteadmin_memberships where client_id=p_client and user_id=p_target for update;
  if old_role='agency' then raise exception 'Agency accounts are protected' using errcode='42501'; end if;
  if p_active and (not exists(select 1 from public.profiles where id=p_target and active=false and role<>'owner') or exists(select 1 from public.siteadmin_memberships where user_id=p_target and access_role='agency')) then raise exception 'Internal accounts cannot be granted client access' using errcode='42501'; end if;
  if not p_active and old_role is null then raise exception 'Client membership not found' using errcode='P0002'; end if;
  if old_role='client' and old_active=p_active then return jsonb_build_object('changed',false,'active',p_active); end if;
  insert into public.siteadmin_memberships(client_id,user_id,access_role,active,updated_at) values(p_client,p_target,'client',p_active,now_at)
    on conflict(client_id,user_id) do update set active=excluded.active,updated_at=excluded.updated_at where public.siteadmin_memberships.access_role='client';
  if not found then raise exception 'Protected membership' using errcode='42501'; end if;
  insert into public.audit_log(actor_id,action,entity_type,entity_id,summary,before_data,after_data) values(p_actor,case when p_active then 'siteadmin.client_access.authorized' else 'siteadmin.client_access.revoked' end,'siteadmin_membership',p_target,'Client workspace access changed',jsonb_build_object('client_id',p_client,'active',old_active),jsonb_build_object('client_id',p_client,'active',p_active));
  return jsonb_build_object('changed',true,'active',p_active);
end $$;
revoke all on function public.siteadmin_manage_client_access(uuid,uuid,uuid,boolean) from public,anon,authenticated;
grant execute on function public.siteadmin_manage_client_access(uuid,uuid,uuid,boolean) to service_role;