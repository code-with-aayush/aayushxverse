"use client";

import { useMemo, useState } from "react";
import { Search, SearchX } from "lucide-react";
import type { CategoryOption } from "@/lib/content-utils";
import { ContentCardLink, type ContentCard } from "./ContentCardGrid";
import { RevealStagger } from "./ScrollReveal";

type Props = {
  items: ContentCard[];
  categories: readonly CategoryOption[];
  /** Plural lower-case name used in counts and messages, e.g. `"guides"`. */
  noun: string;
  searchLabel: string;
  emptyTitle: string;
  emptyBody: string;
  /** True when the database could not be reached, so the empty state stays honest. */
  loadFailed?: boolean;
};

const ALL = "all";

/**
 * Search-and-filter shell around a content grid.
 *
 * Filtering runs in the browser over the already-rendered set: these
 * collections are small, and keeping it client-side means the full card list is
 * still present in the server-rendered HTML for crawlers.
 */
export function ContentDirectory({
  items,
  categories,
  noun,
  searchLabel,
  emptyTitle,
  emptyBody,
  loadFailed = false,
}: Props) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(ALL);

  // Only offer a chip for a category that has published items behind it.
  const availableCategories = useMemo(
    () => categories.filter((option) => items.some((item) => item.category === option.value)),
    [categories, items],
  );

  const haystacks = useMemo(
    () =>
      new Map(
        items.map((item) => [
          item.id,
          `${item.title} ${item.description} ${item.categoryLabel} ${(item.tags ?? []).join(" ")}`.toLowerCase(),
        ]),
      ),
    [items],
  );

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return items.filter((item) => {
      if (category !== ALL && item.category !== category) return false;
      if (!needle) return true;
      return haystacks.get(item.id)?.includes(needle) ?? false;
    });
  }, [items, query, category, haystacks]);

  const isFiltered = query.trim() !== "" || category !== ALL;
  const singular = noun.replace(/s$/, "");

  return (
    <>
      {items.length > 0 && (
        <>
          <div className="ax-filter-bar">
            <div className="ax-search">
              <Search size={16} aria-hidden="true" />
              <label className="sr-only" htmlFor="content-search">
                {searchLabel}
              </label>
              <input
                id="content-search"
                type="search"
                value={query}
                placeholder={searchLabel}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>

            {availableCategories.length > 1 && (
              <div className="ax-chips">
                <button
                  type="button"
                  className="ax-chip"
                  aria-pressed={category === ALL}
                  onClick={() => setCategory(ALL)}
                >
                  All
                </button>
                {availableCategories.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className="ax-chip"
                    aria-pressed={category === option.value}
                    onClick={() => setCategory(option.value)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <p className="ax-result-count" aria-live="polite">
            {visible.length} {visible.length === 1 ? singular : noun}
            {isFiltered ? ` of ${items.length}` : ""}
          </p>
        </>
      )}

      {visible.length > 0 ? (
        <RevealStagger
          key={`${category}-${query}-${visible.length}`}
          animation="fade-up"
          interval={80}
          baseDelay={40}
          className="ax-content-grid"
        >
          {visible.map((item) => (
            <ContentCardLink key={item.id} card={item} />
          ))}
        </RevealStagger>
      ) : (
        <div className="ax-content-grid">
          <div className="ax-empty-card">
            <SearchX size={25} aria-hidden="true" />
            {isFiltered ? (
              <>
                <h3>No {noun} match that search.</h3>
                <p>Try a different keyword, or clear the filters to see everything published.</p>
              </>
            ) : loadFailed ? (
              <>
                <h3>This page could not load its {noun}.</h3>
                <p>
                  Something went wrong on our side. Please refresh in a moment - the content itself
                  is fine.
                </p>
              </>
            ) : (
              <>
                <h3>{emptyTitle}</h3>
                <p>{emptyBody}</p>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
