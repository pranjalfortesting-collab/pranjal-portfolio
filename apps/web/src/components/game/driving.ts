import { useEffect, useRef, type MutableRefObject } from "react";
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
}

export function useDriving(inputs: Inputs) {
  const car = useRef(spawn());
  const keys = useRef(new Set<string>());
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
    return () => {
      clear();
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
    };
  }, [inputs.enabled]);

  function advance(delta: number) {
    const dt = Math.min(0.08, delta);
    const s = car.current,
      p = props.current,
      ext = p.controls.current;
    const held = (key: string) => Number(keys.current.has(key));
    const pedal = clamp(
      held("w") + held("arrowup") - held("s") - held("arrowdown") + ext.forward,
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
    s.boost = !!(ext.boost || held(" "));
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
        s.speed += pedal * (s.speed * pedal < 0 ? 30 : s.boost ? 24 : 15) * dt;
      else s.speed *= Math.exp(-2.15 * dt);
      if (Math.abs(s.speed) < 0.04) s.speed = 0;
      s.speed = Math.max(-7, Math.min(s.boost ? 22 : 14.5, s.speed));
      s.rot += turn * clamp(s.speed / 4) * 2.5 * dt;
    }
    s.steer += (turn * 0.45 - s.steer) * (1 - Math.exp(-12 * dt));
    s.braking = Math.abs(s.speed) < Math.abs(oldSpeed) - 0.02;
    s.spin += (s.speed * dt) / 0.34;
    const limit = WORLD_BOUNDS - 1.6;
    s.x += Math.sin(s.rot) * s.speed * dt;
    s.z += Math.cos(s.rot) * s.speed * dt;
    if (Math.max(Math.abs(s.x), Math.abs(s.z)) > limit) s.speed *= -0.25;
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
    for (const core of COLLECTIBLE_CORES) {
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
      p.telemetry({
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
