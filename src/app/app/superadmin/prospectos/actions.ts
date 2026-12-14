"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const TEMPLATE_ALIAS = "el-portal-que-necesitas";
const FROM = "Narnia Tech Solution <info@peopleonboardingrd.com>";
const SUBJECT =
  "Gestiona tu RR.HH. sin hojas de cálculo — 30 días gratis en People Onboarding RD";

export async function sendPresentationEmail(formData: FormData) {
  // Reusa el mismo guard de super_admin que el resto de /app/superadmin —
  // una Server Action no hereda automáticamente la protección de la página.
  const supabase = await createClient();
  const { data: isSuperAdmin } = await supabase.rpc("is_super_admin");
  if (!isSuperAdmin) redirect("/app");

  const to = (formData.get("to") as string)?.trim();
  const nombre = (formData.get("nombre") as string)?.trim() || "equipo";

  if (!to) {
    redirect("/app/superadmin/prospectos?error=El+correo+es+obligatorio");
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    redirect(
      "/app/superadmin/prospectos?error=Falta+configurar+la+variable+de+entorno+RESEND_API_KEY+en+Vercel"
    );
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: FROM,
      to: [to],
      subject: SUBJECT,
      template: {
        id: TEMPLATE_ALIAS,
        variables: { NOMBRE: nombre },
      },
    }),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    console.error("sendPresentationEmail error:", data);
    redirect(
      `/app/superadmin/prospectos?error=${encodeURIComponent(
        data.message || "No se pudo enviar el correo"
      )}`
    );
  }

  redirect(`/app/superadmin/prospectos?sent=${encodeURIComponent(to)}`);
}
