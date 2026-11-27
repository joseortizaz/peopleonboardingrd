import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentTenant, isManagerRole } from "@/lib/supabase/tenant";
import {
  UsersIcon,
  WalletIcon,
  GraduationCapIcon,
  HandshakeIcon,
  ChartBarIcon,
  CogIcon,
} from "./icons";

const todayStr = () => new Date().toISOString().slice(0, 10);

function pct(numerator: number, denominator: number) {
  if (denominator <= 0) return null;
  return Math.round((numerator / denominator) * 100);
}

// Anillo de progreso (una sola métrica, 0-100). Dibujado a mano en SVG --
// mismo criterio que el resto de los íconos del menú (ver icons.tsx): no
// se agregó ninguna librería de gráficos al proyecto para esto.
function RadialStat({
  value,
  label,
  colorClass,
}: {
  value: number | null;
  label: string;
  colorClass: string;
}) {
  const r = 26;
  const circumference = 2 * Math.PI * r;
  const safeValue = value ?? 0;
  const offset = circumference * (1 - safeValue / 100);
  return (
    <div className="flex flex-col items-center text-center">
      <svg viewBox="0 0 64 64" className="h-20 w-20 -rotate-90">
        <circle cx="32" cy="32" r={r} fill="none" stroke="currentColor" strokeWidth="6" className="text-gray-100" />
        {value !== null && (
          <circle
            cx="32"
            cy="32"
            r={r}
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className={colorClass}
          />
        )}
      </svg>
      <p className="-mt-12 text-lg font-semibold text-gray-900">
        {value !== null ? `${value}%` : "—"}
      </p>
      <p className="mt-9 text-xs text-gray-500">{label}</p>
    </div>
  );
}

type DonutSlice = { label: string; value: number; colorClass: string; dotClass: string };

function DonutChart({ slices, total }: { slices: DonutSlice[]; total: number }) {
  const r = 15.9155;
  const circumference = 2 * Math.PI * r;
  let cumulative = 0;

  return (
    <div className="flex items-center gap-6">
      <div className="relative h-36 w-36 shrink-0">
        <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
          <circle cx="18" cy="18" r={r} fill="none" stroke="currentColor" strokeWidth="4" className="text-gray-100" />
          {total > 0 &&
            slices
              .filter((s) => s.value > 0)
              .map((s) => {
                const fraction = s.value / total;
                const dash = fraction * circumference;
                const dashoffset = circumference * (1 - cumulative);
                cumulative += fraction;
                return (
                  <circle
                    key={s.label}
                    cx="18"
                    cy="18"
                    r={r}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeDasharray={`${dash} ${circumference - dash}`}
                    strokeDashoffset={dashoffset}
                    className={s.colorClass}
                  />
                );
              })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold text-gray-900">{total}</span>
          <span className="text-xs text-gray-500">Total</span>
        </div>
      </div>
      <ul className="space-y-2">
        {slices.map((s) => (
          <li key={s.label} className="flex items-center gap-2 text-sm">
            <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${s.dotClass}`} aria-hidden="true" />
            <span className="text-gray-600">{s.label}</span>
            <span className="font-medium text-gray-900">
              {total > 0 ? Math.round((s.value / total) * 100) : 0}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const ACTIVITY_BADGE: Record<string, string> = {
  Nómina: "bg-emerald-100 text-emerald-700",
  Incorporación: "bg-indigo-100 text-indigo-700",
  Capacitación: "bg-rose-100 text-rose-700",
  Permiso: "bg-amber-100 text-amber-700",
};

export default async function AppHomePage() {
  const tenant = await getCurrentTenant();

  if (!tenant) {
    redirect("/app/onboarding");
  }

  // Un Super Admin de plataforma no tiene por qué aterrizar en el dashboard
  // operativo de un tenant cualquiera (aquí solo llega atado a un tenant por
  // una restricción del esquema, no porque lo gestione) -- su panel es
  // /app/superadmin. Ver isTenantManagerRole() en tenant.ts para el detalle.
  if (tenant.myRole === "super_admin") {
    redirect("/app/superadmin");
  }

  if (!isManagerRole(tenant.myRole)) {
    redirect(tenant.myRole === "client" ? "/app/portal-cliente" : "/app/mi-espacio");
  }

  const supabase = await createClient();
  const today = todayStr();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  let firstName = tenant.name;
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name")
      .eq("id", user.id)
      .maybeSingle();
    if (profile?.full_name) firstName = profile.full_name.split(" ")[0];
  }

  const [
    { count: activeEmployees },
    { count: onLeaveEmployees },
    { count: terminatedEmployees },
    { count: payrollPeriodsTotal },
    { data: upcomingPayroll },
    { count: trainingTotal },
    { count: trainingCompleted },
    { count: docsTotal },
    { count: docsExpiringSoon },
    { count: docsSignatureRequired },
    { count: docsSigned },
    { count: evaluationsTotal },
    { count: evaluationsCompleted },
    { count: onboardingTasksTotal },
    { count: onboardingTasksCompleted },
    { count: activeVacancies },
    { data: account },
    { data: upcomingOnboardingTasks },
    { data: upcomingTraining },
    { data: upcomingLeave },
  ] = await Promise.all([
    supabase.from("employees").select("id", { count: "exact", head: true }).eq("tenant_id", tenant.id).eq("status", "active"),
    supabase.from("employees").select("id", { count: "exact", head: true }).eq("tenant_id", tenant.id).eq("status", "on_leave"),
    supabase.from("employees").select("id", { count: "exact", head: true }).eq("tenant_id", tenant.id).eq("status", "terminated"),
    supabase.from("payroll_periods").select("id", { count: "exact", head: true }).eq("tenant_id", tenant.id),
    supabase
      .from("payroll_periods")
      .select("id, pay_date")
      .eq("tenant_id", tenant.id)
      .eq("status", "abierto")
      .gte("pay_date", today)
      .order("pay_date", { ascending: true })
      .limit(5),
    supabase.from("training_enrollments").select("id", { count: "exact", head: true }).eq("tenant_id", tenant.id),
    supabase.from("training_enrollments").select("id", { count: "exact", head: true }).eq("tenant_id", tenant.id).eq("status", "completada"),
    supabase.from("employee_documents").select("id", { count: "exact", head: true }).eq("tenant_id", tenant.id),
    supabase
      .from("employee_documents")
      .select("id", { count: "exact", head: true })
      .eq("tenant_id", tenant.id)
      .not("expires_at", "is", null)
      .lte("expires_at", today),
    supabase.from("employee_documents").select("id", { count: "exact", head: true }).eq("tenant_id", tenant.id).eq("requires_signature", true),
    supabase
      .from("employee_documents")
      .select("id", { count: "exact", head: true })
      .eq("tenant_id", tenant.id)
      .eq("requires_signature", true)
      .not("signed_at", "is", null),
    supabase.from("evaluations").select("id", { count: "exact", head: true }).eq("tenant_id", tenant.id),
    supabase.from("evaluations").select("id", { count: "exact", head: true }).eq("tenant_id", tenant.id).eq("status", "completada"),
    supabase.from("onboarding_tasks").select("id", { count: "exact", head: true }).eq("tenant_id", tenant.id),
    supabase.from("onboarding_tasks").select("id", { count: "exact", head: true }).eq("tenant_id", tenant.id).eq("status", "completada"),
    supabase.from("vacancies").select("id", { count: "exact", head: true }).eq("tenant_id", tenant.id).eq("status", "published"),
    supabase.from("accounts").select("kind").eq("id", tenant.accountId).maybeSingle(),
    supabase
      .from("onboarding_tasks")
      .select("id, title, due_date, onboarding_processes(employees(full_name))")
      .eq("tenant_id", tenant.id)
      .eq("status", "pendiente")
      .not("due_date", "is", null)
      .gte("due_date", today)
      .order("due_date", { ascending: true })
      .limit(5),
    supabase
      .from("training_enrollments")
      .select("id, due_date, employees(full_name), training_courses(title)")
      .eq("tenant_id", tenant.id)
      .neq("status", "completada")
      .not("due_date", "is", null)
      .gte("due_date", today)
      .order("due_date", { ascending: true })
      .limit(5),
    supabase
      .from("leave_requests")
      .select("id, start_date, type, employees(full_name)")
      .eq("tenant_id", tenant.id)
      .eq("status", "aprobada")
      .gte("start_date", today)
      .order("start_date", { ascending: true })
      .limit(5),
  ]);

  type SubscriptionNotice = {
    kind: "prueba" | "aviso_renovacion" | "vencido_gracia";
    days: number;
  };
  let subscriptionCard:
    | { planName: string; status: string; notice: SubscriptionNotice | null }
    | null = null;
  if (tenant.myRole === "account_admin") {
    const { data: sub } = await supabase
      .from("account_subscriptions")
      .select("status, end_date, is_trial, subscription_plans(name, billing_period)")
      .eq("account_id", tenant.accountId)
      .maybeSingle();
    if (sub) {
      const plan = sub.subscription_plans as unknown as
        | { name: string; billing_period: string }
        | null;
      const isTrial = Boolean(sub.is_trial);
      const billingPeriod = plan?.billing_period ?? "mensual";
      // Aviso de renovacion: 5 dias antes si es mensual, 30 si es anual
      // (mismo criterio para el periodo de gracia tras vencer, ver
      // is_my_access_blocked_by_subscription en la migracion 0046). La
      // prueba gratuita no tiene umbral -- se muestra siempre que quede
      // al menos un dia.
      const avisoDays = billingPeriod === "anual" ? 30 : 5;
      let notice: SubscriptionNotice | null = null;
      if (sub.end_date) {
        const msPerDay = 24 * 60 * 60 * 1000;
        const daysRemaining = Math.ceil(
          (new Date(sub.end_date + "T00:00:00").getTime() -
            new Date(today + "T00:00:00").getTime()) /
            msPerDay
        );
        if (isTrial) {
          if (daysRemaining >= 0) notice = { kind: "prueba", days: daysRemaining };
        } else if (daysRemaining >= 0 && daysRemaining <= avisoDays) {
          notice = { kind: "aviso_renovacion", days: daysRemaining };
        } else if (daysRemaining < 0) {
          notice = { kind: "vencido_gracia", days: -daysRemaining };
        }
      }
      subscriptionCard = {
        planName: plan?.name ?? (isTrial ? "Prueba gratuita" : "sin plan"),
        status: sub.status as string,
        notice,
      };
    }
  }
  const subStatusLabel: Record<string, string> = {
    activa: "Activa",
    suspendida: "Suspendida",
    cancelada: "Cancelada",
  };
  const subscriptionNoticeStyle: Record<SubscriptionNotice["kind"], string> = {
    prueba: "border-sky-200 bg-sky-50 text-sky-800",
    aviso_renovacion: "border-amber-200 bg-amber-50 text-amber-800",
    vencido_gracia: "border-red-200 bg-red-50 text-red-800",
  };
  const subscriptionNoticeText: Record<SubscriptionNotice["kind"], (days: number) => string> = {
    prueba: (d) => `Quedan ${d} día(s) de tu prueba gratuita.`,
    aviso_renovacion: (d) =>
      `Tu plan vence en ${d} día(s). Renueva pronto para no perder acceso.`,
    vencido_gracia: (d) =>
      `Tu plan venció hace ${d} día(s). Pronto las funciones principales dejarán de funcionar si no renuevas.`,
  };

  const isOutsourcingAgency = account?.kind === "outsourcing_agency";
  let outsourcingClients: number | null = null;
  if (isOutsourcingAgency) {
    const { count } = await supabase
      .from("tenants")
      .select("id", { count: "exact", head: true })
      .eq("account_id", tenant.accountId);
    outsourcingClients = count ?? 0;
  }

  const totalEmployees = (activeEmployees ?? 0) + (onLeaveEmployees ?? 0) + (terminatedEmployees ?? 0);

  type ActivityItem = { date: string; title: string; subtitle: string; type: keyof typeof ACTIVITY_BADGE };
  const activities: ActivityItem[] = [];
  for (const p of upcomingPayroll ?? []) {
    activities.push({
      date: p.pay_date,
      title: "Pago de nómina programado",
      subtitle: `Período con cierre el ${new Date(p.pay_date + "T00:00:00").toLocaleDateString("es-DO")}`,
      type: "Nómina",
    });
  }
  for (const t of upcomingOnboardingTasks ?? []) {
    const proc = t.onboarding_processes as unknown as { employees: { full_name: string } | null } | null;
    activities.push({
      date: t.due_date as string,
      title: t.title,
      subtitle: proc?.employees?.full_name ? `Incorporación: ${proc.employees.full_name}` : "Tarea de incorporación",
      type: "Incorporación",
    });
  }
  for (const tr of upcomingTraining ?? []) {
    const emp = tr.employees as unknown as { full_name: string } | null;
    const course = tr.training_courses as unknown as { title: string } | null;
    activities.push({
      date: tr.due_date as string,
      title: course?.title ?? "Curso de capacitación",
      subtitle: emp?.full_name ? `Vence para ${emp.full_name}` : "Capacitación pendiente",
      type: "Capacitación",
    });
  }
  for (const lv of upcomingLeave ?? []) {
    const emp = lv.employees as unknown as { full_name: string } | null;
    activities.push({
      date: lv.start_date,
      title: lv.type === "vacaciones" ? "Inicio de vacaciones" : "Inicio de permiso",
      subtitle: emp?.full_name ?? "Empleado",
      type: "Permiso",
    });
  }
  activities.sort((a, b) => a.date.localeCompare(b.date));
  const nextActivities = activities.slice(0, 5);

  const todayLabel = new Date().toLocaleDateString("es-DO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const quickAccess = [
    { href: "/app/empleados", label: "Registrar Empleado", icon: UsersIcon, colorClass: "bg-indigo-50 text-indigo-600" },
    { href: "/app/nomina", label: "Procesar Nómina", icon: WalletIcon, colorClass: "bg-emerald-50 text-emerald-600" },
    { href: "/app/capacitacion", label: "Gestionar Capacitación", icon: GraduationCapIcon, colorClass: "bg-rose-50 text-rose-600" },
    { href: "/app/analytics", label: "Generar Reportes", icon: ChartBarIcon, colorClass: "bg-orange-50 text-orange-600" },
    { href: "/app/portal-cliente/gestionar", label: "Gestionar Clientes (Outsourcing)", icon: HandshakeIcon, colorClass: "bg-teal-50 text-teal-600" },
    { href: "/app/seguridad", label: "Configuración General", icon: CogIcon, colorClass: "bg-amber-50 text-amber-600" },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Bienvenida */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-br from-[#0B1437] to-teal-900 px-6 py-6 text-white sm:px-8">
        <div>
          <h1 className="text-xl font-semibold sm:text-2xl">¡Bienvenido, {firstName}!</h1>
          <p className="text-sm text-white/70">{tenant.name}</p>
          <p className="mt-1 text-sm capitalize text-white/70">{todayLabel}</p>
        </div>
        {subscriptionCard && (
          <span className="rounded-full bg-white/10 px-4 py-2 text-xs font-medium text-white/90">
            Plan {subscriptionCard.planName} · {subStatusLabel[subscriptionCard.status] ?? subscriptionCard.status}
          </span>
        )}
      </div>

      {subscriptionCard?.notice && (
        <div
          className={`mt-4 rounded-xl border px-4 py-3 text-sm font-medium ${
            subscriptionNoticeStyle[subscriptionCard.notice.kind]
          }`}
        >
          {subscriptionNoticeText[subscriptionCard.notice.kind](subscriptionCard.notice.days)}
        </div>
      )}

      {/* KPIs */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
            <UsersIcon className="h-5 w-5" />
          </span>
          <p className="mt-3 text-2xl font-semibold text-gray-900">{totalEmployees}</p>
          <p className="text-sm text-gray-500">Colaboradores</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
            <WalletIcon className="h-5 w-5" />
          </span>
          <p className="mt-3 text-2xl font-semibold text-gray-900">{payrollPeriodsTotal ?? 0}</p>
          <p className="text-sm text-gray-500">Períodos de Nómina</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
            <GraduationCapIcon className="h-5 w-5" />
          </span>
          <p className="mt-3 text-2xl font-semibold text-gray-900">
            {pct(trainingCompleted ?? 0, trainingTotal ?? 0) ?? "—"}
            {pct(trainingCompleted ?? 0, trainingTotal ?? 0) !== null ? "%" : ""}
          </p>
          <p className="text-sm text-gray-500">Avance en Capacitaciones</p>
        </div>
        {isOutsourcingAgency ? (
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-100 text-violet-600">
              <HandshakeIcon className="h-5 w-5" />
            </span>
            <p className="mt-3 text-2xl font-semibold text-gray-900">{outsourcingClients ?? 0}</p>
            <p className="text-sm text-gray-500">Clientes de Outsourcing</p>
          </div>
        ) : (
          <Link
            href="/app/ats"
            className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-violet-200"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-100 text-violet-600">
              <HandshakeIcon className="h-5 w-5" />
            </span>
            <p className="mt-3 text-2xl font-semibold text-gray-900">{activeVacancies ?? 0}</p>
            <p className="text-sm text-gray-500">Vacantes Activas</p>
          </Link>
        )}
      </div>

      {/* Indicadores clave + Distribución */}
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="text-sm font-semibold text-gray-900">Indicadores Clave</h2>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <RadialStat
              value={pct((docsTotal ?? 0) - (docsExpiringSoon ?? 0), docsTotal ?? 0)}
              label="Documentos vigentes"
              colorClass="text-sky-500"
            />
            <RadialStat
              value={pct(docsSigned ?? 0, docsSignatureRequired ?? 0)}
              label="Firmas completadas"
              colorClass="text-emerald-500"
            />
            <RadialStat
              value={pct(evaluationsCompleted ?? 0, evaluationsTotal ?? 0)}
              label="Evaluaciones completadas"
              colorClass="text-rose-500"
            />
            <RadialStat
              value={pct(onboardingTasksCompleted ?? 0, onboardingTasksTotal ?? 0)}
              label="Incorporación completada"
              colorClass="text-indigo-500"
            />
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-gray-900">Distribución del Personal</h2>
          <div className="mt-4">
            {totalEmployees > 0 ? (
              <DonutChart
                total={totalEmployees}
                slices={[
                  { label: "Activos", value: activeEmployees ?? 0, colorClass: "text-emerald-500", dotClass: "bg-emerald-500" },
                  { label: "En licencia", value: onLeaveEmployees ?? 0, colorClass: "text-amber-500", dotClass: "bg-amber-500" },
                  { label: "Dados de baja", value: terminatedEmployees ?? 0, colorClass: "text-gray-400", dotClass: "bg-gray-400" },
                ]}
              />
            ) : (
              <p className="py-6 text-sm text-gray-500">Aún no hay empleados registrados.</p>
            )}
          </div>
        </div>
      </div>

      {/* Próximas actividades + acceso rápido */}
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-gray-900">Próximas Actividades</h2>
          <div className="mt-4 space-y-3">
            {nextActivities.length === 0 && (
              <p className="text-sm text-gray-500">No hay actividades próximas registradas.</p>
            )}
            {nextActivities.map((a, i) => {
              const d = new Date(a.date + "T00:00:00");
              return (
                <div key={i} className="flex items-center gap-3">
                  <div className="flex w-12 shrink-0 flex-col items-center rounded-lg border border-gray-200 py-1">
                    <span className="text-[10px] font-medium uppercase text-gray-400">
                      {d.toLocaleDateString("es-DO", { month: "short" }).replace(".", "")}
                    </span>
                    <span className="text-sm font-semibold text-gray-900">{d.getDate()}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-gray-900">{a.title}</p>
                    <p className="truncate text-xs text-gray-500">{a.subtitle}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${ACTIVITY_BADGE[a.type]}`}>
                    {a.type}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-gray-900">Acceso Rápido</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {quickAccess.map((q) => (
              <Link
                key={q.href}
                href={q.href}
                className="flex flex-col items-center gap-2 rounded-xl border border-gray-100 bg-gray-50 p-4 text-center transition hover:border-gray-200 hover:bg-gray-100"
              >
                <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${q.colorClass}`}>
                  <q.icon className="h-5 w-5" />
                </span>
                <span className="text-xs font-medium text-gray-700">{q.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
