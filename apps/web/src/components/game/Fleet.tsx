import { useMemo, useEffect } from "react";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { Coupe } from "./Coupe";
import { useWorldOptions, type CarKind } from "./WorldOptions";

// Cross sections run from the rear window to the base of the windshield.
function Cabin({kind,paint}:{kind:CarKind;paint:string}) {
  const glass=useMemo(()=>{
    const sections=kind==="sedan"
      ? [[-1.52,.94,.79],[-.79,1.41,.67],[-.55,1.46,.65],[.32,1.45,.65],[1.14,.94,.8]]
      : kind==="pickup"
      ? [[-.88,.94,.81],[-.79,1.65,.74],[-.66,1.69,.73],[.65,1.69,.73],[1.2,.94,.8]]
      : [[-1.99,.94,.8],[-1.79,1.62,.74],[-1.58,1.69,.73],[.58,1.69,.73],[1.28,.94,.81]];
    const vertices:number[]=[],faces:number[]=[];
    sections.forEach(([z,y,w],i)=>{
      const ring=[[-.84,.86],[-w,y-.055],[-w+.06,y],[w-.06,y],[w,y-.055],[.84,.86]];
      ring.forEach(([x,h],j)=>{
        vertices.push(x,h,z);
        const n=i*6+j;
        if(i&&j)faces.push(n-7,n-1,n,n-7,n,n-6);
      });
    });
    const g=new THREE.BufferGeometry();
    g.setAttribute("position",new THREE.Float32BufferAttribute(vertices,3));
    g.setIndex(faces);g.computeVertexNormals();return g;
  },[kind]);
  useEffect(()=>()=>glass.dispose(),[glass]);
  const sedan=kind==="sedan", pickup=kind==="pickup";
  return <>
    <mesh geometry={glass} castShadow>
      <meshPhysicalMaterial color="#19303c" metalness={.5} roughness={.13} clearcoat={1} side={THREE.DoubleSide}/>
    </mesh>
    <RoundedBox args={[sedan?1.31:1.48,.085,sedan?1.09:pickup?1.42:2.33]}
      position={[0,sedan?1.47:1.71,sedan?-.19:pickup?0:-.54]} radius={.04} smoothness={2} castShadow>
      <meshPhysicalMaterial color={paint} metalness={.54} roughness={.24} clearcoat={1}/>
    </RoundedBox>
    {[-1,1].map(side=><group key={side}>
      <mesh position={[side*(sedan?.76:.79),sedan?1.15:1.29,-.19]} rotation={[0,0,side*(sedan?.32:.13)]}>
        <boxGeometry args={[.045,sedan?.58:.8,.09]}/><meshStandardMaterial color="#131a20"/>
      </mesh>
      <mesh position={[side*.886,.89,-.17]}>
        <boxGeometry args={[.028,.035,3.35]}/><meshStandardMaterial color="#b3bec3" metalness={.83} roughness={.24}/>
      </mesh>
      <mesh position={[side*.91,.36,0]}>
        <boxGeometry args={[.07,.12,1.94]}/><meshStandardMaterial color="#222931"/>
      </mesh>
    </group>)}
    {kind==="suv"&&<mesh position={[0,1.68,-1.77]}><boxGeometry args={[1.56,.06,.36]}/><meshStandardMaterial color={paint}/></mesh>}
    {pickup&&<mesh position={[0,1.13,-2.09]}><boxGeometry args={[1.78,.35,.14]}/><meshStandardMaterial color={paint} metalness={.53}/></mesh>}
  </>;
}

export function Fleet({kind,color}:{kind:CarKind;color?:string}) {
  const {options}=useWorldOptions();
  const headlights=useMemo(()=>new THREE.Object3D(),[]);
  const tall=kind==="suv"||kind==="pickup";
  const paint=options.paints[kind]||color||({coupe:"#ce421d",sedan:"#627d8c",suv:"#555d47",pickup:"#bdac8b"}[kind]);
  return <group>
    {kind!=="coupe"&&<mesh rotation={[-Math.PI/2,0,0]} scale={[1.2,2.37,1]} position={[0,.012,0]}>
      <circleGeometry args={[1,24]}/><meshBasicMaterial color="#100f11" transparent opacity={.36} depthWrite={false}/>
    </mesh>}
    {kind==="coupe"?<Coupe paint={paint}/>:<>
      <group name="suspension">
        <RoundedBox args={[1.85,.57,4.35]} position={[0,.65,0]} radius={.16} castShadow>
          <meshPhysicalMaterial color={paint} metalness={.6} roughness={.26} clearcoat={1}/>
        </RoundedBox>
        <Cabin kind={kind} paint={paint}/>
        <mesh position={[0,.41,-2.166]}><boxGeometry args={[1.68,.16,.08]}/><meshStandardMaterial color="#252b31"/></mesh>
        <mesh position={[0,.58,-2.19]}><boxGeometry args={[.48,.135,.028]}/><meshStandardMaterial color="#e3dcc6"/></mesh>
        <mesh position={[0,.76,-2.19]}><boxGeometry args={[1.33,.032,.027]}/><meshStandardMaterial name="brake" emissive="#f81220" color="#660a11"/></mesh>
        {[-1,1].map(side=><group key={side}>
          <mesh position={[side*.57,.354,-2.22]} rotation={[Math.PI/2,0,0]}>
            <torusGeometry args={[.066,.013,6,18]}/><meshStandardMaterial color="#afb5b9" metalness={.78}/>
          </mesh>
          <RoundedBox args={[.23,.12,.30]} position={[side*1.01,1.08,.83]} radius={.045}>
            <meshStandardMaterial color={paint} metalness={.6}/>
          </RoundedBox>
          <mesh position={[side*.66,.71,2.18]}><boxGeometry args={[.46,.13,.025]}/><meshBasicMaterial color="#fff1cc"/></mesh>
          <mesh position={[side*.72,.7,-2.18]}><boxGeometry args={[.24,.20,.025]}/><meshStandardMaterial name="brake" color="#641321" emissive="#f81220" emissiveIntensity={1.3}/></mesh>
          {[-.5,.42].map(z=><mesh key={z} position={[side*.94,.81,z]}><boxGeometry args={[.025,.035,.2]}/><meshStandardMaterial color="#afb8ba" metalness={.8}/></mesh>)}
        </group>)}
        <mesh position={[0,.48,2.17]}><boxGeometry args={[1.14,.25,.04]}/><meshStandardMaterial color="#161a1d" metalness={.7}/></mesh>
        {Array.from({length:9},(_,i)=><mesh key={i} position={[(i-4)*.115,.48,2.2]}>
          <boxGeometry args={[.026,.23,.018]}/><meshStandardMaterial color="#8a9499" metalness={.8}/>
        </mesh>)}
        {kind==="pickup"&&<group position={[0,1,-1.48]}>
          <mesh><boxGeometry args={[1.58,.08,1.1]}/><meshStandardMaterial color="#252b2b" roughness={.8}/></mesh>
          {[-1,1].map(side=><mesh key={side} position={[side*.86,.13,0]}><boxGeometry args={[.15,.35,1.25]}/><meshStandardMaterial color={paint}/></mesh>)}
        </group>}
        {kind==="suv"&&[-1,1].map(side=><mesh key={side} position={[side*.62,1.78,-.54]}>
          <boxGeometry args={[.07,.08,2.1]}/><meshStandardMaterial color="#242a2c"/>
        </mesh>)}
        {/* Visible seats and dashboard for the close camera. */}
        {[-1,1].map(side=><RoundedBox key={side} args={[.53,.62,.3]} position={[side*.42,1.02,-.27]} radius={.09}>
          <meshStandardMaterial color="#393431" roughness={.95}/>
        </RoundedBox>)}
        <mesh position={[0,1.04,.75]}><boxGeometry args={[1.4,.19,.35]}/><meshStandardMaterial color="#24282b"/></mesh>
      </group>
      {[-1,1].flatMap(side=>[-1,1].map(axle=><group key={side+":"+axle} position={[side*.93,.38,axle*1.38]} name={axle>0?"steering":"rear"}>
        <group name="wheel" rotation={[0,0,0]}>
          <mesh rotation={[0,0,Math.PI/2]} castShadow><cylinderGeometry args={[.38,.38,.25,32]}/><meshStandardMaterial color="#17191a" roughness={.92}/></mesh>
          <group position={[side*.14,0,0]} rotation={[0,Math.PI/2,0]}>
            <mesh><torusGeometry args={[.25,.025,8,32]}/><meshStandardMaterial color="#b2bcc0" metalness={.8} roughness={.23}/></mesh>
            {[0,1,2,3,4].map(i=><mesh key={i} rotation={[0,0,i*Math.PI/5]}><boxGeometry args={[.49,.035,.028]}/><meshStandardMaterial color="#919da3" metalness={.75}/></mesh>)}
          </group>
        </group>
      </group>))}
    </>}
    <primitive object={headlights} position={[0,.15,16]}/>
    {(options.quality==="high"?[-1,1]:[0]).map(side=><spotLight key={side} position={[side*.62,.58,1.9]} target={headlights}
      angle={.32} penumbra={.65} intensity={18} distance={26} color="#fff1d6"/>)}
  </group>;
}
