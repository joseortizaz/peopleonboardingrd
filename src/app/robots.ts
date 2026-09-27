import type { MetadataRoute } from "next";

const BASE_URL = "https://www.peopleonboardingrd.com";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/app/", "/api/", "/login/", "/restablecer-password/", "/cuenta-suspendida/"],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
