/**
 * Route-level loading shell.
 *
 * Deliberately NOT placed at `src/app/loading.tsx`. A root `loading.tsx` wraps every
 * route in a Suspense boundary, which makes Next flush a 200 response shell before a
 * page body resolves - so any later `notFound()` can no longer set a 404 status and
 * search engines see a soft 404 on every missing slug. This component is opted into
 * per-subtree instead, and only under authenticated areas that never call notFound().
 */
export function RouteLoading() {
  return (
    <div className="loading" aria-live="polite" aria-busy="true">
      <div className="loading-text">
        {["L", "O", "A", "D", "I", "N", "G"].map((letter, index) => (
          <span className="loading-text-words" key={`${letter}-${index}`}>
            {letter}
          </span>
        ))}
      </div>
    </div>
  );
}
