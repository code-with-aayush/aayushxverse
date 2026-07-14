"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CartSyncOnLogin } from "./CartSyncOnLogin";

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
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const isDarkStored = localStorage.getItem("theme") === "dark";
    const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    if (isDarkStored || (localStorage.getItem("theme") === null && systemDark)) {
      document.documentElement.classList.add("dark");
      setIsDark(true);
    } else {
      document.documentElement.classList.remove("dark");
      setIsDark(false);
    }
  }, []);

  const toggleDarkMode = () => {
    if (document.documentElement.classList.contains("dark")) {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
      setIsDark(false);
    } else {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
      setIsDark(true);
    }
  };

  // Render CartSyncOnLogin for logged-in users
  const shouldSync = !!user;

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

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  return (
    <>
      {shouldSync && <CartSyncOnLogin />}
      <header className={`site-header ${scrolled ? "scrolled" : ""}`}>
        <div className="site-header__inner">
          <Link href="/" className="site-header__brand" onClick={closeMobileMenu}>
          <span className="site-header__brand-mark">DP</span>
          <span className="site-header__brand-text">DevProjects</span>
        </Link>

        {/* Desktop Nav - visible on desktop, hidden on mobile/tablet via CSS */}
        <nav className="site-header__nav site-header__nav--desktop" aria-label="Primary">
          <Link href="/#projects" className={`site-header__link ${activeSection === "projects" ? "active" : ""}`}>Projects</Link>
          <Link href="/#pricing" className={`site-header__link ${activeSection === "pricing" ? "active" : ""}`}>Pricing</Link>
          <Link href="/#about" className={`site-header__link ${activeSection === "about" ? "active" : ""}`}>About</Link>
          <Link href={testimonialsHref} className={`site-header__link ${testimonialsActive ? "active" : ""}`}>Testimonials</Link>
          <Link href={customBuildHref} className={`site-header__link ${activeSection === "custom-build" ? "active" : ""}`}>Custom Build</Link>
        </nav>

        {/* Desktop Actions - visible on desktop, hidden on mobile/tablet via CSS */}
        <div className="site-header__actions--desktop" style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <button
            onClick={toggleDarkMode}
            className="theme-toggle-btn"
            aria-label="Toggle dark mode"
            style={{
              background: "none",
              border: "none",
              color: "var(--ink)",
              cursor: "pointer",
              padding: "6px",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "50%",
              width: "36px",
              height: "36px",
            }}
          >
            {isDark ? (
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
              </svg>
            )}
          </button>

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

        {/* Mobile Controls - visible on mobile/tablet, hidden on desktop via CSS */}
        <div className="site-header__mobile-controls" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <button
            onClick={toggleDarkMode}
            className="theme-toggle-btn"
            aria-label="Toggle dark mode"
            style={{
              background: "none",
              border: "none",
              color: "var(--ink)",
              cursor: "pointer",
              padding: "6px",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "50%",
              width: "36px",
              height: "36px",
            }}
          >
            {isDark ? (
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
              </svg>
            )}
          </button>

          {user && (
            <Link href="/cart" className="site-header__cart" aria-label={`Cart (${cartCount} item${cartCount === 1 ? "" : "s"})`} onClick={closeMobileMenu}>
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
          )}

          <button
            className="site-header__menu-toggle"
            aria-expanded={isMobileMenuOpen}
            aria-label="Toggle navigation menu"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? (
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer menu - visible on mobile/tablet, hidden on desktop via CSS */}
      {isMobileMenuOpen && (
        <div className="site-header__mobile-menu">
          <nav className="site-header__mobile-nav">
            <Link href="/#projects" className="site-header__mobile-link" onClick={closeMobileMenu}>Projects</Link>
            <Link href="/#pricing" className="site-header__mobile-link" onClick={closeMobileMenu}>Pricing</Link>
            <Link href="/#about" className="site-header__mobile-link" onClick={closeMobileMenu}>About</Link>
            <Link href={testimonialsHref} className="site-header__mobile-link" onClick={closeMobileMenu}>Testimonials</Link>
            <Link href={customBuildHref} className="site-header__mobile-link" onClick={closeMobileMenu}>Custom Build</Link>
            
            <div className="site-header__mobile-divider" />

            {user ? (
              <div className="site-header__mobile-user-details">
                {user.role === "admin" && (
                  <Link href="/admin" className="site-header__mobile-link" onClick={closeMobileMenu}>Admin Panel</Link>
                )}
                <Link href="/dashboard" className="site-header__mobile-link" onClick={closeMobileMenu}>
                  Dashboard
                </Link>
                <Link href="/api/auth/signout" className="site-header__mobile-link" onClick={closeMobileMenu} style={{ color: "var(--bad)" }}>
                  Logout
                </Link>
              </div>
            ) : (
              <Link href="/login" className="btn-primary" onClick={closeMobileMenu} style={{ width: "100%", textAlign: "center", marginTop: "8px" }}>
                Sign in
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
    </>
  );
}
