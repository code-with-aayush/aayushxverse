export const SITE_URL = "https://aayushxverse.in";

// ============================================================
// Categories
// ============================================================

export type CategoryOption = { value: string; label: string };

export const RESOURCE_CATEGORIES: readonly CategoryOption[] = [
  { value: "web-dev", label: "Web Dev" },
  { value: "ai-tools", label: "AI Tools" },
  { value: "dev-setup", label: "Dev Setup" },
  { value: "productivity", label: "Productivity" },
];

export const NOTE_CATEGORIES: readonly CategoryOption[] = [
  { value: "viva-prep", label: "Viva Prep" },
  { value: "full-stack", label: "Full Stack" },
  { value: "college-srs", label: "College SRS" },
  { value: "interview", label: "Interview" },
];

export const POST_CATEGORIES: readonly CategoryOption[] = [
  { value: "web-development", label: "Web Development" },
  { value: "project-guides", label: "Project Guides" },
  { value: "career", label: "Career" },
  { value: "student-life", label: "Student Life" },
  { value: "ai-tools", label: "AI Tools" },
];

/**
 * Human label for a category value. Falls back to title-casing the slug so a
 * category added to the database enum before this list still reads correctly.
 */
export function categoryLabel(value: string, options: readonly CategoryOption[]): string {
  const known = options.find((option) => option.value === value);
  if (known) return known.label;
  return value
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

// ============================================================
// Formatting
// ============================================================

/**
 * Derive a URL-safe slug from a title.
 *
 * Used by the admin editor to auto-fill the slug field on new entries.
 * Result matches the existing slug regex: `[a-z0-9]+(-[a-z0-9]+)*`.
 */
export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

const WORDS_PER_MINUTE = 200;

/** Estimated reading time for Markdown source, e.g. `"6 min"`. */
export function readingTime(markdown: string): string {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / WORDS_PER_MINUTE))} min`;
}

// Pinned to UTC so server output is stable regardless of deploy region.
const DATE_FORMAT = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** Reader-facing date, e.g. `"8 Sep 2026"`. */
export function formatDate(date: Date | null): string {
  return date ? DATE_FORMAT.format(date) : "";
}

/** `YYYY-MM-DD` for `<time dateTime>` and structured data. */
export function isoDate(date: Date | null): string {
  return date ? date.toISOString().slice(0, 10) : "";
}

const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
  "www.youtu.be",
]);

const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;

/**
 * Privacy-friendly YouTube embed URL, or `null` when the input is not a
 * recognisable YouTube video.
 */
export function youTubeEmbedUrl(rawUrl: string | null): string | null {
  if (!rawUrl) return null;

  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    return null;
  }

  if (url.protocol !== "https:" || !YOUTUBE_HOSTS.has(url.hostname)) return null;

  const path = url.pathname.split("/").filter(Boolean);
  const id = url.hostname.endsWith("youtu.be")
    ? path[0]
    : path[0] === "embed" || path[0] === "shorts" || path[0] === "v"
      ? path[1]
      : (url.searchParams.get("v") ?? "");

  if (!id || !YOUTUBE_ID.test(id)) return null;
  return `https://www.youtube-nocookie.com/embed/${id}`;
}
