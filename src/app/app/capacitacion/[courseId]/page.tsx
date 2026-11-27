import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getCurrentTenant, isManagerRole } from "@/lib/supabase/tenant";
import { getVideoEmbedUrl } from "@/lib/video";
import {
  createLesson,
  updateLesson,
  deleteLesson,
  moveLessonUp,
  moveLessonDown,
  createQuizQuestion,
  deleteQuizQuestion,
  createQuizOption,
  deleteQuizOption,
  updateCourse,
} from "./actions";
import { uploadLessonFile, deleteLessonFile } from "../actions";
import DownloadMaterialButton from "../DownloadMaterialButton";
import LessonForm from "./LessonForm";

const categorySuggestions = [
  "Liderazgo",
  "Seguridad ocupacional",
  "Servicio al cliente",
  "Ventas",
  "Técnico",
  "Cumplimiento",
];

const TYPE_LABELS: Record<string, string> = {
  enlace: "Enlace",
  archivo: "Archivo(s)",
  lectura: "Lectura en pantalla",
  evaluacion: "Evaluación",
};

const QUESTION_TYPE_LABELS: Record<string, string> = {
  opcion_unica: "Opción única",
  opcion_multiple: "Opción múltiple",
};

const fileSizeFmt = (bytes: number | null) => {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export default async function CourseEditorPage({
  params,
  searchParams,
}: {
  params: Promise<{ courseId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { courseId } = await params;
  const { error } = await searchParams;
  const tenant = await getCurrentTenant();
  if (!tenant) redirect("/app/onboarding");
  if (!isManagerRole(tenant.myRole)) redirect("/app/mi-espacio");

  const supabase = await createClient();
  const revalidateTo = `/app/capacitacion/${courseId}`;

  const { data: course } = await supabase
    .from("training_courses")
    .select("id, name, description, category, duration_hours, counts_toward_infotep")
    .eq("id", courseId)
    .eq("tenant_id", tenant.id)
    .maybeSingle();

  if (!course) redirect("/app/capacitacion");

  const [{ data: lessons }, { data: files }, { data: questions }] = await Promise.all([
    supabase
      .from("training_lessons")
      .select(
        "id, order_index, type, title, content_url, content_text, quiz_passing_pct, quiz_max_attempts"
      )
      .eq("course_id", courseId)
      .order("order_index", { ascending: true }),
    supabase
      .from("training_lesson_files")
      .select("id, lesson_id, title, file_name, file_size, storage_path")
      .eq("course_id", courseId)
      .order("created_at", { ascending: true }),
    supabase
      .from("training_quiz_questions")
      .select("id, lesson_id, question_text, question_type, order_index")
      .eq("course_id", courseId)
      .order("order_index", { ascending: true }),
  ]);

  const questionIds = (questions ?? []).map((q) => q.id);
  const { data: options } = questionIds.length
    ? await supabase
        .from("training_quiz_options")
        .select("id, question_id, option_text, is_correct, order_index")
        .in("question_id", questionIds)
        .order("order_index", { ascending: true })
    : { data: [] as { id: string; question_id: string; option_text: string; is_correct: boolean; order_index: number }[] };

  const filesByLesson = new Map<string, NonNullable<typeof files>>();
  (files ?? []).forEach((f) => {
    const list = filesByLesson.get(f.lesson_id) ?? [];
    list.push(f);
    filesByLesson.set(f.lesson_id, list);
  });

  const questionsByLesson = new Map<string, NonNullable<typeof questions>>();
  (questions ?? []).forEach((q) => {
    const list = questionsByLesson.get(q.lesson_id) ?? [];
    list.push(q);
    questionsByLesson.set(q.lesson_id, list);
  });

  const optionsByQuestion = new Map<string, NonNullable<typeof options>>();
  (options ?? []).forEach((o) => {
    const list = optionsByQuestion.get(o.question_id) ?? [];
    list.push(o);
    optionsByQuestion.set(o.question_id, list);
  });

  const createLessonForTenant = createLesson.bind(null, tenant.id, courseId, revalidateTo);
  const lessonList = lessons ?? [];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Link href="/app/capacitacion" className="text-xs text-gray-500 hover:underline">
        ← Volver al catálogo
      </Link>
      <h1 className="mt-2 text-xl font-semibold text-gray-900">{course.name}</h1>
      <p className="mt-1 text-sm text-gray-500">
        {course.category ? `${course.category} · ` : ""}
        {course.duration_hours} hora(s)
        {course.counts_toward_infotep ? " · cuenta para INFOTEP" : ""}
        {course.description ? ` · ${course.description}` : ""}
      </p>

      <details className="mt-3">
        <summary className="cursor-pointer text-xs text-gray-500 hover:underline">
          Editar curso (nombre, categoría, horas, INFOTEP, descripción)
        </summary>
        <form
          action={updateCourse.bind(null, courseId, revalidateTo)}
          className="mt-3 flex flex-wrap items-end gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
        >
          <div>
            <label className="block text-xs text-gray-500">Nombre</label>
            <input
              name="name"
              type="text"
              required
              defaultValue={course.name}
              className="mt-1 min-w-[200px] rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500">Categoría</label>
            <input
              name="category"
              type="text"
              list="course-category-suggestions"
              defaultValue={course.category ?? ""}
              className="mt-1 min-w-[160px] rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
            <datalist id="course-category-suggestions">
              {categorySuggestions.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>
          <div>
            <label className="block text-xs text-gray-500">Duración (horas)</label>
            <input
              name="duration_hours"
              type="number"
              step="0.5"
              min="0"
              defaultValue={course.duration_hours}
              className="mt-1 w-28 rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-gray-600">
            <input
              name="counts_toward_infotep"
              type="checkbox"
              defaultChecked={course.counts_toward_infotep}
            />
            Cuenta para INFOTEP
          </label>
          <input
            name="description"
            type="text"
            placeholder="Descripción (opcional)"
            defaultValue={course.description ?? ""}
            className="min-w-[160px] flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
          >
            Guardar cambios del curso
          </button>
        </form>
      </details>

      {error && (
        <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="mt-6 space-y-4">
        {lessonList.length === 0 && (
          <p className="rounded-xl border border-dashed border-gray-300 px-4 py-6 text-center text-sm text-gray-500">
            Este curso todavía no tiene lecciones. Agrega la primera abajo.
          </p>
        )}

        {lessonList.map((l, idx) => {
          const embedUrl = l.content_url ? getVideoEmbedUrl(l.content_url) : null;
          const lessonFiles = filesByLesson.get(l.id) ?? [];
          const lessonQuestions = questionsByLesson.get(l.id) ?? [];
          const uploadFile = uploadLessonFile.bind(null, tenant.id, courseId, l.id, revalidateTo);
          const updateThisLesson = updateLesson.bind(null, l.id, revalidateTo);
          const createQuestion = createQuizQuestion.bind(null, tenant.id, courseId, l.id, revalidateTo);

          return (
            <div key={l.id} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
                    {idx + 1}
                  </span>
                  <span className="rounded-full bg-gray-900 px-2 py-0.5 text-xs font-medium text-white">
                    {TYPE_LABELS[l.type] ?? l.type}
                  </span>
                  <p className="font-medium text-gray-900">{l.title}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2 text-xs">
                  <form action={moveLessonUp.bind(null, courseId, l.id, revalidateTo)}>
                    <button
                      type="submit"
                      disabled={idx === 0}
                      className="rounded border border-gray-300 px-2 py-1 text-gray-600 hover:bg-gray-100 disabled:opacity-30"
                    >
                      ↑
                    </button>
                  </form>
                  <form action={moveLessonDown.bind(null, courseId, l.id, revalidateTo)}>
                    <button
                      type="submit"
                      disabled={idx === lessonList.length - 1}
                      className="rounded border border-gray-300 px-2 py-1 text-gray-600 hover:bg-gray-100 disabled:opacity-30"
                    >
                      ↓
                    </button>
                  </form>
                  <form action={deleteLesson.bind(null, l.id, revalidateTo)}>
                    <button className="text-red-600 hover:underline">Eliminar</button>
                  </form>
                </div>
              </div>

              {l.type === "enlace" && (
                <div className="mt-3">
                  {embedUrl ? (
                    <div className="aspect-video max-w-md overflow-hidden rounded-md">
                      <iframe
                        src={embedUrl}
                        className="h-full w-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  ) : l.content_url ? (
                    <a
                      href={l.content_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-gray-700 hover:underline"
                    >
                      Abrir enlace ↗
                    </a>
                  ) : (
                    <p className="text-xs text-gray-400">Sin enlace asignado.</p>
                  )}
                </div>
              )}

              {l.type === "lectura" && (
                <p className="mt-3 whitespace-pre-wrap rounded-lg bg-gray-50 p-3 text-xs text-gray-700">
                  {l.content_text || "Sin contenido todavía."}
                </p>
              )}

              {l.type === "archivo" && (
                <div className="mt-3 rounded-lg bg-gray-50 p-3">
                  {lessonFiles.length === 0 && (
                    <p className="text-xs text-gray-400">Sin archivos todavía.</p>
                  )}
                  <ul className="space-y-1">
                    {lessonFiles.map((f) => (
                      <li key={f.id} className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-gray-700">
                          {f.title}
                          <span className="text-gray-400"> · {f.file_name} {fileSizeFmt(f.file_size)}</span>
                        </span>
                        <span className="flex shrink-0 items-center gap-2">
                          <DownloadMaterialButton
                            materialId={f.id}
                            endpoint="/api/capacitacion/lecciones/materiales"
                          />
                          <form action={deleteLessonFile.bind(null, f.id, f.storage_path, revalidateTo)}>
                            <button className="text-red-600 hover:underline">Eliminar</button>
                          </form>
                        </span>
                      </li>
                    ))}
                  </ul>
                  <form action={uploadFile} className="mt-2 flex flex-wrap items-center gap-2">
                    <input
                      name="title"
                      type="text"
                      placeholder="Título del archivo"
                      required
                      className="min-w-[160px] rounded-md border border-gray-300 px-2 py-1 text-xs"
                    />
                    <input name="file" type="file" required className="text-xs" />
                    <button
                      type="submit"
                      className="rounded-md border border-gray-300 px-2 py-1 text-xs text-gray-700 hover:bg-gray-100"
                    >
                      Subir archivo
                    </button>
                  </form>
                </div>
              )}

              {l.type === "evaluacion" && (
                <div className="mt-3 rounded-lg bg-gray-50 p-3">
                  <p className="text-xs text-gray-500">
                    Aprueba con {l.quiz_passing_pct}% o más
                    {l.quiz_max_attempts
                      ? ` · máximo ${l.quiz_max_attempts} intento(s)`
                      : " · intentos ilimitados"}
                  </p>

                  <div className="mt-3 space-y-3">
                    {lessonQuestions.length === 0 && (
                      <p className="text-xs text-gray-400">Esta evaluación todavía no tiene preguntas.</p>
                    )}
                    {lessonQuestions.map((q, qIdx) => {
                      const qOptions = optionsByQuestion.get(q.id) ?? [];
                      const createOption = createQuizOption.bind(null, tenant.id, q.id, revalidateTo);
                      return (
                        <div key={q.id} className="rounded-md border border-gray-200 bg-white p-3">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-medium text-gray-900">
                              {qIdx + 1}. {q.question_text}
                              <span className="ml-2 rounded-full bg-gray-100 px-2 py-0.5 text-xs font-normal text-gray-500">
                                {QUESTION_TYPE_LABELS[q.question_type] ?? q.question_type}
                              </span>
                            </p>
                            <form action={deleteQuizQuestion.bind(null, q.id, revalidateTo)}>
                              <button className="shrink-0 text-xs text-red-600 hover:underline">Eliminar</button>
                            </form>
                          </div>
                          <ul className="mt-2 space-y-1">
                            {qOptions.map((o) => (
                              <li key={o.id} className="flex items-center justify-between gap-2 text-xs">
                                <span className={o.is_correct ? "font-medium text-emerald-700" : "text-gray-600"}>
                                  {o.is_correct ? "✓ " : ""}
                                  {o.option_text}
                                </span>
                                <form action={deleteQuizOption.bind(null, o.id, revalidateTo)}>
                                  <button className="text-red-600 hover:underline">Eliminar</button>
                                </form>
                              </li>
                            ))}
                          </ul>
                          <form action={createOption} className="mt-2 flex flex-wrap items-center gap-2">
                            <input
                              name="option_text"
                              type="text"
                              placeholder="Texto de la opción"
                              required
                              className="min-w-[160px] flex-1 rounded-md border border-gray-300 px-2 py-1 text-xs"
                            />
                            <label className="flex items-center gap-1 text-xs text-gray-600">
                              <input name="is_correct" type="checkbox" /> Correcta
                            </label>
                            <button
                              type="submit"
                              className="rounded-md border border-gray-300 px-2 py-1 text-xs text-gray-700 hover:bg-gray-100"
                            >
                              Agregar opción
                            </button>
                          </form>
                        </div>
                      );
                    })}
                  </div>

                  <form action={createQuestion} className="mt-3 flex flex-wrap items-center gap-2">
                    <input
                      name="question_text"
                      type="text"
                      placeholder="Texto de la pregunta"
                      required
                      className="min-w-[200px] flex-1 rounded-md border border-gray-300 px-2 py-1 text-xs"
                    />
                    <select
                      name="question_type"
                      defaultValue="opcion_unica"
                      className="rounded-md border border-gray-300 bg-white px-2 py-1 text-xs"
                    >
                      <option value="opcion_unica">Opción única</option>
                      <option value="opcion_multiple">Opción múltiple</option>
                    </select>
                    <button
                      type="submit"
                      className="rounded-md border border-gray-300 px-2 py-1 text-xs text-gray-700 hover:bg-gray-100"
                    >
                      Agregar pregunta
                    </button>
                  </form>
                </div>
              )}

              <details className="mt-3">
                <summary className="cursor-pointer text-xs text-gray-500 hover:underline">
                  Editar título / contenido
                </summary>
                <div className="mt-2">
                  <LessonForm
                    action={updateThisLesson}
                    fixedType={l.type}
                    defaultValues={{
                      title: l.title,
                      content_url: l.content_url,
                      content_text: l.content_text,
                      quiz_passing_pct: l.quiz_passing_pct,
                      quiz_max_attempts: l.quiz_max_attempts,
                    }}
                    submitLabel="Guardar cambios"
                  />
                </div>
              </details>
            </div>
          );
        })}
      </div>

      <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-medium text-gray-700">Agregar lección</h2>
        <div className="mt-3">
          <LessonForm action={createLessonForTenant} submitLabel="Crear lección" />
        </div>
      </div>
    </div>
  );
}
