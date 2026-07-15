// src/components/HeroVisual.tsx
"use client";

import { Code2, Rocket, GraduationCap, Check } from "lucide-react";

export function HeroVisual() {
  return (
    <div className="panel">
      <div className="window">
        <div className="bar">
          <div className="dot r" />
          <div className="dot y" />
          <div className="dot g" />
          <div className="titlebar">Everything Included</div>
        </div>

        <div className="list">
          <div className="row">
            <div className="icon" aria-hidden="true">
              <Code2 size={20} strokeWidth={1.8} />
            </div>
            <div className="row-content">
              <h3>Complete Source Code</h3>
              <p>Clean folder structure with production-ready architecture.</p>
              <div className="checks">
                <span className="check"><Check size={10} strokeWidth={3} /> Readable</span>
                <span className="check"><Check size={10} strokeWidth={3} /> Git Ready</span>
                <span className="check"><Check size={10} strokeWidth={3} /> Best Practices</span>
              </div>
            </div>
          </div>

          <div className="row">
            <div className="icon" aria-hidden="true">
              <Rocket size={20} strokeWidth={1.8} />
            </div>
            <div className="row-content">
              <h3>Deployment & GitHub Setup</h3>
              <p>Your project deployed on your own account with repository setup.</p>
              <div className="checks">
                <span className="check"><Check size={10} strokeWidth={3} /> Vercel</span>
                <span className="check"><Check size={10} strokeWidth={3} /> GitHub</span>
                <span className="check"><Check size={10} strokeWidth={3} /> Custom Domain</span>
              </div>
            </div>
          </div>

          <div className="row">
            <div className="icon" aria-hidden="true">
              <GraduationCap size={20} strokeWidth={1.8} />
            </div>
            <div className="row-content">
              <h3>Documentation & Viva Guide</h3>
              <p>Architecture notes, setup guide and viva preparation material.</p>
              <div className="checks">
                <span className="check"><Check size={10} strokeWidth={3} /> PDF Guide</span>
                <span className="check"><Check size={10} strokeWidth={3} /> Architecture</span>
                <span className="check"><Check size={10} strokeWidth={3} /> Support</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
