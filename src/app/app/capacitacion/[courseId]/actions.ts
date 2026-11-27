"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { sanitizeLessonHtml } from "@/lib/sanitizeLessonHtml";

function toNumberOrNull(v: FormDataEntryValue | null): number | null {
  const s = String(v ?? "").trim();
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

function toNumber(v: FormDataEntryValue | null): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

// =========================================================
// Editor de curso: lecciones ordenadas (enlace / archivo / lectura /
// evaluacion) y, dentro de las de tipo evaluacion, sus preguntas y
// opciones. Mismo patron de CRUD directo via RLS que el resto del
// modulo (sin RPC) -- ver claude/plan-robustecer-capacitacion.md.
// =========================================================

export async function updateCourse(courseId: string, revalidateTo: string, formData: FormData) {
  const supabase = await createClient();

  const name = String(formData.get("name") ?? "").trim();
  if (!name) {
    redirect(`${revalidateTo}?error=${encodeURIComponent("El nombre del curso es obligatorio")}`);
  }

  const { error } = await supabase
    .from("training_courses")
    .update({
      name,
      description: (String(formData.get("description") ?? "").trim() || null) as string | null,
      category: (String(formData.get("category") ?? "").trim() || null) as string | null,
      duration_hours: toNumber(formData.get("duration_hours")),
      counts_toward_infotep: formData.get("counts_toward_infotep") === "on",
    })
    .eq("id", courseId);

  if (error) {
    redirect(`${revalidateTo}?error=${encodeURIComponent("No se pudo actualizar el curso: " + error.message)}`);
  }

  revalidatePath(revalidateTo);
  revalidatePath("/app/capacitacion");
  revalidatePath("/app/mi-espacio");
  redirect(revalidateTo);
}

export async function createLesson(
  tenantId: string,
  courseId: string,
  revalidateTo: string,
  formData: FormData
) {
  const supabase = await createClient();

  const type = String(formData.get("type") ?? "enlace");
  const title = String(formData.get("title") ?? "").trim();

  if (!title || !["enlace", "archivo", "lectura", "evaluacion"].includes(type)) {
    redirect(`${revalidateTo}?error=${encodeURIComponent("Título y tipo de lección son obligatorios")}`);
  }

  const { count } = await supabase
    .from("training_lessons")
    .select("id", { count: "exact", head: true })
    .eq("course_id", courseId);

  const { error } = await supabase.from("training_lessons").insert({
    tenant_id: tenantId,
    course_id: courseId,
    order_index: count ?? 0,
    type,
    title,
    content_url: type === "enlace" ? String(formData.get("content_url") ?? "").trim() || null : null,
    content_text:
      type === "lectura" ? sanitizeLessonHtml(String(formData.get("content_text") ?? "")) || null : null,
    quiz_passing_pct: type === "evaluacion" ? toNumberOrNull(formData.get("quiz_passing_pct")) ?? 70 : 70,
    quiz_max_attempts: type === "evaluacion" ? toNumberOrNull(formData.get("quiz_max_attempts")) : null,
  });

  if (error) {
    redirect(`${revalidateTo}?error=${encodeURIComponent("No se pudo crear la lección: " + error.message)}`);
  }

  revalidatePath(revalidateTo);
  revalidatePath("/app/mi-espacio");
  redirect(revalidateTo);
}

export async function updateLesson(lessonId: string, revalidateTo: string, formData: FormData) {
  const supabase = await createClient();

  const title = String(formData.get("title") ?? "").trim();
  if (!title) {
    redirect(`${revalidateTo}?error=${encodeURIComponent("El título es obligatorio")}`);
  }

  const { error } = await supabase
    .from("training_lessons")
    .update({
      title,
      content_url: (String(formData.get("content_url") ?? "").trim() || null) as string | null,
      content_text: (sanitizeLessonHtml(String(formData.get("content_text") ?? "")) || null) as
        | string
        | null,
      quiz_passing_pct: toNumberOrNull(formData.get("quiz_passing_pct")) ?? 70,
      quiz_max_attempts: toNumberOrNull(formData.get("quiz_max_attempts")),
    })
    .eq("id", lessonId);

  if (error) {
    redirect(`${revalidateTo}?error=${encodeURIComponent("No se pudo actualizar la lección: " + error.message)}`);
  }

  revalidatePath(revalidateTo);
  revalidatePath("/app/mi-espacio");
  redirect(revalidateTo);
}

export async function deleteLesson(lessonId: string, revalidateTo: string) {
  const supabase = await createClient();

  const { data: files } = await supabase
    .from("training_lesson_files")
    .select("storage_path")
    .eq("lesson_id", lessonId);

  if (files && files.length > 0) {
    await supabase.storage.from("training-materials").remove(files.map((f) => f.storage_path));
  }

  const { error } = await supabase.from("training_lessons").delete().eq("id", lessonId);

  if (error) {
    redirect(`${revalidateTo}?error=${encodeURIComponent("No se pudo eliminar la lección: " + error.message)}`);
  }

  revalidatePath(revalidateTo);
  revalidatePath("/app/mi-espacio");
  redirect(revalidateTo);
}

async function swapLessonOrder(
  supabase: Awaited<ReturnType<typeof createClient>>,
  courseId: string,
  lessonId: string,
  direction: "up" | "down"
) {
  const { data: lessons } = await supabase
    .from("training_lessons")
    .select("id, order_index")
    .eq("course_id", courseId)
    .order("order_index", { ascending: true });

  if (!lessons) return;

  const idx = lessons.findIndex((l) => l.id === lessonId);
  const otherIdx = direction === "up" ? idx - 1 : idx + 1;
  if (idx === -1 || otherIdx < 0 || otherIdx >= lessons.length) return;

  const current = lessons[idx];
  const other = lessons[otherIdx];

  await supabase.from("training_lessons").update({ order_index: other.order_index }).eq("id", current.id);
  await supabase.from("training_lessons").update({ order_index: current.order_index }).eq("id", other.id);
}

export async function moveLessonUp(courseId: string, lessonId: string, revalidateTo: string) {
  const supabase = await createClient();
  await swapLessonOrder(supabase, courseId, lessonId, "up");
  revalidatePath(revalidateTo);
  redirect(revalidateTo);
}

export async function moveLessonDown(courseId: string, lessonId: string, revalidateTo: string) {
  const supabase = await createClient();
  await swapLessonOrder(supabase, courseId, lessonId, "down");
  revalidatePath(revalidateTo);
  redirect(revalidateTo);
}

// ---------- Preguntas y opciones de examen ----------

export async function createQuizQuestion(
  tenantId: string,
  courseId: string,
  lessonId: string,
  revalidateTo: string,
  formData: FormData
) {
  const supabase = await createClient();

  const questionText = String(formData.get("question_text") ?? "").trim();
  const questionType = String(formData.get("question_type") ?? "opcion_unica");

  if (!questionText || !["opcion_unica", "opcion_multiple"].includes(questionType)) {
    redirect(`${revalidateTo}?error=${encodeURIComponent("El texto de la pregunta es obligatorio")}`);
  }

  const { count } = await supabase
    .from("training_quiz_questions")
    .select("id", { count: "exact", head: true })
    .eq("lesson_id", lessonId);

  const { error } = await supabase.from("training_quiz_questions").insert({
    tenant_id: tenantId,
    course_id: courseId,
    lesson_id: lessonId,
    order_index: count ?? 0,
    question_text: questionText,
    question_type: questionType,
  });

  if (error) {
    redirect(`${revalidateTo}?error=${encodeURIComponent("No se pudo crear la pregunta: " + error.message)}`);
  }

  revalidatePath(revalidateTo);
  redirect(revalidateTo);
}

export async function deleteQuizQuestion(questionId: string, revalidateTo: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("training_quiz_questions").delete().eq("id", questionId);

  if (error) {
    redirect(`${revalidateTo}?error=${encodeURIComponent("No se pudo eliminar la pregunta: " + error.message)}`);
  }

  revalidatePath(revalidateTo);
  redirect(revalidateTo);
}

export async function createQuizOption(
  tenantId: string,
  questionId: string,
  revalidateTo: string,
  formData: FormData
) {
  const supabase = await createClient();

  const optionText = String(formData.get("option_text") ?? "").trim();
  if (!optionText) {
    redirect(`${revalidateTo}?error=${encodeURIComponent("El texto de la opción es obligatorio")}`);
  }

  const { count } = await supabase
    .from("training_quiz_options")
    .select("id", { count: "exact", head: true })
    .eq("question_id", questionId);

  const { error } = await supabase.from("training_quiz_options").insert({
    tenant_id: tenantId,
    question_id: questionId,
    order_index: count ?? 0,
    option_text: optionText,
    is_correct: formData.get("is_correct") === "on",
  });

  if (error) {
    redirect(`${revalidateTo}?error=${encodeURIComponent("No se pudo crear la opción: " + error.message)}`);
  }

  revalidatePath(revalidateTo);
  redirect(revalidateTo);
}

export async function deleteQuizOption(optionId: string, revalidateTo: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("training_quiz_options").delete().eq("id", optionId);

  if (error) {
    redirect(`${revalidateTo}?error=${encodeURIComponent("No se pudo eliminar la opción: " + error.message)}`);
  }

  revalidatePath(revalidateTo);
  redirect(revalidateTo);
}
