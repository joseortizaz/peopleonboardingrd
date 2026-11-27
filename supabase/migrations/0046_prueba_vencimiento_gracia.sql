-- =========================================================
-- Prueba gratuita de 30 días + avisos de vencimiento + período de
-- gracia tras el vencimiento (Facturación SaaS v2).
--
-- Contexto: la migración 0023 dejó el bloqueo por suscripción como un
-- corte inmediato y sin gracia (current_date > end_date bloquea el
-- mismo día), y una cuenta nueva autoservicio quedaba SIN ninguna
-- fila en account_subscriptions -- es decir, con acceso ilimitado
-- para siempre hasta que el Super Admin le asignara un plan a mano.
-- No existía ningún concepto de "prueba". Esta migración:
--
-- 1. Agrega account_subscriptions.is_trial, para distinguir la
--    prueba automática de un plan pagado real.
-- 2. create_account_with_tenant() ahora también crea la suscripción
--    de prueba (30 días, activa, is_trial = true) al registrarse --
--    antes no creaba ninguna fila.
-- 3. is_my_access_blocked_by_subscription() gana un período de
--    gracia tras el vencimiento: 0 días para la prueba (corte
--    inmediato, igual que antes), 10 días para planes mensuales, 30
--    días para planes anuales. El bloqueo por estado distinto de
--    'activa' (suspensión/cancelación manual del Super Admin) sigue
--    siendo inmediato, sin gracia -- esa es una decisión explícita
--    del Super Admin, no un vencimiento natural.
--
-- Los umbrales de AVISO previo (5 días mensual / 30 días anual antes
-- de vencer) y el conteo de días de gracia ya transcurridos se
-- calculan en la UI del panel de Bienvenida a partir de end_date,
-- is_trial y billing_period -- no hace falta una función ni columna
-- adicional para eso.
-- =========================================================

alter table public.account_subscriptions
  add column if not exists is_trial boolean not null default false;

-- ---------------------------------------------------------
-- create_account_with_tenant(): ahora siembra la prueba de 30 días.
-- ---------------------------------------------------------
create or replace function public.create_account_with_tenant(
  p_account_name text,
  p_kind public.account_kind,
  p_rnc text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_account_id uuid;
  v_tenant_id uuid;
  v_slug text;
  v_subscription_id uuid;
begin
  if auth.uid() is null then
    raise exception 'No autenticado';
  end if;

  if exists (select 1 from public.memberships where profile_id = auth.uid()) then
    raise exception 'El usuario ya pertenece a una cuenta';
  end if;

  insert into public.accounts (name, kind, rnc)
  values (p_account_name, p_kind, p_rnc)
  returning id into v_account_id;

  v_slug := lower(regexp_replace(p_account_name, '[^a-zA-Z0-9]+', '-', 'g'))
            || '-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 6);

  insert into public.tenants (account_id, name, slug, rnc)
  values (v_account_id, p_account_name, v_slug, p_rnc)
  returning id into v_tenant_id;

  insert into public.memberships (profile_id, account_id, role)
  values (auth.uid(), v_account_id, 'account_admin');

  insert into public.account_subscriptions (
    account_id, plan_id, status, start_date, end_date, is_trial, notes
  )
  values (
    v_account_id, null, 'activa', current_date, current_date + 30, true,
    'Prueba gratuita de 30 días, creada automáticamente al registrarse.'
  )
  returning id into v_subscription_id;

  insert into public.subscription_events (
    account_subscription_id, event_type, from_status, to_status, note
  )
  values (v_subscription_id, 'creada', null, 'activa', 'Prueba gratuita de 30 días al registrarse.');

  return v_tenant_id;
end;
$$;

grant execute on function public.create_account_with_tenant(text, public.account_kind, text) to authenticated;

-- ---------------------------------------------------------
-- is_my_access_blocked_by_subscription(): agrega período de gracia.
-- ---------------------------------------------------------
create or replace function public.is_my_access_blocked_by_subscription()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select (not public.is_super_admin())
    and exists (
      select 1
      from public.account_subscriptions asub
      left join public.subscription_plans p on p.id = asub.plan_id
      where asub.account_id in (
        select coalesce(m.account_id, t.account_id)
        from public.memberships m
        left join public.tenants t on t.id = m.tenant_id
        where m.profile_id = auth.uid()
          and m.role <> 'client'
      )
      and (
        asub.status <> 'activa'
        or current_date < asub.start_date
        or (
          asub.end_date is not null
          and current_date > asub.end_date + (
            case
              when asub.is_trial then 0
              when coalesce(p.billing_period, 'mensual') = 'anual' then 30
              else 10
            end
          )
        )
      )
    );
$$;

grant execute on function public.is_my_access_blocked_by_subscription() to authenticated;
