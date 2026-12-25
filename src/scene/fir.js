import * as THREE from 'three';
import { rng } from './util.js';
import { getMats } from './mats.js';

let FROND_GEO = null;
function frondGeo() {
  if (!FROND_GEO) {
    // Softened rounded-tip pine bough frond (base at x=0, tip at x=1)
    const g = new THREE.CapsuleGeometry(0.24, 0.56, 4, 8);
    g.rotateZ(-Math.PI / 2);
    g.translate(0.5, 0, 0);
    FROND_GEO = g;
  }
  return FROND_GEO;
}

/**
 * Natural-looking hero fir built from lush drooping rounded-tip branch fronds (instanced),
 * with soft snow resting on the upper branches.
 */
export function buildFir(opts = {}) {
  const {
    height = 1.2,
    reach = 0.4,
    layers = 14,
    base = 11,
    top = 4,
    snowRatio = 0.45,
    seed = 7,
    trunkH = 0.12,
    colorA = 0x173f2b,
    colorB = 0x2e6444,
    droop = 0.42,
    trunkRadius = null
  } = opts;
  const mats = getMats();
  const r = rng(seed);
  const group = new THREE.Group();

  const tr = trunkRadius ?? reach * 0.1;
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(tr * 0.7, tr, trunkH + 0.12, 8), mats.bark);
  trunk.position.y = (trunkH + 0.12) / 2 - 0.06;
  trunk.castShadow = true;
  group.add(trunk);

  const coreH = height - trunkH;
  const core = new THREE.Mesh(new THREE.ConeGeometry(reach * 0.42, coreH, 12), mats.pineCore);
  core.position.y = trunkH + coreH / 2;
  group.add(core);

  const records = [];
  const tips = [];
  const profile = [];
  for (let k = 0; k < layers; k++) {
    const t = k / (layers - 1);
    const y = trunkH + t * coreH * 0.93;
    const L = reach * Math.pow(1 - t, 0.92) * 0.94 + reach * 0.08;
    const n = Math.max(3, Math.round(base + (top - base) * t));
    const off = r() * Math.PI * 2;
    const d0 = droop * (1 - t * 0.45);
    profile.push({ y, radius: L * Math.cos(d0) });
    for (let i = 0; i < n; i++) {
      records.push({
        layer: k,
        t,
        y: y + (r() - 0.5) * 0.025,
        yaw: off + (i / n) * Math.PI * 2 + (r() - 0.5) * 0.35,
        len: L * (0.84 + r() * 0.28),
        d: d0 + (r() - 0.5) * 0.16,
        c: r()
      });
    }
  }

  const frondMesh = new THREE.InstancedMesh(frondGeo(), mats.pine, records.length);
  const snowList = [];
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const s = new THREE.Vector3();
  const p = new THREE.Vector3();
  const cA = new THREE.Color(colorA);
  const cB = new THREE.Color(colorB);
  const col = new THREE.Color();

  records.forEach((rc, i) => {
    e.set(0, rc.yaw, -rc.d, 'YZX');
    q.setFromEuler(e);
    p.set(0, rc.y, 0);
    s.set(rc.len, rc.len * 0.24, rc.len * 0.52);
    m4.compose(p, q, s);
    frondMesh.setMatrixAt(i, m4);
    col.lerpColors(cA, cB, rc.c).multiplyScalar(0.82 + 0.24 * rc.t);
    frondMesh.setColorAt(i, col);
    const tip = new THREE.Vector3(1, 0, 0).applyQuaternion(q).multiplyScalar(rc.len * 0.9).add(p);
    tips.push({ pos: tip, yaw: rc.yaw, layer: rc.layer, len: rc.len, t: rc.t });
    if (r() < snowRatio) snowList.push(rc);
  });
  frondMesh.instanceMatrix.needsUpdate = true;
  frondMesh.castShadow = true;
  frondMesh.receiveShadow = true;
  group.add(frondMesh);

  if (snowList.length) {
    const snowMesh = new THREE.InstancedMesh(frondGeo(), mats.snow, snowList.length);
    snowList.forEach((rc, i) => {
      e.set(0, rc.yaw, -rc.d, 'YZX');
      q.setFromEuler(e);
      p.set(0, rc.y + rc.len * 0.065, 0);
      s.set(rc.len * 0.72, rc.len * 0.13, rc.len * 0.4);
      m4.compose(p, q, s);
      snowMesh.setMatrixAt(i, m4);
    });
    snowMesh.castShadow = false; // Hero foliage already casts the silhouette shadow
    snowMesh.receiveShadow = true;
    group.add(snowMesh);
  }

  const leader = new THREE.Mesh(
    new THREE.CapsuleGeometry(reach * 0.055, reach * 0.18, 4, 8),
    new THREE.MeshStandardMaterial({ color: colorB, roughness: 0.88, envMapIntensity: 0.18 })
  );
  leader.position.y = trunkH + coreH * 0.96;
  group.add(leader);

  return { group, tips, profile, frondMesh, height };
}

/**
 * Plump, velvety storybook rounded evergreen for the background forest!
 * Uses softly scalloped rounded snow-laden bough tiers instead of 200+ sharp needles:
 * - Much softer, cozier handcrafted miniature look (harmonizes with snowman & chibi figurine)
 * - Ultra-matte low-reflection foliage + snow (zero harsh specular)
 * - Easily merges via Static Batching (all 9 background pines collapse to 2-3 draw calls!)
 */
export function buildSoftPine({ height = 0.85, reach = 0.25, seed = 1 } = {}) {
  const mats = getMats();
  const r = rng(seed);
  const group = new THREE.Group();
  const pineMat = seed % 2 === 0 ? mats.pineSoftA : mats.pineSoftB;

  const trunkH = height * 0.16;
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(reach * 0.12, reach * 0.17, trunkH + 0.06, 8),
    mats.bark
  );
  trunk.position.y = trunkH / 2 - 0.02;
  trunk.castShadow = true;
  group.add(trunk);

  const tierCount = height > 0.75 ? 4 : 3;
  const crownH = height - trunkH;

  for (let i = 0; i < tierCount; i++) {
    const t = i / (tierCount - 1 || 1);
    const tierR = reach * (1.0 - t * 0.62);
    const tierH = (crownH / tierCount) * (1.42 - t * 0.12);
    const yBase = trunkH + t * crownH * 0.72;

    // Softly scalloped plump bell/teardrop pine tier (LatheGeometry with gentle scalloped undulation)
    const profile = [
      new THREE.Vector2(0.001, 0),
      new THREE.Vector2(tierR * 0.84, 0.015 * tierH),
      new THREE.Vector2(tierR * 1.0, 0.16 * tierH),
      new THREE.Vector2(tierR * 0.88, 0.42 * tierH),
      new THREE.Vector2(tierR * 0.58, 0.72 * tierH),
      new THREE.Vector2(tierR * 0.24, 0.93 * tierH),
      new THREE.Vector2(0.001, tierH)
    ];
    const boughGeo = new THREE.LatheGeometry(profile, 18);
    // Add gentle organic scalloped lobes around the skirt so it looks plump and fluffy, never stiff!
    const pos = boughGeo.attributes.position;
    const lobes = 6 + (i % 2);
    const phase = r() * Math.PI * 2;
    for (let v = 0; v < pos.count; v++) {
      const vx = pos.getX(v);
      const vy = pos.getY(v);
      const vz = pos.getZ(v);
      const rad = Math.hypot(vx, vz);
      if (rad > 0.002) {
        const ang = Math.atan2(vz, vx);
        const hNorm = vy / tierH;
        const scallop = 1 + 0.095 * Math.sin(ang * lobes + phase) * Math.sin(hNorm * Math.PI);
        const droopY = -0.04 * tierH * Math.max(0, Math.sin(ang * lobes + phase)) * (1 - hNorm);
        pos.setXYZ(v, vx * scallop, vy + droopY, vz * scallop);
      }
    }
    boughGeo.computeVertexNormals();

    const bough = new THREE.Mesh(boughGeo, pineMat);
    bough.position.y = yBase;
    bough.castShadow = true;
    bough.receiveShadow = true;
    group.add(bough);

    // Fluffy snow pillow draped warmly over the upper shoulder of each rounded tier
    const snowProfile = [
      new THREE.Vector2(tierR * 0.86, 0.34 * tierH),
      new THREE.Vector2(tierR * 0.91, 0.43 * tierH),
      new THREE.Vector2(tierR * 0.65, 0.73 * tierH),
      new THREE.Vector2(tierR * 0.28, 0.95 * tierH),
      new THREE.Vector2(0.001, tierH * 1.035)
    ];
    const snowGeo = new THREE.LatheGeometry(snowProfile, 16);
    const sPos = snowGeo.attributes.position;
    for (let v = 0; v < sPos.count; v++) {
      const vx = sPos.getX(v);
      const vy = sPos.getY(v);
      const vz = sPos.getZ(v);
      const rad = Math.hypot(vx, vz);
      if (rad > 0.002) {
        const ang = Math.atan2(vz, vx);
        const hNorm = vy / tierH;
        const scallop = 1 + 0.085 * Math.sin(ang * lobes + phase) * Math.sin(Math.min(1, hNorm) * Math.PI);
        sPos.setXYZ(v, vx * scallop, vy, vz * scallop);
      }
    }
    snowGeo.computeVertexNormals();

    const snowCap = new THREE.Mesh(snowGeo, mats.snow);
    snowCap.position.y = yBase + 0.006;
    snowCap.castShadow = false;
    snowCap.receiveShadow = true;
    group.add(snowCap);
  }

  // Cute round snow pom-pom resting on the very rounded top tip!
  const topPom = new THREE.Mesh(new THREE.SphereGeometry(reach * 0.13, 10, 8), mats.snow);
  topPom.scale.set(1, 0.85, 1);
  topPom.position.y = height * 0.96;
  topPom.receiveShadow = true;
  group.add(topPom);

  return { group };
}
