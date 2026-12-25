import * as THREE from 'three';
import { getMats } from './mats.js';
import { mesh } from './util.js';
import { createKnitTexture } from './detailTextures.js';

function lumpySphere(radius, seed, amp = 0.035) {
  const g = new THREE.SphereGeometry(radius, 32, 24);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const n = Math.sin(x * 31 + seed) * Math.cos(y * 27 + seed * 1.7) * Math.sin(z * 29 + seed * 2.3);
    const k = 1 + amp * n;
    p.setXYZ(i, x * k, y * k, z * k);
  }
  g.computeVertexNormals();
  return g;
}

function twig(mats, from, dir, len, rad) {
  const g = new THREE.Group();
  const up = new THREE.Vector3(0, 1, 0);
  const d = dir.clone().normalize();
  const main = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.55, rad, len, 6), mats.bark);
  main.quaternion.setFromUnitVectors(up, d);
  main.position.copy(from).addScaledVector(d, len / 2);
  g.add(main);
  const fork = from.clone().addScaledVector(d, len * 0.72);
  for (const [ox, oy] of [[0.5, 0.7], [-0.2, 0.9]]) {
    const d2 = d.clone().add(new THREE.Vector3(ox * Math.sign(d.x || 1) * 0.4, oy * 0.5, 0.15)).normalize();
    const sub = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.3, rad * 0.55, len * 0.32, 5), mats.bark);
    sub.quaternion.setFromUnitVectors(up, d2);
    sub.position.copy(fork).addScaledVector(d2, len * 0.16);
    g.add(sub);
  }
  return g;
}

/** Hand-packed snowman: lumpy snowballs, coal smile, carrot nose, knit scarf w/ fringe, top hat with holly, twig arms */
export function buildSnowman() {
  const mats = getMats();
  const g = new THREE.Group();

  const mound = new THREE.Mesh(new THREE.SphereGeometry(0.21, 24, 12), mats.snow);
  mound.scale.set(1, 0.22, 1);
  g.add(mound);

  const base = mesh(lumpySphere(0.165, 1.3), mats.snow, 0, 0.14, 0);
  const mid = mesh(lumpySphere(0.122, 2.1), mats.snow, 0, 0.355, 0);
  const head = mesh(lumpySphere(0.092, 3.7, 0.025), mats.snow, 0, 0.52, 0);
  g.add(base, mid, head);

  // Coal eyes + smile
  for (const ex of [-0.031, 0.031]) {
    g.add(mesh(new THREE.SphereGeometry(0.012, 10, 8), mats.coal, ex, 0.548, 0.082));
  }
  for (let k = 0; k < 5; k++) {
    const a = -0.5 + k * 0.25;
    g.add(mesh(new THREE.SphereGeometry(0.0075, 8, 6), mats.coal, Math.sin(a) * 0.085, 0.494 + Math.abs(a) * 0.03, Math.cos(a) * 0.084));
  }
  // Carrot nose with ridges
  const nose = new THREE.Group();
  nose.position.set(0, 0.522, 0.088);
  nose.rotation.x = 0.12;
  const carrot = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.1, 10), mats.carrot);
  carrot.rotation.x = Math.PI / 2;
  carrot.position.z = 0.05;
  nose.add(carrot);
  for (const z of [0.022, 0.045]) {
    const ridge = new THREE.Mesh(new THREE.TorusGeometry(0.0145 - z * 0.12, 0.002, 4, 12), new THREE.MeshStandardMaterial({ color: 0xc85a18, roughness: 0.7 }));
    ridge.position.z = z;
    nose.add(ridge);
  }
  g.add(nose);

  // Coal buttons
  for (const by of [0.31, 0.355, 0.4]) {
    const dz = Math.sqrt(Math.max(0, 0.122 ** 2 - (by - 0.355) ** 2));
    g.add(mesh(new THREE.SphereGeometry(0.012, 10, 8), mats.coal, 0, by, dz));
  }

  // Knit scarf with tail & fringe
  const knitRing = createKnitTexture(['#c3262f', '#f3e9d6', '#1f5a3d'], 4, true);
  knitRing.repeat.set(3, 1);
  const knitTail = createKnitTexture(['#c3262f', '#f3e9d6', '#1f5a3d'], 3, false);
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.027, 10, 28), new THREE.MeshStandardMaterial({ map: knitRing, roughness: 0.95 }));
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 0.448;
  g.add(scarf);
  const tail = new THREE.Group();
  tail.position.set(0.05, 0.44, 0.08);
  tail.rotation.set(-0.28, 0, -0.18);
  tail.add(mesh(new THREE.BoxGeometry(0.05, 0.15, 0.016), new THREE.MeshStandardMaterial({ map: knitTail, roughness: 0.95 }), 0, -0.075, 0));
  for (let i = 0; i < 5; i++) tail.add(mesh(new THREE.BoxGeometry(0.006, 0.026, 0.006), mats.red, -0.02 + i * 0.01, -0.163, 0));
  g.add(tail);

  // Top hat with red band & holly sprig
  const hat = new THREE.Group();
  hat.position.set(0, 0.6, -0.005);
  hat.rotation.z = -0.16;
  hat.add(mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.012, 28), mats.coal, 0, 0, 0));
  hat.add(mesh(new THREE.CylinderGeometry(0.066, 0.07, 0.11, 28), mats.coal, 0, 0.06, 0));
  hat.add(mesh(new THREE.CylinderGeometry(0.0712, 0.0718, 0.022, 28), mats.red, 0, 0.018, 0));
  for (const [lx, rz] of [[0.0, 0.5], [0.025, -0.4]]) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), mats.holly);
    leaf.scale.set(1.6, 0.35, 0.8);
    leaf.position.set(0.05 + lx, 0.03, 0.045);
    leaf.rotation.z = rz;
    hat.add(leaf);
  }
  for (const [bx, by] of [[0.055, 0.025], [0.067, 0.03], [0.06, 0.04]]) hat.add(mesh(new THREE.SphereGeometry(0.007, 8, 6), mats.berry, bx, by, 0.055));
  g.add(hat);

  // Twig arms
  g.add(twig(mats, new THREE.Vector3(0.1, 0.38, 0), new THREE.Vector3(0.85, 0.5, 0.1), 0.22, 0.008));
  g.add(twig(mats, new THREE.Vector3(-0.1, 0.38, 0), new THREE.Vector3(-0.85, 0.62, 0.15), 0.22, 0.008));

  g.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  return { group: g };
}

/** Tiny hand-built mini snowman (for the hidden figurine's corner) */
export function buildMiniSnowman() {
  const mats = getMats();
  const g = new THREE.Group();
  g.scale.setScalar(1.22);
  g.add(mesh(lumpySphere(0.05, 5.1, 0.04), mats.snow, 0, 0.042, 0));
  g.add(mesh(lumpySphere(0.036, 6.3, 0.04), mats.snow, 0, 0.112, 0));
  for (const ex of [-0.011, 0.011]) g.add(mesh(new THREE.SphereGeometry(0.0048, 6, 5), mats.coal, ex, 0.12, 0.033));
  for (const by of [0.038, 0.06]) g.add(mesh(new THREE.SphereGeometry(0.0042, 6, 5), mats.coal, 0, by, 0.048));
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.0065, 0.03, 6), mats.carrot);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 0.112, 0.047);
  g.add(nose);
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.031, 0.009, 6, 16), mats.red);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 0.084;
  g.add(scarf);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0032, 0.065, 5), mats.bark);
  arm.position.set(0.05, 0.09, 0);
  arm.rotation.z = -1.0;
  g.add(arm);
  g.traverse((o) => {
    if (o.isMesh) o.castShadow = true;
  });
  return g;
}
