import * as THREE from 'three';
import { getSnowHeight, buildTerrain, buildPond, buildSnowGlints } from './terrain.js';
import { batchStaticMeshes } from './batcher.js';
import { buildPedestal } from './pedestal.js';
import { buildHeroTree } from './heroTree.js';
import { buildSoftPine } from './fir.js';
import { buildCabin } from './cabin.js';
import { buildSnowman } from './snowman.js';
import { buildFigurine } from './figurine.js';
import * as D from './details.js';
import * as G from './gardenProps.js';

export { getSnowHeight };
export const GLOBE_CENTER_Y = 0.55;
export const GLOBE_RADIUS = 2.24;

const PROXY_MAT = new THREE.MeshBasicMaterial({ visible: false });

function createProxyHitbox(parent, id, hint, geo, x, y, z) {
  const m = new THREE.Mesh(geo, PROXY_MAT);
  m.position.set(x, y, z);
  m.userData.interactiveId = id;
  m.userData.interactiveHint = hint;
  m.userData.noBatch = true;
  parent.add(m);
  return m;
}

/*
 * Layout (top view, +Z faces the viewer):
 *   back rim   : plush rounded snowy pine forest + winter birches
 *   back-left  : storybook log cabin on a little hill (woodpile, porch, chimney smoke)
 *                └ behind it: hidden chibi figurine with her mini snowman & lantern + footprints
 *   back-right : lush decorated hero Christmas tree on a mound, patterned gifts on a tartan skirt
 *   mid        : stepping-stone path from porch with Victorian lamp post & iron lanterns
 *   front-left : hand-packed snowman, gift sled, red mailbox w/ robin, curved picket fence
 *   front-right: frozen glacial pond with reeds & rocks, drinking reindeer, park bench, signpost
 */
export function buildSnowGlobe(initialPlaqueText) {
  const root = new THREE.Group();
  const interactiveTargets = [];

  const pedestal = buildPedestal(initialPlaqueText);
  // Batch static pedestal parts (wood, brass rings, bun feet, rivets) & the brass wind-up key geometry
  batchStaticMeshes(pedestal.group);
  batchStaticMeshes(pedestal.windUpKey);
  root.add(pedestal.group);
  interactiveTargets.push(pedestal.windUpHitbox);

  const turntable = new THREE.Group();
  root.add(turntable);

  turntable.add(
    buildTerrain(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        vertexColors: true,
        roughness: 0.94,
        envMapIntensity: 0.16
      })
    )
  );
  turntable.add(buildPond());
  const glints = buildSnowGlints(560);
  turntable.add(glints.points);

  const place = (obj, x, z, rotY = 0, yOff = 0) => {
    obj.position.set(x, getSnowHeight(x, z) + yOff, z);
    obj.rotation.y = rotY;
    turntable.add(obj);
    return obj;
  };
  const lanterns = [];

  // ---------- Hero Christmas Tree ----------
  const TREE = { x: 0.55, z: -0.5 };
  const treeBaseY = getSnowHeight(TREE.x, TREE.z) - 0.02;
  const hero = buildHeroTree((lx, lz) => getSnowHeight(TREE.x + lx, TREE.z + lz) - treeBaseY);
  hero.group.position.set(TREE.x, treeBaseY, TREE.z);
  turntable.add(hero.group);
  interactiveTargets.push(
    createProxyHitbox(
      turntable,
      'tree',
      '圣诞树 · 点击切换彩灯节奏',
      new THREE.ConeGeometry(0.68, 2.25, 10),
      TREE.x,
      treeBaseY + 1.12,
      TREE.z
    )
  );

  // ---------- Gifts (each box individually hops, internally batched!) ----------
  const giftsGroup = new THREE.Group();
  giftsGroup.userData.noBatch = true;
  turntable.add(giftsGroup);
  const giftMeshes = [];
  const giftSpecs = [
    { x: 0.4, z: 0.05, w: 0.17, h: 0.13, d: 0.15, paper: '#b3192b', accent: '#f3d27a', ribbon: 0xf0c75e, style: 'dots', ry: 0.3 },
    { x: 0.63, z: 0.1, w: 0.12, h: 0.18, d: 0.12, paper: '#1f5a3d', accent: '#f6e7c1', ribbon: 0xc8202f, style: 'stripes', ry: -0.4 },
    { x: 0.85, z: -0.02, w: 0.15, h: 0.1, d: 0.15, paper: '#e8dcc0', accent: '#b3192b', ribbon: 0x1f5a3d, style: 'stars', ry: 0.15 },
    { x: 0.21, z: -0.1, w: 0.11, h: 0.09, d: 0.11, paper: '#6d1a36', accent: '#e9c46a', ribbon: 0xe9c46a, style: 'snow', ry: 0.8 },
    { x: 0.52, z: 0.24, w: 0.09, h: 0.075, d: 0.09, paper: '#2b4c7e', accent: '#f1f1f1', ribbon: 0xf1f1f1, style: 'stars', ry: -0.2 },
    { x: 0.76, z: 0.18, w: 0.1, h: 0.09, d: 0.1, paper: '#c9a447', accent: '#7a1630', ribbon: 0x7a1630, style: 'dots', ry: 0, round: true },
    { x: 0.4, z: 0.05, w: 0.09, h: 0.07, d: 0.09, paper: '#f3eee4', accent: '#c41e2a', ribbon: 0xc41e2a, style: 'stripes', ry: 0.9, stackOn: 0 }
  ];
  giftSpecs.forEach((spec) => {
    const gift = D.buildGift(spec);
    let y = getSnowHeight(spec.x, spec.z) - 0.008;
    if (spec.stackOn !== undefined) y += giftSpecs[spec.stackOn].h * 0.97;
    gift.position.set(spec.x, y, spec.z);
    gift.rotation.y = spec.ry;
    batchStaticMeshes(gift);
    giftsGroup.add(gift);
    giftMeshes.push({ group: gift, baseY: y });
  });
  interactiveTargets.push(
    createProxyHitbox(
      turntable,
      'gifts',
      '圣诞礼物盒 · 点击抽取祝福签',
      new THREE.CylinderGeometry(0.42, 0.45, 0.34, 10),
      0.53,
      getSnowHeight(0.53, 0.08) + 0.16,
      0.08
    )
  );

  // ---------- Storybook Log Cabin ----------
  const CABIN = { x: -0.7, z: -0.28, rot: 0.55 };
  const cabin = buildCabin();
  const cosR = Math.cos(CABIN.rot);
  const sinR = Math.sin(CABIN.rot);
  const toWorld = (lx, lz) => [CABIN.x + lx * cosR + lz * sinR, CABIN.z - lx * sinR + lz * cosR];
  let groundMax = -Infinity;
  for (const [lx, lz] of [[0, 0], [0.4, 0.3], [-0.4, 0.3], [0.4, -0.3], [-0.4, -0.3]]) {
    const [wx, wz] = toWorld(lx, lz);
    groundMax = Math.max(groundMax, getSnowHeight(wx, wz));
  }
  cabin.group.position.set(CABIN.x, groundMax - 0.03, CABIN.z);
  cabin.group.rotation.y = CABIN.rot;
  turntable.add(cabin.group);
  lanterns.push(cabin.doorLantern);
  const cabinProxy = createProxyHitbox(
    turntable,
    'cabin',
    '温暖小木屋 · 点击开关炉火暖灯与炊烟',
    new THREE.BoxGeometry(0.95, 0.95, 0.85),
    CABIN.x,
    groundMax + 0.42,
    CABIN.z
  );
  cabinProxy.rotation.y = CABIN.rot;
  interactiveTargets.push(cabinProxy);

  // ---------- Hidden Chibi Figurine Behind the Cabin + Her Cozy Cocoa Stump Table ----------
  const [figX, figZ] = toWorld(-0.1, -0.62);
  const fig = buildFigurine();
  fig.group.userData.noBatch = true;
  const figBaseY = getSnowHeight(figX, figZ) - 0.008;
  fig.group.position.set(figX, figBaseY, figZ);
  fig.group.rotation.y = Math.atan2(figX, figZ);
  turntable.add(fig.group);
  lanterns.push(fig.lantern);

  const [cocoaX, cocoaZ] = toWorld(-0.44, -0.5);
  place(G.buildCocoaTable(), cocoaX, cocoaZ, 0.9, -0.008);

  interactiveTargets.push(
    createProxyHitbox(
      turntable,
      'figurine',
      '秘密小彩蛋',
      new THREE.SphereGeometry(0.32, 8, 6),
      figX,
      figBaseY + 0.28,
      figZ
    )
  );

  // Footprints from the porch around the cabin to her secret corner
  turntable.add(
    D.buildFootprints([
      [-0.26, 0.14], [-0.06, -0.18], [-0.1, -0.6], [-0.44, -0.9], [-0.8, -0.94], [figX + 0.12, figZ - 0.06]
    ])
  );

  // ---------- Hand-Packed Snowman (batched internally so whole snowman wobbles cleanly) ----------
  const snowman = buildSnowman();
  snowman.group.userData.noBatch = true;
  batchStaticMeshes(snowman.group);
  place(snowman.group, -0.88, 0.74, 0.45, -0.01);
  interactiveTargets.push(
    createProxyHitbox(
      turntable,
      'snowman',
      '小雪人 · 点击和它打招呼',
      new THREE.CylinderGeometry(0.2, 0.24, 0.75, 8),
      -0.88,
      getSnowHeight(-0.88, 0.74) + 0.36,
      0.74
    )
  );

  // ---------- Path, Victorian Lamp & Ground Lanterns ----------
  turntable.add(D.buildPathStones([[-0.27, 0.25], [-0.21, 0.43], [-0.13, 0.61], [-0.06, 0.8], [-0.01, 0.99], [0.02, 1.17]]));
  const lamp = D.buildLampPost();
  place(lamp.group, 0.1, 0.45, 0.2, -0.01);
  for (const [lx, lz] of [[-0.36, 0.56], [0.12, 0.9]]) {
    const ln = D.buildLantern(0.9);
    place(ln.group, lx, lz, 0.4, -0.005);
    lanterns.push(ln);
  }
  place(D.buildCandyCane(0.2), -0.14, 1.27, 0.2, -0.01);
  place(D.buildCandyCane(0.18), 0.18, 1.25, Math.PI - 0.3, -0.01);

  // ---------- Front-Left Yard ----------
  place(D.buildSled(), -0.5, 1.02, 0.6, 0.0);
  const mailbox = D.buildMailbox();
  place(mailbox, -0.55, 0.36, Math.PI / 2, -0.01);
  const robinA = D.buildRobin();
  robinA.position.set(0, 0.305, -0.02);
  robinA.rotation.y = 0.8;
  mailbox.add(robinA);
  const fence = D.buildFence(262, 330, 1.58);
  turntable.add(fence.group);
  const post = fence.posts[4];
  const robinB = D.buildRobin();
  robinB.position.set(post.x, post.y + 0.207, post.z);
  robinB.rotation.y = 2.2;
  turntable.add(robinB);
  place(D.buildHollyBush(21, 1.1), -1.12, 0.6, 0);
  place(D.buildHollyBush(22, 0.9), -1.02, 0.3, 1);

  // ---------- Pond Surroundings & Interactive Reindeer ----------
  const reindeer = D.buildReindeer();
  reindeer.group.userData.noBatch = true;
  place(reindeer.group, 1.28, 0.38, -Math.PI / 2 - 0.15, -0.01);
  interactiveTargets.push(
    createProxyHitbox(
      turntable,
      'reindeer',
      '小鹿 · 点击它抬头看你',
      new THREE.SphereGeometry(0.3, 8, 6),
      1.28,
      getSnowHeight(1.28, 0.38) + 0.24,
      0.38
    )
  );

  const bench = D.buildBench();
  place(bench.group, 1.1, 0.95, -2.77, -0.005);
  lanterns.push(bench.lantern);
  place(D.buildSignpost(), 0.52, 1.16, -0.35, -0.01);
  for (const [x, z, s, seed] of [
    [0.3, 0.8, 0.045, 1], [1.17, 0.74, 0.05, 2], [0.99, 0.24, 0.035, 3],
    [-0.62, 1.24, 0.05, 4], [1.47, -0.04, 0.04, 5], [-0.28, -1.22, 0.045, 6], [0.24, 0.62, 0.03, 7]
  ]) {
    place(D.buildRock(seed, s), x, z, seed);
  }
  place(D.buildReeds(3, 8), 0.42, 0.86, 0);
  place(D.buildReeds(5, 6), 1.13, 0.82, 0);
  place(D.buildReeds(9, 5), 0.36, 0.38, 0);

  // ---------- Airy Background Composition: 4 Well-Spaced Plump Pines + Storybook Back Garden ----------
  const pines = [
    [-0.86, -1.24, 0.78, 0.24, 16],
    [1.26, -0.74, 0.82, 0.24, 12],
    [1.44, -0.06, 0.54, 0.18, 13],
    [-1.42, 0.12, 0.62, 0.2, 15]
  ];
  for (const [x, z, h, reach, seed] of pines) {
    const softPine = buildSoftPine({ height: h, reach, seed });
    place(softPine.group, x, z, seed * 1.7, -0.01);
  }
  place(D.buildBirch(31, 0.95), 1.16, -0.47, 0.3);
  place(D.buildBirch(32, 0.78), -1.22, 0.44, 1.1);

  // Back-center: Festive garlanded wooden garden arch with warm hanging lantern!
  const gardenArch = G.buildGardenArch();
  place(gardenArch.group, -0.08, -1.24, 0.08, -0.01);
  lanterns.push(gardenArch.lantern);

  // Back-right: Snow-capped fieldstone wishing well & adorable curled winter fox (planted solidly on upper terrace!)
  const well = G.buildWishingWell();
  well.scale.setScalar(1.1);
  place(well, 0.68, -1.25, -0.45, -0.012);
  place(G.buildWinterFox(), 1.06, -0.92, -1.25, -0.012);

  // Left-side beside woodpile: Charming snow-roofed wooden birdhouse on a post
  place(G.buildBirdhouse(), -1.34, -0.26, 0.85, -0.01);

  // ---------- Soft Snow Drifts ----------
  for (const [x, z, w, h, d] of [
    [-1.25, 0.85, 0.16, 0.04, 0.1], [1.35, 0.62, 0.14, 0.035, 0.12],
    [0.7, 1.2, 0.18, 0.03, 0.09], [-0.2, -0.85, 0.12, 0.03, 0.1], [1.0, -0.15, 0.12, 0.03, 0.08]
  ]) {
    place(D.buildDrift(w, h, d), x, z, 0, -0.012);
  }

  // ---------- STATIC BATCHING: Collapse ~650 static props into ~25 draw calls! ----------
  const batchStats = batchStaticMeshes(turntable);

  // =========================================================
  // SINGLE-PASS CRYSTAL GLASS DOME SHADER
  // Combines subtle clear glass tint + smooth Fresnel rim + studio curved specular highlights
  // in ONE lightweight pass (cuts glass dome overdraw & GPU cost in half with cleaner highlights!)
  // =========================================================
  const glassShaderMat = new THREE.ShaderMaterial({
    uniforms: {
      uRimColor: { value: new THREE.Color(0xb8dcff) },
      uPower: { value: 2.9 },
      uIntensity: { value: 0.58 }
    },
    vertexShader: `
      varying vec3 vNormalWorld;
      varying vec3 vViewDir;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vNormalWorld = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uRimColor;
      uniform float uPower;
      uniform float uIntensity;
      varying vec3 vNormalWorld;
      varying vec3 vViewDir;
      void main() {
        vec3 N = normalize(vNormalWorld);
        vec3 V = normalize(vViewDir);
        float ndv = clamp(dot(N, V), 0.0, 1.0);
        float fresnel = pow(1.0 - ndv, uPower);

        // Soft top-left window crescent reflection + crisp secondary studio sparkle
        vec3 L1 = normalize(vec3(-0.56, 0.72, 0.42));
        vec3 H1 = normalize(L1 + V);
        float specBroad = pow(max(dot(N, H1), 0.0), 26.0) * 0.24;
        float specSharp = pow(max(dot(N, H1), 0.0), 160.0) * 0.65;

        vec3 L2 = normalize(vec3(0.68, 0.36, 0.62));
        vec3 H2 = normalize(L2 + V);
        float spec2 = pow(max(dot(N, H2), 0.0), 120.0) * 0.32;

        // Subtle warm bounce from the cabin/tree lights near the lower curved glass rim
        float lowerBounce = smoothstep(0.15, -0.7, N.y) * fresnel * 0.24;

        vec3 tint = mix(vec3(0.88, 0.94, 1.0), uRimColor, 0.75);
        vec3 color = tint * (0.14 + fresnel * 0.92)
                   + vec3(1.0, 0.97, 0.92) * (specBroad + specSharp + spec2)
                   + vec3(1.0, 0.82, 0.56) * lowerBounce;

        float alpha = clamp(0.045 + fresnel * uIntensity + specBroad * 0.85 + specSharp + spec2 + lowerBounce, 0.0, 0.86);
        gl_FragColor = vec4(color, alpha);
      }
    `,
    transparent: true,
    depthWrite: false
  });
  const glassDome = new THREE.Mesh(new THREE.SphereGeometry(GLOBE_RADIUS, 64, 48), glassShaderMat);
  glassDome.position.y = GLOBE_CENTER_Y;
  glassDome.renderOrder = 10;
  glassDome.raycast = () => {};
  root.add(glassDome);

  return {
    root,
    turntable,
    windUpKey: pedestal.windUpKey,
    interactiveTargets,
    updatePlaque: pedestal.updatePlaque,
    fresnelMat: glassShaderMat,
    batchStats,
    parts: {
      fairyLights: hero.fairyLights,
      topperMat: hero.topperMat,
      topperGlow: hero.topperGlow,
      treeGlowLight: hero.treeGlowLight,
      windowGlassMat: cabin.windowGlassMat,
      cabinLight: cabin.cabinLight,
      cabinBackLight: cabin.cabinBackLight,
      smokePuffs: cabin.smokePuffs,
      chimneyTop: cabin.chimneyTop,
      eaveLights: cabin.eaveLights,
      lanterns,
      lampLight: lamp.light,
      lampCoreMat: lamp.coreMat,
      snowmanGroup: snowman.group,
      giftMeshes,
      reindeer,
      glints,
      figurine: {
        group: fig.group,
        baseY: figBaseY,
        head: fig.head,
        armLeft: fig.armLeft,
        armRight: fig.armRight,
        sparkles: fig.sparkles
      }
    }
  };
}
