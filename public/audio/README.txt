SUPPLIED WEDDING SOUNDTRACK
==========================

Active Soundtrack:
  public/audio/ReelAudio-26963.mp3

Configured in `src/config/wedding.js`:
  audio: {
    musicSrc: '/audio/ReelAudio-26963.mp3',
    defaultVolume: 0.62,
  }

Playback Behaviour:
- Starts only after the guest's first interaction (browser autoplay compliant).
- Fades in gently via Web Audio GainNode (works on iOS, Android, and desktop).
- Maintains consistent volume at original pitch and speed.
- Crossfade-loops smoothly at track boundaries without abrupt cuts or duplicate playback.
- Also embedded into the rendered 9:16 vertical invitation video.
