"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { MemberRole } from "@/lib/supabase/tenant";
import { buildGroups } from "@/lib/navConfig";
import { SearchIcon } from "./icons";

// Buscador rápido de módulos: no busca empleados ni procesos (eso
// requeriría consultas a la base de datos en cada tecla, fuera del
// alcance de este rediseño del shell) -- solo filtra, en el cliente, la
// misma lista de módulos/pantallas que ya están en el menú lateral de
// este usuario, para saltar rápido a uno sin tener que abrir el grupo
// correspondiente.
export function QuickSearch({
  isManager,
  myRole,
}: {
  isManager: boolean;
  myRole: MemberRole | null;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const items = useMemo(() => {
    if (!isManager) return [];
    return buildGroups(myRole).flatMap((group) =>
      group.links.map((link) => ({ ...link, groupLabel: group.label }))
    );
  }, [isManager, myRole]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return items
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) || item.groupLabel.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [items, query]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!isManager) return null;

  return (
    <div ref={containerRef} className="relative w-full max-w-md">
      <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2">
        <SearchIcon className="h-4 w-4 shrink-0 text-gray-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Buscar módulo..."
          className="w-full bg-transparent text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none"
        />
      </div>

      {open && query.trim().length > 0 && (
        <div className="absolute left-0 right-0 top-full z-30 mt-1 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg">
          {results.length === 0 ? (
            <p className="px-3.5 py-3 text-sm text-gray-500">Sin resultados para &quot;{query}&quot;.</p>
          ) : (
            results.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => {
                  setQuery("");
                  setOpen(false);
                }}
                className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
              >
                <span className="font-medium text-gray-900">{item.label}</span>
                <span className="text-xs text-gray-400">{item.groupLabel}</span>
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}
