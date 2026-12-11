import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { WEDDING } from '../config/wedding.js';

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uTime;
  uniform float uPush;
  uniform vec2 uResolution;
  uniform vec2 uImageSize;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.02 + vec2(13.1, 7.7);
      a *= 0.5;
    }
    return v;
  }

  // Cover-fit UV calculation preserving aspect ratio without stretching
  vec2 getCoverUv(vec2 uv, vec2 res, vec2 imgSize) {
    float resRatio = res.x / max(res.y, 1.0);
    float imgRatio = imgSize.x / max(imgSize.y, 1.0);
    vec2 scale = vec2(1.0);
    if (resRatio > imgRatio) {
      scale.y = imgRatio / resRatio;
    } else {
      scale.x = resRatio / imgRatio;
    }
    vec2 centered = (uv - 0.5) * scale;
    // Slight upward framing focus on Shiva and Parvati
    centered.y += 0.03;
    return centered + 0.5;
  }

  void main() {
    vec2 baseUv = getCoverUv(vUv, uResolution, uImageSize);

    // Slow cinematic camera push-in toward couple center
    vec2 focus = vec2(0.50, 0.52);
    float zoom = mix(1.01, 1.11, uPush);
    vec2 uv = (baseUv - focus) / zoom + focus;

    // Anchor stone bench cleanly so characters stay seated firmly
    float upperMask = smoothstep(0.22, 0.48, uv.y);

    // 1. Gentle independent breathing (Shiva left chest, Parvati right chest)
    float shivaChest = exp(-dot((uv - vec2(0.38, 0.48)) * vec2(1.1, 1.35), (uv - vec2(0.38, 0.48)) * vec2(1.1, 1.35)) / 0.022);
    float parvatiChest = exp(-dot((uv - vec2(0.62, 0.44)) * vec2(1.15, 1.35), (uv - vec2(0.62, 0.44)) * vec2(1.15, 1.35)) / 0.018);

    float breathA = sin(uTime * 1.45);
    float breathB = sin(uTime * 1.45 - 0.55);

    uv -= (uv - vec2(0.38, 0.48)) * (breathA * 0.014 * shivaChest);
    uv -= (uv - vec2(0.62, 0.44)) * (breathB * 0.014 * parvatiChest);
    uv.y -= (breathA * shivaChest + breathB * parvatiChest) * 0.0028;

    // 2. Subtle shared meditative torso & head sway
    float sway = sin(uTime * 0.72) * 0.0028 * upperMask;
    uv.x += sway;
    uv.y += cos(uTime * 0.65) * 0.0014 * upperMask;

    // 3. Flowing crimson-gold sari veil & pallu ripples on Parvati (right side)
    float sariMask = smoothstep(0.60, 0.74, uv.x) * smoothstep(0.12, 0.30, uv.y) * smoothstep(0.72, 0.52, uv.y);
    float sariWave = sin(uv.y * 22.0 - uTime * 2.25 + uv.x * 11.0) * 0.0046 +
                     cos(uv.y * 13.0 - uTime * 1.5) * 0.0022;
    uv.x += sariWave * sariMask;
    uv.y += cos(uv.x * 18.0 - uTime * 1.9) * 0.0018 * sariMask;

    // 4. Moving dark matted hair (Shiva left locks) & flowing veil crown
    float shivaHairMask = smoothstep(0.42, 0.28, uv.x) * smoothstep(0.16, 0.28, uv.x) * smoothstep(0.44, 0.64, uv.y) * smoothstep(0.77, 0.66, uv.y);
    float hairWave = sin(uv.y * 26.0 - uTime * 2.5 + uv.x * 9.0) * 0.0038;
    uv.x += hairWave * shivaHairMask;

    vec2 clampedUv = clamp(uv, 0.002, 0.998);
    vec4 tex = texture2D(uTexture, clampedUv);
    vec3 col = tex.rgb;

    // 5. Atmospheric drifting Himalayan mist across peaks and foreground terrace
    float mistBack = fbm(vec2(uv.x * 3.4 - uTime * 0.085, uv.y * 4.2 + uTime * 0.02));
    float mistBandBack = smoothstep(0.56, 0.86, uv.y) * smoothstep(0.42, 0.78, mistBack);
    col = mix(col, vec3(0.68, 0.83, 0.94), mistBandBack * 0.19);

    float mistFront = fbm(vec2(uv.x * 2.6 + uTime * 0.11, uv.y * 3.8 - uTime * 0.015));
    float mistBandFront = smoothstep(0.28, 0.04, uv.y) * smoothstep(0.45, 0.82, mistFront);
    col = mix(col, vec3(0.75, 0.86, 0.96), mistBandFront * 0.17);

    // 6. Soft moving moonlight beam sweeping gently across Shiva & Parvati
    float sweepPos = -0.35 + fract(uTime * 0.11) * 1.8;
    float beam = exp(-pow((vUv.x * 0.85 + vUv.y * 0.35) - sweepPos, 2.0) / 0.045);
    col += vec3(0.22, 0.25, 0.30) * beam * 0.42;

    // 7. Warm golden aura glow between Shiva and Parvati & jewelry glints
    float unionAura = exp(-dot(uv - vec2(0.48, 0.56), uv - vec2(0.48, 0.56)) / 0.032);
    float pulse = 0.88 + 0.12 * sin(uTime * 1.9);
    col += vec3(0.95, 0.78, 0.42) * unionAura * 0.12 * pulse;

    // Subtle edge vignette for mobile & desktop elegance
    float distEdge = length((vUv - 0.5) * vec2(1.05, 1.0));
    float vig = smoothstep(0.86, 0.36, distEdge);
    col *= mix(0.62, 1.0, vig);

    gl_FragColor = vec4(col, 1.0);
  }
`;

export default function LivingUnionScene({ active = false, scrubTime = null, pushProgress = 0 }) {
  const containerRef = useRef(null);
  const activeRef = useRef(active);
  const scrubRef = useRef(scrubTime);
  const pushRef = useRef(pushProgress);

  activeRef.current = active;
  scrubRef.current = scrubTime;
  pushRef.current = pushProgress;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: false, antialias: true, powerPreference: 'high-performance' });
    } catch {
      return undefined;
    }

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const uniforms = {
      uTexture: { value: null },
      uTime: { value: 0 },
      uPush: { value: 0 },
      uResolution: { value: new THREE.Vector2(w, h) },
      uImageSize: { value: new THREE.Vector2(1024, 1365) },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
    });

    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    scene.add(quad);

    const loader = new THREE.TextureLoader();
    const texture = loader.load(WEDDING.assets.shivaParvatiTogether, (tex) => {
      if (tex.image) {
        uniforms.uImageSize.value.set(tex.image.width, tex.image.height);
      }
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.needsUpdate = true;
    });
    uniforms.uTexture.value = texture;

    const onResize = () => {
      if (!container) return;
      const rw = container.clientWidth || window.innerWidth;
      const rh = container.clientHeight || window.innerHeight;
      renderer.setSize(rw, rh);
      uniforms.uResolution.value.set(rw, rh);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let elapsed = 0;
    let lastTs = performance.now();

    const renderFrame = (now) => {
      rafId = window.requestAnimationFrame(renderFrame);
      if (!activeRef.current && scrubRef.current === null) {
        lastTs = now;
        return;
      }
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      if (scrubRef.current !== null) {
        uniforms.uTime.value = reducedMotion ? 0 : scrubRef.current;
      } else {
        if (!reducedMotion) elapsed += dt;
        uniforms.uTime.value = elapsed;
      }
      uniforms.uPush.value = pushRef.current;
      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      texture.dispose();
      quad.geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} className="living-union-canvas" aria-hidden="true" />;
}
