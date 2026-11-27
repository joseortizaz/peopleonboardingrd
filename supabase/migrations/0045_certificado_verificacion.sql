-- =========================================================
-- Certificado de capacitación: verificación pública por QR.
--
-- El certificado ya se genera al vuelo (API /api/capacitacion/[id]/
-- certificado) a partir de training_enrollments -- esta migración
-- agrega la única pieza que faltaba para que el QR impreso en el PDF
-- sirva para algo: una función security definer que expone, SOLO para
-- una inscripción completada, los mismos campos ya impresos en el
-- certificado (nombre de la empresa, del empleado, del curso,
-- categoría, horas, si cuenta para INFOTEP, fecha de finalización).
-- El propio id de la inscripción (uuid, no adivinable) funciona como
-- código de verificación -- no hace falta una tabla ni columna nueva,
-- mismo criterio ya usado para la bolsa de empleo pública
-- (get_public_tenant_by_slug, 0037_ats_bolsa_antispam_consentimiento.sql).
-- =========================================================

create or replace function public.get_public_certificate(p_enrollment_id uuid)
returns table (
  company_name text,
  employee_name text,
  course_name text,
  category text,
  duration_hours int,
  counts_toward_infotep boolean,
  completed_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select
    t.name,
    e.full_name,
    c.name,
    c.category,
    c.duration_hours,
    c.counts_toward_infotep,
    te.completed_at
  from public.training_enrollments te
  join public.tenants t on t.id = te.tenant_id
  join public.employees e on e.id = te.employee_id
  join public.training_courses c on c.id = te.course_id
  where te.id = p_enrollment_id
    and te.status = 'completada'
    and te.completed_at is not null;
$$;

grant execute on function public.get_public_certificate(uuid) to anon, authenticated;
