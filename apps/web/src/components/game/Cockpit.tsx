import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useWorldOptions } from "./WorldOptions";

export function Cockpit() {
  const {options,motion}=useWorldOptions();
  const group=useRef<THREE.Group>(null);
  const wheel=useRef<THREE.Group>(null);
  const {camera}=useThree();
  useFrame(()=>{
    if(group.current){group.current.position.copy(camera.position);group.current.quaternion.copy(camera.quaternion);}
    if(wheel.current)wheel.current.rotation.z=-motion.current.steer*2.3;
  });
  if(options.view!=="cockpit")return null;
  return <group ref={group}>
    <mesh position={[0,-.49,-.72]}><boxGeometry args={[1.6,.24,.42]}/><meshStandardMaterial color="#292c2c" roughness={.9}/></mesh>
    <mesh position={[.26,-.34,-.69]} rotation={[-.18,0,0]}><boxGeometry args={[.28,.16,.02]}/><meshStandardMaterial color="#152c37" emissive="#78b6cc" emissiveIntensity={.25}/></mesh>
    <group ref={wheel} position={[-.27,-.33,-.52]} rotation={[-.25,0,0]}>
      <mesh><torusGeometry args={[.18,.018,8,32]}/><meshStandardMaterial color="#191c1d" roughness={.8}/></mesh>
      {[0,1,2].map(i=><mesh key={i} rotation={[0,0,i*Math.PI*2/3]} position={[0,0,0]}>
        <boxGeometry args={[.018,.34,.02]}/><meshStandardMaterial color="#626b70" metalness={.65}/>
      </mesh>)}
      <mesh><circleGeometry args={[.055,16]}/><meshStandardMaterial color="#24292b"/></mesh>
    </group>
    {[-1,1].map(side=><mesh key={side} position={[side*.7,-.13,-.66]} rotation={[0,0,side*.28]}>
      <boxGeometry args={[.04,.86,.045]}/><meshStandardMaterial color="#33393b"/>
    </mesh>)}
  </group>;
}
