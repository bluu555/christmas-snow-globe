import * as THREE from 'three';

/**
 * Procedural dark walnut wood grain texture for the turned pedestal base
 */
export function createWalnutTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Rich walnut base gradient
  const grad = ctx.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0, '#3a2214');
  grad.addColorStop(0.25, '#4b2c1a');
  grad.addColorStop(0.5, '#351e12');
  grad.addColorStop(0.75, '#4f2f1c');
  grad.addColorStop(1, '#3a2214');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle horizontal wood rings / grain streaks
  for (let i = 0; i < 160; i++) {
    const y = (i / 160) * 512 + (Math.sin(i * 1.7) * 4);
    const alpha = 0.04 + (i % 5) * 0.018;
    ctx.strokeStyle = i % 2 === 0 ? `rgba(22, 10, 4, ${alpha})` : `rgba(118, 74, 42, ${alpha * 0.85})`;
    ctx.lineWidth = 1 + (i % 3);
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= 512; x += 32) {
      const wave = Math.sin((x / 512) * Math.PI * 2 + i * 0.35) * 4.5;
      ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }

  // Fine lacquer satin sheen variation
  for (let i = 0; i < 600; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    ctx.fillStyle = `rgba(255, 220, 180, ${Math.random() * 0.025})`;
    ctx.fillRect(x, y, 18 + Math.random() * 40, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Brushed antique brass texture
 */
export function createBrassTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 512, 128);
  grad.addColorStop(0, '#c79b44');
  grad.addColorStop(0.35, '#e8c776');
  grad.addColorStop(0.55, '#b88933');
  grad.addColorStop(0.8, '#e3be68');
  grad.addColorStop(1, '#ba8c36');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 128);

  for (let i = 0; i < 240; i++) {
    const y = Math.random() * 128;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,248,220,0.09)' : 'rgba(92,62,14,0.09)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Dynamic engraved brass plaque texture for the pedestal front
 */
export function createPlaqueCanvasTexture(initialText = 'Merry Christmas 2026') {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  function draw(rawText) {
    const text = (rawText || 'Merry Christmas 2026').trim();
    ctx.clearRect(0, 0, 1024, 256);

    // Antique brass plate background
    const bg = ctx.createLinearGradient(0, 0, 1024, 256);
    bg.addColorStop(0, '#b98b34');
    bg.addColorStop(0.22, '#e2be67');
    bg.addColorStop(0.5, '#f0d386');
    bg.addColorStop(0.78, '#d4ab51');
    bg.addColorStop(1, '#a97b28');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1024, 256);

    // Horizontal brushed lines
    for (let i = 0; i < 180; i++) {
      const y = (i / 180) * 256;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 250, 224, 0.06)' : 'rgba(78, 52, 12, 0.06)';
      ctx.fillRect(0, y, 1024, 1);
    }

    // Subtle dark vignette at edges for bevel depth
    const edgeGrad = ctx.createRadialGradient(512, 128, 120, 512, 128, 560);
    edgeGrad.addColorStop(0, 'rgba(255,255,255,0)');
    edgeGrad.addColorStop(1, 'rgba(72, 42, 6, 0.36)');
    ctx.fillStyle = edgeGrad;
    ctx.fillRect(0, 0, 1024, 256);

    // Double ornamental border
    ctx.strokeStyle = 'rgba(74, 46, 12, 0.72)';
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, 988, 220);

    ctx.strokeStyle = 'rgba(255, 244, 205, 0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(26, 26, 972, 204);

    // Corner ornamental brass rivets & delicate stars
    const drawFourPointStar = (cx, cy, r) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? r : r * 0.32;
        const a = (i * Math.PI) / 4;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(72, 44, 10, 0.68)';
      ctx.fill();
      ctx.restore();
    };
    drawFourPointStar(70, 128, 15);
    drawFourPointStar(954, 128, 15);

    // Auto-fit typography (handles English serif & Chinese cleanly)
    const hasCJK = /[\u4e00-\u9fff]/.test(text);
    const fontFamily = hasCJK
      ? '"Noto Serif SC", "Songti SC", "STSong", "SimSun", Georgia, serif'
      : 'Georgia, "Times New Roman", "Palatino Linotype", serif';

    let fontSize = hasCJK ? 74 : 78;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    while (fontSize > 34) {
      ctx.font = `${hasCJK ? '600' : 'italic 600'} ${fontSize}px ${fontFamily}`;
      if (ctx.measureText(text).width <= 800) break;
      fontSize -= 3;
    }

    // Engraved highlight (bottom-right)
    ctx.fillStyle = 'rgba(255, 246, 205, 0.65)';
    ctx.fillText(text, 513.5, 132.5);

    // Etched deep brass text
    ctx.fillStyle = '#3d2409';
    ctx.fillText(text, 512, 130);

    texture.needsUpdate = true;
  }

  draw(initialText);
  return { texture, update: draw };
}

/**
 * Soft hand-painted plush-doll face texture for the sculpted chibi figurine:
 * Accounts for 2:1 equirectangular sphere UV aspect ratio (vertical spans PI, horizontal spans 2*PI)
 * so eyes are big, bright, tall-round plush-doll eyes with vivid white catchlights & rosy blush!
 */
export function createChibiFaceTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Warm porcelain doll skin base
  const skinGrad = ctx.createLinearGradient(0, 0, 0, 512);
  skinGrad.addColorStop(0, '#fae0cf');
  skinGrad.addColorStop(0.55, '#fde6d6');
  skinGrad.addColorStop(1, '#f4d3bf');
  ctx.fillStyle = skinGrad;
  ctx.fillRect(0, 0, 512, 512);

  // Warm airbrushed rosy cheek blush (sized for 2:1 sphere aspect ratio!)
  for (const cx of [212, 300]) {
    const blush = ctx.createRadialGradient(cx, 306, 3, cx, 306, 32);
    blush.addColorStop(0, 'rgba(244, 122, 142, 0.78)');
    blush.addColorStop(0.52, 'rgba(246, 148, 164, 0.38)');
    blush.addColorStop(1, 'rgba(246, 148, 164, 0.0)');
    ctx.fillStyle = blush;
    ctx.beginPath();
    ctx.ellipse(cx, 306, 26, 32, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Big bright plush-doll espresso eyes (ry ~2.3x rx compensates for sphere equirectangular aspect!)
  for (const dir of [-1, 1]) {
    const ex = 256 + dir * 32;
    const ey = 254;

    ctx.save();
    // Rich dark-chocolate to warm-chestnut vertical iris gradient
    const irisGrad = ctx.createLinearGradient(ex, ey - 34, ex, ey + 36);
    irisGrad.addColorStop(0, '#0f0908');
    irisGrad.addColorStop(0.48, '#231411');
    irisGrad.addColorStop(0.82, '#4d2e26');
    irisGrad.addColorStop(1, '#784c3d');
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.ellipse(ex, ey, 14.5, 34, 0, 0, Math.PI * 2);
    ctx.fill();

    // Deep glossy pupil
    ctx.fillStyle = '#0d0707';
    ctx.beginPath();
    ctx.ellipse(ex, ey - 1, 8.2, 19, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft warm amber lower-iris crescent glow
    ctx.strokeStyle = 'rgba(218, 158, 124, 0.65)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(ex, ey + 8, 9, 17, 0, Math.PI * 0.18, Math.PI * 0.82);
    ctx.stroke();

    // Crisp thick upper eyelash arc + cute outer lash flick
    ctx.strokeStyle = '#180f0d';
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.ellipse(ex, ey - 2, 15.8, 35, 0, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();

    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(ex + dir * 13, ey - 14);
    ctx.lineTo(ex + dir * 18.5, ey - 22);
    ctx.stroke();

    // Bright pearly upper catchlight + sparkling lower dot (scaled tall for sphere UV)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(ex - 4.2, ey - 13, 4.4, 10.5, -0.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 252, 248, 0.92)';
    ctx.beginPath();
    ctx.ellipse(ex + 5.2, ey + 15, 2.3, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Delicate soft eyebrow just above the lens
    ctx.strokeStyle = 'rgba(38, 24, 20, 0.78)';
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(ex - dir * 10, ey - 48);
    ctx.quadraticCurveTo(ex, ey - 54, ex + dir * 10, ey - 46);
    ctx.stroke();
    ctx.restore();
  }

  // Cute tiny rosy smile
  ctx.strokeStyle = '#c46c64';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.ellipse(256, 314, 7.5, 11, 0, Math.PI * 0.16, Math.PI * 0.84);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Rich deep espresso-black fluffy hair texture with subtle silky strand highlights (matches avatar #1!)
 */
export function createHairTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#100b0a');
  g.addColorStop(0.32, '#1b1311');
  g.addColorStop(0.46, '#291c18'); // soft crown sheen
  g.addColorStop(0.65, '#160f0d');
  g.addColorStop(1, '#0e0908');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 180; i++) {
    const x = Math.random() * 256;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(68, 46, 38, 0.2)' : 'rgba(6, 4, 3, 0.28)';
    ctx.lineWidth = 1 + Math.random() * 1.4;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + 2, 85, x - 2, 170, x + 1, 256);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/**
 * Oatmeal/beige polka-dot buttoned knit cardigan texture for the hidden chibi figurine
 * Faithfully echoes the user's plush avatar: warm oatmeal knit, brown polka dots, front placket & buttons
 */
export function createCardiganTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Warm oatmeal cream wool base
  ctx.fillStyle = '#d9ccb4';
  ctx.fillRect(0, 0, 512, 512);

  // Fine cozy knit fabric weave
  ctx.strokeStyle = 'rgba(130, 110, 86, 0.14)';
  ctx.lineWidth = 2;
  for (let y = 0; y < 512; y += 8) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }
  for (let x = 0; x < 512; x += 8) {
    ctx.strokeStyle = 'rgba(255, 250, 240, 0.14)';
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }

  // Scattered small soft brown polka dots
  const dotColor = 'rgba(94, 72, 54, 0.56)';
  for (let row = 0; row < 12; row++) {
    for (let col = 0; col < 12; col++) {
      const cx = (col + (row % 2 === 0 ? 0.35 : 0.85)) * (512 / 12);
      const cy = (row + 0.5) * (512 / 12);
      // Skip directly on top of the front center button line (around u = 0.5)
      if (Math.abs(cx - 256) < 26) continue;
      ctx.fillStyle = dotColor;
      ctx.beginPath();
      ctx.arc(cx, cy, 4.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Front cardigan seam / placket along u = 0.5 (which maps to +Z front of cylinder)
  ctx.strokeStyle = 'rgba(84, 62, 46, 0.65)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(256, 0);
  ctx.lineTo(256, 512);
  ctx.stroke();

  // Four cute dark-brown buttons down the front center
  const buttonYs = [115, 210, 305, 400];
  for (const by of buttonYs) {
    ctx.fillStyle = '#3f2c1f';
    ctx.beginPath();
    ctx.arc(256, by, 12, 0, Math.PI * 2);
    ctx.fill();

    // Soft button rim glint
    ctx.strokeStyle = 'rgba(220, 195, 165, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(254, by - 2, 7, 0, Math.PI * 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/**
 * Cozy cabin horizontal timber plank texture
 */
export function createCabinTimberTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#6b4226';
  ctx.fillRect(0, 0, 256, 256);

  const planks = 8;
  const plankH = 256 / planks;
  for (let i = 0; i < planks; i++) {
    const y = i * plankH;
    const shade = (i % 3) * 8 - 8;
    ctx.fillStyle = `rgb(${112 + shade}, ${68 + Math.round(shade * 0.6)}, ${39 + Math.round(shade * 0.4)})`;
    ctx.fillRect(0, y + 1, 256, plankH - 2);

    // Groove shadow between logs
    ctx.fillStyle = 'rgba(28, 14, 6, 0.65)';
    ctx.fillRect(0, y, 256, 3);
    ctx.fillStyle = 'rgba(215, 165, 115, 0.18)';
    ctx.fillRect(0, y + 3, 256, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * Soft glowing crystalline snowflake sprite texture
 */
export function createSnowflakeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 58);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
  grad.addColorStop(0.32, 'rgba(242, 248, 255, 0.88)');
  grad.addColorStop(0.65, 'rgba(215, 232, 255, 0.25)');
  grad.addColorStop(1, 'rgba(215, 232, 255, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  // Subtle 6-branch snow crystal hint inside the soft flake
  ctx.save();
  ctx.translate(64, 64);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -30);
    ctx.stroke();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Soft warm 4-point starlight / bokeh sprite for sparkles & sky stars
 */
export function createSparkleTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 60);
  grad.addColorStop(0, 'rgba(255, 252, 240, 1)');
  grad.addColorStop(0.25, 'rgba(255, 230, 170, 0.7)');
  grad.addColorStop(0.6, 'rgba(255, 210, 140, 0.14)');
  grad.addColorStop(1, 'rgba(255, 210, 140, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Soft feathery smoke puff texture for cozy chimney smoke sprites
 */
export function createSmokePuffTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
  grad.addColorStop(0, 'rgba(235, 242, 252, 0.72)');
  grad.addColorStop(0.42, 'rgba(220, 230, 245, 0.36)');
  grad.addColorStop(0.76, 'rgba(205, 218, 236, 0.08)');
  grad.addColorStop(1, 'rgba(205, 218, 236, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Radial alpha map so the tabletop melts seamlessly into the winter night sky
 */
export function createTableAlphaTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Smooth cubic radial fade reaching 0 well before the outer edge so zero horizon edge shows
  const grad = ctx.createRadialGradient(128, 128, 22, 128, 128, 108);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
  grad.addColorStop(0.32, 'rgba(255, 255, 255, 0.52)');
  grad.addColorStop(0.6, 'rgba(255, 255, 255, 0.12)');
  grad.addColorStop(0.84, 'rgba(255, 255, 255, 0.0)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  return new THREE.CanvasTexture(canvas);
}
