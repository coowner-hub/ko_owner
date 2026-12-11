"use client";

import { useEffect, useRef, type CSSProperties } from "react";

interface ScannerProps {
  color?: string;
  background?: string;
  lineCount?: number;
  speed?: number;
  intensity?: number;
  beamWidth?: number;
  lensRadius?: number;
  scanlines?: boolean;
  interactive?: boolean;
  className?: string;
  style?: CSSProperties;
}

/**
 * ScannerBackground
 * Glowing interference lines swept by a scan beam, with cursor lensing,
 * click pings and a faint CRT scanline finish. Pure canvas, no dependencies.
 *
 * Put it inside a `position: relative; overflow: hidden` section; it fills
 * the section and sits behind your content (z-index 0, pointer-events none).
 */
export default function ScannerBackground({
  color = "#2fd1b0",        // line / beam glow colour
  background = "transparent", // "transparent" lets the section colour show through
  lineCount = 46,           // number of interference lines
  speed = 0.22,             // beam sweeps per second
  intensity = 1,            // 0..2 overall brightness
  beamWidth = 0.16,         // fraction of height the beam glows over
  lensRadius = 140,         // cursor lens radius in px
  scanlines = true,         // CRT finish
  interactive = true,       // cursor lensing + click pings
  className = "",
  style = {},
}: ScannerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !parent || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0, h = 0, dpr = 1, raf = 0, last = performance.now(), t = 0;
    const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
    const pings: { x: number; y: number; age: number }[] = [];

    const rgb = (hex: string) => {
      const n = parseInt(hex.replace("#", ""), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    };
    const [r, g, b] = rgb(color);
    const rgba = (a: number) => `rgba(${r},${g},${b},${Math.max(0, Math.min(1, a))})`;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = parent.clientWidth;
      h = parent.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!reduce) t += dt;

      ctx.clearRect(0, 0, w, h);
      if (background !== "transparent") {
        ctx.fillStyle = background;
        ctx.fillRect(0, 0, w, h);
      }

      // ease the lens toward the cursor
      mouse.x += (mouse.tx - mouse.x) * 0.12;
      mouse.y += (mouse.ty - mouse.y) * 0.12;

      // beam travels top -> bottom, then restarts
      const phase = reduce ? 0.35 : (t * speed) % 1.25 - 0.125;
      const beamY = phase * h;
      const bw = beamWidth * h;

      const step = 6; // x resolution of each line
      for (let i = 0; i < lineCount; i++) {
        const k = i / (lineCount - 1);
        const baseY = k * h;
        const dist = (baseY - beamY) / bw;
        const glow = Math.exp(-dist * dist * 2.2); // gaussian around beam
        const alpha = (0.07 + glow * 0.75) * intensity;

        ctx.beginPath();
        for (let x = 0; x <= w + step; x += step) {
          // two overlapping waves create the interference moire
          let y =
            baseY +
            Math.sin(x * 0.012 + t * 0.9 + i * 0.35) * (3 + glow * 7) +
            Math.sin(x * 0.027 - t * 0.6 + i * 0.8) * 2;

          // cursor lensing: lines bow away from the pointer
          if (interactive) {
            const dx = x - mouse.x;
            const dy = y - mouse.y;
            const d = Math.hypot(dx, dy);
            if (d < lensRadius) {
              const f = 1 - d / lensRadius;
              y += (dy / (d || 1)) * f * f * 26;
            }
          }
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.lineWidth = 1 + glow * 1.2;
        ctx.strokeStyle = rgba(alpha);
        if (glow > 0.15) {
          ctx.shadowColor = rgba(0.9);
          ctx.shadowBlur = 10 * glow * intensity;
        } else {
          ctx.shadowBlur = 0;
        }
        ctx.stroke();
      }
      ctx.shadowBlur = 0;

      // the beam itself: soft band with a bright core line
      const grad = ctx.createLinearGradient(0, beamY - bw, 0, beamY + bw * 0.4);
      grad.addColorStop(0, rgba(0));
      grad.addColorStop(0.85, rgba(0.1 * intensity));
      grad.addColorStop(1, rgba(0));
      ctx.fillStyle = grad;
      ctx.fillRect(0, beamY - bw, w, bw * 1.4);
      ctx.fillStyle = rgba(0.5 * intensity);
      ctx.fillRect(0, beamY, w, 1);

      // click pings: expanding rings
      for (let p = pings.length - 1; p >= 0; p--) {
        const ping = pings[p];
        ping.age += dt;
        const life = ping.age / 1.1;
        if (life >= 1) { pings.splice(p, 1); continue; }
        ctx.beginPath();
        ctx.arc(ping.x, ping.y, life * 160, 0, Math.PI * 2);
        ctx.strokeStyle = rgba((1 - life) * 0.7 * intensity);
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // CRT finish
      if (scanlines) {
        ctx.fillStyle = "rgba(0,0,0,0.07)";
        for (let y = 0; y < h; y += 3) ctx.fillRect(0, y, w, 1);
      }

      raf = requestAnimationFrame(draw);
    };

    const onMove = (e: PointerEvent) => {
      const rect = parent.getBoundingClientRect();
      mouse.tx = e.clientX - rect.left;
      mouse.ty = e.clientY - rect.top;
    };
    const onLeave = () => { mouse.tx = mouse.ty = -9999; };
    const onClick = (e: PointerEvent) => {
      const rect = parent.getBoundingClientRect();
      pings.push({ x: e.clientX - rect.left, y: e.clientY - rect.top, age: 0 });
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(parent);
    if (interactive) {
      parent.addEventListener("pointermove", onMove);
      parent.addEventListener("pointerleave", onLeave);
      parent.addEventListener("pointerdown", onClick);
    }
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      parent.removeEventListener("pointermove", onMove);
      parent.removeEventListener("pointerleave", onLeave);
      parent.removeEventListener("pointerdown", onClick);
    };
  }, [color, background, lineCount, speed, intensity, beamWidth, lensRadius, scanlines, interactive]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 0,
        pointerEvents: "none",
        ...style,
      }}
    />
  );
}