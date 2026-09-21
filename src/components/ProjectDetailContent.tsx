// src/components/ProjectDetailContent.tsx
import { AlertCircle, CheckCircle2, FileCheck2, GraduationCap } from "lucide-react";
import type { Project } from "@/db/schema";

export function ProjectDetailContent({ project }: { project: Project }) {
  const deliverables = [
    "Full source code repository with clear Git commit history",
    "Local machine environment setup & dependency configuration",
    "Live deployment setup on your personal Vercel or cloud account",
    "Comprehensive architecture diagrams & SRS documentation",
    "Interactive 1-on-1 Google Meet walkthrough & viva Q&A prep",
  ];

  return (
    <div className="ax-project-main">
      {/* ── Section: The Problem ── */}
      <section className="ax-project-block">
        <div className="ax-project-block__header">
          <AlertCircle size={18} className="text-accent" aria-hidden="true" />
          <h2>The Problem &amp; Real-World Context</h2>
        </div>
        <p className="ax-project-block__text">{project.problem}</p>
      </section>

      {/* ── Section: What the Project Does ── */}
      <section className="ax-project-block">
        <div className="ax-project-block__header">
          <CheckCircle2 size={18} className="text-accent" aria-hidden="true" />
          <h2>Core Features &amp; Workflow</h2>
        </div>
        <ul className="ax-project-feature-list">
          {project.features.map((feature, index) => (
            <li key={index} className="ax-project-feature-item">
              <span className="ax-project-feature-bullet" aria-hidden="true" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* ── Section: Viva Guidance & Architecture Defense ── */}
      <section className="ax-project-block ax-project-block--viva">
        <div className="ax-project-block__header">
          <GraduationCap size={20} className="text-accent" aria-hidden="true" />
          <div>
            <span className="ax-kicker">EXAMINER PERSPECTIVE</span>
            <h2>Why This Project Scores High in Viva</h2>
          </div>
        </div>
        <p className="ax-project-block__text">{project.interviewNote}</p>
      </section>

      {/* ── Section: Deliverables ── */}
      <section className="ax-project-block">
        <div className="ax-project-block__header">
          <FileCheck2 size={18} className="text-accent" aria-hidden="true" />
          <h2>What You Walk Away With</h2>
        </div>
        <ul className="ax-project-deliverables">
          {deliverables.map((item, index) => (
            <li key={index} className="ax-project-deliverable-item">
              <span className="ax-project-deliverable-check" aria-hidden="true">
                ✓
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
