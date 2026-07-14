// src/app/loading.tsx
export default function Loading() {
  return (
    <div className="global-loader-screen" aria-live="polite" aria-busy="true">
      <div className="global-loader-logo">aayushxverse</div>
      <div className="global-loader-bar">
        <div className="global-loader-progress"></div>
      </div>
    </div>
  );
}
