'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, ArrowRight, Phone } from 'lucide-react';

export default function Header({ darkHeader = false }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const navLinks = [
    ['/services', 'Services'],
    ['/projects', 'Projects'],
    ['/before-after', 'Before & After'],
    ['/process', 'Process'],
    ['/about', 'About'],
    ['/contact', 'Contact'],
  ];

  const isContactPage = pathname === '/contact';
  const useDarkText = scrolled || darkHeader;
  const headerClass = [
    'site-hdr',
    scrolled ? 'site-hdr--scrolled' : '',
    useDarkText ? 'site-hdr--dark-text' : 'site-hdr--light-text',
  ].filter(Boolean).join(' ');

  return (
    <header className={headerClass}>
      <div className="site-hdr__inner">
        <Link
          href="/"
          className="site-hdr__brand"
          aria-label="DC-EPOXY Home"
          onClick={() => setMenuOpen(false)}
        >
          <span className="site-hdr__mark" aria-hidden="true">DC</span>
          <span className="site-hdr__wordmark">
            DC<span className="site-hdr__hyphen">-</span>EPOXY
          </span>
        </Link>

        <nav className="desktop-nav site-hdr__nav" aria-label="Primary navigation">
          {navLinks.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              className={`site-hdr__link ${pathname === href ? 'site-hdr__link--active' : ''}`}
              aria-current={pathname === href ? 'page' : undefined}
            >
              {label}
            </Link>
          ))}
          {isContactPage ? (
            <a href="tel:+971553044852" className="button button--copper site-hdr__cta" style={{ whiteSpace: 'nowrap' }}>
              <Phone size={14} aria-hidden="true" /> +971 55 304 4852
            </a>
          ) : (
            <Link href="/contact" className="button button--copper site-hdr__cta">
              Book a Quote <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
            </Link>
          )}
        </nav>

        <button
          className="mobile-toggle site-hdr__toggle"
          type="button"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-drawer"
        >
          {menuOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
        </button>
      </div>

      {menuOpen && (
        <nav id="mobile-nav-drawer" className="site-hdr__mobile" aria-label="Mobile navigation">
          {navLinks.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              className={`site-hdr__mobile-link ${pathname === href ? 'site-hdr__mobile-link--active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              {label}
            </Link>
          ))}
          <a
            href="tel:+971553044852"
            className="site-hdr__mobile-phone"
            onClick={() => setMenuOpen(false)}
          >
            <Phone size={16} aria-hidden="true" /> +971 55 304 4852
          </a>
          {!isContactPage && (
            <Link
              href="/contact"
              className="button button--copper"
              onClick={() => setMenuOpen(false)}
              style={{ marginTop: '0.5rem', width: 'fit-content' }}
            >
              Book a Quote <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
            </Link>
          )}
        </nav>
      )}
    </header>
  );
}
