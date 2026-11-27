-- =========================================================
-- Portal de empleos consolidado (/empleos): vacantes publicadas de
-- TODOS los tenants (empresas y gestores de outsourcing) en una sola
-- pantalla pública, además de la bolsa por empresa que ya existe en
-- /careers/[tenantSlug].
--
-- vacancies_select_public (migración 0004_ats.sql) ya deja leer
-- cualquier vacante publicada sin sesión -- lo único que falta es
-- poder mostrar el nombre de la empresa/gestor y su departamento
-- junto a cada vacante, y la tabla `tenants` no tiene (ni debe tener)
-- una policy de select pública (expondría rnc/account_id). Mismo
-- criterio que get_public_tenant_by_slug (0037): una función security
-- definer que devuelve solo las columnas seguras, ya unidas vacante +
-- tenant + departamento.
-- =========================================================

create or replace function public.get_public_vacancies()
returns table (
  id uuid,
  title text,
  slug text,
  description text,
  department_name text,
  tenant_name text,
  tenant_slug text,
  tenant_logo_url text,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select
    v.id,
    v.title,
    v.slug,
    v.description,
    d.name,
    t.name,
    t.slug,
    t.logo_url,
    v.created_at
  from public.vacancies v
  join public.tenants t on t.id = v.tenant_id
  left join public.departments d on d.id = v.department_id
  where v.status = 'published'
  order by v.created_at desc;
$$;

grant execute on function public.get_public_vacancies() to anon, authenticated;
