import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { getMats, glowMat } from './mats.js';
import { rng, mesh, makeGlow } from './util.js';
import { getSnowHeight } from './terrain.js';
import {
  createBirchTexture,
  createStripeTexture,
  createPlaidTexture,
  createGiftPaperTexture,
  createSignTexture
} from './detailTextures.js';

const std = (color, roughness = 0.8, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const UP = new THREE.Vector3(0, 1, 0);

function shadows(g) {
  g.traverse((o) => {
    if (o.isMesh && !(o.material && o.material.transparent)) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  return g;
}

/** Iron candle lantern */
export function buildLantern(scale = 1, color = 0xffb547) {
  const mats = getMats();
  const g = new THREE.Group();
  g.add(mesh(new THREE.BoxGeometry(0.06, 0.012, 0.06), mats.iron, 0, 0.006, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(0.006, 0.072, 0.006), mats.iron, sx * 0.026, 0.048, sz * 0.026));
  const glass = mesh(
    new THREE.BoxGeometry(0.05, 0.07, 0.05),
    new THREE.MeshStandardMaterial({ color: 0xffe6b0, transparent: true, opacity: 0.16, roughness: 0.05, depthWrite: false }),
    0,
    0.047,
    0
  );
  g.add(glass);
  g.add(mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.026, 10), mats.cream, 0, 0.025, 0));
  const flameMat = glowMat(color, 3.0);
  const flame = mesh(new THREE.SphereGeometry(0.008, 10, 8), flameMat, 0, 0.05, 0);
  flame.scale.set(1, 1.8, 1);
  g.add(flame);
  const cap = mesh(new THREE.ConeGeometry(0.047, 0.032, 4), mats.iron, 0, 0.1, 0);
  cap.rotation.y = Math.PI / 4;
  g.add(cap);
  g.add(mesh(new THREE.TorusGeometry(0.012, 0.003, 6, 14), mats.iron, 0, 0.126, 0));
  const glow = makeGlow(color, 0.22, 0.55);
  glow.position.y = 0.05;
  g.add(glow);
  g.scale.setScalar(scale);
  return { group: g, flameMat, glow };
}

/** Holly bush with red berries and snow patches */
export function buildHollyBush(seed = 1, size = 1) {
  const mats = getMats();
  const r = rng(seed);
  const g = new THREE.Group();
  const leafGeo = new THREE.IcosahedronGeometry(0.05, 1);
  for (let i = 0; i < 7; i++) {
    const a = r() * Math.PI * 2;
    const d = r() * 0.05;
    const m = mesh(leafGeo, mats.holly, Math.cos(a) * d, 0.035 + r() * 0.035, Math.sin(a) * d);
    m.scale.setScalar(0.7 + r() * 0.5);
    g.add(m);
  }
  for (let i = 0; i < 11; i++) {
    const a = r() * Math.PI * 2;
    const el = 0.2 + r() * 1.0;
    const rad = 0.068;
    g.add(mesh(new THREE.SphereGeometry(0.009, 8, 6), mats.berry, Math.cos(a) * Math.cos(el) * rad, 0.05 + Math.sin(el) * rad * 0.8, Math.sin(a) * Math.cos(el) * rad));
  }
  for (let i = 0; i < 3; i++) {
    const s = mesh(new THREE.SphereGeometry(0.03, 10, 6), mats.snow, (r() - 0.5) * 0.05, 0.1 + r() * 0.015, (r() - 0.5) * 0.05);
    s.scale.set(1.2, 0.35, 1);
    g.add(s);
  }
  g.scale.setScalar(size);
  return shadows(g);
}

/** Victorian street lamp with wreath */
export function buildLampPost() {
  const mats = getMats();
  const g = new THREE.Group();
  const iron = mats.iron;
  g.add(mesh(new THREE.CylinderGeometry(0.04, 0.055, 0.05, 12), iron, 0, 0.02, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.026, 0.04, 0.04, 12), iron, 0, 0.06, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.011, 0.015, 0.58, 10), iron, 0, 0.36, 0));
  for (const y of [0.12, 0.5, 0.63]) {
    const ring = mesh(new THREE.TorusGeometry(0.017, 0.005, 6, 14), iron, 0, y, 0);
    ring.rotation.x = Math.PI / 2;
    g.add(ring);
  }
  const headY = 0.7;
  const plate = mesh(new THREE.CylinderGeometry(0.034, 0.02, 0.02, 4), iron, 0, headY - 0.046, 0);
  plate.rotation.y = Math.PI / 4;
  g.add(plate);
  const coreMat = glowMat(0xffd08a, 2.3);
  g.add(mesh(new THREE.BoxGeometry(0.042, 0.068, 0.042), coreMat, 0, headY, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(0.006, 0.082, 0.006), iron, sx * 0.025, headY, sz * 0.025));
  const roof = mesh(new THREE.ConeGeometry(0.052, 0.042, 4), iron, 0, headY + 0.058, 0);
  roof.rotation.y = Math.PI / 4;
  g.add(roof);
  const roofSnow = mesh(new THREE.SphereGeometry(0.032, 12, 8), mats.snow, 0, headY + 0.072, 0);
  roofSnow.scale.set(1, 0.45, 1);
  g.add(roofSnow);
  g.add(mesh(new THREE.SphereGeometry(0.009, 8, 6), iron, 0, headY + 0.092, 0));
  // Wreath + bow on post
  const wreath = mesh(new THREE.TorusGeometry(0.038, 0.013, 8, 20), mats.holly, 0, 0.36, 0.018);
  g.add(wreath);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    g.add(mesh(new THREE.SphereGeometry(0.006, 6, 5), mats.berry, Math.cos(a) * 0.038, 0.36 + Math.sin(a) * 0.038, 0.03));
  }
  for (const s of [-1, 1]) {
    const loop = mesh(new THREE.TorusGeometry(0.012, 0.004, 6, 12), mats.red, s * 0.013, 0.322, 0.034);
    loop.scale.set(1.2, 0.8, 0.6);
    g.add(loop);
  }
  const light = new THREE.PointLight(0xffc56b, 0.7, 1.8, 2);
  light.position.y = headY;
  g.add(light);
  const glow = makeGlow(0xffcf86, 0.42, 0.6);
  glow.position.y = headY;
  g.add(glow);
  shadows(g);
  return { group: g, light, coreMat, glow };
}

/** Park bench with snow, a tartan blanket, thermos & mug, lantern at its feet */
export function buildBench() {
  const mats = getMats();
  const g = new THREE.Group();
  const wood = mats.woodLight;
  const iron = mats.iron;
  for (const z of [-0.04, 0, 0.04]) g.add(mesh(new THREE.BoxGeometry(0.36, 0.012, 0.034), wood, 0, 0.1, z));
  for (const y of [0.16, 0.205]) {
    const slat = mesh(new THREE.BoxGeometry(0.36, 0.032, 0.01), wood, 0, y, -0.068);
    slat.rotation.x = -0.12;
    g.add(slat);
  }
  for (const sx of [-0.16, 0.16]) {
    g.add(mesh(new THREE.BoxGeometry(0.014, 0.1, 0.014), iron, sx, 0.05, 0.045));
    const backLeg = mesh(new THREE.BoxGeometry(0.014, 0.24, 0.014), iron, sx, 0.12, -0.062);
    backLeg.rotation.x = -0.12;
    g.add(backLeg);
    g.add(mesh(new THREE.BoxGeometry(0.014, 0.012, 0.13), iron, sx, 0.09, -0.005));
    g.add(mesh(new THREE.BoxGeometry(0.018, 0.012, 0.12), iron, sx, 0.152, -0.002));
    g.add(mesh(new THREE.BoxGeometry(0.012, 0.05, 0.012), iron, sx, 0.126, 0.05));
  }
  g.add(mesh(new RoundedBoxGeometry(0.16, 0.022, 0.1, 2, 0.01), mats.snow, -0.08, 0.116, 0));
  g.add(mesh(new RoundedBoxGeometry(0.3, 0.014, 0.022, 2, 0.006), mats.snow, 0, 0.232, -0.072));
  const plaid = createPlaidTexture();
  plaid.repeat.set(0.6, 0.6);
  const blanketMat = new THREE.MeshStandardMaterial({ map: plaid, roughness: 0.95 });
  g.add(mesh(new THREE.BoxGeometry(0.11, 0.008, 0.1), blanketMat, 0.1, 0.11, 0));
  g.add(mesh(new THREE.BoxGeometry(0.11, 0.06, 0.006), blanketMat, 0.1, 0.08, 0.053));
  g.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.055, 12), mats.redGloss, 0.03, 0.135, -0.01));
  g.add(mesh(new THREE.CylinderGeometry(0.0125, 0.0125, 0.012, 12), mats.iron, 0.03, 0.168, -0.01));
  g.add(mesh(new THREE.CylinderGeometry(0.011, 0.01, 0.02, 12), mats.cream, 0.065, 0.118, 0.022));
  const handle = mesh(new THREE.TorusGeometry(0.007, 0.002, 6, 12), mats.cream, 0.078, 0.118, 0.022);
  handle.rotation.y = Math.PI / 2;
  g.add(handle);
  const lantern = buildLantern(0.9);
  lantern.group.position.set(-0.23, 0, 0.03);
  g.add(lantern.group);
  shadows(g);
  return { group: g, lantern };
}

/** Rural red mailbox with snow cap */
export function buildMailbox() {
  const mats = getMats();
  const g = new THREE.Group();
  const red = std(0xa3222b, 0.45, 0.2);
  g.add(mesh(new THREE.BoxGeometry(0.024, 0.24, 0.024), mats.woodDark, 0, 0.1, 0));
  g.add(mesh(new THREE.BoxGeometry(0.06, 0.04, 0.11), red, 0, 0.24, 0));
  const top = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.11, 16), red, 0, 0.26, 0);
  top.rotation.x = Math.PI / 2;
  g.add(top);
  g.add(mesh(new THREE.BoxGeometry(0.062, 0.07, 0.006), std(0x7c1a22, 0.5), 0, 0.25, 0.056));
  g.add(mesh(new THREE.BoxGeometry(0.006, 0.05, 0.01), std(0xe0b84a, 0.4, 0.5), 0.034, 0.29, -0.02));
  g.add(mesh(new THREE.BoxGeometry(0.006, 0.02, 0.03), std(0xe0b84a, 0.4, 0.5), 0.034, 0.31, -0.006));
  g.add(mesh(new RoundedBoxGeometry(0.068, 0.022, 0.12, 2, 0.01), mats.snow, 0, 0.294, 0));
  return shadows(g);
}

/** Tiny robin redbreast */
export function buildRobin() {
  const g = new THREE.Group();
  const brown = std(0x6b4a33, 0.85);
  g.add(Object.assign(mesh(new THREE.SphereGeometry(0.018, 12, 10), brown, 0, 0.018, 0), {}));
  g.children[0].scale.set(0.9, 0.85, 1.25);
  g.add(mesh(new THREE.SphereGeometry(0.014, 10, 8), std(0xd9532b, 0.8), 0, 0.015, 0.01));
  g.add(mesh(new THREE.SphereGeometry(0.012, 10, 8), brown, 0, 0.034, 0.016));
  const beak = mesh(new THREE.ConeGeometry(0.003, 0.01, 6), std(0xe8b54a, 0.5), 0, 0.033, 0.03);
  beak.rotation.x = Math.PI / 2;
  g.add(beak);
  for (const ex of [-0.007, 0.007]) g.add(mesh(new THREE.SphereGeometry(0.0022, 6, 5), std(0x050505, 0.2), ex, 0.037, 0.024));
  const tail = mesh(new THREE.BoxGeometry(0.012, 0.003, 0.024), brown, 0, 0.025, -0.026);
  tail.rotation.x = -0.5;
  g.add(tail);
  return shadows(g);
}

/** Wooden picket fence along an arc (degrees measured from +Z toward +X) */
export function buildFence(fromDeg, toDeg, radius) {
  const mats = getMats();
  const g = new THREE.Group();
  const woodMat = std(0x8c6a4a, 0.85);
  const a0 = THREE.MathUtils.degToRad(fromDeg);
  const a1 = THREE.MathUtils.degToRad(toDeg);
  const n = Math.max(2, Math.round((radius * Math.abs(a1 - a0)) / 0.17));
  const posts = [];
  for (let k = 0; k <= n; k++) {
    const a = a0 + ((a1 - a0) * k) / n;
    const x = Math.sin(a) * radius;
    const z = Math.cos(a) * radius;
    posts.push(new THREE.Vector3(x, getSnowHeight(x, z), z));
  }
  const postGeo = new THREE.BoxGeometry(0.024, 0.21, 0.024);
  const capGeo = new RoundedBoxGeometry(0.034, 0.02, 0.034, 2, 0.009);
  posts.forEach((p) => {
    g.add(mesh(postGeo, woodMat, p.x, p.y + 0.085, p.z));
    g.add(mesh(capGeo, mats.snow, p.x, p.y + 0.198, p.z));
  });
  const pickets = [];
  for (let k = 0; k < n; k++) {
    const A = posts[k];
    const B = posts[k + 1];
    const dx = B.x - A.x;
    const dz = B.z - A.z;
    const len = Math.hypot(dx, dz);
    const yaw = Math.atan2(dx, dz);
    const midY = (A.y + B.y) / 2;
    for (const ry of [0.055, 0.135]) {
      const rail = mesh(new THREE.BoxGeometry(0.012, 0.018, len), woodMat, (A.x + B.x) / 2, midY + ry, (A.z + B.z) / 2);
      rail.rotation.y = yaw;
      g.add(rail);
    }
    const snowRail = mesh(new RoundedBoxGeometry(0.02, 0.012, len * 0.85, 1, 0.005), mats.snow, (A.x + B.x) / 2, midY + 0.15, (A.z + B.z) / 2);
    snowRail.rotation.y = yaw;
    g.add(snowRail);
    for (let i = 1; i <= 3; i++) {
      const t = i / 4;
      pickets.push({ x: A.x + dx * t, z: A.z + dz * t, y: A.y + (B.y - A.y) * t, yaw });
    }
  }
  const picketMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.008, 0.15, 0.022), woodMat, pickets.length);
  const topGeo = new THREE.ConeGeometry(0.0156, 0.024, 4);
  topGeo.rotateY(Math.PI / 4);
  const topMesh = new THREE.InstancedMesh(topGeo, woodMat, pickets.length);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  pickets.forEach((pk, i) => {
    q.setFromEuler(e.set(0, pk.yaw, 0));
    m4.compose(new THREE.Vector3(pk.x, pk.y + 0.065, pk.z), q, new THREE.Vector3(1, 1, 1));
    picketMesh.setMatrixAt(i, m4);
    m4.compose(new THREE.Vector3(pk.x, pk.y + 0.152, pk.z), q, new THREE.Vector3(0.36, 1, 1));
    topMesh.setMatrixAt(i, m4);
  });
  g.add(picketMesh, topMesh);
  shadows(g);
  return { group: g, posts };
}

/** Wrapped gift (box or round hatbox) with ribbon & bow */
export function buildGift({ w, h, d, paper, accent, ribbon, style = 'dots', round = false }) {
  const g = new THREE.Group();
  const paperMat = new THREE.MeshStandardMaterial({ map: createGiftPaperTexture(paper, accent, style), roughness: 0.55 });
  const ribMat = new THREE.MeshStandardMaterial({ color: ribbon, roughness: 0.3, metalness: 0.5 });
  let topY;
  if (round) {
    g.add(mesh(new THREE.CylinderGeometry(w / 2, w / 2, h * 0.85, 28), paperMat, 0, h * 0.425, 0));
    g.add(mesh(new THREE.CylinderGeometry(w / 2 + 0.006, w / 2 + 0.006, h * 0.2, 28), paperMat, 0, h * 0.87, 0));
    g.add(mesh(new THREE.CylinderGeometry(w / 2 + 0.008, w / 2 + 0.008, h * 0.07, 28), ribMat, 0, h * 0.87, 0));
    topY = h * 0.97;
  } else {
    g.add(mesh(new THREE.BoxGeometry(w, h * 0.86, d), paperMat, 0, h * 0.43, 0));
    g.add(mesh(new THREE.BoxGeometry(w + 0.01, h * 0.2, d + 0.01), paperMat, 0, h * 0.87, 0));
    g.add(mesh(new THREE.BoxGeometry(w + 0.014, h * 0.98, d * 0.16), ribMat, 0, h * 0.49, 0));
    g.add(mesh(new THREE.BoxGeometry(w * 0.16, h * 0.98, d + 0.014), ribMat, 0, h * 0.49, 0));
    topY = h * 0.97;
  }
  const k = Math.min(w, d || w) / 0.15;
  for (const s of [-1, 1]) {
    const loop = mesh(new THREE.TorusGeometry(0.024 * k, 0.007 * k, 6, 14), ribMat, s * 0.018 * k, topY + 0.016 * k, 0);
    loop.rotation.set(0, s * 0.5, s * 0.45);
    loop.scale.set(1, 0.75, 0.8);
    g.add(loop);
    const tail = mesh(new THREE.BoxGeometry(0.012 * k, 0.003, 0.04 * k), ribMat, s * 0.012 * k, topY + 0.002, 0.02 * k);
    tail.rotation.y = s * 0.4;
    g.add(tail);
  }
  g.add(mesh(new THREE.SphereGeometry(0.01 * k, 8, 6), ribMat, 0, topY + 0.008 * k, 0));
  return shadows(g);
}

/** Wooden sleigh-sled with curled runners and cargo */
export function buildSled() {
  const mats = getMats();
  const g = new THREE.Group();
  const runnerMat = std(0xb3202a, 0.35, 0.4);
  for (const sx of [-0.055, 0.055]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx, 0.008, -0.13),
      new THREE.Vector3(sx, 0.006, 0.06),
      new THREE.Vector3(sx, 0.014, 0.12),
      new THREE.Vector3(sx, 0.042, 0.15),
      new THREE.Vector3(sx, 0.066, 0.13),
      new THREE.Vector3(sx, 0.058, 0.1)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.0055, 6), runnerMat));
    for (const z of [-0.09, 0, 0.08]) g.add(mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.036, 6), runnerMat, sx, 0.026, z));
  }
  for (let i = 0; i < 5; i++) g.add(mesh(new THREE.BoxGeometry(0.14, 0.008, 0.038), mats.woodLight, 0, 0.046, -0.1 + i * 0.047));
  for (const sx of [-0.068, 0.068]) g.add(mesh(new THREE.BoxGeometry(0.008, 0.01, 0.24), mats.wood, sx, 0.052, 0));
  const rope = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.055, 0.06, 0.12),
    new THREE.Vector3(-0.02, 0.02, 0.2),
    new THREE.Vector3(0.03, 0.008, 0.25),
    new THREE.Vector3(0.055, 0.06, 0.12)
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(rope, 30, 0.003, 5), mats.cream));
  const cargo = buildGift({ w: 0.07, h: 0.06, d: 0.07, paper: '#1f5a3d', accent: '#f1e2c0', ribbon: 0xc8202f, style: 'snow' });
  cargo.position.set(0.012, 0.05, -0.05);
  cargo.rotation.y = 0.3;
  g.add(cargo);
  const cargo2 = buildGift({ w: 0.05, h: 0.045, d: 0.05, paper: '#c9a447', accent: '#8e1b2e', ribbon: 0x8e1b2e, style: 'dots' });
  cargo2.position.set(-0.025, 0.05, 0.03);
  cargo2.rotation.y = -0.4;
  g.add(cargo2);
  return shadows(g);
}

/** Little reindeer with antlers, collar & bell, glowing red nose */
export function buildReindeer() {
  const mats = getMats();
  const g = new THREE.Group();
  const fur = std(0x8b5a3a, 0.9);
  const furLight = std(0xe6d2b4, 0.9);
  const antlerMat = std(0xd9c3a0, 0.7);

  const body = mesh(new THREE.CapsuleGeometry(0.058, 0.15, 6, 14), fur, 0, 0.2, 0);
  body.rotation.x = Math.PI / 2;
  g.add(body);
  const belly = mesh(new THREE.CapsuleGeometry(0.045, 0.12, 6, 12), furLight, 0, 0.178, 0.005);
  belly.rotation.x = Math.PI / 2;
  belly.scale.set(0.88, 1, 1);
  g.add(belly);
  for (const [lx, lz] of [[-0.033, 0.085], [0.033, 0.085], [-0.033, -0.085], [0.033, -0.085]]) {
    g.add(mesh(new THREE.CylinderGeometry(0.014, 0.011, 0.16, 8), fur, lx, 0.1, lz));
    g.add(mesh(new THREE.CylinderGeometry(0.012, 0.013, 0.024, 8), mats.coal, lx, 0.012, lz));
  }
  g.add(mesh(new THREE.SphereGeometry(0.02, 8, 6), furLight, 0, 0.235, -0.125));
  const neck = mesh(new THREE.CylinderGeometry(0.028, 0.038, 0.13, 10), fur, 0, 0.275, 0.1);
  neck.rotation.x = 0.6;
  g.add(neck);
  const collar = mesh(new THREE.TorusGeometry(0.034, 0.008, 6, 16), mats.red, 0, 0.255, 0.085);
  collar.rotation.x = Math.PI / 2 + 0.6;
  g.add(collar);
  g.add(mesh(new THREE.SphereGeometry(0.011, 10, 8), mats.gold, 0, 0.228, 0.112));

  const head = new THREE.Group();
  head.position.set(0, 0.325, 0.138);
  g.add(head);
  const skull = mesh(new THREE.SphereGeometry(0.045, 16, 12), fur, 0, 0.02, 0.025);
  skull.scale.set(0.9, 0.9, 1.15);
  head.add(skull);
  head.add(mesh(new THREE.SphereGeometry(0.03, 12, 10), furLight, 0, 0.0, 0.075));
  const noseMat = glowMat(0xff2a2a, 1.4);
  head.add(mesh(new THREE.SphereGeometry(0.014, 12, 10), noseMat, 0, 0.008, 0.104));
  const noseGlow = makeGlow(0xff4a4a, 0.09, 0.5);
  noseGlow.position.set(0, 0.008, 0.11);
  head.add(noseGlow);
  for (const ex of [-0.027, 0.027]) {
    head.add(mesh(new THREE.SphereGeometry(0.0075, 8, 6), mats.coal, ex, 0.035, 0.058));
    head.add(mesh(new THREE.SphereGeometry(0.0025, 6, 5), new THREE.MeshBasicMaterial({ color: 0xffffff }), ex + 0.002, 0.038, 0.065));
  }
  for (const s of [-1, 1]) {
    const ear = mesh(new THREE.ConeGeometry(0.014, 0.045, 8), fur, s * 0.042, 0.048, 0.005);
    ear.rotation.z = -s * 1.1;
    ear.scale.set(1, 1, 0.45);
    head.add(ear);
    const beam = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.02, 0.055, 0.0),
      new THREE.Vector3(s * 0.045, 0.105, -0.012),
      new THREE.Vector3(s * 0.068, 0.145, 0.006),
      new THREE.Vector3(s * 0.058, 0.185, 0.03)
    ]);
    head.add(new THREE.Mesh(new THREE.TubeGeometry(beam, 16, 0.0055, 5), antlerMat));
    const t1 = new THREE.CatmullRomCurve3([new THREE.Vector3(s * 0.045, 0.105, -0.012), new THREE.Vector3(s * 0.036, 0.135, 0.02), new THREE.Vector3(s * 0.03, 0.15, 0.04)]);
    head.add(new THREE.Mesh(new THREE.TubeGeometry(t1, 8, 0.004, 5), antlerMat));
    const t2 = new THREE.CatmullRomCurve3([new THREE.Vector3(s * 0.068, 0.145, 0.006), new THREE.Vector3(s * 0.09, 0.165, 0.012), new THREE.Vector3(s * 0.1, 0.178, 0.02)]);
    head.add(new THREE.Mesh(new THREE.TubeGeometry(t2, 8, 0.0035, 5), antlerMat));
  }
  shadows(g);
  return { group: g, head, noseMat, noseGlow };
}

/** Bare winter birch tree */
export function buildBirch(seed = 9, height = 0.9) {
  const r = rng(seed);
  const g = new THREE.Group();
  const tex = createBirchTexture();
  tex.repeat.set(1, 3);
  const barkMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 });
  const twigMat = std(0x4a3a30, 0.9);
  g.add(mesh(new THREE.CylinderGeometry(0.013, 0.03, height, 10), barkMat, 0, height / 2, 0));
  const addBranch = (base, dir, len, rad, mat, depth) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.4, rad, len, 5), mat);
    m.quaternion.setFromUnitVectors(UP, dir);
    m.position.copy(base).addScaledVector(dir, len / 2);
    g.add(m);
    if (depth > 0) {
      for (let k = 0; k < 2; k++) {
        const d2 = dir.clone().add(new THREE.Vector3((r() - 0.5) * 0.9, 0.35, (r() - 0.5) * 0.9)).normalize();
        addBranch(base.clone().addScaledVector(dir, len * (0.5 + r() * 0.4)), d2, len * 0.5, rad * 0.55, twigMat, depth - 1);
      }
    }
  };
  for (let i = 0; i < 9; i++) {
    const t = 0.4 + (i / 9) * 0.55;
    const yaw = i * 2.4 + r();
    const dir = new THREE.Vector3(Math.cos(yaw) * 0.75, 0.62 + r() * 0.25, Math.sin(yaw) * 0.75).normalize();
    addBranch(new THREE.Vector3(0, height * t, 0), dir, 0.08 + (1 - t) * 0.2 * (0.5 + r()), 0.007, barkMat, 1);
  }
  return shadows(g);
}

/** Snow-capped boulder */
export function buildRock(seed = 1, size = 0.05) {
  const mats = getMats();
  const g = new THREE.Group();
  const geo = new THREE.DodecahedronGeometry(size, 1);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const n = 1 + 0.18 * Math.sin(x * 60 + seed) * Math.cos(z * 55 + seed * 2) * Math.sin(y * 50 + seed * 3);
    p.setXYZ(i, x * n, y * n * 0.65, z * n);
  }
  geo.computeVertexNormals();
  g.add(mesh(geo, mats.rock, 0, size * 0.2, 0));
  const cap = mesh(new THREE.SphereGeometry(size * 0.85, 14, 8), mats.snow, 0, size * 0.55, 0);
  cap.scale.set(1, 0.32, 1);
  g.add(cap);
  return shadows(g);
}

/** Cattail reeds poking through the snow at the pond edge */
export function buildReeds(seed = 3, count = 7) {
  const r = rng(seed);
  const g = new THREE.Group();
  const stalkMat = std(0x7a7046, 0.9);
  const headMat = std(0x5b3a22, 0.85);
  for (let i = 0; i < count; i++) {
    const h = 0.12 + r() * 0.1;
    const a = r() * Math.PI * 2;
    const d = r() * 0.045;
    const reed = new THREE.Group();
    reed.position.set(Math.cos(a) * d, 0, Math.sin(a) * d);
    reed.rotation.set((r() - 0.5) * 0.3, 0, (r() - 0.5) * 0.3);
    reed.add(mesh(new THREE.CylinderGeometry(0.0016, 0.0024, h, 5), stalkMat, 0, h / 2, 0));
    if (r() < 0.75) reed.add(mesh(new THREE.CapsuleGeometry(0.0055, 0.03, 4, 6), headMat, 0, h - 0.01, 0));
    const leaf = mesh(new THREE.ConeGeometry(0.004, h * 0.8, 4), stalkMat, 0.004, h * 0.4, 0);
    leaf.rotation.z = -0.25;
    leaf.scale.set(1, 1, 0.3);
    reed.add(leaf);
    g.add(reed);
  }
  return shadows(g);
}

/** Candy cane staked in the snow */
export function buildCandyCane(h = 0.22) {
  const pts = [];
  for (let i = 0; i <= 4; i++) pts.push(new THREE.Vector3(0, (i / 4) * h, 0));
  const R = 0.034;
  for (let i = 1; i <= 10; i++) {
    const a = Math.PI - (i / 10) * (Math.PI + 0.7);
    pts.push(new THREE.Vector3(R + Math.cos(a) * R, h + Math.sin(a) * R, 0));
  }
  const tex = createStripeTexture();
  tex.repeat.set(9, 1);
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, 0.011, 10), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.25, metalness: 0.05 })));
  return shadows(g);
}

/** Signpost with two carved boards */
export function buildSignpost() {
  const mats = getMats();
  const g = new THREE.Group();
  g.add(mesh(new THREE.BoxGeometry(0.024, 0.38, 0.024), mats.woodDark, 0, 0.17, 0));
  g.add(mesh(new RoundedBoxGeometry(0.034, 0.02, 0.034, 2, 0.009), mats.snow, 0, 0.365, 0));
  const board = (text, w, y, rotY, xOff) => {
    const face = new THREE.MeshStandardMaterial({ map: createSignTexture(text), roughness: 0.8 });
    const sign = new THREE.Mesh(new THREE.BoxGeometry(w, 0.055, 0.012), [mats.wood, mats.wood, mats.wood, mats.wood, face, mats.wood]);
    sign.position.set(xOff, y, 0.018);
    sign.rotation.y = rotY;
    g.add(sign);
    const snow = mesh(new RoundedBoxGeometry(w * 0.9, 0.012, 0.016, 2, 0.005), mats.snow, xOff, y + 0.032, 0.018);
    snow.rotation.y = rotY;
    g.add(snow);
  };
  board('NORTH POLE', 0.22, 0.31, -0.12, 0.06);
  board('MERRY LANE', 0.19, 0.235, 0.16, -0.045);
  return shadows(g);
}

/** Footprints trail following a curve on the snow */
export function buildFootprints(points) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, 0, z)));
  const n = Math.floor(curve.getLength() / 0.052);
  const geo = new THREE.CircleGeometry(1, 12);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshStandardMaterial({
    color: 0x5c759c,
    roughness: 1,
    transparent: true,
    opacity: 0.86,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2
  });
  const im = new THREE.InstancedMesh(geo, mat, n);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const s = new THREE.Vector3(0.015, 1, 0.027);
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const p = curve.getPointAt(t);
    const tan = curve.getTangentAt(t);
    const side = i % 2 ? 1 : -1;
    const perp = new THREE.Vector3(-tan.z, 0, tan.x).normalize();
    p.addScaledVector(perp, 0.016 * side);
    p.y = getSnowHeight(p.x, p.z) + 0.004;
    q.setFromEuler(e.set(0, Math.atan2(tan.x, tan.z), 0));
    m4.compose(p, q, s);
    im.setMatrixAt(i, m4);
  }
  im.raycast = () => {};
  return im;
}

/** Flat stepping stones dusted with snow */
export function buildPathStones(points, seed = 4) {
  const r = rng(seed);
  const g = new THREE.Group();
  const geo = new THREE.CylinderGeometry(1, 1.1, 1, 9);
  points.forEach(([x, z]) => {
    const shade = 0.42 + r() * 0.12;
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: new THREE.Color(shade, shade, shade * 1.06), roughness: 0.9, flatShading: true }));
    const k = 0.8 + r() * 0.4;
    m.scale.set(0.07 * k, 0.018, 0.055 * k);
    m.position.set(x, getSnowHeight(x, z) + 0.004, z);
    m.rotation.y = r() * Math.PI;
    m.receiveShadow = true;
    g.add(m);
    if (r() < 0.6) {
      const dust = mesh(new THREE.SphereGeometry(0.03 * k, 10, 6), getMats().snow, x + (r() - 0.5) * 0.03, getSnowHeight(x, z) + 0.013, z + (r() - 0.5) * 0.02);
      dust.scale.set(1, 0.18, 0.8);
      g.add(dust);
    }
  });
  return g;
}

export function buildDrift(w, h, d) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), getMats().snow);
  m.scale.set(w, h, d);
  m.receiveShadow = true;
  return m;
}
