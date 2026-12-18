import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// A shared cutout of branching stems and individual leaves, in several planes.
export function useBranches() {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 768;
    const ctx = canvas.getContext("2d")!;
    let seed = 93;
    const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    function twig(x:number,y:number,angle:number,length:number,depth:number) {
      const endX=x+length*Math.sin(angle), endY=y-length*Math.cos(angle);
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(endX,endY);
      ctx.lineWidth=.65+depth*depth*.44;
      ctx.strokeStyle="#513e2c";ctx.stroke();
      if(depth>0) {
        for(const turn of [-1,0,1]) {
          twig(endX,endY,angle*.82+turn*(.48+rand()*.52)+(rand()-.5)*.42,
            length*(.57+rand()*.21),depth-1);
        }
      }
      if(depth<3) {
        for(let i=0;i<52;i++){
          const a=rand()*Math.PI*2, r=Math.sqrt(rand())*49;
          const px=endX+Math.cos(a)*r, py=endY+Math.sin(a)*r*.82;
          const light=18+rand()*21+(1-py/768)*13;
          ctx.fillStyle=`hsl(${78+rand()*27}, ${22+rand()*25}%, ${light}%)`;
          ctx.beginPath();ctx.ellipse(px,py,3+rand()*4,8+rand()*6,a,0,Math.PI*2);ctx.fill();
        }
      }
    }
    for(const a of [-1.12,-.64,-.12,.46,1.05]) twig(384,743,a,174,4);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace=THREE.SRGBColorSpace;
    map.anisotropy=4;
    return map;
  },[]);
  useEffect(()=>()=>texture.dispose(),[texture]);
  return texture;
}

export function Canopy({map,index}:{map:THREE.Texture;index:number}) {
  const crown=useRef<THREE.Group>(null);
  useFrame(({clock})=>{
    if(crown.current) crown.current.rotation.z=.018*Math.sin(clock.elapsedTime*1.6+index*.8);
  });
  return <group ref={crown} position={[0,1.02,0]} rotation={[0,index*1.31,0]}>
    {[0,1,2].map(i=><mesh key={i} position={[0,2,0]} rotation={[0,i*Math.PI/3,0]} castShadow receiveShadow>
      <planeGeometry args={[4.3,4.4]}/>
      <meshStandardMaterial map={map} color={index%3===0?"#d7c98e":"#f3f7e4"}
        alphaTest={.48} side={THREE.DoubleSide} roughness={.9}/>
    </mesh>)}
  </group>;
}
