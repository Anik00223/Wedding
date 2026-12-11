import { useEffect, useState } from 'react';
import { Volume2, VolumeX, RotateCcw } from 'lucide-react';
import { WEDDING } from '../config/wedding.js';

const NAV_ITEMS = [
  { href: '#our-story', label: 'Our Story' },
  { href: '#moments', label: 'Moments' },
  { href: '#celebration', label: 'Celebration' },
  { href: '#invitation', label: 'Invitation' },
  { href: '#rsvp', label: 'RSVP' },
];

export default function Navigation({
  visible,
  soundEnabled,
  onToggleSound,
  onReplayIntro,
}) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="site-header-inner">
        <a href="#top" className="brand-mark" aria-label="Priyanka & Ayanav top">
          <span className="brand-monogram">{WEDDING.couple.monogram}</span>
          <span className="brand-sub">26 · 01 · 2027</span>
        </a>

        <nav className="nav-links" aria-label="Wedding sections">
          {NAV_ITEMS.map((item) => (
            <a key={item.href} href={item.href} className="nav-link">
              {item.label}
            </a>
          ))}
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="icon-pill"
            onClick={onReplayIntro}
            title="Replay opening film"
            aria-label="Replay opening film"
          >
            <RotateCcw size={15} />
            <span className="pill-label hide-sm">Intro</span>
          </button>

          <button
            type="button"
            className={`icon-pill ${soundEnabled ? 'is-active' : ''}`}
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
            title={soundEnabled ? 'Sound On' : 'Sound Off'}
          >
            {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
            <span className="pill-label">{soundEnabled ? 'Sound On' : 'Sound'}</span>
          </button>
        </div>
      </div>

      <nav className="mobile-subnav" aria-label="Quick section jump">
        {NAV_ITEMS.map((item) => (
          <a key={item.href} href={item.href} className="mobile-subnav-link">
            {item.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
