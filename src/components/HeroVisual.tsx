// src/components/HeroVisual.tsx
"use client";

import { useEffect, useState } from "react";

type Tab = "code" | "deploy" | "viva";

const DEPLOY_LOGS = [
  "installing dependencies...",
  "found 56 packages to compile.",
  "building next.js application...",
  "✓ compilation successful (3.2s)",
  "deploying assets to vercel Edge...",
  "✓ production deployment ready!"
];

const VIVA_QAS = [
  {
    q: "How do you handle slot booking conflicts in CareQueue?",
    a: "We implement database transactions via Drizzle ORM to perform atomic select-for-update locks, verifying slot availability before finalizing the booking write."
  },
  {
    q: "Why use Next.js Server Components by default?",
    a: "They fetch data closer to the database, keep large dependencies on the server side to reduce client bundle size, and improve page load metrics like FCP and LCP."
  },
  {
    q: "How do you guard your public API routes?",
    a: "We validate request bodies using Zod, enforce rate-limiting via Upstash Redis (e.g., 5 requests/IP/hour on public forms), and verify active session tokens."
  }
];

export function HeroVisual() {
  const [activeTab, setActiveTab] = useState<Tab>("code");

  return (
    <div className="hero-console">
      <div className="hero-console__header">
        <div className="hero-console__dots" aria-hidden="true">
          <span className="hero-console__dot hero-console__dot--red" />
          <span className="hero-console__dot hero-console__dot--yellow" />
          <span className="hero-console__dot hero-console__dot--green" />
        </div>
        <div className="hero-console__title">DevProjects Console v1.0</div>
        <div style={{ width: "42px" }} />
      </div>

      <div className="hero-console__tabs" role="tablist" aria-label="Console modes">
        <button
          role="tab"
          aria-selected={activeTab === "code"}
          className={`hero-console__tab ${activeTab === "code" ? "hero-console__tab--active" : ""}`}
          onClick={() => setActiveTab("code")}
        >
          💾 Codebase
        </button>
        <button
          role="tab"
          aria-selected={activeTab === "deploy"}
          className={`hero-console__tab ${activeTab === "deploy" ? "hero-console__tab--active" : ""}`}
          onClick={() => setActiveTab("deploy")}
        >
          🚀 Vercel Deploy
        </button>
        <button
          role="tab"
          aria-selected={activeTab === "viva"}
          className={`hero-console__tab ${activeTab === "viva" ? "hero-console__tab--active" : ""}`}
          onClick={() => setActiveTab("viva")}
        >
          🎓 Viva Prep
        </button>
      </div>

      <div className="hero-console__body">
        {activeTab === "code" && <CodeTab />}
        {activeTab === "deploy" && <DeployTab />}
        {activeTab === "viva" && <VivaTab />}
      </div>
    </div>
  );
}

function CodeTab() {
  return (
    <pre className="hero-console__code">
      <code>
        <span className="syntax--comment">{"// src/lib/auth.ts"}</span>{"\n"}
        <span className="syntax--keyword">import</span> NextAuth <span className="syntax--keyword">from</span> <span className="syntax--string">&quot;next-auth&quot;</span>;{"\n"}
        <span className="syntax--keyword">import</span> &#123; db &#125; <span className="syntax--keyword">from</span> <span className="syntax--string">&quot;@/db&quot;</span>;{"\n\n"}
        <span className="syntax--keyword">export const</span> &#123; auth, handlers &#125; = <span className="syntax--function">NextAuth</span>(&#123;{"\n"}
        &nbsp;&nbsp;adapter: <span className="syntax--function">DrizzleAdapter</span>(db),{"\n"}
        &nbsp;&nbsp;providers: [GoogleProvider],{"\n"}
        &nbsp;&nbsp;callbacks: &#123;{"\n"}
        &nbsp;&nbsp;&nbsp;&nbsp;<span className="syntax--function">authorized</span>(&#123; request, auth &#125;) &#123;{"\n"}
        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span className="syntax--keyword">const</span> pathname = request.nextUrl.pathname;{"\n"}
        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span className="syntax--keyword">if</span> (pathname.<span className="syntax--function">startsWith</span>(<span className="syntax--string">&quot;/admin&quot;</span>)) &#123;{"\n"}
        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span className="syntax--keyword">return</span> auth?.user?.role === <span className="syntax--string">&quot;admin&quot;</span>;{"\n"}
        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&#125;{"\n"}
        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span className="syntax--keyword">return</span> !auth;{"\n"}
        &nbsp;&nbsp;&nbsp;&nbsp;&#125;{"\n"}
        &nbsp;&nbsp;&#125;{"\n"}
        &#125;);
      </code>
    </pre>
  );
}

function TerminalLogs({ lines }: { lines: string[] }) {
  return (
    <div style={{ flex: 1, textAlign: "left" }}>
      {lines.map((line, idx) => {
        let className = "terminal-line";
        if (line.startsWith("✓")) className += " terminal-line--success";
        else if (line.includes("install") || line.includes("build")) className += " terminal-line--info";
        return (
          <div key={idx} className={className} style={{ animationDelay: `${idx * 0.1}s` }}>
            <span style={{ color: "#475569", marginRight: "8px" }}>$</span>
            {line}
          </div>
        );
      })}
    </div>
  );
}

function DeployTab() {
  const [lines, setLines] = useState<string[]>([]);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (step < DEPLOY_LOGS.length) {
      const timer = setTimeout(() => {
        setLines((prev) => [...prev, DEPLOY_LOGS[step]]);
        setStep((prev) => prev + 1);
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [step]);

  return (
    <div className="hero-console__terminal">
      <div className="browser-bar">
        <span className="browser-bar__status" />
        <div className="browser-bar__address">mandi-live.vercel.app</div>
      </div>
      <TerminalLogs lines={lines} />
      {step === DEPLOY_LOGS.length && (
        <div className="terminal-line" style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
          <a
            href="https://mandi-live.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-console-action btn-console-action--primary"
          >
            Visit Live Demo ↗
          </a>
          <button className="btn-console-action" onClick={() => { setLines([]); setStep(0); }}>
            🔄 Re-run Build
          </button>
        </div>
      )}
    </div>
  );
}

function VivaCard({ item, isOpen, onClick }: { item: typeof VIVA_QAS[0]; isOpen: boolean; onClick: () => void }) {
  return (
    <div
      className="viva-card"
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          onClick();
        }
      }}
    >
      <div className="viva-card__question">
        <span className="viva-card__q-badge">Q:</span>
        <span>{item.q}</span>
      </div>
      {isOpen ? (
        <div className="viva-card__answer">
          <strong>Answer:</strong> {item.a}
        </div>
      ) : (
        <div className="viva-card__click-to-reveal">
          <span>💡 Click to reveal viva defense answer</span>
        </div>
      )}
    </div>
  );
}

function VivaTab() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="hero-console__viva">
      {VIVA_QAS.map((item, idx) => (
        <VivaCard
          key={idx}
          item={item}
          isOpen={openIndex === idx}
          onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
        />
      ))}
    </div>
  );
}
