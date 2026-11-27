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

  const { data: file } = await supabase
    .from("training_lesson_files")
    .select("storage_path, file_name")
    .eq("id", id)
    .maybeSingle();

  if (!file) {
    return NextResponse.json(
      { error: "Archivo no encontrado" },
      { status: 404 }
    );
  }

  const { data: signed, error } = await supabase.storage
    .from("training-materials")
    .createSignedUrl(
      file.storage_path,
      60,
      inline ? undefined : { download: file.file_name }
    );

  if (error || !signed) {
    return NextResponse.json(
      { error: "No se pudo generar el enlace de descarga" },
      { status: 500 }
    );
  }

  return NextResponse.json({ url: signed.signedUrl, fileName: file.file_name });
}
