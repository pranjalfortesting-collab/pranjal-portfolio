"use client";

import { useEffect, useRef } from "react";
import {
  WORLD_ZONES,
  COLLECTIBLE_CORES,
  INITIAL_CRATES,
  WORLD_BOUNDS,
  type ZoneId,
} from "./worldConfig";
import type { Vehicle } from "./driving";

type Pen = CanvasRenderingContext2D;
const tau = Math.PI * 2;
function dot(c: Pen, x: number, y: number, r: number, color: string) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fill();
}
function box(
  c: Pen,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  color: string | CanvasGradient,
) {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}

// Bake the scenery once per lighting change. Units on the map are metres.
function landscape(night: boolean) {
  const tile = document.createElement("canvas");
  tile.width = tile.height = 2400;
  const c = tile.getContext("2d")!;
  c.scale(25, 25);
  c.translate(48, 48);
  c.fillStyle = night ? "#153b36" : "#87b57a";
  c.fillRect(-48, -48, 96, 96);
  let seed = 312;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let n = 0; n < 5200; n++) {
    dot(
      c,
      rand() * 96 - 48,
      rand() * 96 - 48,
      rand() * 0.24,
      n % 2 ? "#134f4222" : "#fff9be24",
    );
  }
  const roads = [
    [0, -32, 0, 32],
    [-32, 0, 32, 0],
    [-19, -16, 19, 16],
    [19, -16, -19, 16],
    [-19, -16, 19, -16],
    [-19, -16, -19, 16],
    [19, -16, 19, 16],
    [-19, 16, 19, 16],
    [-19, 16, 0, 25],
    [19, 16, 0, 25],
  ];
  for (const [width, color] of [
    [6.3, "#26454466"],
    [6, "#e2d7b9"],
    [5.45, "#293443"],
    [5.1, night ? "#202c42" : "#505b68"],
  ] as const) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineCap = "round";
    c.beginPath();
    for (const [x, y, a, b] of roads) {
      c.moveTo(x, y);
      c.lineTo(a, b);
    }
    c.stroke();
  }
  c.lineCap = "butt";
  for (const [x, y, a, b] of roads) {
    c.save();
    c.translate(x, y);
    c.rotate(Math.atan2(b - y, a - x));
    const d = Math.hypot(a - x, b - y);
    c.fillStyle = "#fff7ce9e";
    for (let i = 1; i < d - 1; i += 2.2) c.fillRect(i, -0.054, 1.15, 0.108);
    for (const side of [-1, 1]) {
      for (let i = 1; i < d - 1; i += 3.4)
        c.fillRect(i, side * 2.25, 0.22, 0.09);
    }
    c.restore();
  }
  // Low curbs, planted medians and broadleaf canopies.
  for (const side of [-1, 1])
    for (const dir of [-1, 1]) {
      for (const [x, y] of [
        [6.8, 10.8],
        [8.6, 12.1],
        [4.4, 10.5],
        [12, 4.3],
        [14.1, 5.6],
        [15.2, 4.1],
      ]) {
        const tx = x * side,
          ty = y * dir;
        dot(c, tx + 0.22, ty + 0.26, 0.78, "#17242355");
        dot(c, tx, ty, 0.78, night ? "#0e4537" : "#235e43");
        dot(c, tx - 0.1, ty - 0.1, 0.63, night ? "#266858" : "#549c53");
        for (let i = 0; i < 5; i++)
          dot(
            c,
            tx + rand() * 0.8 - 0.5,
            ty + rand() * 0.6 - 0.45,
            0.13,
            night ? "#54966f" : "#a3d46b",
          );
      }
    }
  for (let i = 0; i < 880; i++) {
    const x = rand() * 80 - 40,
      y = rand() * 80 - 40,
      r = 0.45 + rand() * 0.82;
    if (
      roads.some(([a, b, d, e]) => {
        const t = Math.max(
          0,
          Math.min(
            1,
            ((x - a) * (d - a) + (y - b) * (e - b)) /
              ((d - a) ** 2 + (e - b) ** 2),
          ),
        );
        return Math.hypot(x - a - t * (d - a), y - b - t * (e - b)) < 3.35 + r;
      }) ||
      WORLD_ZONES.some(
        (z) => Math.hypot(x - z.position[0], y - z.position[2]) < z.radius + 1,
      )
    )
      continue;
    dot(c, x + 0.35, y + 0.51, r * 1.13, "#0c282945");
    dot(c, x, y, r, "#154f40");
    dot(
      c,
      x - 0.07,
      y - 0.12,
      r * 0.88,
      night ? "#1b5b52" : i % 2 ? "#36835a" : "#479555",
    );
    dot(c, x - r * 0.21, y - r * 0.24, r * 0.61, night ? "#287166" : "#70b765");
    dot(c, x - r * 0.4, y - r * 0.46, r * 0.23, "#ecffad55");
  }
  for (const z of WORLD_ZONES) {
    const [x, , y] = z.position;
    dot(c, x, y, z.radius, "#e8dfc8");
    dot(c, x, y, z.radius - 0.24, "#2b3845");
    dot(c, x, y, z.radius - 0.43, night ? "#26324a" : "#56636d");
    c.save();
    c.translate(x, y);
    // Painted badges sit flush with the road so the car can drive over them.
    dot(c, 0, 0, 1.99, "#14263744");
    dot(c, 0, 0, 1.85, "#839aae25");
    c.fillStyle = "#fffef2ae";
    c.font = "bold 1.55px monospace";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(
      ["PS", "</>", "{ }", "CV", "AI", "@"][WORLD_ZONES.indexOf(z)],
      0,
      0,
    );
    c.strokeStyle = z.color;
    c.lineWidth = 0.13;
    c.setLineDash([0.75, 0.28]);
    c.beginPath();
    c.arc(0, 0, z.radius - 0.8, 0, tau);
    c.stroke();
    c.setLineDash([]);
    c.lineWidth = 0.06;
    c.beginPath();
    c.arc(0, 0, 1.95, 0, tau);
    c.stroke();
    c.restore();
    for (let j = 0; j < 8; j++) {
      const angle = (j * tau) / 8 + 0.36,
        rad = z.radius - 0.55;
      dot(
        c,
        x + rad * Math.cos(angle),
        y + rad * Math.sin(angle),
        0.12,
        "#fff7c2",
      );
    }
  }
  c.strokeStyle = "#ffc17d";
  c.lineWidth = 0.18;
  c.setLineDash([1, 0.6]);
  c.strokeRect(
    -WORLD_BOUNDS,
    -WORLD_BOUNDS,
    2 * WORLD_BOUNDS,
    2 * WORLD_BOUNDS,
  );
  return tile;
}

// Local coordinates face up. Painted highlights, glazing and tyres remain separate.
function drawCoupe(c: Pen, s: Vehicle, night: boolean) {
  c.save();
  c.rotate(Math.PI - s.rot);
  c.scale(0.01, 0.01);
  if (night) {
    const light = c.createLinearGradient(0, -165, 0, -780);
    light.addColorStop(0, "#ffffcccc");
    light.addColorStop(1, "#fff4c300");
    c.fillStyle = light;
    c.beginPath();
    c.moveTo(-78, -168);
    c.lineTo(-255, -780);
    c.lineTo(255, -780);
    c.lineTo(78, -168);
    c.fill();
  }
  box(c, -94, -177, 206, 397, 52, "#0b131b77");
  for (const d of [-1, 1]) {
    for (const y of [-117, 120]) {
      c.save();
      c.translate(d * 85, y);
      c.rotate(y < 0 ? -s.steer : 0);
      box(c, -15, -33, 30, 66, 7, "#12151c");
      c.restore();
    }
    box(c, d * 92 - 17, -67, 34, 18, 7, "#111c29");
    box(c, d * 92 - 15, -67, 30, 11, 6, "#ff8036");
    if (s.boost && s.speed > 1) {
      const flame = c.createLinearGradient(0, 186, 0, 290);
      flame.addColorStop(0, "#c7faff");
      flame.addColorStop(0.4, "#21b7ff");
      flame.addColorStop(1, "#278bff00");
      box(c, d * 55 - 10, 186, 20, 104, 10, flame);
    }
  }
  box(c, -92, -193, 184, 386, 44, "#202734");
  const paint = c.createLinearGradient(-90, 0, 90, 0);
  ["#b93410", "#ff8539", "#ff5819", "#ff5819", "#ffae50", "#d4390c"].forEach(
    (v, i) => paint.addColorStop(i / 5, v),
  );
  box(c, -88, -188, 176, 370, 39, paint);
  for (const d of [-1, 1]) {
    box(c, d * 14 - 9, -186, 18, 365, 3, "#f9f0d1");
    box(c, d * 54 - 19, -173, 38, 17, 7, "#162c3e");
    box(c, d * 54 - 16, -172, 32, 9, 4, "#faffee");
    box(c, d * 49 - 7, -134, 14, 33, 5, "#452929");
    box(c, d * 53 - 23, 161, 46, 15, 4, s.braking ? "#ffb089" : "#b60e1b");
    box(c, d * 53 - 18, 164, 36, 5, 2, "#ff454d");
  }
  box(c, -76, -93, 152, 222, 37, "#102130");
  const glass = c.createLinearGradient(-35, -89, 32, 114);
  glass.addColorStop(0, "#80bacc");
  glass.addColorStop(0.21, "#294256");
  glass.addColorStop(0.72, "#142337");
  glass.addColorStop(1, "#53819a");
  box(c, -69, -86, 138, 205, 34, glass);
  c.fillStyle = "#daeeff55";
  c.beginPath();
  c.moveTo(-50, -81);
  c.lineTo(30, -81);
  c.lineTo(-16, -31);
  c.lineTo(-62, -31);
  c.fill();
  box(c, -59, -28, 118, 107, 18, paint);
  for (const x of [-23, 5]) box(c, x, -28, 18, 107, 2, "#fff5d6");
  for (let i = 0; i < 4; i++) box(c, -51, 88 + i * 7, 102, 2, 1, "#121d2c99");
  box(c, -87, 140, 174, 13, 5, "#18212b");
  box(c, -83, 140, 166, 3, 1, "#637384");
  box(c, -23, 169, 46, 15, 3, "#ffefba");
  c.fillStyle = "#15171b";
  c.font = "bold 13px monospace";
  c.textAlign = "center";
  c.fillText("PS", 0, 181);
  c.restore();
}

interface Props {
  advance: (dt: number) => Vehicle;
  theme: "light" | "dark";
  wide: boolean;
  collected: number[];
  select: (id: ZoneId) => void;
}
export function MapDrive(props: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const current = useRef(props);
  useEffect(() => {
    current.current = props;
  });
  const night = props.theme === "dark";
  useEffect(() => {
    const element = ref.current;
    const context = element?.getContext("2d");
    if(!element || !context)return;
    const canvas=element, c=context;
    const map = landscape(night);
    let frame = 0,
      last = performance.now();
    let labels: { x: number; y: number; width: number; id: ZoneId }[] = [];
    const click = (event: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const hit = labels.find(
        (l) =>
          Math.abs(event.clientX - rect.left - l.x) < l.width / 2 &&
          Math.abs(event.clientY - rect.top - l.y) < 18,
      );
      if (hit) current.current.select(hit.id);
    };
    function draw(now: number) {
      if (now - last < 1000 / 65) {
        frame = requestAnimationFrame(draw);
        return;
      }
      const { advance, wide, collected } = current.current;
      const s = advance((now - last) / 1000);
      last = now;
      const w = canvas.clientWidth,
        h = canvas.clientHeight,
        dpr = Math.min(2, devicePixelRatio);
      const scale = wide
        ? Math.max(4, Math.min(w / 55, h / 65))
        : Math.max(18, Math.min(40, w / 24, h / 23));
      if (
        canvas.width !== Math.round(w * dpr) ||
        canvas.height !== Math.round(h * dpr)
      ) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      const cx = w / 2 - (wide ? 0 : s.x * scale),
        cy = h * (w < 640 ? 0.46 : 0.51) - (wide ? 4 : s.z) * scale;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.fillStyle = night ? "#10222b" : "#587958";
      c.fillRect(0, 0, w, h);
      c.save();
      c.translate(cx, cy);
      c.scale(scale, scale);
      c.drawImage(map, -48, -48, 96, 96);
      for (const core of COLLECTIBLE_CORES) {
        if (collected.includes(core.id)) continue;
        c.save();
        c.translate(core.position[0], core.position[2]);
        dot(c, 0, 0, 0.93 + 0.14 * Math.sin(now / 320), "#ffe07333");
        c.rotate(tau / 8);
        box(c, -0.49, -0.49, 0.98, 0.98, 0.1, "#93530a");
        box(c, -0.4, -0.4, 0.8, 0.8, 0.1, "#ffcc34");
        box(c, -0.32, -0.32, 0.41, 0.41, 0.06, "#fff3a9");
        c.restore();
      }
      s.crates.forEach(({ x, z, angle }, i) => {
        c.save();
        c.translate(x, z);
        c.rotate(angle);
        box(c, -0.48, -0.48, 0.98, 0.98, 0.09, "#202d3e");
        box(c, -0.4, -0.4, 0.8, 0.8, 0.06, INITIAL_CRATES[i].color);
        c.rotate(tau / 8);
        box(c, -0.5, -0.055, 1, 0.11, 0, "#13243888");
        box(c, -0.055, -0.5, 0.11, 1, 0, "#13243888");
        c.restore();
      });
      c.translate(s.x, s.z);
      drawCoupe(c, s, night);
      c.restore();
      c.font = wide ? "600 11px system-ui" : "600 14px system-ui";
      labels = WORLD_ZONES.map((z) => {
        const x = cx + z.position[0] * scale,
          y = cy + (z.position[2] - 3.1) * scale;
        const text = wide ? z.title.split(" ")[0] : z.title,
          width = c.measureText(text).width + 32;
        const nearCar =
          Math.hypot(x - (cx + s.x * scale), y - (cy + s.z * scale)) <
          Math.max(scale * 2.25, 30);
        c.globalAlpha = nearCar ? 0.22 : 1;
        box(c, x - width / 2, y - 16, width, 32, 10, "#111c30ef");
        dot(c, x - width / 2 + 13, y, 4, z.color);
        c.textAlign = "center";
        c.fillStyle = "#fff";
        c.fillText(text, x + 6, y + 4);
        c.globalAlpha = 1;
        return { x, y, width, id: z.id };
      });
      if (wide) {
        dot(c, cx + s.x * scale, cy + s.z * scale, 5, "#ff692e");
        c.strokeStyle = "#ffffff";
        c.lineWidth = 2;
        c.stroke();
      }
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    canvas.addEventListener("click", click);
    return () => {
      cancelAnimationFrame(frame);
      canvas.removeEventListener("click", click);
    };
  }, [night]);
  return (
    <canvas
      className="block h-full w-full"
      ref={ref}
      aria-label="2D driving map. Use WASD or the on-screen driving controls."
    />
  );
}
