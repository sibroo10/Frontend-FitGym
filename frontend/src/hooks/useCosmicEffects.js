import { useEffect, useState } from 'react';
import { initCosmicEffects, prefersReducedMotion } from '../utils/cosmicEffects';

export function useCosmicEffects() {
  useEffect(() => {
    const cleanup = initCosmicEffects();
    return cleanup;
  }, []);
}

/**
 * Animasi angka naik untuk kartu statistik dashboard.
 * Langsung menampilkan target jika prefers-reduced-motion aktif.
 */
export function useCountUp(target, duration = 650) {
  const numericTarget = Number(target || 0);
  const [displayValue, setDisplayValue] = useState(() =>
    prefersReducedMotion() ? numericTarget : 0
  );

  useEffect(() => {
    if (prefersReducedMotion()) {
      setDisplayValue(numericTarget);
      return undefined;
    }

    let frameId;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(numericTarget * eased));

      if (progress < 1) {
        frameId = window.requestAnimationFrame(step);
      }
    };

    frameId = window.requestAnimationFrame(step);
    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, [numericTarget, duration]);

  return displayValue;
}
