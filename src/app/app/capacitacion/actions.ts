"use server";

import { randomUUID } from "crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const PATH = "/app/capacitacion";

function toNumber(v: FormDataEntryValue | null): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

export async function createCourse(tenantId: string, formData: FormData) {
  const supabase = await createClient();

  const { error } = await supabase.from("training_courses").insert({
    tenant_id: tenantId,
    name: String(formData.get("name") ?? "").trim(),
    description: (String(formData.get("description") ?? "").trim() || null) as string | null,
    category: (String(formData.get("category") ?? "").trim() || null) as string | null,
    duration_hours: toNumber(formData.get("duration_hours")),
    counts_toward_infotep: formData.get("counts_toward_infotep") === "on",
  });

  if (error) {
    redirect(`${PATH}?error=${encodeURIComponent("No se pudo crear el curso: " + error.message)}`);
  }

  revalidatePath(PATH);
  redirect(PATH);
}

export async function deleteCourse(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("training_courses").delete().eq("id", id);

  if (error) {
    redirect(`${PATH}?error=${encodeURIComponent("No se pudo eliminar el curso: " + error.message)}`);
  }

  revalidatePath(PATH);
  redirect(PATH);
}

export async function enrollEmployee(tenantId: string, formData: FormData) {
  const supabase = await createClient();

  const dueDateRaw = String(formData.get("due_date") ?? "").trim();

  const { error } = await supabase.from("training_enrollments").insert({
    tenant_id: tenantId,
    employee_id: String(formData.get("employee_id") ?? ""),
    course_id: String(formData.get("course_id") ?? ""),
    due_date: dueDateRaw || null,
  });

  if (error) {
    const message = error.code === "23505" ? "Ese empleado ya está inscrito en ese curso" : error.message;
    redirect(`${PATH}?error=${encodeURIComponent("No se pudo inscribir al empleado: " + message)}`);
  }

  revalidatePath(PATH);
  redirect(PATH);
}

export async function deleteEnrollment(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("training_enrollments").delete().eq("id", id);

  if (error) {
    redirect(`${PATH}?error=${encodeURIComponent("No se pudo eliminar la inscripción: " + error.message)}`);
  }

  revalidatePath(PATH);
  redirect(PATH);
}

export async function updateEnrollmentStatus(
  enrollmentId: string,
  revalidateTo: string,
  formData: FormData
) {
  const supabase = await createClient();
  const status = String(formData.get("status") ?? "pendiente");

  if (!["pendiente", "en_progreso", "completada"].includes(status)) {
    redirect(`${revalidateTo}?error=${encodeURIComponent("Estado inválido")}`);
  }

  const { error } = await supabase
    .from("training_enrollments")
    .update({
      status,
      completed_at: status === "completada" ? new Date().toISOString() : null,
    })
    .eq("id", enrollmentId);

  if (error) {
    redirect(
      `${revalidateTo}?error=${encodeURIComponent(
        "No se pudo actualizar el curso: " + error.message
      )}`
    );
  }

  revalidatePath(revalidateTo);
  revalidatePath(PATH);
  redirect(revalidateTo);
}

// =========================================================
// Autoservicio del empleado: progreso real por lección.
//
// "Marcar como vista" (lecciones de enlace/archivo/lectura) y "tomar
// examen" (lecciones de evaluación) escriben en
// training_lesson_progress / training_quiz_attempts bajo el mismo
// patrón de confianza que updateEnrollmentStatus arriba -- la Server
// Action solo toca la fila de la inscripción del propio empleado, RLS
// no distingue "qué campos" puede tocar, solo "qué filas".
//
// recalcEnrollmentCompletion() es una función interna (no exportada,
// por lo tanto no es una Server Action en sí misma) que recalcula
// training_enrollments.status después de cada cambio de progreso:
// pasa a 'completada' cuando TODAS las lecciones del curso están
// completadas, o a 'en_progreso' en cuanto hay al menos una. Gestión
// conserva la posibilidad de marcarlo manual vía updateEnrollmentStatus
// arriba -- esto no la reemplaza, solo deja de depender únicamente de
// ella.
// =========================================================

async function recalcEnrollmentCompletion(
  supabase: Awaited<ReturnType<typeof createClient>>,
  enrollmentId: string
) {
  const { data: enrollment } = await supabase
    .from("training_enrollments")
    .select("id, course_id, status")
    .eq("id", enrollmentId)
    .maybeSingle();

  if (!enrollment) return;

  const [{ data: lessons }, { data: progress }] = await Promise.all([
    supabase.from("training_lessons").select("id").eq("course_id", enrollment.course_id),
    supabase
      .from("training_lesson_progress")
      .select("lesson_id, status")
      .eq("enrollment_id", enrollmentId),
  ]);

  const completedLessonIds = new Set(
    (progress ?? []).filter((p) => p.status === "completada").map((p) => p.lesson_id)
  );
  const totalLessons = lessons ?? [];
  const allCompleted =
    totalLessons.length > 0 && totalLessons.every((l) => completedLessonIds.has(l.id));

  if (allCompleted && enrollment.status !== "completada") {
    await supabase
      .from("training_enrollments")
      .update({ status: "completada", completed_at: new Date().toISOString() })
      .eq("id", enrollmentId);
  } else if (!allCompleted && completedLessonIds.size > 0 && enrollment.status === "pendiente") {
    await supabase.from("training_enrollments").update({ status: "en_progreso" }).eq("id", enrollmentId);
  }
}

export async function markLessonViewed(
  enrollmentId: string,
  lessonId: string,
  revalidateTo: string
) {
  const supabase = await createClient();

  const { data: enrollment } = await supabase
    .from("training_enrollments")
    .select("tenant_id")
    .eq("id", enrollmentId)
    .maybeSingle();

  if (!enrollment) {
    redirect(`${revalidateTo}?error=${encodeURIComponent("Inscripción no encontrada")}`);
  }

  const { error } = await supabase.from("training_lesson_progress").upsert(
    {
      tenant_id: enrollment.tenant_id,
      enrollment_id: enrollmentId,
      lesson_id: lessonId,
      status: "completada",
      completed_at: new Date().toISOString(),
    },
    { onConflict: "enrollment_id,lesson_id" }
  );

  if (error) {
    redirect(`${revalidateTo}?error=${encodeURIComponent("No se pudo registrar el avance: " + error.message)}`);
  }

  await recalcEnrollmentCompletion(supabase, enrollmentId);

  revalidatePath(revalidateTo);
  redirect(revalidateTo);
}

export async function submitQuizAttempt(
  enrollmentId: string,
  lessonId: string,
  revalidateTo: string,
  formData: FormData
) {
  const supabase = await createClient();

  const { data: enrollment } = await supabase
    .from("training_enrollments")
    .select("tenant_id")
    .eq("id", enrollmentId)
    .maybeSingle();

  const { data: lesson } = await supabase
    .from("training_lessons")
    .select("quiz_passing_pct, quiz_max_attempts")
    .eq("id", lessonId)
    .maybeSingle();

  if (!enrollment || !lesson) {
    redirect(`${revalidateTo}?error=${encodeURIComponent("No se pudo calificar el examen")}`);
  }

  if (lesson.quiz_max_attempts !== null) {
    const { count } = await supabase
      .from("training_quiz_attempts")
      .select("id", { count: "exact", head: true })
      .eq("enrollment_id", enrollmentId)
      .eq("lesson_id", lessonId);

    if ((count ?? 0) >= lesson.quiz_max_attempts) {
      redirect(
        `${revalidateTo}?error=${encodeURIComponent("Ya alcanzaste el límite de intentos para este examen")}`
      );
    }
  }

  const { data: questions } = await supabase
    .from("training_quiz_questions")
    .select("id, training_quiz_options(id, is_correct)")
    .eq("lesson_id", lessonId);

  // Las respuestas llegan como campos "q_<questionId>" (uno o varios
  // valores -- FormData.getAll soporta tanto radio como checkbox bajo
  // el mismo name). Nunca se seleccionó is_correct para lo que el
  // cliente recibió: esta consulta corre solo aquí, server-side, y su
  // resultado nunca se devuelve al navegador -- solo se usa para
  // calificar y guardar el resultado.
  const submittedByQuestion = new Map<string, string[]>();
  for (const key of formData.keys()) {
    if (key.startsWith("q_")) {
      submittedByQuestion.set(key.slice(2), formData.getAll(key).map(String));
    }
  }

  let correctCount = 0;
  const answerDetail: Record<string, { selected: string[]; correct: boolean }> = {};

  for (const q of questions ?? []) {
    const options = (q.training_quiz_options ?? []) as { id: string; is_correct: boolean }[];
    const correctIds = new Set(options.filter((o) => o.is_correct).map((o) => o.id));
    const submitted = new Set(submittedByQuestion.get(q.id) ?? []);
    const isCorrect =
      submitted.size === correctIds.size && [...submitted].every((id) => correctIds.has(id));
    if (isCorrect) correctCount += 1;
    answerDetail[q.id] = { selected: [...submitted], correct: isCorrect };
  }

  const totalQuestions = (questions ?? []).length;
  const scorePct = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 10000) / 100 : 100;
  const passed = scorePct >= lesson.quiz_passing_pct;

  const { error: attemptError } = await supabase.from("training_quiz_attempts").insert({
    tenant_id: enrollment.tenant_id,
    enrollment_id: enrollmentId,
    lesson_id: lessonId,
    score_pct: scorePct,
    passed,
    answers: answerDetail,
  });

  if (attemptError) {
    redirect(`${revalidateTo}?error=${encodeURIComponent("No se pudo guardar el intento: " + attemptError.message)}`);
  }

  if (passed) {
    await supabase.from("training_lesson_progress").upsert(
      {
        tenant_id: enrollment.tenant_id,
        enrollment_id: enrollmentId,
        lesson_id: lessonId,
        status: "completada",
        completed_at: new Date().toISOString(),
      },
      { onConflict: "enrollment_id,lesson_id" }
    );
    await recalcEnrollmentCompletion(supabase, enrollmentId);
  }

  revalidatePath(revalidateTo);
  redirect(
    `${revalidateTo}?message=${encodeURIComponent(
      passed
        ? `Aprobado con ${scorePct}% (mínimo ${lesson.quiz_passing_pct}%)`
        : `No aprobado: ${scorePct}% (mínimo ${lesson.quiz_passing_pct}%). Puedes intentarlo de nuevo.`
    )}`
  );
}

// =========================================================
// Material adjunto por lección (reemplaza a uploadCourseMaterial /
// deleteCourseMaterial de v1, que operaban directamente sobre el
// curso -- ver src/app/app/capacitacion/[courseId]/actions.ts para
// el resto del editor de lecciones).
// =========================================================

export async function uploadLessonFile(
  tenantId: string,
  courseId: string,
  lessonId: string,
  revalidateTo: string,
  formData: FormData
) {
  const supabase = await createClient();

  const title = (formData.get("title") as string)?.trim() || "";
  const file = formData.get("file") as File | null;

  if (!title || !file || file.size === 0) {
    redirect(`${revalidateTo}?error=${encodeURIComponent("Título y archivo son obligatorios para el material.")}`);
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const storagePath = `${tenantId}/${courseId}/${lessonId}/${randomUUID()}-${safeName}`;

  const arrayBuffer = await file.arrayBuffer();

  const { error: uploadError } = await supabase.storage
    .from("training-materials")
    .upload(storagePath, arrayBuffer, {
      contentType: file.type || "application/octet-stream",
      upsert: false,
    });

  if (uploadError) {
    redirect(`${revalidateTo}?error=${encodeURIComponent("No se pudo subir el material: " + uploadError.message)}`);
  }

  const { error: insertError } = await supabase.from("training_lesson_files").insert({
    tenant_id: tenantId,
    course_id: courseId,
    lesson_id: lessonId,
    title,
    file_name: file.name,
    storage_path: storagePath,
    file_size: file.size,
    mime_type: file.type || null,
    uploaded_by: user?.id ?? null,
  });

  if (insertError) {
    await supabase.storage.from("training-materials").remove([storagePath]);
    redirect(`${revalidateTo}?error=${encodeURIComponent("No se pudo registrar el material: " + insertError.message)}`);
  }

  revalidatePath(revalidateTo);
  revalidatePath("/app/mi-espacio");
  redirect(revalidateTo);
}

export async function deleteLessonFile(fileId: string, storagePath: string, revalidateTo: string) {
  const supabase = await createClient();

  const { error: storageError } = await supabase.storage.from("training-materials").remove([storagePath]);
  if (storageError) {
    console.error("deleteLessonFile storage error:", storageError.message);
  }

  const { error } = await supabase.from("training_lesson_files").delete().eq("id", fileId);
  if (error) {
    console.error("deleteLessonFile error:", error.message);
  }

  revalidatePath(revalidateTo);
  revalidatePath("/app/mi-espacio");
}
