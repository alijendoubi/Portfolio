"use client";
import { useAnimationFrame } from "./useAnimationFrame";

const orbData = Array.from({ length: 5 }, (_, i) => ({
  xBase: 10 + (i * 20),
  yBase: 15 + ((i * 37) % 70),
  size: 120 + (i % 3) * 60,
  speed: 0.3 + (i % 4) * 0.1,
  color: ["#00ffd5", "#39ff14", "#00ffd5", "#39ff14", "#00ffd5"][i],
  phase: i * 1.2,
}));

export function FloatingOrbs({ opacity = 0.06 }: { opacity?: number }) {
  const frame = useAnimationFrame();

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {orbData.map((orb, i) => {
        const x = orb.xBase + Math.sin(frame * 0.01 * orb.speed + orb.phase) * 8;
        const y = orb.yBase + Math.cos(frame * 0.008 * orb.speed + orb.phase) * 5;

        return (
          <div
            key={i}
            className="absolute rounded-full"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              width: orb.size,
              height: orb.size,
              background: `radial-gradient(circle, ${orb.color}${Math.round(opacity * 255).toString(16).padStart(2, "0")}, transparent 70%)`,
              filter: `blur(${orb.size / 3}px)`,
            }}
          />
        );
      })}
    </div>
  );
}
