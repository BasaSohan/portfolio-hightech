"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { AdaptiveDpr } from "@react-three/drei";
import * as THREE from "three";
import type { Project } from "@/data/content";

/**
 * Small WebGL covers, one per project family. Each scene is cheap: a few
 * hundred vertices, one or two materials, no post-processing. The wrapper
 * mounts the module only for slides near the active one, keeps DPR at 1.5 and
 * stops the loop when the cover is hidden.
 */

const GREEN = "#c9ff3d";
const BLUE = "#7a6bff";
const IVORY = "#f3f0e8";

function rng(seed: number) {
  return (i: number) => {
    const v = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453;
    return v - Math.floor(v);
  };
}

function sceneSeed(project: Project) {
  return Array.from(project.slug).reduce((a, c) => a + c.charCodeAt(0), 0);
}

/* ---------- shared materials and point fields ---------- */

function PointField({
  positions,
  color,
  size = 0.045,
  opacity = 0.85,
}: {
  positions: Float32Array;
  color: string;
  size?: number;
  opacity?: number;
}) {
  return (
    <points raycast={() => null}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={size}
        color={color}
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
        toneMapped={false}
      />
    </points>
  );
}

/* ---------- 01 MAVEN: pulsing neural mesh ---------- */

function NeuralMesh({ accent, seed }: { accent: string; seed: number }) {
  const group = useRef<THREE.Group>(null);
  const { nodes, lines } = useMemo(() => {
    const rnd = rng(seed);
    const count = 30;
    const pts: number[] = [];
    for (let i = 0; i < count; i++) {
      const a = rnd(i) * Math.PI * 2;
      const b = Math.acos(rnd(i + 40) * 2 - 1);
      const r = 0.85 + rnd(i + 80) * 0.65;
      pts.push(Math.sin(b) * Math.cos(a) * r, Math.cos(b) * r * 0.85, Math.sin(b) * Math.sin(a) * r);
    }
    const edge: number[] = [];
    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        const dx = pts[i * 3] - pts[j * 3];
        const dy = pts[i * 3 + 1] - pts[j * 3 + 1];
        const dz = pts[i * 3 + 2] - pts[j * 3 + 2];
        if (Math.hypot(dx, dy, dz) < 0.95) {
          edge.push(pts[i * 3], pts[i * 3 + 1], pts[i * 3 + 2], pts[j * 3], pts[j * 3 + 1], pts[j * 3 + 2]);
        }
      }
    }
    return { nodes: new Float32Array(pts), lines: new Float32Array(edge) };
  }, [seed]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (!group.current) return;
    group.current.rotation.y = t * 0.18;
    group.current.rotation.x = Math.sin(t * 0.4) * 0.18;
    group.current.scale.setScalar(1 + Math.sin(t * 1.8) * 0.035);
  });

  return (
    <group ref={group}>
      <PointField positions={nodes} color={accent} size={0.06} />
      <lineSegments raycast={() => null}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[lines, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color={accent} transparent opacity={0.32} toneMapped={false} />
      </lineSegments>
      <mesh raycast={() => null}>
        <icosahedronGeometry args={[0.55, 1]} />
        <meshBasicMaterial color={GREEN} wireframe transparent opacity={0.35} toneMapped={false} />
      </mesh>
    </group>
  );
}

/* ---------- 02 Fraud: particle shield ---------- */

function ParticleShield({ accent, seed }: { accent: string; seed: number }) {
  const shell = useRef<THREE.Group>(null);
  const { points, inner } = useMemo(() => {
    const rnd = rng(seed);
    const outer: number[] = [];
    const core: number[] = [];
    for (let i = 0; i < 620; i++) {
      const a = rnd(i) * Math.PI * 2;
      const b = Math.acos(rnd(i + 700) * 2 - 1);
      const r = 1.35 + rnd(i + 1400) * 0.05;
      outer.push(Math.sin(b) * Math.cos(a) * r, Math.cos(b) * r, Math.sin(b) * Math.sin(a) * r);
    }
    for (let i = 0; i < 90; i++) {
      const a = rnd(i + 50) * Math.PI * 2;
      const b = Math.acos(rnd(i + 90) * 2 - 1);
      const r = rnd(i + 130) * 0.55;
      core.push(Math.sin(b) * Math.cos(a) * r, Math.cos(b) * r, Math.sin(b) * Math.sin(a) * r);
    }
    return { points: new Float32Array(outer), inner: new Float32Array(core) };
  }, [seed]);

  useFrame((state, delta) => {
    if (!shell.current) return;
    const d = Math.min(delta, 0.05);
    shell.current.rotation.y += d * 0.2;
    shell.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.3) * 0.2;
  });

  return (
    <group ref={shell}>
      <PointField positions={points} color={accent} size={0.035} opacity={0.7} />
      <PointField positions={inner} color={IVORY} size={0.03} opacity={0.7} />
      <mesh raycast={() => null}>
        <sphereGeometry args={[1.4, 24, 16]} />
        <meshBasicMaterial color={accent} wireframe transparent opacity={0.1} toneMapped={false} />
      </mesh>
      <mesh raycast={() => null}>
        <sphereGeometry args={[0.34, 20, 16]} />
        <meshBasicMaterial color={accent} transparent opacity={0.5} toneMapped={false} />
      </mesh>
    </group>
  );
}

/* ---------- 03 House price: terrain heightfield ---------- */

function Terrain({ accent }: { accent: string }) {
  const geometry = useMemo(() => new THREE.PlaneGeometry(4.6, 3, 44, 30), []);
  const base = useMemo(() => Float32Array.from(geometry.attributes.position.array as Float32Array), [geometry]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const attr = geometry.attributes.position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    for (let i = 0; i < arr.length / 3; i++) {
      const x = base[i * 3];
      const y = base[i * 3 + 1];
      arr[i * 3 + 2] = Math.sin(x * 2.1 + t * 0.8) * 0.16 + Math.cos(y * 2.8 - t * 0.6) * 0.12;
    }
    attr.needsUpdate = true;
  });

  return (
    <group rotation={[-1.05, 0, 0]} position={[0, -0.2, 0]}>
      <mesh geometry={geometry} raycast={() => null}>
        <meshBasicMaterial color={accent} wireframe transparent opacity={0.5} toneMapped={false} />
      </mesh>
    </group>
  );
}

/* ---------- 04 Sentiment: wave ribbon ---------- */

function WaveRibbon({ accent }: { accent: string }) {
  const geometry = useMemo(() => new THREE.PlaneGeometry(4.6, 2.6, 60, 10), []);
  const base = useMemo(() => Float32Array.from(geometry.attributes.position.array as Float32Array), [geometry]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const attr = geometry.attributes.position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    for (let i = 0; i < arr.length / 3; i++) {
      const x = base[i * 3];
      arr[i * 3 + 2] = Math.sin(x * 2.4 + t * 1.3) * 0.18 + Math.sin(base[i * 3 + 1] * 3 + t) * 0.05;
    }
    attr.needsUpdate = true;
  });

  return (
    <mesh geometry={geometry} rotation={[-0.35, 0, 0]} raycast={() => null}>
      <meshBasicMaterial color={accent} wireframe transparent opacity={0.55} toneMapped={false} />
    </mesh>
  );
}

/* ---------- 05 Segmentation: three clusters ---------- */

function ClusterField({ accent, seed }: { accent: string; seed: number }) {
  const group = useRef<THREE.Group>(null);
  const clusters = useMemo(() => {
    const rnd = rng(seed);
    return [
      { c: accent, x: -1.1, y: 0.35 },
      { c: GREEN, x: 1.0, y: 0.7 },
      { c: BLUE, x: 0.2, y: -0.9 },
    ].map((cl, ci) => {
      const arr: number[] = [];
      for (let i = 0; i < 130; i++) {
        const a = rnd(ci * 300 + i) * Math.PI * 2;
        const b = Math.acos(rnd(ci * 400 + i) * 2 - 1);
        const r = Math.cbrt(rnd(ci * 500 + i)) * 0.62;
        arr.push(cl.x + Math.sin(b) * Math.cos(a) * r, cl.y + Math.cos(b) * r, Math.sin(b) * Math.sin(a) * r);
      }
      return { ...cl, positions: new Float32Array(arr) };
    });
  }, [accent, seed]);

  useFrame((state, delta) => {
    if (group.current) group.current.rotation.y += Math.min(delta, 0.05) * 0.16;
    group.current?.children.forEach((child, i) => {
      child.rotation.y = state.clock.elapsedTime * (0.3 + i * 0.1);
    });
  });

  return (
    <group ref={group}>
      {clusters.map((cl, i) => (
        <group key={i} position={[0, 0, 0]}>
          <PointField positions={cl.positions} color={cl.c} size={0.05} />
        </group>
      ))}
    </group>
  );
}

/* ---------- 06 Market: voxel grid ---------- */

function VoxelGrid({ accent, seed }: { accent: string; seed: number }) {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const cells = useMemo(() => {
    const rnd = rng(seed);
    return Array.from({ length: 40 }, (_, i) => {
      const col = i % 8;
      const row = Math.floor(i / 8);
      return {
        p: [(col - 3.5) * 0.44, (row - 2) * 0.44, 0] as [number, number, number],
        hot: rnd(i) > 0.62,
        phase: rnd(i + 20) * Math.PI * 2,
      };
    });
  }, [seed]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    refs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const s = 0.24 + Math.sin(t * 1.4 + cells[i].phase) * 0.06;
      mesh.scale.setScalar(s);
      mesh.rotation.y = t * 0.2 + i * 0.05;
    });
  });

  return (
    <group rotation={[0.35, -0.4, 0]}>
      {cells.map((cell, i) => (
        <mesh
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          position={cell.p}
          raycast={() => null}
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshBasicMaterial
            color={cell.hot ? accent : "#2a2940"}
            wireframe={!cell.hot}
            transparent
            opacity={cell.hot ? 0.85 : 0.5}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}

/* ---------- 07 Wine: tasting ring ---------- */

function ParticleRing({ accent }: { accent: string }) {
  const group = useRef<THREE.Group>(null);
  const positions = useMemo(() => {
    const arr: number[] = [];
    for (let i = 0; i < 720; i++) {
      const a = (i / 720) * Math.PI * 2;
      const wobble = 1 + Math.sin(a * 7) * 0.06;
      arr.push(Math.cos(a) * 1.3 * wobble, Math.sin(a * 3) * 0.18, Math.sin(a) * 1.3 * wobble);
    }
    return new Float32Array(arr);
  }, []);

  useFrame((state, delta) => {
    if (!group.current) return;
    group.current.rotation.y += Math.min(delta, 0.05) * 0.35;
    group.current.rotation.x = -0.5 + Math.sin(state.clock.elapsedTime * 0.4) * 0.12;
  });

  return (
    <group ref={group}>
      <PointField positions={positions} color={accent} size={0.04} />
      <mesh raycast={() => null}>
        <torusGeometry args={[1.3, 0.012, 8, 120]} />
        <meshBasicMaterial color={GREEN} transparent opacity={0.4} toneMapped={false} />
      </mesh>
      <mesh raycast={() => null}>
        <sphereGeometry args={[0.4, 24, 16]} />
        <meshBasicMaterial color={accent} transparent opacity={0.45} toneMapped={false} />
      </mesh>
    </group>
  );
}

/* ---------- 08 Microservices: 7 nodes with data pulses ---------- */

const SERVICE_NODES: [number, number, number][] = [
  [0, 0.2, 0],
  [-1.3, 0.85, -0.2],
  [1.3, 0.85, -0.2],
  [-1.35, -0.75, 0],
  [1.35, -0.75, 0],
  [0, 1.4, -0.5],
  [0, -1.35, -0.3],
];

const SERVICE_EDGES: [number, number][] = [
  [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [1, 5], [2, 5], [3, 6], [4, 6], [1, 2], [3, 4],
];

function ServiceMesh({ accent }: { accent: string }) {
  const group = useRef<THREE.Group>(null);
  const pulses = useRef<(THREE.Mesh | null)[]>([]);
  const linePositions = useMemo(() => {
    const arr: number[] = [];
    SERVICE_EDGES.forEach(([a, b]) => {
      arr.push(...SERVICE_NODES[a], ...SERVICE_NODES[b]);
    });
    return new Float32Array(arr);
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (group.current) {
      group.current.rotation.y = Math.sin(t * 0.25) * 0.35;
      group.current.rotation.x = Math.sin(t * 0.18) * 0.12;
    }
    pulses.current.forEach((mesh, i) => {
      if (!mesh) return;
      const edge = SERVICE_EDGES[i % SERVICE_EDGES.length];
      const s = (t * 0.35 + i * 0.23) % 1;
      const a = SERVICE_NODES[edge[0]];
      const b = SERVICE_NODES[edge[1]];
      mesh.position.set(a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s);
    });
  });

  return (
    <group ref={group}>
      <lineSegments raycast={() => null}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[linePositions, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color={accent} transparent opacity={0.4} toneMapped={false} />
      </lineSegments>
      {SERVICE_NODES.map((p, i) => (
        <mesh key={i} position={p} raycast={() => null}>
          <boxGeometry args={[0.32, 0.32, 0.32]} />
          <meshBasicMaterial color={i === 0 ? GREEN : accent} wireframe={i !== 0} toneMapped={false} />
        </mesh>
      ))}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <mesh
          key={`pulse-${i}`}
          ref={(el) => {
            pulses.current[i] = el;
          }}
          raycast={() => null}
        >
          <sphereGeometry args={[0.045, 8, 8]} />
          <meshBasicMaterial color={GREEN} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

/* ---------- 09 Nexus: orbiting cubes + torus ---------- */

function OrbitCubes({ accent }: { accent: string }) {
  const group = useRef<THREE.Group>(null);
  const cubes = useRef<(THREE.Mesh | null)[]>([]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (group.current) group.current.rotation.y += Math.min(delta, 0.05) * 0.22;
    cubes.current.forEach((mesh, i) => {
      if (!mesh) return;
      const a = t * (0.4 + i * 0.03) + (i / 5) * Math.PI * 2;
      const r = 1.1 + (i % 3) * 0.25;
      mesh.position.set(Math.cos(a) * r, Math.sin(a * 1.6 + i) * 0.35, Math.sin(a) * r);
      mesh.rotation.x = a * 1.3;
      mesh.rotation.y = a;
    });
  });

  return (
    <group ref={group} rotation={[0.2, 0, 0.1]}>
      <mesh raycast={() => null}>
        <torusGeometry args={[1.35, 0.18, 16, 60]} />
        <meshStandardMaterial color={accent} metalness={0.9} roughness={0.2} emissive={accent} emissiveIntensity={0.18} />
      </mesh>
      <mesh rotation={[Math.PI / 2.4, 0.4, 0]} raycast={() => null}>
        <torusGeometry args={[1.75, 0.008, 8, 120]} />
        <meshBasicMaterial color={GREEN} transparent opacity={0.4} toneMapped={false} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh
          key={i}
          ref={(el) => {
            cubes.current[i] = el;
          }}
          raycast={() => null}
        >
          <boxGeometry args={[0.22, 0.22, 0.22]} />
          <meshStandardMaterial color={i % 2 ? accent : IVORY} metalness={0.85} roughness={0.25} />
        </mesh>
      ))}
    </group>
  );
}

/* ---------- NeuroAgent: EEG electrode cap with a travelling sweep ---------- */

const CAP_ELECTRODES: [number, number, number][] = [
  [0, 0.85, 1.05],
  [-0.72, 0.45, 0.9],
  [0.72, 0.45, 0.9],
  [-1.02, -0.1, 0.62],
  [1.02, -0.1, 0.62],
  [0, 0.15, 1.3],
  [-0.52, -0.62, 0.9],
  [0.52, -0.62, 0.9],
  [0, -0.88, 0.82],
];

function EegCap({ accent, seed }: { accent: string; seed: number }) {
  const group = useRef<THREE.Group>(null);
  const sweep = useRef<THREE.Mesh>(null);
  const dots = useRef<(THREE.Mesh | null)[]>([]);
  const cloud = useMemo(() => {
    const rnd = rng(seed);
    const arr: number[] = [];
    const n = 760;
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / (n - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = i * 2.399963 + rnd(i) * 0.06;
      // Ellipsoid close to the scalp; back half trimmed for a clear fringe.
      const x = Math.cos(theta) * r * 1.16;
      const z = Math.sin(theta) * r * 1.28;
      if (z < -0.55) continue;
      arr.push(x, y * 1.04 + 0.05, z);
    }
    return new Float32Array(arr);
  }, [seed]);

  const linePositions = useMemo(() => {
    const arr: number[] = [];
    for (let i = 0; i < CAP_ELECTRODES.length; i++) {
      for (let j = i + 1; j < CAP_ELECTRODES.length; j++) {
        const a = CAP_ELECTRODES[i];
        const b = CAP_ELECTRODES[j];
        if (Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 1.05) arr.push(...a, ...b);
      }
    }
    return new Float32Array(arr);
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (group.current) {
      group.current.rotation.y = Math.sin(t * 0.22) * 0.4;
      group.current.rotation.x = Math.sin(t * 0.16) * 0.1;
    }
    dots.current.forEach((mesh, i) => {
      if (!mesh) return;
      mesh.scale.setScalar(1 + Math.sin(t * 2.2 + i * 0.8) * 0.22);
    });
    if (sweep.current) {
      const a = t * 0.55;
      sweep.current.position.set(Math.cos(a) * 1.32, 0.05 + Math.sin(a * 2) * 0.25, Math.sin(a) * 1.4);
      sweep.current.scale.setScalar(0.9 + Math.sin(t * 3) * 0.15);
    }
  });

  return (
    <group ref={group}>
      <PointField positions={cloud} color={accent} size={0.035} opacity={0.55} />
      <lineSegments raycast={() => null}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[linePositions, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color={accent} transparent opacity={0.3} toneMapped={false} />
      </lineSegments>
      {CAP_ELECTRODES.map((p, i) => (
        <mesh
          key={i}
          position={p}
          ref={(el) => {
            dots.current[i] = el;
          }}
          raycast={() => null}
        >
          <octahedronGeometry args={[i % 3 === 0 ? 0.07 : 0.05, 0]} />
          <meshBasicMaterial color={i % 3 === 0 ? GREEN : IVORY} toneMapped={false} />
        </mesh>
      ))}
      <mesh ref={sweep} raycast={() => null}>
        <sphereGeometry args={[0.07, 12, 12]} />
        <meshBasicMaterial color={accent} toneMapped={false} />
      </mesh>
      <mesh rotation={[Math.PI / 2.2, 0, 0]} raycast={() => null}>
        <torusGeometry args={[1.55, 0.008, 8, 120]} />
        <meshBasicMaterial color={accent} transparent opacity={0.35} toneMapped={false} />
      </mesh>
    </group>
  );
}

/* ---------- default: spark field ---------- */

function SparkField({ accent, seed }: { accent: string; seed: number }) {
  const group = useRef<THREE.Group>(null);
  const positions = useMemo(() => {
    const rnd = rng(seed);
    const arr: number[] = [];
    for (let i = 0; i < 500; i++) {
      const a = rnd(i) * Math.PI * 2;
      const b = Math.acos(rnd(i + 500) * 2 - 1);
      const r = 0.7 + rnd(i + 900) * 0.9;
      arr.push(Math.sin(b) * Math.cos(a) * r, Math.cos(b) * r, Math.sin(b) * Math.sin(a) * r);
    }
    return new Float32Array(arr);
  }, [seed]);

  useFrame((state) => {
    if (group.current) group.current.rotation.y = state.clock.elapsedTime * 0.15;
  });

  return (
    <group ref={group}>
      <PointField positions={positions} color={accent} size={0.05} />
    </group>
  );
}

function Scene({ project }: { project: Project }) {
  const seed = sceneSeed(project);
  switch (project.visual) {
    case "pulse":
      return <NeuralMesh accent={project.accent} seed={seed} />;
    case "shield":
      return <ParticleShield accent={project.accent} seed={seed} />;
    case "chart":
      return <Terrain accent={project.accent} />;
    case "wave":
      return <WaveRibbon accent={project.accent} />;
    case "cluster":
      return <ClusterField accent={project.accent} seed={seed} />;
    case "grid":
      return <VoxelGrid accent={project.accent} seed={seed} />;
    case "wine":
      return <ParticleRing accent={project.accent} />;
    case "mesh":
      return <ServiceMesh accent={project.accent} />;
    case "orbit":
      return <OrbitCubes accent={project.accent} />;
    case "eeg":
      return <EegCap accent={project.accent} seed={seed} />;
    default:
      return <SparkField accent={project.accent} seed={seed} />;
  }
}

export default function ProjectCover3D({ project, active }: { project: Project; active: boolean }) {
  return (
    <Canvas
      // The slide is 3D-transformed while it moves; measure layout size so the
      // canvas always fills the cover instead of shrinking with the transform.
      resize={{ scroll: false, offsetSize: true }}
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 4.4], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => gl.setClearAlpha(0)}
      style={{ width: "100%", height: "100%" }}
      aria-hidden="true"
    >
      <AdaptiveDpr pixelated />
      <ambientLight intensity={0.55} color="#b9adff" />
      <pointLight position={[3, 2, 3]} color={project.accent} intensity={2.4} distance={10} />
      <pointLight position={[-3, -1.5, 2]} color={GREEN} intensity={1.5} distance={10} />
      <Scene project={project} />
    </Canvas>
  );
}
