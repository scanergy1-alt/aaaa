import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { SceneHtml as Html } from '../../components/3d/SceneHtml';
import * as THREE from 'three';
import { Stage } from '../../components/3d/Stage';
import type { TakingAnimation } from '../../content/scenarios/taking-objects';
import { palette } from '../../styles/tokens';
import { useMotion } from '../../hooks/useMotion';
import { usePresentation } from '../../state/presentation-store';

type V3 = [number, number, number];

export interface VignetteProps {
  variant: 'lying' | 'taking';
  /** Colour of the emotional aura around the main figure. */
  aura?: string | null;
  /** Bubble above the main figure (thought or speech). */
  bubble?: { text: string; kind: 'thought' | 'speech' } | null;
  /** Bubble above the other figure. */
  otherBubble?: string | null;
  /** Taking scenario: which pathway animation to play. */
  animation?: TakingAnimation | null;
  label: string;
}

function Figure({
  color,
  height = 1,
  groupRef,
  position,
}: {
  color: string;
  height?: number;
  groupRef?: React.RefObject<THREE.Group | null>;
  position: V3;
}) {
  return (
    <group ref={groupRef} position={position} scale={height}>
      <mesh position={[0, 0.48, 0]}>
        <capsuleGeometry args={[0.17, 0.5, 8, 24]} />
        <meshStandardMaterial color={color} roughness={0.55} />
      </mesh>
      <mesh position={[0, 1.02, 0]}>
        <sphereGeometry args={[0.16, 32, 24]} />
        <meshStandardMaterial color="#e9d9cf" roughness={0.6} />
      </mesh>
    </group>
  );
}

function Desk({ position, width = 1.1 }: { position: V3; width?: number }) {
  return (
    <group position={position}>
      <RoundedBox args={[width, 0.06, 0.6]} radius={0.02} position={[0, 0.62, 0]}>
        <meshStandardMaterial color="#5b6b80" roughness={0.6} />
      </RoundedBox>
      {[
        [-width / 2 + 0.06, -0.24],
        [width / 2 - 0.06, -0.24],
        [-width / 2 + 0.06, 0.24],
        [width / 2 - 0.06, 0.24],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.3, z]}>
          <cylinderGeometry args={[0.025, 0.025, 0.6, 12]} />
          <meshStandardMaterial color="#465466" />
        </mesh>
      ))}
    </group>
  );
}

function Headphones() {
  return (
    <group scale={0.6}>
      <mesh rotation={[0, 0, 0]}>
        <torusGeometry args={[0.18, 0.025, 12, 32, Math.PI]} />
        <meshStandardMaterial color={palette.rose} metalness={0.3} roughness={0.35} />
      </mesh>
      {[-0.18, 0.18].map((x) => (
        <mesh key={x} position={[x, -0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.07, 0.07, 0.06, 24]} />
          <meshStandardMaterial color="#f3d6de" roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
}

function Aura({ color, ambient }: { color: string; ambient: boolean }) {
  const m = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (m.current && ambient) m.current.scale.setScalar(1 + 0.05 * Math.sin(clock.elapsedTime * 1.6));
  });
  return (
    <mesh ref={m} position={[0, 0.6, 0]}>
      <sphereGeometry args={[0.62, 32, 24]} />
      <meshBasicMaterial color={color} transparent opacity={0.16} depthWrite={false} />
    </mesh>
  );
}

// ---- Taking scenario choreography --------------------------------------------
const GIRL_START: V3 = [1.4, 0, 0.6];
const DESK_POS: V3 = [-0.2, 0, -0.3];
const OBJECT_ON_DESK: V3 = [-0.2, 0.7, -0.3];
const NOA_START: V3 = [-2.6, 0, -1.2];
const ADULT_POS: V3 = [2.4, 0, -1.4];
const FRIENDS_POS: V3 = [-1.9, 0, 1.0];
const WATER_POS: V3 = [2.6, 0, 1.6];

interface Choreo {
  girl: V3;
  object: V3 | 'hand' | 'bag';
  noa?: V3;
}

const CHOREO: Record<TakingAnimation, Choreo> = {
  grab: { girl: [0.35, 0, 0.15], object: 'hand' },
  ask: { girl: [0.5, 0, 0.3], object: OBJECT_ON_DESK, noa: [-1.0, 0, 0.1] },
  walkAway: { girl: WATER_POS, object: OBJECT_ON_DESK },
  askHelp: { girl: [1.9, 0, -0.9], object: OBJECT_ON_DESK },
  pocket: { girl: [0.35, 0, 0.15], object: 'bag' },
  giveToFriend: { girl: [-1.3, 0, 0.9], object: 'hand' },
};

function TakingVignette({ animation, aura, bubble, otherBubble }: Omit<VignetteProps, 'variant' | 'label'>) {
  const girl = useRef<THREE.Group>(null);
  const noa = useRef<THREE.Group>(null);
  const obj = useRef<THREE.Group>(null);
  const progress = useRef(0);
  const { running, reducedMotion, ambient } = useMotion();
  const replay = usePresentation((s) => s.replayCounter);
  useEffect(() => {
    progress.current = 0;
  }, [animation, replay]);

  const bag = new THREE.Vector3(GIRL_START[0] + 0.3, 0.15, GIRL_START[2] + 0.2);

  useFrame((_, dt) => {
    if (!girl.current || !obj.current || !noa.current) return;
    if (running) progress.current = Math.min(1, progress.current + dt / 3.2);
    const p = reducedMotion ? 1 : progress.current;
    const e = p * p * (3 - 2 * p);
    const c = animation ? CHOREO[animation] : null;
    const start = new THREE.Vector3(...GIRL_START);
    const target = c ? new THREE.Vector3(...c.girl) : start;
    girl.current.position.copy(start).lerp(target, e);
    if (ambient && p < 1 && p > 0) girl.current.position.y = Math.abs(Math.sin(p * Math.PI * 6)) * 0.03;
    // face the direction of travel
    const dir = target.clone().sub(start);
    if (dir.lengthSq() > 0.001) girl.current.rotation.y = Math.atan2(dir.x, dir.z);

    // object
    const onDesk = new THREE.Vector3(...OBJECT_ON_DESK);
    if (!c || Array.isArray(c.object)) {
      obj.current.position.copy(onDesk);
    } else {
      const hand = girl.current.position.clone().add(new THREE.Vector3(0.22, 0.55, 0.05));
      const reach = Math.max(0, (p - 0.55) / 0.45);
      if (c.object === 'hand') obj.current.position.copy(onDesk).lerp(hand, Math.min(1, reach * 1.6));
      else {
        const mid = onDesk.clone().lerp(bag, 0.5).setY(0.9);
        const r = Math.min(1, reach * 1.4);
        obj.current.position.copy(r < 0.5 ? onDesk.clone().lerp(mid, r * 2) : mid.clone().lerp(bag, (r - 0.5) * 2));
      }
    }
    // Noa returns only in the "ask" pathway
    const noaTarget = c?.noa ? new THREE.Vector3(...c.noa) : new THREE.Vector3(...NOA_START);
    noa.current.position.copy(new THREE.Vector3(...NOA_START)).lerp(noaTarget, e);
  });

  return (
    <group>
      <Desk position={DESK_POS} />
      <group ref={obj} position={OBJECT_ON_DESK}>
        <Headphones />
      </group>
      {/* bag */}
      <RoundedBox args={[0.34, 0.3, 0.18]} radius={0.05} position={[bag.x, 0.15, bag.z]}>
        <meshStandardMaterial color="#6f7fa6" roughness={0.7} />
      </RoundedBox>
      {/* water fountain marker */}
      <mesh position={[WATER_POS[0] + 0.45, 0.45, WATER_POS[2]]}>
        <cylinderGeometry args={[0.14, 0.18, 0.9, 24]} />
        <meshStandardMaterial color="#8fb8cf" roughness={0.3} />
      </mesh>
      <Figure color="#6e8fb3" height={1.25} position={ADULT_POS} />
      <Html position={[ADULT_POS[0], 1.65, ADULT_POS[2]]} center distanceFactor={6}>
        <span className="tag">מבוגרת</span>
      </Html>
      <Figure color={palette.amber} position={FRIENDS_POS} />
      <Figure color="#d6a87a" position={[FRIENDS_POS[0] - 0.45, 0, FRIENDS_POS[2] - 0.2]} />
      <Html position={[FRIENDS_POS[0] - 0.2, 1.45, FRIENDS_POS[2]]} center distanceFactor={6}>
        <span className="tag">חברות</span>
      </Html>
      <group ref={noa} position={NOA_START}>
        <Figure color={palette.lilac} position={[0, 0, 0]} />
        <Html position={[0, 1.45, 0]} center distanceFactor={6}>
          <span className="tag">נועה</span>
        </Html>
        {otherBubble && (
          <Html position={[0, 2.15, 0]} center distanceFactor={6}>
            <span className="bubble speech">{otherBubble}</span>
          </Html>
        )}
      </group>
      <group ref={girl} position={GIRL_START}>
        <Figure color={palette.teal} position={[0, 0, 0]} />
        {aura && <Aura color={aura} ambient={ambient} />}
        {bubble && (
          <Html position={[0, 1.6, 0]} center distanceFactor={6}>
            <span className={`bubble ${bubble.kind}`}>{bubble.text}</span>
          </Html>
        )}
      </group>
    </group>
  );
}

function LyingVignette({ aura, bubble, otherBubble }: Omit<VignetteProps, 'variant' | 'label'>) {
  const { ambient } = useMotion();
  const screen = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(({ clock }) => {
    if (screen.current && ambient) screen.current.emissiveIntensity = 0.55 + 0.15 * Math.sin(clock.elapsedTime * 2);
  });
  return (
    <group>
      <Desk position={[0.2, 0, -0.5]} width={1.3} />
      {/* notebook (homework) */}
      <RoundedBox args={[0.34, 0.02, 0.26]} radius={0.005} position={[0.5, 0.66, -0.5]} rotation={[0, 0.2, 0]}>
        <meshStandardMaterial color="#e8e2d4" />
      </RoundedBox>
      {/* tablet */}
      <group position={[-0.1, 0.66, -0.45]} rotation={[-0.2, -0.3, 0]}>
        <RoundedBox args={[0.36, 0.015, 0.26]} radius={0.01}>
          <meshStandardMaterial color="#20242c" />
        </RoundedBox>
        <mesh position={[0, 0.009, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.32, 0.22]} />
          <meshStandardMaterial ref={screen} color="#2c3f63" emissive={palette.blue} emissiveIntensity={0.6} />
        </mesh>
      </group>
      {/* girl */}
      <group position={[0.4, 0, 0.45]} rotation={[0, -0.9, 0]}>
        <Figure color={palette.teal} position={[0, 0, 0]} />
        {aura && <Aura color={aura} ambient={ambient} />}
        {bubble && (
          <Html position={[0, 1.62, 0]} center distanceFactor={6}>
            <span className={`bubble ${bubble.kind}`}>{bubble.text}</span>
          </Html>
        )}
      </group>
      {/* adult at the door */}
      <group position={[-1.5, 0, 0.6]} rotation={[0, 0.9, 0]}>
        <Figure color="#6e8fb3" height={1.25} position={[0, 0, 0]} />
        {otherBubble && (
          <Html position={[0, 1.9, 0]} center distanceFactor={6}>
            <span className="bubble speech">{otherBubble}</span>
          </Html>
        )}
      </group>
      {/* door frame */}
      <mesh position={[-2.2, 1.0, 0.2]}>
        <boxGeometry args={[0.08, 2, 0.9]} />
        <meshStandardMaterial color="#3a4658" />
      </mesh>
    </group>
  );
}

export default function VignetteScene(props: VignetteProps) {
  const { variant, label, ...rest } = props;
  return (
    <Stage label={label} camera={[0, 2.4, 5.2]} target={[0, 0.6, 0]} minDistance={2.5} maxDistance={14} fov={40} fitRadius={3.3}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, 0]}>
        <circleGeometry args={[4.2, 64]} />
        <meshStandardMaterial color="#1c2737" roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}>
        <ringGeometry args={[4.1, 4.2, 64]} />
        <meshBasicMaterial color={palette.line} />
      </mesh>
      {variant === 'taking' ? <TakingVignette {...rest} /> : <LyingVignette {...rest} />}
    </Stage>
  );
}
