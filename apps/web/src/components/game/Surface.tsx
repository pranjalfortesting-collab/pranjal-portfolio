import { useWorldOptions } from "./WorldOptions";
import { useEffect, useMemo } from "react";
import { useLoader } from "@react-three/fiber";
import * as THREE from "three";

// Poly Haven CC0, 1K OpenGL normal maps. Each mesh owns its UV transforms.
type SurfaceName = "asphalt_02" | "grass_path_2" | "concrete_wall_004";

export function Surface({ name, u, v, color = "#ffffff" }: {
  name: SurfaceName; u: number; v: number; color?: string;
}) {
  const {options}=useWorldOptions();
  const wet=name==="asphalt_02"&&options.weather==="rain";
  const [base, normal, rough] = useLoader(THREE.TextureLoader,
    ["diff","nor_gl","rough"].map(kind => `/materials/${name}_${kind}.webp`));
  const maps = useMemo(() => {
    const textures = [base, normal, rough].map((source,i) => {
      const tex = source.clone();
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(u,v);
      tex.colorSpace = i === 0 ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      tex.anisotropy = 2;
      tex.needsUpdate = true;
      return tex;
    });
    return textures;
  }, [base,normal,rough,u,v]);
  useEffect(() => () => maps.forEach(tex=>tex.dispose()),[maps]);
  if(!wet) return <meshStandardMaterial color={color} map={maps[0]}
    normalMap={maps[1]} normalScale={[.65,.65]} roughnessMap={maps[2]}/>;
  return <meshPhysicalMaterial clearcoat={wet?1:0} clearcoatRoughness={.08} map={maps[0]} normalMap={maps[1]} roughnessMap={maps[2]}
    normalScale={[.65,.65]} color={color} roughness={wet?.35:1} />;
}
