import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Stage } from '../../components/3d/Stage';
import { BrainModel, type BrainModelProps } from './BrainModel';
import { useMotion } from '../../hooks/useMotion';

/** Very slow idle "breathing" sway – disabled when paused or in reduced motion. */
function IdleSway({ children, enabled }: { children: React.ReactNode; enabled: boolean }) {
  const g = useRef<THREE.Group>(null);
  const { ambient } = useMotion();
  useFrame(({ clock }) => {
    if (!g.current) return;
    if (ambient && enabled) g.current.rotation.y = Math.sin(clock.elapsedTime * 0.25) * 0.08;
  });
  return <group ref={g}>{children}</group>;
}

export default function BrainScene(props: BrainModelProps & { label: string }) {
  const { label, ...model } = props;
  return (
    <Stage label={label} fitRadius={1.05} minDistance={1.4} maxDistance={8}>
      <IdleSway enabled={!model.selected}>
        <BrainModel {...model} />
      </IdleSway>
    </Stage>
  );
}
