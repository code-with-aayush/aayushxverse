// d:/Freelance Projects/clg projects/catalog/src/lib/cached-queries.ts
import "server-only";
import { unstable_cache } from "next/cache";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  notes,
  posts,
  projects,
  resources,
  reviews,
  type Note,
  type Post,
  type Project,
  type Resource,
  type Review,
} from "@/db/schema";
import { FALLBACK_PROJECTS } from "@/lib/fallback-projects";

/** Helper to race a promise against a timeout to protect against cold start hanging */
function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((resolve) => setTimeout(() => resolve(fallback), ms)),
  ]);
}

/**
 * Cached platform data for the homepage (projects, resources, notes, blog posts).
 * Served from Next.js Data Cache in <20ms without hitting Neon DB on every request.
 */
export const getCachedHomePlatformData = unstable_cache(
  async () => {
    try {
      const [featProjects, featResources, featNotes, featPosts] = await Promise.all([
        withTimeout(
          db
            .select()
            .from(projects)
            .where(eq(projects.status, "active"))
            .orderBy(asc(projects.name))
            .limit(3)
            .catch(() => [] as Project[]),
          2500,
          [] as Project[],
        ),
        withTimeout(
          db
            .select()
            .from(resources)
            .where(eq(resources.isPublished, true))
            .orderBy(desc(resources.createdAt))
            .limit(3)
            .catch(() => [] as Resource[]),
          2500,
          [] as Resource[],
        ),
        withTimeout(
          db
            .select()
            .from(notes)
            .where(eq(notes.isPublished, true))
            .orderBy(desc(notes.createdAt))
            .limit(2)
            .catch(() => [] as Note[]),
          2500,
          [] as Note[],
        ),
        withTimeout(
          db
            .select()
            .from(posts)
            .where(eq(posts.isPublished, true))
            .orderBy(desc(posts.publishedAt))
            .limit(3)
            .catch(() => [] as Post[]),
          2500,
          [] as Post[],
        ),
      ]);

      return {
        projects: featProjects.length ? featProjects : (FALLBACK_PROJECTS.slice(0, 3) as Project[]),
        resources: featResources,
        notes: featNotes,
        posts: featPosts,
      };
    } catch {
      return {
        projects: FALLBACK_PROJECTS.slice(0, 3) as Project[],
        resources: [] as Resource[],
        notes: [] as Note[],
        posts: [] as Post[],
      };
    }
  },
  ["home-platform-data-v1"],
  { revalidate: 3600, tags: ["projects", "resources", "notes", "posts", "content"] },
);

/**
 * Cached active projects for the catalog.
 */
export const getCachedActiveProjects = unstable_cache(
  async (): Promise<Project[]> => {
    try {
      const rows = await withTimeout(
        db
          .select()
          .from(projects)
          .where(eq(projects.status, "active"))
          .orderBy(asc(projects.name))
          .catch(() => [] as Project[]),
        2500,
        [] as Project[],
      );
      return rows.length ? rows : (FALLBACK_PROJECTS as Project[]);
    } catch {
      return FALLBACK_PROJECTS as Project[];
    }
  },
  ["active-projects-catalog-v1"],
  { revalidate: 3600, tags: ["projects"] },
);

/**
 * Cached approved user reviews for the catalog.
 */
export const getCachedApprovedReviews = unstable_cache(
  async (): Promise<Review[]> => {
    try {
      return await withTimeout(
        db
          .select()
          .from(reviews)
          .where(eq(reviews.approved, true))
          .orderBy(desc(reviews.stars), desc(reviews.createdAt))
          .limit(9)
          .catch(() => [] as Review[]),
        2500,
        [] as Review[],
      );
    } catch {
      return [] as Review[];
    }
  },
  ["approved-reviews-catalog-v1"],
  { revalidate: 1800, tags: ["reviews"] },
);
