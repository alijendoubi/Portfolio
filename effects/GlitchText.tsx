"use client";
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

export function GlitchText({
  text,
  className = "",
  glitchDuration = 500,
}: {
  text: string;
  className?: string;
  glitchDuration?: number;
}) {
  const [isGlitching, setIsGlitching] = useState(true);
  const frameRef = useRef(0);
  const [glitchState, setGlitchState] = useState({ x: 0, y: 0, split: 0 });

  useEffect(() => {
    if (!isGlitching) return;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) {
      setIsGlitching(false);
      return;
    }

    const start = performance.now();
    let id: number;

    const tick = (now: number) => {
      const elapsed = now - start;
      if (elapsed > glitchDuration) {
        setIsGlitching(false);
        setGlitchState({ x: 0, y: 0, split: 0 });
        return;
      }
      frameRef.current++;
      const f = frameRef.current;
      const active = f % 3 === 0;
      setGlitchState({
        x: active ? Math.sin(f * 17) * 8 : 0,
        y: active ? Math.cos(f * 13) * 3 : 0,
        split: active ? 3 : 0,
      });
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [isGlitching, glitchDuration]);

  return (
    <motion.div
      className="relative"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.1 }}
    >
      {glitchState.split > 0 && (
        <>
          <span
            className={`absolute ${className}`}
            style={{
              color: "#ff000080",
              transform: `translate(${-glitchState.split}px, ${glitchState.split}px)`,
            }}
            aria-hidden
          >
            {text}
          </span>
          <span
            className={`absolute ${className}`}
            style={{
              color: "#00ffff60",
              transform: `translate(${glitchState.split}px, ${-glitchState.split}px)`,
            }}
            aria-hidden
          >
            {text}
          </span>
        </>
      )}
      <span
        className={`relative ${className}`}
        style={{
          transform: `translate(${glitchState.x}px, ${glitchState.y}px)`,
          display: "inline-block",
        }}
      >
        {text}
      </span>
    </motion.div>
  );
}
