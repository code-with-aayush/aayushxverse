import Link from "next/link";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        {/* Brand column */}
        <div className="site-footer__brand-block">
          <div className="site-footer__logo-container">
            <span className="site-footer__logo-icon">A</span>
            <span>Aayushxverse</span>
          </div>
          <p style={{ fontSize: 13, color: "var(--rhine)", lineHeight: 1.6, marginTop: 8 }}>
            Real-world projects for B.Tech students who want to build, learn, and ace their viva.
          </p>
          <p className="site-footer__copyright">
            © copyright Aayushxverse {new Date().getFullYear()}. All rights reserved.
          </p>
        </div>

        {/* Pages column */}
        <div className="site-footer__col">
          <h6>Pages</h6>
          <ul>
            <li><Link href="/#projects">All Products</Link></li>
            <li><Link href="/#about">About</Link></li>
            <li><Link href="/#feedback">Reviews</Link></li>
            <li><Link href="/#pricing">Pricing</Link></li>
            <li><Link href="/#custom-build">Custom Build</Link></li>
          </ul>
        </div>

        {/* Socials column */}
        <div className="site-footer__col">
          <h6>Socials</h6>
          <ul>
            <li>
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer">Facebook</a>
            </li>
            <li>
              <a href="https://instagram.com/aayushxverse" target="_blank" rel="noopener noreferrer">Instagram</a>
            </li>
            <li>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer">Twitter</a>
            </li>
            <li>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer">LinkedIn</a>
            </li>
          </ul>
        </div>

        {/* Legal column */}
        <div className="site-footer__col">
          <h6>Legal</h6>
          <ul>
            <li><Link href="/login">Privacy Policy</Link></li>
            <li><Link href="/login">Terms of Service</Link></li>
            <li><Link href="/login">Cookie Policy</Link></li>
          </ul>
        </div>

        {/* Register column */}
        <div className="site-footer__col">
          <h6>Register</h6>
          <ul>
            <li><Link href="/login">Sign Up</Link></li>
            <li><Link href="/login">Login</Link></li>
            <li><Link href="/login">Forgot Password</Link></li>
          </ul>
        </div>
      </div>

      {/* Watermark */}
      <div className="site-footer__giant-text" aria-hidden="true">
        Aayushxverse
      </div>
    </footer>
  );
}
