import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { WEDDING } from '../config/wedding.js';

export default function Gallery({ onInteract }) {
  const [activeIndex, setActiveIndex] = useState(null);
  const photos = WEDDING.photos;
  const isRecordMode =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('record') === '1';

  const openLightbox = (index) => {
    onInteract?.();
    setActiveIndex(index);
  };

  const closeLightbox = useCallback(() => setActiveIndex(null), []);

  const showPrev = useCallback(() => {
    setActiveIndex((prev) => (prev === null ? null : (prev - 1 + photos.length) % photos.length));
  }, [photos.length]);

  const showNext = useCallback(() => {
    setActiveIndex((prev) => (prev === null ? null : (prev + 1) % photos.length));
  }, [photos.length]);

  useEffect(() => {
    if (activeIndex === null) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showPrev();
      if (e.key === 'ArrowRight') showNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, closeLightbox, showNext, showPrev]);

  const activePhoto = activeIndex !== null ? photos[activeIndex] : null;

  return (
    <section id="moments" className="section gallery-section" aria-labelledby="moments-heading">
      <div className="container">
        <div className="section-intro reveal-up">
          <p className="eyebrow">PRE-WEDDING MEMORIES</p>
          <h2 id="moments-heading" className="section-heading">
            Quiet Moments Together
          </h2>
          <p className="section-lead">
            Four cherished frames from our journey toward one shared forever.
          </p>
        </div>

        <div className="editorial-gallery">
          {photos.map((photo, index) => (
            <figure
              key={photo.id}
              className={`gallery-card gallery-slot-${index + 1} reveal-photo`}
            >
              <button
                type="button"
                className="gallery-trigger"
                onClick={() => openLightbox(index)}
                aria-label={`View full photograph: ${photo.caption}`}
              >
                <div className="gallery-media-frame">
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    className="gallery-img parallax-photo"
                    style={{ objectPosition: photo.objectPosition }}
                    loading={isRecordMode ? 'eager' : 'lazy'}
                    decoding="async"
                  />
                  <span className="gallery-expand-badge" aria-hidden="true">
                    <Expand size={15} />
                  </span>
                </div>

                <figcaption className="gallery-caption">
                  <span className="gallery-subcaption">{photo.subcaption}</span>
                  <strong className="gallery-title">{photo.caption}</strong>
                </figcaption>
              </button>
            </figure>
          ))}
        </div>
      </div>

      {activePhoto && (
        <div
          className="lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Full-screen pre-wedding photograph viewer"
          onClick={closeLightbox}
        >
          <div className="lightbox-dialog" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="lightbox-close"
              onClick={closeLightbox}
              aria-label="Close photograph viewer"
            >
              <X size={20} />
            </button>

            <div className="lightbox-stage">
              <button
                type="button"
                className="lightbox-nav lightbox-prev"
                onClick={showPrev}
                aria-label="Previous photograph"
              >
                <ChevronLeft size={22} />
              </button>

              <img
                src={activePhoto.src}
                alt={activePhoto.alt}
                className="lightbox-img"
              />

              <button
                type="button"
                className="lightbox-nav lightbox-next"
                onClick={showNext}
                aria-label="Next photograph"
              >
                <ChevronRight size={22} />
              </button>
            </div>

            <div className="lightbox-footer">
              <p className="lightbox-caption">{activePhoto.caption}</p>
              <span className="lightbox-counter">
                {activeIndex + 1} / {photos.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
