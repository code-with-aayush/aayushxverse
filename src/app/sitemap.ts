import type { MetadataRoute } from "next";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { eq } from "drizzle-orm";
import {
  SITE_URL,
  publishedNoteRefs,
  publishedPostRefs,
  publishedResourceRefs,
  type ContentRef,
} from "@/lib/content";

const BASE = SITE_URL;

/**
 * The sitemap is prerendered, and Next persists that output in the build cache -
 * which Vercel restores between deployments. Without a revalidate window a deploy
 * can therefore publish a sitemap that predates recently published content, and it
 * would stay stale until the next admin save calls `revalidatePath("/sitemap.xml")`.
 * An hourly window makes it self-healing regardless of that purge.
 */
export const dynamic = "force-dynamic";
export const revalidate = 0;

/**
 * `changeFrequency` and `priority` are hints only - Google ignores both. They are
 * kept because other crawlers still read them, and because they document how often
 * each section is actually expected to change.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const [projectRefs, resourceRefs, noteRefs, postRefs] = await Promise.all([
    activeProjectRefs(),
    publishedResourceRefs(),
    publishedNoteRefs(),
    publishedPostRefs(),
  ]);

  const staticPages: MetadataRoute.Sitemap = [
    { url: BASE, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    { url: `${BASE}/projects`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/resources`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/notes`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/blog`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/tools`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/faq`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/custom-build`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
  ];

  const projectPages: MetadataRoute.Sitemap = projectRefs.map((item) => ({
    url: `${BASE}/projects/${item.slug}`,
    lastModified: item.updatedAt,
    changeFrequency: "weekly" as const,
    priority: 0.9,
  }));

  return [
    ...staticPages,
    ...projectPages,
    ...contentPages("resources", resourceRefs, 0.8),
    ...contentPages("notes", noteRefs, 0.8),
    ...contentPages("blog", postRefs, 0.8),
  ];
}

/** Detail URLs carry a real `lastModified`, so a re-crawl is only requested after an edit. */
function contentPages(
  segment: "resources" | "notes" | "blog",
  refs: ContentRef[],
  priority: number,
): MetadataRoute.Sitemap {
  return refs.map((ref) => ({
    url: `${BASE}/${segment}/${ref.slug}`,
    lastModified: ref.updatedAt,
    changeFrequency: "monthly" as const,
    priority,
  }));
}

async function activeProjectRefs(): Promise<{ slug: string; updatedAt: Date }[]> {
  try {
    const rows = await db
      .select({ slug: projects.slug, createdAt: projects.createdAt })
      .from(projects)
      .where(eq(projects.status, "active"));
    return rows.map((row) => ({ slug: row.slug, updatedAt: row.createdAt }));
  } catch (error) {
    console.error("[sitemap] could not load project slugs:", error);
    // Fallback slugs so the sitemap is never empty during build.
    const now = new Date();
    return [
      { slug: "carequeue", updatedAt: now },
      { slug: "emiwise", updatedAt: now },
      { slug: "mandi-live", updatedAt: now },
      { slug: "pgfinder", updatedAt: now },
      { slug: "splitsmart", updatedAt: now },
    ];
  }
}
