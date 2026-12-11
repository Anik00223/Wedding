# Priyanka & Ayanav — Cinematic Wedding Invitation

A luxury, mobile-first Indian wedding invitation website inspired by the eternal union of **Lord Shiva and Goddess Parvati** (`Shiva × Parvati`), crafted with React, Vite, Three.js, GSAP ScrollTrigger, and Lenis.

## Wedding Details (Locked)

- **Bride**: Priyanka Deb
- **Groom**: Ayanav Purkayastha
- **Divine Blessings**: Shri Shri Kanchakanti Mata
- **Wedding Ceremony**: Tuesday, 26 January 2027 · 11 Magh, 1433 Bengali Calendar
- **Reception & Wedding Feast**: Saturday, 30 January 2027 · 15 Magh, 1433 Bengali Calendar
- **Venue**: Our Residence, Kandigram, Udharbond
- **Hospitality Begins**: 6:00 PM
- **Invitation Sentiment**: *"Your gracious presence and blessings will make this occasion even more special."*
- **With love and regards**: Ayanav & Family

## Setup & Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Single-Source Configuration (`src/config/wedding.js`)

All names, dates, venue details, photo paths, music path, and WhatsApp RSVP settings live in `src/config/wedding.js`.

### 1. Personalized Guest Links
Append `?to=<Guest Name>` to any link:
```text
https://your-site.example/?to=Sharma%20Family
```
Displays `"With love, we invite Sharma Family..."` and pre-fills the WhatsApp RSVP message.

### 2. Supplied Wedding Soundtrack
The site uses the exact client-supplied soundtrack at `public/audio/ReelAudio-26963.mp3` (`audio.musicSrc` inside `src/config/wedding.js`). Playback starts only after the guest's first interaction (tapping `"Tap to open invitation"` or toggling Sound On), fades in gently, maintains consistent volume, and loops smoothly without abrupt cuts.

### 3. WhatsApp RSVP Number
Set `rsvp.whatsappNumber` in `src/config/wedding.js` using country code + digits only (e.g. `'919876543210'`). Left blank until supplied by the family so no number is invented.

## Recording the 9:16 Vertical Video (1080 × 1920, 30 FPS)

Requires Chromium/Edge via Playwright and `ffmpeg` on PATH:

```bash
npm run build
npm run record:reel
```

Mixes `public/audio/ReelAudio-26963.mp3` automatically when present (or pass `--music=...`):
```bash
npm run record:reel
```

Outputs `artifacts/priyanka-ayanav-invitation-reel.mp4` and preview stills in `artifacts/reel-stills/`.

## Project Structure

```text
src/
  App.jsx
  main.jsx
  styles.css
  config/wedding.js
  components/
    OpeningSequence.jsx
    DivineScene.jsx
    Navigation.jsx
    StorySection.jsx
    Gallery.jsx
    DivineBlessing.jsx
    EventCards.jsx
    Countdown.jsx
    Invitation.jsx
    AudioController.jsx
    RSVP.jsx
public/
  images/
    prewedding-01.jpg .. prewedding-04.jpg
    kailash-sanctuary-bg.jpg
    shiva-profile.jpg
    parvati-profile.jpg
    sacred-hand-clasp.jpg
    shiva-parvati-together.jpg
    original-invitation.png
  original-invitation.pdf
  audio/ReelAudio-26963.mp3
  favicon.svg
scripts/
  record-reel.mjs
```
