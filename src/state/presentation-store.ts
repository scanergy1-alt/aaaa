import { create } from 'zustand';
import { sections } from '../content/lessons/sections';
import type { SectionId } from '../content/types';

export type DetailLevel = 'simple' | 'detailed';

/**
 * Presentation state. Deliberately NOT persisted: nothing about the session
 * or the patient is written to storage. A page refresh starts clean.
 */
export interface PresentationState {
  started: boolean;
  sectionIndex: number;
  detail: DetailLevel;
  paused: boolean;
  reducedMotion: boolean;
  therapistMode: boolean;
  referencesOpen: boolean;
  /** Reference id to highlight when the drawer opens. */
  focusRef: string | null;
  glossaryOpen: boolean;
  /** Incremented to remount/reset the current visualization. */
  resetCounter: number;
  /** Incremented to replay the current animation from the start. */
  replayCounter: number;
  /** Discussion prompts revealed by the therapist, keyed by section. */
  revealedPrompts: Record<string, number[]>;

  start: () => void;
  goTo: (index: number) => void;
  goToId: (id: SectionId) => void;
  next: () => void;
  prev: () => void;
  setDetail: (d: DetailLevel) => void;
  toggleDetail: () => void;
  togglePaused: () => void;
  setPaused: (p: boolean) => void;
  setReducedMotion: (r: boolean) => void;
  toggleTherapistMode: () => void;
  setReferencesOpen: (o: boolean, focusRef?: string | null) => void;
  setGlossaryOpen: (o: boolean) => void;
  resetVisualization: () => void;
  replay: () => void;
  revealPrompt: (sectionId: string, index: number) => void;
  hidePrompts: (sectionId: string) => void;
}

const clamp = (i: number) => Math.max(0, Math.min(sections.length - 1, i));

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const usePresentation = create<PresentationState>((set) => ({
  started: false,
  sectionIndex: 0,
  detail: 'simple',
  paused: false,
  reducedMotion: prefersReducedMotion(),
  therapistMode: false,
  referencesOpen: false,
  focusRef: null,
  glossaryOpen: false,
  resetCounter: 0,
  replayCounter: 0,
  revealedPrompts: {},

  start: () => set({ started: true }),
  goTo: (index) => set({ sectionIndex: clamp(index), paused: false, started: true }),
  goToId: (id) =>
    set({ sectionIndex: clamp(sections.findIndex((s) => s.id === id)), paused: false, started: true }),
  next: () => set((s) => ({ sectionIndex: clamp(s.sectionIndex + 1), paused: false })),
  prev: () => set((s) => ({ sectionIndex: clamp(s.sectionIndex - 1), paused: false })),
  setDetail: (detail) => set({ detail }),
  toggleDetail: () => set((s) => ({ detail: s.detail === 'simple' ? 'detailed' : 'simple' })),
  togglePaused: () => set((s) => ({ paused: !s.paused })),
  setPaused: (paused) => set({ paused }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
  toggleTherapistMode: () => set((s) => ({ therapistMode: !s.therapistMode })),
  setReferencesOpen: (referencesOpen, focusRef = null) => set({ referencesOpen, focusRef }),
  setGlossaryOpen: (glossaryOpen) => set({ glossaryOpen }),
  resetVisualization: () => set((s) => ({ resetCounter: s.resetCounter + 1, paused: false })),
  replay: () => set((s) => ({ replayCounter: s.replayCounter + 1, paused: false })),
  revealPrompt: (sectionId, index) =>
    set((s) => {
      const current = s.revealedPrompts[sectionId] ?? [];
      if (current.includes(index)) return s;
      return { revealedPrompts: { ...s.revealedPrompts, [sectionId]: [...current, index] } };
    }),
  hidePrompts: (sectionId) =>
    set((s) => ({ revealedPrompts: { ...s.revealedPrompts, [sectionId]: [] } })),
}));

export const useCurrentSection = () => usePresentation((s) => sections[s.sectionIndex]);
