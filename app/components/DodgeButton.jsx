"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const MARGIN = 10;
const TRIGGER_RADIUS = 90;

export default function DodgeButton({ zoneRef, children = "Non" }) {
  const btnRef = useRef(null);
  const [pos, setPos] = useState(null);

  const dodge = useCallback(() => {
    const zone = zoneRef.current;
    const btn = btnRef.current;
    if (!zone || !btn) return;
    const zoneRect = zone.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    const maxLeft = Math.max(zoneRect.width - btnRect.width - MARGIN, MARGIN);
    const maxTop = Math.max(zoneRect.height - btnRect.height - MARGIN, MARGIN);
    setPos({
      left: MARGIN + Math.random() * (maxLeft - MARGIN),
      top: MARGIN + Math.random() * (maxTop - MARGIN),
    });
  }, [zoneRef]);

  useEffect(() => {
    const zone = zoneRef.current;
    if (!zone) return;
    const onMove = (e) => {
      const btn = btnRef.current;
      if (!btn) return;
      const rect = btn.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      if (Math.hypot(e.clientX - cx, e.clientY - cy) < TRIGGER_RADIUS) dodge();
    };
    zone.addEventListener("pointermove", onMove);
    return () => zone.removeEventListener("pointermove", onMove);
  }, [zoneRef, dodge]);

  return (
    <button
      ref={btnRef}
      type="button"
      className="btn btn-ghost dodge-btn"
      style={pos ? { position: "absolute", left: pos.left, top: pos.top } : undefined}
      onPointerDown={(e) => {
        e.preventDefault();
        dodge();
      }}
      onPointerEnter={dodge}
      onClick={(e) => e.preventDefault()}
      tabIndex={-1}
      aria-hidden="true"
    >
      {children}
    </button>
  );
}
