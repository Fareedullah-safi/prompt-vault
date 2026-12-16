"use client";

import { useEffect, useRef } from "react";

const HOVER_TARGETS = "button:not(:disabled), a[href], [role='button'], h1, h2, h3, h4, h5, h6, p, [data-cursor-hover]";

/** A subtle glass-glow follower for mouse and pen pointers. */
export default function CursorAura() {
  const cursorRef = useRef(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    const pointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!cursor || !pointerQuery.matches) return;

    let targetX = -100;
    let targetY = -100;
    let currentX = targetX;
    let currentY = targetY;
    let frame = 0;
    let rippleTimeout;

    const animate = () => {
      const easing = reduceMotionQuery.matches ? 1 : 0.22;
      currentX += (targetX - currentX) * easing;
      currentY += (targetY - currentY) * easing;
      cursor.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;

      if (Math.abs(targetX - currentX) > 0.25 || Math.abs(targetY - currentY) > 0.25) {
        frame = window.requestAnimationFrame(animate);
      } else {
        currentX = targetX;
        currentY = targetY;
        cursor.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;
        frame = 0;
      }
    };

    const onMove = (event) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
      targetX = event.clientX;
      targetY = event.clientY;
      cursor.dataset.visible = "true";
      cursor.dataset.hovering = document.elementFromPoint(targetX, targetY)?.closest(HOVER_TARGETS) ? "true" : "false";
      if (!frame) frame = window.requestAnimationFrame(animate);
    };

    const onLeave = (event) => {
      if (event.type === "blur" || !event.relatedTarget) {
        cursor.dataset.visible = "false";
        cursor.dataset.hovering = "false";
      }
    };

    const onPointerDown = () => {
      cursor.dataset.pressed = "true";
      window.clearTimeout(rippleTimeout);
      rippleTimeout = window.setTimeout(() => {
        cursor.dataset.pressed = "false";
      }, 560);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerout", onLeave);
    window.addEventListener("blur", onLeave);
    window.addEventListener("pointerdown", onPointerDown);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerout", onLeave);
      window.removeEventListener("blur", onLeave);
      window.removeEventListener("pointerdown", onPointerDown);
      window.clearTimeout(rippleTimeout);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <span ref={cursorRef} className="glass-cursor" data-visible="false" data-hovering="false" data-pressed="false" aria-hidden="true">
      <span className="glass-cursor-ripple" />
      <span className="glass-cursor-highlight" />
      <span className="glass-cursor-core" />
    </span>
  );
}
