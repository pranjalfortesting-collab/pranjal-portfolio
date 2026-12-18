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
  {
    title: "API integration",
    nodes: [
      { label: "ERP App", x: 58, y: 125, step: 0 },
      { label: "FastAPI", x: 250, y: 125, step: 1 },
      { label: "Draft UI", x: 442, y: 125, step: 2 },
    ],
    edges: [
      [0, 1],
      [1, 2],
    ],
    steps: [
      [
        "Request",
        "A user asks an ERP application to summarize a support ticket.",
        'POST /api/erp/summarize { "ticket_id": 482 }',
      ],
      [
        "AI service",
        "The FastAPI backend sends the relevant ticket text to an AI service through its API.",
        'POST /v1/chat/completions -> { "max_tokens": 120 }',
      ],
      [
        "Review",
        "The application shows the draft summary to the user for review.",
        '200 OK -> { "summary": "Customer billing mismatch resolved..." }',
      ],
    ],
  },
  {
    title: "RAG pipeline",
    nodes: [
      { label: "Question", x: 55, y: 125, step: 0 },
      { label: "e-Nagarpalika", x: 250, y: 48, step: 1 },
      { label: "Oodles ERP", x: 250, y: 100, step: 1 },
      { label: "AI Chatbots", x: 250, y: 152, step: 1 },
      { label: "Resume", x: 250, y: 204, step: 1 },
      { label: "Cited Reply", x: 445, y: 125, step: 2 },
    ],
    edges: [
      [0, 1],
      [0, 2],
      [0, 3],
      [0, 4],
      [1, 5],
      [2, 5],
      [3, 5],
      [4, 5],
    ],
    steps: [
      [
        "Question",
        "A visitor asks what Pranjal built at Oodles or on government systems.",
        'Query: "What did Pranjal build at Oodles?" -> 128-dim vector',
      ],
      [
        "Retrieval",
        "Search the in-memory knowledge cache for matching verified passages.",
        "Matched: [Oodles ERP (0.93), Medical Chatbot (0.88)]",
      ],
      [
        "Grounded response",
        "Give the model the question and retrieved passages so it answers with sources.",
        'Reply + Sources: ["Oodles", "AI & Medical Chatbot"]',
      ],
    ],
  },
  {
    title: "Chatbot",
    nodes: [
      { label: "Visitor", x: 58, y: 125, step: 0 },
      { label: "Guardrail", x: 250, y: 82, step: 1 },
      { label: "LLM Router", x: 250, y: 168, step: 1 },
      { label: "Live Stream", x: 442, y: 125, step: 2 },
    ],
    edges: [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
    ],
    steps: [
      [
        "Message",
        "A visitor asks a question in Ask AI's chat window.",
        "Rate limit check (5 req/min) + prompt-injection scan",
      ],
      [
        "Context & Routing",
        "Combine the request with verified RAG context and route to OpenRouter / NVIDIA.",
        "Model: liquid/lfm-3-1.7b:free -> fallback: llama-3.2-3b",
      ],
      [
        "Reply",
        "Stream formatted Markdown tokens back to the chat window in real time.",
        'event: token -> "**Oodles**: Custom ERP & AI chatbots..."',
      ],
    ],
  },
];

export function Lab() {
  const [demo, setDemo] = useState(0);
  const [stage, setStage] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const current = demos[demo];
  const [title, caption, snippet] = current.steps[stage];

  useEffect(() => {
    if (!autoPlay) return;
    const t = window.setTimeout(() => {
      setStage((s) => (s + 1) % 3);
    }, 2400);
    return () => window.clearTimeout(t);
  }, [autoPlay, stage, demo]);

  return (
    <div className="lab-console">
      <div className="lab-switches">
        {demos.map(({ title: dTitle }, i) => (
          <button
            key={dTitle}
            aria-pressed={demo === i}
            onClick={() => {
              setDemo(i);
              setStage(0);
              setAutoPlay(false);
            }}
          >
            {dTitle}
          </button>
        ))}
      </div>
      <div className="signal">
        <svg
          viewBox="0 0 500 250"
          role="img"
          aria-label={current.title + " illustration, showing " + title}
        >
          {current.edges.map(([fromIdx, toIdx], idx) => {
            const a = current.nodes[fromIdx];
            const b = current.nodes[toIdx];
            const active = stage === b.step || (stage === 0 && a.step === 0);
            return (
              <line
                key={idx}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                className={active ? "live" : ""}
              />
            );
          })}
          {current.nodes.map((node, i) => {
            const isCurrent = node.step === stage;
            const isDone = node.step < stage;
            return (
              <g
                key={i}
                style={{ cursor: "pointer" }}
                onClick={() => {
                  setAutoPlay(false);
                  setStage(node.step);
                }}
              >
                {isCurrent && (
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={18}
                    fill="none"
                    stroke="#ff9e69"
                    strokeOpacity="0.45"
                    strokeWidth="2"
                  />
                )}
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={isCurrent ? 12 : 8}
                  fill={isCurrent ? "#ff9e69" : isDone ? "#abffb2" : "#38716a"}
                />
                <text
                  x={node.x}
                  y={node.y + 24}
                  textAnchor="middle"
                  fill={isCurrent ? "#fff7ed" : "#94a3b8"}
                  fontSize="11"
                  fontFamily="monospace"
                >
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>
        <div aria-live="polite">
          <small>
            {current.title} · Step 0{stage + 1} of 03
          </small>
          <h3>{title}</h3>
          <p>{caption}</p>
          <code
            style={{
              display: "block",
              marginTop: "0.65rem",
              padding: "0.5rem 0.7rem",
              borderRadius: "8px",
              background: "rgba(15, 23, 42, 0.75)",
              fontSize: "11px",
              color: "#7dd3fc",
              wordBreak: "break-word",
            }}
          >
            {snippet}
          </code>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginTop: "0.85rem" }}>
            <button
              onClick={() => {
                setAutoPlay(false);
                setStage((stage + 1) % 3);
              }}
            >
              {stage === 2 ? "Restart" : "Next step"} <ArrowRight size={16} />
            </button>
            <button
              type="button"
              onClick={() => setAutoPlay((p) => !p)}
              style={{ opacity: 0.9 }}
            >
              {autoPlay ? "Pause" : "Auto-play"}
            </button>
          </div>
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
