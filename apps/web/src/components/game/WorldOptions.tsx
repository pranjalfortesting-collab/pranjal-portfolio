"use client";
import { createContext, useContext, useRef, useState, type ReactNode } from "react";

export type CarKind = "coupe" | "sedan" | "suv" | "pickup";
export type View = "follow" | "cockpit" | "hood" | "photo";
export interface Options {
  paints: Partial<Record<CarKind,string>>; car: CarKind; weather: "clear" | "rain" | "mist";
  time: "theme" | "day" | "night" | "cycle"; view: View;
  quality: "auto" | "high" | "low"; sound: boolean;
}
const initial: Options = {paints:{},car:"coupe",weather:"clear",time:"theme",view:"follow",quality:"auto",sound:false};
const WorldContext=createContext({
  options:initial, setOptions: (_:Options)=>{},
  traffic:{current:[] as {x:number;z:number}[]},
  motion:{current:{speed:0,steer:0,braking:false,impact:0,x:0,z:3.5}},
});
export const useWorldOptions=()=>useContext(WorldContext);
export function WorldOptionsProvider({children}:{children:ReactNode}) {
  const [options,setOptions]=useState(initial);
  const motion=useRef({speed:0,steer:0,braking:false,impact:0,x:0,z:3.5});
  const traffic=useRef<{x:number;z:number}[]>([]);
  return <WorldContext.Provider value={{options,setOptions,motion,traffic}}>{children}</WorldContext.Provider>;
}
export function DrivingSettings() {
  const {options,setOptions}=useWorldOptions();
  const select=(key:keyof Options, label:string, values:string[])=><label className="flex items-center justify-between gap-3 text-xs" key={key}>
    {label}<select aria-label={label} className="rounded border border-white/20 bg-slate-900 p-2 text-white"
      value={String(options[key])} onChange={e=>setOptions({...options,[key]:e.target.value})}>
      {values.map(v=><option key={v} value={v}>{v}</option>)}
    </select>
  </label>;
  return <details className="relative z-40 self-start rounded-xl border border-white/20 bg-slate-950/95 text-white shadow-xl">
    <summary className="cursor-pointer px-3 py-2 text-xs font-semibold">Garage<span className="hidden md:inline"> & world settings</span></summary>
    <div className="absolute left-0 top-full mt-1 grid w-[min(17rem,85vw)] max-h-[min(57dvh,calc(100dvh-205px))] gap-3 overflow-y-auto overscroll-contain rounded-xl border border-white/15 bg-slate-950/95 p-3 shadow-xl">
      {select("car","Vehicle",["coupe","sedan","suv","pickup"])}
      <fieldset>
        <legend className="mb-2 text-xs">Body paint</legend>
        <div className="flex justify-between">
          {Object.entries({Factory:"",Copper:"#c44521",Ocean:"#155c84",Pearl:"#e9e6de",Forest:"#255649",Graphite:"#34373e"}).map(([name,color])=>
            <button key={name} type="button" aria-label={name+" paint"} title={name}
              aria-pressed={(options.paints[options.car]??"")===color}
              onClick={()=>setOptions({...options,paints:{...options.paints,[options.car]:color}})}
              className="h-7 w-7 rounded-full border border-white/30 aria-pressed:ring-2 aria-pressed:ring-sky-300 aria-pressed:ring-offset-2 aria-pressed:ring-offset-slate-950"
              style={{background:color||"linear-gradient(135deg,#d26a3e 50%,#678392 50%)"}}/>)}
        </div>
      </fieldset>
      {select("weather","Weather",["clear","rain","mist"])}
      {select("time","Time",["theme","day","night","cycle"])}
      {select("view","Camera",["follow","cockpit","hood","photo"])}
      {select("quality","Graphics",["auto","high","low"])}
      <label className="flex justify-between text-xs">Engine & ambience<input type="checkbox" checked={options.sound}
        onChange={e=>setOptions({...options,sound:e.target.checked})}/></label>
      {options.view==="photo"&&<button className="rounded bg-white/10 p-2 text-xs" onClick={()=>window.dispatchEvent(new Event("portfolio-photo"))}>Save photo</button>}
      <p className="text-xs text-slate-300">Hold Space or Shift to boost. F to drift. Photo mode pauses your car. Drag to orbit, scroll to zoom. Press E near a landmark to enter its portfolio exhibit.</p>
    </div>
  </details>;
}
