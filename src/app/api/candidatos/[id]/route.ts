import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const inline = new URL(request.url).searchParams.get("mode") === "inline";
  const supabase = await createClient();

  const { data: candidate } = await supabase
    .from("candidates")
    .select("resume_url, resume_file_name")
    .eq("id", id)
    .maybeSingle();

  if (!candidate || !candidate.resume_url) {
    return NextResponse.json({ error: "CV no encontrado" }, { status: 404 });
  }

  // Sin la opcion `download`, Supabase Storage devuelve el objeto con
  // Content-Disposition: inline -- el navegador lo abre en su propio
  // visor de PDF en vez de forzar la descarga.
  const { data: signed, error } = await supabase.storage
    .from("candidate-resumes")
    .createSignedUrl(
      candidate.resume_url,
      60,
      inline ? undefined : { download: candidate.resume_file_name ?? undefined }
    );

  if (error || !signed) {
    return NextResponse.json(
      { error: "No se pudo generar el enlace de descarga" },
      { status: 500 }
    );
  }

  return NextResponse.json({
    url: signed.signedUrl,
    fileName: candidate.resume_file_name ?? "cv.pdf",
  });
}
