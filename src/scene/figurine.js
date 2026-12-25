import * as THREE from 'three';
import {
  createCardiganTexture,
  createChibiFaceTexture,
  createHairTexture,
  createSparkleTexture
} from './textures.js';
import { createKnitTexture } from './detailTextures.js';
import { getMats } from './mats.js';
import { buildLantern } from './details.js';
import { buildMiniSnowman } from './snowman.js';

/**
 * Helper: builds a tapered curved strand along a CatmullRomCurve3 (used for sculpted hair locks & bangs)
 */
function buildTaperedLock(points, baseRadius, tipRadius, tubularSegments = 14, radialSegments = 8, flattenZ = 0.6) {
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, tubularSegments, 1.0, radialSegments, false);
  const frames = curve.computeFrenetFrames(tubularSegments, false);
  const pos = geo.attributes.position;
  const center = new THREE.Vector3();
  const v = new THREE.Vector3();

  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    curve.getPointAt(t, center);
    // Smooth tapered width: fuller near root/middle, gently tapering to soft rounded point at tip
    const taper = Math.sin(Math.pow(1 - t, 0.72) * Math.PI * 0.5);
    const r = tipRadius + (baseRadius - tipRadius) * taper;
    const N = frames.normals[i];
    const B = frames.binormals[i];

    for (let j = 0; j <= radialSegments; j++) {
      const idx = i * (radialSegments + 1) + j;
      v.fromBufferAttribute(pos, idx).sub(center);
      const dn = v.dot(N) * r;
      const db = v.dot(B) * r * flattenZ;
      pos.setXYZ(
        idx,
        center.x + N.x * dn + B.x * db,
        center.y + N.y * dn + B.y * db,
        center.z + N.z * dn + B.z * db
      );
    }
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * High-craft sculpted plush/Nendoroid chibi figurine based faithfully on the user's avatar #1:
 * - Soft chubby-cheeked head with hand-painted plush eyes, lashes, double catchlights & rosy blush
 * - Delicate thin round dark glasses with nose bridge & temples
 * - Layered silky espresso bob hair with sculpted curved feathered bangs & inward-curling side locks
 * - Flared A-line oatmeal polka-dot knit cardigan with scalloped neckline trim, 3D buttons & ribbed cuffs
 * - Curved cardigan sleeves & cute little plush fists held up in front
 * - Cozy draped crimson knitted scarf with fringe + flopped plush mini Santa hat with fluffy fur trim
 * - Fur-trimmed winter snow boots, freshly built mini snowman & glowing iron lantern at her feet
 */
export function buildFigurine() {
  const mats = getMats();
  const sparkleTex = createSparkleTexture();
  const cardiganTex = createCardiganTexture();
  const faceTex = createChibiFaceTexture();
  const hairTex = createHairTexture();
  const scarfKnitTex = createKnitTexture(['#c42834', '#ad1e29'], 6, true);
  scarfKnitTex.repeat.set(3, 1);

  const group = new THREE.Group();
  group.scale.setScalar(0.95);

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xfce1d0, roughness: 0.72, envMapIntensity: 0.2 });
  const faceMat = new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.68, envMapIntensity: 0.18 });
  const hairMat = new THREE.MeshStandardMaterial({
    map: hairTex,
    color: 0xffffff,
    roughness: 0.62,
    metalness: 0.04,
    envMapIntensity: 0.28,
    side: THREE.DoubleSide
  });
  const glassesMat = new THREE.MeshStandardMaterial({ color: 0x1d1a1e, roughness: 0.24, metalness: 0.72, envMapIntensity: 0.9 });
  const cardiganMat = new THREE.MeshStandardMaterial({ map: cardiganTex, roughness: 0.88, envMapIntensity: 0.16 });
  const sleeveMat = new THREE.MeshStandardMaterial({ color: 0xd8cab1, roughness: 0.88, envMapIntensity: 0.16 });
  const cuffMat = new THREE.MeshStandardMaterial({ color: 0xcab89b, roughness: 0.92, envMapIntensity: 0.15 });
  const trimBrownMat = new THREE.MeshStandardMaterial({ color: 0x4b3426, roughness: 0.72, envMapIntensity: 0.25 });
  const buttonMat = new THREE.MeshStandardMaterial({ color: 0x382418, roughness: 0.32, metalness: 0.18, envMapIntensity: 0.55 });
  const skirtMat = new THREE.MeshStandardMaterial({ color: 0x26242c, roughness: 0.86, envMapIntensity: 0.16 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x6b442b, roughness: 0.76, envMapIntensity: 0.22 });
  const plushWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf6f3ee, roughness: 0.96, envMapIntensity: 0.15 });
  const scarfMat = new THREE.MeshStandardMaterial({ map: scarfKnitTex, roughness: 0.9, envMapIntensity: 0.18 });
  const santaRedMat = new THREE.MeshStandardMaterial({ color: 0xc82a36, roughness: 0.84, envMapIntensity: 0.2 });

  // =========================================================
  // 1. FUR-TRIMMED WINTER BOOTS & PLEATED DARK SKIRT
  // =========================================================
  for (const sx of [-1, 1]) {
    const bx = sx * 0.044;
    const bootFoot = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.032, 6, 12), bootMat);
    bootFoot.rotation.x = Math.PI / 2;
    bootFoot.scale.set(1.0, 1.0, 0.78);
    bootFoot.position.set(bx, 0.022, 0.015);
    group.add(bootFoot);

    const bootShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.029, 0.048, 14), bootMat);
    bootShaft.position.set(bx, 0.046, 0.0);
    group.add(bootShaft);

    const bootFur = new THREE.Mesh(new THREE.TorusGeometry(0.027, 0.009, 8, 16), plushWhiteMat);
    bootFur.rotation.x = Math.PI / 2;
    bootFur.position.set(bx, 0.068, 0.0);
    group.add(bootFur);
  }

  // Gently flared pleated dark winter skirt (LatheGeometry with subtle pleat flutes)
  const skirtProfile = [
    new THREE.Vector2(0.095, 0.0),
    new THREE.Vector2(0.118, 0.012),
    new THREE.Vector2(0.106, 0.055),
    new THREE.Vector2(0.088, 0.095),
    new THREE.Vector2(0.075, 0.105)
  ];
  const skirtGeo = new THREE.LatheGeometry(skirtProfile, 28);
  const skPos = skirtGeo.attributes.position;
  for (let i = 0; i < skPos.count; i++) {
    const vx = skPos.getX(i);
    const vy = skPos.getY(i);
    const vz = skPos.getZ(i);
    const ang = Math.atan2(vz, vx);
    const pleat = 1 + 0.045 * Math.sin(ang * 14) * (1 - vy / 0.11);
    skPos.setXYZ(i, vx * pleat, vy, vz * pleat);
  }
  skirtGeo.computeVertexNormals();
  const skirtMesh = new THREE.Mesh(skirtGeo, skirtMat);
  skirtMesh.position.y = 0.052;
  group.add(skirtMesh);

  // =========================================================
  // 2. TAILORED FLARED A-LINE POLKA-DOT CARDIGAN + 3D BUTTONS + SCALLOPED COLLAR
  // =========================================================
  const torsoProfile = [
    new THREE.Vector2(0.06, 0.0),
    new THREE.Vector2(0.114, 0.008), // cozy ribbed hem
    new THREE.Vector2(0.112, 0.036),
    new THREE.Vector2(0.103, 0.095),
    new THREE.Vector2(0.091, 0.155),
    new THREE.Vector2(0.072, 0.192), // soft sloping shoulders
    new THREE.Vector2(0.045, 0.205)
  ];
  const torsoGeo = new THREE.LatheGeometry(torsoProfile, 28);
  const figTorso = new THREE.Mesh(torsoGeo, cardiganMat);
  figTorso.position.y = 0.102;
  figTorso.rotation.y = -Math.PI / 2; // aligns cardigan center placket to +Z
  group.add(figTorso);

  // Ribbed hem welt at bottom of cardigan
  const hemRing = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.011, 8, 28), cuffMat);
  hemRing.rotation.x = Math.PI / 2;
  hemRing.position.y = 0.112;
  group.add(hemRing);

  // Cute scalloped dark-trimmed Peter Pan collar peeking out (signature detail from avatar #1!)
  for (let i = 0; i < 12; i++) {
    const a = -1.15 + (i / 11) * 2.3;
    const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), cuffMat);
    lobe.scale.set(1.1, 0.52, 0.9);
    lobe.position.set(Math.sin(a) * 0.088, 0.285 - Math.cos(a) * 0.014, Math.cos(a) * 0.084);
    group.add(lobe);
  }
  // 4 glossy 3D espresso buttons down the front placket!
  const buttonSpecs = [
    [0.245, 0.094],
    [0.208, 0.101],
    [0.171, 0.108],
    [0.135, 0.113]
  ];
  for (const [by, bz] of buttonSpecs) {
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.008, 12), buttonMat);
    btn.rotation.x = Math.PI / 2 + 0.12;
    btn.position.set(0, by, bz);
    group.add(btn);
  }

  // Cute dark neckline piping arc
  const neckPiping = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.004, 6, 20), trimBrownMat);
  neckPiping.rotation.x = Math.PI / 2 + 0.18;
  neckPiping.position.set(0, 0.292, 0.012);
  group.add(neckPiping);

  // =========================================================
  // 3. COZY KNITTED CRIMSON CHRISTMAS SCARF WITH FRINGE TASSELS
  // =========================================================
  const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.025, 14, 30), scarfMat);
  scarfRing.rotation.x = Math.PI / 2 + 0.06;
  scarfRing.scale.set(1.04, 1.0, 0.9);
  scarfRing.position.set(0, 0.296, 0.004);
  group.add(scarfRing);

  // Sculpted gently curved draped scarf tail + cream fringe
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.056, 0.29, 0.072),
    new THREE.Vector3(0.066, 0.245, 0.102),
    new THREE.Vector3(0.072, 0.192, 0.112),
    new THREE.Vector3(0.076, 0.155, 0.106)
  ]);
  const tailGeo = new THREE.TubeGeometry(tailCurve, 14, 0.022, 10, false);
  tailGeo.scale(1.15, 1.0, 0.55);
  const scarfTail = new THREE.Mesh(tailGeo, scarfMat);
  group.add(scarfTail);

  // Tiny cream yarn tassels hanging cleanly from the bottom hem of the scarf tail
  for (let i = -1; i <= 1; i++) {
    const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.0038, 0.0038, 0.024, 6), plushWhiteMat);
    tassel.position.set(0.087 + i * 0.013, 0.145, 0.058);
    tassel.rotation.z = i * 0.1;
    group.add(tassel);
  }

  // =========================================================
  // 4. CURVED PUFFY CARDIGAN SLEEVES & ADORABLE PLUSH FISTS (Signature Pose!)
  // =========================================================
  const makeArm = (side) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.088, 0.258, 0.006);

    const sleeveCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(side * 0.036, -0.022, 0.032),
      new THREE.Vector3(side * 0.044, -0.032, 0.078)
    ]);
    const sleeve = new THREE.Mesh(new THREE.TubeGeometry(sleeveCurve, 12, 0.033, 12, false), sleeveMat);
    arm.add(sleeve);

    // Ribbed cuff ring around wrist
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.009, 8, 16), cuffMat);
    cuff.position.set(side * 0.044, -0.032, 0.082);
    cuff.rotation.y = side * 0.28;
    arm.add(cuff);

    // Sculpted chubby plush hand held up cutely in front (palm + soft thumb nub!)
    const handGroup = new THREE.Group();
    handGroup.position.set(side * 0.048, -0.03, 0.108);
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.033, 16, 14), skinMat);
    palm.scale.set(1.05, 0.92, 0.96);
    handGroup.add(palm);

    const thumb = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 8), skinMat);
    thumb.position.set(-side * 0.022, 0.01, 0.012);
    handGroup.add(thumb);

    arm.add(handGroup);
    group.add(arm);
    return arm;
  };
  const armLeft = makeArm(-1);
  const armRight = makeArm(1);

  // =========================================================
  // 5. SCULPTED CHIBI HEAD, HAND-PAINTED FACE & LAYERED BOB HAIR
  // =========================================================
  const head = new THREE.Group();
  head.position.set(0, 0.422, 0.004);
  group.add(head);

  // Softly sculpted chubby-cheeked chibi head (NOTE: before -PI/2 Y rotation, +X is front & +-Z are cheeks!)
  const headGeo = new THREE.SphereGeometry(0.134, 32, 26);
  const hPos = headGeo.attributes.position;
  for (let i = 0; i < hPos.count; i++) {
    let x = hPos.getX(i);
    let y = hPos.getY(i);
    let z = hPos.getZ(i);
    const cheekBand = Math.exp(-Math.pow((y + 0.028) / 0.055, 2));
    const frontFactor = Math.max(0, x / 0.134);
    z *= 1.02 + 0.075 * cheekBand; // soft chubby left/right cheeks
    x *= 0.96 + 0.042 * cheekBand * frontFactor;
    if (y < -0.085) {
      const chinT = (-y - 0.085) / 0.05;
      z *= 1 - 0.1 * chinT;
      y += 0.008 * chinT;
    }
    hPos.setXYZ(i, x, y, z);
  }
  headGeo.computeVertexNormals();
  // Rotate -PI/2 around Y so sphere UV u=0.5 faces cleanly toward +Z!
  const faceMesh = new THREE.Mesh(headGeo, faceMat);
  faceMesh.rotation.y = -Math.PI / 2;
  head.add(faceMesh);

  // Tiny sculpted button nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.009, 10, 8), skinMat);
  nose.scale.set(1.1, 0.85, 0.75);
  nose.position.set(0, -0.012, 0.134);
  head.add(nose);

  // Delicate thin round wire glasses with nose bridge & side temples!
  const glasses = new THREE.Group();
  glasses.position.set(0, -0.004, 0.136);
  const rimGeo = new THREE.TorusGeometry(0.044, 0.0042, 10, 32);
  const lensMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.07,
    roughness: 0.05,
    metalness: 0.08,
    depthWrite: false
  });
  for (const sx of [-1, 1]) {
    const rim = new THREE.Mesh(rimGeo, glassesMat);
    rim.position.set(sx * 0.05, 0, -0.005);
    rim.rotation.y = sx * 0.14;
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.041, 22), lensMat);
    lens.position.set(sx * 0.05, 0, -0.006);
    lens.rotation.y = sx * 0.14;
    // Thin glasses temple arm curving neatly back into her hair
    const temple = new THREE.Mesh(new THREE.CylinderGeometry(0.0024, 0.0024, 0.11, 6), glassesMat);
    temple.rotation.x = Math.PI / 2;
    temple.position.set(sx * 0.094, 0.004, -0.062);
    glasses.add(rim, lens, temple);
  }
  const bridgeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.011, 0.004, 0.0),
    new THREE.Vector3(0, 0.009, 0.003),
    new THREE.Vector3(0.011, 0.004, 0.0)
  ]);
  glasses.add(new THREE.Mesh(new THREE.TubeGeometry(bridgeCurve, 8, 0.0032, 6, false), glassesMat));
  head.add(glasses);

  // --- Seamless Fluffy Bob Hair (BOTTOM -> TOP profile so normals face OUTWARD, zero bald spot!) ---
  const bobProfile = [
    new THREE.Vector2(0.096, -0.115),
    new THREE.Vector2(0.126, -0.122), // soft inward-tucking bob hem!
    new THREE.Vector2(0.158, -0.088),
    new THREE.Vector2(0.172, -0.025),
    new THREE.Vector2(0.168, 0.048), // full fluffy plush bob volume
    new THREE.Vector2(0.144, 0.122),
    new THREE.Vector2(0.088, 0.16),
    new THREE.Vector2(0.0, 0.168) // completely closed solid crown top!
  ];
  const bobGeo = new THREE.LatheGeometry(bobProfile, 44);
  // Open ONLY the clean rounded face window below the bangs while keeping crown, top, sides & back 100% solid!
  const bPos = bobGeo.attributes.position;
  for (let i = 0; i < bPos.count; i++) {
    let x = bPos.getX(i);
    let y = bPos.getY(i);
    let z = bPos.getZ(i);
    const ang = Math.atan2(x, z); // 0 = dead front (+Z)
    const rib = 1 + 0.014 * Math.sin(ang * 14);
    x *= rib;
    z *= rib;
    if (z > 0 && Math.abs(ang) < 0.82 && y < 0.048) {
      const horizMask = Math.pow(Math.max(0, Math.cos((ang / 0.82) * (Math.PI / 2))), 1.35);
      const vertMask = Math.min(1, Math.max(0, (0.048 - y) / 0.075));
      z -= horizMask * vertMask * 0.165;
    }
    bPos.setXYZ(i, x, y, z);
  }
  bobGeo.computeVertexNormals();
  const hairShell = new THREE.Mesh(bobGeo, hairMat);
  hairShell.position.set(0, 0.006, -0.004);
  head.add(hairShell);

  // Smooth ONE-PIECE sculpted curved bangs sweeping cleanly out of the crown across her forehead!
  // Uses a gentle continuous curved spherical fringe cap with soft rounded hem — silky and super cute!
  const bangsPhiWidth = 1.68; // ~96 deg across forehead, blends seamlessly into the bob sides
  const bangsGeo = new THREE.SphereGeometry(
    0.151,
    32,
    14,
    Math.PI / 2 - bangsPhiWidth / 2,
    bangsPhiWidth,
    0.12, // starts cleanly tucked inside the solid top hair crown!
    1.18  // ends gently just above the round glasses rims
  );
  const bgPos = bangsGeo.attributes.position;
  for (let i = 0; i < bgPos.count; i++) {
    let x = bgPos.getX(i);
    let y = bgPos.getY(i);
    let z = bgPos.getZ(i);
    // Normalize horizontal position across forehead (-1..+1) and vertical drop (0 at crown .. 1 at lower hem)
    const u = Math.max(-1, Math.min(1, x / 0.122));
    const hemMask = Math.max(0, Math.min(1, (0.095 - y) / 0.07));
    // Gentle soft rounded arch & subtle natural center-soft parting along the bottom edge
    const archDrop = -0.012 * (u * u) * hemMask;
    const softPart = 0.009 * Math.exp(-Math.pow((u - 0.06) / 0.18, 2)) * hemMask * hemMask;
    const microWave = 0.0035 * Math.sin(u * Math.PI * 3.0) * hemMask * hemMask;
    y += archDrop + softPart + microWave;
    // Slightly hug forward smoothly over forehead
    z += 0.004 * (1 - u * u) * hemMask;
    bgPos.setXYZ(i, x, y, z);
  }
  bangsGeo.computeVertexNormals();
  const bangsMesh = new THREE.Mesh(bangsGeo, hairMat);
  bangsMesh.position.set(0, 0.005, -0.002);
  head.add(bangsMesh);

  // Soft tucked cheek-framing bob side locks seamlessly blending the bangs into the bob shell
  for (const sx of [-1, 1]) {
    const sideCurtain = buildTaperedLock(
      [
        new THREE.Vector3(sx * 0.104, 0.112, 0.048),
        new THREE.Vector3(sx * 0.138, 0.032, 0.068),
        new THREE.Vector3(sx * 0.132, -0.048, 0.076),
        new THREE.Vector3(sx * 0.096, -0.105, 0.082)
      ],
      0.042,
      0.015,
      14,
      8,
      0.66
    );
    head.add(new THREE.Mesh(sideCurtain, hairMat));
  }

  // --- Plush Drooping Mini Santa Hat perched playfully on one side ---
  const hat = new THREE.Group();
  hat.position.set(0.068, 0.145, -0.008);
  hat.rotation.set(-0.08, 0.12, -0.38);

  // Fluffy scalloped white faux-fur cuff
  const hatCuff = new THREE.Mesh(new THREE.TorusGeometry(0.054, 0.018, 12, 24), plushWhiteMat);
  hatCuff.rotation.x = Math.PI / 2;
  hat.add(hatCuff);

  // Softly curved drooping plush hat cone (far cuter than a stiff straight cone!)
  const hatGeo = buildTaperedLock(
    [
      new THREE.Vector3(0, 0.005, 0),
      new THREE.Vector3(0.008, 0.052, -0.004),
      new THREE.Vector3(0.034, 0.094, -0.008),
      new THREE.Vector3(0.064, 0.082, 0.004)
    ],
    0.056,
    0.011,
    16,
    12,
    1.0
  );
  hat.add(new THREE.Mesh(hatGeo, santaRedMat));

  // Fluffy white pom-pom at the drooping tip
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.024, 14, 12), plushWhiteMat);
  pom.position.set(0.068, 0.078, 0.006);
  hat.add(pom);
  head.add(hat);

  // =========================================================
  // 6. HER MINI SNOWMAN, LANTERN & SOFT WARM FACE FILL LIGHT
  // =========================================================
  const mini = buildMiniSnowman();
  mini.position.set(0.21, 0, 0.1);
  mini.rotation.y = -0.5;
  group.add(mini);

  const lantern = buildLantern(1.0);
  lantern.group.position.set(-0.17, 0, 0.1);
  group.add(lantern.group);

  // Gentle warm fill light softly illuminating her painted plush face & glasses
  const faceLight = new THREE.PointLight(0xffe4c2, 0.52, 1.35, 2.0);
  faceLight.position.set(0.04, 0.52, 0.5);
  group.add(faceLight);

  // Discovery sparkles
  const sparkles = [];
  const spMat = new THREE.SpriteMaterial({
    map: sparkleTex,
    color: 0xffd78c,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  for (let i = 0; i < 6; i++) {
    const sp = new THREE.Sprite(spMat.clone());
    sp.scale.set(0.11, 0.11, 1);
    sp.raycast = () => {};
    group.add(sp);
    sparkles.push({ sprite: sp, angle: (i / 6) * Math.PI * 2 });
  }

  group.traverse((o) => {
    if (o.isMesh && o.material && !o.material.transparent && o.material.visible !== false) {
      o.castShadow = true;
    }
  });

  return { group, head, armLeft, armRight, sparkles, lantern };
}
