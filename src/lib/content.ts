import "server-only";
import { and, desc, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import {
  notes,
  posts,
  resources,
  type Note,
  type Post,
  type Resource,
} from "@/db/schema";

export * from "./content-utils";

// ============================================================
// Directory queries
//
// A directory page must stay reachable even while the database is unavailable,
// so list failures degrade to an empty result flagged with `failed` - the page
// can then say "temporarily unavailable" instead of the misleading
// "nothing published yet".
// ============================================================

export type ListResult<T> = { items: T[]; failed: boolean };

async function safeList<T>(label: string, run: () => Promise<T[]>): Promise<ListResult<T>> {
  try {
    return { items: await run(), failed: false };
  } catch (error) {
    console.error(`[content] could not load ${label}:`, error);
    return { items: [], failed: true };
  }
}

export function listResources(): Promise<ListResult<Resource>> {
  return safeList("resources", () =>
    db
      .select()
      .from(resources)
      .where(eq(resources.isPublished, true))
      .orderBy(desc(resources.createdAt)),
  );
}

export function listNotes(): Promise<ListResult<Note>> {
  return safeList("notes", () =>
    db.select().from(notes).where(eq(notes.isPublished, true)).orderBy(desc(notes.createdAt)),
  );
}

export function listPosts(): Promise<ListResult<Post>> {
  return safeList("posts", () =>
    db
      .select()
      .from(posts)
      .where(eq(posts.isPublished, true))
      .orderBy(desc(posts.publishedAt), desc(posts.createdAt)),
  );
}

// ============================================================
// Detail queries
//
// These deliberately do NOT swallow database errors. Returning `undefined` on a
// failed connection would make the page call `notFound()` and answer a real,
// published URL with 404 - which search engines treat as removal. Letting the
// error surface produces a 500, which is retried instead.
// ============================================================

export async function getResourceBySlug(slug: string): Promise<Resource | undefined> {
  const [row] = await db
    .select()
    .from(resources)
    .where(and(eq(resources.slug, slug), eq(resources.isPublished, true)))
    .limit(1);
  return row;
}

export async function getNoteBySlug(slug: string): Promise<Note | undefined> {
  const [row] = await db
    .select()
    .from(notes)
    .where(and(eq(notes.slug, slug), eq(notes.isPublished, true)))
    .limit(1);
  return row;
}

export async function getPostBySlug(slug: string): Promise<Post | undefined> {
  const [row] = await db
    .select()
    .from(posts)
    .where(and(eq(posts.slug, slug), eq(posts.isPublished, true)))
    .limit(1);
  return row;
}

// ============================================================
// Related content
// ============================================================

/** Tops up same-category matches with recent items until `limit` is reached. */
function fillRelated<T extends { id: string }>(primary: T[], filler: T[], limit: number): T[] {
  const merged = primary.slice(0, limit);
  for (const candidate of filler) {
    if (merged.length >= limit) break;
    if (!merged.some((item) => item.id === candidate.id)) merged.push(candidate);
  }
  return merged;
}

export async function relatedResources(current: Resource, limit = 3): Promise<Resource[]> {
  try {
    const published = eq(resources.isPublished, true);
    const notCurrent = ne(resources.id, current.id);
    const [sameCategory, recent] = await Promise.all([
      db
        .select()
        .from(resources)
        .where(and(published, notCurrent, eq(resources.category, current.category)))
        .orderBy(desc(resources.createdAt))
        .limit(limit),
      db
        .select()
        .from(resources)
        .where(and(published, notCurrent))
        .orderBy(desc(resources.createdAt))
        .limit(limit),
    ]);
    return fillRelated(sameCategory, recent, limit);
  } catch (error) {
    console.error("[content] could not load related resources:", error);
    return [];
  }
}

export async function relatedNotes(current: Note, limit = 3): Promise<Note[]> {
  try {
    const published = eq(notes.isPublished, true);
    const notCurrent = ne(notes.id, current.id);
    const [sameCategory, recent] = await Promise.all([
      db
        .select()
        .from(notes)
        .where(and(published, notCurrent, eq(notes.category, current.category)))
        .orderBy(desc(notes.createdAt))
        .limit(limit),
      db
        .select()
        .from(notes)
        .where(and(published, notCurrent))
        .orderBy(desc(notes.createdAt))
        .limit(limit),
    ]);
    return fillRelated(sameCategory, recent, limit);
  } catch (error) {
    console.error("[content] could not load related notes:", error);
    return [];
  }
}

export async function relatedPosts(current: Post, limit = 3): Promise<Post[]> {
  try {
    const published = eq(posts.isPublished, true);
    const notCurrent = ne(posts.id, current.id);
    const [sameCategory, recent] = await Promise.all([
      db
        .select()
        .from(posts)
        .where(and(published, notCurrent, eq(posts.category, current.category)))
        .orderBy(desc(posts.publishedAt), desc(posts.createdAt))
        .limit(limit),
      db
        .select()
        .from(posts)
        .where(and(published, notCurrent))
        .orderBy(desc(posts.publishedAt), desc(posts.createdAt))
        .limit(limit),
    ]);
    return fillRelated(sameCategory, recent, limit);
  } catch (error) {
    console.error("[content] could not load related posts:", error);
    return [];
  }
}

// ============================================================
// Slug references (sitemap + generateStaticParams)
// ============================================================

export type ContentRef = { slug: string; updatedAt: Date };

async function safeRefs(label: string, run: () => Promise<ContentRef[]>): Promise<ContentRef[]> {
  try {
    return await run();
  } catch (error) {
    // An empty list keeps `next build` and the sitemap working during an outage.
    console.error(`[content] could not load ${label} slugs:`, error);
    return [];
  }
}

export function publishedResourceRefs(): Promise<ContentRef[]> {
  return safeRefs("resource", () =>
    db
      .select({ slug: resources.slug, updatedAt: resources.updatedAt })
      .from(resources)
      .where(eq(resources.isPublished, true)),
  );
}

export function publishedNoteRefs(): Promise<ContentRef[]> {
  return safeRefs("note", () =>
    db
      .select({ slug: notes.slug, updatedAt: notes.updatedAt })
      .from(notes)
      .where(eq(notes.isPublished, true)),
  );
}

export function publishedPostRefs(): Promise<ContentRef[]> {
  return safeRefs("post", () =>
    db
      .select({ slug: posts.slug, updatedAt: posts.updatedAt })
      .from(posts)
      .where(eq(posts.isPublished, true)),
  );
}
