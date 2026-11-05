import Link from "next/link";
import { AXVLogo } from "./AXVLogo";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        {/* Brand column */}
        <div className="site-footer__brand-block">
          <div className="site-footer__logo-container">
            <AXVLogo variant="mark" size={22} className="site-footer__logo-icon" />
            <span>Aayushxverse</span>
          </div>
          <p style={{ fontSize: 13, color: "var(--rhine)", lineHeight: 1.6, marginTop: 8 }}>
            Practical developer guides, free study resources, and articles for students and early-career developers.
          </p>
          <p className="site-footer__copyright">
            © copyright Aayushxverse {new Date().getFullYear()}. All rights reserved.
          </p>
        </div>

        {/* Pages column */}
        <div className="site-footer__col">
          <h6>Pages</h6>
          <ul>
            <li><Link href="/resources">Resources</Link></li>
            <li><Link href="/tools">Tools</Link></li>
            <li><Link href="/notes">Notes</Link></li>
            <li><Link href="/blog">Blog</Link></li>
            <li><Link href="/projects">Projects</Link></li>
          </ul>
        </div>

        {/* Site column */}
        <div className="site-footer__col">
          <h6>Site</h6>
          <ul>
            <li><Link href="/about">About</Link></li>
            <li><Link href="/faq">FAQ</Link></li>
            <li><Link href="/custom-build">Custom build</Link></li>
          </ul>
        </div>

        {/* Socials column */}
        <div className="site-footer__col">
          <h6>Socials</h6>
          <ul>
            <li>
              <a href="https://instagram.com/aayushxverse" target="_blank" rel="noopener noreferrer">Instagram</a>
            </li>
          </ul>
        </div>

        {/* Account column */}
        <div className="site-footer__col">
          <h6>Account</h6>
          <ul>
            <li><Link href="/login">Login</Link></li>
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
