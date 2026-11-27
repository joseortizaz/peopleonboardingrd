// Saneamiento de texto enriquecido para lecciones de tipo "lectura".
//
// El editor (RichTextEditor.tsx) solo genera negrita, cursiva, subrayado,
// listas y saltos de línea a través de document.execCommand -- esta
// lista blanca es deliberadamente angosta (nada de imágenes, enlaces,
// estilos en línea ni atributos de ningún tipo) porque el contenido lo
// escribe gestión de un tenant y lo ve el empleado de ESE MISMO tenant
// dentro de la propia app: no es necesario soportar HTML arbitrario, solo
// evitar que algo pegado desde otro lugar (por ejemplo un <script> o un
// atributo onclick=) termine guardado y ejecutándose en el navegador de
// otro usuario. Se corre tanto al guardar (servidor) como al mostrar
// (cliente) -- es texto plano, sin APIs de DOM, así que funciona igual en
// los dos lados sin ninguna dependencia nueva.
const ALLOWED_TAGS = new Set([
  "b",
  "strong",
  "i",
  "em",
  "u",
  "ul",
  "ol",
  "li",
  "br",
  "p",
  "div",
]);

export function sanitizeLessonHtml(html: string | null | undefined): string {
  if (!html) return "";

  let out = html
    // Comentarios y bloques completos de script/style -- se elimina la
    // etiqueta Y su contenido, para no dejar código visible como texto.
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, "");

  // Cualquier otra etiqueta: si está en la lista blanca se conserva pero
  // SIN atributos (nunca hace falta style=, onclick=, href=, etc. para
  // negrita/cursiva/subrayado/listas); si no está, se elimina la etiqueta
  // y se deja el texto que tenía dentro.
  out = out.replace(/<\/?([a-zA-Z0-9]+)(?:\s[^>]*)?>/g, (match, tagName: string) => {
    const tag = tagName.toLowerCase();
    if (!ALLOWED_TAGS.has(tag)) return "";
    const isClosing = match.startsWith("</");
    return isClosing ? `</${tag}>` : `<${tag}>`;
  });

  return out.trim();
}
