// Set de íconos lineales (estilo outline, 24x24, stroke) para las tarjetas
// de módulos de la landing pública ("Todas las áreas de gestión humana").
// Mismo criterio que src/app/app/icons.tsx: dibujados a mano en SVG, sin
// agregar ninguna librería de íconos nueva al proyecto.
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

export function RecruitmentIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="9" cy="8" r="3" />
      <path d="M3.5 19c0-3 2.5-5.5 5.5-5.5s5.5 2.5 5.5 5.5" />
      <circle cx="18" cy="17" r="3.25" />
      <path d="M16.5 17l1 1 2-2.2" />
    </svg>
  );
}

export function OnboardingIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h8" />
      <path d="M14 3v18" />
      <path d="M17 9l4 3-4 3" />
      <path d="M21 12h-8" />
    </svg>
  );
}

export function OrgChartIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="4.5" r="2" />
      <circle cx="5.5" cy="18" r="2" />
      <circle cx="18.5" cy="18" r="2" />
      <path d="M12 6.5v4M12 10.5H5.5M12 10.5h6.5M5.5 10.5v5.5M18.5 10.5v5.5" />
    </svg>
  );
}

export function EmployeesIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="8.5" cy="8" r="3" />
      <circle cx="16" cy="9" r="2.5" />
      <path d="M3 20c0-3 2.5-5.5 5.5-5.5s5.5 2.5 5.5 5.5" />
      <path d="M15 14c2.2 0 4.5 1.8 4.5 5" />
    </svg>
  );
}

export function OffboardingIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M9 3H5a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h4" />
      <path d="M16 17l4-4-4-4" />
      <path d="M20 13H9" />
    </svg>
  );
}

export function PayrollIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="2.5" y="6" width="19" height="12" rx="2" />
      <circle cx="12" cy="12" r="2.5" />
      <path d="M5.5 9h.01M18.5 15h.01" />
    </svg>
  );
}

export function BenefitsIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="3.5" y="9" width="17" height="11" rx="1" />
      <path d="M3.5 13h17" />
      <path d="M12 9v11" />
      <path d="M12 9c-1.5-3-5-3.2-5-1 0 1.3 1.8 1 5 1zM12 9c1.5-3 5-3.2 5-1 0 1.3-1.8 1-5 1z" />
    </svg>
  );
}

export function AttendanceIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </svg>
  );
}

export function LeaveIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="3.5" y="5" width="17" height="16" rx="2" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
      <path d="M9 15.5l2 2 4-4.5" />
    </svg>
  );
}

export function PerformanceIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5l1.4 2.9 3.2.5-2.3 2.2.5 3.2-2.8-1.5-2.8 1.5.5-3.2-2.3-2.2 3.2-.5 1.4-2.9z" />
    </svg>
  );
}

export function TrainingIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M3 5.5c2.2-.9 4.6-.9 6.8 0 .6.25 1.2.6 1.2 1.2v12c-2.4-1.1-5.3-1.1-8 0V5.5z" />
      <path d="M21 5.5c-2.2-.9-4.6-.9-6.8 0-.6.25-1.2.6-1.2 1.2v12c2.4-1.1 5.3-1.1 8 0V5.5z" />
    </svg>
  );
}

export function CommunicationIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M4 5h16a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H9l-4.5 3.5V16H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" />
      <path d="M8 9.5h8M8 12.5h5" />
    </svg>
  );
}

export function SurveysIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="5" y="3.5" width="14" height="18" rx="2" />
      <path d="M9 3.5V3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v.5" />
      <path d="M8.5 12l1.8 1.8L14 10" />
      <path d="M8.5 17h7" />
    </svg>
  );
}

export function AnalyticsIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M4 20V10M10 20V4M16 20v7M20 20v-4" />
    </svg>
  );
}

export function DocumentsIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M3 7a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7z" />
    </svg>
  );
}

export function ClientPortalIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3c2.5 2.5 2.5 15.5 0 18M12 3c-2.5 2.5-2.5 15.5 0 18" />
    </svg>
  );
}

export function BillingIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="2.5" y="5.5" width="19" height="13" rx="2" />
      <path d="M2.5 9.5h19" />
      <path d="M6 14.5h4" />
    </svg>
  );
}
