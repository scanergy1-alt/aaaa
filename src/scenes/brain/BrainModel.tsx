import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import { SceneHtml as Html } from '../../components/3d/SceneHtml';
import * as THREE from 'three';
import {
  buildCerebellum,
  buildHemisphere,
  buildSmoothHemisphere,
  classifySurface,
  CEREBELLUM_POSITION,
  deepStructures,
  regionAnchors,
} from './anatomy';
import { regionById, type RegionId } from '../../content/explanations/brain-regions';
import { networks, type NetworkId } from '../../content/explanations/networks';
import { palette } from '../../styles/tokens';
import { useMotion } from '../../hooks/useMotion';

export type BrainView = 'anatomical' | 'simplified';

export interface BrainModelProps {
  view: BrainView;
  selected: RegionId | null;
  onSelect: (id: RegionId | null) => void;
  /** Show deep structures by making the cortex translucent. */
  showDeep: boolean;
  network: NetworkId | null;
}

const REGION_COLORS: Record<RegionId, string> = {
  pfc: palette.teal,
  rifg: palette.amber,
  premotor: '#d7a35e',
  parietal: palette.blue,
  temporal: '#9fb3c8',
  occipital: '#a3a0c4',
  acc: palette.lilac,
  insula: '#d59ad8',
  basalGanglia: palette.amber,
  thalamus: '#e3cf8a',
  amygdala: palette.rose,
  pcc: palette.blue,
  cerebellum: palette.sage,
};

const base = new THREE.Color(palette.cortex);
const shade = new THREE.Color(palette.cortexShade);

function Hemisphere({
  side,
  selected,
  hovered,
  translucent,
  onPick,
  onHover,
}: {
  side: 1 | -1;
  selected: RegionId | null;
  hovered: RegionId | null;
  translucent: boolean;
  onPick: (e: ThreeEvent<MouseEvent>) => void;
  onHover: (e: ThreeEvent<PointerEvent>) => void;
}) {
  const { geometry, regionIds, depth } = useMemo(() => buildHemisphere(side), [side]);

  useEffect(() => {
    const colors = geometry.attributes.color as THREE.BufferAttribute;
    const pos = geometry.attributes.position as THREE.BufferAttribute;
    const c = new THREE.Color();
    const sel = selected ? new THREE.Color(REGION_COLORS[selected]) : null;
    const hov = hovered ? new THREE.Color(REGION_COLORS[hovered]) : null;
    for (let i = 0; i < regionIds.length; i++) {
      const r = regionIds[i];
      // subtle ambient-occlusion-like shading from the fold depth
      const y = pos.getY(i);
      // darken sulci (cheap ambient occlusion) and add a soft vertical gradient
      const ao = Math.min(1, Math.max(0, -depth[i] / 0.04));
      c.copy(base).lerp(shade, 0.15 + 0.1 * Math.sin(y * 3) + 0.65 * ao);
      if (sel) {
        if (r === selected) c.lerp(sel, 0.75);
        else c.multiplyScalar(0.62);
      } else if (hov && r === hovered) {
        c.lerp(hov, 0.4);
      }
      colors.setXYZ(i, c.r, c.g, c.b);
    }
    colors.needsUpdate = true;
  }, [geometry, regionIds, depth, selected, hovered]);

  return (
    <mesh
      geometry={geometry}
      onClick={onPick}
      onPointerMove={onHover}
      raycast={translucent ? () => null : undefined}
      renderOrder={translucent ? 2 : 0}
    >
      <meshStandardMaterial
        vertexColors
        roughness={0.62}
        metalness={0.02}
        transparent={translucent}
        opacity={translucent ? 0.16 : 1}
        depthWrite={!translucent}
      />
    </mesh>
  );
}

function DeepStructures({
  selected,
  onSelect,
  emphasize,
}: {
  selected: RegionId | null;
  onSelect: (id: RegionId) => void;
  emphasize: boolean;
}) {
  return (
    <group>
      {deepStructures.map((s) =>
        s.positions.map((p, i) => {
          const isSel = selected === s.id;
          const color = REGION_COLORS[s.id];
          const material = (
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={isSel ? 0.75 : emphasize ? 0.25 : 0.1}
              roughness={0.45}
              transparent
              opacity={selected && !isSel ? 0.35 : 0.95}
            />
          );
          const handlers = {
            onClick: (e: ThreeEvent<MouseEvent>) => {
              e.stopPropagation();
              onSelect(s.id);
            },
            onPointerOver: () => (document.body.style.cursor = 'pointer'),
            onPointerOut: () => (document.body.style.cursor = ''),
          };
          if (s.shape === 'arc' && s.arc) {
            const [radius, tube, start, length] = s.arc;
            return (
              <group key={`${s.id}-${i}`} position={p} rotation={[0, -Math.PI / 2, 0]}>
                <mesh rotation={[0, 0, start]} {...handlers}>
                  <torusGeometry args={[radius, tube, 16, 48, length]} />
                  {material}
                </mesh>
              </group>
            );
          }
          return (
            <mesh key={`${s.id}-${i}`} position={p} scale={s.scale} {...handlers}>
              <sphereGeometry args={[1, 32, 24]} />
              {material}
            </mesh>
          );
        }),
      )}
    </group>
  );
}

function Cerebellum({ selected, onSelect, translucent }: { selected: boolean; onSelect: () => void; translucent: boolean }) {
  const geo = useMemo(() => buildCerebellum(), []);
  return (
    <group position={CEREBELLUM_POSITION}>
      <mesh
        geometry={geo}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        <meshStandardMaterial
          color={selected ? REGION_COLORS.cerebellum : '#cdb6b2'}
          emissive={selected ? REGION_COLORS.cerebellum : '#000000'}
          emissiveIntensity={selected ? 0.35 : 0}
          roughness={0.7}
          transparent={translucent}
          opacity={translucent ? 0.3 : 1}
        />
      </mesh>
      {/* brainstem */}
      <mesh position={[0, -0.05, 0.38]} rotation={[0.35, 0, 0]}>
        <cylinderGeometry args={[0.1, 0.075, 0.55, 24]} />
        <meshStandardMaterial color="#c3aca8" roughness={0.7} transparent={translucent} opacity={translucent ? 0.3 : 1} />
      </mesh>
    </group>
  );
}

/** Simplified explanatory view: smooth shell + glowing zones. Explicitly a metaphor. */
function SimplifiedBrain({ selected, onSelect }: { selected: RegionId | null; onSelect: (id: RegionId) => void }) {
  const left = useMemo(() => buildSmoothHemisphere(1), []);
  const right = useMemo(() => buildSmoothHemisphere(-1), []);
  const zones: RegionId[] = ['pfc', 'rifg', 'premotor', 'parietal', 'acc', 'basalGanglia', 'amygdala', 'insula', 'cerebellum'];
  return (
    <group>
      {[left, right].map((g, i) => (
        <mesh key={i} geometry={g} raycast={() => null} renderOrder={2}>
          <meshPhysicalMaterial color="#9fb6d6" roughness={0.3} transmission={0} transparent opacity={0.13} depthWrite={false} />
        </mesh>
      ))}
      {zones.map((id) => {
        const isSel = selected === id;
        return (
          <mesh
            key={id}
            position={regionAnchors[id]}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(id);
            }}
            onPointerOver={() => (document.body.style.cursor = 'pointer')}
            onPointerOut={() => (document.body.style.cursor = '')}
          >
            <sphereGeometry args={[isSel ? 0.11 : 0.085, 32, 24]} />
            <meshStandardMaterial color={REGION_COLORS[id]} emissive={REGION_COLORS[id]} emissiveIntensity={isSel ? 0.9 : 0.4} />
          </mesh>
        );
      })}
      {zones.map((id) => (
        <Html key={`l-${id}`} position={regionAnchors[id]} center distanceFactor={2.4} zIndexRange={[20, 0]}>
          <span className={`brain-label ${selected === id ? 'is-selected' : ''}`}>{regionById[id].name}</span>
        </Html>
      ))}
    </group>
  );
}

function curveBetween(a: [number, number, number], b: [number, number, number]) {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  // bow the connection outward so it reads as a pathway, not a straight bar
  const outward = mid.clone().setX(mid.x - 0.25).setY(mid.y + 0.12);
  return new THREE.QuadraticBezierCurve3(va, outward, vb);
}

function NetworkLinks({ network }: { network: NetworkId }) {
  const def = networks.find((n) => n.id === network)!;
  const curves = useMemo(() => def.links.map(([a, b]) => curveBetween(regionAnchors[a], regionAnchors[b])), [def]);
  const nodes = useMemo(() => Array.from(new Set(def.links.flat())), [def]);
  const pulses = useRef<THREE.Mesh[]>([]);
  const t = useRef(0);
  const { ambient, running } = useMotion();

  useFrame((_, dt) => {
    if (running && ambient) t.current += dt * 0.35;
    pulses.current.forEach((m, i) => {
      if (!m) return;
      const curve = curves[Math.floor(i / 2)];
      const phase = (t.current + (i % 2) * 0.5 + Math.floor(i / 2) * 0.17) % 1;
      m.position.copy(curve.getPoint(ambient ? phase : (i % 2) * 0.5 + 0.25));
    });
  });

  return (
    <group>
      {curves.map((c, i) => (
        <Line key={i} points={c.getPoints(40)} color={def.color} lineWidth={2.5} transparent opacity={0.85} />
      ))}
      {curves.flatMap((_, i) =>
        [0, 1].map((k) => (
          <mesh key={`${i}-${k}`} ref={(m) => { if (m) pulses.current[i * 2 + k] = m; }}>
            <sphereGeometry args={[0.025, 16, 12]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        )),
      )}
      {nodes.map((id) => (
        <group key={id} position={regionAnchors[id]}>
          <mesh>
            <sphereGeometry args={[0.045, 24, 16]} />
            <meshStandardMaterial color={def.color} emissive={def.color} emissiveIntensity={0.8} />
          </mesh>
          <Html center distanceFactor={2.4} position={[0, 0.09, 0]} zIndexRange={[20, 0]}>
            <span className="brain-label">{regionById[id].name}</span>
          </Html>
        </group>
      ))}
    </group>
  );
}

export function BrainModel({ view, selected, onSelect, showDeep, network }: BrainModelProps) {
  const [hovered, setHovered] = useState<RegionId | null>(null);
  const group = useRef<THREE.Group>(null);
  const translucent = showDeep || network !== null;

  const pick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const id = classifySurface(e.point.x, e.point.y, e.point.z);
    if (id) onSelect(id);
  };
  const hover = (e: ThreeEvent<PointerEvent>) => {
    const id = classifySurface(e.point.x, e.point.y, e.point.z);
    if (id !== hovered) setHovered(id);
    document.body.style.cursor = id ? 'pointer' : '';
  };

  const selectedIsSurface = selected && regionById[selected].depth === 'surface' && selected !== 'cerebellum';

  return (
    <group ref={group} onPointerMissed={() => onSelect(null)} onPointerLeave={() => { setHovered(null); document.body.style.cursor = ''; }}>
      {view === 'anatomical' ? (
        <>
          {([1, -1] as const).map((side) => (
            <Hemisphere
              key={side}
              side={side}
              selected={selectedIsSurface ? selected : null}
              hovered={hovered}
              translucent={translucent}
              onPick={pick}
              onHover={hover}
            />
          ))}
          <Cerebellum selected={selected === 'cerebellum'} onSelect={() => onSelect('cerebellum')} translucent={translucent} />
          {(translucent || (selected && regionById[selected].depth === 'deep')) && (
            <DeepStructures selected={selected} onSelect={onSelect} emphasize={showDeep} />
          )}
        </>
      ) : (
        <SimplifiedBrain selected={selected} onSelect={onSelect} />
      )}
      {network && <NetworkLinks network={network} />}
      {selected && view === 'anatomical' && (
        <Html position={regionAnchors[selected]} center distanceFactor={2.4} zIndexRange={[30, 0]}>
          <span className="brain-label is-selected">{regionById[selected].name}</span>
        </Html>
      )}
      {selected && view === 'anatomical' && !network && (
        <SelectionBeacon position={regionAnchors[selected]} color={REGION_COLORS[selected]} />
      )}
    </group>
  );
}

function SelectionBeacon({ position, color }: { position: [number, number, number]; color: string }) {
  const ring = useRef<THREE.Mesh>(null);
  const { ambient } = useMotion();
  useFrame(({ clock }) => {
    if (!ring.current) return;
    const s = ambient ? 1 + 0.12 * Math.sin(clock.elapsedTime * 2) : 1;
    ring.current.scale.setScalar(s);
  });
  return (
    <mesh ref={ring} position={position}>
      <sphereGeometry args={[0.05, 24, 16]} />
      <meshBasicMaterial color={color} transparent opacity={0.9} />
    </mesh>
  );
}
