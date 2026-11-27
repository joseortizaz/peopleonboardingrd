import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

type PublicVacancy = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  department_name: string | null;
  tenant_name: string;
  tenant_slug: string;
  tenant_logo_url: string | null;
  created_at: string;
};

export const metadata: Metadata = {
  title: "Bolsa de empleos — People Onboarding RD",
  description:
    "Explora las vacantes publicadas por empresas y gestores de outsourcing en People Onboarding RD y aplica en línea.",
};

export default async function EmpleosPage({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string }>;
}) {
  const { categoria } = await searchParams;
  const supabase = await createClient();

  const { data } = await supabase.rpc("get_public_vacancies");
  const vacancies = (data ?? []) as PublicVacancy[];

  const categories = Array.from(
    new Set(vacancies.map((v) => v.department_name).filter((c): c is string => Boolean(c)))
  ).sort((a, b) => a.localeCompare(b));

  const filtered = categoria
    ? vacancies.filter((v) => v.department_name === categoria)
    : vacancies;

  return (
    <div className="mx-auto min-h-screen max-w-4xl px-6 py-16">
      <h1 className="text-2xl font-semibold text-gray-900">
        Bolsa de empleos
      </h1>
      <p className="mt-2 text-sm text-gray-500">
        Vacantes abiertas en empresas y gestores de outsourcing que usan
        People Onboarding RD.
      </p>

      {categories.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-2">
          <Link
            href="/empleos"
            className={`rounded-full border px-3 py-1 text-xs font-medium ${
              !categoria
                ? "border-gray-900 bg-gray-900 text-white"
                : "border-gray-300 text-gray-600 hover:bg-gray-50"
            }`}
          >
            Todas
          </Link>
          {categories.map((c) => (
            <Link
              key={c}
              href={`/empleos?categoria=${encodeURIComponent(c)}`}
              className={`rounded-full border px-3 py-1 text-xs font-medium ${
                categoria === c
                  ? "border-gray-900 bg-gray-900 text-white"
                  : "border-gray-300 text-gray-600 hover:bg-gray-50"
              }`}
            >
              {c}
            </Link>
          ))}
        </div>
      )}

      <div className="mt-8 space-y-4">
        {filtered.length === 0 && (
          <p className="rounded-xl border border-gray-200 bg-white p-6 text-sm text-gray-500">
            No hay vacantes abiertas en este momento. Vuelve a revisar más
            adelante.
          </p>
        )}
        {filtered.map((v) => (
          <Link
            key={v.id}
            href={`/apply/${v.slug}`}
            className="block rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-gray-300 hover:shadow-md"
          >
            <div className="flex items-center gap-2">
              {v.tenant_logo_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={v.tenant_logo_url}
                  alt={v.tenant_name}
                  className="h-6 w-6 rounded object-contain"
                />
              )}
              <span className="text-xs font-medium text-gray-500">
                {v.tenant_name}
              </span>
              {v.department_name && (
                <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-600">
                  {v.department_name}
                </span>
              )}
            </div>
            <h2 className="mt-1 font-medium text-gray-900">{v.title}</h2>
            {v.description && (
              <p className="mt-1 line-clamp-2 text-sm text-gray-600">
                {v.description}
              </p>
            )}
            <span className="mt-2 inline-block text-xs font-medium text-blue-700">
              Ver vacante y aplicar →
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
