"use client";

import { useState } from "react";
import Link from "next/link";

type Project = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
};

type CartItem = {
  projectId: string;
  projectSlug: string;
  projectName: string;
  package: "basic" | "complete" | "complete_call";
};

type Props = {
  project: Project;
  isOpen: boolean;
  onClose: () => void;
};

export function PackageSelectorModal({ project, isOpen, onClose }: Props) {
  const [added, setAdded] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<"basic" | "complete" | "complete_call" | null>(null);

  if (!isOpen) return null;

  const handleSelectPackage = (plan: "basic" | "complete" | "complete_call") => {
    setSelectedPlan(plan);
    try {
      const stored = localStorage.getItem("devprojects_cart");
      let cart: CartItem[] = [];
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          cart = parsed as CartItem[];
        }
      }

      // Check if project already exists in cart
      const idx = cart.findIndex((item) => item.projectId === project.id);
      if (idx > -1) {
        // Update package
        cart[idx].package = plan;
      } else {
        // Add new
        cart.push({
          projectId: project.id,
          projectSlug: project.slug,
          projectName: project.name,
          package: plan,
        });
      }

      localStorage.setItem("devprojects_cart", JSON.stringify(cart));
      window.dispatchEvent(new Event("cart-updated"));
      setAdded(true);

      // Sync to DB for cross-device cart (fire-and-forget — no await needed)
      fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId: project.id, projectSlug: project.slug, projectName: project.name, package: plan }),
      }).catch(() => {/* silently ignore if not logged in or network error */});
    } catch (e) {
      console.error("Cart storage failed:", e);
      window.alert("Failed to add to cart.");
    }
  };


  return (
    <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.75)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "20px" }}>
      <div className="form-card" style={{ width: "100%", maxWidth: "780px", marginTop: 0, background: "var(--card)", border: "1px solid var(--line)", borderRadius: "16px", boxShadow: "var(--shadow-xl)", padding: "32px", overflowY: "auto", maxHeight: "90vh" }}>
        
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "24px" }}>
          <div>
            <span className="eyebrow">Select Support Package</span>
            <h3 style={{ fontFamily: "var(--display)", fontSize: "1.6rem", fontWeight: 600, marginTop: "4px" }}>{project.name}</h3>
            <p style={{ color: "var(--text-soft)", fontSize: "13.5px", marginTop: "2px" }}>{project.tagline}</p>
          </div>
          <button onClick={onClose} style={{ background: "transparent", border: "none", color: "var(--text-mute)", fontSize: "20px", cursor: "pointer", padding: "4px" }} aria-label="Close">
            ✕
          </button>
        </div>

        {!added ? (
          <div>
            <p style={{ fontSize: "14.5px", color: "var(--text-soft)", marginBottom: "24px" }}>
              All plans include full source code ownership. Pay only for the level of viva prep and local machine setup assistance you need.
            </p>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "16px", marginBottom: "28px" }}>
              {/* Plan 1 */}
              <div style={{ border: "1px solid var(--line)", borderRadius: "12px", padding: "20px", display: "flex", flexDirection: "column", background: "var(--card-soft)" }}>
                <span style={{ fontSize: "12px", color: "var(--text-mute)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>Basic</span>
                <h4 style={{ fontSize: "16px", fontWeight: 600, marginTop: "4px", marginBottom: "8px" }}>Code Only</h4>
                <div style={{ fontSize: "1.4rem", fontWeight: 700, margin: "12px 0", color: "var(--text)" }}>₹999</div>
                <p style={{ fontSize: "12px", color: "var(--text-soft)", lineHeight: 1.5, marginBottom: "16px", flexGrow: 1 }}>
                  Get the complete source code and setup markdown guide. For self-starters who compile locally.
                </p>
                <button onClick={() => handleSelectPackage("basic")} className="btn-secondary" style={{ marginTop: "auto", width: "100%", padding: "8px" }}>
                  Select Basic
                </button>
              </div>

              {/* Plan 2 */}
              <div style={{ border: "1px solid var(--accent)", borderRadius: "12px", padding: "20px", display: "flex", flexDirection: "column", background: "var(--accent-bg)", position: "relative" }}>
                <span style={{ position: "absolute", top: "-10px", right: "12px", background: "var(--accent)", color: "#fff", fontSize: "10px", padding: "2px 8px", borderRadius: "10px", fontWeight: 700 }}>Popular</span>
                <span style={{ fontSize: "12px", color: "var(--accent)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>Standard</span>
                <h4 style={{ fontSize: "16px", fontWeight: 600, marginTop: "4px", marginBottom: "8px", color: "var(--accent-ink)" }}>Complete</h4>
                <div style={{ fontSize: "1.4rem", fontWeight: 700, margin: "12px 0", color: "var(--text)" }}>₹1,499</div>
                <p style={{ fontSize: "12px", color: "var(--text-soft)", lineHeight: 1.5, marginBottom: "16px", flexGrow: 1 }}>
                  Code + complete local environment setup + Vercel deployment + full written project report/docs.
                </p>
                <button onClick={() => handleSelectPackage("complete")} className="btn-primary" style={{ marginTop: "auto", width: "100%", padding: "8px" }}>
                  Select Complete
                </button>
              </div>

              {/* Plan 3 */}
              <div style={{ border: "1px solid var(--line)", borderRadius: "12px", padding: "20px", display: "flex", flexDirection: "column", background: "var(--card-soft)" }}>
                <span style={{ fontSize: "12px", color: "var(--text-mute)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>Premium</span>
                <h4 style={{ fontSize: "16px", fontWeight: 600, marginTop: "4px", marginBottom: "8px" }}>Complete + Call</h4>
                <div style={{ fontSize: "1.4rem", fontWeight: 700, margin: "12px 0", color: "var(--text)" }}>₹1,999</div>
                <p style={{ fontSize: "12px", color: "var(--text-soft)", lineHeight: 1.5, marginBottom: "16px", flexGrow: 1 }}>
                  Everything in Complete + a 1-on-1 Google Meet walkthrough call to explain all codebase files and prepare you for viva defend.
                </p>
                <button onClick={() => handleSelectPackage("complete_call")} className="btn-secondary" style={{ marginTop: "auto", width: "100%", padding: "8px" }}>
                  Select Premium
                </button>
              </div>
            </div>
            
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button onClick={onClose} className="btn-secondary" style={{ marginTop: 0 }}>Cancel</button>
            </div>
          </div>
        ) : (
          <div style={{ textAlign: "center", padding: "20px 0" }}>
            <div style={{ fontSize: "3rem", color: "#10B981", marginBottom: "16px" }}>✓</div>
            <h4 style={{ fontSize: "1.25rem", fontWeight: 600, marginBottom: "8px" }}>Added to Cart</h4>
            <p style={{ color: "var(--text-soft)", fontSize: "14.5px", marginBottom: "28px" }}>
              <strong>{project.name}</strong> ({selectedPlan === "basic" ? "Code Only" : selectedPlan === "complete" ? "Complete" : "Complete + Call"}) has been added.
            </p>
            <div style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
              <button onClick={() => { setAdded(false); onClose(); }} className="btn-secondary" style={{ marginTop: 0 }}>
                Keep Browsing
              </button>
              <Link href="/cart" className="btn-primary" style={{ marginTop: 0 }}>
                Go to Cart & Checkout →
              </Link>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
