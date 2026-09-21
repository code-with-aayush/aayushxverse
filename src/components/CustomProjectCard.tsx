// src/components/CustomProjectCard.tsx
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

export function CustomProjectCard() {
  return (
    <article className="ax-custom-card">
      <div className="ax-custom-card__inner">
        <div className="ax-custom-card__badge-row">
          <span className="ax-chip ax-chip--accent">
            <Sparkles size={12} aria-hidden="true" />
            Tailored
          </span>
          <span className="ax-custom-card__pill">Custom Guidelines</span>
        </div>

        <div className="ax-custom-card__body">
          <h3 className="ax-custom-card__title">Request a Custom Build</h3>
          <p className="ax-custom-card__subtitle">
            Have a unique domain, strict college rubric, or specific tech stack requirements?
          </p>
          <ul className="ax-custom-card__list">
            <li>Built strictly to your college synopsis &amp; SRS</li>
            <li>PostgreSQL, Supabase, MongoDB, or your stack choice</li>
            <li>Full code ownership with defensible viva walkthrough</li>
          </ul>
        </div>

        <div className="ax-custom-card__footer">
          <Link href="/custom-build" className="ax-button ax-button--primary w-full justify-center">
            <span>Request custom project</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
