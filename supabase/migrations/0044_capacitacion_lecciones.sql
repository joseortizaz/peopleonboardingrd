-- =========================================================
-- Capacitacion v2: lecciones ordenadas por curso + evaluaciones
-- autocorregibles (plan: claude/plan-robustecer-capacitacion.md).
--
-- Reemplaza el modelo plano de 0018/0024 (un video_url + archivos
-- sueltos por curso) por una secuencia ordenada de "lecciones" de
-- cuatro tipos: enlace, archivo (ahora con varios archivos por
-- LECCION, no solo por curso), lectura (texto mostrado en pantalla)
-- y evaluacion (examen autocorregible). Una evaluacion no es un
-- concepto aparte "pegado" al curso: es solo otro tipo de leccion,
-- y su posicion en la secuencia (order_index) es lo que la hace
-- "intermedia" o "final" -- no hace falta un campo separado para eso.
--
-- Progreso: se agregan training_lesson_progress (una fila por
-- leccion vista/aprobada por inscripcion) y training_quiz_attempts
-- (historial de intentos de examen, con su puntaje). El estado de
-- training_enrollments pasa de ser 100% manual a calcularse tambien
-- automaticamente cuando todas las lecciones de un curso quedan en
-- 'completada' (vistas, o en el caso de evaluaciones, aprobadas) --
-- la actualizacion manual de gestion se mantiene disponible para
-- casos como capacitacion presencial ya dictada.
--
-- Evaluaciones bloqueantes: una leccion de evaluacion solo pasa a
-- 'completada' si el empleado alcanza quiz_passing_pct; si no
-- aprueba puede reintentar hasta quiz_max_attempts (null = sin
-- limite). Esto se resuelve en la Server Action, no aqui.
--
-- Seguridad de examenes: is_correct en training_quiz_options nunca
-- debe llegar al navegador del empleado antes de responder. RLS no
-- puede ocultar una sola columna (solo filas completas), asi que
-- esto se resuelve en el codigo de la aplicacion: la pantalla de
-- tomar el examen nunca selecciona is_correct para lo que se envia
-- al cliente, y la calificacion ocurre enteramente en la Server
-- Action que recibe las respuestas del empleado.
-- =========================================================

create table public.training_lessons (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  course_id uuid not null references public.training_courses(id) on delete cascade,
  order_index int not null default 0,
  type text not null check (type in ('enlace', 'archivo', 'lectura', 'evaluacion')),
  title text not null,
  content_url text,
  content_text text,
  quiz_passing_pct int not null default 70 check (quiz_passing_pct between 1 and 100),
  quiz_max_attempts int,
  created_at timestamptz not null default now()
);

create index training_lessons_tenant_id_idx on public.training_lessons(tenant_id);
create index training_lessons_course_id_idx on public.training_lessons(course_id);

alter table public.training_lessons enable row level security;

create policy training_lessons_select on public.training_lessons
  for select using (
    tenant_id in (select public.my_manager_tenant_ids())
    or course_id in (
      select course_id from public.training_enrollments
      where employee_id in (select public.my_employee_ids())
    )
  );

create policy training_lessons_insert on public.training_lessons
  for insert with check (tenant_id in (select public.my_manager_tenant_ids()));

create policy training_lessons_update on public.training_lessons
  for update using (tenant_id in (select public.my_manager_tenant_ids()));

create policy training_lessons_delete on public.training_lessons
  for delete using (tenant_id in (select public.my_manager_tenant_ids()));

-- ---------- training_lesson_files (reemplaza a training_course_materials) ----------
-- Mismo proposito y mismo bucket privado "training-materials" de
-- 0024_contenido_cursos.sql, pero colgando de una leccion (no
-- directamente del curso), para que una leccion tipo 'archivo'
-- pueda traer varios documentos consigo.

create table public.training_lesson_files (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  course_id uuid not null references public.training_courses(id) on delete cascade,
  lesson_id uuid not null references public.training_lessons(id) on delete cascade,
  title text not null,
  file_name text not null,
  storage_path text not null unique,
  file_size bigint,
  mime_type text,
  uploaded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index training_lesson_files_tenant_id_idx on public.training_lesson_files(tenant_id);
create index training_lesson_files_lesson_id_idx on public.training_lesson_files(lesson_id);

alter table public.training_lesson_files enable row level security;

create policy training_lesson_files_select on public.training_lesson_files
  for select using (
    tenant_id in (select public.my_manager_tenant_ids())
    or course_id in (
      select course_id from public.training_enrollments
      where employee_id in (select public.my_employee_ids())
    )
  );

create policy training_lesson_files_insert on public.training_lesson_files
  for insert with check (tenant_id in (select public.my_manager_tenant_ids()));

create policy training_lesson_files_delete on public.training_lesson_files
  for delete using (tenant_id in (select public.my_manager_tenant_ids()));

-- Las policies de Storage del bucket "training-materials" (creadas en
-- 0024_contenido_cursos.sql) solo inspeccionan los segmentos [1]
-- (tenant_id) y [2] (course_id) de la ruta -- siguen siendo validas
-- sin ningun cambio aunque ahora la ruta tenga un segmento adicional
-- de leccion: {tenant_id}/{course_id}/{lesson_id}/{uuid}-{nombre}.

-- ---------- training_quiz_questions / training_quiz_options ----------
-- Solo dos tipos de pregunta: opcion_unica (una sola correcta --
-- verdadero/falso es simplemente una opcion_unica con 2 opciones) y
-- opcion_multiple (varias correctas, hay que marcar todas).

create table public.training_quiz_questions (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  course_id uuid not null references public.training_courses(id) on delete cascade,
  lesson_id uuid not null references public.training_lessons(id) on delete cascade,
  order_index int not null default 0,
  question_text text not null,
  question_type text not null check (question_type in ('opcion_unica', 'opcion_multiple')),
  created_at timestamptz not null default now()
);

create index training_quiz_questions_tenant_id_idx on public.training_quiz_questions(tenant_id);
create index training_quiz_questions_lesson_id_idx on public.training_quiz_questions(lesson_id);

alter table public.training_quiz_questions enable row level security;

create policy training_quiz_questions_select on public.training_quiz_questions
  for select using (
    tenant_id in (select public.my_manager_tenant_ids())
    or course_id in (
      select course_id from public.training_enrollments
      where employee_id in (select public.my_employee_ids())
    )
  );

create policy training_quiz_questions_insert on public.training_quiz_questions
  for insert with check (tenant_id in (select public.my_manager_tenant_ids()));

create policy training_quiz_questions_update on public.training_quiz_questions
  for update using (tenant_id in (select public.my_manager_tenant_ids()));

create policy training_quiz_questions_delete on public.training_quiz_questions
  for delete using (tenant_id in (select public.my_manager_tenant_ids()));

create table public.training_quiz_options (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  question_id uuid not null references public.training_quiz_questions(id) on delete cascade,
  order_index int not null default 0,
  option_text text not null,
  is_correct boolean not null default false,
  created_at timestamptz not null default now()
);

create index training_quiz_options_tenant_id_idx on public.training_quiz_options(tenant_id);
create index training_quiz_options_question_id_idx on public.training_quiz_options(question_id);

alter table public.training_quiz_options enable row level security;

create policy training_quiz_options_select on public.training_quiz_options
  for select using (
    tenant_id in (select public.my_manager_tenant_ids())
    or question_id in (
      select id from public.training_quiz_questions
      where course_id in (
        select course_id from public.training_enrollments
        where employee_id in (select public.my_employee_ids())
      )
    )
  );

create policy training_quiz_options_insert on public.training_quiz_options
  for insert with check (tenant_id in (select public.my_manager_tenant_ids()));

create policy training_quiz_options_update on public.training_quiz_options
  for update using (tenant_id in (select public.my_manager_tenant_ids()));

create policy training_quiz_options_delete on public.training_quiz_options
  for delete using (tenant_id in (select public.my_manager_tenant_ids()));

-- ---------- Progreso real: training_lesson_progress / training_quiz_attempts ----------

create table public.training_lesson_progress (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  enrollment_id uuid not null references public.training_enrollments(id) on delete cascade,
  lesson_id uuid not null references public.training_lessons(id) on delete cascade,
  status text not null default 'pendiente' check (status in ('pendiente', 'completada')),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (enrollment_id, lesson_id)
);

create index training_lesson_progress_tenant_id_idx on public.training_lesson_progress(tenant_id);
create index training_lesson_progress_enrollment_id_idx on public.training_lesson_progress(enrollment_id);

alter table public.training_lesson_progress enable row level security;

create policy training_lesson_progress_select on public.training_lesson_progress
  for select using (
    tenant_id in (select public.my_manager_tenant_ids())
    or enrollment_id in (
      select id from public.training_enrollments
      where employee_id in (select public.my_employee_ids())
    )
  );

-- El empleado dueno de la inscripcion registra su propio progreso --
-- mismo patron de confianza en la Server Action, no en columnas de
-- RLS, que training_enrollments_update en 0018_capacitacion.sql.
create policy training_lesson_progress_insert on public.training_lesson_progress
  for insert with check (
    tenant_id in (select public.my_manager_tenant_ids())
    or enrollment_id in (
      select id from public.training_enrollments
      where employee_id in (select public.my_employee_ids())
    )
  );

create policy training_lesson_progress_update on public.training_lesson_progress
  for update using (
    tenant_id in (select public.my_manager_tenant_ids())
    or enrollment_id in (
      select id from public.training_enrollments
      where employee_id in (select public.my_employee_ids())
    )
  );

create policy training_lesson_progress_delete on public.training_lesson_progress
  for delete using (tenant_id in (select public.my_manager_tenant_ids()));

create table public.training_quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  enrollment_id uuid not null references public.training_enrollments(id) on delete cascade,
  lesson_id uuid not null references public.training_lessons(id) on delete cascade,
  score_pct numeric(5, 2) not null,
  passed boolean not null,
  answers jsonb not null default '{}'::jsonb,
  attempted_at timestamptz not null default now()
);

create index training_quiz_attempts_tenant_id_idx on public.training_quiz_attempts(tenant_id);
create index training_quiz_attempts_enrollment_id_idx on public.training_quiz_attempts(enrollment_id);

alter table public.training_quiz_attempts enable row level security;

create policy training_quiz_attempts_select on public.training_quiz_attempts
  for select using (
    tenant_id in (select public.my_manager_tenant_ids())
    or enrollment_id in (
      select id from public.training_enrollments
      where employee_id in (select public.my_employee_ids())
    )
  );

create policy training_quiz_attempts_insert on public.training_quiz_attempts
  for insert with check (
    tenant_id in (select public.my_manager_tenant_ids())
    or enrollment_id in (
      select id from public.training_enrollments
      where employee_id in (select public.my_employee_ids())
    )
  );

create policy training_quiz_attempts_delete on public.training_quiz_attempts
  for delete using (tenant_id in (select public.my_manager_tenant_ids()));

-- ---------- Migracion de datos existentes ----------
-- Por cada curso: si tiene video_url, se crea una leccion 'enlace' con
-- ese enlace; si tiene materiales ya cargados, se crea una leccion
-- 'archivo' "Materiales del curso" y se reasignan ahi -- sin mover los
-- objetos de Storage: el storage_path existente sigue siendo valido
-- para las policies, que solo miran los segmentos [1] y [2] de la ruta.

do $$
declare
  c record;
  v_order int;
  v_lesson_id uuid;
begin
  for c in select id, tenant_id, video_url from public.training_courses loop
    v_order := 0;

    if c.video_url is not null then
      insert into public.training_lessons (tenant_id, course_id, order_index, type, title, content_url)
      values (c.tenant_id, c.id, v_order, 'enlace', 'Video', c.video_url);
      v_order := v_order + 1;
    end if;

    if exists (select 1 from public.training_course_materials where course_id = c.id) then
      insert into public.training_lessons (tenant_id, course_id, order_index, type, title)
      values (c.tenant_id, c.id, v_order, 'archivo', 'Materiales del curso')
      returning id into v_lesson_id;

      insert into public.training_lesson_files
        (tenant_id, course_id, lesson_id, title, file_name, storage_path, file_size, mime_type, uploaded_by, created_at)
      select tenant_id, course_id, v_lesson_id, title, file_name, storage_path, file_size, mime_type, uploaded_by, created_at
      from public.training_course_materials
      where course_id = c.id;
    end if;
  end loop;
end;
$$;

drop table public.training_course_materials;

alter table public.training_courses
  drop column video_url;

-- ---------- Auditoria: agregar las tablas nuevas de contenido ----------
-- (training_lesson_progress y training_quiz_attempts quedan fuera a
-- proposito: son datos operativos por empleado de alto volumen, mismo
-- criterio de exclusion por ruido que ya se aplico en 0043 a otras
-- tablas de registro rutinario.)
do $$
declare
  t text;
  tablas text[] := array[
    'training_lessons',
    'training_lesson_files',
    'training_quiz_questions',
    'training_quiz_options'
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
