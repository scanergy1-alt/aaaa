import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import { SceneHtml as Html } from '../../components/3d/SceneHtml';
import * as THREE from 'three';
import { Stage } from '../../components/3d/Stage';
import { impulseStages, pathComparisons, type PathMode } from '../../content/scenarios/impulse';
import { palette } from '../../styles/tokens';
import { useMotion } from '../../hooks/useMotion';
import { usePresentation } from '../../state/presentation-store';

export type ImpulseView = { kind: 'stages'; stage: number } | { kind: 'path'; mode: PathMode };

const STAGE_COLORS = [palette.blue, palette.amber, palette.rose, palette.lilac, palette.teal, '#d7a35e', palette.sage];

/**
 * Nodes on a horseshoe arc, starting bottom-right and travelling over the top to
 * bottom-left (right→left, matching Hebrew reading direction).
 */
const ARC = (a: number, r = 1) => new THREE.Vector3(1.75 * r * Math.cos(a), 1.25 * r * Math.sin(a) - 0.1, 0);
const angle = (i: number) => -0.12 * Math.PI + (i * 1.24 * Math.PI) / 6;
const NODES: THREE.Vector3[] = impulseStages.map((_, i) => ARC(angle(i)));
const ALT_ACTION = ARC(angle(5), 0.45).setZ(0.25);
const ALT_CONSEQ = ARC(angle(6), 0.5).setY(-0.85).setZ(0.25);
const BYPASS = new THREE.Vector3(0, NODES[1].y - 0.05, 0.25);
const GATE_TANGENT = NODES[5].clone().sub(NODES[3]).normalize();
const GATE_QUAT = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), GATE_TANGENT);

interface Key {
  p: THREE.Vector3;
  t: number;
}

const ROUTES: Record<PathMode, Key[]> = {
  immediate: [
    { p: NODES[0], t: 0 },
    { p: NODES[1], t: 0.5 },
    { p: BYPASS, t: 0.9 },
    { p: NODES[5], t: 1.3 },
    { p: NODES[6], t: 1.8 },
    { p: NODES[6], t: 3.2 },
  ],
  pause: [
    { p: NODES[0], t: 0 },
    { p: NODES[1], t: 0.7 },
    { p: NODES[2], t: 1.5 },
    { p: NODES[3], t: 2.3 },
    { p: NODES[4], t: 3.1 },
    { p: NODES[4], t: 4.8 },
    { p: NODES[5], t: 5.6 },
    { p: NODES[6], t: 6.4 },
    { p: NODES[6], t: 7.6 },
  ],
  alternative: [
    { p: NODES[0], t: 0 },
    { p: NODES[1], t: 0.7 },
    { p: NODES[2], t: 1.5 },
    { p: NODES[3], t: 2.3 },
    { p: NODES[4], t: 3.1 },
    { p: NODES[4], t: 4.6 },
    { p: ALT_ACTION, t: 5.6 },
    { p: ALT_CONSEQ, t: 6.4 },
    { p: ALT_CONSEQ, t: 7.6 },
  ],
};

function sampleRoute(route: Key[], time: number, out: THREE.Vector3) {
  const total = route[route.length - 1].t;
  const t = ((time % total) + total) % total;
  for (let i = 0; i < route.length - 1; i++) {
    const a = route[i];
    const b = route[i + 1];
    if (t >= a.t && t <= b.t) {
      const u = b.t === a.t ? 0 : (t - a.t) / (b.t - a.t);
      const s = u * u * (3 - 2 * u);
      return out.copy(a.p).lerp(b.p, s);
    }
  }
  return out.copy(route[route.length - 1].p);
}

function routePoints(mode: PathMode) {
  const pts = ROUTES[mode].map((k) => k.p);
  const unique = pts.filter((p, i) => i === 0 || !p.equals(pts[i - 1]));
  return new THREE.CatmullRomCurve3(unique, false, 'centripetal', 0.4).getPoints(80);
}

function Particle({ view }: { view: ImpulseView }) {
  const mesh = useRef<THREE.Group>(null);
  const time = useRef(0);
  const { running, reducedMotion } = useMotion();
  const replay = usePresentation((s) => s.replayCounter);
  useEffect(() => {
    time.current = 0;
  }, [replay, view.kind, view.kind === 'path' ? view.mode : null]);

  useFrame((_, dt) => {
    const m = mesh.current;
    if (!m) return;
    if (view.kind === 'stages') {
      const target = NODES[view.stage];
      if (reducedMotion) m.position.copy(target);
      else if (running) m.position.lerp(target, 1 - Math.exp(-dt * 3.2));
    } else {
      const route = ROUTES[view.mode];
      if (reducedMotion) {
        m.position.copy(route[route.length - 1].p);
        return;
      }
      if (running) time.current += dt;
      sampleRoute(route, time.current, m.position);
      // gentle orbit while dwelling at the gate
      const g = NODES[4];
      if (m.position.distanceTo(g) < 0.02) {
        m.position.z += Math.sin(time.current * 3) * 0.12;
        m.position.y += Math.cos(time.current * 3) * 0.06;
      }
    }
  });
  return (
    <group ref={mesh} position={NODES[0].clone()}>
      <mesh>
        <sphereGeometry args={[0.09, 32, 24]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.2, 32, 24]} />
        <meshBasicMaterial color={palette.amber} transparent opacity={0.22} depthWrite={false} />
      </mesh>
    </group>
  );
}

function Gate({ highlight }: { highlight: boolean }) {
  const ring = useRef<THREE.Mesh>(null);
  const { ambient } = useMotion();
  useFrame(({ clock }) => {
    if (ring.current && ambient) ring.current.rotation.x = clock.elapsedTime * 0.4;
  });
  return (
    <group position={NODES[4]} quaternion={GATE_QUAT}>
      <mesh ref={ring}>
        <torusGeometry args={[0.32, 0.025, 16, 64]} />
        <meshStandardMaterial color={palette.teal} emissive={palette.teal} emissiveIntensity={highlight ? 0.9 : 0.25} />
      </mesh>
    </group>
  );
}

export default function ImpulseScene({ view }: { view: ImpulseView }) {
  const mainLine = useMemo(() => new THREE.CatmullRomCurve3(NODES, false, 'centripetal').getPoints(120), []);
  const routes = useMemo(
    () => ({ immediate: routePoints('immediate'), pause: routePoints('pause'), alternative: routePoints('alternative') }),
    [],
  );
  const active = view.kind === 'stages' ? view.stage : -1;
  const mode = view.kind === 'path' ? view.mode : null;
  const label =
    view.kind === 'stages'
      ? `מודל שלבים: כעת מוצג השלב "${impulseStages[view.stage].title}"`
      : `השוואת מסלולים: ${pathComparisons[mode!].title}`;

  return (
    <Stage label={label} camera={[0, 0.3, 6]} minDistance={3} maxDistance={14} fov={40} fitRadius={2.25}>
      <group position={[0, -0.1, 0]}>
        {view.kind === 'stages' && <Line points={mainLine} color={palette.line} lineWidth={3} />}
        {mode &&
          (Object.keys(routes) as PathMode[]).map((m) => (
            <Line
              key={m}
              points={routes[m]}
              color={m === 'immediate' ? palette.rose : m === 'pause' ? palette.teal : palette.sage}
              lineWidth={m === mode ? 4 : 1.5}
              transparent
              opacity={m === mode ? 1 : 0.18}
            />
          ))}

        {NODES.map((p, i) => {
          const isActive = i === active;
          const dim = mode === 'immediate' && i >= 2 && i <= 4;
          return (
            <group key={i} position={p}>
              {i !== 4 && (
                <mesh scale={isActive ? 1.35 : 1}>
                  <sphereGeometry args={[0.15, 32, 24]} />
                  <meshStandardMaterial
                    color={STAGE_COLORS[i]}
                    emissive={STAGE_COLORS[i]}
                    emissiveIntensity={isActive ? 0.8 : 0.2}
                    transparent
                    opacity={dim ? 0.3 : 1}
                  />
                </mesh>
              )}
              <Html center position={p.clone().normalize().multiplyScalar(0.42).setZ(0)} distanceFactor={5} zIndexRange={[20, 0]}>
                <span className={`node-label ${isActive ? 'is-selected' : ''} ${dim ? 'is-dim' : ''}`}>
                  {i + 1}. {impulseStages[i].title}
                </span>
              </Html>
            </group>
          );
        })}
        <Gate highlight={active === 4 || mode === 'pause' || mode === 'alternative'} />

        {mode === 'alternative' && (
          <>
            {[ALT_ACTION, ALT_CONSEQ].map((p, i) => (
              <group key={i} position={p}>
                <mesh>
                  <sphereGeometry args={[0.15, 32, 24]} />
                  <meshStandardMaterial color={palette.sage} emissive={palette.sage} emissiveIntensity={0.6} />
                </mesh>
                <Html center position={[0, 0.4, 0]} distanceFactor={5}>
                  <span className="node-label is-selected">{i === 0 ? 'תגובה אחרת' : 'תוצאה אחרת'}</span>
                </Html>
              </group>
            ))}
          </>
        )}
        {mode === 'immediate' && (
          <Html center position={BYPASS.clone().setY(BYPASS.y - 0.35)} distanceFactor={5}>
            <span className="node-label">קיצור דרך מהיר</span>
          </Html>
        )}
        <Particle view={view} />
      </group>
    </Stage>
  );
}
