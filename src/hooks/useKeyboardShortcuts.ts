import { useEffect } from 'react';
import { usePresentation } from '../state/presentation-store';

/**
 * Therapist keyboard shortcuts. The layout is RTL, so "next" points left:
 *  ← / PageDown = next section, → / PageUp = previous section,
 *  Space = pause/resume, T = therapist mode, D = simple/detailed.
 * Ignored while typing in inputs or when focus is on a button (Space activates buttons).
 */
export function useKeyboardShortcuts() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      const tag = el?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el?.isContentEditable) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const s = usePresentation.getState();
      if (!s.started || s.referencesOpen || s.glossaryOpen) return;
      switch (e.key) {
        case 'ArrowLeft':
        case 'PageDown':
          e.preventDefault();
          s.next();
          break;
        case 'ArrowRight':
        case 'PageUp':
          e.preventDefault();
          s.prev();
          break;
        case ' ':
          if (tag === 'BUTTON') return;
          e.preventDefault();
          s.togglePaused();
          break;
        case 't':
        case 'T':
        case 'א':
          s.toggleTherapistMode();
          break;
        case 'd':
        case 'D':
        case 'ג':
          s.toggleDetail();
          break;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}
