// UI-R52: Zahlen zählen hoch statt zu springen, höchstens 0,8 s. Beim ersten Anzeigen und bei reduzierten
// Animationen (UI-R51) steht sofort der Zielwert da.
import { useEffect, useRef, useState } from "react";
import { reducedMotion } from "./display";

const MAX_MS = 800;

export function useCountUp(target: number): number {
  const [shown, setShown] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const start = from.current;
    if (start === target || reducedMotion() || typeof requestAnimationFrame === "undefined") {
      from.current = target;
      setShown(target);
      return;
    }
    const t0 = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / MAX_MS);
      const eased = 1 - (1 - k) * (1 - k);
      const v = Math.round(start + (target - start) * eased);
      from.current = v;
      setShown(v);
      if (k < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return shown;
}
