import { useWorldOptions } from "./WorldOptions";
export function Windshield() {
  const {options}=useWorldOptions();
  if(options.weather!=="rain"||(options.view!=="cockpit"&&options.view!=="hood"))return null;
  return <div aria-hidden className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
    <style>{`@keyframes windshield-drop {0%{transform:translateY(-12vh);opacity:0}12%{opacity:.65}100%{transform:translateY(100vh);opacity:0}}@media(prefers-reduced-motion:reduce){.windshield-drop{animation:none!important}}`}</style>
    {Array.from({length:24},(_,i)=><span key={i} className="windshield-drop absolute rounded-full"
      style={{left:(i*37%100)+"%",top:"-8%",width:2+i%4,height:9+i%7,
        background:"linear-gradient(transparent,rgba(222,239,249,.24))",borderRight:"1px solid rgba(255,255,255,.3)",
        animation:`windshield-drop ${2+i%4}s ${-i*.31}s linear infinite`}}/>)}
  </div>;
}
