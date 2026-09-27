import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Política de Privacidad",
  description:
    "Política de Privacidad de People Onboarding RD, conforme a la Ley 172-13 de Protección de Datos Personales de República Dominicana.",
  alternates: { canonical: "/privacidad" },
};

const CONTACT_EMAIL = "info@narniats.com";
const LAST_UPDATED = "20 de septiembre de 2026";

function Section({
  number,
  title,
  children,
}: {
  number: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-10">
      <h2 className="text-lg font-semibold text-gray-900">
        {number}. {title}
      </h2>
      <div className="mt-2 space-y-3 text-sm leading-relaxed text-gray-600">
        {children}
      </div>
    </section>
  );
}

export default function PoliticaPrivacidadPage() {
  return (
    <div className="min-h-screen bg-white px-6 py-16">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="text-sm text-gray-500 hover:text-gray-700">
          ← Volver al inicio
        </Link>

        <h1 className="mt-4 text-3xl font-semibold text-gray-900">
          Política de Privacidad
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Última actualización: {LAST_UPDATED}
        </p>
        <p className="mt-6 text-sm leading-relaxed text-gray-600">
          People Onboarding RD es una plataforma de gestión de Recursos
          Humanos propiedad de <strong>Narnia Tech Solution, SRL</strong>{" "}
          (RNC 1-33-74485-6), República Dominicana. Esta política explica qué
          datos personales tratamos, con qué finalidad, y cómo puede ejercer
          sus derechos, en cumplimiento de la Ley 172-13 sobre Protección de
          Datos de Carácter Personal.
        </p>

        <Section number="1" title="Identidad del responsable y encargado del tratamiento">
          <p>
            <strong>Narnia Tech Solution, SRL</strong> (RNC 1-33-74485-6),
            desarrolladora y operadora de la plataforma People Onboarding RD,
            actúa como <strong>encargado del tratamiento</strong> de los
            datos que cada empresa cliente (&ldquo;tenant&rdquo;) introduce en
            el sistema. Cada empresa cliente es, a su vez, la{" "}
            <strong>responsable del tratamiento</strong> de los datos de sus
            propios empleados y candidatos, en su calidad de empleador.
          </p>
          <p>
            Contacto para asuntos de privacidad:{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-gray-900 underline">
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        </Section>

        <Section number="2" title="Qué datos recopilamos y de quién">
          <p>
            Dependiendo de los módulos que la empresa cliente utilice, la
            plataforma puede tratar, sobre sus empleados y candidatos:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Datos de identificación: nombre, cédula, teléfono, dirección, correo.</li>
            <li>Datos bancarios (banco, tipo y número de cuenta) para el procesamiento de nómina.</li>
            <li>Salario, deducciones e historial de nómina.</li>
            <li>Fotografías con geolocalización asociadas al marcaje de asistencia.</li>
            <li>Currículum, historial laboral y respuestas de postulación (candidatos de la bolsa de empleo).</li>
            <li>Evaluaciones de desempeño, planes de desarrollo individual y evidencia adjunta.</li>
            <li>Documentos y contratos firmados dentro de la plataforma.</li>
            <li>Mensajería interna entre gestores y empleados.</li>
            <li>Registro de actividad (quién hizo qué y cuándo) con fines de auditoría.</li>
            <li>Credenciales de acceso (correo y contraseña, gestionadas de forma cifrada).</li>
          </ul>
          <p>
            No solicitamos ni tratamos, como parte del funcionamiento actual
            de la plataforma, datos de salud, afiliación sindical, religión,
            orientación sexual o ideología política. Si en el futuro algún
            módulo llegara a recopilar información de esa naturaleza, se
            solicitará un consentimiento explícito y separado, conforme lo
            exige la ley para datos sensibles.
          </p>
        </Section>

        <Section number="3" title="Finalidad del tratamiento">
          <p>
            Los datos se tratan exclusivamente para permitir que la empresa
            cliente gestione su relación laboral con sus empleados y sus
            procesos de reclutamiento: administración de personal, nómina,
            asistencia, desempeño, capacitación, comunicación interna y demás
            funcionalidades de la plataforma. Nunca vendemos ni cedemos datos
            personales a terceros con fines comerciales o publicitarios.
          </p>
        </Section>

        <Section number="4" title="Base legal del tratamiento">
          <p>
            El tratamiento se sustenta en el consentimiento del titular: el
            otorgado por la empresa cliente al registrar a un empleado en el
            sistema, en el marco de su relación laboral; y el otorgado
            directamente por el candidato al postularse a una vacante a
            través de la bolsa de empleo pública, donde debe aceptar
            expresamente el tratamiento de sus datos antes de enviar su
            postulación.
          </p>
        </Section>

        <Section number="5" title="Con quién compartimos los datos">
          <p>
            Para operar la plataforma utilizamos los siguientes
            subencargados de tratamiento, cada uno sujeto a su propia
            política de privacidad y a obligaciones contractuales de
            confidencialidad:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>Supabase</strong> — base de datos, autenticación y
              almacenamiento de archivos.
            </li>
            <li>
              <strong>Resend</strong> — envío de correo transaccional
              (confirmaciones de cuenta, notificaciones del sistema).
            </li>
            <li>
              <strong>Google Analytics</strong> — estadísticas de uso del
              sitio (páginas visitadas, origen del tráfico), con fines
              exclusivamente estadísticos y sin identificar personalmente a
              quien visita el sitio.
            </li>
          </ul>
        </Section>

        <Section number="6" title="Conservación de los datos">
          <p>
            Conservamos los datos mientras dure la relación contractual con
            la empresa cliente, más el plazo de retención documental laboral
            aplicable en República Dominicana. Al cancelarse una cuenta, los
            datos se eliminan o anonimizan, salvo que exista una obligación
            legal de conservarlos por más tiempo.
          </p>
        </Section>

        <Section number="7" title="Derechos ARCO">
          <p>
            Todo titular de datos puede ejercer, de forma independiente, sus
            derechos de <strong>A</strong>cceso, <strong>R</strong>ectificación,{" "}
            <strong>C</strong>ancelación y <strong>O</strong>posición sobre
            sus datos personales, escribiendo a{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-gray-900 underline">
              {CONTACT_EMAIL}
            </a>
            . Respondemos toda solicitud dentro de un plazo de 10 días
            hábiles. Cuando el titular sea empleado de una empresa cliente,
            podemos remitir la solicitud a dicha empresa por ser la
            responsable del tratamiento de esos datos.
          </p>
        </Section>

        <Section number="8" title="Seguridad de la información">
          <p>
            Aplicamos cifrado en tránsito (HTTPS) y en reposo, control de
            acceso basado en roles y en las reglas de seguridad a nivel de
            fila de la base de datos, y un registro de actividad auditable
            que permite rastrear accesos y cambios sobre la información.
          </p>
        </Section>

        <Section number="9" title="Menores de edad">
          <p>
            La plataforma no está dirigida a menores de edad. Los titulares
            de los datos tratados son empleados y candidatos, para quienes se
            asume mayoría de edad laboral conforme a la legislación
            dominicana.
          </p>
        </Section>

        <Section number="10" title="Cambios a esta política">
          <p>
            Podemos actualizar esta política para reflejar cambios en la
            plataforma o en la legislación aplicable. La fecha de
            &ldquo;última actualización&rdquo; en la parte superior de esta
            página indica cuándo se revisó por última vez. Ante cambios
            materiales, lo anunciaremos dentro de la plataforma.
          </p>
        </Section>

        <Section number="11" title="Contacto">
          <p>
            Para cualquier pregunta sobre esta política o sobre el
            tratamiento de sus datos personales, puede escribirnos a{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-gray-900 underline">
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        </Section>

        <p className="mt-12 border-t border-gray-100 pt-6 text-xs text-gray-400">
          Este documento tiene fines informativos y no constituye asesoría
          legal. Consulte también nuestros{" "}
          <Link href="/terminos" className="underline">
            Términos y Condiciones
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
