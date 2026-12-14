import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { sendPresentationEmail } from "./actions";

export default async function ProspectosPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; sent?: string }>;
}) {
  const { error, sent } = await searchParams;
  const supabase = await createClient();

  const { data: isSuperAdmin } = await supabase.rpc("is_super_admin");
  if (!isSuperAdmin) redirect("/app");

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <Link href="/app/superadmin" className="text-sm text-gray-500 hover:underline">
        ← Super Admin
      </Link>

      <h1 className="mt-2 text-xl font-semibold text-gray-900">
        Presentación a potenciales clientes
      </h1>
      <p className="mt-1 text-sm text-gray-500">
        Envía el correo de presentación de la plataforma (plantilla &ldquo;El portal que
        necesitas&rdquo; publicada en Resend) a la dirección de un potencial cliente, con
        la invitación a la prueba gratuita de 30 días. Solo tienes que indicar el correo
        y, si lo conoces, el nombre de contacto.
      </p>

      {error && (
        <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {sent && (
        <div className="mt-4 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          Correo enviado a {sent}.
        </div>
      )}

      <form action={sendPresentationEmail} className="mt-6 space-y-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div>
          <label htmlFor="to" className="block text-sm font-medium text-gray-700">
            Correo del potencial cliente
          </label>
          <input
            id="to"
            name="to"
            type="email"
            required
            placeholder="contacto@empresa.com"
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="nombre" className="block text-sm font-medium text-gray-700">
            Nombre de contacto (opcional)
          </label>
          <input
            id="nombre"
            name="nombre"
            type="text"
            placeholder="Si no lo conoces, se usa “equipo” por defecto"
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          Enviar presentación
        </button>
      </form>

      <p className="mt-4 text-xs text-gray-400">
        El historial de envíos (entregado, rebotado, abierto) se revisa en el dashboard de
        Resend, en &ldquo;Emails&rdquo;.
      </p>
    </div>
  );
}
