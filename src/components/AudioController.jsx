import { useCallback, useEffect, useRef } from 'react';
import { WEDDING } from '../config/wedding.js';

/**
 * Single-instance audio engine for the client-supplied MP3 soundtrack.
 * - Strictly starts only after user interaction (no autoplay).
 * - Preserves exact pitch and speed (playbackRate = 1.0).
 * - Uses Web Audio GainNode for true cross-platform fade-in, fade-out,
 *   consistent volume, and seamless overlap-crossfaded looping (~36.9s track).
 * - Falls back cleanly to a single HTMLAudioElement if Web Audio decoding
 *   is unavailable, without ever substituting another track if missing.
 */
export function useWeddingAudio(enabled) {
  const ctxRef = useRef(null);
  const masterGainRef = useRef(null);
  const bufferRef = useRef(null);
  const loadPromiseRef = useRef(null);
  const loopTimerRef = useRef(null);
  const pauseTimerRef = useRef(null);
  const activeNodesRef = useRef(new Set());
  const fallbackElRef = useRef(null);
  const isPlayingRef = useRef(false);
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;

  const musicSrc = WEDDING.audio.musicSrc?.trim() || '';
  const targetVolume = WEDDING.audio.defaultVolume ?? 0.6;

  const stopAllBufferSources = useCallback(() => {
    if (loopTimerRef.current) {
      window.clearTimeout(loopTimerRef.current);
      loopTimerRef.current = null;
    }
    activeNodesRef.current.forEach(({ source }) => {
      try {
        source.stop();
      } catch {
        // already stopped
      }
      try {
        source.disconnect();
      } catch {
        // ignore
      }
    });
    activeNodesRef.current.clear();
  }, []);

  const ensureBufferEngine = useCallback(async () => {
    if (!musicSrc || typeof window === 'undefined') return null;

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    if (!ctxRef.current) {
      const ctx = new AudioCtx();
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      masterGain.connect(ctx.destination);
      ctxRef.current = ctx;
      masterGainRef.current = masterGain;
    }

    const ctx = ctxRef.current;
    if (ctx.state === 'suspended') {
      await ctx.resume().catch(() => {});
    }

    if (bufferRef.current) return bufferRef.current;

    if (!loadPromiseRef.current) {
      loadPromiseRef.current = fetch(musicSrc)
        .then((res) => {
          if (!res.ok) throw new Error(`Missing audio: ${res.status}`);
          return res.arrayBuffer();
        })
        .then((arr) => ctx.decodeAudioData(arr))
        .then((decoded) => {
          bufferRef.current = decoded;
          return decoded;
        })
        .catch(() => {
          // Do not substitute another track if missing
          return null;
        });
    }

    return loadPromiseRef.current;
  }, [musicSrc]);

  const scheduleCycle = useCallback(
    (startDelaySec = 0, isFirstEntry = true) => {
      const ctx = ctxRef.current;
      const masterGain = masterGainRef.current;
      const buffer = bufferRef.current;
      if (!ctx || !masterGain || !buffer || !enabledRef.current) return;

      const duration = buffer.duration;
      const crossfadeSec = Math.min(1.6, Math.max(0.4, duration * 0.05));
      const startTime = ctx.currentTime + startDelaySec;

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.playbackRate.value = 1.0;

      const cycleGain = ctx.createGain();
      if (isFirstEntry) {
        cycleGain.gain.setValueAtTime(1.0, startTime);
      } else {
        cycleGain.gain.setValueAtTime(0.0001, startTime);
        cycleGain.gain.linearRampToValueAtTime(1.0, startTime + crossfadeSec);
      }

      // Gentle tail fade-out right before the next cycle overlaps smoothly
      if (duration > crossfadeSec * 2.5) {
        const fadeOutStart = startTime + duration - crossfadeSec;
        cycleGain.gain.setValueAtTime(1.0, fadeOutStart);
        cycleGain.gain.linearRampToValueAtTime(0.0001, startTime + duration);
      }

      source.connect(cycleGain);
      cycleGain.connect(masterGain);

      const entry = { source, cycleGain };
      activeNodesRef.current.add(entry);

      source.onended = () => {
        activeNodesRef.current.delete(entry);
        try {
          cycleGain.disconnect();
        } catch {
          // ignore
        }
      };

      source.start(startTime);

      // Schedule next loop overlap right before tail fade finishes
      const nextTriggerMs = Math.max(400, (duration - crossfadeSec - 0.12) * 1000);
      loopTimerRef.current = window.setTimeout(() => {
        if (enabledRef.current && isPlayingRef.current) {
          scheduleCycle(0.12, false);
        }
      }, nextTriggerMs);
    },
    []
  );

  const startPlayback = useCallback(async () => {
    if (pauseTimerRef.current) {
      window.clearTimeout(pauseTimerRef.current);
      pauseTimerRef.current = null;
    }
    if (!musicSrc || isPlayingRef.current) return;
    isPlayingRef.current = true;

    const decoded = await ensureBufferEngine();
    if (!enabledRef.current) {
      isPlayingRef.current = false;
      return;
    }

    if (decoded && ctxRef.current && masterGainRef.current) {
      const ctx = ctxRef.current;
      const masterGain = masterGainRef.current;
      stopAllBufferSources();
      masterGain.gain.cancelScheduledValues(ctx.currentTime);
      masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      masterGain.gain.linearRampToValueAtTime(targetVolume, ctx.currentTime + 1.5);
      scheduleCycle(0.02, true);
      return;
    }

    // Fallback to a single HTMLAudioElement only if Web Audio decode failed on an existing file
    try {
      const checkRes = await fetch(musicSrc, { method: 'HEAD' });
      if (!checkRes.ok) {
        isPlayingRef.current = false;
        return;
      }
      if (!fallbackElRef.current) {
        const el = new Audio(musicSrc);
        el.loop = true;
        el.preservesPitch = true;
        el.volume = 0;
        fallbackElRef.current = el;
      }
      const el = fallbackElRef.current;
      await el.play();
      const fadeStep = () => {
        if (!fallbackElRef.current || !enabledRef.current) return;
        const nextVol = Math.min(targetVolume, fallbackElRef.current.volume + 0.04);
        fallbackElRef.current.volume = nextVol;
        if (nextVol < targetVolume) {
          window.requestAnimationFrame(fadeStep);
        }
      };
      window.requestAnimationFrame(fadeStep);
    } catch {
      isPlayingRef.current = false;
    }
  }, [ensureBufferEngine, musicSrc, scheduleCycle, stopAllBufferSources, targetVolume]);

  const pausePlayback = useCallback(() => {
    if (!isPlayingRef.current) return;
    isPlayingRef.current = false;

    if (ctxRef.current && masterGainRef.current) {
      const ctx = ctxRef.current;
      const gain = masterGainRef.current.gain;
      gain.cancelScheduledValues(ctx.currentTime);
      gain.setValueAtTime(Math.max(0.0001, gain.value), ctx.currentTime);
      gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.45);
      pauseTimerRef.current = window.setTimeout(() => {
        if (!enabledRef.current) {
          stopAllBufferSources();
        }
      }, 480);
    }

    if (fallbackElRef.current) {
      fallbackElRef.current.pause();
    }
  }, [stopAllBufferSources]);

  useEffect(() => {
    if (enabled) {
      startPlayback();
    } else {
      pausePlayback();
    }
  }, [enabled, pausePlayback, startPlayback]);

  useEffect(() => {
    return () => {
      isPlayingRef.current = false;
      stopAllBufferSources();
      if (fallbackElRef.current) {
        fallbackElRef.current.pause();
        fallbackElRef.current = null;
      }
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
        ctxRef.current = null;
      }
    };
  }, [stopAllBufferSources]);

  return {
    hasMusicFile: Boolean(musicSrc),
  };
}
