"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { MemberRole } from "@/lib/supabase/tenant";
import { HomeIcon, MegaphoneIcon, HandshakeIcon, ChevronRightIcon, ShieldIcon, CogIcon, MenuIcon, CloseIcon } from "./icons";
import { buildGroups, type NavGroupDef } from "@/lib/navConfig";

// Clases escritas de forma literal (no interpoladas) a propósito, para que
// el escaneo de contenido de Tailwind las incluya en el CSS final.
const COLOR_STYLES: Record<import("@/lib/navConfig").SidebarColor, { chip: string; flyoutHover: string }> = {
  indigo: { chip: "bg-indigo-500/20 text-indigo-300", flyoutHover: "hover:bg-indigo-50 hover:text-indigo-700" },
  emerald: { chip: "bg-emerald-500/20 text-emerald-300", flyoutHover: "hover:bg-emerald-50 hover:text-emerald-700" },
  rose: { chip: "bg-rose-500/20 text-rose-300", flyoutHover: "hover:bg-rose-50 hover:text-rose-700" },
  pink: { chip: "bg-pink-500/20 text-pink-300", flyoutHover: "hover:bg-pink-50 hover:text-pink-700" },
  sky: { chip: "bg-sky-500/20 text-sky-300", flyoutHover: "hover:bg-sky-50 hover:text-sky-700" },
  teal: { chip: "bg-teal-500/20 text-teal-300", flyoutHover: "hover:bg-teal-50 hover:text-teal-700" },
  orange: { chip: "bg-orange-500/20 text-orange-300", flyoutHover: "hover:bg-orange-50 hover:text-orange-700" },
  amber: { chip: "bg-amber-500/20 text-amber-300", flyoutHover: "hover:bg-amber-50 hover:text-amber-700" },
} as const;

function GroupItem({
  group,
  openKey,
  setOpenKey,
  pathname,
  onNavigate,
}: {
  group: NavGroupDef;
  openKey: string | null;
  setOpenKey: (key: string | null) => void;
  pathname: string;
  onNavigate?: () => void;
}) {
  const styles = COLOR_STYLES[group.color];
  const isOpen = openKey === group.key;
  const isActive = group.links.some((l) => pathname.startsWith(l.href));
  const Icon = group.icon;
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  // El menú lateral puede necesitar scroll vertical (overflow-y-auto en el
  // <nav>), y eso obliga al navegador a recortar también el eje horizontal
  // -- un submenú posicionado con "absolute" quedaba invisible y sin poder
  // hacer clic. Para escaparle a ese recorte, el submenú se dibuja con
  // "position: fixed" y coordenadas calculadas en píxeles, a través de un
  // portal directo a <body> (así no es descendiente del contenedor con
  // scroll). En móvil (ancho de pantalla < 1024px) no se usa portal: el
  // submenú se dibuja en el flujo normal, como acordeón debajo del grupo.
  const [mounted, setMounted] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(null);

  useEffect(() => setMounted(true), []);

  function measureIfDesktop() {
    if (typeof window !== "undefined" && window.innerWidth >= 1024 && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setCoords({ top: rect.top, left: rect.right + 8 });
    } else {
      setCoords(null);
    }
  }

  function openNow() {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    measureIfDesktop();
    setOpenKey(group.key);
  }
  function closeSoon() {
    closeTimer.current = setTimeout(() => setOpenKey(null), 150);
  }

  function linkList() {
    return group.links.map((link) => (
      <Link
        key={link.href}
        href={link.href}
        onClick={() => {
          setOpenKey(null);
          onNavigate?.();
        }}
        className={`block px-3.5 py-2 text-sm text-gray-700 ${styles.flyoutHover}`}
      >
        {link.label}
      </Link>
    ));
  }

  const useFixedFlyout = isOpen && mounted && coords !== null;

  return (
    <div
      className="relative"
      onMouseEnter={openNow}
      onMouseLeave={closeSoon}
    >
      <button
        ref={buttonRef}
        type="button"
        onClick={() => {
          if (!isOpen) measureIfDesktop();
          setOpenKey(isOpen ? null : group.key);
        }}
        className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white/85 transition-colors hover:bg-white/5 ${
          isActive ? "bg-white/10 text-white" : ""
        }`}
      >
        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${styles.chip}`}>
          <Icon className="h-5 w-5" />
        </span>
        <span className="flex-1 text-left">{group.label}</span>
        <ChevronRightIcon
          className={`h-4 w-4 shrink-0 text-white/40 transition-transform ${isOpen ? "rotate-90" : ""}`}
        />
      </button>

      {isOpen && !useFixedFlyout && (
        <div
          data-sidebar-flyout="true"
          className="relative z-30 mt-1 w-full rounded-xl border border-gray-200 bg-white py-1.5 shadow-xl"
          onMouseEnter={openNow}
          onMouseLeave={closeSoon}
        >
          {linkList()}
        </div>
      )}

      {useFixedFlyout &&
        createPortal(
          <div
            data-sidebar-flyout="true"
            className="z-30 w-60 rounded-xl border border-gray-200 bg-white py-1.5 shadow-xl"
            style={{ position: "fixed", top: coords.top, left: coords.left }}
            onMouseEnter={openNow}
            onMouseLeave={closeSoon}
          >
            {linkList()}
          </div>,
          document.body
        )}
    </div>
  );
}

function PlainItem({
  href,
  label,
  icon: Icon,
  pathname,
  onNavigate,
}: {
  href: string;
  label: string;
  icon: (props: { className?: string }) => React.ReactElement;
  pathname: string;
  onNavigate?: () => void;
}) {
  const isActive = pathname === href || (href !== "/app" && pathname.startsWith(href));
  return (
    <Link
      href={href}
      onClick={() => onNavigate?.()}
      className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white/85 transition-colors hover:bg-white/5 ${
        isActive ? "bg-white/10 text-white" : ""
      }`}
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white/70">
        <Icon className="h-5 w-5" />
      </span>
      <span>{label}</span>
    </Link>
  );
}

function SidebarContent({
  isManager,
  isPureSuperAdmin,
  isSuperAdmin,
  myRole,
  onNavigate,
}: {
  isManager: boolean;
  isPureSuperAdmin: boolean;
  isSuperAdmin: boolean;
  myRole: MemberRole | null;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const [openKey, setOpenKey] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Element | null;
      // Los submenús de escritorio se dibujan vía un portal directo a
      // <body> (ver GroupItem) para no quedar recortados por el scroll del
      // menú -- por eso no son descendientes de containerRef, y hay que
      // excluirlos explícitamente aquí o un clic DENTRO del submenú se
      // trataría como "afuera" y lo cerraría antes de poder navegar.
      if (target?.closest?.('[data-sidebar-flyout="true"]')) return;
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpenKey(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const showFallbackComms = !!myRole && myRole !== "client" && !isManager && !isPureSuperAdmin;
  const groups = isManager ? buildGroups(myRole) : [];

  return (
    <div ref={containerRef} className="flex h-full flex-col">
      <div className="px-4 pb-5 pt-1">
        <Link href="/app" className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-500/20">
            <svg viewBox="0 0 24 24" className="h-6 w-6 text-teal-300" fill="currentColor" aria-hidden="true">
              <circle cx="12" cy="8" r="3.4" />
              <path d="M12 12.5c-4 0-7.25 2.6-7.25 6.1V20h14.5v-1.4c0-3.5-3.25-6.1-7.25-6.1Z" />
            </svg>
          </span>
          <span>
            <span className="block text-sm font-semibold leading-tight text-white">
              People Onboarding RD
            </span>
            <span className="block text-xs leading-tight text-white/50">
              Gestión Humana &amp; Outsourcing
            </span>
          </span>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-3">
        <PlainItem href="/app" label="Inicio" icon={HomeIcon} pathname={pathname} onNavigate={onNavigate} />

        {isSuperAdmin && (
          <PlainItem href="/app/superadmin" label="Super Admin" icon={ShieldIcon} pathname={pathname} onNavigate={onNavigate} />
        )}

        {groups.length > 0 && <div className="my-2 h-px bg-white/10" aria-hidden="true" />}

        {groups.map((group) => (
          <GroupItem key={group.key} group={group} openKey={openKey} setOpenKey={setOpenKey} pathname={pathname} onNavigate={onNavigate} />
        ))}

        {showFallbackComms && (
          <>
            <PlainItem href="/app/comunicacion" label="Comunicación" icon={MegaphoneIcon} pathname={pathname} onNavigate={onNavigate} />
            <PlainItem href="/app/encuestas" label="Encuestas" icon={MegaphoneIcon} pathname={pathname} onNavigate={onNavigate} />
          </>
        )}

        {!isPureSuperAdmin &&
          (myRole === "client" ? (
            <PlainItem href="/app/portal-cliente" label="Portal del cliente" icon={HandshakeIcon} pathname={pathname} onNavigate={onNavigate} />
          ) : (
            !isManager && <PlainItem href="/app/mi-espacio" label="Mi espacio" icon={HomeIcon} pathname={pathname} onNavigate={onNavigate} />
          ))}

        <PlainItem href="/app/seguridad" label="Seguridad" icon={CogIcon} pathname={pathname} onNavigate={onNavigate} />
      </nav>

      <div className="m-3 rounded-xl bg-gradient-to-br from-teal-600/30 to-indigo-600/20 p-4">
        <p className="flex items-center gap-2 text-sm font-medium text-white">
          <HandshakeIcon className="h-5 w-5 text-teal-300" />
          Tu aliado estratégico
        </p>
        <p className="mt-1 text-xs leading-snug text-white/60">
          en la gestión del talento y el outsourcing de RR.HH.
        </p>
      </div>
    </div>
  );
}

export function Sidebar({
  isManager,
  isPureSuperAdmin,
  isSuperAdmin,
  myRole,
}: {
  isManager: boolean;
  isPureSuperAdmin: boolean;
  isSuperAdmin: boolean;
  myRole: MemberRole | null;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Escritorio: barra lateral fija */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 bg-[#0B1437] lg:block">
        <SidebarContent
          isManager={isManager}
          isPureSuperAdmin={isPureSuperAdmin}
          isSuperAdmin={isSuperAdmin}
          myRole={myRole}
        />
      </aside>

      {/* Móvil: botón de menú + overlay deslizable */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        className="fixed left-4 top-3 z-40 flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-700 shadow-sm lg:hidden"
        aria-label="Abrir menú"
      >
        <MenuIcon className="h-5 w-5" />
      </button>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="absolute left-0 top-0 h-full w-72 bg-[#0B1437] shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg text-white/70 hover:bg-white/10"
              aria-label="Cerrar menú"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
            <SidebarContent
              isManager={isManager}
              isPureSuperAdmin={isPureSuperAdmin}
              isSuperAdmin={isSuperAdmin}
              myRole={myRole}
              onNavigate={() => setMobileOpen(false)}
            />
          </aside>
        </div>
      )}
    </>
  );
}
