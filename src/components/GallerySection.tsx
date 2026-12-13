import React, { useEffect, useState } from 'react';
import { GALLERY_ITEMS, GalleryItem } from '../data/portfolio';
import { SectionHeader } from './SectionHeader';

export const GallerySection: React.FC = () => {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const selectedItem: GalleryItem | null =
    selectedIdx !== null ? GALLERY_ITEMS[selectedIdx] ?? null : null;

  useEffect(() => {
    if (selectedIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedIdx(null);
      } else if (e.key === 'ArrowRight') {
        setSelectedIdx((i) => (i === null ? null : (i + 1) % GALLERY_ITEMS.length));
      } else if (e.key === 'ArrowLeft') {
        setSelectedIdx((i) =>
          i === null ? null : (i - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIdx]);

  return (
    <section id="gallery" className="port-section gallery-section" aria-label="Gallery">
      <div className="port-wrap">
        <SectionHeader
          indexLabel="04 — GALLERY"
          title="Live booth frames, studio studies, and artist photography."
          subtitle="Click any frame to open the full-resolution contact sheet viewer."
        />

        <div className="gal-grid">
          {GALLERY_ITEMS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              className="gal-card"
              onClick={() => setSelectedIdx(idx)}
              aria-label={`Open ${item.caption}`}
            >
              <div className="gal-media">
                <img
                  src={item.src}
                  alt={item.alt}
                  loading="lazy"
                  className="gal-img-cover"
                  style={{ objectPosition: item.objectPosition ?? '50% 50%' }}
                />
                <span className="gal-frame-badge">{item.frame}</span>
              </div>
              <div className="gal-meta">
                <span className="gal-caption">{item.caption}</span>
                <span className="gal-loc">{item.location}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {selectedItem && selectedIdx !== null && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={selectedItem.caption}
          onClick={() => setSelectedIdx(null)}
        >
          <div className="lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <div className="lightbox-top">
              <div className="lightbox-id">
                <span className="spec-sq" aria-hidden="true" />
                <span>{selectedItem.frame}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedItem.credit}</span>
              </div>
              <button
                type="button"
                className="lightbox-close"
                aria-label="Close image viewer"
                onClick={() => setSelectedIdx(null)}
              >
                ×
              </button>
            </div>

            <div className="lightbox-media">
              <img src={selectedItem.src} alt={selectedItem.alt} />
            </div>

            <div className="lightbox-foot">
              <div>
                <div className="lightbox-cap">{selectedItem.caption}</div>
                <div className="lightbox-loc">{selectedItem.location}</div>
              </div>
              <div className="lightbox-nav">
                <button
                  type="button"
                  className="lightbox-nav-btn"
                  aria-label="Previous image"
                  onClick={() =>
                    setSelectedIdx(
                      (selectedIdx - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
                    )
                  }
                >
                  ← PREV
                </button>
                <button
                  type="button"
                  className="lightbox-nav-btn"
                  aria-label="Next image"
                  onClick={() =>
                    setSelectedIdx((selectedIdx + 1) % GALLERY_ITEMS.length)
                  }
                >
                  NEXT →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
