"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Moon, Sun } from "lucide-react";
import type { Project } from "@/types/portfolio";
import { useTheme } from "../layout/ThemeProvider";
import { ProjectDisk } from "./ProjectDisk";

function celebrate(text: string) {
  window.dispatchEvent(new CustomEvent("buddy", { detail: text }));
}

export function Workspace() {
  const {theme, toggleTheme, reducedMotion} = useTheme();
  const [cups, setCups] = useState(0);
  const [tilt, setTilt] = useState(0);
  return (
    <section id="desk" aria-label="Interactive developer workspace">
      <div className="desk-caption">
        <h2 className="font-display">At my desk</h2>
        <p>Pick a screen or try the keyboard.</p>
      </div>
      <div className="room" onPointerMove={e => {
        if (reducedMotion || e.pointerType !== "mouse") return;
        const bounds = e.currentTarget.getBoundingClientRect();
        setTilt((e.clientX - bounds.left) / bounds.width - .5);
      }} onPointerLeave={() => setTilt(0)}>
        <div className="skyline" aria-hidden="true">
          {Array.from({length: 23}, (_,i) => <i key={i} style={{height: (24+(i*37)%76)+"%"}}/>)}
        </div>
        <button className="sky-switch" aria-label="Switch desk lighting" onClick={toggleTheme}>
          {theme === "light" ? <Sun/> : <Moon/>}
        </button>
        <div className="desk-camera">
          <div className="furniture" style={{"--yaw": tilt*12+"deg"} as React.CSSProperties}>
            <div className="desktop-slab"/>
            <a className="monitor work-screen" href="#projects">
              <span><b>&gt;_</b> Project arcade ↗</span>
            </a>
            <a className="monitor lab-screen" href="#ai-exploration">
              <span><b>◉—◉</b> AI lab ↗</span>
            </a>
            <Link href="/terminal" aria-label="Launch terminal" className="desk-keys">
              {Array.from({length:42}, (_,i) => <i key={i}/>)}
              <b>TERMINAL</b>
            </Link>
            <button className="coffee" aria-label="Drink coffee" onClick={() => {
              setCups(cups+1);
              celebrate(["Coffee break!", "One more?", "Turbo mode unlocked!"][cups%3]);
            }}>
              <i/><b>{cups && cups%3===0 ? "⚡" : "PS."}</b>
            </button>
            <code aria-hidden="true">{"{ build() }"}</code><code aria-hidden="true">{"</>"}</code>
          </div>
        </div>
        {cups>0 && cups%3===0 && <div key={cups} className="turbo" aria-hidden="true">
          {Array.from({length:13},(_,i)=><i key={i} style={{left:i*8+"%",animationDelay:i%4*.12+"s"}}>✦</i>)}
        </div>}
      </div>
    </section>
  );
}

export function Arcade({projects}: {projects:Project[]}) {
  const [index,setIndex] = useState(0);
  const item = projects[index];
  if (!item) return null;
  function move(direction:number) {
    setIndex((index+direction+projects.length)%projects.length);
  }
  return (
    <div className="arcade" role="group" aria-label="Project arcade" onKeyDown={e=>{
      if(e.key==="ArrowLeft" || e.key==="ArrowRight"){
        e.preventDefault();
        move(e.key==="ArrowRight"?1:-1);
      }
    }}>
      <div className="arcade-bezel">
        <div className="arcade-screen" aria-live="polite" aria-atomic="true">
          <div key={item.slug} className="cartridge">
            <ProjectDisk number={index+1}/>
            <div>
              <small>PS–{String(index+1).padStart(2,"0")} / {projects.length} · {item.category}</small>
              <h3>{item.title}</h3>
              <p>{item.summary}</p>
            </div>
          </div>
        </div>
      </div>
      <div className="arcade-controls">
        <button aria-label="Previous project" onClick={()=>move(-1)}><ArrowLeft/></button>
        <button aria-label="Next project" onClick={()=>move(1)}><ArrowRight/></button>
        <i aria-hidden="true"/>
        <Link href={`/projects/${item.slug}`}>Open project <ArrowUpRight size={18}/></Link>
      </div>
    </div>
  );
}

const demos = [
  {title:"API integration", steps:[
    ["Request","A user asks an ERP application to summarize a support ticket."],
    ["AI service","The backend sends the relevant ticket text to an AI service through its API."],
    ["Review","The application shows the draft summary to the user for review."]]},
  {title:"RAG pipeline", steps:[
    ["Question","A visitor asks what Pranjal built at Oodles."],
    ["Retrieval","Search the portfolio for relevant passages about ERP software and chatbots."],
    ["Grounded response","Give the model the question and those passages so it can answer with supporting sources."]]},
  {title:"Chatbot", steps:[
    ["Message","A visitor asks a question in Buddy’s chat window."],
    ["Context","Combine the request with conversation history and relevant portfolio details."],
    ["Reply","Stream the response back to the chat window."]]},
];

export function Lab() {
  const [demo,setDemo] = useState(0);
  const [stage,setStage] = useState(0);
  const layers = demo === 0 ? [1,1,1] : demo===1 ? [1,4,1] : [1,2,1];
  const nodes = layers.map((count,i)=>Array.from({length:count},(_,j)=>({
    x:42+i*416/(layers.length-1), y:125+(j-(count-1)/2)*48,
    step:i===0?0:i===layers.length-1?2:1
  })));
  const [title,caption] = demos[demo].steps[stage];
  return (
    <div className="lab-console">
      <div className="lab-switches">
        {demos.map(({title},i)=><button key={title} aria-pressed={demo===i}
          onClick={()=>{setDemo(i);setStage(0)}}>{title}</button>)}
      </div>
      <div className="signal">
        <svg viewBox="0 0 500 250" role="img" aria-label={demos[demo].title+" illustration, showing "+title}>
          {nodes.slice(1).map((column,i)=>column.map((end,j)=>nodes[i].map((start,k)=>
            <line key={[i,j,k].join("-")} x1={start.x} y1={start.y} x2={end.x} y2={end.y}
              className={stage===end.step?"live":""}/>)))}
          {nodes.flat().map(({x,y,step},i)=><circle key={i} cx={x} cy={y} r={step===stage?12:8}
            fill={step===stage?"#ff9e69":step<stage?"#abffb2":"#38716a"}/>)}
        </svg>
        <div aria-live="polite">
          <small>Simulation / 0{stage+1} of 03</small>
          <h3>{title}</h3><p>{caption}</p>
          <button onClick={()=>setStage((stage+1)%3)}>{stage===2?"Restart":"Next step"} <ArrowRight size={16}/></button>
        </div>
      </div>
    </div>
  );
}

export function Companion({open}:{open:boolean}) {
  const [response,setResponse]=useState("");
  const {reducedMotion} = useTheme();
  useEffect(()=>{
    let timeout:number;
    function react(message:string) {
      setResponse(message);
      window.clearTimeout(timeout);
      timeout=window.setTimeout(()=>setResponse(""),2200);
    }
    function greet(event:Event){react((event as CustomEvent<string>).detail)}
    function listen(event:MouseEvent) {
      const target=event.target as Element;
      if(target.closest(".greet")) react("Hi there!");
      if(target.closest(".key-board button")) react("Skill loaded!");
      if(target.closest(".arcade-controls button")) react("Cartridge swapped!");
      if(target.closest(".signal button")) react("Signal received!");
    }
    let code="";
    function secret(e:KeyboardEvent){
      if((e.target as HTMLElement).closest("input, textarea, select, [contenteditable]") || e.altKey || e.metaKey || e.ctrlKey) return;
      code=(code+e.key.toLowerCase()).slice(-5);
      if(code==="buddy") react("★ Secret bot club ★");
    }
    const face = document.querySelector<HTMLElement>(".buddy-face");
    let lastY = window.scrollY;
    let reset: number;
    function look() {
      if (!face) return;
      face.style.setProperty("--look", window.scrollY>lastY ? "3px" : "-2px");
      lastY = window.scrollY;
      clearTimeout(reset);
      reset = window.setTimeout(()=>face.style.removeProperty("--look"), 240);
    }
    if (!reducedMotion) window.addEventListener("scroll",look,{passive:true});
    window.addEventListener("buddy",greet);
    document.addEventListener("click",listen);
    document.addEventListener("keydown",secret);
    return ()=>{
      clearTimeout(timeout);
      clearTimeout(reset);
      window.removeEventListener("scroll",look);
      window.removeEventListener("buddy",greet);
      document.removeEventListener("click",listen);
      document.removeEventListener("keydown",secret);
    };
  },[reducedMotion]);
  return <div className="buddy-face" data-happy={Boolean(response)||open} aria-hidden="true">
    <i/><b/>{response&&!open&&<em>{response}</em>}
  </div>;
}
