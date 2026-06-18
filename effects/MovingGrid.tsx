"use client";
import { useAnimationFrame } from "./useAnimationFrame";

export function MovingGrid({
  color = "#00ffd5",
  opacity = 0.05,
  speed = 0.3,
}: {
  color?: string;
  opacity?: number;
  speed?: number;
}) {
  const frame = useAnimationFrame();
  const offset = frame * speed;
  const spacing = 60;

  const lines: React.ReactNode[] = [];
  const cols = Math.ceil(2000 / spacing) + 2;
  const rows = Math.ceil(1200 / spacing) + 2;

  for (let i = -2; i < cols; i++) {
    lines.push(
      <line
        key={`v${i}`}
        x1={i * spacing + (offset % spacing)}
        y1={0}
        x2={i * spacing + (offset % spacing)}
        y2="100%"
        stroke={color}
        strokeWidth={1}
        opacity={opacity}
      />
    );
  }
  for (let i = -2; i < rows; i++) {
    lines.push(
      <line
        key={`h${i}`}
        x1={0}
        y1={i * spacing + ((offset * 0.3) % spacing)}
        x2="100%"
        y2={i * spacing + ((offset * 0.3) % spacing)}
        stroke={color}
        strokeWidth={1}
        opacity={opacity * 0.6}
      />
    );
  }

  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full"
      preserveAspectRatio="none"
    >
      {lines}
    </svg>
  );
}
