import React, { useEffect, useState } from 'react';
import { SectionHeader } from './SectionHeader';

interface BookingsSectionProps {
  prefillContext?: string;
}

export const BookingsSection: React.FC<BookingsSectionProps> = ({
  prefillContext = '',
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [eventVenue, setEventVenue] = useState('');
  const [dateCity, setDateCity] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (prefillContext) {
      setDateCity(prefillContext);
      setSubmitted(false);
    }
  }, [prefillContext]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!name.trim() || !trimmedEmail || !eventVenue.trim() || !message.trim()) {
      setError('Please complete all required fields before submitting.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid contact email address.');
      return;
    }
    setError(null);
    setSubmitted(true);
  };

  const resetForm = () => {
    setName('');
    setEmail('');
    setEventVenue('');
    setDateCity('');
    setMessage('');
    setError(null);
    setSubmitted(false);
  };

  return (
    <section id="bookings" className="port-section bookings-section" aria-label="Bookings">
      <div className="port-wrap">
        <SectionHeader
          indexLabel="05 — BOOKINGS"
          title="Worldwide club, festival, and press enquiries."
          subtitle="Direct representation desk — placeholder addresses below for routing setup."
        />

        <div className="book-grid">
          <div className="book-info">
            <div className="book-block">
              <span className="book-label">GLOBAL BOOKINGS [PLACEHOLDER]</span>
              <a href="mailto:bookings@moni-artist.example" className="book-link">
                bookings@moni-artist.example
              </a>
              <p className="book-note">Club shows, festivals, extended 4-hour rooms, and hybrid sets.</p>
            </div>

            <div className="book-block">
              <span className="book-label">PRESS, RADIO &amp; PROMOS [PLACEHOLDER]</span>
              <a href="mailto:press@moni-artist.example" className="book-link">
                press@moni-artist.example
              </a>
              <p className="book-note">Editorial interviews, guest mixes, and label promo submissions.</p>
            </div>

            <div className="book-rider">
              <div className="book-rider-head">
                <span className="spec-sq" aria-hidden="true" />
                <span>STANDARD BOOTH RIDER [PLACEHOLDER]</span>
              </div>
              <p className="book-rider-copy">
                2× Technics SL-1210 MK2/MK7 · 3× CDJ-3000 · 1× 4-Channel Analog Rotary or Allen &amp; Heath Xone:96 · Isolated Turntable Plinth
              </p>
            </div>
          </div>

          <div className="book-form-wrap">
            {submitted ? (
              <div className="book-confirm" role="status">
                <div className="book-confirm-head">
                  <span className="spec-sq" aria-hidden="true" />
                  <span>ENQUIRY LOGGED [PREVIEW]</span>
                </div>
                <p className="book-confirm-copy">
                  Thank you, {name}. Your booking brief for <strong>{eventVenue}</strong> has been prepared in preview mode. Connect your preferred mail endpoint or agency CRM to dispatch live emails.
                </p>
                <button type="button" className="book-reset-btn" onClick={resetForm}>
                  SEND ANOTHER ENQUIRY
                </button>
              </div>
            ) : (
              <form className="book-form" onSubmit={handleSubmit} noValidate>
                <div className="form-row-2">
                  <label className="form-field">
                    <span className="form-label">NAME / PROMOTER *</span>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Mercer"
                      required
                    />
                  </label>

                  <label className="form-field">
                    <span className="form-label">EMAIL ADDRESS *</span>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="promoter@club.example"
                      required
                    />
                  </label>
                </div>

                <div className="form-row-2">
                  <label className="form-field">
                    <span className="form-label">VENUE / FESTIVAL *</span>
                    <input
                      type="text"
                      value={eventVenue}
                      onChange={(e) => setEventVenue(e.target.value)}
                      placeholder="Room 2 / Warehouse"
                      required
                    />
                  </label>

                  <label className="form-field">
                    <span className="form-label">DATE &amp; CITY</span>
                    <input
                      type="text"
                      value={dateCity}
                      onChange={(e) => setDateCity(e.target.value)}
                      placeholder="14 Mar 2027 · Berlin"
                    />
                  </label>
                </div>

                <label className="form-field">
                  <span className="form-label">EVENT DETAILS / SET FORMAT *</span>
                  <textarea
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share set length, billing, capacity, and technical notes..."
                    required
                  />
                </label>

                {error && (
                  <p className="form-error" role="alert">
                    {error}
                  </p>
                )}

                <button type="submit" className="form-submit">
                  SUBMIT ENQUIRY ↗
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
