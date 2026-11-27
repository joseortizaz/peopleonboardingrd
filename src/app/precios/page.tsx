import type { Metadata } from "next";
import Link from "next/link";
import PlanBuilder from "./PlanBuilder";

export const metadata: Metadata = {
  title: "Planes",
  description:
    "Construye el plan de People Onboarding RD que se ajuste a tu empresa: elige las funcionalidades que necesitas y recibe una propuesta a la medida de Narnia Tech Solution.",
  alternates: { canonical: "/precios" },
};

export default function PreciosPage() {
  return (
    <div className="min-h-screen bg-white px-6 py-16">
      <div className="mx-auto max-w-5xl">
        <Link href="/" className="text-sm text-gray-500 hover:text-gray-700">
          ← Volver al inicio
        </Link>

        <div className="mx-auto mt-6 max-w-2xl text-center">
          <span className="text-xs font-bold tracking-[0.15em] text-teal-600">
            PLANES A LA MEDIDA
          </span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-800 sm:text-4xl">
            Construye el plan que satisfaga tus necesidades y las de tu
            equipo
          </h1>
          <p className="mt-4 text-gray-500">
            En lugar de forzarte a un paquete cerrado, elige las
            funcionalidades que tu empresa realmente va a usar y arma, junto a
            nuestro equipo, el plan que mejor se ajuste.
          </p>
        </div>

        {/* ===== 3 pasos ===== */}
        <div className="mx-auto mt-14 grid max-w-4xl gap-6 sm:grid-cols-3">
          {[
            {
              n: "1",
              title: "Elige las funcionalidades que necesitas",
              body: "Marca, debajo, las áreas de gestión humana que quieres activar para tu equipo.",
            },
            {
              n: "2",
              title: "Comunícate con nosotros",
              body: "Escríbenos por correo o WhatsApp — tu selección ya viene incluida en el mensaje.",
            },
            {
              n: "3",
              title: "Recibe tu plan a la medida",
              body: "El equipo de Narnia Tech Solution te contactará con el plan de pago que responda a tu solicitud.",
            },
          ].map((step) => (
            <div
              key={step.n}
              className="rounded-xl border border-gray-200 p-6 text-center shadow-sm"
            >
              <span className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-slate-800 text-sm font-semibold text-white">
                {step.n}
              </span>
              <h2 className="mt-4 text-sm font-semibold text-gray-900">
                {step.title}
              </h2>
              <p className="mt-2 text-sm text-gray-500">{step.body}</p>
            </div>
          ))}
        </div>

        {/* ===== Selector de funcionalidades + CTA ===== */}
        <div className="mx-auto mt-16 max-w-4xl">
          <h2 className="text-center text-2xl font-semibold text-slate-800">
            Funcionalidades disponibles
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-center text-sm text-gray-500">
            Esta selección es solo para orientar la conversación — no se
            cobra ni se activa nada automáticamente.
          </p>

          <div className="mt-10">
            <PlanBuilder />
          </div>
        </div>
      </div>
    </div>
  );
}
