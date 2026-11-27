"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BellIcon } from "./icons";

export type NotificationItem = {
  id: string;
  title: string;
  subtitle?: string;
  href: string;
  // action: algo que requiere que la persona haga una decisión (aprobar,
  // firmar, revisar). warning: un vencimiento o alerta de cuenta. info:
  // puramente informativo (una decisión que ya se tomó, por ejemplo).
  tone: "action" | "warning" | "info";
};

const TONE_DOT: Record<NotificationItem["tone"], string> = {
  action: "bg-indigo-500",
  warning: "bg-amber-500",
  info: "bg-sky-500",
};

export default function NotificationsBell({ items }: { items: NotificationItem[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="relative hidden h-9 w-9 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 sm:flex"
        aria-label="Notificaciones"
        aria-expanded={open}
      >
        <BellIcon className="h-5 w-5" />
        {items.length > 0 && (
          <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold leading-none text-white">
            {items.length > 9 ? "9+" : items.length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-30 mt-2 w-80 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
          <div className="border-b border-gray-100 px-4 py-2.5">
            <p className="text-sm font-semibold text-gray-900">Notificaciones</p>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {items.length === 0 ? (
              <p className="px-4 py-6 text-center text-sm text-gray-400">
                No tienes notificaciones pendientes.
              </p>
            ) : (
              items.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="flex items-start gap-2.5 border-b border-gray-50 px-4 py-3 text-left hover:bg-gray-50"
                >
                  <span
                    aria-hidden="true"
                    className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${TONE_DOT[item.tone]}`}
                  />
                  <span>
                    <span className="block text-sm leading-snug text-gray-800">{item.title}</span>
                    {item.subtitle && (
                      <span className="mt-0.5 block text-xs text-gray-400">{item.subtitle}</span>
                    )}
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
