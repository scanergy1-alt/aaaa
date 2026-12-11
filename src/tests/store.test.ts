import { beforeEach, describe, expect, it } from 'vitest';
import { usePresentation } from '../state/presentation-store';

const initial = usePresentation.getState();
beforeEach(() => usePresentation.setState(initial, true));

describe('presentation store', () => {
  it('navigates forward and back within bounds', () => {
    const s = usePresentation.getState();
    s.prev();
    expect(usePresentation.getState().sectionIndex).toBe(0);
    for (let i = 0; i < 10; i++) usePresentation.getState().next();
    expect(usePresentation.getState().sectionIndex).toBe(5);
    usePresentation.getState().goToId('lying');
    expect(usePresentation.getState().sectionIndex).toBe(3);
  });

  it('pauses and resumes; navigation resumes playback', () => {
    usePresentation.getState().togglePaused();
    expect(usePresentation.getState().paused).toBe(true);
    usePresentation.getState().next();
    expect(usePresentation.getState().paused).toBe(false);
  });

  it('reset and replay increment their counters and unpause', () => {
    usePresentation.getState().setPaused(true);
    usePresentation.getState().resetVisualization();
    expect(usePresentation.getState().resetCounter).toBe(1);
    expect(usePresentation.getState().paused).toBe(false);
    usePresentation.getState().replay();
    expect(usePresentation.getState().replayCounter).toBe(1);
  });

  it('reveals and hides discussion prompts per section', () => {
    usePresentation.getState().revealPrompt('adhd', 1);
    usePresentation.getState().revealPrompt('adhd', 1);
    expect(usePresentation.getState().revealedPrompts.adhd).toEqual([1]);
    usePresentation.getState().hidePrompts('adhd');
    expect(usePresentation.getState().revealedPrompts.adhd).toEqual([]);
  });

  it('toggles detail level', () => {
    expect(usePresentation.getState().detail).toBe('simple');
    usePresentation.getState().toggleDetail();
    expect(usePresentation.getState().detail).toBe('detailed');
  });

  it('does not persist anything to web storage', () => {
    usePresentation.getState().toggleTherapistMode();
    usePresentation.getState().revealPrompt('lying', 0);
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(0);
  });
});
