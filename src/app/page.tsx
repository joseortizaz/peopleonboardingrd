import Link from "next/link";
import { sendContactMessage } from "./actions";
import WhatsAppFloatingButton from "./WhatsAppFloatingButton";
import {
  RecruitmentIcon,
  OnboardingIcon,
  OrgChartIcon,
  EmployeesIcon,
  OffboardingIcon,
  PayrollIcon,
  BenefitsIcon,
  AttendanceIcon,
  LeaveIcon,
  PerformanceIcon,
  TrainingIcon,
  CommunicationIcon,
  SurveysIcon,
  AnalyticsIcon,
  DocumentsIcon,
  ClientPortalIcon,
  BillingIcon,
} from "./AreaIcons";

const WHATSAPP_URL =
  "https://wa.me/18293748878?text=" +
  encodeURIComponent("Hola, quisiera más información sobre People Onboarding RD.");
const CONTACT_EMAIL = "info@narniats.com";
const WHATSAPP_DISPLAY = "+1 (829) 374-8878";

type Dot = "indigo" | "emerald" | "amber" | "rose" | "sky" | "teal" | "violet";

// Mismos colores que usa el dashboard real (TopNav.tsx / app/app/page.tsx),
// para que la landing se sienta como una vitrina fiel del producto y no
// como una plantilla genérica. Clases escritas literalmente para que
// Tailwind las detecte en el build.
const DOT: Record<Dot, string> = {
  indigo: "bg-indigo-400",
  emerald: "bg-emerald-400",
  amber: "bg-amber-400",
  rose: "bg-rose-400",
  sky: "bg-sky-400",
  teal: "bg-teal-400",
  violet: "bg-violet-400",
};

const BORDER: Record<Dot, string> = {
  indigo: "border-t-indigo-400",
  emerald: "border-t-emerald-400",
  amber: "border-t-amber-400",
  rose: "border-t-rose-400",
  sky: "border-t-sky-400",
  teal: "border-t-teal-400",
  violet: "border-t-violet-400",
};

// Fondo + color de ícono por categoría (círculo detrás de cada ícono de
// módulo). Clases escritas literalmente por la misma razón que DOT/BORDER.
const ICON_BG: Record<Dot, string> = {
  indigo: "bg-indigo-100 text-indigo-600",
  emerald: "bg-emerald-100 text-emerald-600",
  amber: "bg-amber-100 text-amber-600",
  rose: "bg-rose-100 text-rose-600",
  sky: "bg-sky-100 text-sky-600",
  teal: "bg-teal-100 text-teal-600",
  violet: "bg-violet-100 text-violet-600",
};

// Columnas del grid en escritorio según la cantidad de módulos de la
// categoría, para que cada fila de tarjetas quede ajustada (no sobran
// huecos). Clases escritas literalmente para que Tailwind las detecte.
const LG_COLS: Record<number, string> = {
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
  5: "lg:grid-cols-5",
};

type Tier = "integrados" | "adicionales";

const TIER_LABEL: Record<Tier, string> = {
  integrados: "Módulos integrados",
  adicionales: "Módulos adicionales",
};

type IconComponent = typeof RecruitmentIcon;

const MODULE_GROUPS: {
  title: string;
  accent: Dot;
  tier: Tier;
  modules: { name: string; description: string; icon: IconComponent }[];
}[] = [
  {
    title: "Talento y ciclo de vida",
    accent: "indigo",
    tier: "integrados",
    modules: [
      { name: "Reclutamiento (ATS)", description: "Vacantes, candidatos y pipeline de selección.", icon: RecruitmentIcon },
      { name: "Incorporación", description: "Plan de incorporación 30-60-90 para cada nuevo ingreso.", icon: OnboardingIcon },
      { name: "Estructura organizacional", description: "Departamentos y jerarquía de tu empresa.", icon: OrgChartIcon },
      { name: "Empleados", description: "Registro base de colaboradores y autoservicio.", icon: EmployeesIcon },
      { name: "Bajas", description: "Checklist de salida y cálculo de referencia de liquidación.", icon: OffboardingIcon },
    ],
  },
  {
    title: "Nómina y compensación",
    accent: "emerald",
    tier: "integrados",
    modules: [
      { name: "Nómina", description: "Periodos de nómina con SFS, AFP, INFOTEP e ISR de referencia.", icon: PayrollIcon },
      { name: "Beneficios", description: "Catálogo, asignación y auto-inscripción del empleado.", icon: BenefitsIcon },
      { name: "Asistencia", description: "Horarios, marcaje web y geolocalización con foto.", icon: AttendanceIcon },
      { name: "Permisos", description: "Solicitudes de vacaciones y permisos por aprobar.", icon: LeaveIcon },
    ],
  },
  {
    title: "Desempeño y desarrollo",
    accent: "rose",
    tier: "adicionales",
    modules: [
      { name: "Evaluación de desempeño", description: "Plantillas de competencias y evaluaciones 90°/180°/360°.", icon: PerformanceIcon },
      { name: "Capacitación", description: "Catálogo de cursos, inscripciones y horas INFOTEP.", icon: TrainingIcon },
    ],
  },
  {
    title: "Cultura y analítica",
    accent: "sky",
    tier: "adicionales",
    modules: [
      { name: "Comunicación", description: "Tablón de anuncios y reconocimientos entre compañeros.", icon: CommunicationIcon },
      { name: "Encuestas", description: "Clima laboral con respuestas anónimas.", icon: SurveysIcon },
      { name: "People analytics", description: "Rotación de personal y costo de nómina por periodo.", icon: AnalyticsIcon },
    ],
  },
  {
    title: "Documentos y multi-empresa",
    accent: "amber",
    tier: "adicionales",
    modules: [
      { name: "Documentos", description: "Expediente digital con firma electrónica y vencimientos.", icon: DocumentsIcon },
      { name: "Portal del cliente", description: "Vista de solo lectura para tu cliente de outsourcing.", icon: ClientPortalIcon },
      { name: "Facturación", description: "Plan activo, historial y estado de pago.", icon: BillingIcon },
    ],
  },
];

// Para saber, al renderizar, si hay que mostrar el rótulo de nivel
// ("Módulos integrados" / "Módulos adicionales") antes de cada categoría.
const RENDER_GROUPS = MODULE_GROUPS.map((group, i) => ({
  ...group,
  showTierLabel: i === 0 || MODULE_GROUPS[i - 1].tier !== group.tier,
}));

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ contactoOk?: string; contactoError?: string }>;
}) {
  const query = await searchParams;

  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "People Onboarding RD",
    url: "https://www.peopleonboardingrd.com",
    logo: "https://www.peopleonboardingrd.com/icon.svg",
    description:
      "Suite de gestión humana para empresas dominicanas y firmas de outsourcing de RR.HH.",
    email: CONTACT_EMAIL,
    parentOrganization: {
      "@type": "Organization",
      name: "Narnia Tech Solution, SRL",
    },
    address: {
      "@type": "PostalAddress",
      addressCountry: "DO",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
      />
      <div className="min-h-screen bg-white text-gray-900">
      {/* ===== Header ===== */}
      <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <span className="flex items-center gap-2.5">
            <svg width="36" height="36" viewBox="0 0 40 40" aria-hidden="true" className="shrink-0">
              <circle cx="14" cy="16" r="10" fill="#14b8a6" />
              <circle cx="27" cy="13" r="7.5" fill="#1e293b" />
              <circle cx="20" cy="27" r="9" fill="#0f766e" />
            </svg>
            <span className="leading-none">
              <span className="block text-lg font-bold text-slate-800">People</span>
              <span className="block text-[11px] font-bold tracking-widest text-teal-600">
                ONBOARDING RD
              </span>
            </span>
          </span>
          <nav className="hidden items-center gap-1 text-sm text-gray-600 md:flex">
            <a
              href="#areas"
              className="rounded-md px-3 py-2 transition-colors hover:bg-teal-50 hover:text-teal-700"
            >
              Áreas
            </a>
            <a
              href="#caracteristicas"
              className="rounded-md px-3 py-2 transition-colors hover:bg-teal-50 hover:text-teal-700"
            >
              Características
            </a>
            <Link
              href="/precios"
              className="rounded-md px-3 py-2 transition-colors hover:bg-teal-50 hover:text-teal-700"
            >
              Planes
            </Link>
            <Link
              href="/empleos"
              className="rounded-md px-3 py-2 transition-colors hover:bg-teal-50 hover:text-teal-700"
            >
              Bolsa de empleos
            </Link>
            <a
              href="#contacto"
              className="rounded-md px-3 py-2 transition-colors hover:bg-teal-50 hover:text-teal-700"
            >
              Contacto
            </a>
          </nav>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:text-gray-900"
            >
              Iniciar sesión
            </Link>
            <Link
              href="/precios"
              className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
            >
              Ver planes
            </Link>
          </div>
        </div>
      </header>

      {/* ===== Hero ===== */}
      <section className="mx-auto max-w-6xl overflow-hidden px-6 pt-14 pb-24">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <span className="text-xs font-bold tracking-[0.15em] text-teal-600">
              TU EQUIPO, NUESTRA PRIORIDAD
            </span>
            <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-800 sm:text-5xl">
              La plataforma integral
              <br />
              de Gestión Humana
              <br />
              <span className="text-teal-600">para empresas y</span>
              <br />
              <span className="text-teal-600">gestores de outsourcing</span>
            </h1>
            <p className="mt-5 max-w-md text-lg text-gray-500">
              Simplifica, automatiza y centraliza todos los procesos de
              Recursos Humanos en un solo lugar. Desde el reclutamiento hasta
              la salida, todo lo que necesitas para gestionar tu talento
              humano de forma eficiente, segura y profesional.
            </p>
            <div className="mt-7 flex flex-wrap gap-6">
              {[
                {
                  label: "Gestiona tu equipo fácilmente",
                  icon: (
                    <path d="M17 21v-2a4 4 0 00-4-4H7a4 4 0 00-4 4v2M10 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
                  ),
                },
                {
                  label: "Automatiza procesos",
                  icon: <path d="M13 2L3 14h7l-1 8 10-12h-7z" strokeLinejoin="round" />,
                },
                {
                  label: "Cumple con las normativas",
                  icon: (
                    <path d="M12 2l8 4v5c0 5-3.5 9-8 11-4.5-2-8-6-8-11V6l8-4zM9 12l2 2 4-4" strokeLinejoin="round" />
                  ),
                },
                {
                  label: "Impulsa la productividad",
                  icon: <path d="M3 17l6-6 4 4 7-7M14 7h7v7" strokeLinejoin="round" />,
                },
              ].map((f) => (
                <div key={f.label} className="flex w-24 flex-col items-center text-center">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-teal-50 text-teal-600">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                      {f.icon}
                    </svg>
                  </span>
                  <span className="mt-2 text-xs font-medium text-slate-700">{f.label}</span>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/precios"
                className="inline-flex items-center gap-2 rounded-lg bg-slate-800 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-700"
              >
                Comienza ahora
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
              <a
                href="#caracteristicas"
                className="rounded-lg border-2 border-slate-200 px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Conoce más
              </a>
            </div>
          </div>

          <div className="relative mx-auto max-w-xl">
            {/* Demostración animada del panel real (mismos datos de ejemplo
               que usaba el mockup estático anterior), grabada como video
               silencioso para reemplazar la imagen fija. */}
            <video
              src="/hero-dashboard-demo.mp4"
              poster="/hero-dashboard-demo-poster.jpg"
              autoPlay
              loop
              muted
              playsInline
              aria-hidden="true"
              className="w-full"
            />
          </div>
        </div>
      </section>

      {/* ===== Características ===== */}
      <section id="caracteristicas" className="border-t border-gray-100 bg-gray-50 py-16">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: "Cumplimiento dominicano",
                description: "SFS, AFP, INFOTEP, ISR y cálculo de liquidación de referencia integrados.",
                accent: "emerald" as Dot,
              },
              {
                title: "Multi-empresa",
                description: "Una firma de outsourcing gestiona varios clientes desde una sola cuenta.",
                accent: "indigo" as Dot,
              },
              {
                title: "Autoservicio del empleado",
                description: "Marcaje, permisos, beneficios y evaluaciones desde \"Mi espacio\".",
                accent: "sky" as Dot,
              },
              {
                title: "Roles y permisos",
                description: "Acceso granular por rol: gestor, administrador, cliente o empleado.",
                accent: "rose" as Dot,
              },
            ].map((f) => (
              <div key={f.title}>
                <span className={`inline-block h-2.5 w-2.5 rounded-full ${DOT[f.accent]}`} />
                <h3 className="mt-3 font-medium text-gray-900">{f.title}</h3>
                <p className="mt-1.5 text-sm text-gray-500">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Para empresas / Para firmas de outsourcing ===== */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-xl border border-gray-200 p-8">
            <span className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
              Para empresas
            </span>
            <h2 className="mt-4 text-2xl font-semibold text-gray-900">
              Gestiona tu propio equipo de principio a fin
            </h2>
            <p className="mt-3 text-gray-500">
              Centraliza reclutamiento, expedientes, nómina y desempeño de tu
              empresa, con autoservicio para que cada empleado gestione su
              propia información desde su cuenta.
            </p>
            <ul className="mt-6 space-y-2.5 text-sm text-gray-600">
              {[
                "Un espacio por empresa, con tus propios departamentos y usuarios",
                "Autoservicio de marcaje, permisos y beneficios para empleados",
                "Alertas de documentos por vencer y firma electrónica",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-0.5 text-emerald-600">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-gray-200 p-8">
            <span className="inline-flex items-center gap-2 rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700">
              Para firmas de outsourcing de RR.HH.
            </span>
            <h2 className="mt-4 text-2xl font-semibold text-gray-900">
              Administra varios clientes desde una sola cuenta
            </h2>
            <p className="mt-3 text-gray-500">
              Cada cliente vive en su propio espacio, con datos separados y
              seguros, mientras tu equipo opera todos los procesos desde un
              solo panel.
            </p>
            <ul className="mt-6 space-y-2.5 text-sm text-gray-600">
              {[
                "Portal de solo lectura para que tu cliente vea el avance",
                "Datos de cada empresa aislados entre sí",
                "Un mismo equipo gestor para múltiples cuentas",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-0.5 text-emerald-600">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ===== Todas las áreas ===== */}
      <section id="areas" className="border-t border-gray-100 bg-gray-50 py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold text-gray-900">
              Todas las áreas de gestión humana
            </h2>
            <p className="mt-3 text-gray-500">
              Los mismos módulos que verás en tu panel desde el primer día.
            </p>
          </div>

          <div className="mt-12 space-y-12">
            {RENDER_GROUPS.map((group) => (
              <div key={group.title}>
                {group.showTierLabel && (
                  <p className="mb-5 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-teal-600">
                    <span className="h-1.5 w-1.5 rounded-full bg-teal-500" />
                    {TIER_LABEL[group.tier]}
                  </p>
                )}
                <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-gray-700">
                  <span className={`h-1.5 w-1.5 rounded-full ${DOT[group.accent]}`} />
                  {group.title}
                </h3>
                <div className={`mt-4 grid gap-4 sm:grid-cols-2 ${LG_COLS[group.modules.length] ?? "lg:grid-cols-3"}`}>
                  {group.modules.map((m) => {
                    const Icon = m.icon;
                    return (
                      <div
                        key={m.name}
                        className={`rounded-xl border border-gray-200 border-t-4 bg-white p-5 shadow-sm ${BORDER[group.accent]}`}
                      >
                        <span
                          className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-full ${ICON_BG[group.accent]}`}
                        >
                          <Icon className="h-5 w-5" />
                        </span>
                        <h4 className="font-medium text-gray-900">{m.name}</h4>
                        <p className="mt-1 text-sm text-gray-500">{m.description}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA ===== */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="rounded-2xl bg-gray-900 px-8 py-14 text-center sm:px-16">
          <h2 className="text-3xl font-semibold text-white">
            Empieza a digitalizar tu gestión de RR.HH. hoy
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-gray-300">
            Crea tu cuenta, elige un plan y activa los módulos que tu empresa
            necesita.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/precios"
              className="rounded-md bg-white px-6 py-3 text-sm font-medium text-gray-900 hover:bg-gray-100"
            >
              Ver planes
            </Link>
            <a
              href="#contacto"
              className="rounded-md border border-gray-600 px-6 py-3 text-sm font-medium text-white hover:bg-gray-800"
            >
              Hablar con nosotros
            </a>
          </div>
        </div>
      </section>

      {/* ===== Contacto ===== */}
      <section id="contacto" className="border-t border-gray-100 py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid gap-12 lg:grid-cols-2">
            <div>
              <h2 className="text-3xl font-semibold text-gray-900">Contáctanos</h2>
              <p className="mt-3 text-gray-500">
                Cuéntanos sobre tu empresa y te ayudamos a elegir el plan
                adecuado.
              </p>

              <div className="mt-8 space-y-4 text-sm">
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="flex items-center gap-3 text-gray-700 hover:text-gray-900"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100">
                    ✉️
                  </span>
                  {CONTACT_EMAIL}
                </a>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-gray-700 hover:text-gray-900"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100">
                    💬
                  </span>
                  WhatsApp: {WHATSAPP_DISPLAY}
                </a>
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              {query.contactoOk ? (
                <p className="rounded-md bg-green-50 px-3 py-3 text-sm text-green-700">
                  ¡Gracias por escribirnos! Recibimos tu mensaje y te
                  responderemos lo antes posible.
                </p>
              ) : (
                <>
                  {query.contactoError && (
                    <p className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
                      {query.contactoError}
                    </p>
                  )}
                  <form action={sendContactMessage} className="space-y-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        name="full_name"
                        type="text"
                        placeholder="Nombre completo"
                        required
                        className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                      />
                      <input
                        name="email"
                        type="email"
                        placeholder="Correo"
                        required
                        className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        name="company"
                        type="text"
                        placeholder="Empresa (opcional)"
                        className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                      />
                      <input
                        name="phone"
                        type="tel"
                        placeholder="Teléfono (opcional)"
                        className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <textarea
                      name="message"
                      placeholder="¿En qué podemos ayudarte?"
                      required
                      rows={4}
                      className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                    />
                    <button
                      type="submit"
                      className="w-full rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
                    >
                      Enviar mensaje
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ===== Footer ===== */}
      <footer className="border-t border-gray-100 bg-gray-50 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 text-sm text-gray-500 sm:flex-row">
          <span>© {new Date().getFullYear()} People Onboarding RD. Todos los derechos reservados.</span>
          <div className="flex items-center gap-5">
            <Link href="/precios" className="hover:text-gray-700">
              Planes
            </Link>
            <Link href="/empleos" className="hover:text-gray-700">
              Bolsa de empleos
            </Link>
            <Link href="/privacidad" className="hover:text-gray-700">
              Política de Privacidad
            </Link>
            <Link href="/terminos" className="hover:text-gray-700">
              Términos y Condiciones
            </Link>
            <a href="#contacto" className="hover:text-gray-700">
              Contacto
            </a>
            <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-gray-700">
              {CONTACT_EMAIL}
            </a>
          </div>
        </div>
      </footer>

      <WhatsAppFloatingButton />
      </div>
    </>
  );
}
