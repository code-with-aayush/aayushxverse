"use client";

import { useState } from "react";
import Link from "next/link";
import type { Project } from "@/db/schema";
import { ProjectCard } from "./ProjectCard";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "mini", label: "Mini" },
  { id: "major", label: "Major" },
  { id: "health", label: "Health" },
  { id: "finance", label: "Finance" },
  { id: "agri", label: "Agriculture" },
  { id: "realestate", label: "Real Estate" },
  { id: "legal", label: "Legal" },
] as const;

type FilterId = (typeof FILTERS)[number]["id"];

export function ProjectCatalog({ projects }: { projects: Project[] }) {
  const [active, setActive] = useState<FilterId>("all");

  const filtered = (() => {
    if (active === "all") return projects;
    if (active === "mini") return projects.filter((p) => p.projectType === "mini");
    if (active === "major") return projects.filter((p) => p.projectType === "major");
    return projects.filter((p) => p.category === active);
  })();

  return (
    <div className="catalog">

      {/* ── Filter bar ── */}
      <div className="catalog__filters" role="tablist">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            role="tab"
            aria-selected={active === f.id}
            onClick={() => setActive(f.id)}
            className={`catalog__filter${active === f.id ? " catalog__filter--on" : ""}`}
          >
            {f.label}
            {(f.id === "mini" || f.id === "major") && (
              <span className="catalog__filter-count">
                {projects.filter((p) =>
                  f.id === "mini" ? p.projectType === "mini" : p.projectType === "major"
                ).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── Grid ── */}
      <div className="catalog__grid">
        {filtered.map((p) => (
          <ProjectCard key={p.id} project={p} />
        ))}
        <CustomCard />
      </div>

      {/* ── Empty ── */}
      {filtered.length === 0 && (
        <div className="catalog__empty">
          <span className="catalog__empty-icon">🔍</span>
          <p>No projects in this category yet.</p>
        </div>
      )}
    </div>
  );
}

function CustomCard() {
  return (
    <article className="pc pc--custom">
      <div className="pc__img pc__img--custom">
        <div className="pc__custom-cross">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <line x1="16" y1="4" x2="16" y2="28" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="4" y1="16" x2="28" y2="16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </div>
      </div>
      <div className="pc__body">
        <div className="pc__title-row">
          <span className="pc__badge pc__badge--custom" style={{ display: "inline-flex", marginBottom: 8 }}>Tailored</span>
          <h4 className="pc__name">Request a Custom Build</h4>
          <span className="pc__subtitle">Got a specific domain or tech stack in mind?</span>
        </div>
        <p className="pc__desc">
          Aligned to your college guidelines, database preference (PostgreSQL / MongoDB), and custom UI. Fully defensible in viva.
        </p>
      </div>
      <div className="pc__divider" />
      <div className="pc__actions">
        <Link href="/#custom-build" className="pc__btn pc__btn--primary" style={{ flex: 1 }}>
          Request custom project →
        </Link>
      </div>
    </article>
  );
}