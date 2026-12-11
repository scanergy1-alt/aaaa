import { usePresentation } from '../state/presentation-store';

/**
 * `running`  – time-based animation should advance (not paused).
 * `ambient`  – decorative continuous motion allowed (not paused, no reduced motion).
 */
export function useMotion() {
  const paused = usePresentation((s) => s.paused);
  const reducedMotion = usePresentation((s) => s.reducedMotion);
  return { running: !paused, ambient: !paused && !reducedMotion, reducedMotion, paused };
}
