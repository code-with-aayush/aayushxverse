// src/components/HeroVisual.tsx
"use client";

export function HeroVisual() {
  return (
    <div className="panel">
      <div className="glow" />
      <div className="window">
        <div className="bar">
          <div className="dot r" />
          <div className="dot y" />
          <div className="dot g" />
          <div className="titlebar">Everything Included</div>
        </div>

        <div className="list">
          <div className="row">
            <div className="icon">📁</div>
            <div className="row-content">
              <h3>Complete Source Code</h3>
              <p>Clean folder structure with production-ready architecture.</p>
              <div className="checks">
                <span className="check">Readable</span>
                <span className="check">Git Ready</span>
                <span className="check">Best Practices</span>
              </div>
            </div>
          </div>

          <div className="row">
            <div className="icon">🚀</div>
            <div className="row-content">
              <h3>Deployment & GitHub Setup</h3>
              <p>Your project deployed on your own account with repository setup.</p>
              <div className="checks">
                <span className="check">Vercel</span>
                <span className="check">GitHub</span>
                <span className="check">Custom Domain</span>
              </div>
            </div>
          </div>

          <div className="row">
            <div className="icon">🎓</div>
            <div className="row-content">
              <h3>Documentation & Viva Guide</h3>
              <p>Architecture notes, setup guide and viva preparation material.</p>
              <div className="checks">
                <span className="check">PDF Guide</span>
                <span className="check">Architecture</span>
                <span className="check">Support</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
