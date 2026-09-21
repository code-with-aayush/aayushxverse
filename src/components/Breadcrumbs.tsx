import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SITE_URL } from "@/lib/content";
import { serializeJsonLd } from "@/lib/jsonld";

export type Crumb = { label: string; href?: string };

/**
 * Breadcrumb trail plus the matching `BreadcrumbList` structured data.
 *
 * The visible trail and the JSON-LD are generated from the same array, so the
 * markup can never claim a hierarchy the page does not actually show.
 */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      ...(item.href ? { item: `${SITE_URL}${item.href}` } : {}),
    })),
  };

  return (
    <>
      <nav className="ax-breadcrumbs" aria-label="Breadcrumb">
        {items.map((item, index) => (
          <span key={item.label} className="ax-breadcrumbs__step">
            {index > 0 && <ChevronRight size={12} aria-hidden="true" />}
            {item.href ? (
              <Link href={item.href}>{item.label}</Link>
            ) : (
              <span className="ax-breadcrumbs__current" aria-current="page">
                {item.label}
              </span>
            )}
          </span>
        ))}
      </nav>
      <script
        type="application/ld+json"
        // Built from the typed array above and escaped by serializeJsonLd.
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
    </>
  );
}
