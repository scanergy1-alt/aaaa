import { Suspense, useEffect, useRef, type ReactNode } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { HtmlLayerContext } from './SceneHtml';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { usePresentation } from '../../state/presentation-store';
import { useSceneCommands } from '../../state/scene-commands';
import { palette } from '../../styles/tokens';

interface StageProps {
  children: ReactNode;
  camera?: [number, number, number];
  target?: [number, number, number];
  fov?: number;
  minDistance?: number;
  maxDistance?: number;
  /** Accessible description of what the scene shows. */
  label: string;
  enableRotate?: boolean;
  /** Radius (world units) of the content that must fit in view; camera distance adapts to the canvas aspect. */
  fitRadius?: number;
}

/** Keeps a sphere of `radius` around the target fully visible, whatever the canvas aspect ratio. */
function FitCamera({ radius, target }: { radius: number; target: [number, number, number] }) {
  const { camera, size } = useThree();
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const aspect = size.width / Math.max(1, size.height);
    const vFov = (cam.fov * Math.PI) / 180;
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);
    const dist = radius / Math.sin(Math.min(vFov, hFov) / 2);
    const t = new THREE.Vector3(...target);
    const dir = cam.position.clone().sub(t).normalize();
    cam.position.copy(t).addScaledVector(dir, dist);
    cam.updateProjectionMatrix();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size.width, size.height, radius]);
  return null;
}

/** Applies camera commands from HTML buttons (zoom / rotate) – keyboard & touch accessible. */
function CameraRig({ minDistance, maxDistance }: { minDistance: number; maxDistance: number }) {
  const { camera, controls } = useThree();
  const nonce = useSceneCommands((s) => s.nonce);
  const command = useSceneCommands((s) => s.command);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const c = controls as unknown as OrbitControlsImpl | null;
    if (!c || !command) return;
    const target = c.target;
    const offset = new THREE.Vector3().subVectors(camera.position, target);
    const spherical = new THREE.Spherical().setFromVector3(offset);
    const step = Math.PI / 8;
    switch (command) {
      case 'zoomIn':
        spherical.radius = Math.max(minDistance, spherical.radius * 0.82);
        break;
      case 'zoomOut':
        spherical.radius = Math.min(maxDistance, spherical.radius / 0.82);
        break;
      case 'rotateLeft':
        spherical.theta -= step;
        break;
      case 'rotateRight':
        spherical.theta += step;
        break;
      case 'rotateUp':
        spherical.phi = Math.max(0.2, spherical.phi - step);
        break;
      case 'rotateDown':
        spherical.phi = Math.min(Math.PI - 0.2, spherical.phi + step);
        break;
    }
    offset.setFromSpherical(spherical);
    camera.position.copy(target).add(offset);
    c.update();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nonce]);
  return null;
}

export function Stage({
  children,
  camera = [-2.6, 0.9, 2.3],
  target = [0, 0, 0],
  fov = 38,
  minDistance = 1.6,
  maxDistance = 7,
  label,
  enableRotate = true,
  fitRadius,
}: StageProps) {
  const resetCounter = usePresentation((s) => s.resetCounter);
  const htmlLayer = useRef<HTMLDivElement>(null);
  return (
    <div className="stage-canvas" role="img" aria-label={label} data-testid="stage-canvas">
      <div ref={htmlLayer} className="html-layer" />
      <Canvas
        key={resetCounter}
        dpr={[1, 2]}
        camera={{ position: camera, fov, near: 0.05, far: 60 }}
        gl={{ antialias: true, alpha: true }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
        }}
      >
        <hemisphereLight args={[0xdfe8ff, 0x1a1420, 0.75]} />
        <directionalLight position={[-3, 4, 3]} intensity={1.6} color={0xfff3e8} />
        <directionalLight position={[3, 1.5, -3]} intensity={0.7} color={palette.blue} />
        <pointLight position={[0, -2, 2]} intensity={0.6} color={palette.lilac} />
        <HtmlLayerContext.Provider value={htmlLayer}>
          <Suspense fallback={null}>{children}</Suspense>
        </HtmlLayerContext.Provider>
        <OrbitControls
          makeDefault
          target={target}
          enablePan={false}
          enableRotate={enableRotate}
          enableDamping
          dampingFactor={0.08}
          minDistance={minDistance}
          maxDistance={maxDistance}
        />
        <CameraRig minDistance={minDistance} maxDistance={maxDistance} />
        {fitRadius && <FitCamera radius={fitRadius} target={target} />}
      </Canvas>
    </div>
  );
}
