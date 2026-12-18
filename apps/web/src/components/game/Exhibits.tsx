import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";
import { WORLD_ZONES, type ZoneId } from "./worldConfig";

function Entrance({index,select}:{index:number;select:(id:ZoneId)=>void}) {
  const zone=WORLD_ZONES[index];
  const doors=useRef<THREE.Group>(null);
  useFrame(({camera},dt)=>{
    if(!doors.current)return;
    const near=Math.hypot(camera.position.x-zone.position[0],camera.position.z-zone.position[2]-2.5)<8;
    doors.current.children.forEach((door,i)=>{door.position.x=THREE.MathUtils.damp(door.position.x,(i?1:-1)*(near?1.18:.46),5,dt);});
  });
  return <group position={[zone.position[0],.17,zone.position[2]+2.6]} userData={{sightRadius:2.1}}>
    <mesh position={[0,2.7,0]} castShadow><boxGeometry args={[4.4,.24,3]}/><meshStandardMaterial color="#b9b1a2" roughness={.85}/></mesh>
    {[-1,1].map(side=><mesh key={side} position={[side*1.97,1.3,0]} castShadow><boxGeometry args={[.19,2.6,2.7]}/><meshStandardMaterial color="#535e60" metalness={.6}/></mesh>)}
    <mesh position={[0,.04,0]} receiveShadow><boxGeometry args={[4.2,.08,2.8]}/><meshStandardMaterial color="#a9a49a" roughness={.85}/></mesh>
    <mesh position={[0,1.3,-1.25]}><boxGeometry args={[3.8,2.6,.1]}/><meshStandardMaterial color="#494b47"/></mesh>
    <mesh position={[0,.65,-.6]}><boxGeometry args={[1.6,1.3,.6]}/><meshStandardMaterial color="#8b7056" roughness={.8}/></mesh>
    <mesh position={[0,1.5,-.63]} rotation={[-.15,0,0]}><boxGeometry args={[.85,.48,.05]}/><meshStandardMaterial color="#15282e" emissive={zone.color} emissiveIntensity={.16}/></mesh>
    <group ref={doors}>{[-1,1].map(side=><mesh key={side} position={[side*.46,1.15,1.38]}
      onClick={e=>{e.stopPropagation();select(zone.id);}}>
      <boxGeometry args={[.87,2.3,.045]}/><meshPhysicalMaterial color="#a2b9bd" roughness={.12} transparent opacity={.24} metalness={.2}/>
    </mesh>)}</group>
    <Text position={[0,2.38,1.53]} fontSize={.19} maxWidth={3.7} color="#f4ead7"
      onClick={e=>{e.stopPropagation();select(zone.id);}}>{zone.title}</Text>
    <Text position={[0,.25,1.55]} fontSize={.105} color="#d0c9b9">ENTER EXHIBIT · CLICK / E</Text>
  </group>;
}
export function Exhibits({select}:{select:(id:ZoneId)=>void}) {
  return <>{WORLD_ZONES.map((z,i)=><Entrance key={z.id} index={i} select={select}/>)}</>;
}
