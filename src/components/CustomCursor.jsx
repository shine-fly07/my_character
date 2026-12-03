import React, { useEffect, useState, useRef } from 'react';
import { damp, subscribeFrame } from '../utils/animationLoop';

const INTERACTIVE_SELECTOR =
  'button, a, input, textarea, select, [role="button"], .nav-link, .btn-primary, .btn-secondary, .modal-close, .status-badge, [tabindex], label';

export default function CustomCursor() {
  const dotRef = useRef(null);
  const auraRef = useRef(null);
  const [isTouchDevice] = useState(() => {
    if (typeof window === 'undefined') return false;
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  });

  // Mutable animation & pointer state stored in ref to prevent React re-renders
  const stateRef = useRef({
    dotX: -100,
    dotY: -100,
    auraX: -100,
    auraY: -100,
    dotScale: 1,
    auraScale: 1,
    lastDomDotX: NaN,
    lastDomDotY: NaN,
    lastDomDotScale: NaN,
    lastDomAuraX: NaN,
    lastDomAuraY: NaN,
    lastDomAuraScale: NaN,
    initializedPos: false,
    isVisible: false,
    isHovered: false,
    isClicked: false,
  });

  useEffect(() => {
    if (isTouchDevice) return undefined;

    const state = stateRef.current;

    const setVisible = (visible) => {
      if (state.isVisible === visible) return;
      state.isVisible = visible;
      const dot = dotRef.current;
      const aura = auraRef.current;
      if (visible) {
        if (dot) dot.classList.add('visible');
        if (aura) aura.classList.add('visible');
      } else {
        if (dot) dot.classList.remove('visible');
        if (aura) aura.classList.remove('visible');
      }
    };

    const onMouseOver = (e) => {
      const target = e.target;
      if (target && target.closest(INTERACTIVE_SELECTOR)) {
        if (!state.isHovered) {
          state.isHovered = true;
          if (dotRef.current) dotRef.current.classList.add('hovered');
          if (auraRef.current) auraRef.current.classList.add('hovered');
        }
      }
    };

    const onMouseOut = (e) => {
      const target = e.target;
      if (target && target.closest(INTERACTIVE_SELECTOR)) {
        if (e.relatedTarget && e.relatedTarget.closest(INTERACTIVE_SELECTOR)) {
          return;
        }
        if (state.isHovered) {
          state.isHovered = false;
          if (dotRef.current) dotRef.current.classList.remove('hovered');
          if (auraRef.current) auraRef.current.classList.remove('hovered');
        }
      }
    };

    const onMouseDown = () => {
      state.isClicked = true;
      if (dotRef.current) dotRef.current.classList.add('clicked');
      if (auraRef.current) auraRef.current.classList.add('clicked');
    };

    const onMouseUp = () => {
      state.isClicked = false;
      if (dotRef.current) dotRef.current.classList.remove('clicked');
      if (auraRef.current) auraRef.current.classList.remove('clicked');
    };

    const onMouseLeave = () => {
      setVisible(false);
    };

    const onMouseEnter = () => {
      if (state.initializedPos) {
        setVisible(true);
      }
    };

    const onFrame = (dt, pointer) => {
      if (!pointer.hasMoved) return;

      if (!state.initializedPos) {
        state.initializedPos = true;
        state.dotX = pointer.x;
        state.dotY = pointer.y;
        state.auraX = pointer.x;
        state.auraY = pointer.y;
        setVisible(true);
      } else if (pointer.isInside && !state.isVisible) {
        setVisible(true);
      }

      state.dotX = damp(state.dotX, pointer.x, 32, dt);
      state.dotY = damp(state.dotY, pointer.y, 32, dt);
      state.auraX = damp(state.auraX, pointer.x, 14, dt);
      state.auraY = damp(state.auraY, pointer.y, 14, dt);

      let targetDotScale = 1;
      let targetAuraScale = 1;

      if (state.isClicked) {
        targetDotScale = 0.45;
        targetAuraScale = state.isHovered ? 1.2 : 0.82;
      } else if (state.isHovered) {
        targetDotScale = 0.55;
        targetAuraScale = 1.45;
      }

      state.dotScale = damp(state.dotScale, targetDotScale, 16, dt);
      state.auraScale = damp(state.auraScale, targetAuraScale, 16, dt);

      // Skip DOM transform writes once cursor has settled
      const dotDirty =
        !(Math.abs(state.dotX - state.lastDomDotX) < 0.02 &&
          Math.abs(state.dotY - state.lastDomDotY) < 0.02 &&
          Math.abs(state.dotScale - state.lastDomDotScale) < 0.001);

      if (dotDirty && dotRef.current) {
        state.lastDomDotX = state.dotX;
        state.lastDomDotY = state.dotY;
        state.lastDomDotScale = state.dotScale;
        dotRef.current.style.transform = `translate3d(${state.dotX.toFixed(2)}px, ${state.dotY.toFixed(2)}px, 0) translate(-50%, -50%) scale(${state.dotScale.toFixed(3)})`;
      }

      const auraDirty =
        !(Math.abs(state.auraX - state.lastDomAuraX) < 0.02 &&
          Math.abs(state.auraY - state.lastDomAuraY) < 0.02 &&
          Math.abs(state.auraScale - state.lastDomAuraScale) < 0.001);

      if (auraDirty && auraRef.current) {
        state.lastDomAuraX = state.auraX;
        state.lastDomAuraY = state.auraY;
        state.lastDomAuraScale = state.auraScale;
        auraRef.current.style.transform = `translate3d(${state.auraX.toFixed(2)}px, ${state.auraY.toFixed(2)}px, 0) translate(-50%, -50%) scale(${state.auraScale.toFixed(3)})`;
      }
    };

    window.addEventListener('mouseover', onMouseOver, { passive: true });
    window.addEventListener('mouseout', onMouseOut, { passive: true });
    window.addEventListener('mousedown', onMouseDown, { passive: true });
    window.addEventListener('mouseup', onMouseUp, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave, { passive: true });
    document.addEventListener('mouseenter', onMouseEnter, { passive: true });

    const unsubscribe = subscribeFrame(onFrame);

    return () => {
      window.removeEventListener('mouseover', onMouseOver);
      window.removeEventListener('mouseout', onMouseOut);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('mouseleave', onMouseLeave);
      document.removeEventListener('mouseenter', onMouseEnter);
      unsubscribe();
    };
  }, [isTouchDevice]);

  if (isTouchDevice) return null;

  return (
    <>
      <div ref={dotRef} className="cursor-dot" />
      <div ref={auraRef} className="cursor-aura" />
    </>
  );
}
