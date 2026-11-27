// Set de íconos lineales (estilo outline, 24x24, stroke) usado por el menú
// lateral y el panel de Inicio. Dibujados a mano en SVG -- no se agregó
// ninguna librería de íconos nueva al proyecto (ver nota en
// claude/plan-rediseno-panel-sidebar.md sobre por qué).
import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function base(props: IconProps) {
  return {
    xmlns: "http://www.w3.org/2000/svg",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    ...props,
  };
}

export function HomeIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5.25 9.75V20a1 1 0 0 0 1 1H9.5a1 1 0 0 0 1-1v-4.5a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1V20a1 1 0 0 0 1 1h3.25a1 1 0 0 0 1-1V9.75" />
    </svg>
  );
}

export function UsersIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="9" cy="8" r="3.25" />
      <path d="M2.75 19.5c0-3.038 2.8-5.5 6.25-5.5s6.25 2.462 6.25 5.5" />
      <path d="M15.5 5.1a3.25 3.25 0 0 1 0 6.3" />
      <path d="M17.25 14.3c2.4.46 4 2.26 4 5.2" />
    </svg>
  );
}

export function WalletIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="2.75" y="6" width="18.5" height="13" rx="2" />
      <path d="M2.75 10.25h18.5" />
      <path d="M16.5 14.5h2.25" />
      <path d="M6.5 6 10 3h4.5" />
    </svg>
  );
}

export function GraduationCapIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M12 4 2.5 8.75 12 13.5l9.5-4.75Z" />
      <path d="M6.5 11v5c0 1.4 2.46 2.75 5.5 2.75s5.5-1.35 5.5-2.75v-5" />
      <path d="M21 9.25v6" />
    </svg>
  );
}

export function TargetIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="8.25" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="0.75" fill="currentColor" />
    </svg>
  );
}

export function MegaphoneIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M3 11v2a1.5 1.5 0 0 0 1.5 1.5H6l1 5h2l-.7-5h1.2L18 18V6l-8.5 3.5H4.5A1.5 1.5 0 0 0 3 11Z" />
      <path d="M20 9.5v5" />
    </svg>
  );
}

export function HandshakeIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M2.75 11.5 7 7.25l4 1.5 2.3-2.3a2 2 0 0 1 2.83 0l1.37 1.37" />
      <path d="M2.75 11.5v4a1 1 0 0 0 1 1h.75" />
      <path d="M21.25 11.5v4a1 1 0 0 1-1 1h-1.1" />
      <path d="M7 15.25l2.2 2.2a1.8 1.8 0 0 0 2.55 0l.5-.5" />
      <path d="M11 13l2 2a1.6 1.6 0 0 0 2.26 0 1.6 1.6 0 0 0 0-2.26L13 10.5" />
      <path d="M21.25 11.5 17 7.25l-1.7 1.7" />
    </svg>
  );
}

export function ChartBarIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M4 20V11" />
      <path d="M10 20V4" />
      <path d="M16 20v-7" />
      <path d="M20.25 20H3.75" />
    </svg>
  );
}

export function CogIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 13.5a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V19a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1.08-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H4a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 5.6 8.6a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H10a1.65 1.65 0 0 0 1-1.51V2a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V8.6c.33.64.9 1.1 1.51 1.09H22a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
    </svg>
  );
}

export function ChevronRightIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

export function BellIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M5.5 9.5a6.5 6.5 0 1 1 13 0c0 4.2 1.4 5.8 1.9 6.5H3.6c.5-.7 1.9-2.3 1.9-6.5Z" />
      <path d="M10 19a2 2 0 0 0 4 0" />
    </svg>
  );
}

export function LogoutIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4H18a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-7.5A1.5 1.5 0 0 1 9 18.5V17" />
      <path d="M3 12h11.5" />
      <path d="m10.5 8 4 4-4 4" />
    </svg>
  );
}

export function MenuIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M3.5 6.5h17" />
      <path d="M3.5 12h17" />
      <path d="M3.5 17.5h17" />
    </svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="m5 5 14 14" />
      <path d="m19 5-14 14" />
    </svg>
  );
}

export function ShieldIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M12 3.25 5 6v5.25c0 4.6 3 7.9 7 9.5 4-1.6 7-4.9 7-9.5V6Z" />
      <path d="m9.25 12 2 2 3.5-3.75" />
    </svg>
  );
}

export function BuildingIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="4" y="3.5" width="11" height="17" rx="1" />
      <path d="M15 8.5h4.25a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1H15" />
      <path d="M7.5 7.5h.01M7.5 11h.01M7.5 14.5h.01M11 7.5h.01M11 11h.01M11 14.5h.01" />
    </svg>
  );
}
