import { Calendar, Clock, Sparkles } from 'lucide-react';
import { WEDDING } from '../config/wedding.js';

export default function EventCards() {
  const cards = [
    {
      ...WEDDING.events.wedding,
      accent: 'shiva-gold',
      icon: Sparkles,
      detailLine: WEDDING.events.wedding.note,
    },
    {
      ...WEDDING.events.reception,
      accent: 'parvati-crimson',
      icon: Clock,
      detailLine: WEDDING.events.reception.note,
    },
  ];

  return (
    <section id="celebration" className="section events-section" aria-labelledby="events-heading">
      <div className="container">
        <div className="section-intro reveal-up">
          <p className="eyebrow">SACRED DATES</p>
          <h2 id="events-heading" className="section-heading">
            The Wedding &amp; Celebration
          </h2>
          <p className="section-lead">
            {WEDDING.blessing.sentiment}
          </p>
        </div>

        <div className="events-grid">
          {cards.map((event) => {
            const Icon = event.icon;
            return (
              <article key={event.id} className={`event-card ${event.accent} reveal-card`}>
                <div className="event-card-frame" aria-hidden="true" />
                <div className="event-card-top">
                  <span className="event-eyebrow">{event.eyebrow}</span>
                  <span className="event-badge">
                    <Icon size={15} />
                  </span>
                </div>

                <h3 className="event-title">{event.title}</h3>

                <div className="event-dates">
                  <p className="event-gregorian">
                    <Calendar size={16} aria-hidden="true" />
                    <span>{event.displayDate}</span>
                  </p>
                  <p className="event-bengali">{event.bengaliDate}</p>
                </div>

                <div className="event-divider" aria-hidden="true" />

                <p className="event-note">{event.detailLine}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
