import type { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";

const BASE_URL = "https://www.peopleonboardingrd.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${BASE_URL}/precios`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/privacidad`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${BASE_URL}/terminos`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  // Vacantes publicadas: son de lectura pública (policy vacancies_select_public),
  // así que se pueden listar aquí sin necesidad de una función RPC nueva.
  const supabase = await createClient();
  const { data: vacancies } = await supabase
    .from("vacancies")
    .select("slug, created_at")
    .eq("status", "published");

  const vacancyRoutes: MetadataRoute.Sitemap = (vacancies ?? []).map((v) => ({
    url: `${BASE_URL}/apply/${v.slug}`,
    lastModified: v.created_at ? new Date(v.created_at) : new Date(),
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  return [...staticRoutes, ...vacancyRoutes];
}
