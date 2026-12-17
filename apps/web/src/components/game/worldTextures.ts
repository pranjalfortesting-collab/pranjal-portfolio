import * as THREE from "three";

function createCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  return [canvas, ctx];
}

export function createGroundTexture(isDark: boolean): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const [canvas, ctx] = createCanvas(size);
  const [bumpCanvas, bCtx] = createCanvas(size);

  ctx.fillStyle = isDark ? "#0b1322" : "#78ae70";
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, size, size);

  // Subtle organic ground grain
  for (let i = 0; i < 16000; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = Math.random() * 2.2 + 0.5;
    const shade = Math.random();
    if (isDark) {
      ctx.fillStyle =
        shade > 0.5 ? "rgba(30, 48, 78, 0.25)" : "rgba(4, 8, 16, 0.35)";
    } else {
      ctx.fillStyle =
        shade > 0.5 ? "rgba(255, 255, 255, 0.25)" : "rgba(100, 116, 139, 0.22)";
    }
    ctx.fillRect(x, y, r, r);

    const bVal = Math.floor(110 + shade * 40);
    bCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
    bCtx.fillRect(x, y, r, r);
  }

  // Subtle architectural tile seams
  ctx.strokeStyle = isDark ? "rgba(56, 189, 248, 0.08)" : "rgba(15, 23, 42, 0.08)";
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, size - 2, size - 2);

  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(24, 24);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(24, 24);

  return { map, bumpMap };
}

export function createRoadTexture(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const [canvas, ctx] = createCanvas(size);
  const [bumpCanvas, bCtx] = createCanvas(size);

  // Asphalt base
  ctx.fillStyle = "#1a2232";
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#777777";
  bCtx.fillRect(0, 0, size, size);

  // Asphalt aggregate speckle
  for (let i = 0; i < 14000; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const v = Math.floor(20 + Math.random() * 35);
    ctx.fillStyle = `rgb(${v},${v + 5},${v + 12})`;
    ctx.fillRect(x, y, 1.5, 1.5);

    const bv = Math.floor(95 + Math.random() * 65);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(x, y, 1.5, 1.5);
  }

  // Side curbs
  ctx.fillStyle = "#334155";
  ctx.fillRect(0, 0, 26, size);
  ctx.fillRect(size - 26, 0, 26, size);

  // Glowing cyan edge lines
  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(28, 0, 6, size);
  ctx.fillRect(size - 34, 0, 6, size);

  // Dashed center lane line
  ctx.fillStyle = "rgba(248, 250, 252, 0.75)";
  for (let y = 16; y < size; y += 64) {
    ctx.fillRect(size / 2 - 5, y, 10, 34);
  }

  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(1, 3);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(1, 3);

  return { map, bumpMap };
}

export function createCarbonTexture(): THREE.CanvasTexture {
  const size = 128;
  const [canvas, ctx] = createCanvas(size);

  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 8) {
    for (let x = 0; x < size; x += 8) {
      ctx.fillStyle = (x + y) % 16 === 0 ? "#1e293b" : "#090f1c";
      ctx.fillRect(x, y, 7, 7);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createStoneTexture(): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = createCanvas(size);

  ctx.fillStyle = "#334155";
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 4000; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const shade = Math.floor(40 + Math.random() * 45);
    ctx.fillStyle = `rgb(${shade},${shade + 8},${shade + 18})`;
    ctx.fillRect(x, y, 2, 2);
  }

  ctx.strokeStyle = "rgba(15, 23, 42, 0.4)";
  ctx.lineWidth = 2;
  for (let y = 0; y < size; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
