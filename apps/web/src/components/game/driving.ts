import { useWorldOptions } from "./WorldOptions";
import { useEffect, useRef, useState, type MutableRefObject } from "react";
import {
  COLLECTIBLE_CORES,
  INITIAL_CRATES,
  WORLD_BOUNDS,
  WORLD_ZONES,
  type ZoneId,
} from "./worldConfig";
import type {
  AutopilotTarget,
  RoverControlsInput,
  WorldTelemetry,
} from "./WorldScene";

const clamp = (value: number, max = 1) => Math.max(-max, Math.min(max, value));
const spawn = () => ({
  x: 0,
  z: 3.5,
  rot: Math.PI,
  speed: 0,
  steer: 0,
  spin: 0,
  braking: false,
  boost: false,
  crates: INITIAL_CRATES.map(({ position: [x, , z] }) => ({
    x,
    z,
    vx: 0,
    vz: 0,
    angle: 0,
  })),
});
export type Vehicle = ReturnType<typeof spawn>;
interface Inputs {
  controls: MutableRefObject<RoverControlsInput>;
  target: MutableRefObject<AutopilotTarget | null>;
  collected: number[];
  collect: (id: number) => void;
  arrive: (id: ZoneId) => void;
  inspect: (id: ZoneId) => void;
  telemetry: (data: WorldTelemetry) => void;
  manual: () => void;
  enabled: boolean;
  is3D: boolean;
}

export function useDriving(inputs: Inputs) {
  const {options, motion, traffic} = useWorldOptions();
  const [initialCar] = useState(spawn);
  const car = useRef(initialCar);
  const keys = useRef(new Set<string>());
  const previous = useRef<WorldTelemetry | null>(null);
  const elapsed = useRef(0);
  const props = useRef(inputs);
  useEffect(() => {
    props.current = inputs;
  });
  function reset() {
    props.current.manual();
    props.current.target.current = null;
    car.current = spawn();
    elapsed.current = 1;
  }
  useEffect(() => {
    if (!inputs.enabled) return;
    const clear = () => {
      keys.current.clear();
      Object.assign(props.current.controls.current, {
        forward: 0,
        turn: 0,
        boost: false,
      });
    };
    const down = (e: KeyboardEvent) => {
      if (
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        (e.target as HTMLElement)?.closest(
          "input,textarea,select,[contenteditable]",
        )
      )
        return;
      const key = e.key.toLowerCase();
      if (
        (key === "enter" || key === " ") &&
        (e.target as HTMLElement)?.closest("button,a")
      )
        return;
      if (key.startsWith("arrow") || key === " ") e.preventDefault();
      keys.current.add(key);
      if (e.repeat) return;
      if (key === "r") reset();
      if (key === "e" || key === "enter") {
        const { x, z } = car.current;
        const zone = WORLD_ZONES.find(
          (v) =>
            Math.hypot(x - v.position[0], z - v.position[2]) <= v.radius + 0.6,
        );
        if (zone) props.current.inspect(zone.id);
      }
    };
    const up = (e: KeyboardEvent) => keys.current.delete(e.key.toLowerCase());
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    document.addEventListener("visibilitychange",clear);
    return () => {
      clear();
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
      document.removeEventListener("visibilitychange",clear);
    };
  }, [inputs.enabled]);

  function advance(delta: number) {
    const frame=Math.min(.08,delta);

    const steps=Math.max(1,Math.ceil(frame*60));
    for(let i=0;i<steps;i++){
      const target=props.current.target.current;
      step(frame/steps,i===steps-1);
      if(target&&!props.current.target.current) break;
    }
    return car.current;
  }
  function step(dt:number,lastStep:boolean) {
    const s = car.current,
      p = props.current,
      ext = p.controls.current;
    if(p.is3D && options.view === "photo") { motion.current.speed=0; return s; }
    const held = (key: string) => Number(keys.current.has(key));
    const booster = !!(ext.boost || held(" ") || held("shift"));
    const pedal = clamp(
      held("s") || held("arrowdown") || ext.forward<0 ? -1 : booster ? 1 : held("w")+held("arrowup")+ext.forward,
    );
    let turn = clamp(
      held("a") + held("arrowleft") - held("d") - held("arrowright") + ext.turn,
    );
    if ((pedal || turn) && p.target.current) {
      p.target.current = null;
      p.manual();
    }
    const ap = p.target.current;
    const oldSpeed = s.speed;
    const tune = {coupe:[1,1],sedan:[.85,.91],suv:[.72,.76],pickup:[.68,.70]}[options.car];
    const grip = options.weather === "rain" ? .72 : 1;
    const drift = !!held("f") && Math.abs(s.speed)>5;

    s.boost = booster && pedal>0;
    if (ap) {
      const dx = ap.x - s.x,
        dz = ap.z - s.z,
        distance = Math.hypot(dx, dz);
      const diff = Math.atan2(dx, dz) - s.rot;
      const angle = Math.atan2(Math.sin(diff), Math.cos(diff));
      turn = clamp(angle * 2);
      s.rot += clamp(angle, dt * 3);
      // Limit approach speed by remaining braking distance, including sharp U-turns.
      const targetSpeed =
        Math.min(16, Math.sqrt(30 * distance)) * Math.max(0, Math.cos(angle));
      s.speed += clamp(targetSpeed - s.speed, dt * 23);
      if (distance < 0.75) {
        p.target.current = null;
        s.speed = 0;
        p.arrive(ap.zoneId);
      }
    } else {
      if (pedal)
        s.speed += pedal * (s.speed * pedal < 0 ? 30*grip : (s.boost ? 24 : 15)*tune[0]) * dt;
      else s.speed *= Math.exp(-2.15 * dt);
      if (Math.abs(s.speed) < 0.04) s.speed = 0;
      const cap = s.boost ? 22 : Math.max(14.5,oldSpeed-12*dt);
      s.speed = Math.max(-7, Math.min(cap, s.speed));
      s.rot += turn * clamp(s.speed / 4) * 2.5 * tune[1] * (drift ? 1.25 : grip) * dt;
      if(drift) s.speed *= Math.exp(-.65*dt);
    }
    s.steer += (turn * 0.45 - s.steer) * (1 - Math.exp(-12 * dt));
    s.braking = Math.abs(s.speed) < Math.abs(oldSpeed) - 0.02;
    s.spin += (s.speed * dt) / 0.34;
    const limit = WORLD_BOUNDS - 1.6;
    const travel = s.rot - (drift ? turn*.32 : turn*(1-grip)*.12);
    s.x += Math.sin(travel) * s.speed * dt;
    s.z += Math.cos(travel) * s.speed * dt;
    if (Math.max(Math.abs(s.x), Math.abs(s.z)) > limit) {
      motion.current.impact=Math.min(1,Math.abs(s.speed)/12);
      s.speed *= -0.25;
    }
    motion.current.speed=s.speed;
    motion.current.steer=s.steer;
    motion.current.braking=s.braking;
    motion.current.impact*=Math.exp(-8*dt);
    if (p.is3D) for(const other of traffic.current){
      if(!other)continue;
      const dx=s.x-other.x,dz=s.z-other.z,d=Math.hypot(dx,dz);
      if(d>0&&d<2.2){
        s.x=other.x+dx/d*2.2;s.z=other.z+dz/d*2.2;
        motion.current.impact=Math.min(1,Math.abs(s.speed)/10);
        s.speed*=-.18;
      }
    }
    motion.current.x=s.x;motion.current.z=s.z;
    s.x = clamp(s.x, limit);
    s.z = clamp(s.z, limit);
    for (const c of s.crates) {
      const dx = c.x - s.x,
        dz = c.z - s.z,
        d = Math.hypot(dx, dz);
      if (d < 1.7 && d > 0.001) {
        const force = Math.max(4, Math.abs(s.speed) * 0.85);
        c.vx = (dx / d) * force;
        c.vz = (dz / d) * force;
        c.x = s.x + (dx / d) * 1.71;
        c.z = s.z + (dz / d) * 1.71;
      }
      c.x = clamp(c.x + c.vx * dt, limit);
      c.z = clamp(c.z + c.vz * dt, limit);
      c.angle += Math.hypot(c.vx, c.vz) * dt * 0.4;
      c.vx *= Math.exp(-3 * dt);
      c.vz *= Math.exp(-3 * dt);
    }
    if(lastStep) for (const core of COLLECTIBLE_CORES) {
      if (
        !p.collected.includes(core.id) &&
        Math.hypot(core.position[0] - s.x, core.position[2] - s.z) < 1.8
      )
        p.collect(core.id);
    }
    elapsed.current += dt;
    if (elapsed.current > 0.075) {
      elapsed.current = 0;
      const activeZone =
        WORLD_ZONES.find(
          (v) =>
            Math.hypot(s.x - v.position[0], s.z - v.position[2]) <=
            v.radius + 0.6,
        ) ?? null;
      const last=previous.current;
      if(last && last.x===s.x && last.z===s.z && last.rotation===s.rot && last.speed===Math.abs(s.speed) && last.activeZone===activeZone) return s;
      p.telemetry(previous.current={
        x: s.x,
        z: s.z,
        rotation: s.rot,
        speed: Math.abs(s.speed),
        activeZone,
      });
    }
    return s;
  }
  return { advance, reset };
}
