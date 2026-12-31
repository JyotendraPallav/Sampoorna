import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "https://sampoornacare.in";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/book", "/privacy"],
        disallow: ["/portal", "/portal/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
