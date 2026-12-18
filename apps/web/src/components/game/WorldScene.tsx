"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { Surface } from "./Surface";
import { Canopy, useBranches } from "./Canopy";
import { Exhibits } from "./Exhibits";
import { Cockpit } from "./Cockpit";
import { NatureDetails } from "./NatureDetails";
import CityEdge from "./CityEdge";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Environment,
  Float,
  Lightformer,
  RoundedBox,
  Stars,
} from "@react-three/drei";
import { Fleet } from "./Fleet";
import { useWorldOptions } from "./WorldOptions";
import { TrafficRoad, StreetLife, Weather, ViewExtras } from "./WorldLife";
import { WorldAudio } from "./WorldAudio";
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
  onContextLost:()=>void;
  theme: "dark" | "light";
  cameraMode: "chase" | "top";
  advance: (delta: number) => Vehicle;
  activeZoneId: ZoneId | null;
  collectedIds: number[];
  onOpenZone: (zoneId: ZoneId) => void;
}

function GroundAndRoads({ theme }: { theme: "dark" | "light" }) {
  const isDark = theme === "dark";
  const roadSegments = useMemo(
    () => [
      {
        pos: [0, 0.025, 0] as [number, number, number],
        size: [4.6, 0.05, 61] as [number, number, number],
        rot: 0,
      },
      {
        pos: [0, 0.025, 0] as [number, number, number],
        size: [4.6, 0.05, 61] as [number, number, number],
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
        <Surface name="grass_path_2" u={29} v={29} color="#d2d2bd" />
      </mesh>
      {roadSegments.map((seg, idx) => {
        const [width,height,length] = seg.size;
        return <group key={idx} position={seg.pos} rotation={[0,seg.rot,0]}>
          <mesh receiveShadow>
            <boxGeometry args={seg.size} />
            <Surface name="asphalt_02" u={1} v={length/width} color="#bcbcc0" />
          </mesh>
          {[-1,1].map(side=><mesh key={side} position={[side*(width/2-.19),height/2+.002,0]}
            rotation={[-Math.PI/2,0,0]} receiveShadow>
            <planeGeometry args={[.075,length-.3]}/>
            <meshStandardMaterial color="#f5ecd5" transparent opacity={.68} roughness={.88} depthWrite={false}/>
          </mesh>)}
          {idx<2 && [-24,-20,-16,-12,-8,8,12,16,20,24].map(z=>
            <mesh key={z} position={[0,height/2+.003,z]} rotation={[-Math.PI/2,0,0]} receiveShadow>
              <planeGeometry args={[.095,1.85]}/>
              <meshStandardMaterial color="#efcf88" roughness={.9}/>
            </mesh>)}
        </group>;
      })}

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
          <group position={[0,3.6,0]} rotation={[0,Math.atan2(lz,lx),0]}>
            <mesh position={[0,0,0]}>
              <boxGeometry args={[.76,.14,.34]}/>
              <meshStandardMaterial color="#384147" metalness={.6}/>
            </mesh>
            <mesh position={[0,-.075,0]}>
              <boxGeometry args={[.66,.035,.28]}/>
              <meshStandardMaterial color="#fff1d8" emissive="#ffce87" emissiveIntensity={isDark?3:0}/>
            </mesh>
          </group>
        </group>
      ))}

      {/* Concrete perimeter */}
      {[
        [0, 0.175, -WORLD_BOUNDS, WORLD_BOUNDS * 2, 0.35, 0.35],
        [0, 0.175, WORLD_BOUNDS, WORLD_BOUNDS * 2, 0.35, 0.35],
        [-WORLD_BOUNDS, 0.175, 0, 0.35, 0.35, WORLD_BOUNDS * 2],
        [WORLD_BOUNDS, 0.175, 0, 0.35, 0.35, WORLD_BOUNDS * 2],
      ].map(([x, y, z, w, h, d], idx) => (
        <mesh key={idx} position={[x, y, z]}>
          <boxGeometry args={[w, h, d]} />
          <Surface name="concrete_wall_004" u={idx<2?24:1} v={1} />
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

function Horizon({ night }: { night: boolean }) {
  return (
    <mesh frustumCulled={false} renderOrder={-100}>
      <sphereGeometry args={[120, 32, 20]} />
      <shaderMaterial
        side={THREE.BackSide}
        depthWrite={false}
        uniforms={{ night: { value: night ? 1 : 0 } }}
        vertexShader={`
          varying vec3 direction;
          void main() {
            direction = position;
            gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
          }
        `}
        fragmentShader={`
          varying vec3 direction;
          uniform float night;
          void main() {
            vec3 ray = normalize(direction);
            float height = max(ray.y, 0.0);
            vec3 horizon = mix(vec3(.91,.77,.62), vec3(.053,.062,.17), night);
            vec3 zenith = mix(vec3(.055,.31,.70), vec3(.001,.003,.017), night);
            vec3 sky = mix(horizon, zenith, 1.0-exp(-height*3.8));
            vec3 source = normalize(vec3(.74,.32,.55));
            float d = length(ray-source);
            vec3 glow = mix(vec3(1.,.58,.22), vec3(.28,.55,1.), night);
            sky += glow * (.32*exp(-6.*d)+.55*exp(-26.*d));
            sky += mix(vec3(3.,2.6,1.8),vec3(.8,.94,1.),night)
                 * (1.-smoothstep(.039,.042,d));
            gl_FragColor = vec4(sky, 1.);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `}
      />
    </mesh>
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
          r = 78 + (i % 4) * 2,
          h = 14 + ((i * 7) % 22);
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
  const {options}=useWorldOptions();
  const branches = useBranches();
  const trees = useMemo(
    () => [
      [-35, -28],
      [-28, -8],
      [-35, 10],
      [-35, 28],
      [35, -28],
      [28, -8],
      [35, 10],
      [35, 28],
      [-8, -12],
      [8, -12],
      [-9, 12],
      [9, 12],
      [-16, -6],
      [16, -6],
      [-16, 6],
      [16, 6],
      [-12, -26],
      [12, -26],
      [-14, 26],
      [14, 26],
    ],
    [],
  );

  return (
    <group>
      {trees.slice(0,options.quality==="high"?20:options.quality==="low"?6:12).map(([x, z], i) => (
        <group key={i} position={[x, 0, z]} scale={.84+(i%5)*.09} userData={{ sightRadius: 1.8 }}>
          <mesh position={[0, 0.85, 0]} castShadow>
            <cylinderGeometry args={[0.18, 0.32, 1.7, 10]} />
            <meshStandardMaterial color="#4a3728" roughness={0.9} />
          </mesh>
          <Canopy map={branches} index={i}/>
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
  const {options,motion} = useWorldOptions();
  const roverRef = useRef<THREE.Group>(null);
  const crateRefs = useRef<(THREE.Mesh | null)[]>([]);
  const { camera, scene } = useThree();
  const occluders=useRef<THREE.Object3D[]>([]);
  React.useLayoutEffect(()=>{
    const items:THREE.Object3D[]=[];
    scene.traverse(o=>{if(o.userData.sightRadius)items.push(o);});
    occluders.current=items;
  },[scene,options.quality]);
  const camPos=useMemo(()=>new THREE.Vector3(),[]);
  const aim=useMemo(()=>new THREE.Vector3(),[]);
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
          part.rotation.z = THREE.MathUtils.damp(part.rotation.z, -s.steer * s.speed * 0.009, 9, dt);
          const pitch = s.braking ? .036 * Math.min(1, Math.abs(s.speed)/3) : s.boost ? -.024 : 0;
          part.rotation.x = THREE.MathUtils.damp(part.rotation.x, pitch, 11, dt);
          part.position.y = Math.sin(s.spin * .62) * Math.min(.009, Math.abs(s.speed)*.001);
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
    if(options.view === "photo") return;
    // Camera follow
    const orbit = s.rot + 0.48 * Math.max(0, 1 - Math.abs(s.speed) / 7);
    const desiredCamPos =
      cameraMode === "top"
        ? camPos.set(s.x, 32, s.z + 12)
        : camPos.set(
            s.x - Math.sin(orbit) * 8.3,
            4.2,
            s.z - Math.cos(orbit) * 8.3,
          );
    const lookTarget = aim.set(
      s.x + Math.sin(s.rot) * 1.35,
      1.1,
      s.z + Math.cos(s.rot) * 1.35,
    );

    if(options.view==="cockpit"||options.view==="hood"){
      const cockpit=options.view==="cockpit";
      const height=cockpit?(options.car==="suv"||options.car==="pickup"?1.53:1.29):.96;
      const forward=cockpit?.65:1.62;
      desiredCamPos.set(s.x+Math.sin(s.rot)*forward,height,s.z+Math.cos(s.rot)*forward);
      lookTarget.set(s.x+Math.sin(s.rot)*20,height-.14,s.z+Math.cos(s.rot)*20);
      camera.position.copy(desiredCamPos);
    } else {
      desiredCamPos.y+=Math.sin(s.spin*2)*motion.current.impact*.18;
      camera.position.lerp(desiredCamPos, 1 - Math.pow(0.008, dt));
    }
    camera.lookAt(lookTarget);

    // Hide only props between the lens and the coupe, including during turns.
    const dx = camera.position.x - s.x;
    const dz = camera.position.z - s.z;
    const d2 = Math.max(0.001, dx * dx + dz * dz);
    occluders.current.forEach((object) => {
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
        <Fleet kind={options.car}/>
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
  onContextLost,
  theme,
  cameraMode,
  advance,
  activeZoneId,
  collectedIds,
  onOpenZone,
}: WorldSceneProps) {
  const {options}=useWorldOptions();
  const [hour,setHour]=React.useState(theme==="dark"?22:15);
  React.useEffect(()=>{
    if(options.time!=="cycle")return;
    const timer=window.setInterval(()=>setHour(h=>(h+.04)%24),1000);
    return ()=>window.clearInterval(timer);
  },[options.time]);
  const isDark=options.time==="night" || options.time==="theme"&&theme==="dark" || options.time==="cycle"&&(hour<6||hour>18);
  const sunAngle=(hour-6)/12*Math.PI;
  const stoneTex = useMemo(() => createStoneTexture(), []);
  return (
    <>
    <WorldAudio/>
    <Canvas
      onCreated={({gl})=>gl.domElement?.addEventListener("webglcontextlost",onContextLost,{once:true})}
      shadows={options.quality==="high"}
      dpr={options.quality==="high"?[1,1.5]:.85}
      gl={{
        antialias: options.quality==="high",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.02,
      }}
      camera={{ position: [0, 7, 14], fov: 50, near: 0.1, far: 180 }}
      className="h-full w-full"
    >
      <color attach="background" args={[isDark ? "#040814" : "#a0d4f7"]} />
      <Horizon night={isDark} />
      <fog attach="fog" args={[isDark ? "#41466f" : "#f5e3cf", 36, 94]} />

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
        position={options.time==="cycle"?[Math.cos(sunAngle)*40,Math.max(4,Math.sin(sunAngle)*40),20]:[26,38,20]}
        intensity={isDark ? .45 : options.time==="cycle"?.3+Math.max(0,Math.sin(sunAngle))*1.8:2.1}
        color={isDark ? "#c8deff" : "#ffe2bc"}
        shadow-normalBias={0.035}
        shadow-bias={-0.00015}
        castShadow
        shadow-mapSize={[1024,1024]}
        shadow-camera-left={-42}
        shadow-camera-right={42}
        shadow-camera-top={42}
        shadow-camera-bottom={-42}
      />


      {isDark && (
        <Stars
          radius={70}
          depth={30}
          count={450}
          factor={3}
          fade
          speed={0.5}
        />
      )}
      <TrafficRoad/>
      <GroundAndRoads theme={isDark?"dark":"light"} />
      {options.quality!=="low"&&<StreetLife/>}
      {options.quality==="high"&&<Exhibits select={onOpenZone}/>}
      <Weather night={isDark}/>
      <ViewExtras/>
      <Cockpit/>
      {options.quality==="high"&&<Skyline night={isDark} />}
      {options.quality!=="low"&&<CityEdge night={isDark} />}
      <SceneryTrees />
      {options.quality==="high"&&<NatureDetails/>}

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
    </>
  );
}
