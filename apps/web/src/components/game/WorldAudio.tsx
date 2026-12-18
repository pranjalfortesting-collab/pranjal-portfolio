import { useEffect } from "react";
import { useWorldOptions } from "./WorldOptions";

export function WorldAudio() {
  const {options,motion}=useWorldOptions();
  useEffect(()=>{
    if(!options.sound)return;
    const context=new AudioContext();
    const master=context.createGain();master.gain.value=.065;master.connect(context.destination);
    const engine=context.createOscillator();engine.type="sawtooth";
    const filter=context.createBiquadFilter();filter.type="lowpass";filter.frequency.value=280;
    const motor=context.createGain();motor.gain.value=.24;
    engine.connect(filter).connect(motor).connect(master);engine.start();
    const buffer=context.createBuffer(1,context.sampleRate*2,context.sampleRate);
    const samples=buffer.getChannelData(0);
    for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
    const noise=context.createBufferSource();noise.buffer=buffer;noise.loop=true;
    const roadFilter=context.createBiquadFilter();roadFilter.type="lowpass";roadFilter.frequency.value=950;
    const road=context.createGain();road.gain.value=0;
    noise.connect(roadFilter).connect(road).connect(master);noise.start();
    const bird=context.createOscillator();bird.type="sine";
    const birds=context.createGain();birds.gain.value=0;bird.connect(birds).connect(master);bird.start();
    let frame=0,active=true;
    const unlock=()=>void context.resume();
    window.addEventListener("pointerdown",unlock);
    void context.resume();
    function update(){
      if(!active)return;
      const now=context.currentTime,s=motion.current;
      engine.frequency.setTargetAtTime(30+Math.abs(s.speed)*8,now,.12);
      motor.gain.setTargetAtTime(.16+Math.min(.2,Math.abs(s.speed)*.012)+s.impact*.7,now,.08);
      road.gain.setTargetAtTime((options.weather==="rain"?.22:.015)+Math.abs(s.speed)*.006+(s.braking?.05:0),now,.15);
      const chirp=options.weather==="clear"&&options.time!=="night"&&now%9<.5;
      bird.frequency.setTargetAtTime(2100+Math.sin(now*34)*500,now,.015);
      birds.gain.setTargetAtTime(chirp?.05:0,now,.03);
      frame=requestAnimationFrame(update);
    }
    update();
    const visibility=()=>{if(document.hidden)void context.suspend();else void context.resume();};
    document.addEventListener("visibilitychange",visibility);
    return ()=>{active=false;cancelAnimationFrame(frame);window.removeEventListener("pointerdown",unlock);document.removeEventListener("visibilitychange",visibility);void context.close();};
  },[options.sound,options.weather,options.time,motion]);
  return null;
}
