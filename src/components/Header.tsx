"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type SessionUser = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: "user" | "admin";
};

export function Header({ user, hasReviews = false }: { user: SessionUser | null; hasReviews?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    function updateCartCount() {
      try {
        const stored = localStorage.getItem("devprojects_cart");
        if (stored) {
          const parsed = JSON.parse(stored);
          setCartCount(Array.isArray(parsed) ? parsed.length : 0);
        } else {
          setCartCount(0);
        }
      } catch {
        setCartCount(0);
      }
    }

    updateCartCount();
    window.addEventListener("cart-updated", updateCartCount);
    return () => window.removeEventListener("cart-updated", updateCartCount);
  }, []);

  useEffect(() => {
    function handleScroll() {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }

      // ScrollSpy section detection
      const reviewsSectionId = hasReviews ? "reviews" : "feedback";
      const sections = ["projects", "pricing", "about", reviewsSectionId, "custom-build"];
      const scrollPosition = window.scrollY + 120; // offset for navbar height + buffer

      for (const sectionId of sections) {
        const el = document.getElementById(sectionId);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(sectionId);
            return;
          }
        }
      }
      if (window.scrollY < 200) {
        setActiveSection("");
      }
    }
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [hasReviews]);

  const testimonialsActive = hasReviews ? activeSection === "reviews" : activeSection === "feedback";
  const testimonialsHref = hasReviews ? "/#reviews" : "/#feedback";
  const customBuildHref = "/#custom-build";

  return (
    <header className={`site-header ${scrolled ? "scrolled" : ""}`}>
      <div className="site-header__inner">
        <Link href="/" className="site-header__brand">
          <span className="site-header__brand-mark">DP</span>
          <span>DevProjects</span>
        </Link>

        <nav className="site-header__nav" aria-label="Primary">
          <Link href="/#projects" className={`site-header__link ${activeSection === "projects" ? "active" : ""}`}>Projects</Link>
          <Link href="/#pricing" className={`site-header__link ${activeSection === "pricing" ? "active" : ""}`}>Pricing</Link>
          <Link href="/#about" className={`site-header__link ${activeSection === "about" ? "active" : ""}`}>About</Link>
          <Link href={testimonialsHref} className={`site-header__link ${testimonialsActive ? "active" : ""}`}>Testimonials</Link>
          <Link href={customBuildHref} className={`site-header__link ${activeSection === "custom-build" ? "active" : ""}`}>Custom Build</Link>
        </nav>

        {user ? (
          <div className="site-header__user">
            <Link href="/cart" className="site-header__cart" aria-label={`Cart (${cartCount} item${cartCount === 1 ? "" : "s"})`}>
              <svg
                className="site-header__cart-icon"
                viewBox="0 0 24 24"
                width="22"
                height="22"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="9" cy="20.5" r="1.25" />
                <circle cx="17.5" cy="20.5" r="1.25" />
                <path d="M3 3h2.25l2.3 11.3a1.5 1.5 0 0 0 1.47 1.2h8.9a1.5 1.5 0 0 0 1.47-1.18L20.8 7H6.1" />
              </svg>
              {cartCount > 0 && (
                <span className="site-header__cart-badge">{cartCount}</span>
              )}
            </Link>
            {user.role === "admin" && (
              <Link href="/admin" className="site-header__link">Admin</Link>
            )}
            <Link href="/dashboard" className="site-header__avatar" aria-label="Your account">
              {user.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={user.image} alt="" />
              ) : (
                (user.name?.[0] ?? user.email?.[0] ?? "?").toUpperCase()
              )}
            </Link>
            <Link href="/api/auth/signout" className="site-header__link">Logout</Link>
          </div>
        ) : (
          <Link href="/login" className="site-header__cta">
            Sign in →
          </Link>
        )}
      </div>
    </header>
  );
}
