
"use client";

import { useEffect, useRef } from "react";

type LineSpiralProps = {
  color?: string;
  speed?: number;
  opacity?: number;
};

export default function LineSpiral({
  color = "#027E7E",
  speed = 0.18,
  opacity = 0.28,
}: LineSpiralProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let animationId = 0;
    let rotation = 0;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      width = rect.width;
      height = rect.height;

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      const centerX = width * 0.73;
      const centerY = height * 0.5;

      const maxRadius = Math.hypot(width, height) * 0.8;
      const maxAngle = Math.PI * 14;
      const growth = maxRadius / maxAngle;

      for (let arm = 0; arm < 5; arm++) {
        const phase = (arm * Math.PI * 2) / 5;

        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.lineWidth = arm === 0 ? 1.4 : 1;
        ctx.globalAlpha = opacity * (arm === 0 ? 0.85 : 0.55);

        for (let angle = 0; angle <= maxAngle; angle += 0.025) {
          const radius = 5 + angle * growth;
          const currentAngle = angle + phase + rotation;

          const x = centerX + radius * Math.cos(currentAngle);
          const y = centerY + radius * Math.sin(currentAngle);

          if (angle === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }

        ctx.stroke();
      }

      ctx.globalAlpha = 1;
    };

    const animate = () => {
      rotation += speed * 0.008;
      draw();

      if (!reducedMotion) {
        animationId = requestAnimationFrame(animate);
      }
    };

    resize();
    animate();

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    return () => {
      cancelAnimationFrame(animationId);
      observer.disconnect();
    };
  }, [color, speed, opacity]);

  return (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        aria-hidden="true"
        style={{
          opacity: 1,
          maskImage:
            "linear-gradient(to right, transparent 0%, black 35%, black 100%)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, black 35%, black 100%)",
        }}
      />
    </div>
  );
}
