import React from 'react';

export const Footer: React.FC = () => {
  const scrollTo = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="site-footer" aria-label="Footer">
      <div className="port-wrap footer-inner">
        <div className="footer-brand">
          <div className="footer-mark">
            <span className="footer-chip" aria-hidden="true">
              <span className="hud-logo-bar" />
              <span className="hud-logo-bar" />
              <span className="hud-logo-bar" />
            </span>
            <span className="footer-word">MONI</span>
          </div>
          <p className="footer-sub">ELECTRONIC MUSIC ARTIST · DJ · PRODUCER</p>
        </div>

        <nav className="footer-nav" aria-label="Footer navigation">
          <a href="#hero" onClick={scrollTo('hero')}>
            Top
          </a>
          <a href="#about" onClick={scrollTo('about')}>
            About
          </a>
          <a href="#mixes" onClick={scrollTo('mixes')}>
            Mixes
          </a>
          <a href="#gigs" onClick={scrollTo('gigs')}>
            Gig Guide
          </a>
          <a href="#gallery" onClick={scrollTo('gallery')}>
            Gallery
          </a>
          <a href="#bookings" onClick={scrollTo('bookings')}>
            Bookings
          </a>
        </nav>

        <div className="footer-socials" aria-label="Social channels (placeholder links)">
          <a href="#bookings" onClick={scrollTo('bookings')}>
            SoundCloud [Placeholder]
          </a>
          <span aria-hidden="true">·</span>
          <a href="#bookings" onClick={scrollTo('bookings')}>
            Resident Advisor [Placeholder]
          </a>
          <span aria-hidden="true">·</span>
          <a href="#bookings" onClick={scrollTo('bookings')}>
            Instagram [Placeholder]
          </a>
          <span aria-hidden="true">·</span>
          <a href="#bookings" onClick={scrollTo('bookings')}>
            Bandcamp [Placeholder]
          </a>
        </div>

        <div className="footer-bottom">
          <span>© 2027 MONI · ALL RIGHTS RESERVED</span>
          <span>LONDON / BERLIN [PLACEHOLDER]</span>
        </div>
      </div>
    </footer>
  );
};
