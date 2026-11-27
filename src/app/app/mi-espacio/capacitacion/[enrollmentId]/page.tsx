import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getCurrentTenant } from "@/lib/supabase/tenant";
import CoursePlayer, { type PlayerLesson } from "./CoursePlayer";

export default async function CoursePlayerPage({
  params,
  searchParams,
}: {
  params: Promise<{ enrollmentId: string }>;
  searchParams: Promise<{ error?: string; message?: string }>;
}) {
  const { enrollmentId } = await params;
  const { error, message } = await searchParams;
  const tenant = await getCurrentTenant();
  if (!tenant) redirect("/app/onboarding");

  const supabase = await createClient();
  const revalidateTo = `/app/mi-espacio/capacitacion/${enrollmentId}`;

  // RLS en training_enrollments ya restringe esta fila a gestión del
  // tenant o al empleado dueño de la inscripción -- si no corresponde,
  // simplemente no vuelve nada.
  const { data: enrollment } = await supabase
    .from("training_enrollments")
    .select("id, course_id, training_courses(name, category, duration_hours)")
    .eq("id", enrollmentId)
    .maybeSingle();

  if (!enrollment) redirect("/app/mi-espacio");

  const course = enrollment.training_courses as unknown as {
    name: string;
    category: string | null;
    duration_hours: number;
  } | null;

  const [{ data: lessons }, { data: files }, { data: questions }, { data: progress }, { data: attempts }] =
    await Promise.all([
      supabase
        .from("training_lessons")
        .select(
          "id, order_index, type, title, content_url, content_text, quiz_passing_pct, quiz_max_attempts"
        )
        .eq("course_id", enrollment.course_id)
        .order("order_index", { ascending: true }),
      supabase
        .from("training_lesson_files")
        .select("id, lesson_id, title, file_name, file_size")
        .eq("course_id", enrollment.course_id)
        .order("created_at", { ascending: true }),
      supabase
        .from("training_quiz_questions")
        .select("id, lesson_id, question_text, question_type, order_index")
        .eq("course_id", enrollment.course_id)
        .order("order_index", { ascending: true }),
      supabase
        .from("training_lesson_progress")
        .select("lesson_id, status")
        .eq("enrollment_id", enrollmentId),
      supabase
        .from("training_quiz_attempts")
        .select("lesson_id, score_pct, passed, attempted_at")
        .eq("enrollment_id", enrollmentId)
        .order("attempted_at", { ascending: false }),
    ]);

  // Las opciones de examen se consultan SIN is_correct -- esta pantalla
  // es la que el empleado usa para responder, y esa columna nunca debe
  // llegar al navegador antes de que envíe sus respuestas (la
  // calificación real ocurre en submitQuizAttempt, server-side).
  const questionIds = (questions ?? []).map((q) => q.id);
  const { data: options } = questionIds.length
    ? await supabase
        .from("training_quiz_options")
        .select("id, question_id, option_text, order_index")
        .in("question_id", questionIds)
        .order("order_index", { ascending: true })
    : { data: [] as { id: string; question_id: string; option_text: string; order_index: number }[] };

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

  const completedLessonIds = new Set(
    (progress ?? []).filter((p) => p.status === "completada").map((p) => p.lesson_id)
  );

  const attemptsByLesson = new Map<string, NonNullable<typeof attempts>>();
  (attempts ?? []).forEach((a) => {
    const list = attemptsByLesson.get(a.lesson_id) ?? [];
    list.push(a);
    attemptsByLesson.set(a.lesson_id, list);
  });

  const playerLessons: PlayerLesson[] = (lessons ?? []).map((l) => ({
    id: l.id,
    order_index: l.order_index,
    type: l.type,
    title: l.title,
    content_url: l.content_url,
    content_text: l.content_text,
    quiz_passing_pct: l.quiz_passing_pct,
    quiz_max_attempts: l.quiz_max_attempts,
    files: filesByLesson.get(l.id) ?? [],
    questions: (questionsByLesson.get(l.id) ?? []).map((q) => ({
      id: q.id,
      question_text: q.question_text,
      question_type: q.question_type,
      order_index: q.order_index,
      options: optionsByQuestion.get(q.id) ?? [],
    })),
    completed: completedLessonIds.has(l.id),
    attempts: attemptsByLesson.get(l.id) ?? [],
  }));

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Link href="/app/mi-espacio" className="text-xs text-gray-500 hover:underline">
        ← Volver a Mi espacio
      </Link>
      <h1 className="mt-2 text-xl font-semibold text-gray-900">{course?.name ?? "Curso"}</h1>
      <p className="mt-1 text-sm text-gray-500">
        {course?.category ? `${course.category} · ` : ""}
        {course?.duration_hours} hora(s)
      </p>

      {error && (
        <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {message && (
        <div className="mt-4 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {message}
        </div>
      )}

      <div className="mt-6">
        <CoursePlayer enrollmentId={enrollmentId} revalidateTo={revalidateTo} lessons={playerLessons} />
      </div>
    </div>
  );
}
