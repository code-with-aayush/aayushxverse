import Link from "next/link";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__brand-block">
          <div className="site-footer__logo">
            <span className="site-footer__logo-mark">DP</span>
            <span>DevProjects</span>
          </div>
          <p className="site-footer__tagline">
            Production-grade BTech final year projects. Built once, used forever, defended confidently.
          </p>
        </div>

        <div className="site-footer__col">
          <h6>Catalog</h6>
          <ul>
            <li><Link href="/">All projects</Link></li>
            <li><Link href="/#pricing">Pricing plans</Link></li>
            <li><Link href="/#how">How it works</Link></li>
          </ul>
        </div>

        <div className="site-footer__col">
          <h6>Account</h6>
          <ul>
            <li><Link href="/login">Sign in</Link></li>
            <li><Link href="/dashboard">Dashboard</Link></li>
            <li><Link href="/custom-build">Custom Build</Link></li>
          </ul>
        </div>

        <div className="site-footer__col">
          <h6>Connect</h6>
          <div className="site-footer__social" style={{ marginTop: "4px" }}>
            <a
              href="https://www.instagram.com/aayushxverse/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              title="Instagram @aayushxverse"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="2" width="20" height="20" rx="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
              </svg>
            </a>
          </div>
          <p style={{ marginTop: "16px", fontSize: "13px", color: "#71717A", lineHeight: "1.5" }}>
            Replies in under 4 hours during IST business hours.
          </p>
        </div>
      </div>

      <div className="site-footer__bottom">
        <span>© {new Date().getFullYear()} DevProjects. All projects delivered with source code ownership transferred on payment.</span>
        <span>Made in India 🇮🇳</span>
      </div>
    </footer>
  );
}
