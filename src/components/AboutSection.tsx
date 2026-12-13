import React from 'react';
import { ABOUT_CONTENT } from '../data/portfolio';
import { SectionHeader } from './SectionHeader';

export const AboutSection: React.FC = () => {
  return (
    <section id="about" className="port-section about-section" aria-label="About MONI">
      <div className="port-wrap">
        <SectionHeader
          indexLabel={ABOUT_CONTENT.eyebrow}
          title={ABOUT_CONTENT.heading}
        />

        <div className="about-grid">
          <div className="about-prose">
            <p className="about-lead">{ABOUT_CONTENT.lead}</p>
            {ABOUT_CONTENT.paragraphs.map((p, idx) => (
              <p key={idx} className="about-body">
                {p}
              </p>
            ))}

            <div className="about-influences">
              <span className="about-inf-label">SONIC COORDINATES</span>
              <div className="about-inf-list">
                <span>DETROIT ELECTRO</span>
                <span aria-hidden="true">·</span>
                <span>DUB TECHNO</span>
                <span aria-hidden="true">·</span>
                <span>UK BROKEN BEAT</span>
                <span aria-hidden="true">·</span>
                <span>ANALOG HARDWARE</span>
              </div>
            </div>
          </div>

          <aside className="about-dossier" aria-label="Artist dossier">
            <div className="dossier-hatch" aria-hidden="true" />
            <div className="dossier-head">
              <span className="spec-sq" aria-hidden="true" />
              <span className="dossier-kicker">ARTIST DOSSIER</span>
            </div>

            <dl className="dossier-list">
              {ABOUT_CONTENT.dossier.map((item) => (
                <div key={item.label} className="dossier-row">
                  <dt>{item.label}</dt>
                  <dd>{item.value}</dd>
                </div>
              ))}
            </dl>

            <a
              href="#bookings"
              className="dossier-cta"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('bookings')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              BOOKINGS &amp; PRESS ↗
            </a>
          </aside>
        </div>
      </div>
    </section>
  );
};
