import React, { useEffect, useState, useRef } from 'react';

export default function CustomCursor() {
  const dotRef = useRef(null);
  const auraRef = useRef(null);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    const checkTouch = () => {
      return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    };

    if (checkTouch()) {
      setIsTouchDevice(true);
      return;
    }

    let mouseX = -100;
    let mouseY = -100;
    let dotX = -100;
    let dotY = -100;
    let auraX = -100;
    let auraY = -100;
    let dotScale = 1;
    let auraScale = 1;
    let hasMoved = false;
    let isHovered = false;
    let isClicked = false;
    let animId;
    let lastTime = performance.now();

    const interactiveSelector =
      'button, a, input, textarea, select, [role="button"], .nav-link, .btn-primary, .btn-secondary, .modal-close, .status-badge, [tabindex], label';

    const onMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (!hasMoved) {
        hasMoved = true;
        dotX = mouseX;
        dotY = mouseY;
        auraX = mouseX;
        auraY = mouseY;
        if (dotRef.current) dotRef.current.classList.add('visible');
        if (auraRef.current) auraRef.current.classList.add('visible');
      }
    };

    const onMouseOver = (e) => {
      const target = e.target;
      if (target && target.closest(interactiveSelector)) {
        isHovered = true;
        if (dotRef.current) dotRef.current.classList.add('hovered');
        if (auraRef.current) auraRef.current.classList.add('hovered');
      }
    };

    const onMouseOut = (e) => {
      const target = e.target;
      if (target && target.closest(interactiveSelector)) {
        if (e.relatedTarget && e.relatedTarget.closest(interactiveSelector)) {
          return;
        }
        isHovered = false;
        if (dotRef.current) dotRef.current.classList.remove('hovered');
        if (auraRef.current) auraRef.current.classList.remove('hovered');
      }
    };

    const onMouseDown = () => {
      isClicked = true;
      if (dotRef.current) dotRef.current.classList.add('clicked');
      if (auraRef.current) auraRef.current.classList.add('clicked');
    };

    const onMouseUp = () => {
      isClicked = false;
      if (dotRef.current) dotRef.current.classList.remove('clicked');
      if (auraRef.current) auraRef.current.classList.remove('clicked');
    };

    const onMouseLeave = () => {
      if (dotRef.current) dotRef.current.classList.remove('visible');
      if (auraRef.current) auraRef.current.classList.remove('visible');
    };

    const onMouseEnter = () => {
      if (hasMoved) {
        if (dotRef.current) dotRef.current.classList.add('visible');
        if (auraRef.current) auraRef.current.classList.add('visible');
      }
    };

    const render = (now) => {
      // Frame-rate-independent delta time (clamped to avoid large jumps after tab switch)
      const dt = Math.min(Math.max((now - lastTime) / 1000, 0.001), 0.05);
      lastTime = now;

      if (hasMoved) {
        // Uniform exponential smoothing across all refresh rates
        const dotAlpha = 1 - Math.exp(-32 * dt);
        const auraAlpha = 1 - Math.exp(-14 * dt);
        const scaleAlpha = 1 - Math.exp(-16 * dt);

        dotX += (mouseX - dotX) * dotAlpha;
        dotY += (mouseY - dotY) * dotAlpha;

        auraX += (mouseX - auraX) * auraAlpha;
        auraY += (mouseY - auraY) * auraAlpha;

        let targetDotScale = 1;
        let targetAuraScale = 1;

        if (isClicked) {
          targetDotScale = 0.45;
          targetAuraScale = isHovered ? 1.2 : 0.82;
        } else if (isHovered) {
          targetDotScale = 0.55;
          targetAuraScale = 1.45;
        }

        dotScale += (targetDotScale - dotScale) * scaleAlpha;
        auraScale += (targetAuraScale - auraScale) * scaleAlpha;

        if (dotRef.current) {
          dotRef.current.style.transform = `translate3d(${dotX.toFixed(2)}px, ${dotY.toFixed(2)}px, 0) translate(-50%, -50%) scale(${dotScale.toFixed(3)})`;
        }
        if (auraRef.current) {
          auraRef.current.style.transform = `translate3d(${auraX.toFixed(2)}px, ${auraY.toFixed(2)}px, 0) translate(-50%, -50%) scale(${auraScale.toFixed(3)})`;
        }
      }

      animId = requestAnimationFrame(render);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mouseover', onMouseOver, { passive: true });
    window.addEventListener('mouseout', onMouseOut, { passive: true });
    window.addEventListener('mousedown', onMouseDown, { passive: true });
    window.addEventListener('mouseup', onMouseUp, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    document.addEventListener('mouseenter', onMouseEnter);

    animId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseover', onMouseOver);
      window.removeEventListener('mouseout', onMouseOut);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('mouseleave', onMouseLeave);
      document.removeEventListener('mouseenter', onMouseEnter);
      cancelAnimationFrame(animId);
    };
  }, []);

  if (isTouchDevice) return null;

  return (
    <>
      <div ref={dotRef} className="cursor-dot" />
      <div ref={auraRef} className="cursor-aura" />
    </>
  );
}
