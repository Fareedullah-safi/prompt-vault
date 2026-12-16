"use client";

import { useEffect, useRef } from "react";

const HOVER_TARGETS =
  "button:not(:disabled), a[href], [role='button'], h1, h2, h3, h4, h5, h6, p, [data-cursor-hover]";

export default function CursorAura() {
  const cursorRef = useRef(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    const desktopPointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (!cursor || !desktopPointer.matches) return;

    let targetX = -100;
    let targetY = -100;
    let currentX = targetX;
    let currentY = targetY;
    let frame = 0;
    let rippleTimer;

    function animate() {
      const easing = reducedMotion.matches ? 1 : 0.2;
      currentX += (targetX - currentX) * easing;
      currentY += (targetY - currentY) * easing;

      cursor.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;

      if (Math.abs(targetX - currentX) > 0.3 || Math.abs(targetY - currentY) > 0.3) {
        frame = requestAnimationFrame(animate);
      } else {
        currentX = targetX;
        currentY = targetY;
        cursor.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;
        frame = 0;
      }
    }

    function onMove(event) {
      if (event.pointerType !== "mouse") return;

      targetX = event.clientX;
      targetY = event.clientY;
      cursor.dataset.visible = "true";

      const target = document.elementFromPoint(targetX, targetY);
      cursor.dataset.hovering = target?.closest(HOVER_TARGETS) ? "true" : "false";

      if (!frame) frame = requestAnimationFrame(animate);
    }

    function onPointerDown() {
      cursor.dataset.pressed = "true";
      clearTimeout(rippleTimer);
      rippleTimer = setTimeout(() => {
        cursor.dataset.pressed = "false";
      }, 560);
    }

    function onLeave(event) {
      if (event.type === "blur" || !event.relatedTarget) {
        cursor.dataset.visible = "false";
        cursor.dataset.hovering = "false";
      }
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerout", onLeave);
    window.addEventListener("blur", onLeave);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerout", onLeave);
      window.removeEventListener("blur", onLeave);
      clearTimeout(rippleTimer);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <span
      ref={cursorRef}
      className="glass-cursor"
      data-visible="false"
      data-hovering="false"
      data-pressed="false"
      aria-hidden="true"
    >
      <span className="glass-cursor-ripple" />
      <span className="glass-cursor-shine" />
      <span className="glass-cursor-center" />
    </span>
  );
}
