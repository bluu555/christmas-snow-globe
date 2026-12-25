import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { getMats } from './mats.js';
import { rng, mesh, createLightString } from './util.js';
import {
  createShingleTexture,
  createLogEndTexture,
  createLogBarkTexture,
  createPlankTexture,
  createWindowTexture
} from './detailTextures.js';
import { createSmokePuffTexture } from './textures.js';
import { buildLantern, buildHollyBush } from './details.js';

function buildWindow(mats, glassMat, opts = {}) {
  const { w = 0.17, h = 0.18, shutters = null, flowerBox = false } = opts;
  const g = new THREE.Group();
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glassMat);
  pane.position.z = 0.004;
  g.add(pane);
  const bar = 0.016;
  g.add(mesh(new THREE.BoxGeometry(w + bar * 2, bar, 0.026), mats.cream, 0, h / 2 + bar / 2, 0));
  g.add(mesh(new THREE.BoxGeometry(w + bar * 2, bar, 0.026), mats.cream, 0, -h / 2 - bar / 2, 0));
  g.add(mesh(new THREE.BoxGeometry(bar, h, 0.026), mats.cream, -w / 2 - bar / 2, 0, 0));
  g.add(mesh(new THREE.BoxGeometry(bar, h, 0.026), mats.cream, w / 2 + bar / 2, 0, 0));
  g.add(mesh(new THREE.BoxGeometry(0.01, h, 0.01), mats.cream, 0, 0, 0.009));
  g.add(mesh(new THREE.BoxGeometry(w, 0.01, 0.01), mats.cream, 0, 0, 0.009));
  // Sill + snow
  g.add(mesh(new THREE.BoxGeometry(w + 0.06, 0.016, 0.05), mats.cream, 0, -h / 2 - 0.022, 0.016));
  g.add(mesh(new RoundedBoxGeometry(w + 0.05, 0.02, 0.044, 2, 0.008), mats.snow, 0, -h / 2 - 0.006, 0.018));
  // Snow on the lintel
  g.add(mesh(new RoundedBoxGeometry(w + 0.03, 0.016, 0.03, 2, 0.007), mats.snow, 0, h / 2 + bar + 0.006, 0.006));
  if (shutters) {
    for (const sx of [-1, 1]) {
      const sh = new THREE.Mesh(new THREE.BoxGeometry(0.06, h + 0.03, 0.012), shutters);
      sh.position.set(sx * (w / 2 + bar + 0.034), 0, 0.002);
      g.add(sh);
      // little heart-ish cutout hint
      g.add(mesh(new THREE.SphereGeometry(0.008, 8, 6), mats.woodDark, sx * (w / 2 + bar + 0.034), h * 0.28, 0.009));
    }
  }
  if (flowerBox) {
    g.add(mesh(new THREE.BoxGeometry(w + 0.02, 0.045, 0.045), mats.woodDark, 0, -h / 2 - 0.054, 0.03));
    const r = rng(Math.floor(w * 1000));
    for (let i = 0; i < 7; i++) {
      const sprig = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.05, 6), mats.holly);
      sprig.position.set(-w / 2 + 0.02 + (i / 6) * (w - 0.04), -h / 2 - 0.02, 0.03 + (r() - 0.5) * 0.02);
      sprig.rotation.z = (r() - 0.5) * 0.6;
      g.add(sprig);
      if (i % 2 === 0) g.add(mesh(new THREE.SphereGeometry(0.0065, 8, 6), mats.berry, sprig.position.x + 0.006, -h / 2 - 0.024, 0.05));
    }
    g.add(mesh(new RoundedBoxGeometry(w + 0.01, 0.014, 0.04, 2, 0.006), mats.snow, 0, -h / 2 - 0.004, 0.03));
  }
  return g;
}

function buildWreath(mats, R = 0.045) {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(R, R * 0.34, 8, 22), mats.holly);
  g.add(ring);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + 0.3;
    g.add(mesh(new THREE.SphereGeometry(R * 0.15, 8, 6), mats.berry, Math.cos(a) * R, Math.sin(a) * R, R * 0.3));
  }
  for (const s of [-1, 1]) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(R * 0.32, R * 0.1, 6, 12), mats.red);
    loop.position.set(s * R * 0.3, -R * 0.95, R * 0.25);
    loop.scale.set(1.2, 0.8, 0.6);
    g.add(loop);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(R * 0.2, R * 0.8, R * 0.06), mats.red);
    tail.position.set(s * R * 0.25, -R * 1.45, R * 0.25);
    tail.rotation.z = s * 0.3;
    g.add(tail);
  }
  g.add(mesh(new THREE.SphereGeometry(R * 0.18, 8, 6), mats.red, 0, -R * 0.95, R * 0.3));
  return g;
}

/**
 * Storybook log cabin: interlocking logs with cut ends, stone foundation & chimney, shingled roof
 * under thick snow with icicles, string lights on the gables, shuttered windows with curtains,
 * attic round window, wreathed plank door, porch with lantern, woodpile, holly bushes & snow drifts.
 */
export function buildCabin() {
  const mats = getMats();
  const r = rng(77);
  const g = new THREE.Group();

  const W = 0.8;
  const D = 0.6;
  const logR = 0.031;
  const step = 0.058;
  const nLogs = 8;
  const wallTop = nLogs * step + 0.012;
  const pitch = 0.6;
  const tanP = Math.tan(pitch);
  const overhang = 0.1;
  const halfSpan = W / 2 + overhang;
  const ridgeY = wallTop + (W / 2 + logR) * tanP;
  const eaveY = ridgeY - halfSpan * tanP;
  const roofDepth = D + 0.26;
  const frontZ = D / 2 + logR;

  const barkTex = createLogBarkTexture();
  const logMats = [0x7a4a2a, 0x87552f, 0x6e4325].map(
    (c) => new THREE.MeshStandardMaterial({ color: c, map: barkTex, roughness: 0.88 })
  );
  const endMat = new THREE.MeshStandardMaterial({ map: createLogEndTexture(), roughness: 0.8 });

  // Foundation & interior blocker
  g.add(mesh(new THREE.BoxGeometry(W + 0.08, 0.26, D + 0.08), mats.stone, 0, -0.12, 0));
  g.add(mesh(new THREE.BoxGeometry(W - 0.02, wallTop, D - 0.02), new THREE.MeshStandardMaterial({ color: 0x24140b, roughness: 1 }), 0, wallTop / 2, 0));

  // Interlocking log walls
  const logX = new THREE.CylinderGeometry(logR, logR, W + 0.13, 12);
  logX.rotateZ(Math.PI / 2);
  const logZ = new THREE.CylinderGeometry(logR, logR, D + 0.13, 12);
  logZ.rotateX(Math.PI / 2);
  for (let i = 0; i < nLogs; i++) {
    const yA = logR + i * step;
    const yB = yA + step / 2;
    for (const sz of [-1, 1]) {
      const m = new THREE.Mesh(logX, [logMats[(i + (sz > 0 ? 0 : 1)) % 3], endMat, endMat]);
      m.position.set(0, yA, (sz * D) / 2);
      m.rotation.x = r() * 6;
      g.add(m);
    }
    if (yB + logR <= wallTop + 0.01) {
      for (const sx of [-1, 1]) {
        const m = new THREE.Mesh(logZ, [logMats[(i + 2) % 3], endMat, endMat]);
        m.position.set((sx * W) / 2, yB, 0);
        m.rotation.z = r() * 6;
        g.add(m);
      }
    }
  }
  for (const sx of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(0.06, 0.045, D + 0.1), mats.woodDark, (sx * W) / 2, wallTop - 0.022, 0));

  // Plank gables
  const gableTex = createPlankTexture('#7a4a2b', 5);
  gableTex.repeat.set(4, 4);
  const gableMat = new THREE.MeshStandardMaterial({ map: gableTex, roughness: 0.85 });
  const tri = new THREE.Shape();
  tri.moveTo(-(W / 2 + logR), wallTop);
  tri.lineTo(W / 2 + logR, wallTop);
  tri.lineTo(0, ridgeY);
  tri.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(tri, { depth: 0.03, bevelEnabled: false });
  for (const sz of [-1, 1]) {
    const gm = new THREE.Mesh(gableGeo, gableMat);
    gm.position.z = (sz * D) / 2 - 0.015;
    g.add(gm);
  }

  // Shingled roof slabs, thick snow with rounded lip, icicles
  const roofT = 0.04;
  const slopeLen = halfSpan / Math.cos(pitch) + 0.02;
  const iceGeo = new THREE.ConeGeometry(0.0075, 0.1, 6);
  iceGeo.rotateX(Math.PI);
  const icicles = [];
  for (const side of [-1, 1]) {
    const tex = createShingleTexture();
    tex.center.set(0.5, 0.5);
    tex.rotation = side * Math.PI / 2;
    tex.repeat.set(3, 3);
    const shingleMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.82 });
    const nx = side * Math.sin(pitch);
    const ny = Math.cos(pitch);
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(slopeLen, roofT, roofDepth),
      [mats.woodDark, mats.woodDark, shingleMat, mats.woodDark, mats.woodDark, mats.woodDark]
    );
    slab.position.set((side * halfSpan) / 2 + (nx * roofT) / 2, ridgeY - (halfSpan / 2) * tanP + (ny * roofT) / 2, 0);
    slab.rotation.z = -side * pitch;
    slab.castShadow = true;
    g.add(slab);

    const snowLen = slopeLen * 0.84;
    const along = snowLen / 2;
    const snow = new THREE.Mesh(new RoundedBoxGeometry(snowLen, 0.06, roofDepth - 0.05, 3, 0.026), mats.snow);
    snow.position.set(side * along * Math.cos(pitch) + nx * (roofT + 0.02), ridgeY - along * Math.sin(pitch) + ny * (roofT + 0.02), 0);
    snow.rotation.z = -side * pitch;
    snow.castShadow = true;
    g.add(snow);
    const lip = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, roofDepth - 0.12, 4, 10), mats.snow);
    lip.rotation.x = Math.PI / 2;
    lip.position.set(side * snowLen * Math.cos(pitch) + nx * (roofT + 0.008), ridgeY - snowLen * Math.sin(pitch) + ny * (roofT + 0.008) - 0.004, 0);
    g.add(lip);

    for (let k = 0; k < 14; k++) {
      const z = -roofDepth / 2 + 0.05 + (k / 13) * (roofDepth - 0.1) + (r() - 0.5) * 0.02;
      const len = 0.025 + r() * 0.075;
      icicles.push({ x: side * (halfSpan - 0.012), y: eaveY - len / 2 + 0.004, z, len });
    }
  }
  const iceMesh = new THREE.InstancedMesh(iceGeo, mats.ice, icicles.length);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  icicles.forEach((ic, i) => {
    m4.compose(new THREE.Vector3(ic.x, ic.y, ic.z), q, new THREE.Vector3(1, ic.len / 0.1, 1));
    iceMesh.setMatrixAt(i, m4);
  });
  g.add(iceMesh);

  const ridgeSnow = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, roofDepth - 0.1, 4, 10), mats.snow);
  ridgeSnow.rotation.x = Math.PI / 2;
  ridgeSnow.position.set(0, ridgeY + roofT + 0.012, 0);
  g.add(ridgeSnow);

  // Cream barge boards + colorful C9 string lights along both gables
  const lightPos = [];
  const lightCol = [];
  const c9 = [0xff4d4d, 0x4dde88, 0x5aa8ff, 0xffb347, 0xff7ad9];
  for (const sz of [-1, 1]) {
    const zEdge = sz * (roofDepth / 2 + 0.004);
    for (const side of [-1, 1]) {
      const board = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.034, 0.018), mats.cream);
      board.position.set((side * halfSpan) / 2, ridgeY - (halfSpan / 2) * tanP - 0.005, zEdge);
      board.rotation.z = -side * pitch;
      g.add(board);
      const n = sz > 0 ? 9 : 6;
      for (let k = 0; k < n; k++) {
        const t = (k + 0.5) / n;
        lightPos.push(new THREE.Vector3(side * t * halfSpan, ridgeY - t * halfSpan * tanP - 0.032, zEdge + sz * 0.014));
        lightCol.push(c9[(k + (side > 0 ? 2 : 0)) % c9.length]);
      }
    }
  }
  const eaveLights = createLightString(lightPos, lightCol, { bulbRadius: 0.011, haloSize: 0.18, elongate: 1.45 });
  g.add(eaveLights.bulbs, eaveLights.halos);

  // Stone chimney with pots
  const chX = -0.2;
  const chZ = -0.1;
  const chTop = ridgeY + 0.2;
  const chBase = 0.35;
  g.add(mesh(new THREE.BoxGeometry(0.15, chTop - chBase, 0.15), mats.stone, chX, (chTop + chBase) / 2, chZ));
  g.add(mesh(new THREE.BoxGeometry(0.19, 0.035, 0.19), new THREE.MeshStandardMaterial({ color: 0x4b4744, roughness: 0.9 }), chX, chTop + 0.017, chZ));
  g.add(mesh(new RoundedBoxGeometry(0.2, 0.03, 0.2, 2, 0.012), mats.snow, chX, chTop + 0.046, chZ));
  const potMat = new THREE.MeshStandardMaterial({ color: 0x9a4b2c, roughness: 0.8 });
  g.add(mesh(new THREE.CylinderGeometry(0.028, 0.034, 0.07, 12), potMat, chX + 0.03, chTop + 0.09, chZ));
  g.add(mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.05, 12), potMat, chX - 0.04, chTop + 0.08, chZ + 0.02));
  const chimneyTop = new THREE.Vector3(chX + 0.03, chTop + 0.13, chZ);

  // Windows
  const winTex = createWindowTexture();
  const windowGlassMat = new THREE.MeshStandardMaterial({
    map: winTex,
    emissive: 0xffffff,
    emissiveMap: winTex,
    emissiveIntensity: 1.4,
    roughness: 0.35
  });
  const shutterTex = createPlankTexture('#2f5a3f', 3);
  const shutterMat = new THREE.MeshStandardMaterial({ map: shutterTex, roughness: 0.8 });
  const front = buildWindow(mats, windowGlassMat, { shutters: shutterMat, flowerBox: true });
  front.position.set(-0.2, 0.26, frontZ + 0.003);
  g.add(front);
  const left = buildWindow(mats, windowGlassMat, { w: 0.16 });
  left.position.set(-(W / 2 + logR + 0.003), 0.26, 0.02);
  left.rotation.y = -Math.PI / 2;
  g.add(left);
  const right = buildWindow(mats, windowGlassMat, { w: 0.16, flowerBox: true });
  right.position.set(W / 2 + logR + 0.003, 0.26, 0.02);
  right.rotation.y = Math.PI / 2;
  g.add(right);
  const back = buildWindow(mats, windowGlassMat, { shutters: shutterMat });
  back.position.set(0.1, 0.26, -(frontZ + 0.003));
  back.rotation.y = Math.PI;
  g.add(back);

  // Attic round window on the front gable
  const attic = new THREE.Group();
  attic.position.set(0, wallTop + 0.13, D / 2 + 0.018);
  attic.add(new THREE.Mesh(new THREE.CircleGeometry(0.042, 24), windowGlassMat));
  const atticRim = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.009, 8, 28), mats.cream);
  attic.add(atticRim);
  attic.add(mesh(new THREE.BoxGeometry(0.084, 0.007, 0.008), mats.cream, 0, 0, 0.004));
  attic.add(mesh(new THREE.BoxGeometry(0.007, 0.084, 0.008), mats.cream, 0, 0, 0.004));
  g.add(attic);

  // Plank door with frame, hinges, knob and wreath
  const doorX = 0.15;
  const doorW = 0.17;
  const doorH = 0.31;
  const doorTex = createPlankTexture('#5a2f18', 4);
  const doorFace = new THREE.MeshStandardMaterial({ map: doorTex, roughness: 0.8 });
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(doorW, doorH, 0.02),
    [mats.woodDark, mats.woodDark, mats.woodDark, mats.woodDark, doorFace, mats.woodDark]
  );
  door.position.set(doorX, doorH / 2 + 0.01, frontZ + 0.002);
  g.add(door);
  g.add(mesh(new THREE.BoxGeometry(doorW + 0.05, 0.026, 0.03), mats.cream, doorX, doorH + 0.022, frontZ + 0.004));
  for (const sx of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(0.022, doorH, 0.03), mats.cream, doorX + sx * (doorW / 2 + 0.012), doorH / 2 + 0.01, frontZ + 0.004));
  for (const hy of [0.07, 0.26]) g.add(mesh(new THREE.BoxGeometry(0.06, 0.012, 0.006), mats.iron, doorX - doorW / 2 + 0.03, hy, frontZ + 0.014));
  g.add(mesh(new THREE.SphereGeometry(0.011, 10, 8), mats.brass, doorX + 0.056, 0.16, frontZ + 0.02));
  const wreath = buildWreath(mats, 0.042);
  wreath.position.set(doorX, 0.245, frontZ + 0.022);
  g.add(wreath);

  // Porch deck + step with snow
  const deckTex = createPlankTexture('#a77a4a', 6);
  deckTex.center.set(0.5, 0.5);
  deckTex.rotation = Math.PI / 2;
  const deckMat = new THREE.MeshStandardMaterial({ map: deckTex, roughness: 0.8 });
  g.add(mesh(new THREE.BoxGeometry(0.46, 0.03, 0.17), deckMat, doorX, 0.012, frontZ + 0.085));
  g.add(mesh(new THREE.BoxGeometry(0.34, 0.03, 0.09), deckMat, doorX, -0.03, frontZ + 0.2));
  g.add(mesh(new RoundedBoxGeometry(0.13, 0.02, 0.07, 2, 0.008), mats.snow, doorX - 0.16, 0.03, frontZ + 0.12));
  g.add(mesh(new RoundedBoxGeometry(0.1, 0.018, 0.05, 2, 0.008), mats.snow, doorX + 0.12, -0.012, frontZ + 0.21));
  // Doormat
  g.add(mesh(new THREE.BoxGeometry(0.12, 0.004, 0.06), mats.red, doorX, 0.029, frontZ + 0.06));

  // Wall lantern on a bracket beside the door
  g.add(mesh(new THREE.BoxGeometry(0.008, 0.008, 0.05), mats.iron, doorX + 0.16, 0.36, frontZ + 0.02));
  const doorLantern = buildLantern(0.9);
  doorLantern.group.position.set(doorX + 0.16, 0.24, frontZ + 0.045);
  g.add(doorLantern.group);
  const cabinLight = new THREE.PointLight(0xff9c3d, 0.9, 2.4, 2.0);
  cabinLight.position.set(doorX + 0.12, 0.3, frontZ + 0.18);
  g.add(cabinLight);
  const cabinBackLight = new THREE.PointLight(0xffb866, 0.8, 2.0, 1.8);
  cabinBackLight.position.set(0.1, 0.32, -(frontZ + 0.25));
  g.add(cabinBackLight);

  // Woodpile with lean-to roof on the left side
  const wpX = -(W / 2 + logR) - 0.11;
  const pileLog = new THREE.CylinderGeometry(0.026, 0.026, 0.26, 9);
  pileLog.rotateX(Math.PI / 2);
  [4, 3, 2].forEach((n, row) => {
    for (let i = 0; i < n; i++) {
      const lg = new THREE.Mesh(pileLog, [logMats[(i + row) % 3], endMat, endMat]);
      lg.position.set(wpX + (i - (n - 1) / 2) * 0.054, 0.026 + row * 0.046, 0.04);
      lg.rotation.z = r() * 6;
      g.add(lg);
    }
  });
  const lean = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.014, 0.36), mats.woodDark);
  lean.position.set(wpX, 0.2, 0.04);
  lean.rotation.z = 0.35;
  g.add(lean);
  const leanSnow = new THREE.Mesh(new RoundedBoxGeometry(0.27, 0.03, 0.34, 2, 0.012), mats.snow);
  leanSnow.position.set(wpX - 0.004, 0.222, 0.04);
  leanSnow.rotation.z = 0.35;
  g.add(leanSnow);
  for (const sz of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(0.016, 0.16, 0.016), mats.woodDark, wpX - 0.12, 0.08, 0.04 + sz * 0.15));
  // Chopping stump + axe
  const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.052, 0.07, 12), [logMats[0], endMat, endMat]);
  stump.position.set(wpX + 0.03, 0.035, D / 2 + 0.16);
  g.add(stump);
  const axe = new THREE.Group();
  axe.position.set(wpX + 0.03, 0.07, D / 2 + 0.16);
  axe.rotation.z = 0.5;
  axe.add(mesh(new THREE.CylinderGeometry(0.005, 0.006, 0.13, 6), mats.woodLight, 0, 0.065, 0));
  axe.add(mesh(new THREE.BoxGeometry(0.035, 0.022, 0.008), mats.iron, 0.012, 0.005, 0));
  g.add(axe);

  // Holly bushes flanking the porch
  const bushA = buildHollyBush(3, 1.0);
  bushA.position.set(-0.12, 0, frontZ + 0.08);
  g.add(bushA);
  const bushB = buildHollyBush(8, 0.85);
  bushB.position.set(0.44, 0, frontZ + 0.07);
  g.add(bushB);

  // Snow drifts around the foundation
  const driftSpecs = [
    [-W / 2 - 0.03, D / 2 + 0.02, 0.1, 0.045, 0.08],
    [W / 2 + 0.04, D / 2 + 0.03, 0.12, 0.05, 0.09],
    [W / 2 + 0.05, -D / 2 - 0.02, 0.13, 0.055, 0.1],
    [-W / 2 - 0.04, -D / 2 - 0.03, 0.14, 0.05, 0.1],
    [0.0, -D / 2 - 0.05, 0.2, 0.04, 0.07],
    [W / 2 + 0.06, 0.0, 0.08, 0.04, 0.16]
  ];
  for (const [x, z, sx, sy, sz] of driftSpecs) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 10), mats.snow);
    d.scale.set(sx, sy, sz);
    d.position.set(x, -0.005, z);
    g.add(d);
  }

  // Chimney smoke (soft sprites)
  const smokeTex = createSmokePuffTexture();
  const smokePuffs = [];
  for (let i = 0; i < 10; i++) {
    const sMat = new THREE.SpriteMaterial({ map: smokeTex, color: 0xe6effa, transparent: true, opacity: 0.3, depthWrite: false });
    const puff = new THREE.Sprite(sMat);
    puff.raycast = () => {};
    g.add(puff);
    smokePuffs.push({ mesh: puff, mat: sMat, phase: i / 10, driftX: (r() - 0.5) * 0.09, driftZ: (r() - 0.5) * 0.09 });
  }

  g.traverse((o) => {
    if (o.isMesh && !o.material?.transparent) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });

  return {
    group: g,
    windowGlassMat,
    cabinLight,
    cabinBackLight,
    smokePuffs,
    chimneyTop,
    eaveLights,
    doorLantern,
    footprint: { halfW: W / 2 + 0.1, halfD: D / 2 + 0.25 }
  };
}
