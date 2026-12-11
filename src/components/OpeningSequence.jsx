import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { Sparkles, Volume2, VolumeX } from 'lucide-react';
import DivineScene from './DivineScene.jsx';
import LivingUnionScene from './LivingUnionScene.jsx';
import { WEDDING } from '../config/wedding.js';

export default function OpeningSequence({
  guestName,
  soundEnabled,
  onToggleSound,
  onOpenInvitation,
  onCardReveal,
}) {
  const rootRef = useRef(null);
  const cameraRef = useRef(null);
  const bgRef = useRef(null);
  const shivaRef = useRef(null);
  const parvatiRef = useRef(null);
  const approachWrapRef = useRef(null);
  const leftHandApproachRef = useRef(null);
  const rightHandApproachRef = useRef(null);
  const contactFlashRef = useRef(null);
  const claspWrapRef = useRef(null);
  const energyAuraRef = useRef(null);
  const scene1TextRef = useRef(null);

  const scene2Ref = useRef(null);
  const scene2TextRef = useRef(null);

  const scene3Ref = useRef(null);
  const cardRef = useRef(null);
  const outerBorderRef = useRef(null);
  const innerBorderRef = useRef(null);
  const crestRef = useRef(null);
  const cardTextRef = useRef(null);
  const ctaRef = useRef(null);

  const tlRef = useRef(null);
  const [energyPulse, setEnergyPulse] = useState(0);
  const [scene2Active, setScene2Active] = useState(false);
  const [scene2ScrubTime, setScene2ScrubTime] = useState(null);
  const [scene2Push, setScene2Push] = useState(0);
  const [cardReady, setCardReady] = useState(false);
  const [isOpeningGate, setIsOpeningGate] = useState(false);

  const onCardRevealRef = useRef(onCardReveal);
  onCardRevealRef.current = onCardReveal;

  useEffect(() => {
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const isRecordMode = new URLSearchParams(window.location.search).get('record') === '1';

    const ctx = gsap.context(() => {
      const outerPath = outerBorderRef.current;
      const innerPath = innerBorderRef.current;
      if (outerPath) {
        const len = outerPath.getTotalLength();
        gsap.set(outerPath, { strokeDasharray: len, strokeDashoffset: len });
      }
      if (innerPath) {
        const len = innerPath.getTotalLength();
        gsap.set(innerPath, { strokeDasharray: len, strokeDashoffset: len });
      }

      if (reducedMotion) {
        gsap.set(scene2Ref.current, { opacity: 0 });
        gsap.set(scene3Ref.current, { opacity: 1, pointerEvents: 'auto' });
        gsap.set(cardRef.current, { opacity: 1, scale: 1, y: 0 });
        if (outerPath) gsap.set(outerPath, { strokeDashoffset: 0 });
        if (innerPath) gsap.set(innerPath, { strokeDashoffset: 0 });
        gsap.set('.card-corner-ornament', { opacity: 1, scale: 1 });
        gsap.set(crestRef.current, { opacity: 1, scale: 1 });
        gsap.set(cardTextRef.current?.children || [], { opacity: 1, y: 0, filter: 'blur(0px)' });
        gsap.set(ctaRef.current, { opacity: 1, y: 0 });
        setCardReady(true);
        return;
      }

      const pulseProxy = { value: 0 };
      const scene2Proxy = { push: 0, time: 0 };

      const tl = gsap.timeline({
        paused: isRecordMode,
        defaults: { ease: 'power2.inOut' },
      });

      // --- SCENE 1: SACRED HAND-CLASP ON MOUNT KAILASH (0.0s -> 5.6s) ---
      tl.set(cameraRef.current, { scale: 1.44, y: 20 })
        .set(bgRef.current, { scale: 1.12, opacity: 0.48 })
        .set(shivaRef.current, { opacity: 0, xPercent: -16, rotate: 0, scale: 0.96, filter: 'blur(4px)' })
        .set(parvatiRef.current, { opacity: 0, xPercent: 16, rotate: 0, scale: 0.96, filter: 'blur(4px)' })
        .set(approachWrapRef.current, { opacity: 0, scale: 0.92 })
        .set(leftHandApproachRef.current, { xPercent: -48, y: 14, rotate: -7, opacity: 0 })
        .set(rightHandApproachRef.current, { xPercent: 48, y: -10, rotate: 7, opacity: 0 })
        .set(contactFlashRef.current, { opacity: 0, scale: 0.25 })
        .set(claspWrapRef.current, { opacity: 0, scale: 0.94 })
        .set(energyAuraRef.current, { opacity: 0, scale: 0.22 })
        .set(scene1TextRef.current, { opacity: 0, y: 12 })
        .set(scene2Ref.current, { opacity: 0 })
        .set(scene3Ref.current, { opacity: 0, pointerEvents: 'none' })
        .set(cardRef.current, { opacity: 0, scale: 0.94, y: 26 })
        .set(crestRef.current, { opacity: 0, scale: 0.88 })
        .set(cardTextRef.current?.children || [], { opacity: 0, y: 16, filter: 'blur(8px)' })
        .set(ctaRef.current, { opacity: 0, y: 12 });

      // 1. Close-up pull back revealing Shiva & Parvati facing each other on Mount Kailash
      tl.to(cameraRef.current, { scale: 1.03, y: 0, duration: 1.95, ease: 'power2.out' }, 0)
        .to(bgRef.current, { opacity: 0.92, scale: 1.03, duration: 1.95 }, 0)
        .to(
          shivaRef.current,
          { opacity: 1, xPercent: -4, scale: 1, filter: 'blur(0px)', duration: 1.65, ease: 'power3.out' },
          0.25
        )
        .to(
          parvatiRef.current,
          { opacity: 1, xPercent: 4, scale: 1, filter: 'blur(0px)', duration: 1.65, ease: 'power3.out' },
          0.25
        )
        .to(scene1TextRef.current, { opacity: 1, y: 0, duration: 0.95 }, 0.75);

      // 2. Shiva & Parvati lean gently forward; camera moves into close-up of their arms reaching together
      tl.to(shivaRef.current, { xPercent: 2.5, rotate: 1.8, scale: 1.04, duration: 1.15 }, 1.65)
        .to(parvatiRef.current, { xPercent: -2.5, rotate: -1.8, scale: 1.04, duration: 1.15 }, 1.65)
        .to(scene1TextRef.current, { opacity: 0, y: -10, duration: 0.6 }, 1.95)
        .to(
          [shivaRef.current, parvatiRef.current],
          { opacity: 0.22, filter: 'blur(6px)', scale: 1.12, duration: 0.9 },
          2.05
        )
        .to(approachWrapRef.current, { opacity: 1, scale: 1, duration: 0.45 }, 1.95)
        .to(
          leftHandApproachRef.current,
          { opacity: 1, xPercent: -4, y: 0, rotate: 0, duration: 1.15, ease: 'power2.inOut' },
          1.98
        )
        .to(
          rightHandApproachRef.current,
          { opacity: 1, xPercent: 4, y: 0, rotate: 0, duration: 1.15, ease: 'power2.inOut' },
          1.98
        );

      // 3. Hands join smoothly in golden contact flash -> unified hand-clasp -> spreading golden particles + push-in
      tl.to(
        contactFlashRef.current,
        { opacity: 0.92, scale: 1.15, duration: 0.55, ease: 'power2.out' },
        3.0
      )
        .to(approachWrapRef.current, { opacity: 0, scale: 1.06, duration: 0.55 }, 3.1)
        .to(claspWrapRef.current, { opacity: 1, scale: 1, duration: 0.65, ease: 'power2.out' }, 3.05)
        .to(contactFlashRef.current, { opacity: 0, scale: 1.65, duration: 0.7 }, 3.45)
        .to(
          energyAuraRef.current,
          { opacity: 1, scale: 1.38, duration: 1.3, ease: 'power2.out' },
          3.15
        )
        .to(
          pulseProxy,
          {
            value: 1,
            duration: 2.25,
            ease: 'power1.out',
            onUpdate: () => setEnergyPulse(pulseProxy.value),
          },
          3.15
        )
        .to(claspWrapRef.current, { scale: 1.13, duration: 2.2, ease: 'sine.inOut' }, 3.35)
        .to(cameraRef.current, { scale: 1.11, duration: 2.2, ease: 'sine.inOut' }, 3.35);

      // --- SCENE 2: LIVING SHIVA & PARVATI TOGETHER (5.4s -> 9.0s) ---
      tl.call(() => setScene2Active(true), [], 5.3)
        .to(scene2Ref.current, { opacity: 1, duration: 1.2, ease: 'power2.inOut' }, 5.35)
        .to(
          scene2Proxy,
          {
            push: 1,
            time: 5.5,
            duration: 3.7,
            ease: 'none',
            onUpdate: () => {
              setScene2Push(scene2Proxy.push);
              if (isRecordMode) {
                setScene2ScrubTime(scene2Proxy.time);
              }
            },
          },
          5.35
        )
        .fromTo(
          scene2TextRef.current,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 1.05 },
          5.9
        )
        .to(scene2TextRef.current, { opacity: 0, y: -8, duration: 0.65 }, 8.3);

      // --- SCENE 3: IVORY & GOLD WEDDING INVITATION CARD REVEAL (8.8s -> 11.8s) ---
      tl.to([cameraRef.current, scene2Ref.current], { opacity: 0.14, duration: 1.15 }, 8.75)
        .call(() => {
          if (!isRecordMode) setScene2Active(false);
        }, [], 9.95)
        .set(scene3Ref.current, { pointerEvents: 'auto' }, 8.8)
        .to(scene3Ref.current, { opacity: 1, duration: 0.95 }, 8.8)
        .to(cardRef.current, { opacity: 1, scale: 1, y: 0, duration: 1.05, ease: 'power3.out' }, 8.9);

      if (outerPath) {
        tl.to(outerPath, { strokeDashoffset: 0, duration: 1.05, ease: 'power2.inOut' }, 9.2);
      }
      if (innerPath) {
        tl.to(innerPath, { strokeDashoffset: 0, duration: 0.95, ease: 'power2.inOut' }, 9.4);
      }

      tl.to('.card-corner-ornament', { opacity: 1, scale: 1, stagger: 0.08, duration: 0.55 }, 9.55)
        .to(crestRef.current, { opacity: 1, scale: 1, duration: 0.8, ease: 'back.out(1.4)' }, 9.75)
        .to(
          cardTextRef.current?.children || [],
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            stagger: 0.16,
            duration: 0.82,
            ease: 'power3.out',
          },
          10.05
        )
        .to(
          ctaRef.current,
          {
            opacity: 1,
            y: 0,
            duration: 0.68,
            onComplete: () => {
              setCardReady(true);
              onCardRevealRef.current?.();
            },
          },
          10.95
        );

      tlRef.current = tl;

      window.__WEDDING_OPENING_TL__ = {
        duration: () => tl.duration(),
        seek: (seconds) => {
          tl.pause();
          setScene2Active(seconds >= 5.2 && seconds <= 10.0);
          tl.seek(seconds, false);
          if (seconds >= 10.8) setCardReady(true);
        },
        openNow: () => {
          setIsOpeningGate(true);
          onOpenInvitation?.();
        },
      };
    }, rootRef);

    return () => {
      delete window.__WEDDING_OPENING_TL__;
      ctx.revert();
    };
  }, [onOpenInvitation]);

  const handleTapOpen = () => {
    if (isOpeningGate) return;
    setIsOpeningGate(true);
    gsap.to(cardRef.current, {
      scale: 1.06,
      opacity: 0,
      filter: 'blur(6px)',
      duration: 0.7,
      ease: 'power2.inOut',
    });
    gsap.to(rootRef.current, {
      opacity: 0,
      duration: 0.82,
      delay: 0.14,
      ease: 'power2.inOut',
      onComplete: () => onOpenInvitation?.(),
    });
  };

  return (
    <section
      ref={rootRef}
      className="opening-curtain"
      aria-label="Shiva and Parvati Cinematic Wedding Opening"
    >
      {/* Discreet opening sound control (hidden in deterministic video record mode) */}
      {typeof window !== 'undefined' &&
        new URLSearchParams(window.location.search).get('record') !== '1' && (
          <button
            type="button"
            className={`opening-sound-pill ${soundEnabled ? 'is-active' : ''}`}
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Mute wedding music' : 'Play wedding music'}
          >
            {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
            <span>{soundEnabled ? 'Sound On' : 'Sound'}</span>
          </button>
        )}

      <DivineScene variant="opening" energyPulse={energyPulse} />

      {/* SCENE 1: SACRED HAND-CLASP ON MOUNT KAILASH */}
      <div ref={cameraRef} className="opening-camera-stage">
        <div ref={bgRef} className="kailash-backdrop-wrap">
          <img
            src={WEDDING.assets.kailashBg}
            alt="Moonlit Mount Kailash Himalayan sanctuary"
            className="kailash-backdrop-img"
          />
          <div className="kailash-vignette" aria-hidden="true" />
        </div>

        <div className="scene1-figures-stage">
          <div ref={shivaRef} className="deity-figure deity-shiva">
            <img
              src={WEDDING.assets.shivaProfile}
              alt="Lord Shiva with crescent moon, Rudraksha beads and Trishul"
              className="deity-figure-img"
            />
          </div>

          <div ref={parvatiRef} className="deity-figure deity-parvati">
            <img
              src={WEDDING.assets.parvatiProfile}
              alt="Goddess Parvati in deep crimson and antique gold sari"
              className="deity-figure-img"
            />
          </div>
        </div>

        {/* Close-up articulated hands gliding together before clasping */}
        <div ref={approachWrapRef} className="hands-approach-stage" aria-hidden="true">
          <div ref={leftHandApproachRef} className="hand-approach-half hand-approach-left">
            <img
              src={WEDDING.assets.shivaProfile}
              alt=""
              className="hand-crop-img hand-crop-shiva"
            />
          </div>
          <div ref={rightHandApproachRef} className="hand-approach-half hand-approach-right">
            <img
              src={WEDDING.assets.parvatiProfile}
              alt=""
              className="hand-crop-img hand-crop-parvati"
            />
          </div>
          <div ref={contactFlashRef} className="contact-flash-orb" />
        </div>

        <div ref={claspWrapRef} className="sacred-clasp-stage">
          <div ref={energyAuraRef} className="sacred-energy-aura" aria-hidden="true" />
          <div className="sacred-clasp-frame">
            <img
              src={WEDDING.assets.handClasp}
              alt="Sacred hand-clasp of Lord Shiva and Goddess Parvati glowing with golden light"
              className="sacred-clasp-img"
            />
          </div>
        </div>

        <div ref={scene1TextRef} className="opening-caption opening-caption-s1">
          <span>Mount Kailash · Sacred Vow</span>
        </div>
      </div>

      {/* SCENE 2: LIVING SHIVA & PARVATI TOGETHER (WEBGL SHADER + MIST + MOONLIGHT) */}
      <div ref={scene2Ref} className="opening-scene2" aria-hidden="true">
        <div className="scene2-parallax-frame">
          <img
            src={WEDDING.assets.shivaParvatiTogether}
            alt="Lord Shiva and Goddess Parvati seated serenely together on Mount Kailash"
            className="scene2-fallback-img"
          />
          <LivingUnionScene
            active={scene2Active}
            scrubTime={scene2ScrubTime}
            pushProgress={scene2Push}
          />
          <div className="scene2-vignette" />
        </div>

        <div ref={scene2TextRef} className="opening-caption opening-caption-s2">
          <span>{WEDDING.blessing.inspiration}</span>
        </div>
      </div>

      {/* SCENE 3: 9:16 IVORY PARCHMENT INVITATION CARD */}
      <div ref={scene3Ref} className="opening-scene3">
        <article ref={cardRef} className="sacred-card-9x16">
          <div className="parchment-grain" aria-hidden="true" />

          {/* Antique Gold Temple Border & Shiva-Shakti Motifs */}
          <svg
            className="card-ornament-svg"
            viewBox="0 0 360 640"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="antiqueGold" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#8F6929" />
                <stop offset="35%" stopColor="#D6B162" />
                <stop offset="65%" stopColor="#F4DCA2" />
                <stop offset="100%" stopColor="#9A7231" />
              </linearGradient>
            </defs>

            <path
              ref={outerBorderRef}
              d="M18 32 C18 22, 24 18, 34 18 L326 18 C336 18, 342 22, 342 32 L342 608 C342 618, 336 622, 326 622 L34 622 C24 622, 18 618, 18 608 Z"
              stroke="url(#antiqueGold)"
              strokeWidth="1.5"
            />

            <path
              ref={innerBorderRef}
              d="M30 84 C30 56, 78 36, 180 30 C282 36, 330 56, 330 84 L330 584 C330 598, 320 606, 306 606 L54 606 C40 606, 30 598, 30 584 Z"
              stroke="url(#antiqueGold)"
              strokeWidth="1.15"
              strokeOpacity="0.82"
            />

            {[
              { tx: 24, ty: 24, sx: 0.86, sy: 0.86 },
              { tx: 336, ty: 24, sx: -0.86, sy: 0.86 },
              { tx: 24, ty: 616, sx: 0.86, sy: -0.86 },
              { tx: 336, ty: 616, sx: -0.86, sy: -0.86 },
            ].map((c, idx) => (
              <g
                key={idx}
                className="card-corner-ornament"
                transform={`translate(${c.tx} ${c.ty}) scale(${c.sx} ${c.sy})`}
                style={{ opacity: 0 }}
              >
                <path
                  d="M0 0 C11 2, 18 9, 21 20 C10 17, 3 9, 0 0 Z"
                  fill="url(#antiqueGold)"
                  fillOpacity="0.32"
                  stroke="url(#antiqueGold)"
                  strokeWidth="0.9"
                />
                <path
                  d="M2 24 C7 14, 15 7, 28 3 M24 2 C14 7, 7 15, 3 28"
                  stroke="url(#antiqueGold)"
                  strokeWidth="0.9"
                  strokeLinecap="round"
                />
                <circle cx="9.5" cy="9.5" r="1.9" fill="#8C1E32" />
              </g>
            ))}

            <path
              d="M72 536 L116 512 L144 525 L180 498 L216 525 L244 512 L288 536"
              stroke="url(#antiqueGold)"
              strokeWidth="0.85"
              strokeOpacity="0.46"
              fill="none"
            />
          </svg>

          {/* Shiva-Shakti Crest (Crescent Moon, Trishul, Damru, Sacred Lotus, Sacred Geometry) */}
          <div ref={crestRef} className="card-sacred-crest" aria-hidden="true">
            <svg viewBox="0 0 180 118" className="crest-svg" fill="none">
              <defs>
                <linearGradient id="crestGold" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#8E6827" />
                  <stop offset="50%" stopColor="#D6AE5E" />
                  <stop offset="100%" stopColor="#7C561E" />
                </linearGradient>
              </defs>
              <circle cx="90" cy="58" r="44" stroke="url(#crestGold)" strokeWidth="0.9" strokeOpacity="0.45" />
              <polygon points="90,22 118,70 62,70" stroke="url(#crestGold)" strokeWidth="0.85" strokeOpacity="0.45" />
              <polygon points="90,82 118,34 62,34" stroke="url(#crestGold)" strokeWidth="0.85" strokeOpacity="0.45" />

              <path d="M90 12 L90 92" stroke="url(#crestGold)" strokeWidth="2.1" strokeLinecap="round" />
              <path
                d="M74 26 C74 37, 81 44, 90 44 C99 44, 106 37, 106 26"
                stroke="url(#crestGold)"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
              <path d="M74 26 L71 20 M106 26 L109 20 M90 12 L87 19 L93 19 Z" stroke="url(#crestGold)" strokeWidth="1.5" fill="url(#crestGold)" />

              <path
                d="M80 49 L100 57 L80 57 L100 49 Z"
                fill="#7D182B"
                fillOpacity="0.88"
                stroke="url(#crestGold)"
                strokeWidth="1.2"
              />
              <path d="M90 53 L83 61 M90 53 L97 61" stroke="url(#crestGold)" strokeWidth="1" strokeLinecap="round" />

              <path
                d="M73 38 A18 18 0 0 0 107 38 A14 14 0 0 1 73 38 Z"
                fill="url(#crestGold)"
                fillOpacity="0.85"
              />

              <path
                d="M90 74 C96 81, 96 90, 90 95 C84 90, 84 81, 90 74 Z"
                fill="#8C1E32"
                fillOpacity="0.85"
                stroke="url(#crestGold)"
                strokeWidth="1"
              />
              <path
                d="M86 93 C76 89, 71 81, 72 75 C80 78, 86 84, 88 93 Z M94 93 C104 89, 109 81, 108 75 C100 78, 94 84, 92 93 Z"
                fill="url(#crestGold)"
                fillOpacity="0.32"
                stroke="url(#crestGold)"
                strokeWidth="1"
              />
            </svg>
          </div>

          <div ref={cardTextRef} className="card-typography">
            <p className="card-kicker">SHIVA × SHAKTI</p>

            <h1 className="card-couple-names">
              <span>{WEDDING.couple.brideFull.toUpperCase()}</span>
              <span className="card-ampersand">&amp;</span>
              <span>{WEDDING.couple.groomFull.toUpperCase()}</span>
            </h1>

            <div className="card-ornate-rule" aria-hidden="true">
              <span />
              <i />
              <span />
            </div>

            <p className="card-blessing-line">{WEDDING.blessing.cardLine}</p>

            <p className="card-date-line">{WEDDING.events.wedding.shortDate.toUpperCase()}</p>

            {guestName && (
              <p className="card-guest-whisper">
                Warmly prepared for <strong>{guestName}</strong>
              </p>
            )}
          </div>

          <div ref={ctaRef} className="card-cta-wrap">
            <button
              type="button"
              className={`tap-open-btn ${cardReady ? 'is-ready' : ''}`}
              onClick={handleTapOpen}
            >
              <Sparkles size={16} aria-hidden="true" />
              <span>Tap to open invitation</span>
            </button>
          </div>
        </article>
      </div>
    </section>
  );
}
