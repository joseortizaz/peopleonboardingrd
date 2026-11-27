"use client";

import { useMemo, useState } from "react";

// Reemplaza el antiguo catálogo de planes fijos (subscription_plans con
// is_public=true) -- hoy no hay ninguno publicado, así que esta pantalla se
// veía en blanco. El nuevo enfoque: el visitante arma su propia lista de
// funcionalidades (solo para orientar la conversación, no se guarda en
// ningún lado) y el botón de WhatsApp/correo ya sale redactado con esa
// selección, para que Narnia Tech Solution reciba el pedido completo desde
// el primer mensaje.
const WHATSAPP_NUMBER = "18293748878";
const WHATSAPP_DISPLAY = "+1 (829) 374-8878";
const CONTACT_EMAIL = "info@narniats.com";

type Feature = { id: string; label: string };
type FeatureGroup = { title: string; items: Feature[] };

const FEATURE_GROUPS: FeatureGroup[] = [
  {
    title: "Reclutamiento y organización",
    items: [
      { id: "ats", label: "Reclutamiento (ATS): vacantes, candidatos y pipeline" },
      { id: "incorporacion", label: "Incorporación: plan 30-60-90 para cada ingreso" },
      { id: "estructura", label: "Estructura organizacional: organigrama, puestos y bandas salariales" },
      { id: "bajas", label: "Bajas: checklist de salida y liquidación de referencia" },
    ],
  },
  {
    title: "Administración del personal",
    items: [
      { id: "nomina", label: "Nómina: SFS, AFP, INFOTEP e ISR de referencia" },
      { id: "beneficios", label: "Beneficios: catálogo y auto-inscripción del empleado" },
      { id: "asistencia", label: "Asistencia y permisos: marcaje, vacaciones y solicitudes" },
      { id: "documentos", label: "Documentos: expediente digital y firma electrónica" },
    ],
  },
  {
    title: "Desempeño y desarrollo",
    items: [
      { id: "evaluaciones", label: "Evaluación de desempeño: plantillas 90°/180°/360°" },
      { id: "capacitacion", label: "Capacitación: cursos, certificados y horas INFOTEP" },
    ],
  },
  {
    title: "Cultura y analítica",
    items: [
      { id: "comunicacion", label: "Comunicación interna: anuncios y reconocimientos" },
      { id: "encuestas", label: "Encuestas de clima laboral" },
      { id: "analytics", label: "People analytics: rotación y costo de nómina" },
    ],
  },
  {
    title: "Para firmas de outsourcing",
    items: [
      { id: "portal_cliente", label: "Portal del cliente: vista de solo lectura para tu cliente" },
      { id: "marca_blanca", label: "Marca blanca en el formulario de aplicación" },
      { id: "registro_actividad", label: "Registro de actividad para facturar a cada cliente" },
    ],
  },
];

const ALL_FEATURES = FEATURE_GROUPS.flatMap((g) => g.items);

export default function PlanBuilder() {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const selectedLabels = useMemo(
    () => ALL_FEATURES.filter((f) => selected.has(f.id)).map((f) => f.label),
    [selected]
  );

  const messageBody = useMemo(() => {
    if (selectedLabels.length === 0) {
      return "Hola, quiero que me ayuden a armar un plan a la medida para mi empresa en People Onboarding RD.";
    }
    return (
      "Hola, quiero armar un plan a la medida para mi empresa en People Onboarding RD con estas funcionalidades:\n\n" +
      selectedLabels.map((l) => `• ${l}`).join("\n") +
      "\n\n¿Me ayudan con una cotización?"
    );
  }, [selectedLabels]);

  const whatsappUrl =
    `https://wa.me/${WHATSAPP_NUMBER}?text=` + encodeURIComponent(messageBody);
  const mailtoUrl =
    `mailto:${CONTACT_EMAIL}?subject=` +
    encodeURIComponent("Solicitud de plan a medida — People Onboarding RD") +
    "&body=" +
    encodeURIComponent(messageBody);

  return (
    <div>
      <div className="space-y-10">
        {FEATURE_GROUPS.map((group) => (
          <div key={group.title}>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-teal-700">
              {group.title}
            </h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {group.items.map((item) => {
                const checked = selected.has(item.id);
                return (
                  <label
                    key={item.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-sm transition-colors ${
                      checked
                        ? "border-teal-600 bg-teal-50/70 text-slate-800"
                        : "border-gray-200 bg-white text-gray-600 hover:border-teal-200 hover:bg-teal-50/30"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggle(item.id)}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-colors ${
                        checked
                          ? "border-teal-600 bg-teal-600 text-white"
                          : "border-gray-300 bg-white"
                      }`}
                    >
                      {checked && (
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                          <path d="M5 12l5 5 9-9" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </span>
                    <span className="leading-snug">{item.label}</span>
                  </label>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-14 rounded-2xl border border-teal-100 bg-gradient-to-br from-teal-50 to-white p-8 text-center shadow-sm sm:p-10">
        <p className="text-sm font-semibold text-teal-700">
          {selectedLabels.length > 0
            ? `${selectedLabels.length} funcionalidad${selectedLabels.length === 1 ? "" : "es"} seleccionada${
                selectedLabels.length === 1 ? "" : "s"
              }`
            : "Aún no has elegido ninguna — también puedes escribirnos directamente"}
        </p>
        <h3 className="mt-2 text-xl font-semibold text-slate-800">
          Comunícate con Narnia Tech Solution
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
          Nuestro equipo te contactará para hacerte llegar el plan de pago
          que responda a tu solicitud.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-[#25D366] px-6 py-3 text-sm font-semibold text-white hover:bg-[#20bd5a]"
          >
            <svg viewBox="0 0 32 32" width="18" height="18" fill="white" aria-hidden="true">
              <path d="M16.004 3C9.377 3 4 8.373 4 15c0 2.386.699 4.61 1.902 6.481L4 29l7.72-1.868A11.94 11.94 0 0 0 16.004 27C22.63 27 28 21.627 28 15S22.63 3 16.004 3Zm0 21.818a9.77 9.77 0 0 1-4.98-1.362l-.357-.212-4.583 1.109 1.127-4.464-.233-.367A9.744 9.744 0 0 1 5.182 15c0-5.968 4.854-10.818 10.822-10.818S26.826 9.032 26.826 15 21.972 24.818 16.004 24.818Zm5.61-7.318c-.307-.154-1.816-.897-2.098-1-.281-.103-.486-.154-.69.154-.204.307-.792 1-.972 1.205-.179.204-.358.23-.665.077-.307-.154-1.296-.478-2.469-1.523-.913-.814-1.53-1.82-1.709-2.128-.179-.307-.019-.473.135-.626.138-.138.307-.358.46-.537.154-.18.204-.307.307-.512.102-.204.051-.384-.026-.537-.077-.154-.69-1.663-.945-2.278-.249-.598-.502-.517-.69-.527l-.588-.01c-.204 0-.537.077-.818.384-.281.307-1.073 1.05-1.073 2.559 0 1.51 1.098 2.968 1.251 3.172.154.204 2.163 3.303 5.24 4.632.732.316 1.303.505 1.749.646.735.234 1.404.201 1.933.122.59-.088 1.816-.743 2.072-1.46.256-.717.256-1.332.179-1.46-.077-.128-.281-.205-.588-.36Z" />
            </svg>
            WhatsApp: {WHATSAPP_DISPLAY}
          </a>
          <a
            href={mailtoUrl}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-800 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-700"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="M3 7l9 6 9-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {CONTACT_EMAIL}
          </a>
        </div>
      </div>
    </div>
  );
}
