"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronRight, Code2, LayoutDashboard, LogOut, Menu, Settings, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { CartSyncOnLogin } from "./CartSyncOnLogin";

const drawerContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.05,
    },
  },
} as const;

const drawerItemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: [0.16, 1, 0.3, 1],
    },
  },
} as const;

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
  const [isProjectsExpanded, setIsProjectsExpanded] = useState(true);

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
      setScrolled(window.scrollY > 20);

      const reviewsSectionId = hasReviews ? "reviews" : "feedback";
      const sections = ["projects", "pricing", "about", reviewsSectionId, "custom-build"];
      const scrollPosition = window.scrollY + 120;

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
      if (window.scrollY < 200) setActiveSection("");
    }
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [hasReviews]);

  useEffect(() => {
    // Lock body scroll when mobile menu is open
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [isMobileMenuOpen]);

  const testimonialsActive = hasReviews ? activeSection === "reviews" : activeSection === "feedback";
  const testimonialsHref = hasReviews ? "/#reviews" : "/#feedback";
  const customBuildHref = "/#custom-build";

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  const getLinkClass = (sectionId: string, isTestimonials = false) => {
    const isActive = isTestimonials ? testimonialsActive : activeSection === sectionId;
    return `text-sm transition-colors duration-200 text-decoration-none ${isActive ? "text-white font-semibold" : "text-[#605E5E] hover:text-white font-medium"
      }`;
  };

  return (
    <>
      {shouldSync && <CartSyncOnLogin />}
      <header className={`site-header ${scrolled ? "scrolled" : ""}`}>
        <div className="site-header__inner">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group text-decoration-none" onClick={closeMobileMenu}>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#938A87] to-[#605E5E] flex items-center justify-center shrink-0">
              <Code2 className="w-4 h-4 text-[#0A0A0A]" />
            </div>
            <span className="text-lg font-bold text-white">DevProjects</span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8" aria-label="Primary">
            <Link href="/#projects" className={getLinkClass("projects")}>Projects</Link>
            <Link href="/#pricing" className={getLinkClass("pricing")}>Pricing</Link>
            <Link href="/#about" className={getLinkClass("about")}>About</Link>
            <Link href={testimonialsHref} className={getLinkClass(hasReviews ? "reviews" : "feedback", true)}>Testimonials</Link>
            <Link href={customBuildHref} className={getLinkClass("custom-build")}>Custom Build</Link>
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="site-header__user">
                <Link href="/cart" className="site-header__cart" aria-label={`Cart (${cartCount} item${cartCount === 1 ? "" : "s"})`}>
                  <svg className="site-header__cart-icon" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="9" cy="20.5" r="1.25" />
                    <circle cx="17.5" cy="20.5" r="1.25" />
                    <path d="M3 3h2.25l2.3 11.3a1.5 1.5 0 0 0 1.47 1.2h8.9a1.5 1.5 0 0 0 1.47-1.18L20.8 7H6.1" />
                  </svg>
                  {cartCount > 0 && <span className="site-header__cart-badge">{cartCount}</span>}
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
              <Link href="/login" className="nav-cta-btn">
                Get Started
              </Link>
            )}
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-3 md:hidden">
            {user && (
              <Link href="/cart" className="site-header__cart" aria-label={`Cart (${cartCount} item${cartCount === 1 ? "" : "s"})`} onClick={closeMobileMenu}>
                <svg className="site-header__cart-icon" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="9" cy="20.5" r="1.25" />
                  <circle cx="17.5" cy="20.5" r="1.25" />
                  <path d="M3 3h2.25l2.3 11.3a1.5 1.5 0 0 0 1.47 1.2h8.9a1.5 1.5 0 0 0 1.47-1.18L20.8 7H6.1" />
                </svg>
                {cartCount > 0 && <span className="site-header__cart-badge">{cartCount}</span>}
              </Link>
            )}

            <button
              className="w-10 h-10 flex items-center justify-center rounded-xl border border-[#363636]/30 text-[#605E5E] hover:text-white transition-colors"
              aria-expanded={isMobileMenuOpen}
              aria-label="Toggle navigation menu"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer menu (animated via motion/react) */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="site-header__mobile-menu"
            >
              <nav className="site-header__mobile-nav">
                <Link
                  href="/#projects"
                  onClick={closeMobileMenu}
                  className="site-header__mobile-link text-decoration-none"
                >
                  Projects
                </Link>

                <Link
                  href="/#pricing"
                  onClick={closeMobileMenu}
                  className="site-header__mobile-link text-decoration-none"
                >
                  Pricing
                </Link>

                <Link
                  href="/#about"
                  onClick={closeMobileMenu}
                  className="site-header__mobile-link text-decoration-none"
                >
                  About
                </Link>

                <Link
                  href={testimonialsHref}
                  onClick={closeMobileMenu}
                  className="site-header__mobile-link text-decoration-none"
                >
                  Testimonials
                </Link>

                <Link
                  href={customBuildHref}
                  onClick={closeMobileMenu}
                  className="site-header__mobile-link text-decoration-none"
                >
                  Custom Build
                </Link>

                {/* Footer Buttons Group */}
                <div className="mt-4 flex flex-col gap-3.5 w-full">
                  {user ? (
                    <>
                      {user.role === "admin" && (
                        <Link
                          href="/admin"
                          className="w-full flex items-center justify-center h-[52px] px-5 rounded-xl bg-[#605E5E] hover:bg-[#605E5E]/90 text-[#0A0A0A] text-sm font-semibold transition-colors text-decoration-none"
                          onClick={closeMobileMenu}
                        >
                          Admin Panel
                        </Link>
                      )}
                      <Link
                        href="/dashboard"
                        className="w-full flex items-center justify-center h-[52px] px-5 rounded-xl bg-[#605E5E] hover:bg-[#605E5E]/90 text-[#0A0A0A] text-sm font-semibold transition-colors text-decoration-none"
                        onClick={closeMobileMenu}
                      >
                        Dashboard
                      </Link>
                      <Link
                        href="/api/auth/signout"
                        className="w-full flex items-center justify-center h-[52px] px-5 rounded-xl bg-[#605E5E] hover:bg-[#605E5E]/90 text-[#0A0A0A] text-sm font-semibold transition-colors text-decoration-none"
                        onClick={closeMobileMenu}
                      >
                        Logout
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/login"
                        className="w-full flex items-center justify-center h-[52px] px-5 rounded-xl bg-[#605E5E] hover:bg-[#605E5E]/90 text-[#0A0A0A] text-sm font-semibold transition-colors text-decoration-none"
                        onClick={closeMobileMenu}
                      >
                        Sign in
                      </Link>
                    </>
                  )}
                </div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
