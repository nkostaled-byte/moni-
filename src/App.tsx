import React, { useEffect, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { BookingsSection } from './components/BookingsSection';
import { Footer } from './components/Footer';
import { GallerySection } from './components/GallerySection';
import { GigGuideSection } from './components/GigGuideSection';
import { HeroSection } from './components/HeroSection';
import { MixesSection } from './components/MixesSection';

const NAV_ITEMS = [
  { id: 'hero', label: 'HOME' },
  { id: 'about', label: 'ABOUT' },
  { id: 'mixes', label: 'MIXES' },
  { id: 'gigs', label: 'GIG GUIDE' },
  { id: 'gallery', label: 'GALLERY' },
  { id: 'bookings', label: 'BOOKING', isPrimary: true },
];

export default function App() {
  const [bookingPrefill, setBookingPrefill] = useState('');
  const [activeId, setActiveId] = useState('hero');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Scroll spy for active section
  useEffect(() => {
    const handleScroll = () => {
      const sections = ['hero', 'about', 'mixes', 'gigs', 'gallery', 'bookings'];
      const scrollY = window.scrollY;
      const windowH = window.innerHeight;

      for (let i = sections.length - 1; i >= 0; i--) {
        const id = sections[i];
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= windowH * 0.35) {
            setActiveId(id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollTo = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="site-shell">
      {/* Persistent Top Viewport HUD */}
      <a
        href="#hero"
        className="hud-logo rv"
        aria-label="MONI home"
        onClick={scrollTo('hero')}
      >
        <span className="hud-logo-bar" />
        <span className="hud-logo-bar" />
        <span className="hud-logo-bar" />
      </a>

      {/* Desktop Navigation Bar */}
      <nav className="hud-nav rv" aria-label="Primary">
        {NAV_ITEMS.map((item) => {
          const isActive = activeId === item.id;
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={scrollTo(item.id)}
              className={`${isActive ? 'is-active-nav' : ''} ${
                item.isPrimary ? 'nav-booking-btn' : ''
              }`}
            >
              {item.label}
            </a>
          );
        })}
      </nav>

      {/* Mobile Menu Toggle Button */}
      <button
        type="button"
        className="mobile-menu-toggle rv"
        aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={mobileMenuOpen}
        onClick={() => setMobileMenuOpen((prev) => !prev)}
      >
        <span>{mobileMenuOpen ? '✕ CLOSE' : '☰ MENU'}</span>
      </button>

      {/* Refined Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="mobile-drawer" role="dialog" aria-label="Mobile navigation">
          <div className="mobile-drawer-inner">
            <div className="mobile-drawer-head">
              <span className="spec-sq" aria-hidden="true" />
              <span className="mobile-drawer-title">MONI NAVIGATION</span>
              <button
                type="button"
                className="mobile-drawer-close"
                onClick={() => setMobileMenuOpen(false)}
              >
                ×
              </button>
            </div>
            <div className="mobile-drawer-links">
              {NAV_ITEMS.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={scrollTo(item.id)}
                    className={`mobile-nav-link ${isActive ? 'is-active-nav' : ''} ${
                      item.isPrimary ? 'mobile-nav-booking' : ''
                    }`}
                  >
                    {item.label}
                    {isActive && <span className="mobile-nav-indicator" />}
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <main>
        <HeroSection />
        <AboutSection />
        <MixesSection />
        <GigGuideSection onSelectGigForBooking={(label) => setBookingPrefill(label)} />
        <GallerySection />
        <BookingsSection prefillContext={bookingPrefill} />
      </main>

      <Footer />
    </div>
  );
}
