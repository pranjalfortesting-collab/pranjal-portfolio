"use client";

import React, { useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, OrbitControls } from "@react-three/drei";
import * as THREE from "three";

const PALETTES = {
  circuit: { primary: "#00e5ff", secondary: "#8b5cff", tertiary: "#ff2d95" },
  ember: { primary: "#ffb020", secondary: "#ff2d95", tertiary: "#8b5cff" },
  acid: { primary: "#b6ff3c", secondary: "#3d7bff", tertiary: "#00e5ff" },
} as const;

type PaletteKey = keyof typeof PALETTES;

const VERTEX_SHADER = `
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  uniform float uTime;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec3 displaced = position + normal * (sin(position.y * 3.0 + uTime * 1.4) * 0.045);
    vec4 worldPosition = modelMatrix * vec4(displaced, 1.0);
    vWorldPos = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const FRAGMENT_SHADER = `
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  uniform float uTime;
  uniform vec3 uAccent;
  uniform vec3 uSecondary;
  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(1.0 - max(dot(vNormal, viewDir), 0.0), 2.3);
    float wave = 0.5 + 0.5 * sin(vWorldPos.y * 4.0 - uTime * 1.8);
    vec3 base = mix(vec3(0.05, 0.08, 0.14), uSecondary, wave * 0.35);
    vec3 color = mix(base, uAccent, fresnel * 0.9);
    gl_FragColor = vec4(color, 0.95);
  }
`;

function CoreSculpture({
  scale,
  speed,
  wireframe,
  rings,
  palette,
}: {
  scale: number;
  speed: number;
  wireframe: boolean;
  rings: boolean;
  palette: PaletteKey;
}) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const pal = PALETTES[palette];

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAccent: { value: new THREE.Color(pal.primary) },
      uSecondary: { value: new THREE.Color(pal.secondary) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useFrame((state) => {
    const t = state.clock.getElapsedTime() * speed;
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = t;
      matRef.current.uniforms.uAccent.value.set(pal.primary);
      matRef.current.uniforms.uSecondary.value.set(pal.secondary);
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = t * 0.32;
      ring1Ref.current.rotation.x = Math.PI / 3 + Math.sin(t * 0.4) * 0.12;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.y = -t * 0.24;
      ring2Ref.current.rotation.z = Math.PI / 4;
    }
  });

  return (
    <Float speed={1.4 * Math.max(0.3, speed)} rotationIntensity={0.35} floatIntensity={0.4}>
      <group scale={scale}>
        <mesh>
          <icosahedronGeometry args={[1.3, 2]} />
          <shaderMaterial
            ref={matRef}
            vertexShader={VERTEX_SHADER}
            fragmentShader={FRAGMENT_SHADER}
            uniforms={uniforms}
            wireframe={wireframe}
            transparent
          />
        </mesh>
        {rings && (
          <>
            <mesh ref={ring1Ref}>
              <torusGeometry args={[2.05, 0.02, 16, 96]} />
              <meshStandardMaterial color={pal.primary} emissive={pal.primary} emissiveIntensity={0.5} />
            </mesh>
            <mesh ref={ring2Ref}>
              <torusGeometry args={[2.45, 0.014, 16, 96]} />
              <meshStandardMaterial color={pal.tertiary} emissive={pal.tertiary} emissiveIntensity={0.4} />
            </mesh>
          </>
        )}
      </group>
    </Float>
  );
}

function ParticleField({ count, speed, color }: { count: number; speed: number; color: string }) {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 2.8 + ((i * 37) % 100) * 0.025;
      const theta = (i * 2.39996) % (Math.PI * 2);
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    return arr;
  }, [count]);

  useFrame((state) => {
    if (!pointsRef.current) return;
    pointsRef.current.rotation.y = state.clock.getElapsedTime() * 0.06 * speed;
    pointsRef.current.rotation.x = state.pointer.y * 0.18;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.045} color={color} transparent opacity={0.8} sizeAttenuation />
    </points>
  );
}

function MouseResponsiveLight({ color }: { color: string }) {
  const lightRef = useRef<THREE.PointLight>(null);
  useFrame((state) => {
    if (!lightRef.current) return;
    lightRef.current.position.x = state.pointer.x * 5;
    lightRef.current.position.y = state.pointer.y * 5;
  });
  return <pointLight ref={lightRef} position={[3, 3, 4]} intensity={16} color={color} />;
}

export default function HeroCanvas() {
  const [scale, setScale] = useState(1);
  const [speed, setSpeed] = useState(1);
  const [wireframe, setWireframe] = useState(false);
  const [rings, setRings] = useState(true);
  const [palette, setPalette] = useState<PaletteKey>("circuit");

  const pal = PALETTES[palette];

  const randomize = () => {
    const keys: PaletteKey[] = ["circuit", "ember", "acid"];
    setScale(Number((0.75 + Math.random() * 0.45).toFixed(2)));
    setSpeed(Number((0.5 + Math.random() * 1.5).toFixed(1)));
    setWireframe(Math.random() > 0.55);
    setPalette(keys[Math.floor(Math.random() * keys.length)]);
  };

  const reset = () => {
    setScale(1);
    setSpeed(1);
    setWireframe(false);
    setRings(true);
    setPalette("circuit");
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)]">
      <div className="relative h-[340px] w-full sm:h-[380px]">
        <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 6.2], fov: 42 }}>
          <ambientLight intensity={0.45} />
          <directionalLight position={[4, 5, 4]} intensity={1.2} color={pal.secondary} />
          <MouseResponsiveLight color={pal.primary} />
          <CoreSculpture scale={scale} speed={speed} wireframe={wireframe} rings={rings} palette={palette} />
          <ParticleField count={220} speed={speed} color={pal.primary} />
          <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.6 * speed} />
        </Canvas>

        <div className="pointer-events-none absolute inset-x-4 top-4 flex items-center justify-between gap-2">
          <span className="glass-panel whitespace-nowrap rounded-full px-3 py-1 font-mono text-[11px] text-[var(--fg-muted)]">
            SYSTEM CORE<span className="hidden sm:inline"> · DRAG TO ORBIT</span>
          </span>
          <div className="pointer-events-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={randomize}
              className="glass-panel rounded-full px-2.5 py-1 font-mono text-[10px] text-[var(--fg)] hover:border-[var(--accent)] cursor-pointer"
            >
              RANDOMIZE
            </button>
            <button
              type="button"
              onClick={reset}
              className="glass-panel rounded-full px-2.5 py-1 font-mono text-[10px] text-[var(--fg-muted)] hover:text-[var(--fg)] cursor-pointer"
            >
              RESET
            </button>
          </div>
        </div>
      </div>

      {/* Live Sculpture Controls Deck */}
      <div className="grid grid-cols-2 gap-3 border-t border-[var(--border)] bg-[var(--bg)]/85 p-3.5 font-mono text-[10px] sm:grid-cols-4">
        <label className="flex flex-col gap-1 text-[var(--fg-muted)]">
          <span>SCALE ({scale.toFixed(2)})</span>
          <input
            type="range"
            min="0.65"
            max="1.35"
            step="0.05"
            value={scale}
            onChange={(e) => setScale(parseFloat(e.target.value))}
            className="accent-[var(--accent)] cursor-pointer"
          />
        </label>
        <label className="flex flex-col gap-1 text-[var(--fg-muted)]">
          <span>SPIN ({speed.toFixed(1)}×)</span>
          <input
            type="range"
            min="0"
            max="2.5"
            step="0.1"
            value={speed}
            onChange={(e) => setSpeed(parseFloat(e.target.value))}
            className="accent-[var(--accent)] cursor-pointer"
          />
        </label>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setWireframe((w) => !w)}
            className={`flex-1 rounded-lg border px-2 py-1.5 cursor-pointer ${
              wireframe ? "border-[var(--accent)] text-[var(--accent)]" : "border-[var(--border)] text-[var(--fg-muted)]"
            }`}
          >
            WIRE
          </button>
          <button
            type="button"
            onClick={() => setRings((r) => !r)}
            className={`flex-1 rounded-lg border px-2 py-1.5 cursor-pointer ${
              rings ? "border-[var(--accent)] text-[var(--accent)]" : "border-[var(--border)] text-[var(--fg-muted)]"
            }`}
          >
            RINGS
          </button>
        </div>
        <div className="flex items-center gap-1.5">
          {(["circuit", "ember", "acid"] as PaletteKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setPalette(key)}
              aria-label={`Palette ${key}`}
              className={`h-6 flex-1 rounded-md border cursor-pointer ${
                palette === key ? "border-white" : "border-[var(--border)] opacity-70"
              }`}
              style={{
                background: `linear-gradient(120deg, ${PALETTES[key].primary}, ${PALETTES[key].secondary})`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
