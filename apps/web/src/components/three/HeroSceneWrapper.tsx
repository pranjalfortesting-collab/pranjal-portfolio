"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import HeroCanvas from "./HeroCanvas";

const names = ["Buddy", "Shell", "Wave"];

export function HeroSceneWrapper() {
  const [index,setIndex] = useState(0);
  return (
    <div className="display">
      <div className="model">
        <HeroCanvas mode={index}/>
      </div>
      <div className="model-controls">
        <button aria-label="Previous display" onClick={()=>setIndex((index+2)%3)}><ArrowLeft size={16}/></button>
        <span aria-live="polite">CRT 0{index+1} · {names[index]}</span>
        <button aria-label="Next display" onClick={()=>setIndex((index+1)%3)}><ArrowRight size={16}/></button>
      </div>
    </div>
  );
}
