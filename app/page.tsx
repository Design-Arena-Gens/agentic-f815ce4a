"use client";

import ArrowCanvas, { ArrowConfig } from "@/components/ArrowCanvas";
import ControlPanel from "@/components/ControlPanel";
import { useEffect, useMemo, useRef, useState } from "react";

const INITIAL_MOVEMENT: Omit<ArrowConfig, "width" | "height"> = {
  direction: 24,
  speed: 1.2,
  wiggle: 0.4,
  mode: "wander",
  autoRotate: true,
  trailLength: 6
};

export default function Page() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [dimensions, setDimensions] = useState({ width: 960, height: 540 });
  const [motion, setMotion] = useState(INITIAL_MOVEMENT);

  useEffect(() => {
    const node = stageRef.current;
    if (!node) return;

    const updateSize = () => {
      const rect = node.getBoundingClientRect();
      const width = Math.min(rect.width, 1100);
      const height = Math.max(420, width * 0.55);
      setDimensions({ width, height });
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(node);

    return () => observer.disconnect();
  }, []);

  const config = useMemo(
    () => ({
      width: dimensions.width,
      height: dimensions.height,
      ...motion
    }),
    [dimensions, motion]
  );

  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-10 px-6 py-16">
      <header className="flex flex-col gap-4 text-center md:text-left">
        <span className="text-xs uppercase tracking-[0.6em] text-graphite/50">Doodle Motion Studio</span>
        <h1 className="text-4xl font-bold text-graphite md:text-5xl">Arrow Pathfinder</h1>
        <p className="mx-auto max-w-2xl text-base text-graphite/70 md:mx-0">
          Craft a hand-drawn arrow journey with directional intent. Experiment with presets or set your
          own heading to sketch out dynamic motion paths ready for storyboard or concept captures.
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section ref={stageRef} className="flex items-center justify-center rounded-3xl bg-white/60 p-6 shadow-lg shadow-graphite/10">
          <ArrowCanvas config={config} />
        </section>
        <ControlPanel
          config={motion}
          onUpdate={(partial) => setMotion((prev) => ({ ...prev, ...partial }))}
        />
      </div>
    </main>
  );
}
