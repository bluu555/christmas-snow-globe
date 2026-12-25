import * as THREE from 'three';
import { createSparkleTexture } from './textures.js';

/** Deterministic seeded PRNG (mulberry32) so the scene looks identical every load */
export function rng(seed = 1) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function mesh(geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
}

export function enableShadows(obj, cast = true, receive = true) {
  obj.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = cast;
      o.receiveShadow = receive;
    }
  });
  return obj;
}

let glowTexture = null;
function getGlowTexture() {
  if (!glowTexture) glowTexture = createSparkleTexture();
  return glowTexture;
}

/** Soft additive halo sprite (never intercepts clicks) */
export function makeGlow(color, size, opacity = 0.7) {
  const mat = new THREE.SpriteMaterial({
    map: getGlowTexture(),
    color,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(size, size, 1);
  sprite.userData.baseOpacity = opacity;
  sprite.raycast = () => {};
  return sprite;
}

/**
 * 100% GPU-animated string of glowing bulbs + soft halos.
 * Modes: 0 = steady warm glow, 1 = gentle breathing wave, 2 = spiral chase, 3 = off/dim.
 * Zero per-frame CPU loops and zero GPU buffer uploads!
 */
export function createLightString(positions, colors, { bulbRadius = 0.016, haloSize = 0.3, elongate = 1.3 } = {}) {
  const count = positions.length;
  const uniforms = {
    uTime: { value: 0 },
    uMode: { value: 1 },
    uBrightness: { value: 1.0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
    uMap: { value: getGlowTexture() },
    uHaloSize: { value: haloSize * 320 }
  };

  // --- Instanced 3D Bulbs (GPU shader driven!) ---
  const bulbGeo = new THREE.SphereGeometry(bulbRadius, 8, 6);
  const indices = new Float32Array(count);
  const bulbColors = new Float32Array(count * 3);
  const hp = new Float32Array(count * 3);
  const cTmp = new THREE.Color();

  for (let i = 0; i < count; i++) {
    indices[i] = i;
    cTmp.set(colors[i]);
    bulbColors[i * 3] = cTmp.r;
    bulbColors[i * 3 + 1] = cTmp.g;
    bulbColors[i * 3 + 2] = cTmp.b;
    hp[i * 3] = positions[i].x;
    hp[i * 3 + 1] = positions[i].y;
    hp[i * 3 + 2] = positions[i].z;
  }

  bulbGeo.setAttribute('aIdx', new THREE.InstancedBufferAttribute(indices, 1));
  bulbGeo.setAttribute('aColor', new THREE.InstancedBufferAttribute(bulbColors, 3));

  const sharedIntensityGLSL = `
    float calcLightIntensity(float idx, float time, float mode, float brightness) {
      float intensity = 1.05;
      if (mode > 0.5 && mode < 1.5) {
        intensity = 0.54 + 0.72 * (0.5 + 0.5 * sin(time * 2.1 + idx * 0.42));
      } else if (mode > 1.5 && mode < 2.5) {
        float w = sin(time * 5.0 - idx * 0.35);
        intensity = w > 0.15 ? 1.42 : 0.32;
      } else if (mode > 2.5) {
        intensity = 0.08;
      }
      return intensity * brightness;
    }
  `;

  const bulbMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: uniforms.uTime,
      uMode: uniforms.uMode,
      uBrightness: uniforms.uBrightness
    },
    vertexShader: `
      attribute float aIdx;
      attribute vec3 aColor;
      uniform float uTime;
      uniform float uMode;
      uniform float uBrightness;
      varying vec3 vColor;
      ${sharedIntensityGLSL}
      void main() {
        float inten = calcLightIntensity(aIdx, uTime, uMode, uBrightness);
        vColor = aColor * inten;
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      void main() {
        gl_FragColor = vec4(vColor, 1.0);
      }
    `
  });

  const bulbs = new THREE.InstancedMesh(bulbGeo, bulbMat, count);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const s = new THREE.Vector3(1, elongate, 1);
  positions.forEach((p, i) => {
    m4.compose(p, q, s);
    bulbs.setMatrixAt(i, m4);
  });
  bulbs.instanceMatrix.needsUpdate = true;
  bulbs.raycast = () => {};

  // --- Soft Additive Halo Sprites (GPU shader driven!) ---
  const hg = new THREE.BufferGeometry();
  hg.setAttribute('position', new THREE.BufferAttribute(hp, 3));
  hg.setAttribute('aColor', new THREE.BufferAttribute(bulbColors, 3));
  hg.setAttribute('aIdx', new THREE.BufferAttribute(indices, 1));

  const haloMat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `
      attribute vec3 aColor;
      attribute float aIdx;
      uniform float uTime;
      uniform float uMode;
      uniform float uBrightness;
      uniform float uPixelRatio;
      uniform float uHaloSize;
      varying vec3 vColor;
      ${sharedIntensityGLSL}
      void main() {
        float inten = calcLightIntensity(aIdx, uTime, uMode, uBrightness);
        vColor = aColor * (inten * 0.36);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp((uHaloSize * uPixelRatio) / max(-mv.z, 1.0), 4.0, 56.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      varying vec3 vColor;
      void main() {
        vec4 c = texture2D(uMap, gl_PointCoord);
        if (c.a < 0.02) discard;
        gl_FragColor = vec4(vColor * c.rgb, c.a);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const halos = new THREE.Points(hg, haloMat);
  halos.raycast = () => {};

  return {
    bulbs,
    halos,
    count,
    update(time, mode, brightness = 1.0) {
      uniforms.uTime.value = time;
      uniforms.uMode.value = mode;
      uniforms.uBrightness.value = brightness;
    },
    setPixelRatio(pr) {
      uniforms.uPixelRatio.value = pr;
    }
  };
}

export function tagInteractive(obj, id, hint) {
  obj.traverse((child) => {
    child.userData.interactiveId = id;
    child.userData.interactiveHint = hint;
  });
}
