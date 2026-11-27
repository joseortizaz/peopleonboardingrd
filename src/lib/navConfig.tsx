// Configuración compartida del menú lateral: los mismos grupos y enlaces se
// usan tanto para dibujar el menú (Sidebar.tsx) como para el buscador rápido
// de módulos de la barra superior (QuickSearch.tsx) -- un solo lugar para
// agregar o renombrar un módulo.
import type { MemberRole } from "@/lib/supabase/tenant";
import {
  UsersIcon,
  WalletIcon,
  GraduationCapIcon,
  TargetIcon,
  MegaphoneIcon,
  HandshakeIcon,
  ChartBarIcon,
  CogIcon,
} from "@/app/app/icons";

export type NavLinkItem = { href: string; label: string };
export type SidebarColor =
  | "indigo"
  | "emerald"
  | "rose"
  | "pink"
  | "sky"
  | "teal"
  | "orange"
  | "amber";
export type NavGroupDef = {
  key: string;
  label: string;
  color: SidebarColor;
  icon: (props: { className?: string }) => React.ReactElement;
  links: NavLinkItem[];
};

// Agrupación adoptada de la referencia visual que compartió el usuario
// (Gestión de Personal, Nómina y Beneficios, Desarrollo y Capacitación,
// Desempeño, Outsourcing, Reportes y Analítica, Configuración). Se agregó
// "Comunicación" como un octavo grupo adicional -- no estaba en la imagen
// de referencia, pero la app ya tenía esas dos pantallas (tablón de
// anuncios y encuestas de clima) y no encajaban limpiamente en ninguno de
// los 7 grupos de la imagen.
const GROUPS: NavGroupDef[] = [
  {
    key: "personas",
    label: "Gestión de Personal",
    color: "indigo",
    icon: UsersIcon,
    links: [
      { href: "/app/organizacion", label: "Estructura organizacional" },
      { href: "/app/ats", label: "Reclutamiento" },
      { href: "/app/empleados", label: "Empleados" },
      { href: "/app/incorporacion", label: "Incorporación" },
      { href: "/app/bajas", label: "Bajas" },
    ],
  },
  {
    key: "nomina",
    label: "Nómina y Beneficios",
    color: "emerald",
    icon: WalletIcon,
    links: [
      { href: "/app/nomina", label: "Nómina" },
      { href: "/app/beneficios", label: "Beneficios" },
      { href: "/app/asistencia", label: "Asistencia" },
      { href: "/app/permisos", label: "Permisos" },
    ],
  },
  {
    key: "desarrollo",
    label: "Desarrollo y Capacitación",
    color: "rose",
    icon: GraduationCapIcon,
    links: [
      { href: "/app/capacitacion", label: "Capacitación" },
      { href: "/app/desarrollo", label: "Planes de desarrollo" },
    ],
  },
  {
    key: "desempeno",
    label: "Desempeño",
    color: "pink",
    icon: TargetIcon,
    links: [{ href: "/app/evaluaciones", label: "Evaluaciones" }],
  },
  {
    key: "comunicacion",
    label: "Comunicación",
    color: "sky",
    icon: MegaphoneIcon,
    links: [
      { href: "/app/comunicacion", label: "Comunicación" },
      { href: "/app/encuestas", label: "Encuestas" },
    ],
  },
];

function outsourcingGroup(showFacturacion: boolean): NavGroupDef {
  return {
    key: "outsourcing",
    label: "Outsourcing",
    color: "teal",
    icon: HandshakeIcon,
    links: [
      { href: "/app/portal-cliente/gestionar", label: "Portal del cliente" },
      ...(showFacturacion ? [{ href: "/app/facturacion", label: "Facturación" }] : []),
    ],
  };
}

const REPORTES_GROUP: NavGroupDef = {
  key: "reportes",
  label: "Reportes y Analítica",
  color: "orange",
  icon: ChartBarIcon,
  links: [
    { href: "/app/analytics", label: "People Analytics" },
    { href: "/app/actividad", label: "Registro de actividad" },
    { href: "/app/auditoria", label: "Auditoría" },
  ],
};

const CONFIG_GROUP: NavGroupDef = {
  key: "configuracion",
  label: "Configuración",
  color: "amber",
  icon: CogIcon,
  links: [
    { href: "/app/documentos", label: "Documentos" },
    { href: "/app/seguridad", label: "Seguridad" },
  ],
};


export function buildGroups(myRole: MemberRole | null): NavGroupDef[] {
  return [...GROUPS, outsourcingGroup(myRole === "account_admin"), REPORTES_GROUP, CONFIG_GROUP];
}
