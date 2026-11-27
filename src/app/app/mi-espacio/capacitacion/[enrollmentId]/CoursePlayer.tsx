"use client";

import { useState } from "react";
import { getVideoEmbedUrl } from "@/lib/video";
import { sanitizeLessonHtml } from "@/lib/sanitizeLessonHtml";
import { markLessonViewed, submitQuizAttempt } from "../../../capacitacion/actions";
import DownloadMaterialButton from "../../../capacitacion/DownloadMaterialButton";

type LessonFile = { id: string; title: string; file_name: string; file_size: number | null };
type QuizOption = { id: string; option_text: string; order_index: number };
type QuizQuestion = {
  id: string;
  question_text: string;
  question_type: string;
  order_index: number;
  options: QuizOption[];
};
type LessonAttempt = { score_pct: number; passed: boolean; attempted_at: string };
export type PlayerLesson = {
  id: string;
  order_index: number;
  type: string;
  title: string;
  content_url: string | null;
  content_text: string | null;
  quiz_passing_pct: number;
  quiz_max_attempts: number | null;
  files: LessonFile[];
  questions: QuizQuestion[];
  completed: boolean;
  attempts: LessonAttempt[];
};

const TYPE_LABELS: Record<string, string> = {
  enlace: "Enlace",
  archivo: "Archivo(s)",
  lectura: "Lectura",
  evaluacion: "Evaluación",
};

const fileSizeFmt = (bytes: number | null) => {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export default function CoursePlayer({
  enrollmentId,
  revalidateTo,
  lessons,
}: {
  enrollmentId: string;
  revalidateTo: string;
  lessons: PlayerLesson[];
}) {
  const firstPending = lessons.find((l) => !l.completed);
  const [activeId, setActiveId] = useState(firstPending?.id ?? lessons[0]?.id ?? null);
  const active = lessons.find((l) => l.id === activeId) ?? lessons[0] ?? null;

  if (!active) {
    return (
      <p className="rounded-xl border border-dashed border-gray-300 px-4 py-6 text-center text-sm text-gray-500">
        Este curso todavía no tiene lecciones cargadas.
      </p>
    );
  }

  const embedUrl = active.content_url ? getVideoEmbedUrl(active.content_url) : null;
  const markViewed = markLessonViewed.bind(null, enrollmentId, active.id, revalidateTo);
  const submitQuiz = submitQuizAttempt.bind(null, enrollmentId, active.id, revalidateTo);
  const lastAttempt = active.attempts[0] ?? null;
  const attemptsUsed = active.attempts.length;
  const attemptsLeft =
    active.quiz_max_attempts !== null ? Math.max(active.quiz_max_attempts - attemptsUsed, 0) : null;
  const canAttempt = !active.completed && (attemptsLeft === null || attemptsLeft > 0);

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-[220px_1fr]">
      <div className="rounded-xl border border-gray-200 bg-white p-2 shadow-sm">
        <ul className="space-y-1">
          {lessons.map((l, idx) => (
            <li key={l.id}>
              <button
                type="button"
                onClick={() => setActiveId(l.id)}
                className={`flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-xs ${
                  l.id === active.id ? "bg-gray-900 text-white" : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] ${
                    l.completed
                      ? "bg-emerald-500 text-white"
                      : l.id === active.id
                        ? "bg-white/20 text-white"
                        : "bg-gray-200 text-gray-600"
                  }`}
                >
                  {l.completed ? "✓" : idx + 1}
                </span>
                <span className="flex-1 truncate">{l.title}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
            {TYPE_LABELS[active.type] ?? active.type}
          </span>
          <h2 className="text-sm font-semibold text-gray-900">{active.title}</h2>
          {active.completed && (
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">
              Completada
            </span>
          )}
        </div>

        {active.type === "enlace" && (
          <div className="mt-4">
            {embedUrl ? (
              <div className="aspect-video max-w-md overflow-hidden rounded-md">
                <iframe
                  src={embedUrl}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : active.content_url ? (
              <a
                href={active.content_url}
                target="_blank"
                rel="noreferrer"
                className="text-sm text-gray-700 hover:underline"
              >
                Abrir enlace ↗
              </a>
            ) : (
              <p className="text-sm text-gray-400">Sin enlace asignado.</p>
            )}
            {!active.completed && (
              <form action={markViewed} className="mt-4">
                <button
                  type="submit"
                  className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
                >
                  Marcar como vista
                </button>
              </form>
            )}
          </div>
        )}

        {active.type === "lectura" && (
          <div className="mt-4">
            {active.content_text ? (
              <div
                className="whitespace-pre-wrap rounded-lg bg-gray-50 p-4 text-sm text-gray-700 [&_li]:ml-5 [&_ol]:list-decimal [&_ul]:list-disc"
                dangerouslySetInnerHTML={{ __html: sanitizeLessonHtml(active.content_text) }}
              />
            ) : (
              <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-700">Sin contenido.</p>
            )}
            {!active.completed && (
              <form action={markViewed} className="mt-4">
                <button
                  type="submit"
                  className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
                >
                  Marcar como vista
                </button>
              </form>
            )}
          </div>
        )}

        {active.type === "archivo" && (
          <div className="mt-4">
            {active.files.length === 0 && <p className="text-sm text-gray-400">Sin archivos.</p>}
            <ul className="space-y-1">
              {active.files.map((f) => (
                <li key={f.id} className="text-sm text-gray-700">
                  {f.title}
                  <span className="text-xs text-gray-400"> · {f.file_name} {fileSizeFmt(f.file_size)} </span>
                  <DownloadMaterialButton materialId={f.id} endpoint="/api/capacitacion/lecciones/materiales" />
                </li>
              ))}
            </ul>
            {!active.completed && (
              <form action={markViewed} className="mt-4">
                <button
                  type="submit"
                  className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
                >
                  Marcar como vista
                </button>
              </form>
            )}
          </div>
        )}

        {active.type === "evaluacion" && (
          <div className="mt-4">
            <p className="text-xs text-gray-500">
              Aprueba con {active.quiz_passing_pct}% o más
              {active.quiz_max_attempts
                ? ` · intentos: ${attemptsUsed}/${active.quiz_max_attempts}`
                : ` · intentos realizados: ${attemptsUsed}`}
            </p>

            {lastAttempt && (
              <p
                className={`mt-2 text-sm font-medium ${
                  lastAttempt.passed ? "text-emerald-700" : "text-red-600"
                }`}
              >
                Último intento: {lastAttempt.score_pct}% — {lastAttempt.passed ? "Aprobado" : "No aprobado"}
              </p>
            )}

            {active.completed ? (
              <p className="mt-3 text-sm text-emerald-700">Ya aprobaste esta evaluación.</p>
            ) : !canAttempt ? (
              <p className="mt-3 text-sm text-red-600">Alcanzaste el límite de intentos para este examen.</p>
            ) : active.questions.length === 0 ? (
              <p className="mt-3 text-sm text-gray-400">Esta evaluación todavía no tiene preguntas.</p>
            ) : (
              <form action={submitQuiz} className="mt-4 space-y-4">
                {active.questions.map((q, qIdx) => (
                  <div key={q.id} className="rounded-md border border-gray-200 p-3">
                    <p className="text-sm font-medium text-gray-900">
                      {qIdx + 1}. {q.question_text}
                    </p>
                    <div className="mt-2 space-y-1">
                      {q.options.map((o) => (
                        <label key={o.id} className="flex items-center gap-2 text-sm text-gray-700">
                          <input
                            type={q.question_type === "opcion_multiple" ? "checkbox" : "radio"}
                            name={`q_${q.id}`}
                            value={o.id}
                          />
                          {o.option_text}
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
                <button
                  type="submit"
                  className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
                >
                  Enviar respuestas
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
