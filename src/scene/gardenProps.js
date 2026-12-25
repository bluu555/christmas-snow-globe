import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { getMats } from './mats.js';
import { mesh } from './util.js';
import { createLogEndTexture, createShingleTexture } from './detailTextures.js';
import { buildLantern } from './details.js';

function applyShadows(g) {
  g.traverse((o) => {
    if (o.isMesh && !(o.material && o.material.transparent)) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  return g;
}

/**
 * Rustic snow-dusted timber garden arch wrapped in holly garland, red berries,
 * velvet bow, and a warm hanging iron lantern right under the crown!
 */
export function buildGardenArch() {
  const mats = getMats();
  const g = new THREE.Group();

  const span = 0.25; // half-width
  const postH = 0.44;
  const archR = span;

  // Twin rustic wooden posts + deepened stone plinths embedded firmly into snow slope
  for (const sx of [-1, 1]) {
    g.add(mesh(new THREE.CylinderGeometry(0.022, 0.026, postH, 10), mats.woodDark, sx * span, postH / 2, 0));
    g.add(mesh(new THREE.BoxGeometry(0.062, 0.1, 0.062), mats.stone, sx * span, -0.018, 0));
    // Side diagonal trellis brace
    const brace = mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.13, 8), mats.wood, sx * (span - 0.045), postH - 0.055, 0);
    brace.rotation.z = sx * 0.78;
    g.add(brace);
  }

  // Curved timber arch beam
  const archPts = [];
  for (let i = 0; i <= 16; i++) {
    const a = (i / 16) * Math.PI;
    archPts.push(new THREE.Vector3(Math.cos(a) * archR, postH + Math.sin(a) * archR * 0.92, 0));
  }
  const archCurve = new THREE.CatmullRomCurve3(archPts);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(archCurve, 28, 0.022, 10, false), mats.woodDark));

  // Soft snow frosting along upper crown of the arch
  const snowPts = [];
  for (let i = 3; i <= 13; i++) {
    const a = (i / 16) * Math.PI;
    snowPts.push(new THREE.Vector3(Math.cos(a) * archR, postH + Math.sin(a) * archR * 0.92 + 0.02, 0));
  }
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(snowPts), 18, 0.015, 8, false), mats.snow));

  // Festive holly garland spiraling gently around the arch + bright red berries
  const hollyPts = [];
  for (let i = 0; i <= 26; i++) {
    const t = i / 26;
    const pt = archCurve.getPointAt(t);
    const spiral = t * Math.PI * 7;
    hollyPts.push(new THREE.Vector3(pt.x, pt.y + Math.sin(spiral) * 0.024, Math.cos(spiral) * 0.026));
  }
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hollyPts), 36, 0.014, 7, false), mats.holly));

  for (let i = 2; i <= 24; i += 2) {
    const p = hollyPts[i];
    g.add(mesh(new THREE.SphereGeometry(0.0085, 7, 6), mats.berry, p.x, p.y, p.z + (i % 4 === 0 ? 0.012 : -0.012)));
  }

  // Cheerful crimson ribbon bow at the arch top
  const crownY = postH + archR * 0.92;
  for (const sx of [-1, 1]) {
    const loop = mesh(new THREE.TorusGeometry(0.024, 0.008, 6, 14), mats.red, sx * 0.024, crownY + 0.004, 0.024);
    loop.scale.set(1.25, 0.8, 0.6);
    g.add(loop);
    const tail = mesh(new THREE.BoxGeometry(0.014, 0.06, 0.005), mats.red, sx * 0.018, crownY - 0.032, 0.024);
    tail.rotation.z = sx * 0.25;
    g.add(tail);
  }
  g.add(mesh(new THREE.SphereGeometry(0.013, 8, 6), mats.red, 0, crownY + 0.004, 0.026));

  // Warm iron lantern hanging cleanly inside the arch!
  g.add(mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.075, 6), mats.iron, 0, crownY - 0.04, 0));
  const lantern = buildLantern(1.05);
  lantern.group.position.set(0, crownY - 0.205, 0);
  g.add(lantern.group);

  applyShadows(g);
  return { group: g, lantern };
}

/**
 * Storybook stone wishing well with shingled snowy roof, windlass crank & hanging wooden bucket
 */
export function buildWishingWell() {
  const mats = getMats();
  const g = new THREE.Group();

  // Round fieldstone well base extended cleanly below y=0 so it NEVER floats on sloped snow!
  g.add(mesh(new THREE.CylinderGeometry(0.145, 0.168, 0.3, 18), mats.stone, 0, 0.01, 0));
  // Soft circular snow drift collar hugging the base of the stone well
  const baseDrift = mesh(new THREE.TorusGeometry(0.155, 0.036, 10, 22), mats.snow, 0, -0.008, 0);
  baseDrift.rotation.x = Math.PI / 2;
  baseDrift.scale.set(1.0, 1.0, 0.65);
  g.add(baseDrift);
  // Dark water interior inside well
  const waterDisc = mesh(
    new THREE.CircleGeometry(0.115, 16),
    new THREE.MeshStandardMaterial({ color: 0x0f2238, roughness: 0.2 }),
    0,
    0.155,
    0
  );
  waterDisc.rotation.x = -Math.PI / 2;
  g.add(waterDisc);
  const wellRim = mesh(new THREE.TorusGeometry(0.142, 0.022, 10, 22), mats.stone, 0, 0.162, 0);
  wellRim.rotation.x = Math.PI / 2;
  g.add(wellRim);
  const rimSnow = mesh(new THREE.TorusGeometry(0.142, 0.015, 8, 20), mats.snow, 0, 0.178, 0);
  rimSnow.rotation.x = Math.PI / 2;
  g.add(rimSnow);

  // Twin upright posts & cross windlass axle
  for (const sx of [-1, 1]) {
    g.add(mesh(new THREE.BoxGeometry(0.022, 0.27, 0.022), mats.woodDark, sx * 0.132, 0.29, 0));
  }
  const axle = mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.32, 8), mats.woodLight, 0, 0.285, 0);
  axle.rotation.z = Math.PI / 2;
  g.add(axle);
  // Little crank handle on right side
  g.add(mesh(new THREE.BoxGeometry(0.008, 0.04, 0.008), mats.iron, 0.165, 0.302, 0));
  const crankGrip = mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.032, 6), mats.wood, 0.18, 0.32, 0);
  crankGrip.rotation.z = Math.PI / 2;
  g.add(crankGrip);

  // Hanging rope & tiny wooden bucket
  g.add(mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.08, 5), mats.cream, 0, 0.245, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.032, 0.025, 0.048, 12), mats.wood, 0, 0.198, 0));
  const bucketBand = mesh(new THREE.TorusGeometry(0.031, 0.0035, 6, 14), mats.iron, 0, 0.212, 0);
  bucketBand.rotation.x = Math.PI / 2;
  g.add(bucketBand);

  // Pitched shingle + snow roof
  const shingleTex = createShingleTexture();
  shingleTex.repeat.set(2, 2);
  const shingleMat = new THREE.MeshStandardMaterial({ map: shingleTex, roughness: 0.85, envMapIntensity: 0.18 });
  const pitch = 0.62;
  for (const side of [-1, 1]) {
    const slab = mesh(new THREE.BoxGeometry(0.24, 0.02, 0.3), shingleMat, side * 0.088, 0.46, 0);
    slab.rotation.z = -side * pitch;
    g.add(slab);

    const snowSlab = mesh(new RoundedBoxGeometry(0.245, 0.032, 0.31, 2, 0.014), mats.snow, side * 0.092, 0.478, 0);
    snowSlab.rotation.z = -side * pitch;
    g.add(snowSlab);
  }
  const ridge = mesh(new THREE.CapsuleGeometry(0.018, 0.29, 4, 8), mats.snow, 0, 0.545, 0);
  ridge.rotation.x = Math.PI / 2;
  g.add(ridge);

  return applyShadows(g);
}

/**
 * Adorable curled sitting red winter fox with cream chest ruff, pointy ears & big fluffy white-tipped tail!
 */
export function buildWinterFox() {
  const mats = getMats();
  const g = new THREE.Group();

  const foxRed = new THREE.MeshStandardMaterial({ color: 0xc95a28, roughness: 0.88, envMapIntensity: 0.18 });
  const foxCream = new THREE.MeshStandardMaterial({ color: 0xf6ebd8, roughness: 0.9, envMapIntensity: 0.18 });
  const foxDark = new THREE.MeshStandardMaterial({ color: 0x261a16, roughness: 0.72, envMapIntensity: 0.25 });

  // Plump sitting pear-shaped body
  const body = mesh(new THREE.SphereGeometry(0.068, 16, 14), foxRed, 0, 0.072, -0.01);
  body.scale.set(0.92, 1.15, 1.12);
  g.add(body);

  // Fluffy cream chest ruff
  const chest = mesh(new THREE.SphereGeometry(0.052, 14, 12), foxCream, 0, 0.082, 0.036);
  chest.scale.set(0.88, 1.05, 0.72);
  g.add(chest);

  // Front paws tucked neatly together in the snow
  for (const sx of [-1, 1]) {
    const leg = mesh(new THREE.CylinderGeometry(0.013, 0.011, 0.068, 8), foxDark, sx * 0.024, 0.034, 0.048);
    leg.rotation.x = -0.1;
    g.add(leg);
    g.add(mesh(new THREE.SphereGeometry(0.014, 8, 6), foxDark, sx * 0.024, 0.01, 0.058));
  }

  // Cute fox head tilted slightly with alert curiosity!
  const head = new THREE.Group();
  head.position.set(0, 0.158, 0.026);
  head.rotation.set(0.06, 0.12, -0.08);
  g.add(head);

  const cranium = mesh(new THREE.SphereGeometry(0.052, 16, 14), foxRed, 0, 0, 0);
  cranium.scale.set(1.08, 0.9, 1.02);
  head.add(cranium);

  // Cream fluffy side cheek tufts
  for (const sx of [-1, 1]) {
    const cheek = mesh(new THREE.SphereGeometry(0.028, 10, 8), foxCream, sx * 0.038, -0.014, 0.018);
    cheek.scale.set(1.15, 0.75, 0.85);
    head.add(cheek);
  }

  // Tapered muzzle + shiny black button nose
  const snout = mesh(new THREE.ConeGeometry(0.024, 0.062, 12), foxRed, 0, -0.01, 0.056);
  snout.rotation.x = Math.PI / 2;
  head.add(snout);
  const snoutUnder = mesh(new THREE.SphereGeometry(0.018, 10, 8), foxCream, 0, -0.02, 0.052);
  snoutUnder.scale.set(0.95, 0.65, 1.2);
  head.add(snoutUnder);
  head.add(mesh(new THREE.SphereGeometry(0.009, 10, 8), mats.coal, 0, -0.008, 0.088));

  // Expressive dark eyes with white catchlights
  for (const sx of [-1, 1]) {
    head.add(mesh(new THREE.SphereGeometry(0.009, 10, 8), mats.coal, sx * 0.028, 0.008, 0.04));
    head.add(mesh(new THREE.SphereGeometry(0.003, 6, 5), new THREE.MeshBasicMaterial({ color: 0xffffff }), sx * 0.028 + 0.002, 0.011, 0.048));
  }

  // Big pointy fox ears with cream inner fluff & dark tips
  for (const sx of [-1, 1]) {
    const ear = mesh(new THREE.ConeGeometry(0.022, 0.062, 8), foxRed, sx * 0.034, 0.055, -0.006);
    ear.rotation.z = -sx * 0.28;
    ear.scale.set(1, 1, 0.55);
    head.add(ear);
    const earTip = mesh(new THREE.ConeGeometry(0.011, 0.024, 8), foxDark, sx * 0.041, 0.078, -0.006);
    earTip.rotation.z = -sx * 0.28;
    earTip.scale.set(1, 1, 0.55);
    head.add(earTip);
  }

  // Big fluffy curved tail wrapped cozily around its side with signature white tip!
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.036, -0.072),
    new THREE.Vector3(0.075, 0.032, -0.06),
    new THREE.Vector3(0.098, 0.034, 0.01),
    new THREE.Vector3(0.068, 0.042, 0.062)
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 18, 0.032, 10, false), foxRed));
  const tailTip = mesh(new THREE.SphereGeometry(0.032, 12, 10), foxCream, 0.062, 0.044, 0.072);
  tailTip.scale.set(0.95, 0.9, 1.25);
  g.add(tailTip);

  return applyShadows(g);
}

/**
 * Cozy tree-stump tea table for the hidden chibi figurine's secret nook:
 * Snow-rimmed stump topped with a red hot-cocoa mug (with mini marshmallows!) & golden star cookie plate
 */
export function buildCocoaTable() {
  const mats = getMats();
  const g = new THREE.Group();

  const endMat = new THREE.MeshStandardMaterial({ map: createLogEndTexture(), roughness: 0.82, envMapIntensity: 0.16 });
  const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.104, 0.22, 14), [mats.bark, endMat, endMat]);
  stump.position.y = 0.03;
  g.add(stump);

  // Delicate crescent of snow resting on the back edge of the stump
  const snowPatch = mesh(new THREE.SphereGeometry(0.045, 10, 6), mats.snow, -0.035, 0.142, -0.035);
  snowPatch.scale.set(1.2, 0.28, 0.9);
  g.add(snowPatch);

  // Warm red ceramic mug of hot cocoa + floating tiny white marshmallows!
  const mugX = 0.022;
  const mugZ = 0.012;
  g.add(mesh(new THREE.CylinderGeometry(0.024, 0.022, 0.042, 14), mats.redGloss, mugX, 0.161, mugZ));
  const handle = mesh(new THREE.TorusGeometry(0.013, 0.0038, 6, 12), mats.redGloss, mugX + 0.025, 0.162, mugZ);
  g.add(handle);
  const cocoa = mesh(new THREE.CircleGeometry(0.02, 12), new THREE.MeshStandardMaterial({ color: 0x3b1d0f, roughness: 0.3 }), mugX, 0.181, mugZ);
  cocoa.rotation.x = -Math.PI / 2;
  g.add(cocoa);
  // 3 tiny white marshmallows bobbing in the cocoa
  for (const [mx, mz] of [[-0.006, 0.004], [0.007, -0.003], [0.001, 0.008]]) {
    g.add(mesh(new THREE.CylinderGeometry(0.0042, 0.0042, 0.005, 8), mats.cream, mugX + mx, 0.184, mugZ + mz));
  }

  // Tiny cream saucer + golden gingerbread star cookie
  const plateX = -0.032;
  const plateZ = 0.028;
  g.add(mesh(new THREE.CylinderGeometry(0.032, 0.024, 0.006, 14), mats.cream, plateX, 0.144, plateZ));
  const cookieMat = new THREE.MeshStandardMaterial({ color: 0xc97b38, roughness: 0.85, envMapIntensity: 0.15 });
  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 0.02 : 0.009;
    const a = (i * Math.PI) / 5;
    if (i === 0) starShape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else starShape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const cookieGeo = new THREE.ExtrudeGeometry(starShape, { depth: 0.006, bevelEnabled: false });
  cookieGeo.rotateX(-Math.PI / 2);
  g.add(mesh(cookieGeo, cookieMat, plateX, 0.148, plateZ));

  return applyShadows(g);
}

/**
 * Charming snow-capped painted wooden birdhouse on a rustic post
 */
export function buildBirdhouse() {
  const mats = getMats();
  const g = new THREE.Group();

  const houseGreen = new THREE.MeshStandardMaterial({ color: 0x35644b, roughness: 0.78, envMapIntensity: 0.2 });
  g.add(mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.34, 8), mats.woodDark, 0, 0.17, 0));
  g.add(mesh(new THREE.BoxGeometry(0.11, 0.12, 0.1), houseGreen, 0, 0.38, 0));
  // Round dark entry hole + perch peg
  g.add(mesh(new THREE.CircleGeometry(0.022, 14), mats.coal, 0, 0.39, 0.052));
  const holeRim = mesh(new THREE.TorusGeometry(0.023, 0.004, 6, 16), mats.cream, 0, 0.39, 0.052);
  g.add(holeRim);
  const perch = mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.038, 6), mats.woodLight, 0, 0.352, 0.068);
  perch.rotation.x = Math.PI / 2;
  g.add(perch);

  // Pitched red-wood roof + thick snow blanket
  for (const side of [-1, 1]) {
    const roof = mesh(new THREE.BoxGeometry(0.1, 0.014, 0.135), mats.red, side * 0.038, 0.468, 0);
    roof.rotation.z = -side * 0.68;
    g.add(roof);
    const roofSnow = mesh(new RoundedBoxGeometry(0.104, 0.022, 0.14, 2, 0.01), mats.snow, side * 0.04, 0.482, 0);
    roofSnow.rotation.z = -side * 0.68;
    g.add(roofSnow);
  }
  const topSnow = mesh(new THREE.CapsuleGeometry(0.014, 0.13, 4, 8), mats.snow, 0, 0.515, 0);
  topSnow.rotation.x = Math.PI / 2;
  g.add(topSnow);

  return applyShadows(g);
}
