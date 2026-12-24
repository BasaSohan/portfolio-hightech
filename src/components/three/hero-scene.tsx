"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { AdaptiveDpr, AdaptiveEvents, ContactShadows, Environment, Float, Lightformer, Stars } from "@react-three/drei";
import { Bloom, ChromaticAberration, EffectComposer, Vignette } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import { useMotionValue, type MotionValue } from "framer-motion";
import * as THREE from "three";

/**
 * HeroScene — "Signal Core".
 * A crystalline computation core wrapped in two rotating wireframe lattices and
 * three orbital rings. Small data nodes travel along the rings. The palette is
 * obsidian glass, neon green, matrix blue, ivory metal and one amber indicator.
 * Mouse movement turns the whole system with smooth damping.
 */

const damp = THREE.MathUtils.damp;

const GREEN = "#c9ff3d";
const BLUE = "#7a6bff";
const IVORY = "#f3f0e8";
const AMBER = "#ff7a52";
/** Tiny static chromatic offset: one shared vector, never rebuilt per frame. */
const CA_OFFSET = new THREE.Vector2(0.0015, 0.0015);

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

function SignalCore({
  pointerX,
  pointerY,
  progress,
}: {
  pointerX: MotionValue<number>;
  pointerY: MotionValue<number>;
  progress?: RefObject<number>;
}) {
  const root = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const atom = useRef<THREE.Mesh>(null);
  const latticeA = useRef<THREE.Mesh>(null);
  const latticeB = useRef<THREE.Mesh>(null);
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);
  const ringC = useRef<THREE.Mesh>(null);
  const nodeRefs = useRef<(THREE.Mesh | null)[]>([]);
  // Tetrahedron "packets" that travel around the outer ring.
  const packetRefs = useRef<(THREE.Mesh | null)[]>([]);
  // WebGL level of detail: compact geometry below the 768px breakpoint. The
  // pointer values come from Framer Motion motion values owned by HeroScene,
  // so the canvas stays pointer-transparent while the core still reacts.
  const lowDetail = useThree((state) => state.size.width) < 768;

  // Reused scratch objects: no per-frame allocations for the orbit nodes.
  const scratch = useMemo(() => ({ vec: new THREE.Vector3(), euler: new THREE.Euler() }), []);

  const nodes = useMemo<OrbitNode[]>(
    () =>
      Array.from({ length: lowDetail ? 8 : 15 }, (_, i) => {
        const band = i % 3;
        return {
          radius: band === 0 ? 1.5 : band === 1 ? 1.88 : 2.14,
          tiltX: band === 0 ? 0.4 : band === 1 ? -0.55 : 0.95,
          tiltZ: band === 0 ? 0.28 : band === 1 ? 0.62 : -0.42,
          phase: (i / 15) * Math.PI * 2 * 2.1,
          speed: 0.2 + (i % 4) * 0.05,
          size: 0.04 + (i % 3) * 0.014,
          color: i % 7 === 0 ? AMBER : i % 2 === 0 ? BLUE : IVORY,
          octa: i % 5 === 0,
        };
      }),
    [lowDetail],
  );

  useFrame((state, delta) => {
    const d = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const g = root.current;
    if (!g) return;

    // Entrance: rise, settle and spin in over 0.8s, eased out.
    const intro = Math.min(1, t / 0.8);
    const ease = 1 - Math.pow(1 - intro, 3);

    // Scroll progress adds a slow spin as the hero leaves and the camera dollies in.
    const scroll = Math.min(1, Math.max(0, progress?.current ?? 0));
    // Pointer-responsive rotation with smooth damping (Framer Motion values).
    const targetY = pointerX.get() * 0.58 + Math.sin(t * 0.25) * 0.08 + scroll * 1.5;
    const targetX = -pointerY.get() * 0.34 + Math.cos(t * 0.21) * 0.04;
    g.rotation.y = damp(g.rotation.y, targetY, 3.2, d);
    g.rotation.x = damp(g.rotation.x, targetX, 3.2, d);
    g.position.y = damp(g.position.y, -0.1 + Math.sin(t * 0.5) * 0.07 + (1 - ease) * -0.35, 4, d);
    g.scale.setScalar(0.85);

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

    // Third ring packets: three tetrahedra ride the outer orbit.
    packetRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const a = t * (0.32 + i * 0.04) + (i / 3) * Math.PI * 2;
      scratch.vec.set(Math.cos(a) * 2.14, Math.sin(a * 2 + i) * 0.06, Math.sin(a) * 2.14).applyEuler(
        scratch.euler.set(Math.PI / 2.7, 0, t * 0.06),
      );
      mesh.position.copy(scratch.vec);
      mesh.rotation.x = a * 1.8;
      mesh.rotation.y = a * 1.4;
      mesh.scale.setScalar(0.7 + scroll * 0.4);
    });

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
      {/* Faceted obsidian-green core */}
      <mesh ref={core}>
        <icosahedronGeometry args={[0.66, 1]} />
        <meshPhysicalMaterial
          color="#0a0b14"
          metalness={0.92}
          roughness={0.16}
          clearcoat={1}
          clearcoatRoughness={0.08}
          envMapIntensity={1.5}
          emissive="#20301a"
          emissiveIntensity={0.45}
          flatShading
        />
      </mesh>
      {/* Wireframe line work around the core */}
      <mesh scale={1.09} raycast={() => null}>
        <icosahedronGeometry args={[0.66, 1]} />
        <meshBasicMaterial color={GREEN} wireframe transparent opacity={0.55} toneMapped={false} />
      </mesh>

      {/* Small luminous centre + amber indicator */}
      <mesh ref={atom} raycast={() => null}>
        <icosahedronGeometry args={[0.17, 0]} />
        <meshBasicMaterial color={BLUE} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, 0]} raycast={() => null}>
        <sphereGeometry args={[0.055, 12, 12]} />
        <meshBasicMaterial color={AMBER} toneMapped={false} />
      </mesh>

      {/* Rotating wireframe lattices: the computational shell */}
      <mesh ref={latticeA} raycast={() => null}>
        <icosahedronGeometry args={[1.18, 1]} />
        <meshBasicMaterial color={GREEN} wireframe transparent opacity={0.2} toneMapped={false} />
      </mesh>
      {!lowDetail && (
        <mesh ref={latticeB} raycast={() => null}>
          <icosahedronGeometry args={[1.62, 1]} />
          <meshBasicMaterial color={IVORY} wireframe transparent opacity={0.07} toneMapped={false} />
        </mesh>
      )}

      {/* Orbital rings */}
      <mesh ref={ringA} rotation={[1.35, 0, 0]} raycast={() => null}>
        <torusGeometry args={[1.5, 0.012, lowDetail ? 8 : 12, lowDetail ? 96 : 220]} />
        <meshStandardMaterial color="#8fc7d8" metalness={1} roughness={0.2} envMapIntensity={1.2} />
      </mesh>
      <mesh ref={ringB} rotation={[0.55, 0.4, 0]} raycast={() => null}>
        <torusGeometry args={[1.88, 0.008, lowDetail ? 6 : 10, lowDetail ? 96 : 220]} />
        <meshStandardMaterial color={GREEN} metalness={0.8} roughness={0.25} emissive={GREEN} emissiveIntensity={0.55} toneMapped={false} />
      </mesh>
      <mesh ref={ringC} rotation={[Math.PI / 2.7, 0, 0]} raycast={() => null}>
        <torusGeometry args={[2.14, 0.006, lowDetail ? 6 : 8, lowDetail ? 96 : 220]} />
        <meshBasicMaterial color={IVORY} transparent opacity={0.22} toneMapped={false} />
      </mesh>

      {/* Traveling tetrahedron packets on the outer ring */}
      {!lowDetail &&
        [0, 1, 2].map((i) => (
          <mesh
            key={`packet-${i}`}
            ref={(el) => {
              packetRefs.current[i] = el;
            }}
            raycast={() => null}
          >
            <tetrahedronGeometry args={[0.055 + i * 0.008, 0]} />
            <meshBasicMaterial color={i === 1 ? AMBER : GREEN} toneMapped={false} />
          </mesh>
        ))}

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
            <meshStandardMaterial color={BLUE} metalness={0.9} roughness={0.18} envMapIntensity={1.2} />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------
   Data field: particles begin as a noisy cloud and settle into clusters
   as the visitor scrolls the hero. Positions are lerped on the CPU; one
   typed array per point keeps the work small and allocation-free.
   ------------------------------------------------------------------ */

const FIELD_COUNT = 2400;
const CLUSTER_TOTAL = 6;

function smoothstep(v: number) {
  const x = Math.min(1, Math.max(0, v));
  return x * x * (3 - 2 * x);
}

function buildField() {
  const noise = new Float32Array(FIELD_COUNT * 3);
  const clustered = new Float32Array(FIELD_COUNT * 3);
  const rnd = (i: number) => {
    const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    return v - Math.floor(v);
  };

  // Cluster centres sit on a loose ring around the core, never in front of it.
  const centred = Array.from({ length: CLUSTER_TOTAL }, (_, c) => {
    const a = (c / CLUSTER_TOTAL) * Math.PI * 2 + 0.45;
    const r = 2.95 + (c % 2) * 0.42;
    return [Math.cos(a) * r, Math.sin(a * 1.7) * 0.95, Math.sin(a) * r] as const;
  });

  for (let i = 0; i < FIELD_COUNT; i++) {
    // Noisy cloud: a flattened sphere shell.
    const theta = rnd(i * 3 + 1) * Math.PI * 2;
    const zAxis = rnd(i * 3 + 2) * 2 - 1;
    const rad = Math.cbrt(rnd(i * 3 + 3)) * 3.6 + 0.35;
    const ring = Math.sqrt(1 - zAxis * zAxis);
    noise[i * 3] = Math.cos(theta) * ring * rad;
    noise[i * 3 + 1] = zAxis * rad * 0.72;
    noise[i * 3 + 2] = Math.sin(theta) * ring * rad;

    // Ordered target: evenly spread inside a small sphere per cluster.
    const centre = centred[i % CLUSTER_TOTAL];
    const phi = rnd(i * 7 + 5) * Math.PI * 2;
    const cosTheta = rnd(i * 7 + 6) * 2 - 1;
    const sinTheta = Math.sqrt(1 - cosTheta * cosTheta);
    const spread = 0.4 * Math.cbrt(rnd(i * 7 + 9));
    clustered[i * 3] = centre[0] + Math.cos(phi) * sinTheta * spread;
    clustered[i * 3 + 1] = centre[1] + cosTheta * spread;
    clustered[i * 3 + 2] = centre[2] + Math.sin(phi) * sinTheta * spread;
  }

  return { noise, clustered };
}

function DataField({
  progress,
  pointerX,
  pointerY,
}: {
  progress?: RefObject<number>;
  pointerX: MotionValue<number>;
  pointerY: MotionValue<number>;
}) {
  const group = useRef<THREE.Points>(null);
  const geometry = useRef<THREE.BufferGeometry>(null);
  const lowDetail = useThree((state) => state.size.width) < 768;
  const activeCount = lowDetail ? Math.floor(FIELD_COUNT / 2) : FIELD_COUNT;
  const { noise, clustered } = useMemo(buildField, []);
  const positions = useMemo(() => noise.slice(), [noise]);

  useEffect(() => {
    geometry.current?.setDrawRange(0, activeCount);
  }, [activeCount]);

  useFrame((state, delta) => {
    const points = group.current;
    if (!points) return;
    const d = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const settled = smoothstep(progress?.current ?? 0);
    const spin = t * 0.06 * settled;
    const cosA = Math.cos(spin);
    const sinA = Math.sin(spin);

    // Cursor turns the whole field a little; damping keeps it soft.
    points.rotation.y = damp(points.rotation.y, pointerX.get() * 0.3, 2.4, d);
    points.rotation.x = damp(points.rotation.x, -pointerY.get() * 0.18, 2.4, d);

    const attr = points.geometry.getAttribute("position") as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    for (let i = 0; i < activeCount; i++) {
      const i3 = i * 3;
      // Rotate the cluster target around Y so the groups breathe.
      const cx = clustered[i3] * cosA - clustered[i3 + 2] * sinA;
      const cz = clustered[i3] * sinA + clustered[i3 + 2] * cosA;
      const drift = Math.sin(t * 0.5 + i * 0.35) * 0.035 * settled;
      const s = 1 - settled;
      arr[i3] = noise[i3] * s + (cx + drift) * settled;
      arr[i3 + 1] = noise[i3 + 1] * s + (clustered[i3 + 1] + drift * 0.6) * settled;
      arr[i3 + 2] = noise[i3 + 2] * s + (cz + drift) * settled;
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={group} raycast={() => null} frustumCulled={false}>
      <bufferGeometry ref={geometry}>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.026}
        color={BLUE}
        transparent
        opacity={0.62}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
        toneMapped={false}
      />
    </points>
  );
}

/** Dolly + widen the camera as the hero scrolls away (progress 0 → 1). */
function CameraRig({ progress }: { progress?: RefObject<number> }) {
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;
  useFrame((_, delta) => {
    const d = Math.min(delta, 0.05);
    const p = Math.min(1, Math.max(0, progress?.current ?? 0));
    camera.position.z = damp(camera.position.z, 6.4 + (5.2 - 6.4) * p, 4, d);
    const fov = 40 + (46 - 40) * p;
    if (Math.abs(camera.fov - fov) > 0.001) {
      camera.fov = damp(camera.fov, fov, 4, d);
      camera.updateProjectionMatrix();
    }
  });
  return null;
}

/** One slow hue-cycling point light adds chromatic movement to the metal. */
function HueLight() {
  const light = useRef<THREE.PointLight>(null);
  useFrame((state) => {
    if (light.current) {
      light.current.color.setHSL((state.clock.elapsedTime * 0.035) % 1, 0.78, 0.56);
    }
  });
  return <pointLight ref={light} position={[0, 2.7, 2.4]} intensity={0.85} distance={10} />;
}

/** Three larger solids orbit outside the lattice at different speeds. */
function OrbitingShapes() {
  const group = useRef<THREE.Group>(null);
  const a = useRef<THREE.Mesh>(null);
  const b = useRef<THREE.Mesh>(null);
  const c = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (group.current) group.current.rotation.y += Math.min(delta, 0.05) * 0.16;
    if (a.current) {
      a.current.rotation.x += Math.min(delta, 0.05) * 0.6;
      a.current.rotation.y += Math.min(delta, 0.05) * 0.4;
    }
    if (b.current) b.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.4) * 0.8;
    if (c.current) c.current.rotation.y -= Math.min(delta, 0.05) * 0.5;
  });

  return (
    <group ref={group}>
      <mesh ref={a} position={[2.75, 0.7, -0.8]} raycast={() => null}>
        <tetrahedronGeometry args={[0.2, 0]} />
        <meshStandardMaterial color={GREEN} metalness={0.9} roughness={0.18} emissive={GREEN} emissiveIntensity={0.35} />
      </mesh>
      <mesh ref={b} position={[-2.6, -1.2, -0.6]} raycast={() => null}>
        <dodecahedronGeometry args={[0.16, 0]} />
        <meshStandardMaterial color={BLUE} metalness={0.95} roughness={0.16} emissive={BLUE} emissiveIntensity={0.4} />
      </mesh>
      <mesh ref={c} position={[0.9, 2.5, -1.4]} raycast={() => null}>
        <icosahedronGeometry args={[0.13, 0]} />
        <meshStandardMaterial color={AMBER} metalness={0.85} roughness={0.2} emissive={AMBER} emissiveIntensity={0.45} />
      </mesh>
    </group>
  );
}

/** Additive sprites + point lights: volumetric glow that lives in WebGL. */
function VolumetricGlow() {
  const texture = useMemo(() => {
    const size = 128;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(0.35, "rgba(255,255,255,0.35)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
    }
    return new THREE.CanvasTexture(canvas);
  }, []);

  useEffect(() => () => texture.dispose(), [texture]);

  const glows = [
    { position: [-3.4, 1.5, -0.6], size: 5.2, color: GREEN, opacity: 0.3 },
    { position: [3.6, -1.1, -0.4], size: 5.8, color: BLUE, opacity: 0.34 },
    { position: [1.8, 2.4, -1.4], size: 3.4, color: AMBER, opacity: 0.15 },
  ] as const;

  return (
    <group>
      <pointLight position={[-3.4, 1.5, 1.4]} intensity={2.4} distance={9} color={GREEN} />
      <pointLight position={[3.6, -1.1, 1.2]} intensity={2.6} distance={9} color={BLUE} />
      {glows.map((glow, i) => (
        <sprite key={i} position={[glow.position[0], glow.position[1], glow.position[2]]} scale={[glow.size, glow.size, 1]}>
          <spriteMaterial
            map={texture}
            color={glow.color}
            transparent
            opacity={glow.opacity}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </sprite>
      ))}
    </group>
  );
}

export default function HeroScene({
  onReady,
  active = true,
  progress,
}: {
  onReady?: () => void;
  active?: boolean;
  /** 0 → 1 scroll progress of the hero: the data field clusters as it rises. */
  progress?: RefObject<number>;
}) {
  // Framer Motion values drive the pointer parallax; the window listener lives
  // here once and feeds the core and the data field.
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      pointerX.set((event.clientX / window.innerWidth) * 2 - 1);
      pointerY.set(-((event.clientY / window.innerHeight) * 2 - 1));
    };
    const onTouch = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!touch) return;
      pointerX.set((touch.clientX / window.innerWidth) * 2 - 1);
      pointerY.set(-((touch.clientY / window.innerHeight) * 2 - 1));
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("touchmove", onTouch);
    };
  }, [pointerX, pointerY]);

  return (
    <Canvas
      onCreated={({ gl }) => {
        // Keep the CSS hero backdrop visible under the WebGL layer.
        gl.setClearAlpha(0);
        onReady?.();
      }}
      resize={{ scroll: false, offsetSize: true }}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0, 6.4], fov: 40 }}
      dpr={[1, 1.65]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ width: "100%", height: "100%" }}
      aria-hidden="true"
    >
      <AdaptiveDpr pixelated />
      {/* Cuts pointer-event work while the visitor is not moving the pointer. */}
      <AdaptiveEvents />

      {/* Studio lighting built from coloured light panels (no external HDRI). */}
      <ambientLight intensity={0.26} color="#b9adff" />
      <spotLight position={[4, 6, 5]} angle={0.45} penumbra={1} intensity={1.3} color="#ffffff" />
      <pointLight position={[-4, -2, 3]} intensity={0.8} color={GREEN} />

      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={5.5} color={IVORY} position={[0, 5, 2]} scale={[10, 2.2, 1]} />
        <Lightformer form="circle" intensity={8} color={GREEN} position={[-6, 1, 2]} scale={6} />
        <Lightformer form="circle" intensity={6} color={BLUE} position={[6, -1, 3]} scale={5} />
        <Lightformer form="rect" intensity={2.2} color="#1a1740" position={[0, -5, 2]} scale={[10, 3, 1]} />
        <Lightformer form="circle" intensity={2.4} color={AMBER} position={[5, 3, -5]} scale={2.2} />
      </Environment>

      <Stars radius={62} depth={44} count={3000} factor={3.4} saturation={0.15} fade speed={0.55} />
      <HueLight />
      <OrbitingShapes />
      <VolumetricGlow />
      <SignalCore pointerX={pointerX} pointerY={pointerY} progress={progress} />
      <DataField progress={progress} pointerX={pointerX} pointerY={pointerY} />
      <CameraRig progress={progress} />

      <ContactShadows
        position={[0, -2.05, 0]}
        opacity={0.6}
        scale={9}
        blur={2.8}
        far={4.2}
        resolution={384}
        color="#0a0b14"
      />

      {/* Sparse atmospheric dust */}
      <SphereDust />

      {/* Bloom mipmap + tiny chromatic offset + soft vignette. The canvas keeps
          an alpha clear colour, and the shell uses a screen blend, so the hero
          CSS backdrop shows through with no opaque rectangle. */}
      <EffectComposer multisampling={0} enableNormalPass={false}>
        <Bloom mipmapBlur intensity={0.9} luminanceThreshold={0.32} luminanceSmoothing={0.22} radius={0.72} />
        <ChromaticAberration
          offset={CA_OFFSET}
          radialModulation={false}
          modulationOffset={0}
          blendFunction={BlendFunction.NORMAL}
        />
        <Vignette eskil={false} offset={0.22} darkness={0.44} blendFunction={BlendFunction.NORMAL} />
      </EffectComposer>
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
        color={BLUE}
        transparent
        opacity={0.5}
        depthWrite={false}
        sizeAttenuation
        toneMapped={false}
      />
    </points>
  );
}
