import * as THREE from 'three';
import { createWalnutTexture, createPlaqueCanvasTexture } from './textures.js';
import { createReliefBandTexture } from './detailTextures.js';
import { getMats } from './mats.js';
import { tagInteractive } from './util.js';

/** Turned walnut pedestal with carved gold-inlaid holly band, brass bands, bun feet, plaque & wind-up key */
export function buildPedestal(initialPlaqueText) {
  const mats = getMats();
  const group = new THREE.Group();
  const walnutMat = new THREE.MeshStandardMaterial({ map: createWalnutTexture(), roughness: 0.3, metalness: 0.06 });

  const profile = [
    [0, -2.16], [2.12, -2.16], [2.17, -2.13], [2.19, -2.07], [2.17, -2.01], [2.1, -1.97], [2.04, -1.95],
    [2.0, -1.9], [1.97, -1.82], [1.95, -1.74], [1.935, -1.68], [1.93, -1.2], [1.95, -1.17], [1.985, -1.13],
    [2.0, -1.07], [1.99, -1.02], [1.95, -0.98], [1.88, -0.95], [1.81, -0.92], [1.77, -0.895], [1.745, -0.875],
    [1.74, -0.86], [0, -0.86]
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const base = new THREE.Mesh(new THREE.LatheGeometry(profile, 120), walnutMat);
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(1.934, 1.934, 0.44, 120, 1, true),
    new THREE.MeshStandardMaterial({ map: createReliefBandTexture(), roughness: 0.38, metalness: 0.35 })
  );
  band.position.y = -1.44;
  group.add(band);

  const ring = (R, tube, y) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(R, tube, 16, 140), mats.brass);
    m.rotation.x = Math.PI / 2;
    m.position.y = y;
    group.add(m);
  };
  ring(1.762, 0.034, -0.877);
  ring(2.0, 0.022, -1.07);
  ring(1.94, 0.011, -1.205);
  ring(1.94, 0.011, -1.675);
  ring(2.19, 0.02, -2.07);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.095, 18, 12), mats.brass);
    foot.scale.set(1.25, 0.78, 1.25);
    foot.position.set(Math.sin(a) * 2.05, -2.21, Math.cos(a) * 2.05);
    foot.castShadow = true;
    group.add(foot);
  }

  // Engraved brass plaque
  const plaqueAsset = createPlaqueCanvasTexture(initialPlaqueText);
  const arc = 0.72;
  const plaque = new THREE.Mesh(
    new THREE.CylinderGeometry(1.948, 1.948, 0.3, 48, 1, true, -arc / 2, arc),
    new THREE.MeshStandardMaterial({ map: plaqueAsset.texture, roughness: 0.3, metalness: 0.7 })
  );
  plaque.position.y = -1.44;
  plaque.userData.noBatch = true;
  group.add(plaque);
  const frame = new THREE.Mesh(new THREE.CylinderGeometry(1.942, 1.942, 0.34, 48, 1, true, -(arc + 0.04) / 2, arc + 0.04), mats.brass);
  frame.position.y = -1.44;
  group.add(frame);
  for (const sa of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const a = sa * (arc / 2 - 0.02);
      const rivet = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), mats.brass);
      rivet.position.set(Math.sin(a) * 1.952, -1.44 + sy * 0.125, Math.cos(a) * 1.952);
      group.add(rivet);
    }
  }

  // Brass wind-up key
  const pivot = new THREE.Group();
  const keyAngle = 1.15;
  pivot.position.set(Math.sin(keyAngle) * 1.935, -1.44, Math.cos(keyAngle) * 1.935);
  pivot.rotation.y = keyAngle;
  group.add(pivot);
  const esc = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.08, 24), mats.brass);
  esc.rotation.x = Math.PI / 2;
  esc.position.z = 0.02;
  pivot.add(esc);
  const windUpKey = new THREE.Group();
  windUpKey.userData.noBatch = true;
  pivot.add(windUpKey);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.34, 16), mats.brass);
  shaft.rotation.x = Math.PI / 2;
  shaft.position.z = 0.16;
  windUpKey.add(shaft);
  const loopGeo = new THREE.TorusGeometry(0.14, 0.032, 14, 28);
  for (const ly of [0.14, -0.14]) {
    const loop = new THREE.Mesh(loopGeo, mats.brass);
    loop.position.set(0, ly, 0.34);
    loop.rotation.y = Math.PI / 2;
    windUpKey.add(loop);
  }
  const hub = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 16), mats.brass);
  hub.position.z = 0.33;
  windUpKey.add(hub);
  const hit = new THREE.Mesh(new THREE.SphereGeometry(0.36, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.z = 0.28;
  hit.userData.interactiveId = 'windup';
  hit.userData.interactiveHint = '拨动发条 · 启动音乐盒与旋转';
  windUpKey.add(hit);

  return { group, windUpKey, windUpHitbox: hit, updatePlaque: plaqueAsset.update };
}
