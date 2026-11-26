-- =========================================================
-- Auditoria del sistema: registro generico de acciones (alta,
-- edicion, baja) sobre las tablas operativas de RR.HH., para que:
--   - el super_admin tenga visibilidad de TODO el sistema
--     (todas las empresas/tenants), y
--   - cada account_admin/hr_manager vea solo las acciones de los
--     miembros de SU propio equipo (su tenant).
--
-- Distinto de public.activity_log (migracion 0032): ese modulo es
-- un conteo de hitos facturables para armar la factura mensual de
-- outsourcing. Este modulo es un registro de seguridad/auditoria de
-- "quien hizo que, cuando" sobre los datos de RR.HH.
--
-- Diseno: una sola tabla + una sola funcion de trigger generica
-- (fn_audit_log), aplicada via "after insert or update or delete"
-- a un conjunto curado de tablas tenant-scoped. Para UPDATE solo se
-- guardan los NOMBRES de los campos que cambiaron, nunca los
-- valores (decision explicita: mas liviano y no acumula datos
-- sensibles -- salarios, datos personales, etc. -- en texto plano
-- de forma indefinida).
--
-- Tablas deliberadamente EXCLUIDAS de este modulo (documentado para
-- referencia futura, ver claude/modulo-auditoria-sistema.md):
--   - candidate_answers: enviado por el candidato (no autenticado,
--     sin actor), alto volumen, no es "accion de un miembro del
--     equipo".
--   - climate_survey_responses / climate_survey_answers: para
--     preservar el anonimato esperado de una encuesta de clima
--     laboral (ni siquiera se registra quien respondio).
--   - time_clock_entries / employee_shifts / employee_shift_schedules:
--     altisimo volumen operativo rutinario (cada marca de entrada/
--     salida), no es una "accion administrativa" en el sentido de
--     auditoria; ya tienen su propia pantalla en /app/asistencia.
--   - payroll_fiscal_rules / public_holidays: configuracion global
--     de la plataforma, no estan atadas a un tenant.
--   - accounts / subscription_plans / account_subscriptions /
--     payment_requests / tenants: ya son del dominio exclusivo del
--     superadmin (panel de Super Admin), no son "equipo" de un
--     tenant.
-- =========================================================

create table public.audit_log (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid references public.tenants(id) on delete cascade,
  actor_profile_id uuid references public.profiles(id) on delete set null,
  actor_name text,
  actor_role public.member_role,
  table_name text not null,
  operation text not null check (operation in ('INSERT', 'UPDATE', 'DELETE')),
  record_id uuid,
  display_label text,
  changed_fields text[],
  occurred_at timestamptz not null default now()
);

create index audit_log_tenant_id_idx on public.audit_log(tenant_id);
create index audit_log_occurred_at_idx on public.audit_log(occurred_at desc);
create index audit_log_table_name_idx on public.audit_log(table_name);
create index audit_log_actor_profile_id_idx on public.audit_log(actor_profile_id);

alter table public.audit_log enable row level security;

-- super_admin ve todo el sistema; cada gestor de tenant ve solo lo
-- de su(s) tenant(s) -- mismo criterio de visibilidad que el resto
-- del sistema (is_super_admin() / my_manager_tenant_ids()).
create policy audit_log_select on public.audit_log
  for select using (
    public.is_super_admin()
    or tenant_id in (select public.my_manager_tenant_ids())
  );

-- El insert en la practica solo lo hace el trigger de abajo
-- (security definer, no depende de esta policy) -- no se crea
-- policy de insert/update/delete: nadie debe poder escribir o
-- alterar el registro de auditoria directamente.

-- ---------- Funcion generica de trigger ----------
create or replace function public.fn_audit_log()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row jsonb;
  v_old jsonb;
  v_tenant_id uuid;
  v_record_id uuid;
  v_display_label text;
  v_changed_fields text[];
  v_actor_name text;
  v_actor_role public.member_role;
begin
  if tg_op = 'DELETE' then
    v_row := to_jsonb(old);
  else
    v_row := to_jsonb(new);
  end if;

  begin
    v_tenant_id := (v_row ->> 'tenant_id')::uuid;
  exception when others then
    v_tenant_id := null;
  end;

  begin
    v_record_id := (v_row ->> 'id')::uuid;
  exception when others then
    v_record_id := null;
  end;

  v_display_label := coalesce(
    v_row ->> 'full_name',
    v_row ->> 'name',
    v_row ->> 'title',
    v_row ->> 'email',
    v_record_id::text
  );

  if tg_op = 'UPDATE' then
    v_old := to_jsonb(old);
    select array_agg(k) into v_changed_fields
    from jsonb_object_keys(v_row) as k
    where k not in ('updated_at', 'created_at')
      and v_row -> k is distinct from v_old -> k;

    -- Si lo unico que cambio fue un campo ignorado (ej. updated_at
    -- via trigger de otro modulo), no se registra nada.
    if coalesce(array_length(v_changed_fields, 1), 0) = 0 then
      return new;
    end if;
  end if;

  select p.full_name into v_actor_name
  from public.profiles p
  where p.id = auth.uid();

  select m.role into v_actor_role
  from public.memberships m
  where m.profile_id = auth.uid()
    and (
      m.tenant_id = v_tenant_id
      or (m.tenant_id is null and m.account_id = (
        select t.account_id from public.tenants t where t.id = v_tenant_id
      ))
    )
  order by case m.role
    when 'super_admin' then 1
    when 'account_admin' then 2
    when 'hr_manager' then 3
    else 4
  end
  limit 1;

  insert into public.audit_log (
    tenant_id, actor_profile_id, actor_name, actor_role,
    table_name, operation, record_id, display_label, changed_fields
  ) values (
    v_tenant_id, auth.uid(), v_actor_name, v_actor_role,
    tg_table_name, tg_op, v_record_id, v_display_label, v_changed_fields
  );

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

-- ---------- Triggers: un conjunto curado de tablas tenant-scoped ----------
do $$
declare
  t text;
  tablas text[] := array[
    'departments',
    'job_positions',
    'job_position_salary_bands',
    'template_competencies',
    'employees',
    'memberships',
    'vacancies',
    'candidates',
    'evaluations',
    'evaluation_scores',
    'evaluation_templates',
    'development_plans',
    'development_plan_goals',
    'payroll_periods',
    'payroll_entries',
    'benefit_types',
    'benefit_requests',
    'benefit_dependents',
    'employee_benefits',
    'employee_documents',
    'leave_requests',
    'onboarding_processes',
    'onboarding_tasks',
    'onboarding_templates',
    'onboarding_template_tasks',
    'offboarding_processes',
    'offboarding_tasks',
    'training_courses',
    'training_enrollments',
    'training_course_materials',
    'announcements',
    'recognitions',
    'climate_surveys',
    'climate_survey_questions'
  ];
begin
  foreach t in array tablas loop
    execute format('drop trigger if exists audit_log_trigger on public.%I;', t);
    execute format(
      'create trigger audit_log_trigger after insert or update or delete on public.%I for each row execute function public.fn_audit_log();',
      t
    );
  end loop;
end;
$$;
