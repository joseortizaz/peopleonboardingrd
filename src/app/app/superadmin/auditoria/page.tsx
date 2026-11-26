import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  AUDIT_TABLE_LABELS,
  OPERATION_LABELS,
  OPERATION_COLORS,
  ROLE_LABELS,
  describeAuditEntry,
  type AuditLogEntry,
} from "@/lib/auditLabels";

function monthRangeIso(mes: string) {
  const [year, month] = mes.split("-").map(Number);
  const start = new Date(Date.UTC(year, month - 1, 1));
  const end = new Date(Date.UTC(year, month, 1));
  return { startIso: start.toISOString(), endIso: end.toISOString() };
}

function shiftMonth(mes: string, delta: number) {
  const [year, month] = mes.split("-").map(Number);
  const d = new Date(Date.UTC(year, month - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

function currentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function buildHref(params: { mes: string; tabla?: string; tenant?: string; q?: string }) {
  const sp = new URLSearchParams();
  sp.set("mes", params.mes);
  if (params.tabla) sp.set("tabla", params.tabla);
  if (params.tenant) sp.set("tenant", params.tenant);
  if (params.q) sp.set("q", params.q);
  return `/app/superadmin/auditoria?${sp.toString()}`;
}

type AuditLogEntryWithTenant = AuditLogEntry & {
  tenants: { name: string } | null;
};

export default async function SuperAdminAuditoriaPage({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string; tabla?: string; tenant?: string; q?: string }>;
}) {
  const { mes: mesParam, tabla, tenant: tenantId, q } = await searchParams;
  const supabase = await createClient();

  const { data: isSuperAdmin } = await supabase.rpc("is_super_admin");
  if (!isSuperAdmin) redirect("/app");

  const mes = mesParam && /^\d{4}-\d{2}$/.test(mesParam) ? mesParam : currentMonth();
  const { startIso, endIso } = monthRangeIso(mes);

  const { data: tenants } = await supabase
    .from("tenants")
    .select("id, name")
    .order("name", { ascending: true });

  let query = supabase
    .from("audit_log")
    .select(
      "id, tenant_id, actor_name, actor_role, table_name, operation, record_id, display_label, changed_fields, occurred_at, tenants:tenant_id ( name )"
    )
    .gte("occurred_at", startIso)
    .lt("occurred_at", endIso)
    .order("occurred_at", { ascending: false })
    .limit(500);

  if (tabla) query = query.eq("table_name", tabla);
  if (tenantId) query = query.eq("tenant_id", tenantId);
  if (q) query = query.or(`actor_name.ilike.%${q}%,display_label.ilike.%${q}%`);

  const { data: entries } = await query;
  const rows = (entries ?? []) as unknown as AuditLogEntryWithTenant[];

  const [year, month] = mes.split("-").map(Number);
  const monthLabel = new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString("es-DO", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  const tableOptions = Object.entries(AUDIT_TABLE_LABELS).sort((a, b) =>
    a[1].localeCompare(b[1], "es")
  );

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Auditoría del sistema</h1>
        <Link
          href="/app/superadmin"
          className="text-sm text-gray-500 hover:text-gray-900"
        >
          ← Volver a Super Admin
        </Link>
      </div>
      <p className="mt-1 text-sm text-gray-500">
        Registro de todas las acciones (altas, ediciones y bajas) realizadas
        en cualquier empresa del sistema. Solo se guardan los nombres de los
        campos que cambiaron, nunca sus valores.
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-3">
          <Link
            href={buildHref({ mes: shiftMonth(mes, -1), tabla, tenant: tenantId, q })}
            className="rounded-md border border-gray-300 px-2 py-1 text-sm text-gray-600 hover:bg-gray-100"
          >
            ← Anterior
          </Link>
          <span className="text-sm font-medium capitalize text-gray-900">{monthLabel}</span>
          <Link
            href={buildHref({ mes: shiftMonth(mes, 1), tabla, tenant: tenantId, q })}
            className="rounded-md border border-gray-300 px-2 py-1 text-sm text-gray-600 hover:bg-gray-100"
          >
            Siguiente →
          </Link>
        </div>

        <form
          action="/app/superadmin/auditoria"
          method="get"
          className="flex flex-wrap items-center gap-2"
        >
          <input type="hidden" name="mes" value={mes} />
          <select
            name="tenant"
            defaultValue={tenantId ?? ""}
            className="rounded-md border border-gray-300 px-2 py-1.5 text-sm text-gray-700"
          >
            <option value="">Todas las empresas</option>
            {(tenants ?? []).map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <select
            name="tabla"
            defaultValue={tabla ?? ""}
            className="rounded-md border border-gray-300 px-2 py-1.5 text-sm text-gray-700"
          >
            <option value="">Todos los módulos</option>
            {tableOptions.map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
          <input
            type="text"
            name="q"
            defaultValue={q ?? ""}
            placeholder="Buscar persona o registro..."
            className="rounded-md border border-gray-300 px-2 py-1.5 text-sm text-gray-700"
          />
          <button
            type="submit"
            className="rounded-md bg-gray-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-gray-800"
          >
            Filtrar
          </button>
        </form>
      </div>

      <div className="mt-6 space-y-2">
        {rows.length === 0 && (
          <p className="text-sm text-gray-500">Sin acciones registradas en {monthLabel}.</p>
        )}
        {rows.map((e) => (
          <div
            key={e.id}
            className="flex items-start justify-between gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
          >
            <div className="min-w-0">
              <p className="text-sm font-medium text-gray-900">{describeAuditEntry(e)}</p>
              <p className="mt-0.5 text-xs text-gray-500">
                {e.tenants?.name ?? "—"} · {AUDIT_TABLE_LABELS[e.table_name] ?? e.table_name}
                {e.actor_role ? ` · ${ROLE_LABELS[e.actor_role] ?? e.actor_role}` : ""}
              </p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1">
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                  OPERATION_COLORS[e.operation] ?? "bg-gray-100 text-gray-700"
                }`}
              >
                {OPERATION_LABELS[e.operation] ?? e.operation}
              </span>
              <span className="text-xs text-gray-400">
                {new Date(e.occurred_at).toLocaleString("es-DO")}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
