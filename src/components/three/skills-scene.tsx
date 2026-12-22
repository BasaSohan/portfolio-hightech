"use client";

import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { AdaptiveDpr, Html, OrbitControls, Sparkles } from "@react-three/drei";
import { a, useSpring } from "@react-spring/three";
import * as THREE from "three";
import type { SkillCategory } from "@/data/skills";

export interface SkillHover {
  skill: string;
  category: string;
  color: string;
}

interface SceneProps {
  categories: SkillCategory[];
  activeId: string;
  onSelect: (id: string) => void;
  onHoverSkill: (info: SkillHover | null) => void;
  onReady?: () => void;
  /** Pause the render loop while the stage is scrolled out of view. */
  active?: boolean;
}

const noRaycast = () => null;
const damp = THREE.MathUtils.damp;

/** Deterministic 3D layout for the 10 category hubs: a flattened sphere. */
function hubPositions(categories: SkillCategory[]): THREE.Vector3[] {
  const n = categories.length;
  const golden = Math.PI * (3 - Math.sqrt(5));
  return categories.map((_, i) => {
    const y = n > 1 ? 1 - (i / (n - 1)) * 2 : 0;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * i;
    return new THREE.Vector3(
      Math.cos(theta) * r * 2.95,
      y * 1.72 + 0.15,
      Math.sin(theta) * r * 2.35,
    );
  });
}

function Spoke({
  to,
  color,
  active,
  hovered,
  delay,
}: {
  to: THREE.Vector3;
  color: string;
  active: boolean;
  hovered: boolean;
  delay: number;
}) {
  const positions = useMemo(() => new Float32Array([0, 0, 0, to.x, to.y, to.z]), [to]);
  const material = useRef<THREE.LineBasicMaterial>(null);
  const elapsed = useRef(0);
  const target = useRef(0.16);
  target.current = active ? 0.9 : hovered ? 0.75 : 0.16;

  useFrame((_, delta) => {
    const m = material.current;
    if (!m) return;
    const d = Math.min(delta, 0.05);
    elapsed.current += d;
    if (elapsed.current < delay) return;
    m.opacity = damp(m.opacity, target.current, 6, d);
  });

  return (
    <lineSegments raycast={noRaycast}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <lineBasicMaterial
        ref={material}
        color={color}
        transparent
        opacity={0}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        toneMapped={false}
      />
    </lineSegments>
  );
}

function Satellite({
  position,
  color,
  name,
  category,
  onHover,
}: {
  position: THREE.Vector3;
  color: string;
  name: string;
  category: string;
  onHover: (info: SkillHover | null) => void;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const tint = useMemo(
    () => new THREE.Color(color).lerp(new THREE.Color("#ffffff"), 0.45),
    [color],
  );

  useFrame((state) => {
    if (!ref.current) return;
    const s = 1 + Math.sin(state.clock.elapsedTime * 1.8 + position.x * 9) * 0.14;
    ref.current.scale.setScalar(s);
  });

  return (
    <mesh
      ref={ref}
      position={position}
      frustumCulled
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover({ skill: name, category, color });
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        onHover(null);
      }}
    >
      <sphereGeometry args={[0.052, 16, 16]} />
      <meshBasicMaterial color={tint} toneMapped={false} />
    </mesh>
  );
}

function SkillCluster({
  category,
  origin,
  active,
  onHover,
}: {
  category: SkillCategory;
  origin: THREE.Vector3;
  active: boolean;
  onHover: (info: SkillHover | null) => void;
}) {
  const group = useRef<THREE.Group>(null);
  const visibility = useRef(0);

  const points = useMemo(() => {
    const count = category.skills.length;
    const golden = Math.PI * (3 - Math.sqrt(5));
    return Array.from({ length: count }, (_, i) => {
      const y = count > 1 ? 1 - (i / (count - 1)) * 2 : 0;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i + category.id.length;
      const radius = 0.7 + (i % 3) * 0.1;
      return new THREE.Vector3(
        Math.cos(theta) * r * radius,
        y * radius * 0.82,
        Math.sin(theta) * r * radius,
      );
    });
  }, [category]);

  const linePositions = useMemo(() => {
    const arr = new Float32Array(points.length * 6);
    points.forEach((p, i) => {
      arr.set([p.x, p.y, p.z, 0, 0, 0], i * 6);
    });
    return arr;
  }, [points]);

  useFrame((state, delta) => {
    const d = Math.min(delta, 0.05);
    visibility.current = damp(visibility.current, active ? 1 : 0, 7, d);
    const g = group.current;
    if (!g) return;
    g.visible = visibility.current > 0.02;
    g.scale.setScalar(Math.max(0.0001, visibility.current));
    if (g.visible) {
      g.rotation.y = state.clock.elapsedTime * 0.32;
      g.rotation.x = Math.sin(state.clock.elapsedTime * 0.28) * 0.12;
    }
  });

  return (
    <group position={origin}>
      <group ref={group}>
        <lineSegments raycast={noRaycast}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[linePositions, 3]} />
          </bufferGeometry>
          <lineBasicMaterial
            color={category.color}
            transparent
            opacity={0.5}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </lineSegments>
        {points.map((p, i) => (
          <Satellite
            key={category.skills[i]}
            position={p}
            color={category.color}
            name={category.skills[i]}
            category={category.name}
            onHover={onHover}
          />
        ))}
      </group>
    </group>
  );
}

function Hub({
  category,
  position,
  active,
  hovered,
  dimmed,
  delay,
  onHover,
  onSelect,
}: {
  category: SkillCategory;
  position: THREE.Vector3;
  active: boolean;
  hovered: boolean;
  dimmed: boolean;
  delay: number;
  onHover: (hovering: boolean) => void;
  onSelect: () => void;
}) {
  const ref = useRef<THREE.Group>(null);
  const shell = useRef<THREE.Mesh>(null);
  const elapsed = useRef(0);
  const scale = useRef(0);

  const coreColor = useMemo(() => {
    const c = new THREE.Color(category.color);
    return dimmed ? c.multiplyScalar(0.55) : c;
  }, [category.color, dimmed]);
  const shellColor = useMemo(
    () => new THREE.Color(category.color).lerp(new THREE.Color("#ffffff"), 0.3),
    [category.color],
  );

  useFrame((_, delta) => {
    const g = ref.current;
    if (!g) return;
    const d = Math.min(delta, 0.05);
    elapsed.current += d;
    // Progressive reveal: each hub grows in after its own short delay.
    const k = THREE.MathUtils.clamp((elapsed.current - delay) / 0.6, 0, 1);
    const appear = 1 - Math.pow(1 - k, 3);
    const target = active ? 1.32 : hovered ? 1.22 : dimmed ? 0.84 : 1;
    scale.current = damp(scale.current, target, 8, d);
    g.scale.setScalar(Math.max(0.0001, scale.current * appear));
    if (shell.current) shell.current.rotation.y += delta * 0.5;
  });

  return (
    <group position={position}>
      <group ref={ref}>
        <mesh
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            document.body.style.cursor = "pointer";
            onHover(true);
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            document.body.style.cursor = "";
            onHover(false);
          }}
        >
          <sphereGeometry args={[0.13, 24, 24]} />
          <meshBasicMaterial color={coreColor} toneMapped={false} />
        </mesh>
        <mesh ref={shell} raycast={noRaycast}>
          <icosahedronGeometry args={[0.25, 1]} />
          <meshBasicMaterial
            color={shellColor}
            wireframe
            transparent
            opacity={active ? 0.8 : hovered ? 0.62 : 0.3}
            toneMapped={false}
          />
        </mesh>
        {active && (
          <mesh raycast={noRaycast}>
            <sphereGeometry args={[0.44, 20, 20]} />
            <meshBasicMaterial
              color={category.color}
              transparent
              opacity={0.13}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        )}
      </group>

      {/* One label at a time keeps the map calm. The overlay stays mounted and
          only fades, because mounting or unmounting Html mid-render warns in React. */}
      <Html
        position={[0, 0.46, 0]}
        center
        distanceFactor={9}
        zIndexRange={[20, 0]}
        style={{ pointerEvents: "none" }}
      >
        <span
          className="skill3d-label"
          data-active={active || hovered}
          style={{
            opacity: active || hovered ? 1 : 0,
            transition: "opacity 0.25s ease",
            ...(active ? { borderColor: `${category.color}aa` } : null),
          }}
        >
          {category.short}
        </span>
      </Html>
    </group>
  );
}

function Core() {
  const ref = useRef<THREE.Group>(null);
  // Smooth spin driven by react-spring: one linear turn per loop, no manual
  // rotation accumulation. Tilt and pulse stay in useFrame.
  const { ry } = useSpring({
    from: { ry: 0 },
    to: { ry: Math.PI * 2 },
    loop: true,
    reset: true,
    config: { duration: 9000, easing: (t: number) => t },
  });

  useFrame((state) => {
    const g = ref.current;
    if (!g) return;
    g.rotation.x = Math.sin(state.clock.elapsedTime * 0.3) * 0.2;
    const pulse = 1 + Math.sin(state.clock.elapsedTime * 1.6) * 0.05;
    g.scale.setScalar(pulse);
  });
  return (
    <a.group rotation-y={ry}>
      <group ref={ref}>
        <mesh raycast={noRaycast}>
          <icosahedronGeometry args={[0.42, 1]} />
          <meshBasicMaterial color="#00ff41" wireframe transparent opacity={0.62} toneMapped={false} />
        </mesh>
        <mesh raycast={noRaycast}>
          <sphereGeometry args={[0.15, 24, 24]} />
          <meshBasicMaterial color="#f2f0e8" toneMapped={false} />
        </mesh>
        <mesh raycast={noRaycast} rotation={[1.3, 0.3, 0]}>
          <torusGeometry args={[0.92, 0.008, 8, 160]} />
          <meshBasicMaterial color="#ffaa00" transparent opacity={0.45} toneMapped={false} />
        </mesh>
        <mesh raycast={noRaycast} rotation={[0.6, 0.9, 0.4]}>
          <torusGeometry args={[1.25, 0.006, 8, 160]} />
          <meshBasicMaterial color="#0055ff" transparent opacity={0.34} toneMapped={false} />
        </mesh>
      </group>
    </a.group>
  );
}

function World({
  categories,
  activeId,
  onSelect,
  onHoverSkill,
}: Omit<SceneProps, "onReady">) {
  const world = useRef<THREE.Group>(null);
  const [hoveredHub, setHoveredHub] = useState<string | null>(null);
  const positions = useMemo(() => hubPositions(categories), [categories]);

  useFrame((state) => {
    if (world.current) {
      world.current.position.y = Math.sin(state.clock.elapsedTime * 0.45) * 0.07;
    }
  });

  return (
    <group ref={world}>
      <Core />

      {categories.map((cat, i) => (
        <Spoke
          key={`spoke-${cat.id}`}
          to={positions[i]}
          color={cat.color}
          active={activeId === cat.id}
          hovered={hoveredHub === cat.id}
          delay={0.2 + i * 0.06}
        />
      ))}

      {categories.map((cat, i) => (
        <SkillCluster
          key={`cluster-${cat.id}`}
          category={cat}
          origin={positions[i]}
          active={activeId === cat.id}
          onHover={onHoverSkill}
        />
      ))}

      {categories.map((cat, i) => (
        <Hub
          key={`hub-${cat.id}`}
          category={cat}
          position={positions[i]}
          active={activeId === cat.id}
          hovered={hoveredHub === cat.id}
          dimmed={activeId !== cat.id && hoveredHub !== cat.id}
          delay={0.32 + i * 0.07}
          onSelect={() => onSelect(cat.id)}
          onHover={(hovering) => {
            setHoveredHub(hovering ? cat.id : null);
            onHoverSkill(
              hovering
                ? { skill: `${cat.name} · ${cat.skills.length} technologies`, category: cat.name, color: cat.color }
                : null,
            );
          }}
        />
      ))}
    </group>
  );
}

export default function SkillsScene({
  categories,
  activeId,
  onSelect,
  onHoverSkill,
  onReady,
  active = true,
}: SceneProps) {
  // Level of detail: a very dense category turns off free orbit so the map
  // keeps a steady, readable slow rotation instead.
  const isSimpleView = categories.some((c) => c.skills.length > 15);

  return (
    <Canvas
      onCreated={() => onReady?.()}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0.3, 7.6], fov: 42 }}
      dpr={[1, 1.6]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ width: "100%", height: "100%" }}
      aria-hidden="true"
    >
      <AdaptiveDpr pixelated />
      <World
        categories={categories}
        activeId={activeId}
        onSelect={onSelect}
        onHoverSkill={onHoverSkill}
      />
      <Sparkles count={54} scale={[9.5, 6, 7]} size={1.7} speed={0.2} opacity={0.3} color="#00ff41" />
      <Sparkles count={26} scale={[9.5, 6, 7]} size={1.4} speed={0.15} opacity={0.24} color="#ffaa00" />
      {!isSimpleView ? (
        <OrbitControls
          makeDefault
          enablePan={false}
          enableZoom={false}
          enableDamping
          dampingFactor={0.08}
          rotateSpeed={0.55}
          autoRotate
          autoRotateSpeed={0.32}
          minPolarAngle={Math.PI * 0.28}
          maxPolarAngle={Math.PI * 0.72}
        />
      ) : (
        <OrbitControls
          enablePan={false}
          enableZoom={false}
          enableRotate={false}
          autoRotate
          autoRotateSpeed={0.24}
        />
      )}
    </Canvas>
  );
}
