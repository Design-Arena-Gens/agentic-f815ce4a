"use client";

import { useEffect, useMemo, useRef } from "react";

export type MovementMode = "linear" | "orbit" | "figure8" | "wander";

export interface ArrowConfig {
  width: number;
  height: number;
  direction: number;
  speed: number;
  wiggle: number;
  mode: MovementMode;
  autoRotate: boolean;
  trailLength: number;
}

interface ArrowCanvasProps {
  config: ArrowConfig;
}

interface ArrowState {
  x: number;
  y: number;
  heading: number;
  orbitAngle: number;
  wanderTarget: { x: number; y: number };
}

const TRAIL_SAMPLES = 300;

export default function ArrowCanvas({ config }: ArrowCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const trailRef = useRef<Float32Array | null>(null);
  const stateRef = useRef<ArrowState | null>(null);

  const renderContext = useMemo(() => {
    return {
      scribbleSeed: Math.random() * 10_000
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = config.width * dpr;
    canvas.height = config.height * dpr;
    canvas.style.width = `${config.width}px`;
    canvas.style.height = `${config.height}px`;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);

    const trailBuffer = new Float32Array(TRAIL_SAMPLES * 3);
    trailRef.current = trailBuffer;
    let trailIndex = 0;
    let frameId = 0;
    let lastTimestamp = performance.now();

    const initState: ArrowState = {
      x: config.width / 2,
      y: config.height / 2,
      heading: (config.direction * Math.PI) / 180,
      orbitAngle: 0,
      wanderTarget: randomPoint(config.width, config.height)
    };
    stateRef.current = initState;

    const animate = (timestamp: number) => {
      frameId = requestAnimationFrame(animate);
      const dt = Math.min((timestamp - lastTimestamp) / 1000, 0.05);
      lastTimestamp = timestamp;

      const state = stateRef.current;
      if (!state) {
        return;
      }

      const targetAngle = (config.direction * Math.PI) / 180;
      if (config.autoRotate) {
        state.heading = easeAngle(state.heading, targetAngle, 0.05);
      } else {
        state.heading = targetAngle;
      }

      advanceState(state, config, dt);

      trailBuffer[trailIndex] = state.x;
      trailBuffer[trailIndex + 1] = state.y;
      trailBuffer[trailIndex + 2] = timestamp;
      trailIndex = (trailIndex + 3) % trailBuffer.length;

      ctx.fillStyle = "rgba(247, 241, 227, 0.22)";
      ctx.fillRect(0, 0, config.width, config.height);

      drawTrail(ctx, trailBuffer, config, timestamp);
      drawArrow(ctx, state, config, renderContext.scribbleSeed, timestamp);
      drawCompass(ctx, config);
    };

    frameId = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frameId);
  }, [config, renderContext.scribbleSeed]);

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        className="rounded-xl border-4 border-graphite/60 shadow-2xl shadow-graphite/25"
      />
      <div className="pointer-events-none absolute inset-x-6 inset-y-8 border border-dashed border-graphite/20" />
    </div>
  );
}

function advanceState(state: ArrowState, config: ArrowConfig, dt: number) {
  const baseSpeed = config.speed * 120;
  const wiggle = config.wiggle * 0.6;

  switch (config.mode) {
    case "linear": {
      const noise = (Math.sin(performance.now() * 0.006) * wiggle) / 2;
      state.heading += noise * dt;
      state.x += Math.cos(state.heading) * baseSpeed * dt;
      state.y += Math.sin(state.heading) * baseSpeed * dt;
      break;
    }
    case "orbit": {
      state.orbitAngle += dt * config.speed * 0.9;
      const radius = 120 + Math.sin(state.orbitAngle * 2) * 40;
      state.x = config.width / 2 + Math.cos(state.orbitAngle) * radius;
      state.y = config.height / 2 + Math.sin(state.orbitAngle) * radius * 0.8;
      state.heading = state.orbitAngle + Math.PI / 2;
      break;
    }
    case "figure8": {
      state.orbitAngle += dt * config.speed;
      const figure = lissajous(state.orbitAngle);
      state.x = config.width / 2 + figure.x * 180;
      state.y = config.height / 2 + figure.y * 120;
      state.heading = Math.atan2(figure.dy, figure.dx);
      break;
    }
    case "wander":
    default: {
      const distance = Math.hypot(state.wanderTarget.x - state.x, state.wanderTarget.y - state.y);
      if (distance < 30) {
        state.wanderTarget = randomPoint(config.width, config.height);
      }

      const desiredAngle = Math.atan2(state.wanderTarget.y - state.y, state.wanderTarget.x - state.x);
      state.heading = easeAngle(state.heading, desiredAngle, 0.12);
      const drift = Math.sin(performance.now() * 0.004 + state.orbitAngle) * wiggle;
      state.heading += drift * dt;

      state.x += Math.cos(state.heading) * baseSpeed * dt;
      state.y += Math.sin(state.heading) * baseSpeed * dt;
      break;
    }
  }

  state.x = wrap(state.x, -40, config.width + 40);
  state.y = wrap(state.y, -40, config.height + 40);
  state.orbitAngle += dt;
}

function drawTrail(ctx: CanvasRenderingContext2D, trail: Float32Array, config: ArrowConfig, now: number) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  for (let i = 0; i < trail.length; i += 3) {
    const x = trail[i];
    const y = trail[i + 1];
    const t = trail[i + 2];
    if (!x && !y && !t) continue;

    const age = (now - t) / 1000;
    if (age < 0 || age > config.trailLength) continue;

    const alpha = Math.max(0, 1 - age / config.trailLength);
    ctx.beginPath();
    ctx.strokeStyle = `rgba(47, 53, 66, ${alpha * 0.25})`;
    ctx.lineWidth = 10 * alpha;
    ctx.moveTo(x, y);
    ctx.lineTo(x + 0.1, y + 0.1);
    ctx.stroke();
  }
  ctx.restore();
}

function drawArrow(
  ctx: CanvasRenderingContext2D,
  state: ArrowState,
  config: ArrowConfig,
  seed: number,
  timestamp: number
) {
  ctx.save();

  ctx.translate(state.x, state.y);
  ctx.rotate(state.heading);

  const arrowLength = 160;
  const shaftWidth = 14;
  const headLength = 60;
  const jitterBase = Math.sin(timestamp * 0.006 + seed) * config.wiggle * 18;

  ctx.strokeStyle = "rgba(47, 53, 66, 0.95)";
  ctx.lineWidth = shaftWidth;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const sketchSteps = 6;
  for (let i = 0; i < sketchSteps; i++) {
    const noise = jitterBase * ((i / sketchSteps) - 0.5);
    ctx.beginPath();
    ctx.moveTo(-arrowLength / 2 + noise, 0);
    ctx.lineTo(arrowLength / 2 - headLength + noise, 0);
    ctx.stroke();
  }

  const headOffsets = [-8, -4, 0, 4, 8];
  headOffsets.forEach((offset, index) => {
    const alpha = 0.85 - index * 0.1;
    ctx.beginPath();
    ctx.strokeStyle = `rgba(47, 53, 66, ${alpha})`;
    ctx.moveTo(arrowLength / 2 - headLength + offset, -shaftWidth);
    ctx.lineTo(arrowLength / 2 + offset, 0);
    ctx.lineTo(arrowLength / 2 - headLength + offset, shaftWidth);
    ctx.stroke();
  });

  ctx.beginPath();
  ctx.strokeStyle = "rgba(255, 107, 107, 0.35)";
  ctx.lineWidth = 4;
  ctx.moveTo(-arrowLength / 2 - 6, 0);
  ctx.quadraticCurveTo(-arrowLength / 2 - 30, jitterBase * 0.1, -arrowLength / 2 - 46, 0);
  ctx.stroke();

  ctx.restore();
}

function drawCompass(ctx: CanvasRenderingContext2D, config: ArrowConfig) {
  const radius = 60;
  const centerX = config.width - radius - 24;
  const centerY = radius + 24;
  ctx.save();

  ctx.translate(centerX, centerY);
  ctx.strokeStyle = "rgba(47, 53, 66, 0.35)";
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  const dirAngle = (config.direction * Math.PI) / 180;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(dirAngle) * radius * 0.85, Math.sin(dirAngle) * radius * 0.85);
  ctx.strokeStyle = "rgba(47, 53, 66, 0.6)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.font = "12px 'Courier New', monospace";
  ctx.fillStyle = "rgba(47, 53, 66, 0.65)";
  ctx.textAlign = "center";
  ctx.fillText("N", 0, -radius - 6);
  ctx.fillText("S", 0, radius + 16);
  ctx.fillText("E", radius + 12, 4);
  ctx.fillText("W", -radius - 14, 4);

  ctx.restore();
}

function randomPoint(width: number, height: number) {
  return {
    x: Math.random() * width,
    y: Math.random() * height
  };
}

function easeAngle(current: number, target: number, factor: number) {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * factor;
}

function wrap(value: number, min: number, max: number) {
  const range = max - min;
  return ((((value - min) % range) + range) % range) + min;
}

function lissajous(t: number) {
  const a = 1;
  const b = 2;
  const delta = Math.PI / 2.5;
  const x = Math.sin(a * t + delta);
  const y = Math.sin(b * t);
  const dx = a * Math.cos(a * t + delta);
  const dy = b * Math.cos(b * t);
  return { x, y, dx, dy };
}
