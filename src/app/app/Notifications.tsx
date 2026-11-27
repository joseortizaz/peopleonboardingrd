import { createClient } from "@/lib/supabase/server";
import NotificationsBell, { type NotificationItem } from "./NotificationsBell";
import type { MemberRole } from "@/lib/supabase/tenant";

// Centraliza en la campana del header lo que antes vivía repartido en
// banners de cada pantalla (aviso de vencimiento del plan en /app, badges
// de "por vencer" en /app/documentos, etc.) -- reutiliza las mismas
// consultas/criterios ya probados en esas pantallas, sin tabla nueva ni
// estado de leído/no leído: cada notificación existe mientras la condición
// que la generó siga siendo cierta (ver claude/modulo-notificaciones.md).
const dateFmt = (d: string) => new Date(d + "T00:00:00").toLocaleDateString("es-DO");
const dateTimeFmt = (d: string) =>
  new Date(d).toLocaleString("es-DO", { dateStyle: "medium", timeStyle: "short" });

export default async function Notifications({
  tenantId,
  accountId,
  userId,
  isManager,
  isAccountAdmin,
  isSuperAdmin,
  myRole,
}: {
  tenantId: string | null;
  accountId: string | null;
  userId: string | null;
  isManager: boolean;
  isAccountAdmin: boolean;
  isSuperAdmin: boolean;
  myRole: MemberRole | null;
}) {
  const items: NotificationItem[] = [];

  if (!userId) {
    return <NotificationsBell items={items} />;
  }

  const supabase = await createClient();
  const today = new Date().toISOString().slice(0, 10);
  const in30Days = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);

  if (isManager && tenantId) {
    const [
      { data: pendingLeave },
      { data: pendingSignature },
      { data: expiringDocs },
      { data: newCandidates },
      { data: pendingEvaluations },
    ] = await Promise.all([
      supabase
        .from("leave_requests")
        .select("id, type, start_date, employees(full_name)")
        .eq("tenant_id", tenantId)
        .eq("status", "pendiente")
        .order("created_at", { ascending: true })
        .limit(4),
      supabase
        .from("employee_documents")
        .select("id, file_name, employees(full_name)")
        .eq("tenant_id", tenantId)
        .eq("requires_signature", true)
        .is("signed_at", null)
        .order("created_at", { ascending: true })
        .limit(4),
      supabase
        .from("employee_documents")
        .select("id, file_name, expires_at, employees(full_name)")
        .eq("tenant_id", tenantId)
        .not("expires_at", "is", null)
        .lte("expires_at", in30Days)
        .order("expires_at", { ascending: true })
        .limit(4),
      supabase
        .from("candidates")
        .select("id, full_name, vacancy_id, vacancies(title)")
        .eq("tenant_id", tenantId)
        .eq("stage", "recibido")
        .order("created_at", { ascending: true })
        .limit(4),
      supabase
        .from("evaluations")
        .select("id, type, employees(full_name)")
        .eq("tenant_id", tenantId)
        .eq("evaluator_profile_id", userId)
        .eq("status", "en_progreso")
        .order("created_at", { ascending: true })
        .limit(4),
    ]);

    for (const r of pendingLeave ?? []) {
      const emp = r.employees as unknown as { full_name: string } | null;
      items.push({
        id: `leave-${r.id}`,
        title: `${emp?.full_name ?? "Un empleado"} solicitó ${
          r.type === "vacaciones" ? "vacaciones" : "un permiso"
        }`,
        subtitle: `Desde el ${dateFmt(r.start_date)} · Pendiente de aprobar`,
        href: "/app/permisos",
        tone: "action",
      });
    }
    for (const r of pendingSignature ?? []) {
      const emp = r.employees as unknown as { full_name: string } | null;
      items.push({
        id: `sig-${r.id}`,
        title: "Documento pendiente de firma",
        subtitle: `${r.file_name} — ${emp?.full_name ?? "empleado"}`,
        href: "/app/documentos",
        tone: "action",
      });
    }
    for (const r of expiringDocs ?? []) {
      const emp = r.employees as unknown as { full_name: string } | null;
      const vencido = (r.expires_at as string) < today;
      items.push({
        id: `doc-${r.id}`,
        title: `Documento ${vencido ? "vencido" : "por vencer"}`,
        subtitle: `${r.file_name} — ${emp?.full_name ?? "empleado"} · ${dateFmt(r.expires_at as string)}`,
        href: "/app/documentos",
        tone: "warning",
      });
    }
    for (const r of newCandidates ?? []) {
      const vac = r.vacancies as unknown as { title: string } | null;
      items.push({
        id: `cand-${r.id}`,
        title: `Nueva aplicación: ${r.full_name}`,
        subtitle: vac?.title ? `Vacante: ${vac.title}` : "Nueva aplicación recibida",
        href: `/app/ats/${r.vacancy_id}/candidatos/${r.id}`,
        tone: "action",
      });
    }
    for (const r of pendingEvaluations ?? []) {
      const emp = r.employees as unknown as { full_name: string } | null;
      items.push({
        id: `eval-${r.id}`,
        title: `Evaluación pendiente: ${emp?.full_name ?? "empleado"}`,
        subtitle: `Tipo ${r.type}° · Sin completar`,
        href: "/app/evaluaciones",
        tone: "action",
      });
    }

    if (isAccountAdmin && accountId) {
      const { data: sub } = await supabase
        .from("account_subscriptions")
        .select("end_date, is_trial, subscription_plans(billing_period)")
        .eq("account_id", accountId)
        .maybeSingle();
      if (sub?.end_date) {
        const plan = sub.subscription_plans as unknown as { billing_period: string } | null;
        const billingPeriod = plan?.billing_period ?? "mensual";
        const avisoDays = billingPeriod === "anual" ? 30 : 5;
        const msPerDay = 24 * 60 * 60 * 1000;
        const daysRemaining = Math.ceil(
          (new Date(sub.end_date + "T00:00:00").getTime() - new Date(today + "T00:00:00").getTime()) /
            msPerDay
        );
        if (sub.is_trial && daysRemaining >= 0) {
          items.push({
            id: "billing-trial",
            title: `Quedan ${daysRemaining} día(s) de tu prueba gratuita`,
            href: "/app/facturacion",
            tone: "info",
          });
        } else if (!sub.is_trial && daysRemaining >= 0 && daysRemaining <= avisoDays) {
          items.push({
            id: "billing-renew",
            title: `Tu plan vence en ${daysRemaining} día(s)`,
            subtitle: "Renueva pronto para no perder acceso.",
            href: "/app/facturacion",
            tone: "warning",
          });
        } else if (daysRemaining < 0) {
          items.push({
            id: "billing-overdue",
            title: `Tu plan venció hace ${-daysRemaining} día(s)`,
            subtitle: "Estás en período de gracia.",
            href: "/app/facturacion",
            tone: "warning",
          });
        }
      }
    }
  }

  if (isSuperAdmin) {
    const { data: paymentRequests } = await supabase
      .from("subscription_payment_requests")
      .select("id, created_at, accounts(name)")
      .eq("status", "pendiente")
      .order("created_at", { ascending: true })
      .limit(5);
    for (const r of paymentRequests ?? []) {
      const acc = r.accounts as unknown as { name: string } | null;
      items.push({
        id: `pay-${r.id}`,
        title: `Solicitud de pago: ${acc?.name ?? "una cuenta"}`,
        subtitle: `Enviada el ${dateTimeFmt(r.created_at)} · Pendiente de confirmar`,
        href: "/app/superadmin",
        tone: "action",
      });
    }
  }

  if (myRole === "employee" && tenantId) {
    const { data: me } = await supabase
      .from("employees")
      .select("id")
      .eq("tenant_id", tenantId)
      .eq("profile_id", userId)
      .maybeSingle();

    if (me) {
      const twoWeeksAgo = new Date(Date.now() - 14 * 86400000).toISOString();
      const [{ data: myDocs }, { data: myCourses }, { data: myLeave }] = await Promise.all([
        supabase
          .from("employee_documents")
          .select("id, file_name")
          .eq("tenant_id", tenantId)
          .eq("employee_id", me.id)
          .eq("requires_signature", true)
          .is("signed_at", null)
          .limit(4),
        supabase
          .from("training_enrollments")
          .select("id, due_date, training_courses(title)")
          .eq("tenant_id", tenantId)
          .eq("employee_id", me.id)
          .neq("status", "completada")
          .limit(4),
        supabase
          .from("leave_requests")
          .select("id, type, status, decided_at")
          .eq("tenant_id", tenantId)
          .eq("employee_id", me.id)
          .not("decided_at", "is", null)
          .gte("decided_at", twoWeeksAgo)
          .order("decided_at", { ascending: false })
          .limit(4),
      ]);

      for (const r of myDocs ?? []) {
        items.push({
          id: `mydoc-${r.id}`,
          title: "Tienes un documento pendiente de firmar",
          subtitle: r.file_name,
          href: "/app/mi-espacio",
          tone: "action",
        });
      }
      for (const r of myCourses ?? []) {
        const course = r.training_courses as unknown as { title: string } | null;
        const overdue = Boolean(r.due_date) && (r.due_date as string) < today;
        items.push({
          id: `mycourse-${r.id}`,
          title: `Curso pendiente: ${course?.title ?? "capacitación"}`,
          subtitle: r.due_date ? `Vence el ${dateFmt(r.due_date as string)}` : "Sin fecha límite",
          href: "/app/mi-espacio",
          tone: overdue ? "warning" : "action",
        });
      }
      for (const r of myLeave ?? []) {
        items.push({
          id: `myleave-${r.id}`,
          title: `Tu solicitud de ${r.type === "vacaciones" ? "vacaciones" : "permiso"} fue ${
            r.status === "aprobada" ? "aprobada" : "rechazada"
          }`,
          href: "/app/mi-espacio",
          tone: r.status === "aprobada" ? "info" : "warning",
        });
      }
    }
  }

  return <NotificationsBell items={items} />;
}
