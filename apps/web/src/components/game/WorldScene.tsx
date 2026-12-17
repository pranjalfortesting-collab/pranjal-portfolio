"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Environment,
  Float,
  Lightformer,
  RoundedBox,
  Sparkles,
  Stars,
} from "@react-three/drei";
import { Coupe } from "./Coupe";
import type { Vehicle } from "./driving";
import * as THREE from "three";
import {
  COLLECTIBLE_CORES,
  INITIAL_CRATES,
  WORLD_BOUNDS,
  WORLD_ZONES,
  type WorldZone,
  type ZoneId,
} from "./worldConfig";
import {
  createGroundTexture,
  createRoadTexture,
  createStoneTexture,
} from "./worldTextures";

export interface RoverControlsInput {
  forward: number; // -1..1
  turn: number; // -1..1
  boost: boolean;
}

export interface WorldTelemetry {
  x: number;
  z: number;
  rotation: number;
  speed: number;
  activeZone: WorldZone | null;
}

export interface AutopilotTarget {
  x: number;
  z: number;
  zoneId: ZoneId;
}

interface WorldSceneProps {
  theme: "dark" | "light";
  cameraMode: "chase" | "top";
  advance: (delta: number) => Vehicle;
  activeZoneId: ZoneId | null;
  collectedIds: number[];
  onOpenZone: (zoneId: ZoneId) => void;
}

function GroundAndRoads({ theme }: { theme: "dark" | "light" }) {
  const isDark = theme === "dark";
  const groundTex = useMemo(() => createGroundTexture(isDark), [isDark]);
  const roadTex = useMemo(() => createRoadTexture(), []);

  const roadSegments = useMemo(
    () => [
      {
        pos: [0, 0.025, 0] as [number, number, number],
        size: [4.6, 0.05, 56] as [number, number, number],
        rot: 0,
      },
      {
        pos: [0, 0.027, 0] as [number, number, number],
        size: [4.6, 0.05, 56] as [number, number, number],
        rot: Math.PI / 2,
      },
      {
        pos: [-9.5, 0.022, -8] as [number, number, number],
        size: [3.6, 0.045, 27] as [number, number, number],
        rot: -Math.PI / 3.6,
      },
      {
        pos: [9.5, 0.022, -8] as [number, number, number],
        size: [3.6, 0.045, 27] as [number, number, number],
        rot: Math.PI / 3.6,
      },
      {
        pos: [-9.5, 0.022, 8] as [number, number, number],
        size: [3.6, 0.045, 27] as [number, number, number],
        rot: Math.PI / 3.6,
      },
      {
        pos: [9.5, 0.022, 8] as [number, number, number],
        size: [3.6, 0.045, 27] as [number, number, number],
        rot: -Math.PI / 3.6,
      },
    ],
    [],
  );

  const lamps = useMemo(
    () => [
      [-3.2, -10],
      [3.2, -10],
      [-3.2, 10],
      [3.2, 10],
      [-12, -3.2],
      [12, -3.2],
      [-12, 3.2],
      [12, 3.2],
      [-3.2, 20],
      [3.2, 20],
    ],
    [],
  );

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[140, 140]} />
        <meshStandardMaterial
          map={groundTex.map}
          bumpMap={groundTex.bumpMap}
          bumpScale={0.18}
          roughness={0.85}
          metalness={0.12}
        />
      </mesh>

      {roadSegments.map((seg, idx) => (
        <mesh
          key={idx}
          position={seg.pos}
          rotation={[0, seg.rot, 0]}
          receiveShadow
        >
          <boxGeometry args={seg.size} />
          <meshStandardMaterial
            map={roadTex.map}
            bumpMap={roadTex.bumpMap}
            bumpScale={0.08}
            roughness={0.62}
            metalness={0.22}
          />
        </mesh>
      ))}

      {/* Roadway streetlights */}
      {lamps.map(([lx, lz], i) => (
        <group key={i} position={[lx, 0, lz]} userData={{ sightRadius: 0.5 }}>
          <mesh position={[0, 1.8, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.11, 3.6, 10]} />
            <meshStandardMaterial
              color="#334155"
              metalness={0.8}
              roughness={0.3}
            />
          </mesh>
          <mesh position={[0, 3.65, 0]}>
            <sphereGeometry args={[0.22, 16, 16]} />
            <meshStandardMaterial
              color="#e0f2fe"
              emissive="#7dd3fc"
              emissiveIntensity={2.2}
            />
          </mesh>
        </group>
      ))}

      {/* World perimeter energy barrier */}
      {[
        [0, 0.45, -WORLD_BOUNDS, WORLD_BOUNDS * 2, 0.35, 0.35],
        [0, 0.45, WORLD_BOUNDS, WORLD_BOUNDS * 2, 0.35, 0.35],
        [-WORLD_BOUNDS, 0.45, 0, 0.35, 0.35, WORLD_BOUNDS * 2],
        [WORLD_BOUNDS, 0.45, 0, 0.35, 0.35, WORLD_BOUNDS * 2],
      ].map(([x, y, z, w, h, d], idx) => (
        <mesh key={idx} position={[x, y, z]}>
          <boxGeometry args={[w, h, d]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#0ea5e9"
            emissiveIntensity={0.85}
            metalness={0.7}
            roughness={0.2}
            transparent
            opacity={0.55}
          />
        </mesh>
      ))}
    </group>
  );
}

function ZoneLandmark({
  zone,
  isActive,
  stoneTex,
  onSelect,
}: {
  zone: WorldZone;
  isActive: boolean;
  stoneTex: THREE.CanvasTexture;
  onSelect: (id: ZoneId) => void;
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  const crystalRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * (isActive ? 1.4 : 0.45);
    }
    if (crystalRef.current) {
      crystalRef.current.rotation.y += delta * 0.7;
    }
  });

  return (
    <group position={zone.position}>
      {/* Raised architectural stone platform */}
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <cylinderGeometry args={[zone.radius - 0.3, zone.radius, 0.16, 48]} />
        <meshStandardMaterial
          map={stoneTex}
          roughness={0.55}
          metalness={0.35}
        />
      </mesh>

      {/* Glowing outer ring */}
      <mesh
        ref={ringRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.17, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(zone.id);
        }}
      >
        <ringGeometry args={[zone.radius - 0.55, zone.radius - 0.25, 48]} />
        <meshStandardMaterial
          color={zone.color}
          emissive={zone.color}
          emissiveIntensity={isActive ? 1.8 : 0.85}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Distinct realistic 3D architecture per zone */}
      <group userData={{ sightRadius: 1.9 }}>
        <Float speed={1.8} rotationIntensity={0.18} floatIntensity={0.32}>
          {zone.id === "plaza" && (
            <group position={[0, 2.3, 0]} onClick={() => onSelect(zone.id)}>
              <mesh ref={crystalRef} castShadow>
                <octahedronGeometry args={[1.15, 0]} />
                <meshPhysicalMaterial
                  color={zone.color}
                  emissive={zone.color}
                  emissiveIntensity={0.45}
                  metalness={0.2}
                  roughness={0.08}
                  clearcoat={1}
                  opacity={0.9}
                  transparent
                />
              </mesh>
              <mesh rotation={[Math.PI / 2.4, 0.2, 0]}>
                <torusGeometry args={[1.7, 0.06, 12, 48]} />
                <meshStandardMaterial
                  color="#e0f2fe"
                  emissive={zone.color}
                  emissiveIntensity={1.2}
                />
              </mesh>
            </group>
          )}

          {zone.id === "projects" && (
            <group position={[0, 0, -2]} onClick={() => onSelect(zone.id)}>
              {[-2.1, 0, 2.1].map((xOffset, idx) => (
                <group key={idx} position={[xOffset, 0, 0]}>
                  <RoundedBox
                    args={[1.25, 2.4 + idx * 0.65, 1.25]}
                    radius={0.08}
                    position={[0, 1.2 + idx * 0.32, 0]}
                    castShadow
                  >
                    <meshPhysicalMaterial
                      color="#1e293b"
                      map={stoneTex}
                      metalness={0.65}
                      roughness={0.25}
                      clearcoat={0.8}
                    />
                  </RoundedBox>
                  <mesh position={[0, 2.5 + idx * 0.65, 0]}>
                    <boxGeometry args={[1.05, 0.12, 1.05]} />
                    <meshStandardMaterial
                      color={zone.color}
                      emissive={zone.color}
                      emissiveIntensity={1.5}
                    />
                  </mesh>
                </group>
              ))}
            </group>
          )}

          {zone.id === "skills" && (
            <group position={[0, 2.2, -1.5]} onClick={() => onSelect(zone.id)}>
              <mesh ref={crystalRef} castShadow>
                <torusKnotGeometry args={[1.0, 0.26, 128, 20]} />
                <meshPhysicalMaterial
                  color={zone.color}
                  emissive={zone.color}
                  emissiveIntensity={0.45}
                  metalness={0.85}
                  roughness={0.15}
                  clearcoat={1}
                />
              </mesh>
            </group>
          )}

          {zone.id === "experience" && (
            <group position={[0, 0, -2]} onClick={() => onSelect(zone.id)}>
              <mesh position={[-1.4, 1.9, 0]} castShadow>
                <cylinderGeometry args={[0.72, 0.92, 3.8, 12]} />
                <meshStandardMaterial
                  map={stoneTex}
                  color="#cbd5e1"
                  metalness={0.45}
                  roughness={0.35}
                />
              </mesh>
              <mesh position={[-1.4, 3.85, 0]}>
                <cylinderGeometry args={[0.75, 0.75, 0.15, 12]} />
                <meshStandardMaterial
                  color={zone.color}
                  emissive={zone.color}
                  emissiveIntensity={1.5}
                />
              </mesh>
              <mesh position={[1.4, 2.5, 0]} castShadow>
                <cylinderGeometry args={[0.72, 0.92, 5.0, 12]} />
                <meshStandardMaterial
                  map={stoneTex}
                  color="#e2e8f0"
                  metalness={0.55}
                  roughness={0.28}
                />
              </mesh>
              <mesh position={[1.4, 5.05, 0]}>
                <cylinderGeometry args={[0.75, 0.75, 0.15, 12]} />
                <meshStandardMaterial
                  color={zone.color}
                  emissive={zone.color}
                  emissiveIntensity={1.8}
                />
              </mesh>
            </group>
          )}

          {zone.id === "ailab" && (
            <group position={[0, 2.3, -1.5]} onClick={() => onSelect(zone.id)}>
              <mesh ref={crystalRef} castShadow>
                <icosahedronGeometry args={[1.4, 1]} />
                <meshStandardMaterial
                  color={zone.color}
                  emissive={zone.color}
                  emissiveIntensity={0.8}
                  wireframe
                />
              </mesh>
              <mesh>
                <sphereGeometry args={[0.68, 32, 32]} />
                <meshPhysicalMaterial
                  color={zone.color}
                  emissive={zone.color}
                  emissiveIntensity={1.1}
                  roughness={0.1}
                  clearcoat={1}
                />
              </mesh>
            </group>
          )}

          {zone.id === "contact" && (
            <group position={[0, 2.2, 1.5]} onClick={() => onSelect(zone.id)}>
              <mesh ref={crystalRef} castShadow>
                <torusGeometry args={[1.35, 0.22, 24, 64]} />
                <meshPhysicalMaterial
                  color={zone.color}
                  emissive={zone.color}
                  emissiveIntensity={0.75}
                  metalness={0.9}
                  roughness={0.12}
                  clearcoat={1}
                />
              </mesh>
            </group>
          )}
        </Float>

        {!isActive && <ZoneSign zone={zone} onSelect={onSelect} />}
      </group>
    </group>
  );
}

function ZoneSign({
  zone,
  onSelect,
}: {
  zone: WorldZone;
  onSelect: (id: ZoneId) => void;
}) {
  const map = useMemo(() => {
    const label = document.createElement("canvas");
    label.width = 512;
    label.height = 104;
    const ctx = label.getContext("2d")!;
    ctx.fillStyle = "#101b2fee";
    ctx.beginPath();
    ctx.roundRect(0, 0, 512, 104, 24);
    ctx.fill();
    ctx.fillStyle = zone.color;
    ctx.beginPath();
    ctx.arc(36, 52, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "white";
    ctx.font = "bold 40px system-ui";
    ctx.fillText(zone.title, 68, 66, 416);
    const texture = new THREE.CanvasTexture(label);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, [zone]);
  useEffect(() => () => map.dispose(), [map]);
  return (
    <sprite
      position={[0, 5.6, 0]}
      scale={[5, 1, 1]}
      onClick={() => onSelect(zone.id)}
    >
      <spriteMaterial map={map} toneMapped={false} depthWrite={false} />
    </sprite>
  );
}

function Skyline({ night }: { night: boolean }) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 256;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = night ? "#19263f" : "#7694ab";
    ctx.fillRect(0, 0, 128, 256);
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 16; j++) {
        ctx.fillStyle = night
          ? (i * 3 + j * 7) % 11 < 3
            ? "#efbc75"
            : "#142033"
          : j % 4
            ? "#446883"
            : "#c6d6de";
        ctx.fillRect(i * 16 + 2, j * 16 + 2, 12, 10);
      }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [night]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <group>
      {Array.from({ length: 44 }, (_, i) => {
        const angle = (i * Math.PI) / 22,
          r = 48 + (i % 4) * 2,
          h = 5 + ((i * 7) % 15);
        return (
          <mesh
            key={i}
            position={[Math.cos(angle) * r, h / 2, Math.sin(angle) * r]}
            rotation={[0, -angle, 0]}
          >
            <boxGeometry args={[6, h, 6]} />
            <meshBasicMaterial map={texture} />
          </mesh>
        );
      })}
    </group>
  );
}

function SceneryTrees() {
  const trees = useMemo(
    () => [
      [-30, -28],
      [-28, -8],
      [-32, 10],
      [-29, 28],
      [30, -28],
      [28, -8],
      [32, 10],
      [29, 28],
      [-8, -12],
      [8, -12],
      [-9, 12],
      [9, 12],
      [-16, -6],
      [16, -6],
      [-16, 6],
      [16, 6],
      [-12, -30],
      [12, -30],
      [-14, 30],
      [14, 30],
    ],
    [],
  );

  return (
    <group>
      {trees.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]} userData={{ sightRadius: 1.35 }}>
          <mesh position={[0, 0.85, 0]} castShadow>
            <cylinderGeometry args={[0.18, 0.32, 1.7, 10]} />
            <meshStandardMaterial color="#4a3728" roughness={0.9} />
          </mesh>
          <mesh position={[0, 2.0, 0]} castShadow>
            <coneGeometry args={[1.35, 1.7, 10]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? "#15803d" : "#0f766e"}
              roughness={0.78}
            />
          </mesh>
          <mesh position={[0, 2.9, 0]} castShadow>
            <coneGeometry args={[1.05, 1.5, 10]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? "#16a34a" : "#14b8a6"}
              roughness={0.72}
            />
          </mesh>
          <mesh position={[0, 3.65, 0]} castShadow>
            <coneGeometry args={[0.68, 1.2, 10]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? "#22c55e" : "#2dd4bf"}
              roughness={0.68}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function GameLoop({
  cameraMode,
  advance,
  collectedIds,
}: Pick<WorldSceneProps, "cameraMode" | "advance" | "collectedIds">) {
  const roverRef = useRef<THREE.Group>(null);
  const crateRefs = useRef<(THREE.Mesh | null)[]>([]);
  const { camera, scene } = useThree();
  const point = useMemo(() => new THREE.Vector3(), []);
  useFrame((_, rawDelta) => {
    const dt = Math.min(0.08, rawDelta);
    const s = advance(dt);
    const car = roverRef.current;
    if (car) {
      const onPlatform = WORLD_ZONES.some(
        (zone) =>
          Math.hypot(s.x - zone.position[0], s.z - zone.position[2]) <
          zone.radius,
      );
      car.position.set(s.x, onPlatform ? 0.17 : 0.05, s.z);
      car.rotation.y = s.rot;
      car.traverse((part) => {
        if (part.name === "steering") part.rotation.y = s.steer;
        if (part.name === "wheel") part.rotation.x = s.spin;
        if (part.name === "suspension") {
          part.rotation.z = -s.steer * s.speed * 0.009;
          part.rotation.x = s.braking ? 0.025 : s.boost ? -0.02 : 0;
        }
        if (part instanceof THREE.Mesh && part.material.name === "brake")
          part.material.emissiveIntensity = s.braking ? 5 : 1.3;
      });
    }
    s.crates.forEach((c, i) => {
      const mesh = crateRefs.current[i];
      if (mesh) {
        mesh.position.set(c.x, 0.5, c.z);
        mesh.rotation.y = c.angle;
      }
    });
    // Camera follow
    const orbit = s.rot + 0.48 * Math.max(0, 1 - Math.abs(s.speed) / 7);
    const desiredCamPos =
      cameraMode === "top"
        ? new THREE.Vector3(s.x, 32, s.z + 12)
        : new THREE.Vector3(
            s.x - Math.sin(orbit) * 8.3,
            4.2,
            s.z - Math.cos(orbit) * 8.3,
          );
    const lookTarget = new THREE.Vector3(
      s.x + Math.sin(s.rot) * 1.35,
      1.1,
      s.z + Math.cos(s.rot) * 1.35,
    );

    camera.position.lerp(desiredCamPos, 1 - Math.pow(0.008, dt));
    camera.lookAt(lookTarget);

    // Hide only props between the lens and the coupe, including during turns.
    const dx = camera.position.x - s.x;
    const dz = camera.position.z - s.z;
    const d2 = Math.max(0.001, dx * dx + dz * dz);
    scene.traverse((object) => {
      const radius = object.userData.sightRadius;
      if (!radius) return;
      object.getWorldPosition(point);
      const x = point.x - s.x,
        z = point.z - s.z;
      const t = (x * dx + z * dz) / d2;
      object.visible =
        cameraMode === "top" ||
        t < 0 ||
        t > 1.1 ||
        Math.hypot(x - t * dx, z - t * dz) > radius + 1.1 * (1 - t);
    });
  });

  return (
    <>
      <group ref={roverRef}>
        <Coupe />
      </group>
      {/* Bumpable physics crates */}
      {INITIAL_CRATES.map((crate, i) => (
        <mesh
          key={crate.id}
          ref={(el) => {
            crateRefs.current[i] = el;
          }}
          position={crate.position}
          castShadow
        >
          <boxGeometry args={[0.95, 0.95, 0.95]} />
          <meshStandardMaterial
            color={crate.color}
            emissive={crate.color}
            emissiveIntensity={0.25}
            roughness={0.4}
            metalness={0.4}
          />
        </mesh>
      ))}

      {/* Collectible Energy Cores */}
      {COLLECTIBLE_CORES.map((core) => {
        if (collectedIds.includes(core.id)) return null;
        return (
          <Float
            key={core.id}
            speed={3}
            rotationIntensity={1.5}
            floatIntensity={0.6}
          >
            <mesh position={core.position}>
              <octahedronGeometry args={[0.48, 0]} />
              <meshStandardMaterial
                color="#fbbf24"
                emissive="#f59e0b"
                emissiveIntensity={1.4}
                metalness={0.8}
                roughness={0.1}
              />
            </mesh>
          </Float>
        );
      })}
    </>
  );
}

export function WorldScene({
  theme,
  cameraMode,
  advance,
  activeZoneId,
  collectedIds,
  onOpenZone,
}: WorldSceneProps) {
  const isDark = theme === "dark";
  const stoneTex = useMemo(() => createStoneTexture(), []);
  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.15,
      }}
      camera={{ position: [0, 7, 14], fov: 50, near: 0.1, far: 180 }}
      className="h-full w-full"
    >
      <color attach="background" args={[isDark ? "#040814" : "#a0d4f7"]} />
      <fog attach="fog" args={[isDark ? "#040814" : "#a0d4f7", 32, 84]} />

      {/* Procedural studio/sky Environment map for real-life PBR reflections */}
      <Environment resolution={64}>
        <group rotation={[-Math.PI / 3, 0, 1]}>
          <Lightformer
            form="rect"
            intensity={2.4}
            color="#e0f2fe"
            scale={[14, 5, 1]}
            position={[0, 10, -8]}
          />
          <Lightformer
            form="ring"
            intensity={1.6}
            color="#38bdf8"
            scale={10}
            position={[10, 6, 8]}
          />
          <Lightformer
            form="rect"
            intensity={1.2}
            color="#f472b6"
            scale={[10, 4, 1]}
            position={[-10, 4, -6]}
          />
        </group>
      </Environment>

      <hemisphereLight
        args={[
          isDark ? "#7dd3fc" : "#ffffff",
          isDark ? "#0f172a" : "#64748b",
          isDark ? 0.65 : 1.0,
        ]}
      />
      <directionalLight
        position={[26, 38, 20]}
        intensity={isDark ? 1.85 : 2.1}
        color={isDark ? "#f8fafc" : "#fffbeb"}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-42}
        shadow-camera-right={42}
        shadow-camera-top={42}
        shadow-camera-bottom={-42}
      />

      {isDark && (
        <Stars
          radius={70}
          depth={30}
          count={1800}
          factor={3}
          fade
          speed={0.5}
        />
      )}
      <Sparkles
        count={80}
        scale={[55, 8, 55]}
        size={2.2}
        speed={0.35}
        color="#38bdf8"
      />

      <GroundAndRoads theme={theme} />
      <Skyline night={isDark} />
      <SceneryTrees />

      {WORLD_ZONES.map((zone) => (
        <ZoneLandmark
          key={zone.id}
          zone={zone}
          stoneTex={stoneTex}
          isActive={activeZoneId === zone.id}
          onSelect={onOpenZone}
        />
      ))}

      <GameLoop
        cameraMode={cameraMode}
        advance={advance}
        collectedIds={collectedIds}
      />
    </Canvas>
  );
}
