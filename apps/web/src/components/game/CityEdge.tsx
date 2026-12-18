import { useWorldOptions } from "./WorldOptions";
import { useBranches } from "./Canopy";
import { Surface } from "./Surface";
import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

type Part = [number, number, number, number, number, number, string];

function Batch({ parts, foliage, lit = false }: {
  parts: Part[]; foliage?: THREE.Texture; lit?: boolean;
}) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const group = mesh.current!;
    const item = new THREE.Object3D();
    const color = new THREE.Color();
    parts.forEach(([x,y,z,w,h,d,tint], i) => {
      item.position.set(x,y,z);
      item.scale.set(w,h,d);
      item.rotation.y = foliage ? Math.floor(i/3)*1.31 + (i%3)*Math.PI/3 : 0;
      item.updateMatrix();
      group.setMatrixAt(i,item.matrix);
      group.setColorAt(i,color.set(tint));
    });
    group.instanceMatrix.needsUpdate = true;
    if (group.instanceColor) group.instanceColor.needsUpdate = true;
    group.computeBoundingSphere();
  }, [parts, foliage]);
  useFrame(({clock}) => {
    if (foliage && mesh.current) {
      mesh.current.position.x = .075 * Math.sin(clock.elapsedTime * 1.6);
      mesh.current.position.z = .045 * Math.sin(clock.elapsedTime * 2.1);
    }
  });
  return (
    <instancedMesh ref={mesh} args={[undefined,undefined,parts.length]}>
      {foliage ? <planeGeometry /> : <boxGeometry />}
      {lit ? <meshBasicMaterial /> : foliage ? <meshStandardMaterial map={foliage} alphaTest={.45} side={THREE.DoubleSide} roughness={.93} /> : <Surface name="concrete_wall_004" u={2} v={3}/>}
    </instancedMesh>
  );
}

export default function CityEdge({ night }: { night: boolean }) {
  const {options}=useWorldOptions();
  const quality=options.quality;
  const branches = useBranches();
  const train = useRef<THREE.Group>(null);
  const city = useMemo(() => {
    const solid: Part[] = [], lights: Part[] = [], leaves: Part[] = [];
    for (let side=0; side<4; side++) {
      const sign = side < 2 ? 1 : -1;
      function add(batch: Part[], x:number,y:number,z:number,w:number,h:number,d:number,color:string) {
        batch.push(side%2 ? [sign*z,y,x,d,h,w,color] : [x,y,sign*z,w,h,d,color]);
      }
      for (let i=0;i<10;i++) {
        if(quality==="low"&&i%2===0)continue;
        const x = i*9-40.5, seed = i*13 + side*7;
        const floors = 2 + seed%(quality==="high"?5:3), height = floors*2.85 + 1;
        const wall = ["#b0a595","#758e9e","#af7661","#66828b"][seed%4];
        add(solid,x,height/2,51,7.8,height,6,wall);
        add(solid,x,height+.16,51,8.1,.32,6.3,"#c7cbd0");
        add(solid,x-.75,height+.82,51,3,1.15,3,"#526476");
        add(solid,x,1,47.7,8,.22,1.4,"#34465a");
        add(lights,x,1.05,47.91,1.2,2.1,.1,night?"#c1a17a":"#34464c");
        // Awning, balcony rails, rooftop plant room and ventilation units.
        add(solid,x,2.3,47.3,2.2,.16,1.5,"#627163");
        for(let unit=0;unit<2;unit++){
          add(solid,x+unit*1.25-2,height+.45,52,1,.65,1.2,"#858c89");
          add(solid,x+unit*1.25-2,height+.8,52,.78,.06,.96,"#424d50");
        }
        if(quality==="high"&&seed%2===0)for(let floor=1;floor<floors;floor++){
          const y=1.4+floor*2.85;
          add(solid,x,y,47.2,3.9,.13,1.6,"#b7b1a6");
          add(solid,x,y+.85,46.5,3.9,.06,.05,"#41494b");
          for(let rail=0;rail<9;rail++)add(solid,x+(rail-4)*.45,y+.45,46.5,.035,.85,.035,"#515b60");
        }
        for(let f=0;f<floors;f++){
          const y = 2.35+f*2.85;
          for(let k=0;k<5;k++){
            const warm = (seed+f*17+k*7)%11 < 4;
            if(quality==="high")add(solid,x+(k-2)*1.45,y,47.97,1.32,1.82,.09,"#393f44");
            if(quality==="high")add(solid,x+(k-2)*1.45,y+.36,47.89,1.23,.055,.08,"#373f45");
            add(lights,x+(k-2)*1.45,y,47.96,1.18,1.65,.1,
              night ? (warm ? "#ffcf87" : "#243453") : (warm ? "#68808b" : "#344854"));
          }
          if(seed%3===0) add(solid,x,y-.94,47.72,7.9,.14,.76,"#dacbb9");
        }
      }
      for(let i=0;i<22;i+=quality==="high"?1:quality==="low"?4:2){
        const x = -37+i*3.5, z=40.8+1.1*Math.sin(i*7+side);
        const size = .8 + ((i*7+side)%9)*.06;
        add(solid,x,1.15*size,z,.36,2.3*size,.36,"#644538");
        for(let j=0;j<3;j++){
          const tint = (i+side)%7===0 ? "#efb87a" : "#e6edcb";
          add(leaves,x,3.15*size,z,4.25*size,4.6*size,4.25*size,tint);
        }
      }
    }
    // Elevated commuter line beyond the playable boundary.
    solid.push([0,4.4,-45,220,.42,2.6,"#637384"]);
    for(let x=-96;x<=96;x+=8) solid.push([x,2.1,-45,.72,4.2,1.2,"#667282"]);
    return {solid,lights,leaves};
  },[night,quality]);
  useFrame(({clock})=>{
    if(train.current) train.current.position.x = ((clock.elapsedTime*8+95)%220)-110;
  });
  return <>
    <Batch parts={city.solid}/>
    <Batch parts={city.lights} lit/>
    <Batch parts={city.leaves} foliage={branches}/>
    <group ref={train} position={[0,5.55,-45]}>
      {[-1,0,1].map(i=><group key={i} position={[i*6.3,0,0]}>
        <mesh><boxGeometry args={[6,1.8,1.9]}/><meshStandardMaterial color="#e6ebe9" metalness={.35}/></mesh>
        <mesh><boxGeometry args={[5.85,.71,1.93]}/><meshBasicMaterial color={night?"#ffe3ad":"#224158"}/></mesh>
        <mesh position={[0,-.55,0]}><boxGeometry args={[6,.22,1.94]}/><meshStandardMaterial color="#ed5125"/></mesh>
        {[-2,-1,0,1,2].map(k=><mesh key={k} position={[k,0,0]}>
          <boxGeometry args={[.09,.74,1.95]}/><meshStandardMaterial color="#49505c"/>
        </mesh>)}
      </group>)}
    </group>
  </>;
}
