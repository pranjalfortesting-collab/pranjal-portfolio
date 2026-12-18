import { useMemo, useEffect } from "react";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";

// Each cross section describes the width and roofline along the wheelbase.
function Shell({ glass = false, paint }: { glass?: boolean; paint:string }) {
  const geometry = useMemo(() => {
    const sections = glass
      ? [
          [-1.38, 0.78, 0.66, 0.73],
          [-0.75, 0.75, 0.6, 1.17],
          [-0.52, 0.74, 0.61, 1.25],
          [0.28, 0.74, 0.61, 1.24],
          [0.97, 0.76, 0.7, 0.73],
        ]
      : [
          [-1.87, 0.76, 0.74, 0.68],
          [-1.71, 0.89, 0.8, 0.78],
          [-1.2, 0.94, 0.83, 0.82],
          [0, 0.89, 0.8, 0.73],
          [1.13, 0.93, 0.81, 0.75],
          [1.67, 0.89, 0.8, 0.61],
          [1.91, 0.72, 0.68, 0.49],
        ];
    const vertices: number[] = [],
      indices: number[] = [];
    sections.forEach(([z, w, top, h], i) => {
      const floor = glass ? 0.66 : 0.19;
      const ring = [
        [-w * 0.9, floor],
        [w * 0.9, floor],
        [w, h - 0.12],
        [top, h],
        [0, h + 0.035],
        [-top, h],
        [-w, h - 0.12],
      ];
      for (const [x, y] of ring) vertices.push(x, y, z);
      for (let j = 0; j < 7; j++) {
        const a = i * 7 + j,
          b = i * 7 + ((j + 1) % 7);
        if (i) indices.push(a - 7, b - 7, b, a - 7, b, a);
        if (j > 0 && j < 6) {
          if (!i) indices.push(0, b, a);
          if (i === sections.length - 1) indices.push(i * 7, a, b);
        }
      }
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }, [glass]);
  return (
    <mesh geometry={geometry} castShadow>
      <meshPhysicalMaterial
        color={glass ? "#122737" : paint}
        metalness={glass ? 0.38 : 0.52}
        roughness={glass ? 0.09 : 0.26}
        clearcoatRoughness={0.1}
        envMapIntensity={glass ? 1.35 : 1.1}
        clearcoat={1}
      />
    </mesh>
  );
}

export function Coupe({paint}:{paint:string}) {
  const contact = useMemo(() => {
    const canvas=document.createElement("canvas");
    canvas.width=canvas.height=128;
    const ctx=canvas.getContext("2d")!;
    const shade=ctx.createRadialGradient(64,64,0,64,64,64);
    shade.addColorStop(0,"rgba(9,7,6,.86)");
    shade.addColorStop(.55,"rgba(9,7,6,.62)");
    shade.addColorStop(1,"rgba(9,7,6,0)");
    ctx.fillStyle=shade;ctx.fillRect(0,0,128,128);
    return new THREE.CanvasTexture(canvas);
  },[]);
  useEffect(()=>()=>contact.dispose(),[contact]);
  return (
    <>
      <mesh
        position={[0, 0.012, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[2.95, 5.25, 1]}
      >
        <planeGeometry />
        <meshBasicMaterial
          transparent
          map={contact}
          color="#000000"
          depthWrite={false}
        />
      </mesh>
      <group name="suspension">
        <Shell paint={paint} />
        <Shell glass paint={paint} />
        <RoundedBox
          args={[1.28, 0.085, 0.99]}
          radius={0.04}
          position={[0, 1.255, -0.15]}
        >
          <meshPhysicalMaterial color={paint} metalness={.52} roughness={.26} clearcoat={1} />
        </RoundedBox>
        {/* Recessed nose, lower splitter and rear diffuser */}
        <RoundedBox args={[1.28,.20,.09]} radius={.04} position={[0,.33,1.91]}>
          <meshStandardMaterial color="#121923" />
        </RoundedBox>
        <RoundedBox args={[1.69,.055,.26]} radius={.022} position={[0,.18,1.87]}>
          <meshStandardMaterial color="#232630" metalness={.6} />
        </RoundedBox>
        {[-2,-1,0,1,2].map(i=><mesh key={i} position={[i*.19,.184,-1.88]}>
          <boxGeometry args={[.032,.13,.26]}/>
          <meshStandardMaterial color="#111722" />
        </mesh>)}
        <mesh position={[0,.57,-1.903]}>
          <boxGeometry args={[.86,.023,.018]}/>
          <meshStandardMaterial name="brake" color="#47010a" emissive="#f40820" emissiveIntensity={1.3}/>
        </mesh>
        <mesh position={[0, 0.51, -1.875]}>
          <boxGeometry args={[1.49, 0.24, 0.04]} />
          <meshStandardMaterial color="#191c24" />
        </mesh>
        <mesh position={[0, 0.23, -1.858]}>
          <boxGeometry args={[1.55, 0.14, 0.12]} />
          <meshStandardMaterial color="#161c26" />
        </mesh>
        <mesh position={[0, 0.335, -1.89]}>
          <boxGeometry args={[0.48, 0.14, 0.035]} />
          <meshStandardMaterial color="#ffdc89" />
        </mesh>
        <mesh position={[0, 0.93, -1.68]}>
          <boxGeometry args={[1.79, 0.055, 0.24]} />
          <meshStandardMaterial color="#18191f" />
        </mesh>
        {[-1, 1].map((side) => (
          <group key={side}>
            <mesh position={[0.135 * side, 1.301, -0.15]}>
              <boxGeometry args={[0.16, 0.01, 0.98]} />
              <meshStandardMaterial color="#fff3cd" />
            </mesh>
            <mesh
              position={[0.135 * side, 0.811, -1.57]}
              rotation={[-0.11, 0, 0]}
            >
              <boxGeometry args={[0.16, 0.015, 0.39]} />
              <meshStandardMaterial color="#fff3cd" />
            </mesh>
            <mesh position={[0.54 * side, 0.835, -1.68]}>
              <boxGeometry args={[0.045, 0.18, 0.12]} />
              <meshStandardMaterial color="#14161a" />
            </mesh>
            <RoundedBox args={[.43,.145,.055]} radius={.026} position={[.54*side,.526,-1.91]}>
              <meshStandardMaterial color="#510718" roughness={.18}/>
            </RoundedBox>
            {[.493,.555].map(y=><mesh key={y} position={[.54*side,y,-1.943]}>
              <boxGeometry args={[.365,.026,.014]}/>
              <meshStandardMaterial name="brake" color="#600416" emissive="#ff0814" emissiveIntensity={1.3}/>
            </mesh>)}
            <mesh position={[.59*side,.215,-2.024]} rotation={[0,Math.PI,0]}>
              <circleGeometry args={[.064,24]}/>
              <meshBasicMaterial color="#080a10"/>
            </mesh>
            <RoundedBox args={[.045,.04,.23]} radius={.015} position={[side*.88,.586,-.35]}>
              <meshStandardMaterial color="#272831" metalness={.75} roughness={.21}/>
            </RoundedBox>
            <mesh
              position={[0.59 * side, 0.215, -1.935]}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <cylinderGeometry args={[0.081, 0.081, 0.17, 14]} />
              <meshStandardMaterial color="#808993" metalness={0.7} />
            </mesh>
            <mesh
              position={[0.56 * side, 0.49, 1.846]}
              rotation={[0.31, side * -0.28, 0]}
            >
              <boxGeometry args={[0.38, 0.122, 0.09]} />
              <meshStandardMaterial color="#24323b" metalness={.6} roughness={.13}/>
            </mesh>
            <mesh position={[.56*side,.529,1.9]} rotation={[.31,side*-.28,0]}>
              <boxGeometry args={[.368,.032,.024]}/>
              <meshBasicMaterial color="#daffff" toneMapped={false}/>
            </mesh>
            <mesh position={[.51*side,.473,1.921]} rotation={[0,side*-.28,0]}>
              <sphereGeometry args={[.047,12,8]}/>
              <meshBasicMaterial color="#fff4db"/>
            </mesh>
            <mesh
              position={[side * 0.695, 0.96, -0.32]}
              rotation={[0, 0, 0.31 * side]}
            >
              <boxGeometry args={[0.05, 0.59, 0.075]} />
              <meshStandardMaterial color="#141c28" />
            </mesh>
            <RoundedBox
              args={[0.28, 0.13, 0.18]}
              position={[side * 0.925, 0.87, 0.52]}
              radius={0.05}
            >
              <meshStandardMaterial color={paint} />
            </RoundedBox>
            <mesh position={[side * 0.896, 0.215, 0]}>
              <boxGeometry args={[0.1, 0.12, 1.7]} />
              <meshStandardMaterial color="#15191d" />
            </mesh>
          </group>
        ))}
      </group>
      {[-1, 1].flatMap((side) =>
        [-1, 1].map((axle) => (
          <group
            key={side + ":" + axle}
            name={axle > 0 ? "steering" : "rear"}
            position={[side * 0.854, 0.34, axle * 1.19]}
          >
            <mesh position={[side*.163,0,-.136]}>
              <boxGeometry args={[.023,.146,.064]}/>
              <meshStandardMaterial color="#f12b0e" />
            </mesh>
            <group name="wheel">
              <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
                <cylinderGeometry args={[0.34, 0.34, 0.29, 48]} />
                <meshStandardMaterial color="#101215" roughness={0.91} />
              </mesh>
              <group
                position={[side * 0.151, 0, 0]}
                rotation={[0, Math.PI / 2, 0]}
              >
                <mesh position={[0,0,side*.002]}>
                  <ringGeometry args={[.055,.175,40]}/>
                  <meshStandardMaterial side={THREE.DoubleSide} color="#65717d" metalness={.68} roughness={.36}/>
                </mesh>
                <mesh>
                  <torusGeometry args={[.284,.048,12,48]}/>
                  <meshStandardMaterial color="#191b20" roughness={.86}/>
                </mesh>
                <mesh position={[0,0,side*.042]} rotation={[Math.PI/2,0,0]}>
                  <cylinderGeometry args={[.052,.052,.03,20]}/>
                  <meshStandardMaterial color="#282c31" metalness={.65}/>
                </mesh>
                <mesh position={[0,0,side*.027]}>
                  <torusGeometry args={[0.215, 0.018, 8, 48]} />
                  <meshStandardMaterial color="#b2baca" metalness={0.6} />
                </mesh>
                {[0, 1, 2, 3, 4].map((i) => (
                  <mesh key={i} position={[0,0,side*.028]} rotation={[0, 0, (i * Math.PI) / 5]}>
                    <boxGeometry args={[0.42, 0.026, 0.021]} />
                    <meshStandardMaterial color="#bfc7cf" metalness={.76} roughness={.24} />
                  </mesh>
                ))}
              </group>
            </group>
          </group>
        )),
      )}
    </>
  );
}
