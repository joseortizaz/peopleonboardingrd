// Mockup del panel real de la app, recreado en HTML/Tailwind (no es una
// captura de pantalla) para que el hero público muestre un ejemplo fiel del
// producto sin depender de un archivo de imagen. Los datos (482 colaboradores,
// 92% de cumplimiento, etc.) son de ejemplo para la landing -- no provienen
// de ninguna cuenta real.
const SIDEBAR_ITEMS: { label: string; active?: boolean }[] = [
  { label: "Inicio", active: true },
  { label: "Gestión de Personal" },
  { label: "Nómina y Beneficios" },
  { label: "Desarrollo y Capacitación" },
  { label: "Desempeño" },
  { label: "Outsourcing" },
  { label: "Reportes y Analítica" },
  { label: "Configuración" },
];

const STAT_CARDS: { value: string; label: string; delta: string; dot: string }[] = [
  { value: "482", label: "Colaboradores", delta: "↑ +2.1%", dot: "bg-indigo-500" },
  { value: "12", label: "Procesos de Nómina", delta: "↑ 0%", dot: "bg-amber-500" },
  { value: "78%", label: "Avance en Capacitación", delta: "↑ +9%", dot: "bg-teal-500" },
  { value: "15", label: "Clientes de Outsourcing", delta: "↑ +13%", dot: "bg-violet-500" },
];

const INDICATORS: { value: string; label: string }[] = [
  { value: "92%", label: "Cumplimiento de Nómina" },
  { value: "98%", label: "Asistencia Promedio" },
  { value: "4.7/5", label: "Satisfacción del Colaborador" },
  { value: "95%", label: "Cumplimiento en Outsourcing" },
];

const ACTIVITIES: { date: string; label: string; tag: string; tagClass: string }[] = [
  { date: "Dic 01", label: "Cierre de Nómina Mensual", tag: "Importante", tagClass: "text-rose-600" },
  { date: "Dic 02", label: "Evaluación de Desempeño", tag: "Pendiente", tagClass: "text-amber-600" },
  { date: "Dic 05", label: "Inducción de Nuevo Personal", tag: "Programada", tagClass: "text-sky-600" },
];

const QUICK_ACCESS = [
  "Registrar Empleado",
  "Procesar Nómina",
  "Gestionar Capacitación",
  "Generar Reportes",
  "Gestionar Clientes",
  "Configuración",
];

function BellIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13.73 21a2 2 0 01-3.46 0" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
      <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function HeroDashboardMockup() {
  return (
    <div className="relative mx-auto max-w-xl">
      <div className="pointer-events-none absolute -right-16 -top-16 h-80 w-80 rounded-full bg-teal-50 blur-3xl" />
      <svg
        width="30"
        height="30"
        viewBox="0 0 24 24"
        fill="#2dd4bf"
        aria-hidden="true"
        className="absolute right-10 -top-2 hidden sm:block"
      >
        <path d="M12 0l1.8 8.2L22 10l-8.2 1.8L12 20l-1.8-8.2L2 10l8.2-1.8z" />
      </svg>

      {/* ===== Laptop ===== */}
      <div className="relative overflow-hidden rounded-t-2xl border-[10px] border-b-0 border-slate-800 bg-white shadow-2xl mr-16">
        <div className="flex h-[300px] sm:h-[340px]">
          {/* Sidebar */}
          <div className="hidden w-[108px] shrink-0 flex-col bg-slate-900 px-2 py-3 sm:flex">
            <div className="mb-3 flex items-center gap-1.5 px-1">
              <svg width="14" height="14" viewBox="0 0 40 40" aria-hidden="true" className="shrink-0">
                <circle cx="14" cy="16" r="10" fill="#2dd4bf" />
                <circle cx="27" cy="13" r="7.5" fill="#64748b" />
                <circle cx="20" cy="27" r="9" fill="#14b8a6" />
              </svg>
              <span className="text-[9px] font-bold text-white">PeopleOn</span>
            </div>
            <p className="mb-2.5 px-1 text-[6px] leading-tight text-slate-400">
              Gestión Humana &amp; Outsourcing
            </p>
            <nav className="space-y-2">
              {SIDEBAR_ITEMS.map((item) => (
                <div
                  key={item.label}
                  className={`truncate rounded px-1.5 py-2.5 text-[7px] leading-tight ${
                    item.active ? "bg-indigo-600 font-medium text-white" : "text-slate-300"
                  }`}
                >
                  {item.label}
                </div>
              ))}
            </nav>
          </div>

          {/* Main */}
          <div className="flex-1 overflow-hidden bg-slate-50">
            <div className="flex items-center justify-between border-b border-slate-100 bg-white px-3 py-1.5">
              <div className="mr-3 flex-1 truncate rounded-full bg-slate-50 px-2.5 py-1 text-[7px] text-slate-400">
                Buscar módulo, empleado o proceso...
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <span className="text-slate-400">
                  <BellIcon />
                </span>
                <span className="h-4 w-4 shrink-0 rounded-full bg-teal-600" />
                <span className="hidden leading-tight sm:block">
                  <span className="block text-[7px] font-semibold text-slate-700">José Manuel Ortiz</span>
                  <span className="block text-[6px] text-slate-400">Administrador</span>
                </span>
              </div>
            </div>

            <div className="px-3 py-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[9px] font-bold text-slate-800">¡Bienvenido, José Manuel!</p>
                  <p className="text-[6px] text-slate-400">
                    Aquí tienes un resumen del estado de tu gestión de RR.HH. y Outsourcing.
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-white px-1.5 py-0.5 text-[6px] text-slate-400 shadow-sm">
                  Lun, 30 de Nov. de 2026
                </span>
              </div>

              {/* Stat cards */}
              <div className="mt-1.5 grid grid-cols-4 gap-1">
                {STAT_CARDS.map((s) => (
                  <div key={s.label} className="rounded-md border border-slate-100 bg-white p-1 shadow-sm">
                    <span className={`inline-block h-2 w-2 rounded-full ${s.dot}`} />
                    <p className="mt-0.5 text-[9px] font-bold leading-none text-slate-800">{s.value}</p>
                    <p className="truncate text-[5.5px] leading-tight text-slate-400">{s.label}</p>
                    <p className="text-[5.5px] font-medium text-emerald-600">{s.delta}</p>
                  </div>
                ))}
              </div>

              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                {/* Indicadores clave */}
                <div className="rounded-md border border-slate-100 bg-white p-1.5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <p className="text-[6.5px] font-semibold text-slate-700">Indicadores Clave</p>
                    <p className="text-[5.5px] text-slate-300">Últimos 30 días</p>
                  </div>
                  <div className="mt-1 grid grid-cols-2 gap-x-1 gap-y-0.5">
                    {INDICATORS.map((i) => (
                      <div key={i.label}>
                        <p className="text-[7.5px] font-bold leading-none text-slate-800">{i.value}</p>
                        <p className="truncate text-[5px] leading-tight text-slate-400">{i.label}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Distribución del personal */}
                <div className="rounded-md border border-slate-100 bg-white p-1.5 shadow-sm">
                  <p className="text-[6.5px] font-semibold text-slate-700">Distribución del Personal</p>
                  <div className="mt-1 flex items-center justify-center gap-1.5">
                    <div
                      className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                      style={{
                        background:
                          "conic-gradient(#14b8a6 0 65%, #6366f1 65% 90%, #cbd5e1 90% 100%)",
                      }}
                    >
                      <div className="flex h-4 w-4 items-center justify-center rounded-full bg-white text-[5.5px] font-bold text-slate-800">
                        482
                      </div>
                    </div>
                    <div className="space-y-0.5 text-[5px] leading-tight text-slate-500">
                      <p>
                        <span className="mr-0.5 inline-block h-1 w-1 rounded-full bg-teal-500" />
                        Fijo
                      </p>
                      <p>
                        <span className="mr-0.5 inline-block h-1 w-1 rounded-full bg-indigo-500" />
                        Outsourcing
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                {/* Próximas actividades */}
                <div className="rounded-md border border-slate-100 bg-white p-1.5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <p className="text-[6.5px] font-semibold text-slate-700">Próximas Actividades</p>
                    <span className="flex items-center text-[5.5px] text-slate-300">
                      Ver todas
                      <ChevronRightIcon />
                    </span>
                  </div>
                  <div className="mt-1 space-y-0.5">
                    {ACTIVITIES.map((a) => (
                      <div key={a.label} className="flex items-center justify-between gap-1">
                        <p className="truncate text-[5.5px] leading-tight text-slate-500">
                          <span className="font-medium text-slate-700">{a.date}</span> {a.label}
                        </p>
                        <span className={`shrink-0 text-[5px] font-medium ${a.tagClass}`}>{a.tag}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Acceso rápido */}
                <div className="rounded-md border border-slate-100 bg-white p-1.5 shadow-sm">
                  <p className="text-[6.5px] font-semibold text-slate-700">Acceso Rápido</p>
                  <div className="mt-1 grid grid-cols-2 gap-x-1 gap-y-0.5">
                    {QUICK_ACCESS.map((q) => (
                      <p key={q} className="truncate text-[5px] leading-tight text-slate-500">
                        <span className="mr-0.5 inline-block h-1 w-1 rounded-full bg-teal-500" />
                        {q}
                      </p>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-1.5 flex items-center gap-1.5 rounded-md bg-slate-900 px-2 py-1">
                <span aria-hidden="true" className="text-[9px]">
                  🤝
                </span>
                <p className="text-[6px] font-medium text-white">
                  Tu aliado estratégico en la gestión del talento
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="relative mr-16 h-4 rounded-b-xl bg-gradient-to-b from-slate-700 to-slate-800 shadow-lg" />
      <div className="mx-auto h-1.5 w-28 rounded-b-md bg-slate-400/60" />

      {/* ===== Teléfono ===== */}
      <div className="absolute bottom-0 right-0 hidden w-28 overflow-hidden rounded-[1.1rem] border-[5px] border-slate-800 bg-white shadow-2xl sm:block">
        <div className="flex items-center justify-between bg-slate-900 px-2 py-1.5">
          <span className="text-[7px] font-bold text-white">PeopleOn</span>
          <span className="space-y-0.5">
            <span className="block h-[1.5px] w-2.5 rounded bg-slate-400" />
            <span className="block h-[1.5px] w-2.5 rounded bg-slate-400" />
          </span>
        </div>
        <div className="px-2 py-1.5">
          <p className="text-[7px] font-bold text-slate-800">¡Hola, José Manuel!</p>
          <p className="text-[5px] text-slate-400">Resumen de tu gestión</p>

          <div className="mt-1 grid grid-cols-2 gap-1">
            {STAT_CARDS.map((s) => (
              <div key={s.label} className="rounded border border-slate-100 p-1">
                <span className={`inline-block h-1.5 w-1.5 rounded-full ${s.dot}`} />
                <p className="text-[7px] font-bold leading-none text-slate-800">{s.value}</p>
                <p className="truncate text-[4.5px] leading-tight text-slate-400">{s.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-1 rounded border border-slate-100 p-1">
            <div className="flex items-center justify-between">
              <p className="text-[5.5px] font-semibold text-slate-700">Próximas Actividades</p>
              <span className="text-[5px] text-slate-300">Ver todas</span>
            </div>
            {ACTIVITIES.map((a) => (
              <p key={a.label} className="mt-0.5 truncate text-[4.5px] leading-tight text-slate-500">
                <span className="font-medium text-slate-700">{a.date}</span> {a.label}
              </p>
            ))}
          </div>

          <div className="mt-1 flex items-center justify-around rounded bg-slate-50 py-1 text-[4.5px] text-slate-500">
            <span className="font-medium text-indigo-600">Inicio</span>
            <span>Reportes</span>
            <span>Perfil</span>
          </div>
        </div>
      </div>
    </div>
  );
}
