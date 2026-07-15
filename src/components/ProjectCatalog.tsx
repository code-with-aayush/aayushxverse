"use client";

import { useState } from "react";
import Link from "next/link";
import type { Project } from "@/db/schema";
import { ProjectCard } from "./ProjectCard";

const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "mini", label: "Mini Projects" },
  { id: "major", label: "Full Stack" },
  { id: "agri", label: "Agriculture" },
  { id: "health", label: "Health" },
  { id: "finance", label: "Finance" },
  { id: "realestate", label: "Real Estate" },
  { id: "legal", label: "Legal" },
] as const;

type CategoryId = typeof CATEGORIES[number]["id"];

export function ProjectCatalog({ projects }: { projects: Project[] }) {
  const [activeCategory, setActiveCategory] = useState<CategoryId>("all");

  const filteredProjects = (() => {
    if (activeCategory === "all") return projects;
    if (activeCategory === "mini") return projects.filter((p) => p.projectType === "mini");
    if (activeCategory === "major") return projects.filter((p) => p.projectType === "major");
    return projects.filter((p) => p.category === activeCategory);
  })();

  return (
    <div style={{ width: "100%" }}>
      {/* Filter pills — Storm/Rhine underline style */}
      <div className="catalog-filters" role="tablist" aria-label="Project categories">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            role="tab"
            aria-selected={activeCategory === cat.id}
            className={`catalog-filter-btn ${activeCategory === cat.id ? "catalog-filter-btn--active" : ""}`}
            onClick={() => setActiveCategory(cat.id)}
          >
            {cat.label}
            {cat.id === "mini" && (
              <span className="catalog-filter-count">
                {projects.filter((p) => p.projectType === "mini").length}
              </span>
            )}
            {cat.id === "major" && (
              <span className="catalog-filter-count">
                {projects.filter((p) => p.projectType === "major").length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Projects Grid */}
      <div className="projects-grid">
        {filteredProjects.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
          />
        ))}

        <CustomRequestCard />
      </div>

      {/* Empty state */}
      {filteredProjects.length === 0 && (
        <div style={{ textAlign: "center", padding: "80px 0" }}>
          <div style={{
            width: 64, height: 64, borderRadius: 16,
            background: "var(--theend)", border: "1px solid rgba(54,54,54,0.3)",
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 16px",
            fontSize: 28,
          }}>🔍</div>
          <h3 style={{ color: "#fff", fontSize: "1.1rem", fontWeight: 600, marginBottom: 8 }}>No projects found</h3>
          <p style={{ color: "var(--rhine)", fontSize: 14 }}>Try adjusting your filters.</p>
        </div>
      )}
    </div>
  );
}

function CustomRequestCard() {
  return (
    <article className="project-card project-card--custom">
      <div className="project-card__visual project-card__visual--custom">
        <div className="blueprint-overlay">
          <span className="blueprint-plus" aria-hidden="true">+</span>
        </div>
      </div>
      <div className="project-card__body">
        <div className="project-card__top">
          <div>
            <span className="category-pill category-pill--custom">Tailored Build</span>
            <div className="project-name" style={{ marginTop: "8px" }}>Request a Custom Build</div>
            <div className="project-tagline">Need a specific domain or custom tech stack?</div>
          </div>
        </div>
        <div className="project-problem">
          <strong>Custom scope:</strong> Aligned perfectly to your college guidelines, database preferences (PostgreSQL/MongoDB), and custom UI specs. Fully defensible.
        </div>
      </div>
      <div className="project-card__actions">
        <Link href="/#custom-build" className="btn-primary" style={{ flex: 1, marginLeft: 0, textAlign: "center" }}>
          Request custom project →
        </Link>
      </div>
    </article>
  );
}
