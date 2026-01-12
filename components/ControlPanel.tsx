"use client";

import { ArrowConfig, MovementMode } from "./ArrowCanvas";

interface ControlPanelProps {
  config: Omit<ArrowConfig, "width" | "height">;
  onUpdate: (partial: Partial<Omit<ArrowConfig, "width" | "height">>) => void;
}

const modeLabels: Record<MovementMode, string> = {
  linear: "Directed Glide",
  orbit: "Orbit Loop",
  figure8: "Figure Eight",
  wander: "Curious Wander"
};

export default function ControlPanel({ config, onUpdate }: ControlPanelProps) {
  return (
    <aside className="flex flex-col gap-6 rounded-2xl border border-graphite/15 bg-white/70 p-6 shadow-xl shadow-graphite/10 backdrop-blur">
      <header>
        <h2 className="text-xl font-bold uppercase tracking-[0.35em] text-graphite/80">Movement Lab</h2>
        <p className="mt-2 text-sm text-graphite/70">
          Tune the arrow&apos;s journey. Slide for direct control or pick a motion preset for more flair.
        </p>
      </header>

      <section className="flex flex-col gap-4">
        <label className="flex flex-col gap-2">
          <span className="text-xs uppercase tracking-[0.4em] text-graphite/60">Direction</span>
          <input
            type="range"
            min={0}
            max={360}
            value={config.direction}
            onChange={(event) => onUpdate({ direction: Number(event.target.value) })}
            className="accent-accent"
          />
          <span className="text-sm text-graphite/70">{Math.round(config.direction)}°</span>
        </label>

        <label className="flex flex-col gap-2">
          <span className="text-xs uppercase tracking-[0.4em] text-graphite/60">Velocity</span>
          <input
            type="range"
            min={0.2}
            max={3}
            step={0.1}
            value={config.speed}
            onChange={(event) => onUpdate({ speed: Number(event.target.value) })}
            className="accent-accent"
          />
          <span className="text-sm text-graphite/70">{config.speed.toFixed(1)}×</span>
        </label>

        <label className="flex flex-col gap-2">
          <span className="text-xs uppercase tracking-[0.4em] text-graphite/60">Wiggle</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={config.wiggle}
            onChange={(event) => onUpdate({ wiggle: Number(event.target.value) })}
            className="accent-accent"
          />
          <span className="text-sm text-graphite/70">{(config.wiggle * 100).toFixed(0)}%</span>
        </label>

        <label className="flex flex-col gap-2">
          <span className="text-xs uppercase tracking-[0.4em] text-graphite/60">Trail Memory</span>
          <input
            type="range"
            min={1}
            max={12}
            step={0.5}
            value={config.trailLength}
            onChange={(event) => onUpdate({ trailLength: Number(event.target.value) })}
            className="accent-accent"
          />
          <span className="text-sm text-graphite/70">{config.trailLength.toFixed(1)}s</span>
        </label>
      </section>

      <section className="flex flex-col gap-3">
        <span className="text-xs uppercase tracking-[0.4em] text-graphite/60">Motion Preset</span>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(modeLabels) as MovementMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => onUpdate({ mode })}
              className={`rounded-xl border px-3 py-2 text-sm transition ${
                config.mode === mode
                  ? "border-accent bg-accent/20 text-graphite"
                  : "border-graphite/15 bg-white/50 text-graphite/70 hover:border-graphite/40 hover:text-graphite"
              }`}
            >
              {modeLabels[mode]}
            </button>
          ))}
        </div>
      </section>

      <label className="flex items-center justify-between gap-3 rounded-xl border border-graphite/10 bg-white/40 px-4 py-3 text-sm text-graphite/70">
        <span className="uppercase tracking-[0.4em] text-graphite/50">Auto Turn</span>
        <input
          type="checkbox"
          checked={config.autoRotate}
          onChange={(event) => onUpdate({ autoRotate: event.target.checked })}
          className="h-4 w-4 accent-accent"
        />
      </label>
    </aside>
  );
}
