import React, { useEffect, useRef, useState } from 'react';

const BG_HEX = '#f40a09';

// Calibrated directional pose map (screen coordinates: 0 = Right, 90 = Down, 180 = Left, 270 = Up)
const CENTER_FRAME = 'frame_07';

const GAZE_SECTORS = [
  { mid: 'frame_35', outer: 'frame_49' }, // 0°   Right
  { mid: 'frame_35', outer: 'frame_49' }, // 45°  Down-Right (blends cleanly toward Down as angle increases)
  { mid: 'frame_17', outer: 'frame_33' }, // 90°  Down
  { mid: 'frame_02', outer: 'frame_30' }, // 135° Down-Left
  { mid: 'frame_01', outer: 'frame_16' }, // 180° Left
  { mid: 'frame_62', outer: 'frame_25' }, // 225° Up-Left
  { mid: 'frame_03', outer: 'frame_22' }, // 270° Up
  { mid: 'frame_57', outer: 'frame_06' }, // 315° Up-Right
];

const UNIQUE_FRAME_NAMES = Array.from(
  new Set([
    CENTER_FRAME,
    ...GAZE_SECTORS.flatMap((sector) => [sector.mid, sector.outer]),
  ])
);

// Cosine Hermite S-curve for smooth, artifact-free blending
function smoothCosine(t) {
  const clamped = Math.max(0, Math.min(1, t));
  return (1 - Math.cos(clamped * Math.PI)) / 2;
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export default function CharacterCanvas({ onLoaded }) {
  const canvasRef = useRef(null);
  const [loadedCount, setLoadedCount] = useState(0);
  const [isReady, setIsReady] = useState(false);

  const imagesRef = useRef({});

  // Start cursor at neutral eye center so initial pose is straight-ahead eye contact
  const cursorRef = useRef({
    x: window.innerWidth * 0.5,
    y: window.innerHeight * 0.37,
    targetX: window.innerWidth * 0.5,
    targetY: window.innerHeight * 0.37,
    hasPointer: false,
  });

  const animStateRef = useRef({
    gazeX: 0,
    gazeY: 0,
    parallaxX: 0,
    parallaxY: 0,
  });

  // Preload only the calibrated unique gaze frames
  useEffect(() => {
    let count = 0;
    const loadedMap = {};
    const total = UNIQUE_FRAME_NAMES.length;

    const handleDone = () => {
      count++;
      setLoadedCount(count);
      if (count === total) {
        setIsReady(true);
        if (onLoaded) onLoaded();
      }
    };

    UNIQUE_FRAME_NAMES.forEach((name) => {
      const img = new Image();
      img.src = `/frames/${name}.webp?v=5`;
      img.onload = handleDone;
      img.onerror = handleDone;
      loadedMap[name] = img;
    });

    imagesRef.current = loadedMap;
  }, [onLoaded]);

  // Track pointer position smoothly
  useEffect(() => {
    const handleMouseMove = (e) => {
      cursorRef.current.targetX = e.clientX;
      cursorRef.current.targetY = e.clientY;
      cursorRef.current.hasPointer = true;
    };

    const handleTouchMove = (e) => {
      if (e.touches && e.touches[0]) {
        cursorRef.current.targetX = e.touches[0].clientX;
        cursorRef.current.targetY = e.touches[0].clientY;
        cursorRef.current.hasPointer = true;
      }
    };

    const handleMouseLeave = () => {
      cursorRef.current.hasPointer = false;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  // Frame-rate-independent 2D gaze & head coordination loop
  useEffect(() => {
    if (!isReady) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });

    let animationFrameId;
    let lastTime = performance.now();

    const render = (now) => {
      const dt = Math.min(Math.max((now - lastTime) / 1000, 0.001), 0.05);
      lastTime = now;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const displayWidth = window.innerWidth;
      const displayHeight = window.innerHeight;

      if (canvas.width !== displayWidth * dpr || canvas.height !== displayHeight * dpr) {
        canvas.width = displayWidth * dpr;
        canvas.height = displayHeight * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      const centerImg = imagesRef.current[CENTER_FRAME];
      const imgW = (centerImg && centerImg.naturalWidth) || 1920;
      const imgH = (centerImg && centerImg.naturalHeight) || 1080;

      // Slight overscale (1.04x) ensures parallax never exposes canvas edges
      const scale = Math.max(displayWidth / imgW, displayHeight / imgH) * 1.04;
      const drawW = imgW * scale;
      const drawH = imgH * scale;
      const baseDrawX = (displayWidth - drawW) / 2;
      const baseDrawY = (displayHeight - drawH) / 2;

      // Neutral eye-midpoint position on screen
      const eyeOriginX = baseDrawX + drawW * 0.495;
      const eyeOriginY = baseDrawY + drawH * 0.37;

      const cursor = cursorRef.current;
      if (!cursor.hasPointer) {
        cursor.targetX = eyeOriginX;
        cursor.targetY = eyeOriginY;
      }

      // Uniform exponential smoothing synchronized with CustomCursor
      const cursorAlpha = 1 - Math.exp(-16 * dt);
      const gazeAlpha = 1 - Math.exp(-10 * dt);
      const parallaxAlpha = 1 - Math.exp(-8 * dt);

      cursor.x += (cursor.targetX - cursor.x) * cursorAlpha;
      cursor.y += (cursor.targetY - cursor.y) * cursorAlpha;

      // Normalize displacement around eye origin into [-1, 1] 2D gaze coordinates
      const spanX = Math.max(eyeOriginX, displayWidth - eyeOriginX) * 0.72;
      const spanY = Math.max(eyeOriginY, displayHeight - eyeOriginY) * 0.72;

      const targetGazeX = clamp((cursor.x - eyeOriginX) / Math.max(spanX, 1), -1, 1);
      const targetGazeY = clamp((cursor.y - eyeOriginY) / Math.max(spanY, 1), -1, 1);

      // Smooth in 2D Cartesian space so crossing center passes naturally through eye contact
      const state = animStateRef.current;
      state.gazeX += (targetGazeX - state.gazeX) * gazeAlpha;
      state.gazeY += (targetGazeY - state.gazeY) * gazeAlpha;

      // Coordinated subtle head/body lean toward cursor
      const targetParallaxX = state.gazeX * 14;
      const targetParallaxY = state.gazeY * 10;
      state.parallaxX += (targetParallaxX - state.parallaxX) * parallaxAlpha;
      state.parallaxY += (targetParallaxY - state.parallaxY) * parallaxAlpha;

      // Convert smoothed 2D Cartesian gaze to polar (r, sector) for bilinear frame lookup
      const radius = Math.min(1, Math.hypot(state.gazeX, state.gazeY));
      let angle = Math.atan2(state.gazeY, state.gazeX);
      if (angle < 0) angle += Math.PI * 2;

      const sectorFloat = (angle / (Math.PI * 2)) * GAZE_SECTORS.length;
      const s0 = Math.floor(sectorFloat) % GAZE_SECTORS.length;
      const s1 = (s0 + 1) % GAZE_SECTORS.length;
      const angBlend = smoothCosine(sectorFloat - Math.floor(sectorFloat));

      // Compute exact normalized layer weights summing to 1.0
      const weights = {};
      const addWeight = (name, w) => {
        if (w <= 0.002) return;
        weights[name] = (weights[name] || 0) + w;
      };

      if (radius <= 0.5) {
        const t = smoothCosine(radius / 0.5);
        addWeight(CENTER_FRAME, 1 - t);
        addWeight(GAZE_SECTORS[s0].mid, t * (1 - angBlend));
        addWeight(GAZE_SECTORS[s1].mid, t * angBlend);
      } else {
        const t = smoothCosine((radius - 0.5) / 0.5);
        addWeight(GAZE_SECTORS[s0].mid, (1 - t) * (1 - angBlend));
        addWeight(GAZE_SECTORS[s1].mid, (1 - t) * angBlend);
        addWeight(GAZE_SECTORS[s0].outer, t * (1 - angBlend));
        addWeight(GAZE_SECTORS[s1].outer, t * angBlend);
      }

      // Fill background
      ctx.fillStyle = BG_HEX;
      ctx.fillRect(0, 0, displayWidth, displayHeight);

      const drawX = baseDrawX + state.parallaxX;
      const drawY = baseDrawY + state.parallaxY;

      // Sort descending by weight so dominant pose is base layer (alpha 1.0)
      // Sequential compositing: alpha_i = w_i / sum(w_0..w_i) yields exact sum(w_i * I_i)
      const layers = Object.entries(weights).sort((a, b) => b[1] - a[1]);
      let cumulativeWeight = 0;

      for (const [name, weight] of layers) {
        const img = imagesRef.current[name];
        if (!img || !img.complete || img.naturalWidth === 0) continue;

        cumulativeWeight += weight;
        const alpha = cumulativeWeight > 0 ? weight / cumulativeWeight : 1;
        ctx.globalAlpha = Math.min(1, Math.max(0, alpha));
        ctx.drawImage(img, drawX, drawY, drawW, drawH);
      }

      ctx.globalAlpha = 1;
      ctx.restore();
      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isReady]);

  const totalFrames = UNIQUE_FRAME_NAMES.length;

  return (
    <div style={{ position: 'fixed', inset: 0, overflow: 'hidden', zIndex: 1, backgroundColor: BG_HEX }}>
      {!isReady && (
        <div style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: BG_HEX,
          color: '#ffffff',
          zIndex: 10
        }}>
          <div style={{ fontSize: '1rem', fontWeight: 600, letterSpacing: '0.15em', marginBottom: '12px' }}>
            LOADING LUXURY EXPERIENCE...
          </div>
          <div style={{
            width: '200px',
            height: '3px',
            background: 'rgba(255,255,255,0.2)',
            borderRadius: '2px',
            overflow: 'hidden'
          }}>
            <div style={{
              width: `${Math.round((loadedCount / totalFrames) * 100)}%`,
              height: '100%',
              background: '#ffffff',
              transition: 'width 0.2s ease'
            }} />
          </div>
          <div style={{ fontSize: '0.75rem', marginTop: '8px', opacity: 0.7 }}>
            {loadedCount} / {totalFrames} frames
          </div>
        </div>
      )}

      <canvas
        ref={canvasRef}
        style={{
          width: '100vw',
          height: '100vh',
          display: 'block',
          objectFit: 'cover'
        }}
      />
    </div>
  );
}
