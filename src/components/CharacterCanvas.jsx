import React, { useEffect, useRef, useState } from 'react';
import { damp, subscribeFrame } from '../utils/animationLoop';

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
  const progressFillRef = useRef(null);
  const progressLabelRef = useRef(null);
  const [isReady, setIsReady] = useState(false);

  const onLoadedRef = useRef(onLoaded);
  onLoadedRef.current = onLoaded;

  const imagesRef = useRef({});
  const scaledCacheRef = useRef({});
  const bgCanvasRef = useRef(null);

  // Cached layout & viewport metrics updated strictly on resize / init
  const metricsRef = useRef({
    dpr: 1,
    rectLeft: 0,
    rectTop: 0,
    displayWidth: 1920,
    displayHeight: 1080,
    drawW: 1920,
    drawH: 1080,
    baseDrawX: 0,
    baseDrawY: 0,
    eyeOriginX: 950,
    eyeOriginY: 400,
    spanX: 684,
    spanY: 490,
    maxParallaxX: 14,
    maxParallaxY: 10,
  });

  // Mutable cursor & animation state kept out of React state
  const animStateRef = useRef({
    cursorX: typeof window !== 'undefined' ? window.innerWidth * 0.5 : 960,
    cursorY: typeof window !== 'undefined' ? window.innerHeight * 0.37 : 400,
    gazeX: 0,
    gazeY: 0,
    parallaxX: 0,
    parallaxY: 0,
    lastGazeX: NaN,
    lastGazeY: NaN,
    lastParallaxX: NaN,
    lastParallaxY: NaN,
    needsDraw: true,
  });

  // Preload the calibrated unique gaze frames once on mount
  useEffect(() => {
    let cancelled = false;
    let count = 0;
    const loadedMap = {};
    const total = UNIQUE_FRAME_NAMES.length;

    const handleDone = () => {
      if (cancelled) return;
      count++;
      if (progressFillRef.current) {
        progressFillRef.current.style.width = `${Math.round((count / total) * 100)}%`;
      }
      if (progressLabelRef.current) {
        progressLabelRef.current.textContent = `${count} / ${total} frames`;
      }
      if (count === total) {
        setIsReady(true);
        if (onLoadedRef.current) onLoadedRef.current();
      }
    };

    UNIQUE_FRAME_NAMES.forEach((name) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = `/frames/${name}.webp?v=5`;
      img.onload = handleDone;
      img.onerror = handleDone;
      loadedMap[name] = img;
    });

    imagesRef.current = loadedMap;

    return () => {
      cancelled = true;
    };
  }, []);

  // Single shared rAF loop + resize-only bounds/offscreen caching
  useEffect(() => {
    if (!isReady) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return undefined;

    const getCachedFrame = (name) => {
      const cache = scaledCacheRef.current;
      if (cache[name]) return cache[name];

      const img = imagesRef.current[name];
      if (!img || !img.complete || img.naturalWidth === 0) return null;

      const m = metricsRef.current;
      // Pre-render offscreen at target device resolution (capped at native dimensions to save memory)
      const targetW = Math.min(Math.ceil(m.drawW * m.dpr), img.naturalWidth);
      const targetH = Math.min(Math.ceil(m.drawH * m.dpr), img.naturalHeight);

      const offscreen = document.createElement('canvas');
      offscreen.width = Math.max(1, targetW);
      offscreen.height = Math.max(1, targetH);
      const octx = offscreen.getContext('2d', { alpha: false });
      if (octx) {
        octx.drawImage(img, 0, 0, offscreen.width, offscreen.height);
      }

      cache[name] = offscreen;
      return offscreen;
    };

    let idleHandle = null;
    let idleIndex = 0;
    const useIdleCb = typeof window.requestIdleCallback === 'function';

    const cancelIdleWarm = () => {
      if (idleHandle === null) return;
      if (useIdleCb && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleHandle);
      } else {
        window.clearTimeout(idleHandle);
      }
      idleHandle = null;
    };

    const warmNextFrame = (deadline) => {
      idleHandle = null;
      while (
        idleIndex < UNIQUE_FRAME_NAMES.length &&
        (!deadline || deadline.timeRemaining() > 2 || deadline.didTimeout)
      ) {
        getCachedFrame(UNIQUE_FRAME_NAMES[idleIndex]);
        idleIndex++;
      }
      if (idleIndex < UNIQUE_FRAME_NAMES.length) {
        idleHandle = useIdleCb
          ? window.requestIdleCallback(warmNextFrame, { timeout: 250 })
          : window.setTimeout(() => warmNextFrame(null), 16);
      }
    };

    const scheduleIdleWarm = () => {
      cancelIdleWarm();
      idleIndex = 0;
      idleHandle = useIdleCb
        ? window.requestIdleCallback(warmNextFrame, { timeout: 250 })
        : window.setTimeout(() => warmNextFrame(null), 16);
    };

    const updateMetrics = () => {
      const rect = canvas.getBoundingClientRect();
      const displayWidth = rect.width || window.innerWidth;
      const displayHeight = rect.height || window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      const pixelWidth = Math.max(1, Math.round(displayWidth * dpr));
      const pixelHeight = Math.max(1, Math.round(displayHeight * dpr));

      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }

      const centerImg = imagesRef.current[CENTER_FRAME];
      const imgW = (centerImg && centerImg.naturalWidth) || 1920;
      const imgH = (centerImg && centerImg.naturalHeight) || 1080;

      // Slight overscale (1.04x) ensures parallax never exposes canvas edges
      const scale = Math.max(displayWidth / imgW, displayHeight / imgH) * 1.04;
      const drawW = imgW * scale;
      const drawH = imgH * scale;
      const baseDrawX = (displayWidth - drawW) / 2;
      const baseDrawY = (displayHeight - drawH) / 2;

      const eyeOriginX = baseDrawX + drawW * 0.495;
      const eyeOriginY = baseDrawY + drawH * 0.37;

      const spanX = Math.max(eyeOriginX, displayWidth - eyeOriginX) * 0.72;
      const spanY = Math.max(eyeOriginY, displayHeight - eyeOriginY) * 0.72;

      const maxParallaxX = Math.min(14, Math.max(0, (drawW - displayWidth) * 0.45));
      const maxParallaxY = Math.min(10, Math.max(0, (drawH - displayHeight) * 0.45));

      metricsRef.current = {
        dpr,
        rectLeft: rect.left,
        rectTop: rect.top,
        displayWidth,
        displayHeight,
        drawW,
        drawH,
        baseDrawX,
        baseDrawY,
        eyeOriginX,
        eyeOriginY,
        spanX: Math.max(spanX, 1),
        spanY: Math.max(spanY, 1),
        maxParallaxX,
        maxParallaxY,
      };

      // Cache static solid background offscreen once per resize
      let bgCanvas = bgCanvasRef.current;
      if (!bgCanvas) {
        bgCanvas = document.createElement('canvas');
        bgCanvasRef.current = bgCanvas;
      }
      bgCanvas.width = pixelWidth;
      bgCanvas.height = pixelHeight;
      const bctx = bgCanvas.getContext('2d', { alpha: false });
      if (bctx) {
        bctx.fillStyle = BG_HEX;
        bctx.fillRect(0, 0, pixelWidth, pixelHeight);
      }

      // Invalidate pre-scaled frame cache on resize and warm center pose immediately
      scaledCacheRef.current = {};
      getCachedFrame(CENTER_FRAME);
      animStateRef.current.needsDraw = true;
      scheduleIdleWarm();
    };

    updateMetrics();
    window.addEventListener('resize', updateMetrics, { passive: true });

    const onFrame = (dt, pointer) => {
      const m = metricsRef.current;
      const state = animStateRef.current;

      const targetX =
        pointer.hasMoved && pointer.isInside
          ? pointer.x - m.rectLeft
          : m.eyeOriginX;
      const targetY =
        pointer.hasMoved && pointer.isInside
          ? pointer.y - m.rectTop
          : m.eyeOriginY;

      state.cursorX = damp(state.cursorX, targetX, 16, dt);
      state.cursorY = damp(state.cursorY, targetY, 16, dt);

      const targetGazeX = clamp((state.cursorX - m.eyeOriginX) / m.spanX, -1, 1);
      const targetGazeY = clamp((state.cursorY - m.eyeOriginY) / m.spanY, -1, 1);

      state.gazeX = damp(state.gazeX, targetGazeX, 10, dt);
      state.gazeY = damp(state.gazeY, targetGazeY, 10, dt);

      const targetParallaxX = state.gazeX * m.maxParallaxX;
      const targetParallaxY = state.gazeY * m.maxParallaxY;

      state.parallaxX = damp(state.parallaxX, targetParallaxX, 8, dt);
      state.parallaxY = damp(state.parallaxY, targetParallaxY, 8, dt);

      const isSettled =
        !state.needsDraw &&
        Math.abs(state.gazeX - state.lastGazeX) < 0.0004 &&
        Math.abs(state.gazeY - state.lastGazeY) < 0.0004 &&
        Math.abs(state.parallaxX - state.lastParallaxX) < 0.02 &&
        Math.abs(state.parallaxY - state.lastParallaxY) < 0.02;

      if (isSettled) return;

      state.lastGazeX = state.gazeX;
      state.lastGazeY = state.gazeY;
      state.lastParallaxX = state.parallaxX;
      state.lastParallaxY = state.parallaxY;
      state.needsDraw = false;

      // Convert smoothed 2D Cartesian gaze to polar (r, sector) for bilinear frame lookup
      const radius = Math.min(1, Math.hypot(state.gazeX, state.gazeY));
      let angle = Math.atan2(state.gazeY, state.gazeX);
      if (angle < 0) angle += Math.PI * 2;

      const sectorFloat = (angle / (Math.PI * 2)) * GAZE_SECTORS.length;
      const s0 = Math.floor(sectorFloat) % GAZE_SECTORS.length;
      const s1 = (s0 + 1) % GAZE_SECTORS.length;
      const angBlend = smoothCosine(sectorFloat - Math.floor(sectorFloat));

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

      const layers = Object.entries(weights).sort((a, b) => b[1] - a[1]);

      const dx = (m.baseDrawX + state.parallaxX) * m.dpr;
      const dy = (m.baseDrawY + state.parallaxY) * m.dpr;
      const dw = m.drawW * m.dpr;
      const dh = m.drawH * m.dpr;

      ctx.setTransform(1, 0, 0, 1, 0, 0);

      // Draw cached static background only if base frame is unavailable or doesn't cover canvas
      if (layers.length === 0 && bgCanvasRef.current) {
        ctx.globalAlpha = 1;
        ctx.drawImage(bgCanvasRef.current, 0, 0);
      }

      let cumulativeWeight = 0;
      for (const [name, weight] of layers) {
        const frameCanvas = getCachedFrame(name);
        if (!frameCanvas) continue;

        cumulativeWeight += weight;
        const alpha = cumulativeWeight > 0 ? weight / cumulativeWeight : 1;
        ctx.globalAlpha = Math.min(1, Math.max(0, alpha));
        ctx.drawImage(frameCanvas, dx, dy, dw, dh);
      }

      if (cumulativeWeight === 0 && bgCanvasRef.current) {
        ctx.globalAlpha = 1;
        ctx.drawImage(bgCanvasRef.current, 0, 0);
      }

      ctx.globalAlpha = 1;
    };

    const unsubscribe = subscribeFrame(onFrame);

    return () => {
      window.removeEventListener('resize', updateMetrics);
      cancelIdleWarm();
      unsubscribe();
      scaledCacheRef.current = {};
      bgCanvasRef.current = null;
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
            <div
              ref={progressFillRef}
              style={{
                width: '0%',
                height: '100%',
                background: '#ffffff',
                transition: 'width 0.2s ease'
              }}
            />
          </div>
          <div ref={progressLabelRef} style={{ fontSize: '0.75rem', marginTop: '8px', opacity: 0.7 }}>
            0 / {totalFrames} frames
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
