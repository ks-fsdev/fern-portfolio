"use client";
import { cn } from "@/lib/utils";
import React, { useEffect, useRef } from "react";
import { createNoise3D } from "simplex-noise";

// The waves are blurred, so drawing them at half resolution looks the same
// while cutting the per-frame pixel work by ~75%.
const RENDER_SCALE = 0.5;
const STEP_PX = 10; // horizontal distance between wave points, in CSS px

const DEFAULT_COLORS = ["#38bdf8", "#818cf8", "#c084fc", "#e879f9", "#22d3ee"];

export const WavyBackground = ({
  children,
  className,
  containerClassName,
  colors,
  waveWidth,
  backgroundFill,
  blur = 10,
  speed = "fast",
  waveOpacity = 0.5,
  ...props
}: {
  children?: React.ReactNode;
  className?: string;
  containerClassName?: string;
  colors?: string[];
  waveWidth?: number;
  backgroundFill?: string;
  blur?: number;
  speed?: "slow" | "fast";
  waveOpacity?: number;
  [key: string]: unknown;
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    const ctx = canvas?.getContext("2d", { alpha: false });
    if (!canvas || !container || !ctx) return;

    const noise = createNoise3D();
    const waveColors = colors ?? DEFAULT_COLORS;
    const speedStep = speed === "fast" ? 0.002 : 0.001;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let w = 0; // canvas size in render pixels
    let h = 0;
    let nt = 0;
    let frame = 0;
    let onScreen = true;

    const resize = () => {
      w = canvas.width = Math.ceil(canvas.clientWidth * RENDER_SCALE);
      h = canvas.height = Math.ceil(canvas.clientHeight * RENDER_SCALE);
    };

    const draw = () => {
      ctx.globalAlpha = waveOpacity;
      ctx.fillStyle = backgroundFill || "black";
      ctx.fillRect(0, 0, w, h);
      ctx.lineWidth = (waveWidth || 50) * RENDER_SCALE;
      const step = STEP_PX * RENDER_SCALE;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.strokeStyle = waveColors[i % waveColors.length];
        for (let x = 0; x <= w + step; x += step) {
          const y = noise(x / RENDER_SCALE / 800, 0.3 * i, nt) * 100;
          ctx.lineTo(x, y * RENDER_SCALE + h * 0.5);
        }
        ctx.stroke();
      }
    };

    const loop = () => {
      nt += speedStep;
      draw();
      frame = requestAnimationFrame(loop);
    };

    const start = () => {
      if (!frame && onScreen && !reduceMotion) frame = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    resize();
    draw(); // paint immediately, even before the first animation frame
    start();

    // Only animate while the waves are actually visible.
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) start();
      else stop();
    });
    observer.observe(container);

    const onResize = () => {
      resize();
      draw();
    };
    window.addEventListener("resize", onResize);

    return () => {
      stop();
      observer.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, [colors, waveWidth, backgroundFill, speed, waveOpacity]);

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative h-screen flex flex-col items-center justify-center overflow-hidden",
        containerClassName,
      )}>
      <canvas
        ref={canvasRef}
        aria-hidden
        className="absolute inset-0 z-0 h-full w-full"
        // Blur on the GPU via CSS instead of the canvas's slow software filter.
        style={{ filter: `blur(${blur}px)` }}
      />
      <div className={cn("relative z-10", className)} {...props}>
        {children}
      </div>
    </div>
  );
};
