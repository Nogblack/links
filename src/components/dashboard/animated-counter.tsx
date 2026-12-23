"use client";

import * as React from "react";
import { formatClickCount } from "@/lib/utils";

interface AnimatedCounterProps {
  value: number;
  durationMs?: number;
}

export function AnimatedCounter({
  value,
  durationMs = 800,
}: AnimatedCounterProps) {
  const [display, setDisplay] = React.useState(0);
  const prevValueRef = React.useRef(0);

  React.useEffect(() => {
    const startValue = prevValueRef.current;
    const endValue = Number.isFinite(value) ? value : 0;
    prevValueRef.current = endValue;

    if (startValue === endValue) {
      setDisplay(endValue);
      return;
    }

    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startValue + (endValue - startValue) * eased);
      setDisplay(current);

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [value, durationMs]);

  return <span>{formatClickCount(display)}</span>;
}
