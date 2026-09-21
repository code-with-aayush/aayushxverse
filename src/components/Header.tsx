"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { AXVLogo } from "./AXVLogo";
import { motion, AnimatePresence } from "motion/react";
import { CartSyncOnLogin } from "./CartSyncOnLogin";
import { ThemeToggle } from "./ThemeToggle";

type SessionUser = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: "user" | "admin";
};

const NAV_ITEMS = [
  { href: "/projects", label: "Projects" },
  { href: "/resources", label: "Resources" },
  { href: "/notes", label: "Notes" },
  { href: "/blog", label: "Blog" },
  { href: "/tools", label: "Tools" },
  { href: "/about", label: "About" },
];

export function Header({ user }: { user: SessionUser | null }) {
  const [scrolled, setScrolled] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  const shouldSync = !!user;

  useEffect(() => {
    function updateCartCount() {
      try {
        const stored =
          localStorage.getItem("aayushxverse_cart") ||
          localStorage.getItem("devprojects_cart");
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
    }
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    // Lock body scroll when mobile menu is open
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [isMobileMenuOpen]);

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  // A section route stays highlighted while the reader is on one of its detail pages.
  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);


  return (
    <>
      {shouldSync && <CartSyncOnLogin />}
      <header className={`site-header ${scrolled ? "scrolled" : ""}`}>
        <div className="site-header__inner">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group text-decoration-none" onClick={closeMobileMenu}>
            <AXVLogo variant="mark" size={28} className="shrink-0 text-[var(--text)]" />
            <span className="text-lg font-bold text-[var(--text)]">Aayushxverse</span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8" aria-label="Primary">
            {NAV_ITEMS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={`ax-nav-link${isCurrent(href) ? " ax-nav-link--active" : ""}`}
                aria-current={isCurrent(href) ? "page" : undefined}
              >
                {label}
              </Link>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-3">
            <ThemeToggle />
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
                <Link href="/signout" className="site-header__link">Logout</Link>
              </div>
            ) : (
              <Link href="/login" className="nav-cta-btn">
                Get Started
              </Link>
            )}
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-3 md:hidden">
            <ThemeToggle />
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
              className="site-header__menu-toggle"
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
                {NAV_ITEMS.map(({ href, label }) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={closeMobileMenu}
                    className="site-header__mobile-link text-decoration-none"
                    aria-current={isCurrent(href) ? "page" : undefined}
                  >
                    {label}
                  </Link>
                ))}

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
                        href="/signout"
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
                        Login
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
