"use client";

import { useEffect, useRef } from "react";

// Editor de texto enriquecido minimalista para lecciones tipo "lectura":
// negrita, cursiva, subrayado y listas, con document.execCommand -- sin
// agregar ninguna librería de edición de texto, mismo criterio que el
// resto de la app (íconos dibujados a mano, sin librería de gráficos,
// reordenar con botones en vez de drag-and-drop). El contenido viaja
// como HTML en un input oculto con el mismo `name` que antes tenía el
// textarea, así que el formulario nativo (action={createLesson/
// updateLesson}) no cambia -- el servidor sanea ese HTML antes de
// guardarlo (ver sanitizeLessonHtml.ts).
const TOOLBAR_ITEMS: { command: string; label: string; icon: string }[] = [
  { command: "bold", label: "Negrita", icon: "N" },
  { command: "italic", label: "Cursiva", icon: "C" },
  { command: "underline", label: "Subrayado", icon: "S" },
  { command: "insertUnorderedList", label: "Viñetas", icon: "•" },
  { command: "insertOrderedList", label: "Lista numerada", icon: "1." },
];

export default function RichTextEditor({
  name,
  defaultValue,
  placeholder,
}: {
  name: string;
  defaultValue?: string | null;
  placeholder?: string;
}) {
  const editorRef = useRef<HTMLDivElement>(null);
  const hiddenRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Solo al montar -- a partir de aquí el contenido lo gobierna el
    // propio contentEditable, no React (es un editor no controlado,
    // igual que un <textarea defaultValue=... /> normal de este mismo
    // formulario).
    if (editorRef.current) {
      editorRef.current.innerHTML = defaultValue ?? "";
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function syncHidden() {
    if (editorRef.current && hiddenRef.current) {
      hiddenRef.current.value = editorRef.current.innerHTML;
    }
  }

  function runCommand(command: string) {
    editorRef.current?.focus();
    document.execCommand(command, false);
    syncHidden();
  }

  return (
    <div>
      <input type="hidden" name={name} ref={hiddenRef} defaultValue={defaultValue ?? ""} />
      <div className="flex flex-wrap gap-1 rounded-t-md border border-b-0 border-gray-300 bg-gray-50 p-1">
        {TOOLBAR_ITEMS.map((item) => (
          <button
            key={item.command}
            type="button"
            title={item.label}
            onMouseDown={(e) => {
              // preventDefault en mousedown (no en click) es lo que evita
              // que el botón robe el foco/la selección de texto antes de
              // que execCommand pueda aplicarse a lo seleccionado.
              e.preventDefault();
              runCommand(item.command);
            }}
            className="min-w-[28px] rounded px-2 py-1 text-xs font-semibold text-gray-700 hover:bg-gray-200"
          >
            {item.icon}
          </button>
        ))}
      </div>
      <div
        ref={editorRef}
        contentEditable
        onInput={syncHidden}
        onBlur={syncHidden}
        suppressContentEditableWarning
        data-placeholder={placeholder}
        className="min-h-[140px] w-full whitespace-pre-wrap rounded-b-md border border-gray-300 px-3 py-2 text-sm focus:outline-none empty:before:text-gray-400 empty:before:content-[attr(data-placeholder)]"
      />
    </div>
  );
}
