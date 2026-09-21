// src/components/ProjectCatalog.tsx
"use client";

import { useMemo, useState } from "react";
import { Search, SearchX, Sparkles } from "lucide-react";
import type { Project } from "@/db/schema";
import { ProjectCard } from "./ProjectCard";
import { CustomProjectCard } from "./CustomProjectCard";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "mini", label: "Mini" },
  { id: "major", label: "Full Stack" },
  { id: "health", label: "Health" },
  { id: "finance", label: "Finance" },
  { id: "agri", label: "Agriculture" },
  { id: "realestate", label: "Real Estate" },
  { id: "legal", label: "Legal" },
] as const;

type FilterId = (typeof FILTERS)[number]["id"];

export function ProjectCatalog({ projects }: { projects: Project[] }) {
  const [active, setActive] = useState<FilterId>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return projects.filter((p) => {
      // Category / Type filter
      if (active === "mini" && p.projectType !== "mini") return false;
      if (active === "major" && p.projectType !== "major") return false;
      if (active !== "all" && active !== "mini" && active !== "major" && p.category !== active) {
        return false;
      }

      // Search query filter
      if (!needle) return true;
      const haystack = [
        p.name,
        p.tagline,
        p.problem,
        p.category,
        p.projectType,
        ...(p.tech ?? []),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [projects, active, query]);

  const counts = useMemo(() => {
    return {
      mini: projects.filter((p) => p.projectType === "mini").length,
      major: projects.filter((p) => p.projectType === "major").length,
    };
  }, [projects]);

  return (
    <div className="ax-project-catalog">
      {/* ── Search & Filter Bar ── */}
      <div className="ax-filter-bar">
        <div className="ax-search">
          <Search size={16} aria-hidden="true" />
          <label className="sr-only" htmlFor="project-search">
            Search projects by name, technology, or problem
          </label>
          <input
            id="project-search"
            type="search"
            value={query}
            placeholder="Search projects, domains, or tech..."
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="ax-chips" role="tablist" aria-label="Project categories">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              role="tab"
              type="button"
              aria-pressed={active === f.id}
              aria-selected={active === f.id}
              onClick={() => setActive(f.id)}
              className="ax-chip"
            >
              {f.label}
              {f.id === "mini" && counts.mini > 0 && (
                <span className="ax-chip__count">{counts.mini}</span>
              )}
              {f.id === "major" && counts.major > 0 && (
                <span className="ax-chip__count">{counts.major}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* ── Active count display ── */}
      <div className="ax-result-count">
        Showing {filtered.length} {filtered.length === 1 ? "project" : "projects"}
        {active !== "all" && ` in ${FILTERS.find((f) => f.id === active)?.label}`}
        {query && ` matching "${query}"`}
      </div>

      {/* ── Grid ── */}
      <div className="ax-project-catalog__grid">
        {filtered.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
        <CustomProjectCard />
      </div>

      {/* ── Empty State ── */}
      {filtered.length === 0 && (
        <div className="ax-empty-state">
          <SearchX size={32} className="ax-empty-state__icon" aria-hidden="true" />
          <h3>No matching projects found</h3>
          <p>
            No projects matched your current filters. Try changing your search keywords or reset
            the category selection.
          </p>
          <button
            type="button"
            onClick={() => {
              setActive("all");
              setQuery("");
            }}
            className="ax-button ax-button--secondary"
          >
            Reset all filters
          </button>
        </div>
      )}
    </div>
  );
}
