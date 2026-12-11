import { useEffect, useState } from 'react';
import {
  CalendarCheck2,
  Download,
  ExternalLink,
  FileImage,
  HeartHandshake,
  MapPin,
  X,
} from 'lucide-react';
import { WEDDING } from '../config/wedding.js';

function downloadIcsFile() {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const { wedding, reception } = WEDDING.events;
  const venue = WEDDING.venue.fullDisplay;

  const events = [
    {
      uid: 'priyanka-ayanav-wedding-20270126@sacredunion',
      dtstart: `DTSTART;VALUE=DATE:${wedding.isoDate.replace(/-/g, '')}`,
      dtend: `DTEND;VALUE=DATE:${wedding.calendarEndIso.replace(/-/g, '')}`,
      summary: `${WEDDING.couple.bride} & ${WEDDING.couple.groom} — ${wedding.title}`,
      description: `${WEDDING.blessing.cardLine} ${wedding.bengaliDate}. ${WEDDING.blessing.sentiment}`,
    },
    {
      uid: 'priyanka-ayanav-reception-20270130@sacredunion',
      dtstart: `DTSTART;VALUE=DATE:${reception.isoDate.replace(/-/g, '')}`,
      dtend: `DTEND;VALUE=DATE:${reception.calendarEndIso.replace(/-/g, '')}`,
      summary: `${WEDDING.couple.bride} & ${WEDDING.couple.groom} — ${reception.title}`,
      description: `${reception.bengaliDate}. ${reception.note} ${WEDDING.blessing.sentiment}`,
    },
  ];

  const vevents = events
    .map((ev) =>
      [
        'BEGIN:VEVENT',
        `UID:${ev.uid}`,
        `DTSTAMP:${stamp}`,
        ev.dtstart,
        ev.dtend,
        `SUMMARY:${ev.summary}`,
        `DESCRIPTION:${ev.description}`,
        `LOCATION:${venue}`,
        'END:VEVENT',
      ].join('\r\n')
    )
    .join('\r\n');

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Priyanka Deb & Ayanav Purkayastha//Wedding Invitation//EN',
    'CALSCALE:GREGORIAN',
    vevents,
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'priyanka-ayanav-wedding.ics';
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export default function Invitation({ onInteract }) {
  const [savedNotice, setSavedNotice] = useState(false);
  const [viewerOpen, setViewerOpen] = useState(false);

  useEffect(() => {
    if (!viewerOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setViewerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewerOpen]);

  const handleSaveDate = () => {
    onInteract?.();
    downloadIcsFile();
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 3200);
  };

  const handleDownloadIcs = () => {
    onInteract?.();
    downloadIcsFile();
  };

  return (
    <section
      id="invitation"
      className="section invitation-section"
      aria-labelledby="final-invitation-heading"
    >
      <div className="container">
        <div className="final-parchment-card reveal-up">
          <div className="parchment-grain" aria-hidden="true" />
          <div className="final-card-border" aria-hidden="true" />

          <p className="eyebrow dark-eyebrow">WITH DIVINE BLESSINGS</p>
          <p className="final-blessing-top">{WEDDING.blessing.cardLine}</p>

          <h2 id="final-invitation-heading" className="final-couple-names">
            <span>{WEDDING.couple.brideFull}</span>
            <span className="final-amp">&amp;</span>
            <span>{WEDDING.couple.groomFull}</span>
          </h2>

          <div className="final-events-summary">
            <div className="final-event-col">
              <span className="final-col-kicker">{WEDDING.events.wedding.title}</span>
              <strong>{WEDDING.events.wedding.displayDate}</strong>
              <span>{WEDDING.events.wedding.bengaliDate}</span>
            </div>

            <div className="final-event-sep" aria-hidden="true" />

            <div className="final-event-col">
              <span className="final-col-kicker">{WEDDING.events.reception.title}</span>
              <strong>{WEDDING.events.reception.displayDate}</strong>
              <span>{WEDDING.events.reception.bengaliDate}</span>
              <span className="final-hospitality">{WEDDING.events.reception.note}</span>
            </div>
          </div>

          <div className="final-venue-box">
            <p className="final-venue-label">
              <MapPin size={16} aria-hidden="true" />
              <span>Venue</span>
            </p>
            <p className="final-venue-name">{WEDDING.venue.name}</p>
            <p className="final-venue-locality">{WEDDING.venue.locality}</p>
          </div>

          <blockquote className="final-sentiment">
            “{WEDDING.blessing.sentiment}”
          </blockquote>

          <div className="final-signoff">
            <span>{WEDDING.couple.signOffLead},</span>
            <strong>{WEDDING.couple.signOffFamily}</strong>
          </div>

          <div className="final-actions-grid">
            <button type="button" className="btn-burgundy" onClick={handleSaveDate}>
              <CalendarCheck2 size={17} />
              <span>{savedNotice ? 'Dates Saved (.ics)' : 'Save the Date'}</span>
            </button>

            <button type="button" className="btn-parchment-outline" onClick={handleDownloadIcs}>
              <Download size={17} />
              <span>Download Calendar (.ics)</span>
            </button>

            <a
              href={WEDDING.venue.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-parchment-outline"
              onClick={() => onInteract?.()}
            >
              <MapPin size={17} />
              <span>View Area on Google Maps</span>
              <ExternalLink size={14} />
            </a>

            <a href="#rsvp" className="btn-parchment-outline" onClick={() => onInteract?.()}>
              <HeartHandshake size={17} />
              <span>RSVP Now</span>
            </a>
          </div>

          <div className="original-card-bar">
            <button
              type="button"
              className="original-viewer-btn"
              onClick={() => {
                onInteract?.();
                setViewerOpen(true);
              }}
            >
              <FileImage size={17} />
              <span>View Original Wedding Invitation Card</span>
            </button>
          </div>
        </div>
      </div>

      {viewerOpen && (
        <div
          className="lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Original wedding invitation viewer"
          onClick={() => setViewerOpen(false)}
        >
          <div className="lightbox-dialog original-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="original-dialog-header">
              <span>Original Printed Invitation — {WEDDING.couple.bride} &amp; {WEDDING.couple.groom}</span>
              <div className="original-dialog-tools">
                <a
                  href={WEDDING.assets.originalInvitationPdf}
                  download="Priyanka-Ayanav-Original-Invitation.pdf"
                  className="original-pdf-link"
                >
                  <Download size={15} />
                  <span>PDF</span>
                </a>
                <button
                  type="button"
                  className="lightbox-close inline-close"
                  onClick={() => setViewerOpen(false)}
                  aria-label="Close original invitation viewer"
                >
                  <X size={19} />
                </button>
              </div>
            </div>

            <div className="original-image-scroll">
              <img
                src={WEDDING.assets.originalInvitationImage}
                alt="Original printed Bengali and English wedding invitation of Priyanka and Ayanav"
                className="original-invitation-img"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
