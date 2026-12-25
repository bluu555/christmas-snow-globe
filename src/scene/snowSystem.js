import * as THREE from 'three';
import { GLOBE_CENTER_Y, GLOBE_RADIUS, getSnowHeight } from './globeBuilder.js';
import { createSnowflakeTexture, createSparkleTexture } from './textures.js';

/**
 * Interior swirling snow particle system strictly contained inside the glass dome
 */
export function createSnowSystem(maxCount = 1350) {
  const safeRadius = GLOBE_RADIUS - 0.13;
  const positions = new Float32Array(maxCount * 3);
  const velocities = new Float32Array(maxCount * 3);
  const phases = new Float32Array(maxCount);
  const sizes = new Float32Array(maxCount);

  function randomPointInGlobe(topBias = false) {
    for (let attempt = 0; attempt < 25; attempt++) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1);
      const rad = Math.cbrt(Math.random()) * safeRadius;

      const x = rad * Math.sin(phi) * Math.cos(theta);
      let y = GLOBE_CENTER_Y + rad * Math.cos(phi);
      const z = rad * Math.sin(phi) * Math.sin(theta);

      if (topBias) {
        y = GLOBE_CENTER_Y + Math.abs(rad * Math.cos(phi)) * 0.88 + 0.15;
      }

      const groundY = getSnowHeight(x, z) + 0.04;
      const dx = x;
      const dy = y - GLOBE_CENTER_Y;
      const dz = z;
      if (y > groundY && dx * dx + dy * dy + dz * dz < safeRadius * safeRadius) {
        return [x, y, z];
      }
    }
    return [0, GLOBE_CENTER_Y + 1.0, 0];
  }

  for (let i = 0; i < maxCount; i++) {
    const [x, y, z] = randomPointInGlobe(false);
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    velocities[i * 3] = (Math.random() - 0.5) * 0.05;
    velocities[i * 3 + 1] = -(0.14 + Math.random() * 0.18);
    velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.05;

    phases[i] = Math.random() * Math.PI * 2;
    sizes[i] = 0.045 + Math.random() * 0.06;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

  const snowTex = createSnowflakeTexture();
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: snowTex },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
      uTint: { value: new THREE.Color(0xffffff) }
    },
    vertexShader: `
      attribute float aSize;
      uniform float uPixelRatio;
      varying float vAlpha;
      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        gl_PointSize = clamp(aSize * uPixelRatio * (340.0 / max(-mvPosition.z, 1.0)), 2.5, 28.0);
        vAlpha = smoothstep(10.0, 3.5, -mvPosition.z);
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform vec3 uTint;
      varying float vAlpha;
      void main() {
        vec4 texColor = texture2D(uMap, gl_PointCoord);
        if (texColor.a < 0.04) discard;
        gl_FragColor = vec4(uTint * texColor.rgb, texColor.a * 0.92 * vAlpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const points = new THREE.Points(geometry, material);
  points.renderOrder = 5;

  let density = 1.0;
  let swirlEnergy = 0;

  function setDensity(value) {
    density = THREE.MathUtils.clamp(value, 0.2, 2.0);
    const activeCount = Math.floor(THREE.MathUtils.clamp((density / 1.8) * maxCount, 180, maxCount));
    geometry.setDrawRange(0, activeCount);
  }
  setDensity(1.0);

  /**
   * Injects vortex swirl & upward burst into the snow particles inside the dome
   */
  function shake(strength = 1.0) {
    swirlEnergy = Math.min(swirlEnergy + 1.45 * strength, 2.6);
    const dir = Math.random() > 0.5 ? 1 : -1;
    for (let i = 0; i < maxCount; i++) {
      const idx = i * 3;
      const x = positions[idx];
      const z = positions[idx + 2];
      const r = Math.max(0.12, Math.sqrt(x * x + z * z));
      // Tangential vortex velocity + upward lift + slight randomness
      velocities[idx] += ((-z / r) * 1.45 * dir + (Math.random() - 0.5) * 0.9) * strength;
      velocities[idx + 1] += (0.85 + Math.random() * 1.55) * strength;
      velocities[idx + 2] += ((x / r) * 1.45 * dir + (Math.random() - 0.5) * 0.9) * strength;
    }
  }

  function update(dt, elapsed) {
    const step = Math.min(dt, 0.05);
    swirlEnergy = Math.max(0, swirlEnergy - step * 0.42);
    const activeCount = geometry.drawRange.count;

    // Hoist per-frame constants out of the 1,400-particle loop!
    const drag = Math.exp(-step * 1.45);
    const fallLerp = Math.min(1, step * 1.35);
    const hasSwirl = swirlEnergy > 0.01;
    const swirlForce = swirlEnergy * 0.72 * step;
    const flutterStep = 0.075 * step;
    const safeR2 = safeRadius * safeRadius;
    const clampR = safeRadius - 0.015;
    const tA = elapsed * 0.85;
    const tB = elapsed * 0.72;
    const calmMode = swirlEnergy < 0.25;

    for (let i = 0; i < activeCount; i++) {
      const idx = i * 3;
      let x = positions[idx];
      let y = positions[idx + 1];
      let z = positions[idx + 2];

      let vx = velocities[idx] * drag;
      let vy = velocities[idx + 1];
      let vz = velocities[idx + 2] * drag;

      const ph = phases[i];

      // Gentle terminal settling gravity
      const targetFall = -(0.14 + (ph % 0.14));
      vy += (targetFall - vy) * fallLerp;

      // Continuing residual vortex curl during shake
      if (hasSwirl) {
        vx += -z * swirlForce;
        vz += x * swirlForce;
      }

      // Soft ambient sinusoidal flutter
      vx += Math.sin(tA + ph) * flutterStep;
      vz += Math.cos(tB + ph * 1.3) * flutterStep;

      x += vx * step;
      y += vy * step;
      z += vz * step;

      // Keep inside glass sphere boundary with soft bounce/slide
      const dy = y - GLOBE_CENTER_Y;
      const distSq = x * x + dy * dy + z * z;
      if (distSq > safeR2) {
        const invDist = 1 / Math.sqrt(distSq);
        const nx = x * invDist;
        const ny = dy * invDist;
        const nz = z * invDist;
        x = nx * clampR;
        y = GLOBE_CENTER_Y + ny * clampR;
        z = nz * clampR;

        const dot = vx * nx + vy * ny + vz * nz;
        if (dot > 0) {
          vx -= 1.2 * dot * nx;
          vy -= 1.2 * dot * ny;
          vz -= 1.2 * dot * nz;
        }
      }

      // Fast vertical pre-check before computing full terrain height
      if (y < -0.45) {
        const groundY = getSnowHeight(x, z) + 0.03;
        if (y < groundY) {
          if (calmMode) {
            const [rx, ry, rz] = randomPointInGlobe(true);
            x = rx;
            y = ry;
            z = rz;
            vx = (Math.random() - 0.5) * 0.06;
            vy = -(0.10 + Math.random() * 0.14);
            vz = (Math.random() - 0.5) * 0.06;
          } else {
            y = groundY + 0.02;
            vy = Math.abs(vy) * 0.45 + 0.2;
          }
        }
      }

      positions[idx] = x;
      positions[idx + 1] = y;
      positions[idx + 2] = z;

      velocities[idx] = vx;
      velocities[idx + 1] = vy;
      velocities[idx + 2] = vz;
    }

    geometry.attributes.position.needsUpdate = true;
  }

  return {
    points,
    material,
    shake,
    setDensity,
    update,
    setPixelRatio(pr) {
      material.uniforms.uPixelRatio.value = Math.min(pr, 2);
    }
  };
}

/**
 * Exterior distant starry bokeh dust motes for atmospheric depth
 */
export function createAmbientStars(count = 260) {
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const r = 7.5 + Math.random() * 14.0;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(Math.random() * 1.65 - 0.65);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi) + 1.2;
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    sizes[i] = 0.09 + Math.random() * 0.16;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

  const tex = createSparkleTexture();
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: tex },
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(0xffe6b8) },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) }
    },
    vertexShader: `
      attribute float aSize;
      uniform float uTime;
      uniform float uPixelRatio;
      varying float vTwinkle;
      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        float tw = 0.55 + 0.45 * sin(uTime * 1.4 + position.x * 3.1 + position.y * 2.3);
        vTwinkle = tw;
        gl_PointSize = clamp(aSize * uPixelRatio * (260.0 / max(-mvPosition.z, 1.0)) * (0.8 + 0.35 * tw), 2.0, 18.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform vec3 uColor;
      varying float vTwinkle;
      void main() {
        vec4 c = texture2D(uMap, gl_PointCoord);
        if (c.a < 0.03) discard;
        gl_FragColor = vec4(uColor * c.rgb, c.a * 0.68 * vTwinkle);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const points = new THREE.Points(geo, mat);
  return {
    points,
    material: mat,
    update(elapsed) {
      mat.uniforms.uTime.value = elapsed;
      points.rotation.y = elapsed * 0.012;
    }
  };
}
