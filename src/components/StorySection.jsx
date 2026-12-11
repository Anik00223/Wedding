import { ArrowDown, Sparkles } from 'lucide-react';
import { WEDDING } from '../config/wedding.js';

export default function StorySection({ guestName }) {
  const leadPhoto = WEDDING.photos[0];

  return (
    <>
      {/* MAIN HERO AFTER OPENING THE INVITATION */}
      <section id="top" className="hero-section" aria-label="Wedding Hero">
        <div className="hero-media-wrap" aria-hidden="true">
          <img
            src={leadPhoto.src}
            alt=""
            className="hero-bg-photo"
            style={{ objectPosition: leadPhoto.objectPosition }}
          />
          <div className="hero-scrim" />
        </div>

        <div className="container hero-content">
          <div className="hero-editorial-grid">
            <div className="hero-card-panel">
              <p className="eyebrow hero-reveal">
                <Sparkles size={13} aria-hidden="true" />
                <span>WITH THE DIVINE BLESSINGS OF {WEDDING.blessing.deity.toUpperCase()}</span>
              </p>

              {guestName ? (
                <p className="hero-guest-greeting hero-reveal">
                  With love, we invite <span>{guestName}</span>
                </p>
              ) : (
                <p className="hero-guest-greeting hero-reveal">
                  A Sacred Union Blessed by Shiva &amp; Shakti
                </p>
              )}

              <h2 className="hero-names hero-reveal">
                <span>{WEDDING.couple.brideFull}</span>
                <span className="hero-amp">&amp;</span>
                <span>{WEDDING.couple.groomFull}</span>
              </h2>

              <div className="hero-dates-strip hero-reveal">
                <div>
                  <span className="strip-label">Wedding</span>
                  <strong>{WEDDING.events.wedding.displayDate}</strong>
                  <small>{WEDDING.events.wedding.bengaliDate}</small>
                </div>
                <span className="strip-sep" aria-hidden="true" />
                <div>
                  <span className="strip-label">Reception</span>
                  <strong>{WEDDING.events.reception.displayDate}</strong>
                  <small>{WEDDING.events.reception.note}</small>
                </div>
              </div>

              <a href="#our-story" className="hero-scroll-cue hero-reveal">
                <span>Enter our story</span>
                <ArrowDown size={16} />
              </a>
            </div>

            <figure className="hero-portrait-frame hero-reveal">
              <div className="hero-portrait-inner">
                <img
                  src={leadPhoto.src}
                  alt={leadPhoto.alt}
                  className="hero-portrait-img"
                  style={{ objectPosition: '50% 42%' }}
                />
              </div>
              <figcaption className="hero-portrait-caption">
                <span>{WEDDING.couple.bride} &amp; {WEDDING.couple.groom}</span>
                <small>{WEDDING.venue.locality}</small>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* SECTION B: OUR STORY */}
      <section id="our-story" className="section story-section" aria-labelledby="story-heading">
        <div className="story-glow-orb" aria-hidden="true" />
        <div className="container">
          <div className="story-inner reveal-up">
            <p className="eyebrow">OUR STORY</p>
            <h2 id="story-heading" className="story-heading">
              {WEDDING.blessing.storyHeading}
            </h2>
            <div className="ornate-divider" aria-hidden="true">
              <span />
              <i />
              <span />
            </div>
            <p className="story-copy">{WEDDING.blessing.storyBody}</p>
          </div>
        </div>
      </section>
    </>
  );
}
