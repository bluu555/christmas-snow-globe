import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function toTexture(canvas, rx = 1, ry = 1, srgb = true) {
  const t = new THREE.CanvasTexture(canvas);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 4;
  return t;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawStar(ctx, cx, cy, R, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r : R;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const px = cx + Math.cos(a) * rad;
    const py = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

/** Scalloped cedar roof shingles (rows vary along canvas Y) */
export function createShingleTexture() {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#26120d';
  ctx.fillRect(0, 0, 256, 256);
  const rows = 8;
  const rh = 256 / rows;
  const sw = 32;
  for (let row = rows - 1; row >= 0; row--) {
    const off = (row % 2) * (sw / 2);
    for (let x = -sw; x < 256 + sw; x += sw) {
      const v = Math.random();
      ctx.fillStyle = `rgb(${(112 + v * 42) | 0},${(36 + v * 18) | 0},${(28 + v * 12) | 0})`;
      const sx = x + off + 1;
      const sy = row * rh;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + sw - 2, sy);
      ctx.lineTo(sx + sw - 2, sy + rh * 0.62);
      ctx.quadraticCurveTo(sx + (sw - 2) / 2, sy + rh * 1.15, sx, sy + rh * 0.62);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,215,190,0.07)';
      ctx.fillRect(sx + 3, sy + 2, sw - 8, 3);
    }
  }
  return toTexture(c);
}

/** Irregular fieldstone masonry */
export function createStoneTexture() {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#3d3936';
  ctx.fillRect(0, 0, 256, 256);
  let y = 0;
  while (y < 256) {
    const h = 22 + Math.random() * 16;
    let x = -Math.random() * 30;
    while (x < 256) {
      const w = 28 + Math.random() * 32;
      const g = 92 + Math.random() * 52;
      ctx.fillStyle = `rgb(${g | 0},${(g - 5) | 0},${(g - 12) | 0})`;
      roundRect(ctx, x + 2, y + 2, w - 4, h - 4, 6);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      roundRect(ctx, x + 5, y + 3, w - 12, (h - 6) * 0.38, 4);
      ctx.fill();
      x += w;
    }
    y += h;
  }
  return toTexture(c);
}

/** Cut log end-grain rings */
export function createLogEndTexture() {
  const [c, ctx] = makeCanvas(128, 128);
  ctx.fillStyle = '#3f2616';
  ctx.fillRect(0, 0, 128, 128);
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 58);
  g.addColorStop(0, '#dcb57f');
  g.addColorStop(0.8, '#c0925c');
  g.addColorStop(1, '#8a5d36');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(64, 64, 55, 0, Math.PI * 2);
  ctx.fill();
  for (let r = 6; r < 53; r += 4 + Math.random() * 2) {
    ctx.strokeStyle = `rgba(110,70,35,${0.22 + Math.random() * 0.25})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(64 + Math.random(), 64 + Math.random(), r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(60,35,15,0.6)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(64, 64);
  ctx.lineTo(108, 42);
  ctx.stroke();
  return toTexture(c);
}

/** Log bark side: grain runs along canvas Y (= cylinder length) */
export function createLogBarkTexture() {
  const [c, ctx] = makeCanvas(128, 256);
  ctx.fillStyle = '#d6b08a';
  ctx.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 70; i++) {
    const x = Math.random() * 128;
    const dark = Math.random() < 0.55;
    ctx.strokeStyle = dark ? `rgba(70,40,20,${0.1 + Math.random() * 0.2})` : `rgba(255,238,215,${0.08 + Math.random() * 0.14})`;
    ctx.lineWidth = 1 + Math.random() * 2.5;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + 4, 80, x - 4, 170, x + 2, 256);
    ctx.stroke();
  }
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = 'rgba(60,32,14,0.45)';
    ctx.beginPath();
    ctx.ellipse(Math.random() * 128, Math.random() * 256, 4, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  return toTexture(c);
}

/** Vertical wooden planks */
export function createPlankTexture(base = '#6b3f24', planks = 5) {
  const [c, ctx] = makeCanvas(128, 128);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 128, 128);
  const w = 128 / planks;
  for (let i = 0; i < planks; i++) {
    const sh = (Math.random() - 0.5) * 0.18;
    ctx.fillStyle = sh > 0 ? `rgba(255,225,190,${sh})` : `rgba(0,0,0,${-sh})`;
    ctx.fillRect(i * w, 0, w, 128);
    ctx.fillStyle = 'rgba(20,10,4,0.6)';
    ctx.fillRect(i * w, 0, 2, 128);
    for (let k = 0; k < 5; k++) {
      ctx.strokeStyle = 'rgba(40,20,8,0.18)';
      ctx.lineWidth = 1;
      const x = i * w + 4 + Math.random() * (w - 8);
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + 3, 40, x - 3, 90, x + 1, 128);
      ctx.stroke();
    }
  }
  return toTexture(c);
}

/** Warm cabin window interior with drawn curtains, valance and a candle */
export function createWindowTexture() {
  const [c, ctx] = makeCanvas(128, 128);
  const g = ctx.createRadialGradient(64, 84, 4, 64, 70, 92);
  g.addColorStop(0, '#fff3cc');
  g.addColorStop(0.45, '#ffbb5c');
  g.addColorStop(1, '#b8571c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  for (const side of [0, 1]) {
    ctx.save();
    if (side) {
      ctx.translate(128, 0);
      ctx.scale(-1, 1);
    }
    const cg = ctx.createLinearGradient(0, 0, 36, 0);
    cg.addColorStop(0, '#6e1a1a');
    cg.addColorStop(1, '#b4422e');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(38, 0);
    ctx.quadraticCurveTo(16, 62, 30, 128);
    ctx.lineTo(0, 128);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(50,8,8,0.45)';
    for (let i = 6; i < 30; i += 7) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.quadraticCurveTo(i * 0.5, 60, i * 0.8, 128);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.fillStyle = '#8a2722';
  ctx.fillRect(0, 0, 128, 13);
  ctx.fillStyle = 'rgba(80,35,10,0.6)';
  ctx.fillRect(57, 104, 14, 24);
  ctx.fillStyle = '#fff8d8';
  ctx.beginPath();
  ctx.ellipse(64, 97, 3.5, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  return toTexture(c);
}

/** Birch bark: horizontal lenticels around the trunk */
export function createBirchTexture() {
  const [c, ctx] = makeCanvas(64, 256);
  ctx.fillStyle = '#ece7dc';
  ctx.fillRect(0, 0, 64, 256);
  for (let i = 0; i < 60; i++) {
    ctx.fillStyle = 'rgba(150,140,125,0.22)';
    ctx.fillRect(Math.random() * 64, Math.random() * 256, 10 + Math.random() * 20, 1);
  }
  for (let i = 0; i < 38; i++) {
    ctx.fillStyle = `rgba(28,26,24,${0.55 + Math.random() * 0.4})`;
    ctx.beginPath();
    ctx.ellipse(Math.random() * 64, Math.random() * 256, 3 + Math.random() * 11, 0.8 + Math.random() * 1.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  return toTexture(c);
}

/** Diagonal candy stripes (seamless) */
export function createStripeTexture(c1 = '#fbf7f0', c2 = '#d21f2f', n = 6) {
  const [c, ctx] = makeCanvas(128, 128);
  ctx.fillStyle = c1;
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = c2;
  const p = 128 / n;
  for (let i = -n * 2; i < n * 2; i++) {
    const x = i * p;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + p / 2, 0);
    ctx.lineTo(x + p / 2 + 128, 128);
    ctx.lineTo(x + 128, 128);
    ctx.closePath();
    ctx.fill();
  }
  return toTexture(c);
}

/** Chunky knit stripes. vertical=true => bands vary along canvas X */
export function createKnitTexture(colors = ['#c3262f', '#f3e9d6'], bands = 4, vertical = true) {
  const [c, ctx] = makeCanvas(128, 128);
  const bw = 128 / (bands * 2);
  for (let i = 0; i < bands * 2; i++) {
    ctx.fillStyle = colors[i % colors.length];
    if (vertical) ctx.fillRect(i * bw, 0, bw, 128);
    else ctx.fillRect(0, i * bw, 128, bw);
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.13)';
  ctx.lineWidth = 1;
  for (let y = 0; y < 128; y += 6) {
    for (let x = 0; x < 128; x += 6) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 3, y + 5);
      ctx.lineTo(x + 6, y);
      ctx.stroke();
    }
  }
  return toTexture(c);
}

/** Cozy red-green tartan */
export function createPlaidTexture() {
  const [c, ctx] = makeCanvas(128, 128);
  ctx.fillStyle = '#9b1b25';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = 'rgba(22,66,44,0.6)';
  for (let i = 0; i < 128; i += 32) {
    ctx.fillRect(i + 8, 0, 12, 128);
    ctx.fillRect(0, i + 8, 128, 12);
  }
  ctx.fillStyle = 'rgba(10,10,12,0.35)';
  for (let i = 0; i < 128; i += 32) {
    ctx.fillRect(i + 26, 0, 3, 128);
    ctx.fillRect(0, i + 26, 128, 3);
  }
  ctx.fillStyle = 'rgba(240,200,110,0.6)';
  for (let i = 0; i < 128; i += 32) {
    ctx.fillRect(i + 2, 0, 1.5, 128);
    ctx.fillRect(0, i + 2, 128, 1.5);
  }
  return toTexture(c);
}

function drawHollyLeaf(ctx, x, y, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  const L = 17;
  const Wd = 6.5;
  const pts = 8;
  ctx.beginPath();
  for (let k = 0; k <= pts; k++) {
    const t = k / pts;
    const spike = k % 2 === 0 ? 1.3 : 0.75;
    ctx.lineTo(-L + t * 2 * L, -Math.sin(t * Math.PI) * Wd * spike);
  }
  for (let k = pts; k >= 0; k--) {
    const t = k / pts;
    const spike = k % 2 === 0 ? 1.3 : 0.75;
    ctx.lineTo(-L + t * 2 * L, Math.sin(t * Math.PI) * Wd * spike);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,35,10,0.6)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-L + 2, 0);
  ctx.lineTo(L - 2, 0);
  ctx.stroke();
  ctx.restore();
}

/** Carved walnut band with gold-inlaid holly vine */
export function createReliefBandTexture() {
  const [c, ctx] = makeCanvas(1024, 128);
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, '#24130a');
  g.addColorStop(0.5, '#432719');
  g.addColorStop(1, '#24130a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 128);
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = `rgba(${Math.random() < 0.5 ? '15,6,2' : '120,76,44'},0.08)`;
    ctx.fillRect(0, Math.random() * 128, 1024, 1 + Math.random() * 2);
  }
  ctx.fillStyle = '#d6ae5c';
  ctx.fillRect(0, 9, 1024, 3);
  ctx.fillRect(0, 116, 1024, 3);
  ctx.fillStyle = 'rgba(214,174,92,0.55)';
  ctx.fillRect(0, 16, 1024, 1);
  ctx.fillRect(0, 111, 1024, 1);
  ctx.strokeStyle = '#c99f4c';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let x = 0; x <= 1024; x += 4) {
    const y = 64 + Math.sin((x / 1024) * Math.PI * 8) * 20;
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  for (let i = 0; i < 16; i++) {
    const x = i * 64 + 32;
    const y = 64 + Math.sin((x / 1024) * Math.PI * 8) * 20;
    const dir = i % 2 ? 1 : -1;
    drawHollyLeaf(ctx, x - 10, y + dir * 13, dir * 0.55, '#d8b062');
    drawHollyLeaf(ctx, x + 12, y + dir * 11, -dir * 0.35, '#c9a253');
    for (const [bx, by] of [[0, 0], [6, 3], [-5, 4]]) {
      ctx.fillStyle = '#b3242c';
      ctx.beginPath();
      ctx.arc(x + bx, y + dir * 4 + by, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,220,200,0.6)';
      ctx.beginPath();
      ctx.arc(x + bx - 1, y + dir * 4 + by - 1, 1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return toTexture(c, 3, 1);
}

/** Frozen pond ice with skate scratches and frosty rim */
export function createIceTexture() {
  const [c, ctx] = makeCanvas(256, 256);
  const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 128);
  g.addColorStop(0, '#8db8dc');
  g.addColorStop(0.62, '#b8d6ee');
  g.addColorStop(0.9, '#e8f3ff');
  g.addColorStop(1, '#ffffff');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 26; i++) {
    ctx.strokeStyle = `rgba(255,255,255,${0.12 + Math.random() * 0.22})`;
    ctx.lineWidth = 0.8 + Math.random();
    ctx.beginPath();
    const cx = 128 + (Math.random() - 0.5) * 80;
    const cy = 128 + (Math.random() - 0.5) * 80;
    const r = 20 + Math.random() * 70;
    const a = Math.random() * Math.PI * 2;
    ctx.arc(cx, cy, r, a, a + 0.6 + Math.random() * 1.6);
    ctx.stroke();
  }
  for (let i = 0; i < 7; i++) {
    ctx.strokeStyle = 'rgba(255,255,255,0.32)';
    ctx.lineWidth = 0.7;
    let x = 128 + (Math.random() - 0.5) * 120;
    let y = 128 + (Math.random() - 0.5) * 120;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let k = 0; k < 5; k++) {
      x += (Math.random() - 0.5) * 30;
      y += (Math.random() - 0.5) * 30;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  const t = toTexture(c);
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

/** Gift wrapping paper patterns */
export function createGiftPaperTexture(base, accent, style = 'dots') {
  const [c, ctx] = makeCanvas(128, 128);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = accent;
  ctx.strokeStyle = accent;
  if (style === 'dots') {
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        ctx.beginPath();
        ctx.arc(x * 16 + (y % 2) * 8 + 4, y * 16 + 8, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (style === 'stripes') {
    ctx.lineWidth = 6;
    for (let i = -8; i < 16; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 16, 0);
      ctx.lineTo(i * 16 + 128, 128);
      ctx.stroke();
    }
  } else if (style === 'stars') {
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) drawStar(ctx, x * 32 + (y % 2) * 16 + 8, y * 32 + 16, 7, 3);
    }
  } else if (style === 'snow') {
    ctx.lineWidth = 1.6;
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        const cx = x * 32 + (y % 2) * 16 + 8;
        const cy = y * 32 + 16;
        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(a) * 7, cy + Math.sin(a) * 7);
          ctx.stroke();
        }
      }
    }
  }
  return toTexture(c);
}

/** Carved wooden sign board */
export function createSignTexture(text) {
  const [c, ctx] = makeCanvas(512, 128);
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, '#93613a');
  g.addColorStop(1, '#6a4224');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 128);
  for (let i = 0; i < 26; i++) {
    ctx.fillStyle = 'rgba(40,20,8,0.16)';
    ctx.fillRect(0, Math.random() * 128, 512, 1 + Math.random() * 2);
  }
  ctx.strokeStyle = 'rgba(40,20,8,0.7)';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 504, 120);
  let size = 66;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  do {
    ctx.font = `bold ${size}px Georgia, "Times New Roman", serif`;
    size -= 3;
  } while (ctx.measureText(text).width > 450 && size > 20);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillText(text, 259, 70);
  ctx.fillStyle = '#f7ecd2';
  ctx.fillText(text, 256, 67);
  const t = toTexture(c);
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}
