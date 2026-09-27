import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { GoogleAnalytics } from "@next/third-parties/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const SITE_URL = "https://www.peopleonboardingrd.com";
const SITE_TITLE =
  "People Onboarding RD — Gestión de RR.HH. para empresas dominicanas";
const SITE_DESCRIPTION =
  "Suite de gestión humana para empresas dominicanas y firmas de outsourcing de RR.HH.: reclutamiento, nómina, asistencia, beneficios, desempeño y documentos, con las reglas laborales de República Dominicana integradas.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s — People Onboarding RD",
  },
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "es_DO",
    url: SITE_URL,
    siteName: "People Onboarding RD",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: "/hero-dashboard.jpg",
        width: 1568,
        height: 709,
        alt: "Panel de People Onboarding RD mostrando los módulos de gestión humana",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/hero-dashboard.jpg"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
      <GoogleAnalytics gaId="G-QP6XQ5544R" />
    </html>
  );
}
