import type { MetadataRoute } from "next";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { eq } from "drizzle-orm";

const BASE = "https://aayushxverse.in";

const STATIC_PAGES: MetadataRoute.Sitemap = [
  { url: BASE, lastModified: new Date(), changeFrequency: "weekly", priority: 1.0 },
  { url: `${BASE}/custom-build`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
  { url: `${BASE}/login`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.3 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let slugs: string[] = [];

  try {
    const rows = await db
      .select({ slug: projects.slug })
      .from(projects)
      .where(eq(projects.status, "active"));
    slugs = rows.map((r) => r.slug);
  } catch {
    // Fallback slugs so the sitemap is never empty during build
    slugs = ["carequeue", "emiwise", "mandi-live", "pgfinder", "splitsmart"];
  }

  const projectPages: MetadataRoute.Sitemap = slugs.map((slug) => ({
    url: `${BASE}/projects/${slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.9,
  }));

  return [...STATIC_PAGES, ...projectPages];
}
