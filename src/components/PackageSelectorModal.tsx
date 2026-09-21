// src/components/PackageSelectorModal.tsx
"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ArrowRight, Check, X } from "lucide-react";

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
  const [mounted, setMounted] = useState(false);
  const [added, setAdded] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<"basic" | "complete" | "complete_call" | null>(
    null
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  // Lock background body scroll and listen for Escape key while modal is open
  useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;
    const originalPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      document.body.style.paddingRight = originalPaddingRight;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !mounted) return null;

  const handleSelectPackage = (plan: "basic" | "complete" | "complete_call") => {
    setSelectedPlan(plan);
    try {
      const stored =
        localStorage.getItem("aayushxverse_cart") ||
        localStorage.getItem("devprojects_cart");
      let cart: CartItem[] = [];
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          cart = parsed as CartItem[];
        }
      }

      const idx = cart.findIndex((item) => item.projectId === project.id);
      if (idx > -1) {
        cart[idx].package = plan;
      } else {
        cart.push({
          projectId: project.id,
          projectSlug: project.slug,
          projectName: project.name,
          package: plan,
        });
      }

      localStorage.setItem("aayushxverse_cart", JSON.stringify(cart));
      localStorage.removeItem("devprojects_cart");
      window.dispatchEvent(new Event("cart-updated"));
      setAdded(true);

      fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: project.id,
          projectSlug: project.slug,
          projectName: project.name,
          package: plan,
        }),
      }).catch(() => {});
    } catch (e) {
      console.error("Cart storage failed:", e);
      window.alert("Failed to add to cart.");
    }
  };

  return createPortal(
    <div
      className="ax-modal-backdrop"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="ax-modal-card">
        {/* Header */}
        <div className="ax-modal-header">
          <div>
            <p className="ax-kicker">SELECT SUPPORT PACKAGE</p>
            <h3 className="ax-modal-title">{project.name}</h3>
            <p className="ax-modal-subtitle">{project.tagline}</p>
          </div>
          <button
            onClick={onClose}
            className="ax-modal-close"
            aria-label="Close package selector"
          >
            <X size={18} />
          </button>
        </div>

        {!added ? (
          <div>
            <p className="ax-modal-description">
              All plans include full source code ownership. Pay only for the level of viva prep and
              local machine setup assistance you need.
            </p>

            <div className="ax-modal-plans">
              {/* Plan 1 */}
              <div className="ax-modal-plan">
                <span className="ax-modal-plan__tier">Basic</span>
                <h4>Code Only</h4>
                <div className="ax-modal-plan__price">₹999</div>
                <p>
                  Get the complete source code and setup markdown guide. For self-starters who
                  compile locally.
                </p>
                <button
                  type="button"
                  onClick={() => handleSelectPackage("basic")}
                  className="ax-button ax-button--secondary w-full justify-center"
                >
                  Select Basic
                </button>
              </div>

              {/* Plan 2 */}
              <div className="ax-modal-plan ax-modal-plan--featured">
                <span className="ax-modal-plan__badge">Popular</span>
                <span className="ax-modal-plan__tier">Standard</span>
                <h4>Complete</h4>
                <div className="ax-modal-plan__price">₹1,499</div>
                <p>
                  Code + complete local environment setup + Vercel deployment + full written
                  project report/docs.
                </p>
                <button
                  type="button"
                  onClick={() => handleSelectPackage("complete")}
                  className="ax-button ax-button--primary w-full justify-center"
                >
                  Select Complete
                </button>
              </div>

              {/* Plan 3 */}
              <div className="ax-modal-plan">
                <span className="ax-modal-plan__tier">Premium</span>
                <h4>Complete + Call</h4>
                <div className="ax-modal-plan__price">₹1,999</div>
                <p>
                  Everything in Complete + a 1-on-1 Google Meet walkthrough call to explain all
                  codebase files and viva prep.
                </p>
                <button
                  type="button"
                  onClick={() => handleSelectPackage("complete_call")}
                  className="ax-button ax-button--secondary w-full justify-center"
                >
                  Select Premium
                </button>
              </div>
            </div>

            <div className="ax-modal-footer">
              <button
                type="button"
                onClick={onClose}
                className="ax-button ax-button--secondary"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="ax-modal-success">
            <div className="ax-modal-success__icon" aria-hidden="true">
              <Check size={32} />
            </div>
            <h4>Added to Cart</h4>
            <p>
              <strong>{project.name}</strong> (
              {selectedPlan === "basic"
                ? "Code Only"
                : selectedPlan === "complete"
                ? "Complete"
                : "Complete + Call"}
              ) has been added to your selection.
            </p>
            <div className="ax-modal-success__actions">
              <button
                type="button"
                onClick={() => {
                  setAdded(false);
                  onClose();
                }}
                className="ax-button ax-button--secondary"
              >
                Keep Browsing
              </button>
              <Link href="/cart" className="ax-button ax-button--primary">
                <span>Go to Cart &amp; Checkout</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
