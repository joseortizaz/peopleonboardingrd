import Link from "next/link";
import { login, signup } from "./actions";
import PasswordInput from "./PasswordInput";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md space-y-8 rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            <Link href="/" className="hover:text-gray-700">
              People Onboarding RD
            </Link>
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Ingresa a tu cuenta o crea una nueva.
          </p>
        </div>

        {params.error && (
          <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {params.error}
          </p>
        )}
        {params.message && (
          <p className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">
            {params.message}
          </p>
        )}

        <form className="space-y-4">
          <div>
            <label htmlFor="full_name" className="block text-sm font-medium text-gray-700">
              Nombre completo (solo para registro)
            </label>
            <input
              id="full_name"
              name="full_name"
              type="text"
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              Correo
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Contraseña
              </label>
              <Link
                href="/login/olvide-password"
                className="text-xs text-gray-500 hover:text-gray-900 hover:underline"
              >
                ¿Olvidaste tu contraseña?
              </Link>
            </div>
            <PasswordInput
              id="password"
              name="password"
              required
              minLength={6}
              autoComplete="current-password"
            />
          </div>

          <label className="flex items-start gap-2 text-xs text-gray-500">
            <input
              name="terms_accepted"
              type="checkbox"
              className="mt-0.5 rounded border-gray-300"
            />
            <span>
              Al registrarme, acepto los{" "}
              <Link href="/terminos" target="_blank" className="underline hover:text-gray-700">
                Términos y Condiciones
              </Link>{" "}
              y la{" "}
              <Link href="/privacidad" target="_blank" className="underline hover:text-gray-700">
                Política de Privacidad
              </Link>{" "}
              (solo aplica para crear una cuenta nueva).
            </span>
          </label>

          <div className="flex gap-3 pt-2">
            <button
              formAction={login}
              className="flex-1 rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
            >
              Iniciar sesión
            </button>
            <button
              formAction={signup}
              className="flex-1 rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Registrarme
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
