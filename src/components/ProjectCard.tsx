// src/components/ProjectCard.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Project } from "@/db/schema";
import { ProjectVisual } from "./ProjectVisual";
import { PackageSelectorModal } from "./PackageSelectorModal";

const CATEGORY_LABELS: Record<Project["category"], string> = {
  agri: "Agriculture",
  realestate: "Real Estate",
  health: "Health",
  finance: "Finance",
  legal: "Legal",
};

export function ProjectCard({ project }: { project: Project }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const label = CATEGORY_LABELS[project.category] ?? project.category;
  const isFullStack = project.projectType === "major";
  const techStack: string[] = project.tech ?? [];

  return (
    <>
      <article className="ax-project-card">
        {/* Visual Cover */}
        <div className="ax-project-card__cover">
          <ProjectVisual project={project} />
        </div>

        {/* Content Body */}
        <div className="ax-project-card__body">
          <div className="ax-project-card__meta flex items-center flex-wrap gap-1.5 mb-1" aria-label="Project category and type">
            <span className="ax-project-tag ax-project-tag--category inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold tracking-wider uppercase border border-[var(--line)] bg-[var(--card-soft)] text-[var(--text)] transition-colors">
              <span className="ax-project-tag__dot w-1.5 h-1.5 rounded-full bg-[var(--accent)] shrink-0" aria-hidden="true" />
              {label}
            </span>
            <span className="ax-project-tag ax-project-tag--type inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-mono font-medium tracking-wider uppercase border border-[var(--line)] text-[var(--text-soft)] bg-transparent">
              {isFullStack ? "Full Stack" : "Mini Project"}
            </span>
          </div>

          <div className="ax-project-card__title-group">
            <h3 className="ax-project-card__title">{project.name}</h3>
            <p className="ax-project-card__tagline">{project.tagline}</p>
          </div>

          <p className="ax-project-card__problem">{project.problem}</p>

          {techStack.length > 0 && (
            <div className="ax-project-card__stack" aria-label="Tech stack">
              {techStack.slice(0, 4).map((tech) => (
                <span key={tech} className="ax-tag">
                  {tech}
                </span>
              ))}
            </div>
          )}

          {/* Action Row */}
          <div className="ax-project-card__actions">
            <Link
              href={`/projects/${project.slug}`}
              className="ax-button ax-button--secondary ax-project-card__btn"
            >
              View project
            </Link>
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="ax-button ax-button--primary ax-project-card__btn"
            >
              <span>Book this</span>
              <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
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