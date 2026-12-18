import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useWorldOptions } from "./WorldOptions";

export function NatureDetails() {
  const {options}=useWorldOptions();
  const stones=useRef<THREE.InstancedMesh>(null);
  const bushes=useRef<THREE.InstancedMesh>(null);
  const leaves=useRef<THREE.InstancedMesh>(null);
  const dummy=useMemo(()=>new THREE.Object3D(),[]);
  const count=options.quality==="low"?24:64;
  useLayoutEffect(()=>{
    for(let i=0;i<count;i++){
      const side=i%2?1:-1, x=side*(35.4+(i%3)*.7),z=(i*13%64)-32;
      dummy.position.set(x,.15,z);dummy.rotation.set(i*.4,i*2.4,.15);
      dummy.scale.set(.25+i%3*.16,.21+i%4*.08,.35);
      dummy.updateMatrix();stones.current?.setMatrixAt(i,dummy.matrix);
      dummy.position.set(x+side*.45,.39,z+.65);dummy.scale.set(.7,.48,.62);dummy.updateMatrix();
      bushes.current?.setMatrixAt(i,dummy.matrix);
    }
    for(const mesh of [stones.current,bushes.current]){
      if(mesh){mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();}
    }
  },[count,dummy]);
  useFrame(({clock})=>{
    if(!leaves.current)return;
    for(let i=0;i<24;i++){
      const t=(clock.elapsedTime*.35+i*.27)%4;
      dummy.position.set((i%2?1:-1)*32+Math.sin(t+i)*2,4-t,(i*11%60)-30+Math.sin(t*.7+i));
      dummy.rotation.set(t*2+i,t*3,t+i);dummy.scale.set(.09,.15,.09);dummy.updateMatrix();
      leaves.current.setMatrixAt(i,dummy.matrix);
    }
    leaves.current.instanceMatrix.needsUpdate=true;
  });
  return <>
    <instancedMesh ref={stones} args={[undefined,undefined,count]} receiveShadow castShadow>
      <icosahedronGeometry args={[1,1]}/><meshStandardMaterial color="#77746a" roughness={.98}/>
    </instancedMesh>
    <instancedMesh ref={bushes} args={[undefined,undefined,count]} receiveShadow>
      <icosahedronGeometry args={[1,2]}/><meshStandardMaterial color="#485e36" roughness={.98}/>
    </instancedMesh>
    <instancedMesh ref={leaves} args={[undefined,undefined,24]} frustumCulled={false}>
      <planeGeometry/><meshStandardMaterial color="#bd893b" side={THREE.DoubleSide} roughness={.9}/>
    </instancedMesh>
  </>;
}
