// src/components/ProjectCard.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import type { Project } from "@/db/schema";
import { ProjectVisual } from "./ProjectVisual";
import { PackageSelectorModal } from "./PackageSelectorModal";

const CATEGORY_LABELS: Record<Project["category"], { label: string }> = {
  agri: { label: "Agriculture" },
  realestate: { label: "Real Estate" },
  health: { label: "Health" },
  finance: { label: "Finance" },
  legal: { label: "Legal" },
};

export function ProjectCard({ project }: { project: Project }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { label } = CATEGORY_LABELS[project.category];

  return (
    <>
      <article className="project-card">
        <div className="project-card__visual">
          <div className="project-card__visual-header">
            <div className="window-dots">
              <span className="window-dot red"></span>
              <span className="window-dot yellow"></span>
              <span className="window-dot green"></span>
            </div>
            <div className="window-address">localhost:3000/{project.slug}</div>
          </div>
          <div className="project-card__visual-content" style={{ flex: 1, position: "relative", overflow: "hidden" }}>
            <ProjectVisual project={project} />
          </div>
        </div>

        <div className="project-card__body">
          <div className="project-card__top">
            <div>
              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
                <span className={`category-pill category-pill--${project.category}`}>{label}</span>
                <span style={{ fontSize: "10px", padding: "2px 7px", borderRadius: "10px", fontWeight: 700, background: (project.projectType ?? "mini") === "major" ? "rgba(124,58,237,0.15)" : "rgba(56,189,248,0.1)", color: (project.projectType ?? "mini") === "major" ? "#7C3AED" : "#0EA5E9" }}>
                  {(project.projectType ?? "mini") === "major" ? "Major" : "Mini"}
                </span>
              </div>
              <h4 className="project-name" style={{ marginTop: "8px" }}>{project.name}</h4>
            </div>
          </div>

          <p className="project-tagline">{project.tagline}</p>

          <div className="project-problem">
            <strong>Problem:</strong> {project.problem}
          </div>
        </div>

        <div className="project-card__actions">
          <Link href={`/projects/${project.slug}`} className="btn-secondary">
            Project page
          </Link>
          <button onClick={() => setIsModalOpen(true)} className="btn-primary" style={{ marginTop: 0 }}>
            Book this project →
          </button>
        </div>
      </article>

      <PackageSelectorModal
        project={project}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
}
