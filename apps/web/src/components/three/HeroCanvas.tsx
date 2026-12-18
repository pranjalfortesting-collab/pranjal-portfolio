"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "../layout/ThemeProvider";

type Point = [number,number,number];

// Orthographic projection keeps the keys and chassis aligned as the camera turns.
function render(c:CanvasRenderingContext2D, t:number, progress:number, x:number, y:number, mode:number, cheer:number) {
  const {sin,cos}=Math;
  const hop=Math.sin(Math.PI*Math.min(1,cheer*1.7))**2;
  const yaw=hop*.24+.48+x*.22+progress*.22+sin(t*.8)*.045;
  const pitch=.31-y*.1+progress*.23;
  const ink="#232322", shell="#e6dfc9", side="#a59c87", top="#fff9e5";
  const project=([a,b,d]:Point)=>[320+a*cos(yaw)+d*sin(yaw),330+b*cos(pitch)+(a*sin(yaw)-d*cos(yaw))*sin(pitch)] as const;
  const scale=.96-progress*.17;
  const face=(origin:Point,plane:"front"|"right"|"top")=>{
    const [a,b,d]=origin;
    const [u,v]=project(origin);
    const h=plane==="right"?project([a,b,d+1]):project([a+1,b,d]);
    const w=plane==="top"?project([a,b,d-1]):project([a,b+1,d]);
    c.setTransform(scale*(h[0]-u),scale*(h[1]-v),scale*(w[0]-u),scale*(w[1]-v),
      320+scale*(u-320),310+progress*15+scale*(v-320));
  };
  function rect(a:number,b:number,w:number,h:number,color:string | CanvasGradient,r=0,line=0){
    c.beginPath();c.roundRect(a,b,w,h,r);c.fillStyle=color;c.fill();
    if(line){c.strokeStyle=ink;c.lineWidth=line;c.stroke()}
  }
  function label(text:string,a:number,b:number,size=14,color=ink){
    c.fillStyle=color;c.font="bold "+size+"px monospace";c.fillText(text,a,b);
  }
  function box(a:number,b:number,d:number,w:number,h:number,depth:number,front=shell,edge=side,lid=top,line=3){
    face([a,b,d+depth],"top");rect(0,0,w,depth,lid,2,line);
    face([a+w,b,d],"right");rect(0,0,depth,h,edge,2,line);
    if(w>100){
      const shade=c.createLinearGradient(0,0,depth,h);
      shade.addColorStop(0,"#36244244");shade.addColorStop(1,"#ffe7bb44");
      rect(2,2,depth-4,h-4,shade,2);
    }
    face([a,b,d],"front");rect(0,0,w,h,front,2,line);
    if(w>100){
      const finish=c.createLinearGradient(0,0,w*.28,h);
      finish.addColorStop(0,"#fffff78c");
      finish.addColorStop(.45,"#fff4db11");
      finish.addColorStop(1,"#53344329");
      rect(2,2,w-4,h-4,finish,2);
      rect(4,3,w-8,2,"#fffdf1cc",1);
      rect(4,h-5,w-8,3,"#44375233",1);
    }
  }
  c.resetTransform();c.clearRect(0,0,640,640);
  face([-190,178,167],"top");
  c.save();
  for(const [u,v,rx,ry] of [[192,150,245,181],[160,415,226,98]]){
    c.save();c.translate(u,v);c.scale(rx,ry);
    const shadow=c.createRadialGradient(0,0,0,0,0,1);
    shadow.addColorStop(0,"#24172e70");shadow.addColorStop(.62,"#24172e42");
    shadow.addColorStop(1,"#24172e00");c.fillStyle=shadow;c.fillRect(-1,-1,2,2);c.restore();
  }
  c.restore();
  c.beginPath();c.moveTo(300,75);c.bezierCurveTo(590,-40,485,260,536,307);
  c.bezierCurveTo(593,456,371,441,356,381);c.strokeStyle=ink;c.lineWidth=8;c.stroke();
  const gap=progress*84;
  const lift=progress*sin(t*1.8)*4-1.32*gap-32*hop*(1-progress);
  box(-139,140+gap*.65,-91,278,32,224,side,"#706958");
  box(-163,78+gap*.65,-114,326,67,256);
  rect(20,15,112,37,"#262627",4);
  label("MariaDB",32,40,21,"#b8ff94");
  for(let i=0;i<9;i++)rect(166+i*15,16,6,34,ink,2);
  board(76+gap*.65);
  box(-163,20-gap*.34,-114,326,57,256,"#d1c9b4");
  rect(22,12,139,34,ink,4);label("FastAPI",35,36,21,"#ffb15c");
  rect(202,21,100,10,ink,3);
  function board(level:number){
    if(gap<7)return;
    face([-149,level,126],"top");
    rect(0,0,298,220,"#256354",4,2);
    for(let j=0;j<14;j++){
      const u=10+j*20, bend=35+(j%4)*14;
      c.beginPath();c.moveTo(u,6);c.lineTo(u,bend);c.lineTo(u+10,bend+10);c.lineTo(u+10,207);
      c.lineWidth=2;c.strokeStyle="#d4b776";c.stroke();
      rect(u-3,4,7,7,"#ffe9a8",4);
      rect(u+7,90+(t*44+j*23)%105,6,10,"#8effca",3);
    }
    for(let j=0;j<5;j++)box(-135+j*55,level-7,-94,40,7,65,ink,ink,"#393a3d",1);
  }
  board(19-gap*.34);
  box(-150,-242+lift,-101,300,262,228);
  face([150,-242+lift,-101],"right");
  // Spring antenna mounted on the outer edge of the case.
  const [baseX,baseY]=project([150,-152+lift,85]);
  c.save();
  c.setTransform(scale,0,0,scale,320+scale*(baseX-320),310+progress*15+scale*(baseY-320));
  const sway=sin(t*2)*5+sin(cheer*Math.PI*5)*hop*24;
  const tip=84+sway;
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(58,18,tip,-79);
  c.lineWidth=7;c.strokeStyle=ink;c.stroke();
  c.lineWidth=2;c.strokeStyle=top;c.stroke();
  rect(-10,-13,27,32,side,6,3);
  c.shadowBlur=16;c.shadowColor=cheer<1?"#ff5282":"#ff7037";
  rect(tip-15,-94,30,30,cheer<1?"#ff5282":"#ff7037",15,3);
  c.shadowBlur=0;
  rect(tip-7,-88,8,7,top,4);
  c.restore();
  for(let j=0;j<16;j++)rect(49+j*10,24,5,83,"#413d37",2);
  rect(125,194,78,42,"#d7cfba",1,1);
  for(let j=0;j<25;j++)rect(130+j*2.7,199,1+j%2,23,ink);
  label("PS-01",145,233,10);
  face([-150,-242+lift,-101],"front");
  rect(10,10,280,211,"#bcb39d",14,2);
  rect(19,19,262,193,"#544e41",18,2);
  rect(25,25,250,181,"#121e22",26,3);
  c.save();c.clip();
  const glow=c.createRadialGradient(150,110,5,150,110,150);
  glow.addColorStop(0,"#27534b");glow.addColorStop(1,"#08171a");c.fillStyle=glow;c.fillRect(25,25,250,181);
  // Curved glass catches a soft reflection as the viewer moves.
  const shine=c.createLinearGradient(40+x*48,20,114+x*48,179);
  shine.addColorStop(0,"#deffff47");shine.addColorStop(.34,"#a5fff913");
  shine.addColorStop(.35,"#a5fff900");shine.addColorStop(1,"#00081122");
  rect(25,25,250,181,shine,26);
  c.beginPath();c.moveTo(37,76);c.quadraticCurveTo(33,32,68,34);
  c.lineWidth=3;c.strokeStyle="#e5fffd88";c.stroke();
  const green="#a4ffab";
  c.shadowBlur=12;c.shadowColor="#60ff86";
  function heart(a:number,b:number,size:number){
    const rows=["0110110","1111111","1111111","0111110","0011100","0001000"];
    rows.forEach((row,j)=>[...row].forEach((pixel,i)=>{
      if(pixel==="1")rect(a+i*size,b+j*size,size+.3,size+.3,"#ff7594");
    }));
  }
  if(cheer<1){
    c.shadowColor="#ff2266";
    heart(74,74,7);heart(175,74,7);
    rect(126,141,48,21,green,9);
  } else if(progress>.48){
    label("React.js",56,120,39,green);
    rect(54,144,190*progress,6,green);
  } else if(mode===0){
    const blink=t%3.6>3.42;
    for(const a of [98,181])rect(a+x*25,88+y*18,21,blink?5:37,green,3);
    for(let j=0;j<9;j++)rect(105+j*10,145+Math.min(j,8-j,2)*8,10,9,green);
  } else if(mode===1){
    ["> whoami","  Pranjal","> stack","  React + Python"].forEach((s,i)=>label(s.slice(0,Math.max(0,Math.floor(t*22)-i*11)),44,66+i*33,21,green));
  } else {
    for(let j=0;j<24;j++)rect(43+j*9,110,6,Math.sin(t*4+j*.4)*55,green);
  }
  c.restore();
  for(let i=0;i<42;i++)rect(31,34+i*4,238,1,"#0003");
  rect(22,232,21,15,"#244dfc",2,1);label("PS / 01",51,245,14);
  rect(240,232,35,15,"#fa672d",3,2);
  rect(220,236,10,7,"#6bd674",2,1);
  if(cheer<1){
    c.resetTransform();
    for(let j=0;j<5;j++){
      const phase=Math.max(0,(cheer-j*.07)/(1-j*.07));
      const size=sin(phase*Math.PI)*5;
      if(size>.1)heart(240+(j-2)*(52+phase*39),230-phase*195+sin(j*3)*27,size);
    }
  }
  box(-175,146,-317,350,24,147);
  for(let row=0;row<5;row++){
    for(let col=0;col<15;col++){
      if(row===4 && col>3 && col<10)continue;
      const press=(Math.floor(t*6)%15===col && Math.floor(t*6)%4===row)?5:0;
      const cap=row===0&&col===0?"#f46b2a":col===14?"#345bf9":row===4?"#c5bda7":top;
      box(-164+col*22,135+press,-205-row*25,row===4&&col===3?130:20,11-press,22,"#aca38f",side,cap,1.5);
    }
  }
}
export default function HeroCanvas({mode}:{mode:number}){
  const greeting=useRef(-3000);
  const ref=useRef<HTMLCanvasElement>(null);
  const {reducedMotion}=useTheme();
  useEffect(()=>{
    const canvas=ref.current!;
    const c=canvas.getContext("2d");
    if(!c)return;
    const intro=canvas.closest(".intro")!;
    let frame=0,last=-100,x=0,y=0,tx=0,ty=0;
    const start=performance.now();
    function move(e:PointerEvent){
      tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5;
    }
    function draw(now:number){
      if(!reducedMotion)frame=requestAnimationFrame(draw);
      if(now-last<30||!c)return;
      last=now;x+=(tx-x)*.12;y+=(ty-y)*.12;
      const mobile=innerWidth<=850;
      const offset=mobile?1-canvas.getBoundingClientRect().bottom/innerHeight:-intro.getBoundingClientRect().top/innerHeight;
      const p=reducedMotion?0:Math.min(1,Math.max(0,mobile?offset*1.75:offset*1.25));
      render(c,reducedMotion?3:(now-start)/1000,p*p*(3-2*p),x,y,mode,Math.min(1,(now-greeting.current)/1650));
    }
    const observer=new IntersectionObserver(([entry])=>{
      cancelAnimationFrame(frame);
      if(entry.isIntersecting)draw(performance.now());
    });
    observer.observe(canvas);
    window.addEventListener("pointermove",move);
    return ()=>{observer.disconnect();cancelAnimationFrame(frame);window.removeEventListener("pointermove",move)};
  },[mode,reducedMotion]);
  const screen=<canvas width={640} height={640} ref={ref} role="img" aria-label="Retro computer with a React display, FastAPI middle layer and MariaDB base"/>;
  if(reducedMotion)return screen;
  return <button className="greet" aria-label="Say hello to Buddy" onClick={()=>{greeting.current=performance.now()}}>
    {screen}
    <span>Tap to say hi!</span>
  </button>;
}
