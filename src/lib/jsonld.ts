/**
 * Serialises structured data for a `<script type="application/ld+json">` tag.
 *
 * Content titles and descriptions come from the admin CMS, so a stray closing
 * script tag in a field would otherwise end the tag early and let the rest of
 * the value be parsed as markup. Escaping every angle bracket to its unicode
 * form makes that impossible while keeping the JSON valid - that character never
 * appears outside string values in JSON, so a global replace is safe.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
