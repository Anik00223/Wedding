import { useMemo, useState } from 'react';
import { Check, Copy, MessageCircle, Send } from 'lucide-react';
import { WEDDING } from '../config/wedding.js';

export default function RSVP({ guestName, onInteract }) {
  const [name, setName] = useState(guestName || '');
  const [attending, setAttending] = useState('Joyfully Accepting');
  const [guestsCount, setGuestsCount] = useState('2');
  const [eventChoice, setEventChoice] = useState('Both Wedding & Reception');
  const [note, setNote] = useState('');
  const [copied, setCopied] = useState(false);

  const greetingHeading = guestName
    ? `With love, we invite ${guestName}...`
    : 'With love, we invite you and your family...';

  const composedMessage = useMemo(() => {
    const sender = name.trim() || guestName || 'A Well-Wisher';
    const lines = [
      `Namaste! Warm greetings to ${WEDDING.couple.signOffFamily}.`,
      `RSVP for ${WEDDING.couple.bride} & ${WEDDING.couple.groom}'s Wedding Invitation:`,
      `• Guest / Family: ${sender}`,
      `• Response: ${attending}`,
      `• Attending: ${eventChoice}`,
      `• Party Size: ${guestsCount}`,
    ];
    if (note.trim()) {
      lines.push(`• Blessings & Note: ${note.trim()}`);
    }
    return lines.join('\n');
  }, [attending, eventChoice, guestName, guestsCount, name, note]);

  const whatsappUrl = useMemo(() => {
    const cleanNum = (WEDDING.rsvp.whatsappNumber || '').replace(/[^\d]/g, '');
    const encoded = encodeURIComponent(composedMessage);
    return cleanNum
      ? `https://wa.me/${cleanNum}?text=${encoded}`
      : `https://wa.me/?text=${encoded}`;
  }, [composedMessage]);

  const handleCopy = async () => {
    onInteract?.();
    try {
      await navigator.clipboard.writeText(composedMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="rsvp" className="section rsvp-section" aria-labelledby="rsvp-heading">
      <div className="container">
        <div className="rsvp-shell glass-panel reveal-up">
          <div className="rsvp-header">
            <p className="eyebrow">RSVP &amp; BLESSINGS</p>
            <h2 id="rsvp-heading" className="section-heading">
              {greetingHeading}
            </h2>
            <p className="section-lead">
              {WEDDING.blessing.sentiment}
            </p>
          </div>

          <form
            className="rsvp-form"
            onSubmit={(e) => {
              e.preventDefault();
              onInteract?.();
              window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
            }}
          >
            <div className="rsvp-grid">
              <label className="field">
                <span>Your Name or Family Name</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={guestName || 'e.g. Sharma Family'}
                  maxLength={64}
                />
              </label>

              <label className="field">
                <span>Number of Guests</span>
                <select value={guestsCount} onChange={(e) => setGuestsCount(e.target.value)}>
                  <option value="1 Guest">1 Guest</option>
                  <option value="2 Guests">2 Guests</option>
                  <option value="3 Guests">3 Guests</option>
                  <option value="4 Guests">4 Guests</option>
                  <option value="5+ Family Members">5+ Family Members</option>
                </select>
              </label>

              <label className="field">
                <span>Response</span>
                <select value={attending} onChange={(e) => setAttending(e.target.value)}>
                  <option value="Joyfully Accepting">Joyfully Accepting</option>
                  <option value="Sending Warm Blessings from Afar">Sending Warm Blessings from Afar</option>
                </select>
              </label>

              <label className="field">
                <span>Occasions Attending</span>
                <select value={eventChoice} onChange={(e) => setEventChoice(e.target.value)}>
                  <option value="Both Wedding & Reception">Both Wedding &amp; Reception</option>
                  <option value={`Wedding Ceremony (${WEDDING.events.wedding.shortDate})`}>
                    Wedding Ceremony ({WEDDING.events.wedding.shortDate})
                  </option>
                  <option value={`Reception & Wedding Feast (${WEDDING.events.reception.shortDate})`}>
                    Reception &amp; Wedding Feast ({WEDDING.events.reception.shortDate})
                  </option>
                </select>
              </label>
            </div>

            <label className="field field-full">
              <span>A Blessing or Message for {WEDDING.couple.bride} &amp; {WEDDING.couple.groom} (Optional)</span>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Share your blessings or arrival note..."
                maxLength={280}
              />
            </label>

            <div className="rsvp-preview" aria-label="WhatsApp message preview">
              <p className="rsvp-preview-label">Pre-filled WhatsApp RSVP</p>
              <pre className="rsvp-preview-text">{composedMessage}</pre>
            </div>

            <div className="rsvp-actions">
              <button type="submit" className="btn-gold">
                <MessageCircle size={18} />
                <span>Send RSVP on WhatsApp</span>
                <Send size={15} />
              </button>

              <button type="button" className="btn-outline" onClick={handleCopy}>
                {copied ? <Check size={17} /> : <Copy size={17} />}
                <span>{copied ? 'Message Copied' : 'Copy RSVP Message'}</span>
              </button>
            </div>

            {!WEDDING.rsvp.whatsappNumber && (
              <p className="rsvp-config-note">
                WhatsApp recipient is set to your contact chooser until the family adds their number in{' '}
                <code>src/config/wedding.js</code>.
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
