"use client";

import { useState } from "react";

export default function DownloadResumeButton({
  candidateId,
  label = "Descargar CV",
}: {
  candidateId: string;
  label?: string;
}) {
  const [loading, setLoading] = useState(false);
  const [viewing, setViewing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDownload() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/candidatos/${candidateId}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? `No se pudo descargar (HTTP ${res.status})`);
      }
      const fileRes = await fetch(data.url);
      if (!fileRes.ok) {
        throw new Error("No se pudo descargar el archivo");
      }
      const blob = await fileRes.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = data.fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo descargar");
    } finally {
      setLoading(false);
    }
  }

  async function handleView() {
    setViewing(true);
    setError(null);
    try {
      const res = await fetch(`/api/candidatos/${candidateId}?mode=inline`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? `No se pudo abrir (HTTP ${res.status})`);
      }
      window.open(data.url, "_blank", "noopener,noreferrer");
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo abrir");
    } finally {
      setViewing(false);
    }
  }

  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={handleView}
        disabled={viewing}
        className="rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
      >
        {viewing ? "Abriendo..." : "Ver en línea"}
      </button>
      <button
        type="button"
        onClick={handleDownload}
        disabled={loading}
        className="rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
      >
        {loading ? "Descargando..." : label}
      </button>
      {error && <span className="text-xs text-red-600">{error}</span>}
    </span>
  );
}
