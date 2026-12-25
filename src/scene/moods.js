import * as THREE from 'three';
import { createTableAlphaTexture } from './textures.js';

export const MOODS = {
  warm: {
    id: 'warm',
    label: '暖冬雪夜',
    skyTop: new THREE.Color(0x091326),
    skyMid: new THREE.Color(0x132444),
    skyBottom: new THREE.Color(0x1a2030),
    ambientColor: new THREE.Color(0x5a78ad),
    ambientIntensity: 0.38,
    keyColor: new THREE.Color(0xffdfba),
    keyIntensity: 1.25,
    rimColor: new THREE.Color(0x70adff),
    rimIntensity: 0.72,
    glassRimColor: new THREE.Color(0xbcdbff),
    snowTint: new THREE.Color(0xffffff),
    starColor: new THREE.Color(0xffe6b8),
    auroraOpacity: 0.0,
    bloomStrength: 0.36
  },
  aurora: {
    id: 'aurora',
    label: '极光幻境',
    skyTop: new THREE.Color(0x051120),
    skyMid: new THREE.Color(0x0b2a3e),
    skyBottom: new THREE.Color(0x131d33),
    ambientColor: new THREE.Color(0x52a6bd),
    ambientIntensity: 0.42,
    keyColor: new THREE.Color(0xcceeff),
    keyIntensity: 1.12,
    rimColor: new THREE.Color(0x52e8be),
    rimIntensity: 0.92,
    glassRimColor: new THREE.Color(0x8ff5e8),
    snowTint: new THREE.Color(0xe6faff),
    starColor: new THREE.Color(0xb6fff0),
    auroraOpacity: 0.85,
    bloomStrength: 0.42
  },
  vintage: {
    id: 'vintage',
    label: '复古圣诞红',
    skyTop: new THREE.Color(0x1b0910),
    skyMid: new THREE.Color(0x3a121c),
    skyBottom: new THREE.Color(0x241014),
    ambientColor: new THREE.Color(0xa66f65),
    ambientIntensity: 0.38,
    keyColor: new THREE.Color(0xffcfa0),
    keyIntensity: 1.28,
    rimColor: new THREE.Color(0xf07265),
    rimIntensity: 0.78,
    glassRimColor: new THREE.Color(0xffcfad),
    snowTint: new THREE.Color(0xfff6ed),
    starColor: new THREE.Color(0xffd2a6),
    auroraOpacity: 0.0,
    bloomStrength: 0.4
  }
};

/**
 * Creates the atmospheric gradient night sky dome, flowing Aurora Borealis shader curtain,
 * subtle reflective wooden tabletop below the globe, and rig lights.
 */
export function createEnvironmentAndLights(scene) {
  // 1. Gradient winter night sky dome
  const skyMat = new THREE.ShaderMaterial({
    uniforms: {
      uTopColor: { value: MOODS.warm.skyTop.clone() },
      uMidColor: { value: MOODS.warm.skyMid.clone() },
      uBottomColor: { value: MOODS.warm.skyBottom.clone() }
    },
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uMidColor;
      uniform vec3 uBottomColor;
      varying vec3 vWorldDir;
      void main() {
        float h = vWorldDir.y;
        vec3 col = mix(uBottomColor, uMidColor, smoothstep(-0.35, 0.15, h));
        col = mix(col, uTopColor, smoothstep(0.12, 0.75, h));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
    side: THREE.BackSide,
    depthWrite: false
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(28, 32, 24), skyMat);
  scene.add(skyDome);

  // 2. Flowing Aurora Borealis ribbon curtain (smoothly fades in during Aurora mood!)
  const auroraMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0.0 }
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uOpacity;
      varying vec2 vUv;

      float wave(vec2 p) {
        return sin(p.x * 5.2 + uTime * 0.35) * 0.5
             + sin(p.x * 11.4 - uTime * 0.24 + p.y * 1.4) * 0.32
             + sin(p.x * 21.0 + uTime * 0.48) * 0.18;
      }

      void main() {
        if (uOpacity < 0.01) discard;
        float w = wave(vUv);
        float ribbon = smoothstep(0.05, 0.65, 1.0 - abs(vUv.y - (0.52 + w * 0.16)) * 3.2);
        float verticalFade = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.42, vUv.y);
        float streaks = 0.65 + 0.35 * sin(vUv.x * 48.0 + w * 4.5 - uTime * 0.6);
        vec3 c1 = vec3(0.16, 0.92, 0.72); // emerald aurora
        vec3 c2 = vec3(0.36, 0.56, 0.98); // ice blue
        vec3 c3 = vec3(0.68, 0.38, 0.92); // soft violet upper edge
        vec3 col = mix(c1, c2, smoothstep(0.25, 0.68, vUv.y));
        col = mix(col, c3, smoothstep(0.62, 0.95, vUv.y));
        float alpha = ribbon * verticalFade * streaks * uOpacity * 0.52;
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const auroraCylinder = new THREE.Mesh(
    new THREE.CylinderGeometry(17.5, 19.5, 11, 56, 1, true),
    auroraMat
  );
  auroraCylinder.position.y = 4.6;
  auroraCylinder.visible = false; // Auto-culled whenever not in Aurora mood!
  scene.add(auroraCylinder);

  // 3. Soft radial-fading dark matte tabletop grounding the snow globe pedestal (zero hard horizon)
  const tableAlpha = createTableAlphaTexture();
  const tableMat = new THREE.MeshStandardMaterial({
    color: 0x090e1a,
    roughness: 0.84,
    metalness: 0.05,
    transparent: true,
    alphaMap: tableAlpha,
    depthWrite: false
  });
  const tableDisc = new THREE.Mesh(new THREE.CircleGeometry(5.0, 64), tableMat);
  tableDisc.rotation.x = -Math.PI / 2;
  tableDisc.position.y = -2.28;
  tableDisc.receiveShadow = true;
  scene.add(tableDisc);

  // 4. Studio lighting rig tuned for sculpted winter night shadows (no snow blowout)
  const ambientLight = new THREE.HemisphereLight(0x5a78ad, 0x161b28, 0.38);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xffdfba, 1.25);
  keyLight.position.set(4.8, 5.1, 4.6);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 18;
  const d = 3.2;
  keyLight.shadow.camera.left = -d;
  keyLight.shadow.camera.right = d;
  keyLight.shadow.camera.top = d;
  keyLight.shadow.camera.bottom = -d;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.015;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x70adff, 0.72);
  rimLight.position.set(-4.8, 3.6, -4.6);
  scene.add(rimLight);

  // Focused soft under-fill illuminating the brass plaque & holly band without spilling onto snow
  const plaqueFillLight = new THREE.PointLight(0xffdfb0, 0.9, 4.6, 1.8);
  plaqueFillLight.position.set(0.25, -1.65, 3.45);
  scene.add(plaqueFillLight);

  let currentMood = MOODS.warm;

  function setMood(moodId) {
    if (MOODS[moodId]) {
      currentMood = MOODS[moodId];
    }
  }

  function update(dt, elapsed, bloomPass, globe, snowSystem, ambientStars) {
    const lerpFactor = Math.min(1, dt * 2.8);
    auroraMat.uniforms.uTime.value = elapsed;

    skyMat.uniforms.uTopColor.value.lerp(currentMood.skyTop, lerpFactor);
    skyMat.uniforms.uMidColor.value.lerp(currentMood.skyMid, lerpFactor);
    skyMat.uniforms.uBottomColor.value.lerp(currentMood.skyBottom, lerpFactor);

    ambientLight.color.lerp(currentMood.ambientColor, lerpFactor);
    ambientLight.intensity = THREE.MathUtils.lerp(ambientLight.intensity, currentMood.ambientIntensity, lerpFactor);

    keyLight.color.lerp(currentMood.keyColor, lerpFactor);
    keyLight.intensity = THREE.MathUtils.lerp(keyLight.intensity, currentMood.keyIntensity, lerpFactor);

    rimLight.color.lerp(currentMood.rimColor, lerpFactor);
    rimLight.intensity = THREE.MathUtils.lerp(rimLight.intensity, currentMood.rimIntensity, lerpFactor);

    auroraMat.uniforms.uOpacity.value = THREE.MathUtils.lerp(
      auroraMat.uniforms.uOpacity.value,
      currentMood.auroraOpacity,
      lerpFactor
    );
    auroraCylinder.visible = auroraMat.uniforms.uOpacity.value > 0.005;

    if (globe?.fresnelMat) {
      globe.fresnelMat.uniforms.uRimColor.value.lerp(currentMood.glassRimColor, lerpFactor);
    }
    if (snowSystem?.material) {
      snowSystem.material.uniforms.uTint.value.lerp(currentMood.snowTint, lerpFactor);
    }
    if (ambientStars?.material) {
      ambientStars.material.uniforms.uColor.value.lerp(currentMood.starColor, lerpFactor);
    }
    if (bloomPass) {
      bloomPass.strength = THREE.MathUtils.lerp(bloomPass.strength, currentMood.bloomStrength, lerpFactor);
    }
  }

  return {
    setMood,
    getMoodId: () => currentMood.id,
    update
  };
}
