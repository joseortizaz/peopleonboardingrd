// Etiquetas y utilidades compartidas entre la vista de auditoria del
// superadmin (todo el sistema) y la del tenant (su propio equipo).
// Un solo lugar para traducir nombre de tabla -> texto en espanol, asi
// agregar una tabla nueva al modulo de auditoria (ver migracion
// 0043_auditoria_sistema.sql) solo requiere un cambio aqui y en el
// arreglo de triggers de esa migracion.

export const AUDIT_TABLE_LABELS: Record<string, string> = {
  departments: "Departamentos",
  job_positions: "Puestos",
  job_position_salary_bands: "Bandas salariales",
  template_competencies: "Competencias",
  employees: "Empleados",
  memberships: "Membresías (roles de usuario)",
  vacancies: "Vacantes",
  candidates: "Candidatos",
  evaluations: "Evaluaciones",
  evaluation_scores: "Puntuaciones de evaluación",
  evaluation_templates: "Plantillas de evaluación",
  development_plans: "Planes de desarrollo",
  development_plan_goals: "Metas de desarrollo",
  payroll_periods: "Períodos de nómina",
  payroll_entries: "Pagos de nómina",
  benefit_types: "Tipos de beneficio",
  benefit_requests: "Solicitudes de beneficio",
  benefit_dependents: "Dependientes",
  employee_benefits: "Beneficios asignados",
  employee_documents: "Documentos de empleados",
  leave_requests: "Permisos",
  onboarding_processes: "Procesos de incorporación",
  onboarding_tasks: "Tareas de incorporación",
  onboarding_templates: "Plantillas de incorporación",
  onboarding_template_tasks: "Tareas de plantilla de incorporación",
  offboarding_processes: "Procesos de baja",
  offboarding_tasks: "Tareas de baja",
  training_courses: "Cursos de capacitación",
  training_enrollments: "Inscripciones a capacitación",
  training_course_materials: "Materiales de curso",
  training_lessons: "Lecciones de curso",
  training_lesson_files: "Archivos de lección",
  training_quiz_questions: "Preguntas de examen",
  training_quiz_options: "Opciones de examen",
  announcements: "Anuncios",
  recognitions: "Reconocimientos",
  climate_surveys: "Encuestas de clima",
  climate_survey_questions: "Preguntas de encuesta de clima",
};

export const OPERATION_LABELS: Record<string, string> = {
  INSERT: "creó",
  UPDATE: "editó",
  DELETE: "eliminó",
};

export const OPERATION_COLORS: Record<string, string> = {
  INSERT: "bg-emerald-100 text-emerald-700",
  UPDATE: "bg-amber-100 text-amber-700",
  DELETE: "bg-rose-100 text-rose-700",
};

export type AuditLogEntry = {
  id: string;
  tenant_id: string | null;
  actor_name: string | null;
  actor_role: string | null;
  table_name: string;
  operation: "INSERT" | "UPDATE" | "DELETE";
  record_id: string | null;
  display_label: string | null;
  changed_fields: string[] | null;
  occurred_at: string;
};

export function describeAuditEntry(e: AuditLogEntry): string {
  const actor = e.actor_name ?? "Sistema";
  const tableLabel = AUDIT_TABLE_LABELS[e.table_name] ?? e.table_name;
  const action = OPERATION_LABELS[e.operation] ?? e.operation.toLowerCase();
  const label = e.display_label ? `: ${e.display_label}` : "";
  const fields =
    e.operation === "UPDATE" && e.changed_fields && e.changed_fields.length > 0
      ? ` (campos: ${e.changed_fields.join(", ")})`
      : "";
  return `${actor} ${action} ${tableLabel}${label}${fields}`;
}

export const ROLE_LABELS: Record<string, string> = {
  super_admin: "Super Admin",
  account_admin: "Administrador de cuenta",
  hr_manager: "Gestor de RR.HH.",
  supervisor: "Supervisor",
  employee: "Empleado",
  client: "Cliente",
  candidate: "Candidato",
};
