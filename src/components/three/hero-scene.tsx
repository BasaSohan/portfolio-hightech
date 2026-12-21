"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { AdaptiveDpr, ContactShadows, Environment, Float, Lightformer } from "@react-three/drei";
import * as THREE from "three";

/**
 * HeroScene — "Signal Core".
 * A crystalline computation core wrapped in two rotating wireframe lattices and
 * three orbital rings. Small data nodes travel along the rings. The palette is
 * obsidian glass, electric cobalt, ivory metal and one lime indicator.
 * Mouse movement turns the whole system with smooth damping.
 */

const damp = THREE.MathUtils.damp;

const COBALT = "#4169ff";
const COBALT_SOFT = "#8ea2ff";
const IVORY = "#f2f0e8";
const LIME = "#c7f36b";

interface OrbitNode {
  radius: number;
  tiltX: number;
  tiltZ: number;
  phase: number;
  speed: number;
  size: number;
  color: string;
  octa: boolean;
}

function SignalCore() {
  const root = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const atom = useRef<THREE.Mesh>(null);
  const latticeA = useRef<THREE.Mesh>(null);
  const latticeB = useRef<THREE.Mesh>(null);
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);
  const ringC = useRef<THREE.Mesh>(null);
  const nodeRefs = useRef<(THREE.Mesh | null)[]>([]);
  // Window-level pointer so the core turns even though the canvas ignores
  // pointer events (the hero copy stays selectable and clickable).
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -((event.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  // Reused scratch objects: no per-frame allocations for the 15 nodes.
  const scratch = useMemo(() => ({ vec: new THREE.Vector3(), euler: new THREE.Euler() }), []);

  const nodes = useMemo<OrbitNode[]>(
    () =>
      Array.from({ length: 15 }, (_, i) => {
        const band = i % 3;
        return {
          radius: band === 0 ? 1.5 : band === 1 ? 1.88 : 2.14,
          tiltX: band === 0 ? 0.4 : band === 1 ? -0.55 : 0.95,
          tiltZ: band === 0 ? 0.28 : band === 1 ? 0.62 : -0.42,
          phase: (i / 15) * Math.PI * 2 * 2.1,
          speed: 0.2 + (i % 4) * 0.05,
          size: 0.04 + (i % 3) * 0.014,
          color: i % 7 === 0 ? LIME : i % 2 === 0 ? COBALT_SOFT : IVORY,
          octa: i % 5 === 0,
        };
      }),
    [],
  );

  useFrame((state, delta) => {
    const d = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const g = root.current;
    if (!g) return;

    // Entrance: rise, settle and spin in over ~1.5s, eased out.
    const intro = Math.min(1, t / 1.5);
    const ease = 1 - Math.pow(1 - intro, 3);

    // Pointer-responsive rotation with smooth damping.
    const targetY = pointer.current.x * 0.58 + Math.sin(t * 0.17) * 0.08;
    const targetX = -pointer.current.y * 0.34 + Math.cos(t * 0.21) * 0.04;
    g.rotation.y = damp(g.rotation.y, targetY, 3.2, d);
    g.rotation.x = damp(g.rotation.x, targetX, 3.2, d);
    g.position.y = damp(g.position.y, -0.1 + Math.sin(t * 0.5) * 0.07 + (1 - ease) * -0.35, 4, d);
    g.scale.setScalar(0.72 + 0.2 * ease);

    if (core.current) {
      core.current.rotation.y = t * 0.24;
      core.current.rotation.x = 0.25 + Math.sin(t * 0.3) * 0.1;
    }
    if (atom.current) {
      atom.current.rotation.y = -t * 0.5;
      atom.current.scale.setScalar(1 + Math.sin(t * 1.8) * 0.08);
    }
    if (latticeA.current) {
      latticeA.current.rotation.y = -t * 0.12;
      latticeA.current.rotation.x = Math.sin(t * 0.2) * 0.18;
      latticeA.current.rotation.z = t * 0.05;
    }
    if (latticeB.current) {
      latticeB.current.rotation.y = t * 0.08;
      latticeB.current.rotation.x = t * 0.04;
    }
    if (ringA.current) {
      ringA.current.rotation.z = t * 0.14;
      ringA.current.rotation.x = Math.PI / 2.3 + Math.sin(t * 0.28) * 0.1;
    }
    if (ringB.current) {
      ringB.current.rotation.z = -t * 0.1;
      ringB.current.rotation.y = t * 0.07;
    }
    if (ringC.current) {
      ringC.current.rotation.x = Math.PI / 2.7;
      ringC.current.rotation.z = t * 0.06;
    }

    // Traveling data nodes on tilted orbits.
    nodes.forEach((o, i) => {
      const mesh = nodeRefs.current[i];
      if (!mesh) return;
      const a = o.phase + t * o.speed;
      const px = Math.cos(a) * o.radius;
      const pz = Math.sin(a) * o.radius;
      const py = Math.sin(a * 1.4 + o.phase) * o.radius * 0.16;
      scratch.euler.set(o.tiltX, 0, o.tiltZ);
      scratch.vec.set(px, py, pz).applyEuler(scratch.euler);
      mesh.position.copy(scratch.vec);
      mesh.rotation.y = a * 1.6;
      mesh.scale.setScalar(0.6 + 0.4 * ease);
    });
  });

  return (
    <group ref={root} position={[0, -0.1, 0]} scale={0.82}>
      {/* Faceted obsidian-cobalt core */}
      <mesh ref={core}>
        <icosahedronGeometry args={[0.66, 1]} />
        <meshPhysicalMaterial
          color="#0e1730"
          metalness={0.92}
          roughness={0.16}
          clearcoat={1}
          clearcoatRoughness={0.08}
          envMapIntensity={1.5}
          emissive="#0a1a4a"
          emissiveIntensity={0.45}
          flatShading
        />
      </mesh>
      {/* Wireframe line work around the core */}
      <mesh scale={1.09} raycast={() => null}>
        <icosahedronGeometry args={[0.66, 1]} />
        <meshBasicMaterial color={COBALT} wireframe transparent opacity={0.55} toneMapped={false} />
      </mesh>

      {/* Small luminous centre + lime indicator */}
      <mesh ref={atom} raycast={() => null}>
        <icosahedronGeometry args={[0.17, 0]} />
        <meshBasicMaterial color={COBALT_SOFT} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, 0]} raycast={() => null}>
        <sphereGeometry args={[0.055, 12, 12]} />
        <meshBasicMaterial color={LIME} toneMapped={false} />
      </mesh>

      {/* Rotating wireframe lattices: the computational shell */}
      <mesh ref={latticeA} raycast={() => null}>
        <icosahedronGeometry args={[1.18, 1]} />
        <meshBasicMaterial color={COBALT} wireframe transparent opacity={0.2} toneMapped={false} />
      </mesh>
      <mesh ref={latticeB} raycast={() => null}>
        <icosahedronGeometry args={[1.62, 1]} />
        <meshBasicMaterial color={IVORY} wireframe transparent opacity={0.07} toneMapped={false} />
      </mesh>

      {/* Orbital rings */}
      <mesh ref={ringA} rotation={[1.35, 0, 0]} raycast={() => null}>
        <torusGeometry args={[1.5, 0.012, 12, 220]} />
        <meshStandardMaterial color="#b9c0cc" metalness={1} roughness={0.2} envMapIntensity={1.2} />
      </mesh>
      <mesh ref={ringB} rotation={[0.55, 0.4, 0]} raycast={() => null}>
        <torusGeometry args={[1.88, 0.008, 10, 220]} />
        <meshStandardMaterial color={COBALT} metalness={0.8} roughness={0.25} emissive={COBALT} emissiveIntensity={0.55} toneMapped={false} />
      </mesh>
      <mesh ref={ringC} rotation={[Math.PI / 2.7, 0, 0]} raycast={() => null}>
        <torusGeometry args={[2.14, 0.006, 8, 220]} />
        <meshBasicMaterial color={IVORY} transparent opacity={0.22} toneMapped={false} />
      </mesh>

      {/* Traveling data nodes */}
      {nodes.map((o, i) => (
        <mesh
          key={i}
          ref={(el) => {
            nodeRefs.current[i] = el;
          }}
          raycast={() => null}
        >
          {o.octa ? <octahedronGeometry args={[o.size * 1.5, 0]} /> : <sphereGeometry args={[o.size, 12, 12]} />}
          <meshBasicMaterial color={o.color} toneMapped={false} />
        </mesh>
      ))}

      {/* Floating shards for depth */}
      {(
        [
          { p: [-2.4, 1.4, -0.9], s: 0.12 },
          { p: [2.5, -1.3, -0.8], s: 0.1 },
          { p: [-2.0, -1.5, -1.2], s: 0.085 },
        ] as const
      ).map((s, i) => (
        <Float key={i} speed={1.05 + i * 0.15} rotationIntensity={0.5} floatIntensity={0.5}>
          <mesh position={[s.p[0], s.p[1], s.p[2]]} raycast={() => null}>
            <tetrahedronGeometry args={[s.s, 0]} />
            <meshStandardMaterial color={COBALT_SOFT} metalness={0.9} roughness={0.18} envMapIntensity={1.2} />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

export default function HeroScene({
  onReady,
  active = true,
}: {
  onReady?: () => void;
  active?: boolean;
}) {
  return (
    <Canvas
      onCreated={() => onReady?.()}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0, 6.4], fov: 40 }}
      dpr={[1, 1.65]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ width: "100%", height: "100%" }}
      aria-hidden="true"
    >
      <AdaptiveDpr pixelated />

      {/* Studio lighting built from coloured light panels (no external HDRI). */}
      <ambientLight intensity={0.24} />
      <spotLight position={[4, 6, 5]} angle={0.45} penumbra={1} intensity={1.3} color="#ffffff" />
      <pointLight position={[-4, -2, 3]} intensity={0.8} color={COBALT} />

      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={5.5} color={IVORY} position={[0, 5, 2]} scale={[10, 2.2, 1]} />
        <Lightformer form="circle" intensity={8} color={COBALT} position={[-6, 1, 2]} scale={6} />
        <Lightformer form="circle" intensity={6} color={COBALT_SOFT} position={[6, -1, 3]} scale={5} />
        <Lightformer form="rect" intensity={2.2} color="#1b2a5e" position={[0, -5, 2]} scale={[10, 3, 1]} />
        <Lightformer form="circle" intensity={2.4} color={LIME} position={[5, 3, -5]} scale={2.2} />
      </Environment>

      <SignalCore />

      <ContactShadows
        position={[0, -2.05, 0]}
        opacity={0.6}
        scale={9}
        blur={2.8}
        far={4.2}
        resolution={384}
        color="#000000"
      />

      {/* Sparse atmospheric dust */}
      <SphereDust />
    </Canvas>
  );
}

/** Tiny deterministic dust field built without drei Sparkles to keep draw cost low. */
function SphereDust() {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const count = 90;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = i * 2.399963;
      const r = 2.4 + (((i * 37) % 100) / 100) * 3.4;
      arr[i * 3] = Math.cos(a) * r;
      arr[i * 3 + 1] = (((i * 53) % 100) / 100 - 0.5) * 5.6;
      arr[i * 3 + 2] = Math.sin(a) * r * 0.6 - 1;
    }
    return arr;
  }, []);

  useFrame((state) => {
    if (ref.current) ref.current.rotation.y = state.clock.elapsedTime * 0.02;
  });

  return (
    <points ref={ref} raycast={() => null}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.028}
        color={COBALT_SOFT}
        transparent
        opacity={0.5}
        depthWrite={false}
        sizeAttenuation
        toneMapped={false}
      />
    </points>
  );
}
