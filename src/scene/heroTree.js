import * as THREE from 'three';
import { buildFir } from './fir.js';
import { getMats } from './mats.js';
import { rng, makeGlow, createLightString } from './util.js';
import { createPlaidTexture } from './detailTextures.js';

/**
 * Hero Christmas tree: layered drooping fir + bulbs on branch tips, glossy baubles,
 * teardrop ornaments, gold stars, tinsel & pearl garlands, glowing topper and tartan tree skirt.
 * heightFn(lx, lz) returns local ground height around the trunk (for the conforming skirt).
 */
export function buildHeroTree(heightFn = () => 0) {
  const mats = getMats();
  const r = rng(2026);
  const H = 2.0;
  const fir = buildFir({
    height: H,
    reach: 0.6,
    layers: 26,
    base: 17,
    top: 5,
    snowRatio: 0.26,
    seed: 42,
    trunkH: 0.3,
    colorA: 0x133624,
    colorB: 0x2a5f40,
    droop: 0.38,
    trunkRadius: 0.07
  });
  const group = fir.group;

  const tips = fir.tips.filter((t) => t.layer >= 1);
  for (let i = tips.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [tips[i], tips[j]] = [tips[j], tips[i]];
  }
  const bulbTips = tips.slice(0, 86).sort((a, b) => a.pos.y - b.pos.y);
  const ballTips = tips.slice(86, 128);
  const dropTips = tips.slice(128, 142);
  const starTips = tips.slice(142, 154);

  const outward = (tip, d) => new THREE.Vector3(Math.cos(tip.yaw), 0, -Math.sin(tip.yaw)).multiplyScalar(d);

  // --- Fairy lights on branch tips ---
  const palette = [0xffd27a, 0xffb347, 0xfff1cf, 0xff7a6b, 0xffe08a];
  const fairyLights = createLightString(
    bulbTips.map((t) => t.pos.clone().add(outward(t, 0.012))),
    bulbTips.map((_, i) => palette[i % palette.length]),
    { bulbRadius: 0.017, haloSize: 0.3, elongate: 1.3 }
  );
  group.add(fairyLights.bulbs, fairyLights.halos);

  // --- Glossy baubles with gold caps ---
  const m4 = new THREE.Matrix4();
  const qI = new THREE.Quaternion();
  const s = new THREE.Vector3();
  const col = new THREE.Color();
  const ornColors = [0xb3122a, 0xd9a440, 0xeadcc0, 0x7a1630, 0xc5cbd3, 0x1d5a8a];
  const ornMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.14, metalness: 0.8 });
  const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 18, 12), ornMat, ballTips.length);
  const caps = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0065, 0.0065, 0.009, 8), mats.gold, ballTips.length);
  ballTips.forEach((tip, i) => {
    const size = 0.026 + r() * 0.018;
    const pos = tip.pos.clone().add(outward(tip, 0.005));
    pos.y -= size + 0.012;
    m4.compose(pos, qI, s.set(size, size, size));
    balls.setMatrixAt(i, m4);
    balls.setColorAt(i, col.set(ornColors[i % ornColors.length]));
    const capPos = pos.clone();
    capPos.y += size + 0.002;
    m4.compose(capPos, qI, s.set(1, 1, 1));
    caps.setMatrixAt(i, m4);
  });
  balls.castShadow = true;
  group.add(balls, caps);

  // --- Teardrop finials ---
  const dropGeo = new THREE.LatheGeometry(
    [
      [0, -0.055], [0.008, -0.045], [0.018, -0.022], [0.022, -0.004], [0.019, 0.012], [0.011, 0.026], [0.004, 0.034], [0, 0.036]
    ].map(([x, y]) => new THREE.Vector2(x, y)),
    16
  );
  const drops = new THREE.InstancedMesh(dropGeo, ornMat, dropTips.length);
  const dropColors = [0xd9a440, 0x8e1b2e, 0xe8e2d6, 0x2f6a8f];
  dropTips.forEach((tip, i) => {
    const pos = tip.pos.clone().add(outward(tip, 0.006));
    pos.y -= 0.05;
    m4.compose(pos, qI, s.set(1, 1, 1));
    drops.setMatrixAt(i, m4);
    drops.setColorAt(i, col.set(dropColors[i % dropColors.length]));
  });
  group.add(drops);

  // --- Little gold star ornaments facing outward ---
  const smallStar = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? 0.03 : 0.013;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    if (i === 0) smallStar.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else smallStar.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  const smallStarGeo = new THREE.ExtrudeGeometry(smallStar, { depth: 0.006, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 1 });
  smallStarGeo.center();
  starTips.forEach((tip) => {
    const st = new THREE.Mesh(smallStarGeo, mats.gold);
    st.position.copy(tip.pos).add(outward(tip, 0.012));
    st.position.y -= 0.03;
    st.rotation.y = tip.yaw + Math.PI / 2;
    group.add(st);
  });

  // --- Garlands following the tree silhouette ---
  const prof = fir.profile;
  const radiusAt = (y) => {
    if (y <= prof[0].y) return prof[0].radius;
    for (let k = 1; k < prof.length; k++) {
      if (y <= prof[k].y) {
        const t = (y - prof[k - 1].y) / (prof[k].y - prof[k - 1].y);
        return prof[k - 1].radius * (1 - t) + prof[k].radius * t;
      }
    }
    return prof[prof.length - 1].radius;
  };
  const helix = (turns, phase, y0, y1, inset, sag) => {
    const pts = [];
    const N = 260;
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const y = y0 + u * (y1 - y0);
      const a = phase + u * Math.PI * 2 * turns;
      const rad = radiusAt(y + 0.1) * inset;
      const drape = sag * (1 - Math.abs(Math.cos(a * 2.5)));
      pts.push(new THREE.Vector3(Math.cos(a) * rad, y - drape, -Math.sin(a) * rad));
    }
    return pts;
  };
  const tinselMat = new THREE.MeshStandardMaterial({ color: 0xe9c463, roughness: 0.28, metalness: 1, emissive: 0x3a2a08, emissiveIntensity: 0.4 });
  const tinsel = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helix(4.5, 0, 0.42, 1.78, 0.84, 0.03)), 700, 0.0065, 6, false),
    tinselMat
  );
  group.add(tinsel);

  const pearlPts = helix(3.5, Math.PI, 0.5, 1.68, 0.88, 0.035);
  const pearls = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.0075, 8, 6),
    new THREE.MeshStandardMaterial({ color: 0xf4ecdc, roughness: 0.22, metalness: 0.35 }),
    Math.floor(pearlPts.length / 1.3)
  );
  for (let i = 0; i < pearls.count; i++) {
    const p = pearlPts[Math.floor(i * 1.3)];
    m4.compose(p, qI, s.set(1, 1, 1));
    pearls.setMatrixAt(i, m4);
  }
  group.add(pearls);

  // --- Glowing topper star with halo ---
  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? 0.13 : 0.055;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    if (i === 0) starShape.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else starShape.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  const starGeo = new THREE.ExtrudeGeometry(starShape, { depth: 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.014, bevelSegments: 2 });
  starGeo.center();
  const topperMat = new THREE.MeshStandardMaterial({ color: 0xffe08a, emissive: 0xffb733, emissiveIntensity: 2.0, metalness: 0.8, roughness: 0.25 });
  const topper = new THREE.Mesh(starGeo, topperMat);
  topper.position.y = H + 0.1;
  topper.rotation.z = Math.PI;
  group.add(topper);
  const topperGlow = makeGlow(0xffd27a, 0.65, 0.6);
  topperGlow.position.y = H + 0.1;
  group.add(topperGlow);

  // --- Tartan tree skirt with fur trim (conforms to the snow) ---
  const plaid = createPlaidTexture();
  plaid.repeat.set(2, 2);
  const skirtGeo = new THREE.RingGeometry(0.07, 0.4, 48, 5);
  skirtGeo.rotateX(-Math.PI / 2);
  const sp = skirtGeo.attributes.position;
  for (let i = 0; i < sp.count; i++) sp.setY(i, heightFn(sp.getX(i), sp.getZ(i)) + 0.012);
  skirtGeo.computeVertexNormals();
  const skirt = new THREE.Mesh(skirtGeo, new THREE.MeshStandardMaterial({ map: plaid, roughness: 0.95, side: THREE.DoubleSide }));
  skirt.receiveShadow = true;
  group.add(skirt);
  const trimPts = [];
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    const x = Math.cos(a) * 0.4;
    const z = Math.sin(a) * 0.4;
    trimPts.push(new THREE.Vector3(x, heightFn(x, z) + 0.02, z));
  }
  const trim = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(trimPts, true), 96, 0.02, 8, true),
    new THREE.MeshStandardMaterial({ color: 0xf6f1e8, roughness: 1 })
  );
  group.add(trim);

  const treeGlowLight = new THREE.PointLight(0xffcb78, 1.1, 3.6, 1.8);
  treeGlowLight.position.set(0, 1.1, 0.25);
  group.add(treeGlowLight);

  return { group, fairyLights, topperMat, topperGlow, treeGlowLight };
}
