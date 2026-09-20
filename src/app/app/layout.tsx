import { createClient } from "@/lib/supabase/server";
import { getCurrentTenant, isTenantManagerRole } from "@/lib/supabase/tenant";
import { logout } from "../login/actions";
import { TopNav } from "./TopNav";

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

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-2.5">
          <TopNav
            isManager={isManager}
            isPureSuperAdmin={isPureSuperAdmin}
            isSuperAdmin={!!isSuperAdmin}
            myRole={tenant?.myRole ?? null}
          />
          <div className="flex shrink-0 items-center gap-3">
            {isManager && (
              <a
                href="/manual-gestor.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-1.5 text-sm font-semibold text-white shadow-md shadow-orange-200 transition hover:shadow-lg hover:shadow-orange-300"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-4 w-4"
                >
                  <path
                    fillRule="evenodd"
                    d="M5.625 1.5c-1.036 0-1.875.84-1.875 1.875v17.25c0 1.035.84 1.875 1.875 1.875h12.75c1.035 0 1.875-.84 1.875-1.875V12.75A3.75 3.75 0 0 0 16.5 9h-1.875a1.875 1.875 0 0 1-1.875-1.875V5.25A3.75 3.75 0 0 0 9 1.5H5.625ZM7.5 15a.75.75 0 0 1 .75-.75h7.5a.75.75 0 0 1 0 1.5h-7.5A.75.75 0 0 1 7.5 15Zm.75 2.25a.75.75 0 0 0 0 1.5H12a.75.75 0 0 0 0-1.5H8.25Z"
                    clipRule="evenodd"
                  />
                  <path d="M12.971 1.816A5.23 5.23 0 0 1 14.25 5.25v1.875c0 .207.168.375.375.375H16.5a5.23 5.23 0 0 1 3.434 1.279 9.768 9.768 0 0 0-6.963-6.963Z" />
                </svg>
                Manual del gestor
              </a>
            )}
            <span className="hidden text-sm text-gray-500 sm:inline">
              {user?.email}
            </span>
            <form action={logout}>
              <button
                type="submit"
                className="rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100"
              >
                Cerrar sesión
              </button>
            </form>
          </div>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}
