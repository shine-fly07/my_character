// Shared single-loop requestAnimationFrame scheduler and passive pointer tracker.
// Decouples high-frequency pointer updates from React state and runs all cursor/canvas
// animations in lockstep with frame-rate-independent delta-time interpolation.

const subscribers = new Set();

const pointerState = {
  x: typeof window !== 'undefined' ? window.innerWidth * 0.5 : 0,
  y: typeof window !== 'undefined' ? window.innerHeight * 0.37 : 0,
  hasMoved: false,
  isInside: false,
};

let rafId = null;
let lastTime = 0;
let listenersAttached = false;

function onPointerMove(e) {
  pointerState.x = e.clientX;
  pointerState.y = e.clientY;
  pointerState.hasMoved = true;
  pointerState.isInside = true;
}

function onPointerLeave() {
  pointerState.isInside = false;
}

function onPointerEnter(e) {
  if (typeof e.clientX === 'number' && typeof e.clientY === 'number') {
    pointerState.x = e.clientX;
    pointerState.y = e.clientY;
    pointerState.hasMoved = true;
  }
  pointerState.isInside = true;
}

function attachListeners() {
  if (listenersAttached || typeof window === 'undefined') return;
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  document.addEventListener('mouseleave', onPointerLeave, { passive: true });
  document.addEventListener('mouseenter', onPointerEnter, { passive: true });
  listenersAttached = true;
}

function detachListeners() {
  if (!listenersAttached || typeof window === 'undefined') return;
  window.removeEventListener('pointermove', onPointerMove);
  document.removeEventListener('mouseleave', onPointerLeave);
  document.removeEventListener('mouseenter', onPointerEnter);
  listenersAttached = false;
}

function frameTick(now) {
  const dt = Math.min(Math.max((now - lastTime) / 1000, 0.001), 0.05);
  lastTime = now;

  subscribers.forEach((callback) => {
    callback(dt, pointerState);
  });

  if (subscribers.size > 0) {
    rafId = requestAnimationFrame(frameTick);
  } else {
    rafId = null;
  }
}

/**
 * Frame-rate-independent exponential interpolation (lerp).
 */
export function damp(current, target, lambda, dt) {
  const alpha = 1 - Math.exp(-lambda * dt);
  return current + (target - current) * alpha;
}

/**
 * Subscribe a render callback to the shared requestAnimationFrame loop.
 * Returns an unsubscribe cleanup function.
 */
export function subscribeFrame(callback) {
  subscribers.add(callback);
  attachListeners();

  if (rafId === null && typeof window !== 'undefined') {
    lastTime = performance.now();
    rafId = requestAnimationFrame(frameTick);
  }

  return () => {
    subscribers.delete(callback);
    if (subscribers.size === 0) {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      detachListeners();
    }
  };
}
