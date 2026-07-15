// src/components/ProjectCard.tsx
"use client";

import { useState } from "react";
import type { Project } from "@/db/schema";
import { ProjectVisual } from "./ProjectVisual";
import { PackageSelectorModal } from "./PackageSelectorModal";
import Link from "next/link";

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
  const isFullStack = project.projectType === "major";

  return (
    <>
      <article className="project-card">
        {/* Visual area — replaces browser-chrome header with image overlay */}
        <div className="project-card__visual">
          <div className="project-card__visual-content" style={{ flex: 1, position: "relative", overflow: "hidden" }}>
            <ProjectVisual project={project} />
          </div>
          {/* Gradient overlay on image bottom */}
          <div style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(to top, #19191A 0%, rgba(25,25,26,0.4) 50%, transparent 100%)",
            pointerEvents: "none",
            zIndex: 1,
          }} />
          {/* Badges on top of image */}
          <div style={{ position: "absolute", top: "12px", left: "12px", display: "flex", gap: "6px", zIndex: 2 }}>
            <span className={`category-pill category-pill--${project.category}`}>{label}</span>
            <span className="project-type-pill">
              {isFullStack ? "Full Stack" : "Mini"}
            </span>
          </div>
        </div>

        <div className="project-card__body">
          <div className="project-card__top">
            <div>
              <h4 className="project-name" style={{ marginTop: 0 }}>{project.name}</h4>
              <p className="project-tagline">{project.tagline}</p>
            </div>
          </div>

          <div className="project-problem">
            <strong>Problem:</strong> {project.problem}
          </div>
        </div>

        <div className="project-card__actions">
          <Link
            href={`/projects/${project.slug}`}
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "10px 16px",
              borderRadius: "10px",
              border: "1px solid var(--dgrey)",
              color: "var(--rhine)",
              fontSize: "13.5px",
              fontWeight: 500,
              textDecoration: "none",
              transition: "all 0.2s ease",
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLAnchorElement).style.borderColor = "var(--rhine)";
              (e.currentTarget as HTMLAnchorElement).style.color = "#fff";
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLAnchorElement).style.borderColor = "var(--dgrey)";
              (e.currentTarget as HTMLAnchorElement).style.color = "var(--rhine)";
            }}
          >
            Project page
          </Link>
          <button
            onClick={() => setIsModalOpen(true)}
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
              padding: "10px 16px",
              borderRadius: "10px",
              background: "linear-gradient(135deg, #938A87, #605E5E)",
              color: "#0A0A0A",
              fontSize: "13.5px",
              fontWeight: 600,
              border: "none",
              cursor: "pointer",
              transition: "all 0.2s ease",
              marginTop: 0,
            }}
          >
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
