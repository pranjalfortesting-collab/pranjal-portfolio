import { Surface } from "./Surface";
import { useEffect, useMemo, useRef, useState, type ComponentRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Text, PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { useWorldOptions } from "./WorldOptions";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Background vehicles share a single draw call per car, including wheels and lamps.
function StreetCar({paint,tall=false}:{paint:string;tall?:boolean}) {
  const geometry=useMemo(()=>{
    const parts: THREE.BufferGeometry[]=[];
    function add(g:THREE.BufferGeometry,color:string,x:number,y:number,z:number){
      const tint=new THREE.Color(color);
      const rgb=new Float32Array(g.attributes.position.count*3);
      for(let i=0;i<rgb.length;i+=3)tint.toArray(rgb,i);
      g.setAttribute("color",new THREE.BufferAttribute(rgb,3));
      parts.push(g.translate(x,y,z));
    }
    add(new THREE.BoxGeometry(1.76,.55,4),paint,0,.61,0);
    add(new THREE.BoxGeometry(1.48,tall?.78:.58,tall?2.65:2.1),"#263c48",0,tall?1.19:1.1,-.23);
    add(new THREE.BoxGeometry(1.51,.09,tall?2.7:2.14),paint,0,tall?1.6:1.4,-.23);
    for(const side of [-1,1]){
      for(const axle of [-1,1])add(new THREE.CylinderGeometry(.33,.33,.23,12).rotateZ(Math.PI/2),"#171b20",side*.85,.33,axle*1.29);
      add(new THREE.BoxGeometry(.36,.12,.04),"#fff0cd",side*.61,.7,2);
      add(new THREE.BoxGeometry(.33,.12,.04),"#ba2830",side*.61,.7,-2);
    }
    const merged=mergeGeometries(parts);
    parts.forEach(part=>part.dispose());
    return merged;
  },[paint,tall]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  return <mesh geometry={geometry}><meshStandardMaterial vertexColors roughness={.48}/></mesh>;
}

function Walker({index}:{index:number}) {
  const body=useRef<THREE.Group>(null);
  const legs=useRef<THREE.Group>(null);
  useFrame(({clock})=>{
    const t=clock.elapsedTime, phase=t*.62+index*2;
    if(body.current) {
      body.current.position.set(-30+index*4.8,0,35.6+Math.sin(phase*.12)*.6);
      body.current.rotation.y=Math.cos(phase*.12)>0?0:Math.PI;
    }
    legs.current?.children.forEach((leg,i)=>{leg.rotation.x=Math.sin(phase*3+i*Math.PI)*.44;});
  });
  return <group ref={body}>
    <mesh position={[0,1.54,0]} castShadow><sphereGeometry args={[.14,10,8]}/><meshStandardMaterial color={index%2?"#bb8769":"#80553f"}/></mesh>
    <mesh position={[0,1.12,0]} castShadow><capsuleGeometry args={[.19,.42,4,8]}/><meshStandardMaterial color={["#586c73","#a18b6b","#706b80"][index%3]}/></mesh>
    <group ref={legs} position={[0,.83,0]}>
      {[-1,1].map(side=><group key={side} position={[side*.105,0,0]}>
        <mesh position={[0,-.36,0]}><capsuleGeometry args={[.075,.57,3,6]}/><meshStandardMaterial color="#303943"/></mesh>
        <mesh position={[0,-.74,.04]}><boxGeometry args={[.14,.09,.24]}/><meshStandardMaterial color="#272422"/></mesh>
        <mesh position={[side*.14,.16,0]}><capsuleGeometry args={[.055,.48,3,6]}/><meshStandardMaterial color="#a17b63"/></mesh>
      </group>)}
    </group>
  </group>;
}
const radius=6;
const halfStraight=26.5;
const straight=2*halfStraight;
const section=straight+radius*Math.PI/2;
const roadHeight=.05;

// Road vertices and wheel paths use the same distance along the rounded square.
function lane(distance:number,offset=0){
  const side=Math.floor(distance/section)%4;
  const along=distance%section;
  const angle=Math.max(0,along-straight)/radius;
  const x=Math.min(along,straight)-halfStraight+(radius+offset)*Math.sin(angle);
  const z=halfStraight+(radius+offset)*Math.cos(angle);
  const turn=side*Math.PI/2;
  return {x:x*Math.cos(turn)+z*Math.sin(turn),z:z*Math.cos(turn)-x*Math.sin(turn),yaw:turn+angle+Math.PI/2};
}

export function TrafficRoad(){
  const geometry=useMemo(()=>{
    const vertices:number[]=[],uv:number[]=[],indices:number[]=[];
    for(let side=0;side<4;side++){
      for(let i=0;i<=16;i++){
        const distance=side*section+(i===0?0:straight+(i-1)*(section-straight)/16);
        for(const offset of [-2,2]){
          const {x,z}=lane(distance,offset);
          vertices.push(x,roadHeight,z);
          uv.push(x/4,z/4);
        }
        const n=vertices.length/3-2;
        if(n)indices.push(n-2,n-1,n,n,n-1,n+1);
      }
    }
    vertices.push(...vertices.slice(0,6));
    uv.push(...uv.slice(0,4));
    const n=vertices.length/3-2;
    indices.push(n-2,n-1,n,n,n-1,n+1);
    const geo=new THREE.BufferGeometry();
    geo.setAttribute("position",new THREE.Float32BufferAttribute(vertices,3));
    geo.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  },[]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  return <mesh geometry={geometry} receiveShadow><Surface name="asphalt_02" u={1} v={1} color="#bcbcc0"/></mesh>;
}

function Traffic({index}:{index:number}) {
  const {traffic,motion}=useWorldOptions();
  const group=useRef<THREE.Group>(null);
  const distance=useRef(index*34);
  useEffect(()=>()=>{delete traffic.current[index];},[index,traffic]);
  useFrame(({clock},dt)=>{
    if(!group.current)return;
    const pos=lane(distance.current);
    const blocked=(other:{x:number;z:number})=>{
      const dx=other.x-pos.x,dz=other.z-pos.z;
      return dx*Math.sin(pos.yaw)+dz*Math.cos(pos.yaw)>0 && dx*dx+dz*dz<25;
    };
    const stop=blocked(motion.current)||traffic.current.some((other,i)=>i!==index&&other&&blocked(other));
    const toLine=straight-2-distance.current%section;
    const red=Math.floor(clock.elapsedTime/8)%3!==2;
    const step=Math.min(.08,dt)*3;
    if(!stop)distance.current+=red&&toLine>=-.001?Math.max(0,Math.min(step,toLine)):step;
    const next=lane(distance.current);
    group.current.position.set(next.x,roadHeight,next.z);
    group.current.rotation.y=next.yaw;
    traffic.current[index]=next;
  });
  return <group ref={group}><StreetCar tall={index%3===0} paint={["#bac3c3","#3e5667","#8a443d","#665e55"][index%4]}/></group>;
}
function Signal({x,z,index}:{x:number;z:number;index:number}) {
  const lights=useRef<THREE.Group>(null);
  useFrame(({clock})=>{
    const phase=(Math.floor(clock.elapsedTime/8)+index)%3;
    lights.current?.children.forEach((o,i)=>{
      const mat=(o as THREE.Mesh).material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity=i===phase?2:0;
    });
  });
  return <group position={[x,0,z]}>
    <mesh position={[0,1.6,0]}><cylinderGeometry args={[.05,.06,3.2,8]}/><meshStandardMaterial color="#393f43"/></mesh>
    <mesh position={[0,3.05,0]}><boxGeometry args={[.32,.86,.22]}/><meshStandardMaterial color="#24282a"/></mesh>
    <group ref={lights}>{["#db261b","#e7a72b","#63aa69"].map((color,i)=><mesh key={color} position={[0,3.32-i*.27,.12]}>
      <circleGeometry args={[.09,12]}/><meshStandardMaterial color={color} emissive={color}/>
    </mesh>)}</group>
  </group>;
}
export function StreetLife() {
  const {options}=useWorldOptions();
  return <group>
    {[-1,1].flatMap(x=>[-1,1].map(z=><Signal key={x+":"+z} x={x*26} z={z*26} index={0}/>))}
    {options.quality==="high"&&[-1,1].flatMap(x=>[-1,1].map(z=><group key={x+":"+z} position={[x*3,0,z*4.5]}>
      <Signal x={0} z={0} index={x===z?0:2}/>
      {Array.from({length:7},(_,i)=><mesh key={i} position={[-x*2.4,.062,z*(i*.42)]} rotation={[-Math.PI/2,0,0]}>
        <planeGeometry args={[3.7,.19]}/><meshStandardMaterial color="#e1ded3" roughness={.9}/>
      </mesh>)}
    </group>))}
    {Array.from({length:options.quality==="high"?5:options.quality==="low"?1:2},(_,i)=><Traffic key={i} index={i}/>)}
    {Array.from({length:options.quality==="high"?5:options.quality==="low"?0:2},(_,i)=><Walker key={i} index={i}/>)}
    {options.quality==="high"&&[-1,1].map(side=><group key={side} position={[side*15,0,36]}>
      <mesh position={[0,2.65,0]} castShadow><boxGeometry args={[5,.15,2]}/><meshStandardMaterial color="#536268" metalness={.5}/></mesh>
      {[-2.2,2.2].map(x=><mesh key={x} position={[x,1.3,0]}><boxGeometry args={[.09,2.6,1.7]}/><meshStandardMaterial color="#79878a" transparent opacity={.45}/></mesh>)}
      <mesh position={[0,.55,0]}><boxGeometry args={[3,.12,.5]}/><meshStandardMaterial color="#7c6550"/></mesh>
      <Text position={[0,2.35,.92]} fontSize={.19} color="#d8e7dd">CITY LOOP · BUS STOP</Text>
    </group>)}
    {options.quality==="high"&&Array.from({length:8},(_,i)=><group key={i} position={[(i<4?-22:8)+(i%4)*2.7,0,27]}>
      <mesh position={[1.22,.035,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[.07,4.7]}/><meshStandardMaterial color="#d6d3c7"/></mesh>
      {i%2===0&&<StreetCar tall={i%4===0} paint="#76817b"/>}
    </group>)}
  </group>;
}
export function Weather({night}:{night:boolean}) {
  const {options}=useWorldOptions();
  const rain=useRef<THREE.LineSegments>(null);
  const {camera,scene}=useThree();
  const geometry=useMemo(()=>{
    const geo=new THREE.BufferGeometry(), points=new Float32Array(900*6);
    for(let i=0;i<900;i++){
      const x=Math.sin(i*127.1)*23,z=Math.sin(i*311.7)*23,y=(i%100)/100*20;
      points.set([x,y,z,x-.06,y-.48,z],i*6);
    }
    geo.setAttribute("position",new THREE.BufferAttribute(points,3));
    return geo;
  },[]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  useFrame((_,dt)=>{
    if(rain.current&&options.weather==="rain"){
      rain.current.position.set(camera.position.x,0,camera.position.z);
      const a=geometry.getAttribute("position") as THREE.BufferAttribute;
      for(let i=0;i<a.count;i+=2){
        let y=a.getY(i)-dt*15;if(y<0)y+=20;
        a.setY(i,y);a.setY(i+1,y-.48);
      } a.needsUpdate=true;
    }
    if(scene.fog instanceof THREE.Fog) {
      scene.fog.near=options.weather==="mist"?7:options.weather==="rain"?18:36;
      scene.fog.far=options.weather==="mist"?47:options.weather==="rain"?75:115;
    }
  });
  return <>
    {options.weather==="rain"&&<lineSegments ref={rain} geometry={geometry} frustumCulled={false}>
      <lineBasicMaterial color={night?"#a4bbc7":"#d7e1e5"} transparent opacity={.38} depthWrite={false}/>
    </lineSegments>}
    {options.weather==="rain"&&[-1,1].flatMap(side=>[7,15,23].map(z=><mesh key={side+":"+z} position={[side*1.48,.057,z]} rotation={[-Math.PI/2,0,.3*z]} scale={[.7,1.7,1]}>
      <circleGeometry args={[.6,24]}/><meshPhysicalMaterial color="#4d5861" metalness={.35} roughness={.06} clearcoat={1} transparent opacity={.7}/>
    </mesh>))}
  </>;
}
export function ViewExtras() {
  const {options}=useWorldOptions();
  const {setDpr,gl,scene,camera}=useThree();
  const {motion}=useWorldOptions();
  const orbit=useRef<ComponentRef<typeof OrbitControls>>(null);
  useEffect(()=>{
    if(options.view==="photo"&&orbit.current){
      orbit.current.target.set(motion.current.x,.9,motion.current.z);orbit.current.update();
    }
  },[options.view,motion]);
  useEffect(()=>{
    const capture=()=>{
      gl.render(scene,camera);
      gl.domElement.toBlob(blob=>{
        if(!blob)return;
        const url=URL.createObjectURL(blob), link=document.createElement("a");
        link.href=url;link.download="portfolio-drive.png";link.click();
        window.setTimeout(()=>URL.revokeObjectURL(url),1000);
      },"image/png");
    };
    window.addEventListener("portfolio-photo",capture);
    return ()=>window.removeEventListener("portfolio-photo",capture);
  },[gl,scene,camera]);
  const [low,setLow]=useState(false);
  useEffect(()=>setDpr(options.quality==="high"?Math.min(window.devicePixelRatio,1.5):options.quality==="low"?.65:low?.72:.9),[options.quality,low,setDpr]);
  return <>
    {options.quality==="auto"&&<PerformanceMonitor flipflops={2} onFallback={()=>setLow(true)} onDecline={()=>setLow(true)} onIncline={()=>setLow(false)}/>}
    {options.view==="photo"&&gl.domElement?.ownerDocument&&<OrbitControls domElement={gl.domElement} ref={orbit} makeDefault minDistance={2} maxDistance={55} maxPolarAngle={Math.PI*.48}/>}
  </>;
}
