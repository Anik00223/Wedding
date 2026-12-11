import { useEffect, useMemo, useState } from 'react';
import { WEDDING } from '../config/wedding.js';

function getTimeRemaining(targetIso) {
  const targetMs = new Date(targetIso).getTime();
  const diff = Math.max(0, targetMs - Date.now());
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    minutes: Math.floor((diff % 3600000) / 60000),
    seconds: Math.floor((diff % 60000) / 1000),
    reached: diff === 0,
  };
}

export default function Countdown({ onInteract }) {
  const [selectedKey, setSelectedKey] = useState('wedding');
  const activeEvent = useMemo(
    () => (selectedKey === 'wedding' ? WEDDING.events.wedding : WEDDING.events.reception),
    [selectedKey]
  );

  const [time, setTime] = useState(() => getTimeRemaining(activeEvent.countdownTargetIso));

  useEffect(() => {
    setTime(getTimeRemaining(activeEvent.countdownTargetIso));
    const timer = window.setInterval(() => {
      setTime(getTimeRemaining(activeEvent.countdownTargetIso));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeEvent.countdownTargetIso]);

  const handleSelect = (key) => {
    setSelectedKey(key);
    onInteract?.();
  };

  return (
    <section className="section countdown-section" aria-labelledby="countdown-heading">
      <div className="container">
        <div className="countdown-shell glass-panel reveal-up">
          <p className="eyebrow">COUNTDOWN IN INDIAN STANDARD TIME</p>
          <h2 id="countdown-heading" className="section-heading">
            Counting down to forever
          </h2>

          <div className="countdown-tabs" role="tablist" aria-label="Select event countdown">
            <button
              type="button"
              role="tab"
              aria-selected={selectedKey === 'wedding'}
              className={`countdown-tab ${selectedKey === 'wedding' ? 'is-active' : ''}`}
              onClick={() => handleSelect('wedding')}
            >
              <span>Wedding</span>
              <small>{WEDDING.events.wedding.shortDate}</small>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={selectedKey === 'reception'}
              className={`countdown-tab ${selectedKey === 'reception' ? 'is-active' : ''}`}
              onClick={() => handleSelect('reception')}
            >
              <span>Reception</span>
              <small>{WEDDING.events.reception.shortDate}</small>
            </button>
          </div>

          <div className="countdown-meta">
            <p className="countdown-event-title">{activeEvent.title}</p>
            <p className="countdown-event-sub">
              {activeEvent.displayDate} · {activeEvent.bengaliDate}
              {activeEvent.hospitalityTime ? ` · Hospitality begins ${activeEvent.hospitalityTime} IST` : ' · IST'}
            </p>
          </div>

          <div className="countdown-grid" aria-live="polite">
            {[
              { key: 'days', label: 'Days', value: String(time.days).padStart(2, '0') },
              { key: 'hours', label: 'Hours', value: String(time.hours).padStart(2, '0') },
              { key: 'minutes', label: 'Minutes', value: String(time.minutes).padStart(2, '0') },
              { key: 'seconds', label: 'Seconds', value: String(time.seconds).padStart(2, '0') },
            ].map((unit) => (
              <div key={unit.key} className="countdown-unit">
                <span className="countdown-digits">{unit.value}</span>
                <span className="countdown-label">{unit.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
