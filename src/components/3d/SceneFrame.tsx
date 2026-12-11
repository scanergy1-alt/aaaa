import { lazy, Suspense, type ReactNode } from 'react';
import { SceneToolbar } from '../controls/ControlBar';
import { usePresentation } from '../../state/presentation-store';

export const LazyBrainScene = lazy(() => import('../../scenes/brain/BrainScene'));
export const LazyImpulseScene = lazy(() => import('../../scenes/impulse-control/ImpulseScene'));
export const LazyVignetteScene = lazy(() => import('../../scenes/behavioral-scenarios/VignetteScene'));
export const LazyPauseScene = lazy(() => import('../../scenes/decision-making/PauseScene'));

/** Frame around every 3D stage: loading state, caption, camera toolbar and overlay slot. */
export function SceneFrame({
  children,
  caption,
  overlay,
  toolbar = true,
}: {
  children: ReactNode;
  caption?: ReactNode;
  overlay?: ReactNode;
  toolbar?: boolean;
}) {
  const paused = usePresentation((s) => s.paused);
  return (
    <div className="scene-frame">
      <Suspense fallback={<div className="scene-loading">טוען מודל תלת-ממדי…</div>}>{children}</Suspense>
      {overlay && <div className="scene-overlay">{overlay}</div>}
      {toolbar && <SceneToolbar />}
      {paused && <div className="paused-chip" role="status">מושהה</div>}
      {caption && <div className="scene-caption">{caption}</div>}
    </div>
  );
}
