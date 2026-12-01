"use client";

import { useEffect, useRef } from "react";
import styles from "./noel.module.css";

const COLORS = ["#ffd27a", "#fff8ec", "#ff8fab", "#ff5d73", "#e7b558", "#ffffff"];
const MAX_PARTICLES = 420;

export default function Confetti() {
  const ref = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    const parts = [];
    const rings = [];
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = performance.now();
    let rain = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawn = (x, y, vx, vy) => {
      if (parts.length >= MAX_PARTICLES) return;
      parts.push({
        x,
        y,
        vx,
        vy,
        size: 5 + Math.random() * 7,
        ratio: 0.4 + Math.random() * 0.6,
        rot: Math.random() * 6.28,
        vr: (Math.random() - 0.5) * 12,
        tilt: Math.random() * 6.28,
        vt: 4 + Math.random() * 6,
        color: COLORS[(Math.random() * COLORS.length) | 0],
        dot: Math.random() < 0.25,
        life: 0,
        ttl: 4 + Math.random() * 3,
      });
    };

    // Explosion in every direction, or inside a cone when `spread` is given.
    const burst = (x, y, count, power, angle = 0, spread = Math.PI * 2) => {
      for (let i = 0; i < count; i++) {
        const a = angle + (Math.random() - 0.5) * spread;
        const speed = power * (0.35 + Math.random() * 0.65);
        spawn(x, y, Math.cos(a) * speed, Math.sin(a) * speed - 160);
      }
      rings.push({ x, y, life: 0 });
    };

    const frame = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      rain += dt * 16;
      while (rain >= 1) {
        rain -= 1;
        spawn(Math.random() * w, -20, (Math.random() - 0.5) * 40, 60 + Math.random() * 90);
      }

      ctx.clearRect(0, 0, w, h);

      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.life += dt;
        p.vy += 600 * dt;
        p.vx -= p.vx * 1.6 * dt;
        p.vy -= p.vy * 1.8 * dt;
        p.tilt += p.vt * dt;
        p.rot += p.vr * dt;
        p.x += (p.vx + Math.sin(p.tilt) * 30) * dt;
        p.y += p.vy * dt;

        if (p.y > h + 40 || p.life > p.ttl) {
          parts.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = Math.min(1, (p.ttl - p.life) / 0.6);
        ctx.fillStyle = p.color;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, Math.cos(p.tilt));
        if (p.dot) {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.4, 0, 6.28);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, (-p.size * p.ratio) / 2, p.size, p.size * p.ratio);
        }
        ctx.restore();
      }

      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        r.life += dt;
        if (r.life > 0.7) {
          rings.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = 1 - r.life / 0.7;
        ctx.strokeStyle = "#ffd27a";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 20 + r.life * 520, 0, 6.28);
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };

    // Big finale when the last word lands: centre explosion + two corner cannons.
    const finale = () => {
      const key = document.querySelector("[data-burst]");
      const box = key ? key.getBoundingClientRect() : { left: w / 2, top: h / 2, width: 0, height: 0 };
      burst(box.left + box.width / 2, box.top + box.height / 2, 150, 760);
      burst(0, h, 70, 980, -Math.PI / 3, 0.7);
      burst(w, h, 70, 980, (-2 * Math.PI) / 3, 0.7);
    };

    const onTap = (e) => burst(e.clientX, e.clientY, 60, 520);

    resize();
    raf = requestAnimationFrame(frame);
    window.addEventListener("resize", resize);
    window.addEventListener("pointerdown", onTap);

    let cancelled = false;
    const key = document.querySelector("[data-burst]");
    const slam = key && key.getAnimations ? key.getAnimations()[0] : null;
    if (slam && slam.playState !== "finished") {
      slam.finished.then(() => !cancelled && finale()).catch(() => {});
    } else {
      finale();
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", onTap);
    };
  }, []);

  return <canvas ref={ref} className={styles.canvas} aria-hidden="true" />;
}
