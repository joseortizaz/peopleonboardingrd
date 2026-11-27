import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type PublicCertificate = {
  company_name: string;
  employee_name: string;
  course_name: string;
  category: string | null;
  duration_hours: number;
  counts_toward_infotep: boolean;
  completed_at: string;
};

export const metadata: Metadata = {
  title: "Verificar certificado",
  robots: { index: false, follow: false },
};

export default async function VerificarCertificadoPage({
  params,
}: {
  params: Promise<{ enrollmentId: string }>;
}) {
  const { enrollmentId } = await params;
  const supabase = await createClient();

  const { data: rows } = await supabase.rpc("get_public_certificate", {
    p_enrollment_id: enrollmentId,
  });
  const cert = (rows as PublicCertificate[] | null)?.[0] ?? null;

  if (!enrollmentId || enrollmentId.length < 10) notFound();

  const completedDate = cert
    ? new Date(cert.completed_at).toLocaleDateString("es-DO", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  return (
    <div className="mx-auto min-h-screen max-w-xl px-6 py-16">
      <h1 className="text-xl font-semibold text-gray-900">
        Verificación de certificado
      </h1>

      {!cert ? (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          Este certificado no existe, el curso aún no ha sido completado, o el
          enlace es inválido.
        </div>
      ) : (
        <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-6">
          <p className="text-sm font-medium text-emerald-800">
            ✓ Certificado válido
          </p>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="text-gray-500">Empresa</dt>
              <dd className="font-medium text-gray-900">{cert.company_name}</dd>
            </div>
            <div>
              <dt className="text-gray-500">Empleado</dt>
              <dd className="font-medium text-gray-900">{cert.employee_name}</dd>
            </div>
            <div>
              <dt className="text-gray-500">Curso completado</dt>
              <dd className="font-medium text-gray-900">{cert.course_name}</dd>
            </div>
            <div>
              <dt className="text-gray-500">Detalles</dt>
              <dd className="font-medium text-gray-900">
                {[
                  cert.category,
                  `${cert.duration_hours} hora(s)`,
                  cert.counts_toward_infotep ? "cuenta para INFOTEP" : null,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </dd>
            </div>
            <div>
              <dt className="text-gray-500">Fecha de finalización</dt>
              <dd className="font-medium text-gray-900">{completedDate}</dd>
            </div>
          </dl>
        </div>
      )}

      <p className="mt-6 text-xs text-gray-400">
        Esta página confirma la autenticidad de un certificado emitido por el
        sistema de gestión de RR.HH. de la empresa indicada.
      </p>
    </div>
  );
}
