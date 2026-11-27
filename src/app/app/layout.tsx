import { createClient } from "@/lib/supabase/server";
import { getCurrentTenant, isTenantManagerRole } from "@/lib/supabase/tenant";
import { ROLE_LABELS } from "@/lib/auditLabels";
import { logout } from "../login/actions";
import { Sidebar } from "./Sidebar";
import { QuickSearch } from "./QuickSearch";
import { UserMenu } from "./UserMenu";
import Notifications from "./Notifications";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const tenant = await getCurrentTenant();
  // Gestiona el tenant (ve Nómina, Documentos, etc.) solo si es de verdad
  // account_admin/hr_manager de ese tenant -- un super_admin de plataforma
  // NO cuenta, aunque técnicamente esté atado a un tenant (ver tenant.ts).
  const isManager = isTenantManagerRole(tenant?.myRole ?? null);
  const isPureSuperAdmin = tenant?.myRole === "super_admin";
  const { data: isSuperAdmin } = await supabase.rpc("is_super_admin");

  let displayName = user?.email ?? "Usuario";
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name")
      .eq("id", user.id)
      .maybeSingle();
    if (profile?.full_name) displayName = profile.full_name;
  }
  const roleLabel = tenant?.myRole ? ROLE_LABELS[tenant.myRole] ?? null : null;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar
        isManager={isManager}
        isPureSuperAdmin={isPureSuperAdmin}
        isSuperAdmin={!!isSuperAdmin}
        myRole={tenant?.myRole ?? null}
      />

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 border-b border-gray-200 bg-white">
          <div className="flex items-center justify-between gap-4 px-4 py-2.5 pl-16 lg:pl-6">
            <QuickSearch isManager={isManager} myRole={tenant?.myRole ?? null} />

            <div className="flex shrink-0 items-center gap-3">
              <Notifications
                tenantId={tenant?.id ?? null}
                accountId={tenant?.accountId ?? null}
                userId={user?.id ?? null}
                isManager={isManager}
                isAccountAdmin={tenant?.myRole === "account_admin"}
                isSuperAdmin={!!isSuperAdmin}
                myRole={tenant?.myRole ?? null}
              />
              <UserMenu
                displayName={displayName}
                roleLabel={roleLabel}
                isManager={isManager}
                logoutAction={logout}
              />
            </div>
          </div>
        </header>
        <main>{children}</main>
      </div>
    </div>
  );
}
