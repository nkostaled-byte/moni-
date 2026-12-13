import React, { useState } from 'react';
import { GIGS_LIST, GigItem } from '../data/portfolio';
import { SectionHeader } from './SectionHeader';

type FilterType = 'all' | 'club' | 'festival';

interface GigGuideSectionProps {
  onSelectGigForBooking?: (gigLabel: string) => void;
}

export const GigGuideSection: React.FC<GigGuideSectionProps> = ({
  onSelectGigForBooking,
}) => {
  const [filter, setFilter] = useState<FilterType>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const visibleGigs =
    filter === 'all' ? GIGS_LIST : GIGS_LIST.filter((g) => g.category === filter);

  const handleBookClick = (gig: GigItem) => {
    if (onSelectGigForBooking) {
      onSelectGigForBooking(`${gig.date} · ${gig.city} (${gig.venue})`);
    }
    document.getElementById('bookings')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="gigs" className="port-section gigs-section" aria-label="Gig guide">
      <div className="port-wrap">
        <SectionHeader
          indexLabel="03 — GIG GUIDE"
          title="Upcoming appearances & 2027 schedule."
          subtitle="Placeholder dates — connect ticketing or Resident Advisor event links."
        />

        <div className="gig-filters" role="group" aria-label="Filter appearances by type">
          {(
            [
              { id: 'all', label: 'ALL DATES' },
              { id: 'club', label: 'CLUBS' },
              { id: 'festival', label: 'FESTIVALS' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`gig-filter-btn ${filter === tab.id ? 'is-active' : ''}`}
              onClick={() => setFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="gig-table">
          {visibleGigs.map((gig) => {
            const isOpen = expandedId === gig.id;
            return (
              <div key={gig.id} className="gig-item">
                <div className="gig-row">
                  <div className="gig-date-col">
                    <span className="gig-date">{gig.date}</span>
                    <span className="gig-day">{gig.day}</span>
                  </div>

                  <div className="gig-loc-col">
                    <span className="gig-city">{gig.city}</span>
                    <span className="gig-venue">{gig.venue}</span>
                  </div>

                  <div className="gig-event-col">
                    <span className="gig-event">{gig.event}</span>
                    <span className="gig-billing">{gig.billing}</span>
                  </div>

                  <div className="gig-action-col">
                    <button
                      type="button"
                      className="gig-btn"
                      aria-expanded={isOpen}
                      onClick={() => setExpandedId(isOpen ? null : gig.id)}
                    >
                      {isOpen ? 'CLOSE' : 'EVENT INFO ↗'}
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="gig-drawer">
                    <div className="gig-drawer-meta">
                      <span>STATUS: {gig.status}</span>
                      <span aria-hidden="true">·</span>
                      <span>SET FORMAT: {gig.billing}</span>
                      <span aria-hidden="true">·</span>
                      <span>PLACEHOLDER EVENT LINK</span>
                    </div>
                    <button
                      type="button"
                      className="gig-drawer-link"
                      onClick={() => handleBookClick(gig)}
                    >
                      PRESS / GUESTLIST INQUIRY →
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
