"use client";
import { useAnimationFrame } from "./useAnimationFrame";

export function ScanLine({
  speed = 3,
  color = "#00ffd5",
  opacity = 0.1,
}: {
  speed?: number;
  color?: string;
  opacity?: number;
}) {
  const frame = useAnimationFrame();
  const y = (frame * speed) % (typeof window !== "undefined" ? window.innerHeight : 1080);

  return (
    <div
      className="pointer-events-none absolute left-0 w-full"
      style={{
        top: y,
        height: 2,
        background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
        opacity,
        boxShadow: `0 0 30px ${color}40`,
      }}
    />
  );
}
