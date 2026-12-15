"use client";

import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { Skill } from "@/types/portfolio";

const CATEGORY_COLORS: Record<string, string> = {
  Programming: "#e5a93c",
  "Backend development": "#38bdf8",
  "Frontend development": "#a78bfa",
  "ERP systems": "#34d399",
  Databases: "#fb7185",
  "AI engineering": "#f472b6",
  "API integrations": "#60a5fa",
  DevOps: "#fbbf24",
  Automation: "#2dd4bf",
};

function SkillNode({
  skill,
  position,
  selected,
  onSelect,
}: {
  skill: Skill;
  position: [number, number, number];
  selected: boolean;
  onSelect: (s: Skill) => void;
}) {
  const color = CATEGORY_COLORS[skill.category] || "#e5a93c";
  return (
    <group position={position}>
      <mesh onClick={() => onSelect(skill)}>
        <sphereGeometry args={[selected ? 0.24 : 0.16, 20, 20]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={selected ? 0.9 : 0.35}
        />
      </mesh>
      <Html distanceFactor={10} center style={{ pointerEvents: "none" }}>
        <div
          className={`whitespace-nowrap rounded-full px-2 py-0.5 font-mono text-[10px] ${
            selected
              ? "bg-[var(--accent)] text-[var(--accent-fg)] font-semibold"
              : "bg-black/70 text-white border border-white/15"
          }`}
        >
          {skill.name}
        </div>
      </Html>
    </group>
  );
}

function Constellation({
  skills,
  selectedId,
  onSelect,
}: {
  skills: Skill[];
  selectedId: number | null;
  onSelect: (s: Skill) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.getElapsedTime() * 0.06;
    }
  });

  const nodes = useMemo(() => {
    return skills.map((sk, idx) => {
      const phi = Math.acos(1 - (2 * (idx + 0.5)) / Math.max(1, skills.length));
      const theta = Math.PI * (1 + Math.sqrt(5)) * idx;
      const r = 3.1;
      return {
        skill: sk,
        pos: [
          r * Math.sin(phi) * Math.cos(theta),
          r * Math.cos(phi) * 0.85,
          r * Math.sin(phi) * Math.sin(theta),
        ] as [number, number, number],
      };
    });
  }, [skills]);

  return (
    <group ref={groupRef}>
      {nodes.map(({ skill, pos }) => (
        <SkillNode
          key={skill.id}
          skill={skill}
          position={pos}
          selected={skill.id === selectedId}
          onSelect={onSelect}
        />
      ))}
    </group>
  );
}

export default function SkillUniverseCanvas({
  skills,
  selectedId,
  onSelect,
}: {
  skills: Skill[];
  selectedId: number | null;
  onSelect: (s: Skill) => void;
}) {
  return (
    <div className="h-[460px] w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)]">
      <Canvas camera={{ position: [0, 0, 7.2], fov: 46 }} dpr={[1, 1.5]}>
        <ambientLight intensity={0.6} />
        <pointLight position={[5, 5, 5]} intensity={12} color="#e5a93c" />
        <Constellation skills={skills} selectedId={selectedId} onSelect={onSelect} />
        <OrbitControls enableZoom={false} enablePan={false} />
      </Canvas>
    </div>
  );
}
