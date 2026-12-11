import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';

/**
 * Deterministic 9:16 (1080x1920 @ 30fps) Vertical Invitation Video Renderer
 * -------------------------------------------------------------------------
 * Renders frame-by-frame at 540x960 CSS viewport with deviceScaleFactor=2
 * (true 1080x1920 portrait pixels preserving mobile card proportions),
 * writing temporary frames to OS temp storage (avoiding cloud-sync locks)
 * and encoding H.264 MP4 via FFmpeg.
 */

const FPS = 30;
const OUT_MP4 = path.resolve('artifacts/priyanka-ayanav-invitation-reel.mp4');
const FRAMES_DIR = path.join(os.tmpdir(), 'priyanka-ayanav-reel-frames');
const STILLS_DIR = path.resolve('artifacts/reel-stills');

function parseArg(prefix) {
  const match = process.argv.find((a) => a.startsWith(prefix));
  return match ? match.slice(prefix.length) : '';
}

function easeInOutSine(x) {
  return -(Math.cos(Math.PI * x) - 1) / 2;
}

function runProcess(cmd, args) {
  return new Promise((resolve, reject) => {
    const proc = spawn(cmd, args, { stdio: 'inherit' });
    proc.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${cmd} exited with code ${code}`));
    });
    proc.on('error', reject);
  });
}

async function launchBrowser() {
  try {
    return await chromium.launch({ channel: 'msedge' });
  } catch {
    return await chromium.launch();
  }
}

async function main() {
  const customUrl = parseArg('--url=');
  const musicArg = parseArg('--music=');
  const defaultMusic = path.resolve('public/audio/ReelAudio-26963.mp3');
  const musicPath = musicArg || (fs.existsSync(defaultMusic) ? defaultMusic : '');
  const guestParam = parseArg('--to=');

  fs.rmSync(FRAMES_DIR, { recursive: true, force: true });
  fs.mkdirSync(FRAMES_DIR, { recursive: true });
  fs.mkdirSync(STILLS_DIR, { recursive: true });
  fs.mkdirSync(path.dirname(OUT_MP4), { recursive: true });
  // Remove any leftover workspace .reel-frames folder from earlier runs
  fs.rmSync(path.resolve('artifacts/.reel-frames'), { recursive: true, force: true });

  let server = null;
  let targetUrl = customUrl;

  if (!targetUrl) {
    const port = 4179;
    server = spawn(
      process.execPath,
      ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', String(port), '--strictPort'],
      { stdio: 'pipe' }
    );
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Vite preview server timeout')), 15000);
      server.stdout.on('data', (chunk) => {
        if (chunk.toString().includes(String(port))) {
          clearTimeout(timer);
          resolve();
        }
      });
    });
    const qs = new URLSearchParams({ record: '1' });
    if (guestParam) qs.set('to', guestParam);
    targetUrl = `http://127.0.0.1:${port}/?${qs.toString()}`;
  }

  const browser = await launchBrowser();

  try {
    const context = await browser.newContext({
      viewport: { width: 540, height: 960 },
      deviceScaleFactor: 2,
    });
    const page = await context.newPage();

    await page.goto(targetUrl, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => Boolean(window.__WEDDING_OPENING_TL__));

    let frameIdx = 0;
    const captureFrame = async (stillName = '') => {
      const file = path.join(FRAMES_DIR, `frame_${String(frameIdx).padStart(5, '0')}.jpg`);
      const buf = await page.screenshot({ path: file, type: 'jpeg', quality: 95 });
      if (stillName) {
        fs.writeFileSync(path.join(STILLS_DIR, stillName.replace(/\.png$/, '.jpg')), buf);
      }
      frameIdx += 1;
      if (frameIdx % 90 === 0) {
        console.log(`[reel] Captured ${frameIdx} frames...`);
      }
    };

    // Phase A: Opening Sequence (Scene 1 hand-clasp -> Scene 2 union -> Scene 3 card reveal)
    const openingDuration = await page.evaluate(() => window.__WEDDING_OPENING_TL__.duration());
    const cardHoldSeconds = 1.0;
    const openingTotalFrames = Math.round((openingDuration + cardHoldSeconds) * FPS);

    for (let i = 0; i < openingTotalFrames; i++) {
      const t = Math.min(openingDuration, i / FPS);
      await page.evaluate((sec) => {
        window.__WEDDING_OPENING_TL__.seek(sec);
        return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      }, t);

      let still = '';
      if (i === Math.round(1.4 * FPS)) still = 'still-01-scene1-figures.jpg';
      else if (i === Math.round(2.55 * FPS)) still = 'still-01b-hands-approach.jpg';
      else if (i === Math.round(4.1 * FPS)) still = 'still-02-hand-clasp.jpg';
      else if (i === Math.round(7.0 * FPS)) still = 'still-03-shiva-parvati.jpg';
      else if (i === Math.round(11.6 * FPS)) still = 'still-04-invitation-card.jpg';

      await captureFrame(still);
    }

    // Tap to open invitation
    await page.evaluate(() => window.__WEDDING_OPENING_TL__.openNow());
    await page.waitForSelector('.site-header', { state: 'visible', timeout: 5000 });
    await page.waitForFunction(() => Boolean(window.__WEDDING_SCROLL_DIRECTOR__));
    await page.waitForTimeout(250);

    // Hold on Couple Names & Hero
    for (let i = 0; i < Math.round(1.4 * FPS); i++) {
      await captureFrame(i === 18 ? 'still-05-couple-hero.jpg' : '');
    }

    // Phase B: Smooth cinematic scroll through Story, Gallery, Blessing, Events, Countdown, Final Invitation
    const targets = await page.evaluate(() => {
      const getTop = (sel) => {
        const el = document.querySelector(sel);
        if (!el) return 0;
        const rect = el.getBoundingClientRect();
        return Math.max(0, window.scrollY + rect.top - 72);
      };
      const maxY = window.__WEDDING_SCROLL_DIRECTOR__.maxScroll();
      return {
        story: getTop('#our-story'),
        gallery: getTop('#moments'),
        blessing: getTop('.blessing-section'),
        events: getTop('#celebration'),
        countdown: getTop('.countdown-section'),
        invitation: Math.min(maxY, getTop('#invitation')),
      };
    });

    const segments = [
      { from: 0, to: targets.story, moveSec: 1.4, holdSec: 1.0, still: '' },
      { from: targets.story, to: targets.gallery, moveSec: 1.6, holdSec: 1.0, still: 'still-06-gallery.jpg' },
      { from: targets.gallery, to: targets.blessing, moveSec: 1.8, holdSec: 1.0, still: '' },
      { from: targets.blessing, to: targets.events, moveSec: 1.6, holdSec: 1.8, still: 'still-07-events.jpg' },
      { from: targets.events, to: targets.countdown, moveSec: 1.2, holdSec: 0.9, still: '' },
      { from: targets.countdown, to: targets.invitation, moveSec: 1.8, holdSec: 2.4, still: 'still-08-final-invitation.jpg' },
    ];

    for (const seg of segments) {
      const moveFrames = Math.round(seg.moveSec * FPS);
      for (let f = 1; f <= moveFrames; f++) {
        const eased = easeInOutSine(f / moveFrames);
        const y = seg.from + (seg.to - seg.from) * eased;
        await page.evaluate((scrollY) => window.__WEDDING_SCROLL_DIRECTOR__.scrollToY(scrollY), y);
        await captureFrame('');
      }
      const holdFrames = Math.round(seg.holdSec * FPS);
      for (let h = 0; h < holdFrames; h++) {
        await captureFrame(h === Math.floor(holdFrames / 2) ? seg.still : '');
      }
    }

    // Encode crisp 1080x1920 30fps MP4 via FFmpeg
    const ffmpegArgs = [
      '-y',
      '-framerate',
      String(FPS),
      '-i',
      path.join(FRAMES_DIR, 'frame_%05d.jpg'),
    ];

    const hasMusic = Boolean(musicPath && fs.existsSync(musicPath));
    if (hasMusic) {
      const totalSec = (frameIdx / FPS).toFixed(2);
      ffmpegArgs.push(
        '-stream_loop',
        '-1',
        '-i',
        path.resolve(musicPath),
        '-t',
        totalSec,
        '-af',
        `afade=t=in:st=0:d=1.8,afade=t=out:st=${Math.max(0, Number(totalSec) - 2).toFixed(2)}:d=2`
      );
    }

    ffmpegArgs.push(
      '-c:v',
      'libx264',
      '-preset',
      'medium',
      '-crf',
      '18',
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      '+faststart'
    );

    if (hasMusic) {
      ffmpegArgs.push('-c:a', 'aac', '-b:a', '192k', '-shortest');
    }

    ffmpegArgs.push(OUT_MP4);
    await runProcess('ffmpeg', ffmpegArgs);

    fs.rmSync(FRAMES_DIR, { recursive: true, force: true });
    console.log(`Generated 1080x1920 30fps reel (${frameIdx} frames): ${OUT_MP4}`);
  } finally {
    await browser.close();
    if (server) server.kill('SIGTERM');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
