import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { getStorefront } from "@/lib/storefront";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const { services } = await getStorefront();

  return [
    { url: site.url, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${site.url}/invoice`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    ...services.map((service) => ({
      url: `${site.url}/top-up/${service.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
  ];
}
