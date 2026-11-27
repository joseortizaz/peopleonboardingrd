"use client";

import { useState } from "react";

const TYPE_LABELS: Record<string, string> = {
  enlace: "Enlace",
  archivo: "Archivo(s)",
  lectura: "Lectura en pantalla",
  evaluacion: "Evaluación (autocorregible)",
};

export default function LessonForm({
  action,
  fixedType,
  defaultValues,
  submitLabel = "Guardar",
}: {
  action: (formData: FormData) => void;
  fixedType?: string;
  defaultValues?: {
    title?: string;
    content_url?: string | null;
    content_text?: string | null;
    quiz_passing_pct?: number;
    quiz_max_attempts?: number | null;
  };
  submitLabel?: string;
}) {
  const [type, setType] = useState(fixedType ?? "enlace");

  return (
    <form action={action} className="space-y-2">
      {!fixedType && (
        <div>
          <label className="block text-xs text-gray-500">Tipo de lección</label>
          <select
            name="type"
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="mt-1 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
          >
            {Object.entries(TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label className="block text-xs text-gray-500">Título</label>
        <input
          name="title"
          type="text"
          required
          defaultValue={defaultValues?.title}
          placeholder="Ej. Introducción al módulo"
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
      </div>

      {type === "enlace" && (
        <div>
          <label className="block text-xs text-gray-500">Enlace</label>
          <input
            name="content_url"
            type="url"
            placeholder="https://..."
            defaultValue={defaultValues?.content_url ?? ""}
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
        </div>
      )}

      {type === "lectura" && (
        <div>
          <label className="block text-xs text-gray-500">Contenido de lectura</label>
          <textarea
            name="content_text"
            rows={6}
            defaultValue={defaultValues?.content_text ?? ""}
            placeholder="Texto que verá el empleado directamente en pantalla"
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
        </div>
      )}

      {type === "archivo" && !fixedType && (
        <p className="text-xs text-gray-400">
          Después de crear la lección podrás subir uno o varios archivos.
        </p>
      )}

      {type === "evaluacion" && (
        <div className="flex flex-wrap gap-3">
          <div>
            <label className="block text-xs text-gray-500">% mínimo para aprobar</label>
            <input
              name="quiz_passing_pct"
              type="number"
              min={1}
              max={100}
              defaultValue={defaultValues?.quiz_passing_pct ?? 70}
              className="mt-1 w-24 rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500">Intentos máximos (vacío = sin límite)</label>
            <input
              name="quiz_max_attempts"
              type="number"
              min={1}
              defaultValue={defaultValues?.quiz_max_attempts ?? ""}
              className="mt-1 w-40 rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
      )}

      <button
        type="submit"
        className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
      >
        {submitLabel}
      </button>
    </form>
  );
}
