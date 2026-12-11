import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import OpeningSequence from './components/OpeningSequence.jsx';
import Navigation from './components/Navigation.jsx';
import StorySection from './components/StorySection.jsx';
import Gallery from './components/Gallery.jsx';
import DivineBlessing from './components/DivineBlessing.jsx';
import EventCards from './components/EventCards.jsx';
import Countdown from './components/Countdown.jsx';
import Invitation from './components/Invitation.jsx';
import RSVP from './components/RSVP.jsx';
import { useWeddingAudio } from './components/AudioController.jsx';
import { WEDDING, getGuestName } from './config/wedding.js';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const guestName = useMemo(() => getGuestName(), []);
  const [opened, setOpened] = useState(false);
  const [introInstance, setIntroInstance] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const userMutedRef = useRef(false);

  const mainRef = useRef(null);
  const lenisRef = useRef(null);

  useWeddingAudio(soundEnabled);

  const handleOpenInvitation = useCallback(() => {
    // Start supplied soundtrack on first guest interaction unless explicitly muted
    if (!userMutedRef.current) {
      setSoundEnabled(true);
    }
    setOpened(true);
    window.scrollTo(0, 0);
  }, []);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      userMutedRef.current = !next;
      return next;
    });
  }, []);

  const handleReplayIntro = useCallback(() => {
    setOpened(false);
    setIntroInstance((v) => v + 1);
    window.scrollTo(0, 0);
  }, []);

  const handleSubtleChime = useCallback(() => {}, []);

  useEffect(() => {
    document.body.style.overflow = opened ? '' : 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [opened]);

  useEffect(() => {
    if (!opened) return undefined;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const isRecordMode = new URLSearchParams(window.location.search).get('record') === '1';

    let lenis = null;
    let tickFn = null;

    if (!reducedMotion && !isRecordMode) {
      lenis = new Lenis({
        duration: 1.25,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.4,
      });
      lenisRef.current = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      tickFn = (time) => lenis.raf(time * 1000);
      gsap.ticker.add(tickFn);
      gsap.ticker.lagSmoothing(0);
    }

    const ctx = gsap.context(() => {
      if (reducedMotion) return;

      gsap.from('.hero-reveal', {
        opacity: 0,
        y: 26,
        filter: 'blur(6px)',
        stagger: 0.14,
        duration: 1.0,
        ease: 'power3.out',
        clearProps: 'filter',
      });

      gsap.utils.toArray('.reveal-up').forEach((el) => {
        gsap.from(el, {
          opacity: 0,
          y: 34,
          filter: 'blur(4px)',
          duration: 0.95,
          ease: 'power3.out',
          clearProps: 'filter',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        });
      });

      gsap.utils.toArray('.reveal-photo').forEach((el, idx) => {
        gsap.from(el, {
          opacity: 0,
          y: 36,
          clipPath: 'inset(10% 0% 10% 0% round 18px)',
          duration: 1.05,
          delay: (idx % 2) * 0.1,
          ease: 'power3.out',
          clearProps: 'clipPath',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        });
      });

      gsap.utils.toArray('.reveal-card').forEach((el, idx) => {
        gsap.from(el, {
          opacity: 0,
          y: 32,
          scale: 0.97,
          duration: 0.95,
          delay: idx * 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        });
      });

      gsap.utils.toArray('.parallax-photo').forEach((img) => {
        gsap.fromTo(
          img,
          { yPercent: -4 },
          {
            yPercent: 4,
            ease: 'none',
            scrollTrigger: {
              trigger: img.closest('.gallery-card') || img,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      });

      gsap.utils.toArray('.parallax-kailash').forEach((img) => {
        gsap.fromTo(
          img,
          { yPercent: -6, scale: 1.06 },
          {
            yPercent: 6,
            scale: 1.12,
            ease: 'none',
            scrollTrigger: {
              trigger: img.closest('.blessing-section') || img,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      });
    }, mainRef);

    // Expose scroll director for smooth automated 9:16 recording
    window.__WEDDING_SCROLL_DIRECTOR__ = {
      scrollToY: (y) => {
        window.scrollTo(0, y);
        ScrollTrigger.update();
      },
      maxScroll: () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight),
    };

    return () => {
      delete window.__WEDDING_SCROLL_DIRECTOR__;
      ctx.revert();
      if (tickFn) gsap.ticker.remove(tickFn);
      if (lenis) lenis.destroy();
      lenisRef.current = null;
    };
  }, [opened]);

  return (
    <div className="app-shell">
      {!opened && (
        <OpeningSequence
          key={introInstance}
          guestName={guestName}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
          onOpenInvitation={handleOpenInvitation}
        />
      )}

      <Navigation
        visible={opened}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onReplayIntro={handleReplayIntro}
      />

      <main ref={mainRef} className={`main-invitation ${opened ? 'is-visible' : 'is-hidden'}`}>
        <StorySection guestName={guestName} />
        <Gallery onInteract={handleSubtleChime} />
        <DivineBlessing />
        <EventCards />
        <Countdown onInteract={handleSubtleChime} />
        <Invitation onInteract={handleSubtleChime} />
        <RSVP guestName={guestName} onInteract={handleSubtleChime} />

        <footer className="site-footer">
          <div className="container footer-inner">
            <p className="footer-couple">
              {WEDDING.couple.brideFull} &amp; {WEDDING.couple.groomFull}
            </p>
            <p className="footer-blessing">
              {WEDDING.blessing.cardLine} · {WEDDING.venue.fullDisplay}
            </p>
            <p className="footer-signoff">
              {WEDDING.couple.signOffLead}, {WEDDING.couple.signOffFamily}
            </p>
          </div>
        </footer>
      </main>
    </div>
  );
}
