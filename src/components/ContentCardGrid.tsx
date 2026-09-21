import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { RevealStagger } from "@/components/ScrollReveal";

export type ContentCard = {
  id: string;
  href: string;
  title: string;
  description: string;
  /** Raw category value, used for filtering. */
  category: string;
  categoryLabel: string;
  /** Right-hand hint on the card, e.g. `"6 min read"`. */
  hint?: string;
  displayDate?: string;
  isoDate?: string;
  tags?: string[];
  coverImageUrl?: string | null;
};

/**
 * A single content card. Deliberately free of server-only imports so both the
 * static related-content grid and the interactive directory can render it.
 */
export function ContentCardLink({ card }: { card: ContentCard }) {
  return (
    <Link
      href={card.href}
      className="ax-content-card"
      style={{ padding: 0, overflow: "hidden" }}
    >
      {card.coverImageUrl && (
        // A plain img rather than next/image: cover URLs are admin-entered and
        // may point at any host, which next/image rejects unless that host is
        // pre-registered in next.config.ts.
        <div
          className="ax-content-card__cover-wrap"
          style={{
            position: "relative",
            width: "100%",
            aspectRatio: "16 / 9",
            overflow: "hidden",
            background: "var(--card-soft)",
            borderBottom: "1px solid var(--line)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="ax-content-card__cover"
            src={card.coverImageUrl}
            alt=""
            loading="lazy"
            decoding="async"
            style={{
              width: "100%",
              height: "100%",
              maxWidth: "100%",
              objectFit: "cover",
              display: "block",
              margin: 0,
              borderRadius: 0,
            }}
          />
        </div>
      )}
      <div
        className="ax-content-card__body"
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "12px",
          flex: 1,
          padding: "24px",
        }}
      >
        <p className="ax-content-card__meta">
          {card.categoryLabel}
          {card.displayDate && <time dateTime={card.isoDate}>{card.displayDate}</time>}
        </p>
        <h3>{card.title}</h3>
        <p>{card.description}</p>
        {card.tags && card.tags.length > 0 && (
          <span className="ax-tag-row">
            {card.tags.slice(0, 3).map((tag) => (
              <span className="ax-tag" key={tag}>
                {tag}
              </span>
            ))}
          </span>
        )}
        <span className="ax-content-card__foot">
          {card.hint ?? "Read more"} <ArrowRight size={15} aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}

export function ContentCardGrid({ cards }: { cards: ContentCard[] }) {
  return (
    <RevealStagger animation="fade-up" interval={100} baseDelay={60} className="ax-content-grid">
      {cards.map((card) => (
        <ContentCardLink key={card.id} card={card} />
      ))}
    </RevealStagger>
  );
}
