"use client";

import { useState } from "react";
import Link from "next/link";
import type { Project } from "@/db/schema";
import { ProjectCard } from "./ProjectCard";

const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "mini", label: "Mini Projects" },
  { id: "major", label: "Major Projects" },
  { id: "agri", label: "Agriculture" },
  { id: "health", label: "Health" },
  { id: "finance", label: "Finance" },
  { id: "realestate", label: "Real Estate" },
  { id: "legal", label: "Legal" },
] as const;

type CategoryId = typeof CATEGORIES[number]["id"];

export function ProjectCatalog({ projects }: { projects: Project[] }) {
  const [activeCategory, setActiveCategory] = useState<CategoryId>("all");

  const [expandedProjectId, setExpandedProjectId] = useState<string | null>(null);

  const filteredProjects = (() => {
    if (activeCategory === "all") return projects;
    if (activeCategory === "mini") return projects.filter((p) => p.projectType === "mini");
    if (activeCategory === "major") return projects.filter((p) => p.projectType === "major");
    return projects.filter((p) => p.category === activeCategory);
  })();

  return (
    <div style={{ width: "100%" }}>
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
              <span style={{ marginLeft: "5px", fontSize: "10px", background: "rgba(56,189,248,0.15)", color: "#0EA5E9", borderRadius: "10px", padding: "1px 6px", fontWeight: 600 }}>
                {projects.filter((p) => p.projectType === "mini").length}
              </span>
            )}
            {cat.id === "major" && (
              <span style={{ marginLeft: "5px", fontSize: "10px", background: "rgba(124,58,237,0.15)", color: "#7C3AED", borderRadius: "10px", padding: "1px 6px", fontWeight: 600 }}>
                {projects.filter((p) => p.projectType === "major").length}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="projects-grid">
        {filteredProjects.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            isDetailsOpen={expandedProjectId === project.id}
            onToggleDetails={() => setExpandedProjectId(expandedProjectId === project.id ? null : project.id)}
          />
        ))}

        <CustomRequestCard />
      </div>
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
        <Link href="/#custom-build" className="btn-primary" style={{ flex: 1, marginLeft: 0 }}>
          Request custom project →
        </Link>
      </div>
    </article>
  );
}
