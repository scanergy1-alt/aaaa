import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { SceneHtml as Html } from '../../components/3d/SceneHtml';
import * as THREE from 'three';
import { Stage } from '../../components/3d/Stage';
import { pauseSteps } from '../../content/scenarios/pause';
import { useMotion } from '../../hooks/useMotion';

const R = 2.1;
/** Stones on a gentle arc, ordered right→left for Hebrew reading. */
const POS = pauseSteps.map((_, i) => {
  const a = Math.PI * (0.18 + (i / (pauseSteps.length - 1)) * 0.64);
  return new THREE.Vector3(Math.cos(a) * R, 0, -Math.sin(a) * R + 1.4);
});

function Stone({ index, active, onSelect }: { index: number; active: boolean; onSelect: (i: number) => void }) {
  const g = useRef<THREE.Group>(null);
  const { running, reducedMotion } = useMotion();
  const step = pauseSteps[index];
  useFrame((_, dt) => {
    if (!g.current) return;
    const targetY = active ? 0.35 : 0;
    if (reducedMotion) g.current.position.y = targetY;
    else if (running) g.current.position.y += (targetY - g.current.position.y) * (1 - Math.exp(-dt * 5));
  });
  return (
    <group ref={g} position={[POS[index].x, 0, POS[index].z]}>
      <mesh
        scale={[1, 0.42, 0.85]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(index);
        }}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = '')}
      >
        <sphereGeometry args={[0.42, 48, 32]} />
        <meshStandardMaterial color={step.color} emissive={step.color} emissiveIntensity={active ? 0.55 : 0.12} roughness={0.35} />
      </mesh>
      <Html center position={[0, 0.55, 0]} distanceFactor={5} zIndexRange={[20, 0]}>
        <span className={`node-label ${active ? 'is-selected' : ''}`}>
          {index + 1}. {step.title}
        </span>
      </Html>
    </group>
  );
}

/** Slow breathing ring: expands ~4s, contracts ~4s. Static in reduced motion. */
function BreathingRing({ position }: { position: THREE.Vector3 }) {
  const m = useRef<THREE.Mesh>(null);
  const t = useRef(0);
  const { running, reducedMotion } = useMotion();
  useFrame((_, dt) => {
    if (!m.current) return;
    if (running && !reducedMotion) t.current += dt;
    const s = reducedMotion ? 1.2 : 1 + 0.45 * (0.5 - 0.5 * Math.cos((t.current / 8) * Math.PI * 2));
    m.current.scale.setScalar(s);
  });
  return (
    <mesh ref={m} position={[position.x, 0.02, position.z]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.55, 0.6, 64]} />
      <meshBasicMaterial color="#cfeeea" transparent opacity={0.7} />
    </mesh>
  );
}

export default function PauseScene({ active, onSelect }: { active: number; onSelect: (i: number) => void }) {
  const path = POS.map((p) => p.clone().setY(-0.05));
  const curve = new THREE.CatmullRomCurve3(path);
  return (
    <Stage label={`מודל העצירה: חמישה שלבים. שלב פעיל: ${pauseSteps[active].title}`} camera={[0, 3.2, 4.2]} target={[0, 0, 0.2]} minDistance={2.5} maxDistance={12} fitRadius={2.5}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, 0.2]}>
        <circleGeometry args={[3.4, 64]} />
        <meshStandardMaterial color="#182334" roughness={1} />
      </mesh>
      <mesh position={[0, -0.1, 0]}>
        <tubeGeometry args={[curve, 80, 0.025, 8, false]} />
        <meshBasicMaterial color="#3a4a61" />
      </mesh>
      {pauseSteps.map((_, i) => (
        <Stone key={i} index={i} active={i === active} onSelect={onSelect} />
      ))}
      {pauseSteps[active].id === 'pause' && <BreathingRing position={POS[active]} />}
    </Stage>
  );
}
