// src/components/ProjectDetailSidebar.tsx
"use client";

import Link from "next/link";
import { ArrowRight, Check, ShieldCheck, Sparkles } from "lucide-react";
import type { Project } from "@/db/schema";
import { DetailsBookCTA } from "./DetailsBookCTA";

export function ProjectDetailSidebar({ project }: { project: Project }) {
  const techStack: string[] = project.tech ?? [];

  return (
    <aside className="ax-project-sidebar">
      <div className="ax-project-sidebar__card">
        <div className="ax-project-sidebar__head">
          <div>
            <span className="ax-kicker">PROJECT PACKAGE</span>
            <div className="ax-project-sidebar__price">{project.price}</div>
          </div>
          <span className="ax-chip ax-chip--accent">Verified Stack</span>
        </div>

        <p className="ax-project-sidebar__guarantee">
          <ShieldCheck size={16} aria-hidden="true" />
          <span>No advance payment. Pay only after you approve the live demo.</span>
        </p>

        <DetailsBookCTA
          project={project}
          className="ax-button ax-button--primary w-full justify-center"
        >
          <span>Book this project</span>
          <ArrowRight size={15} aria-hidden="true" />
        </DetailsBookCTA>

        {techStack.length > 0 && (
          <div className="ax-project-sidebar__tech-group">
            <span className="ax-project-sidebar__label">Tech Stack</span>
            <div className="ax-tag-row">
              {techStack.map((tech) => (
                <span key={tech} className="ax-tag">
                  {tech}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="ax-project-sidebar__perks">
          <span className="ax-project-sidebar__label">Included with Code</span>
          <ul>
            <li>
              <Check size={14} aria-hidden="true" /> Clean architecture you can explain
            </li>
            <li>
              <Check size={14} aria-hidden="true" /> Complete database schema &amp; queries
            </li>
            <li>
              <Check size={14} aria-hidden="true" /> Step-by-step setup documentation
            </li>
          </ul>
        </div>

        <div className="ax-project-sidebar__custom-cta">
          <p>Need custom features or strict college requirements?</p>
          <Link href="/custom-build" className="ax-text-link">
            <Sparkles size={13} aria-hidden="true" /> Request a custom build
          </Link>
        </div>
      </div>
    </aside>
  );
}
