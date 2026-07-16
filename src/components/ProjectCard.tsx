// src/components/ProjectCard.tsx
"use client";

import { useState } from "react";
import type { Project } from "@/db/schema";
import { ProjectVisual } from "./ProjectVisual";
import { PackageSelectorModal } from "./PackageSelectorModal";
import Link from "next/link";

const CATEGORY_LABELS: Record<Project["category"], string> = {
  agri:        "Agriculture",
  realestate:  "Real Estate",
  health:      "Health",
  finance:     "Finance",
  legal:       "Legal",
};

export function ProjectCard({ project }: { project: Project }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const label = CATEGORY_LABELS[project.category];
  const isFullStack = project.projectType === "major";
  const techStack: string[] = (project as any).techStack ?? [];

  return (
    <>
      <article className="pc">

        {/* ── Visual / image ── */}
        <div className="pc__img">
          <ProjectVisual project={project} />

          {/* subtle bottom fade */}
          <div className="pc__img-fade" />

          {/* badges */}
          <div className="pc__badges">
            <span className={`pc__badge pc__badge--${project.category}`}>{label}</span>
            <span className="pc__badge pc__badge--type">
              {isFullStack ? "Full Stack" : "Mini"}
            </span>
          </div>
        </div>

        {/* ── Content ── */}
        <div className="pc__body">
          <div className="pc__title-row">
            <h4 className="pc__name">{project.name}</h4>
            <span className="pc__subtitle">{project.tagline}</span>
          </div>

          <p className="pc__desc">{project.problem}</p>

          {techStack.length > 0 && (
            <div className="pc__stack">
              {techStack.slice(0, 4).map((t) => (
                <span key={t} className="pc__chip">{t}</span>
              ))}
            </div>
          )}
        </div>

        {/* ── Divider ── */}
        <div className="pc__divider" />

        {/* ── Actions ── */}
        <div className="pc__actions">
          <Link href={`/projects/${project.slug}`} className="pc__btn pc__btn--ghost">
            View project
          </Link>
          <button onClick={() => setIsModalOpen(true)} className="pc__btn pc__btn--primary">
            Book this →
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