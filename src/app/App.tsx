import { lazy, Suspense, useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { usePresentation, useCurrentSection } from '../state/presentation-store';
import { TopBar } from '../components/navigation/Navigation';
import { ControlBar } from '../components/controls/ControlBar';
import { GlossaryDrawer, ReferencesDrawer } from '../components/navigation/Drawers';
import { Cover } from '../components/navigation/Cover';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import type { SectionId } from '../content/types';

const modules: Record<SectionId, React.LazyExoticComponent<() => React.JSX.Element>> = {
  adhd: lazy(() => import('../modules/adhd-introduction/AdhdIntroduction')),
  brain: lazy(() => import('../modules/neuroscience/Neuroscience')),
  impulsivity: lazy(() => import('../modules/impulsivity/Impulsivity')),
  lying: lazy(() => import('../modules/lying/Lying')),
  taking: lazy(() => import('../modules/taking-objects/TakingObjects')),
  pause: lazy(() => import('../modules/self-regulation/SelfRegulation')),
};

export default function App() {
  const started = usePresentation((s) => s.started);
  const reducedMotion = usePresentation((s) => s.reducedMotion);
  const resetCounter = usePresentation((s) => s.resetCounter);
  const section = useCurrentSection();
  useKeyboardShortcuts();

  useEffect(() => {
    document.documentElement.dataset.reducedMotion = String(reducedMotion);
  }, [reducedMotion]);

  const Module = modules[section.id];

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'never'}>
      <a href="#main" className="skip-link">דילוג לתוכן</a>
      <div className="app">
        <TopBar />
        {started ? (
          <Suspense fallback={<div className="module-loading">טוען…</div>}>
            <Module key={`${section.id}-${resetCounter}`} />
          </Suspense>
        ) : (
          <Cover />
        )}
        {started && <ControlBar />}
      </div>
      <ReferencesDrawer />
      <GlossaryDrawer />
    </MotionConfig>
  );
}
