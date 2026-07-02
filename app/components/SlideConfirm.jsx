"use client";

import { useRef, useState } from "react";

const THUMB_SIZE = 48;

export default function SlideConfirm({ label = "Glisse pour valider →", onConfirm }) {
  const trackRef = useRef(null);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [done, setDone] = useState(false);

  const trackMax = () => {
    const track = trackRef.current;
    if (!track) return 0;
    return track.getBoundingClientRect().width - THUMB_SIZE - 8;
  };

  const handlePointerDown = (e) => {
    if (done) return;
    setDragging(true);
    e.target.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!dragging || done) return;
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const max = trackMax();
    const x = Math.min(Math.max(e.clientX - rect.left - THUMB_SIZE / 2, 0), max);
    setDragX(x);
  };

  const handlePointerUp = () => {
    if (done) return;
    setDragging(false);
    const max = trackMax();
    if (dragX > max * 0.75) {
      setDragX(max);
      setDone(true);
      onConfirm?.();
    } else {
      setDragX(0);
    }
  };

  return (
    <div ref={trackRef} className="slide-track">
      <span className="slide-label">{done ? "C'est noté ✓" : label}</span>
      <div
        className="slide-thumb"
        style={{ transform: `translateX(${dragX}px)` }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        →
      </div>
    </div>
  );
}
