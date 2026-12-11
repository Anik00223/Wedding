import { useEffect, useRef } from 'react';
import * as THREE from 'three';

function createSoftGlowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255, 246, 214, 1)');
  grad.addColorStop(0.28, 'rgba(236, 194, 108, 0.72)');
  grad.addColorStop(0.65, 'rgba(164, 206, 232, 0.22)');
  grad.addColorStop(1, 'rgba(7, 11, 24, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function createPetalTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 96;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.translate(48, 48);
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.bezierCurveTo(22, -16, 24, 14, 0, 34);
  ctx.bezierCurveTo(-24, 14, -22, -16, 0, -34);
  const grad = ctx.createLinearGradient(0, -34, 0, 34);
  grad.addColorStop(0, 'rgba(255, 224, 232, 0.95)');
  grad.addColorStop(0.55, 'rgba(232, 148, 168, 0.85)');
  grad.addColorStop(1, 'rgba(218, 174, 102, 0.75)');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export default function DivineScene({
  variant = 'opening',
  energyPulse = 0,
  className = '',
}) {
  const mountRef = useRef(null);
  const pulseRef = useRef(energyPulse);

  useEffect(() => {
    pulseRef.current = energyPulse;
  }, [energyPulse]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      46,
      (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight),
      0.1,
      100
    );
    camera.position.set(0, 0, 14);

    // 1. Shiva-Shakti Sacred Geometry Mandala (Concentric Gold Rings + Shatkona)
    const sacredGroup = new THREE.Group();
    sacredGroup.position.set(0, variant === 'opening' ? 0.2 : 0, -2.5);
    scene.add(sacredGroup);

    const goldRingMat = new THREE.MeshBasicMaterial({
      color: 0xd4af63,
      transparent: true,
      opacity: variant === 'opening' ? 0.22 : 0.16,
      side: THREE.DoubleSide,
    });

    const ringSpecs = [
      [3.1, 3.13, 72],
      [4.15, 4.17, 84],
      [5.35, 5.38, 96],
    ];
    ringSpecs.forEach(([inner, outer, segs], idx) => {
      const mesh = new THREE.Mesh(new THREE.RingGeometry(inner, outer, segs), goldRingMat.clone());
      mesh.rotation.z = idx * 0.4;
      sacredGroup.add(mesh);
    });

    // Interlocking Shiva (upward) & Shakti (downward) sacred triangles
    const makeTriangle = (radius, inverted) => {
      const pts = [];
      for (let i = 0; i <= 3; i++) {
        const angle = (i / 3) * Math.PI * 2 + (inverted ? Math.PI / 2 : -Math.PI / 2);
        pts.push(new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius, 0));
      }
      const geom = new THREE.BufferGeometry().setFromPoints(pts);
      return new THREE.Line(
        geom,
        new THREE.LineBasicMaterial({ color: 0xf1d698, transparent: true, opacity: 0.2 })
      );
    };
    const shivaTri = makeTriangle(2.75, false);
    const shaktiTri = makeTriangle(2.75, true);
    sacredGroup.add(shivaTri, shaktiTri);

    // Subtle Crescent Moon Arc
    const crescentPts = [];
    for (let i = 0; i <= 40; i++) {
      const t = -0.65 + (i / 40) * 1.3;
      crescentPts.push(new THREE.Vector3(Math.sin(t) * 2.2, -Math.cos(t) * 2.2 + 4.8, 0.2));
    }
    const crescentLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(crescentPts),
      new THREE.LineBasicMaterial({ color: 0xbfe2fa, transparent: true, opacity: 0.28 })
    );
    sacredGroup.add(crescentLine);

    // 2. Celestial Stars & Floating Golden Embers
    const glowTexture = createSoftGlowTexture();
    const starCount = variant === 'opening' ? 240 : 170;
    const starPos = new Float32Array(starCount * 3);
    const starVel = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 22;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 16;
      starPos[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1;
      starVel[i * 3] = (Math.random() - 0.5) * 0.004;
      starVel[i * 3 + 1] = 0.004 + Math.random() * 0.008;
      starVel[i * 3 + 2] = (Math.random() - 0.5) * 0.002;
    }

    const starGeom = new THREE.BufferGeometry();
    starGeom.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      map: glowTexture,
      size: variant === 'opening' ? 0.34 : 0.28,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const stars = new THREE.Points(starGeom, starMat);
    scene.add(stars);

    // 3. Radial Golden Energy Burst Particles (triggered during hand-clasp contact)
    const burstCount = 110;
    const burstPos = new Float32Array(burstCount * 3);
    const burstDirs = new Float32Array(burstCount * 3);
    for (let i = 0; i < burstCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const elevation = (Math.random() - 0.5) * Math.PI * 0.5;
      const speed = 0.3 + Math.random() * 0.9;
      burstDirs[i * 3] = Math.cos(angle) * Math.cos(elevation) * speed;
      burstDirs[i * 3 + 1] = Math.sin(angle) * Math.cos(elevation) * speed;
      burstDirs[i * 3 + 2] = Math.sin(elevation) * 0.4;
    }
    const burstGeom = new THREE.BufferGeometry();
    burstGeom.setAttribute('position', new THREE.BufferAttribute(burstPos, 3));
    const burstMat = new THREE.PointsMaterial({
      map: glowTexture,
      color: 0xf7dca0,
      size: 0.42,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const burstPoints = new THREE.Points(burstGeom, burstMat);
    scene.add(burstPoints);

    // 4. Floating Sacred Lotus Petals
    const petalTexture = createPetalTexture();
    const petalCount = variant === 'opening' ? 28 : 22;
    const petals = [];
    const petalGeom = new THREE.PlaneGeometry(0.28, 0.28);

    for (let i = 0; i < petalCount; i++) {
      const mat = new THREE.MeshBasicMaterial({
        map: petalTexture,
        transparent: true,
        opacity: 0.42 + Math.random() * 0.35,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(petalGeom, mat);
      mesh.position.set(
        (Math.random() - 0.5) * 16,
        (Math.random() - 0.5) * 13,
        (Math.random() - 0.5) * 4 + 1
      );
      mesh.rotation.set(Math.random() * 2, Math.random() * 2, Math.random() * 3);
      scene.add(mesh);
      petals.push({
        mesh,
        vy: 0.004 + Math.random() * 0.008,
        swayFreq: 0.4 + Math.random() * 0.9,
        swayAmp: 0.004 + Math.random() * 0.007,
        rotSpeed: (Math.random() - 0.5) * 0.012,
        phase: Math.random() * Math.PI * 2,
      });
    }

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointer.tx = ((e.clientX - rect.left) / rect.width - 0.5) * 0.7;
      pointer.ty = ((e.clientY - rect.top) / rect.height - 0.5) * -0.5;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let isVisible = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = Boolean(entry?.isIntersecting);
      },
      { threshold: 0.02 }
    );
    observer.observe(container);

    let rafId = 0;
    let t = 0;
    let lastTs = performance.now();

    const tick = (now) => {
      rafId = window.requestAnimationFrame(tick);
      if (!isVisible || document.hidden) {
        lastTs = now;
        return;
      }

      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      if (!reducedMotion) {
        t += dt;
      }

      // Smooth pointer parallax
      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;
      camera.position.x = pointer.x;
      camera.position.y = pointer.y;
      camera.lookAt(0, 0, 0);

      // Gentle sacred geometry rotation
      sacredGroup.rotation.z = t * 0.045;
      shivaTri.rotation.z = t * 0.025;
      shaktiTri.rotation.z = -t * 0.025;

      // Update floating stardust
      if (!reducedMotion) {
        const posAttr = starGeom.getAttribute('position');
        for (let i = 0; i < starCount; i++) {
          let x = posAttr.array[i * 3] + starVel[i * 3];
          let y = posAttr.array[i * 3 + 1] + starVel[i * 3 + 1];
          if (y > 8.5) y = -8.5;
          if (x > 11) x = -11;
          if (x < -11) x = 11;
          posAttr.array[i * 3] = x;
          posAttr.array[i * 3 + 1] = y;
        }
        posAttr.needsUpdate = true;

        // Floating lotus petals
        petals.forEach((p) => {
          p.mesh.position.y += p.vy;
          p.mesh.position.x += Math.sin(t * p.swayFreq + p.phase) * p.swayAmp;
          p.mesh.rotation.z += p.rotSpeed;
          p.mesh.rotation.x += p.rotSpeed * 0.6;
          if (p.mesh.position.y > 7.5) {
            p.mesh.position.y = -7.5;
            p.mesh.position.x = (Math.random() - 0.5) * 16;
          }
        });
      }

      // Radial golden energy burst synced with hand-clasp progress (0..1)
      const pVal = Math.max(0, Math.min(1, pulseRef.current));
      if (pVal > 0.005) {
        const bAttr = burstGeom.getAttribute('position');
        const radius = pVal * 6.4;
        for (let i = 0; i < burstCount; i++) {
          bAttr.array[i * 3] = burstDirs[i * 3] * radius;
          bAttr.array[i * 3 + 1] = burstDirs[i * 3 + 1] * radius;
          bAttr.array[i * 3 + 2] = burstDirs[i * 3 + 2] * radius;
        }
        bAttr.needsUpdate = true;
        burstMat.opacity = Math.sin(pVal * Math.PI) * 0.95;
      } else {
        burstMat.opacity = 0;
      }

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      glowTexture.dispose();
      petalTexture.dispose();
      starGeom.dispose();
      starMat.dispose();
      burstGeom.dispose();
      burstMat.dispose();
      petalGeom.dispose();
      petals.forEach((p) => p.mesh.material.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [variant]);

  return <div ref={mountRef} className={`divine-canvas-layer ${className}`} aria-hidden="true" />;
}
