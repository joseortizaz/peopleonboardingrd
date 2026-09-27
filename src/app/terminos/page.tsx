import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Términos y Condiciones",
  description:
    "Términos y Condiciones de uso de People Onboarding RD, la plataforma de gestión de RR.HH. de Narnia Tech Solution, SRL.",
  alternates: { canonical: "/terminos" },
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

export default function TerminosCondicionesPage() {
  return (
    <div className="min-h-screen bg-white px-6 py-16">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="text-sm text-gray-500 hover:text-gray-700">
          ← Volver al inicio
        </Link>

        <h1 className="mt-4 text-3xl font-semibold text-gray-900">
          Términos y Condiciones
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Última actualización: {LAST_UPDATED}
        </p>
        <p className="mt-6 text-sm leading-relaxed text-gray-600">
          Estos Términos y Condiciones regulan el uso de People Onboarding
          RD, plataforma de gestión de Recursos Humanos operada por{" "}
          <strong>Narnia Tech Solution, SRL</strong> (RNC 1-33-74485-6),
          República Dominicana. Al crear una cuenta o utilizar la
          plataforma, usted acepta estos términos.
        </p>

        <Section number="1" title="Definiciones">
          <ul className="list-disc space-y-1 pl-5">
            <li><strong>Cuenta:</strong> el acceso individual de un usuario a la plataforma.</li>
            <li><strong>Tenant / Cliente:</strong> la empresa que contrata el servicio y administra su propia información dentro de la plataforma.</li>
            <li><strong>Gestor:</strong> usuario de una empresa cliente con permisos administrativos sobre los módulos de RR.HH.</li>
            <li><strong>Empleado:</strong> colaborador de la empresa cliente registrado en la plataforma, con acceso opcional de autoservicio.</li>
            <li><strong>Plan:</strong> el nivel de suscripción contratado, con sus características y límites correspondientes.</li>
            <li><strong>Servicio:</strong> la plataforma People Onboarding RD en su conjunto.</li>
          </ul>
        </Section>

        <Section number="2" title="Objeto">
          <p>
            People Onboarding RD es un software como servicio (SaaS) para la
            gestión integral de Recursos Humanos, dirigido a empresas
            dominicanas y firmas de outsourcing de personal.
          </p>
        </Section>

        <Section number="3" title="Registro y cuentas">
          <p>
            El cliente es responsable de la veracidad de los datos que
            registra y de los que introduce sobre sus propios empleados y
            candidatos. En su calidad de empleador, el cliente es el{" "}
            <strong>responsable del tratamiento</strong> de esos datos;
            Narnia Tech Solution, SRL actúa únicamente como{" "}
            <strong>encargado del tratamiento</strong>, procesando la
            información por cuenta e instrucción del cliente y conforme a lo
            descrito en la{" "}
            <Link href="/privacidad" className="underline">
              Política de Privacidad
            </Link>
            .
          </p>
        </Section>

        <Section number="4" title="Licencia de uso">
          <p>
            Se concede al cliente una licencia de uso no exclusiva,
            intransferible y revocable sobre la plataforma, limitada a la
            duración de su suscripción activa y al número de usuarios y
            funcionalidades incluidos en su plan.
          </p>
        </Section>

        <Section number="5" title="Planes, precios y facturación">
          <p>
            La plataforma se ofrece bajo distintos planes de suscripción,
            cuyas características, límites y precios vigentes se muestran en
            la página de{" "}
            <Link href="/precios" className="underline">
              Planes
            </Link>{" "}
            dentro de la plataforma. Los precios pueden actualizarse; los
            cambios no afectan retroactivamente a períodos ya facturados.
          </p>
        </Section>

        <Section number="6" title="Obligaciones del cliente">
          <p>
            El cliente es responsable de utilizar la plataforma en
            cumplimiento de la legislación laboral dominicana aplicable a su
            empresa. People Onboarding RD es una herramienta de apoyo a la
            gestión de RR.HH. y no sustituye la asesoría legal, laboral o
            fiscal profesional.
          </p>
        </Section>

        <Section number="7" title="Propiedad intelectual">
          <p>
            El software, la marca, el diseño y demás elementos de la
            plataforma son propiedad de Narnia Tech Solution, SRL. Los datos
            que el cliente introduce en el sistema (información de sus
            empleados, candidatos, documentos, etc.) siguen siendo propiedad
            del cliente en todo momento.
          </p>
        </Section>

        <Section number="8" title="Disponibilidad del servicio">
          <p>
            Procuramos mantener la plataforma disponible de forma continua,
            sin que ello constituya una garantía de disponibilidad del 100%.
            Cuando sea posible, avisaremos con antelación sobre mantenimientos
            programados que puedan afectar el servicio.
          </p>
        </Section>

        <Section number="9" title="Limitación de responsabilidad">
          <p>
            Los cálculos, reportes e indicadores que la plataforma genera
            (por ejemplo, de nómina, rotación o brechas salariales) son
            valores de referencia calculados a partir de la información
            introducida por el propio cliente. Narnia Tech Solution, SRL no
            asume responsabilidad por decisiones laborales, fiscales o
            legales que el cliente tome con base en dichos cálculos.
          </p>
        </Section>

        <Section number="10" title="Terminación">
          <p>
            La cuenta puede darse de baja por incumplimiento de estos
            términos, por falta de pago, o a solicitud del propio cliente.
            Antes del cierre definitivo de una cuenta, el cliente podrá
            exportar la información que corresponda a su empresa.
          </p>
        </Section>

        <Section number="11" title="Ley aplicable y jurisdicción">
          <p>
            Estos términos se rigen por las leyes de la República Dominicana.
            Cualquier controversia derivada de su interpretación o
            aplicación se someterá a los tribunales competentes de la
            República Dominicana.
          </p>
        </Section>

        <Section number="12" title="Modificaciones a estos términos">
          <p>
            Podemos actualizar estos términos para reflejar cambios en la
            plataforma o en la normativa aplicable. La fecha de
            &ldquo;última actualización&rdquo; en la parte superior de esta
            página indica cuándo se revisaron por última vez.
          </p>
        </Section>

        <Section number="13" title="Contacto">
          <p>
            Para preguntas sobre estos Términos y Condiciones, puede
            escribirnos a{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-gray-900 underline">
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        </Section>

        <p className="mt-12 border-t border-gray-100 pt-6 text-xs text-gray-400">
          Este documento tiene fines informativos y no constituye asesoría
          legal. Consulte también nuestra{" "}
          <Link href="/privacidad" className="underline">
            Política de Privacidad
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
