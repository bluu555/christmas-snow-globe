import * as THREE from 'three';
import { createIceTexture } from './detailTextures.js';
import { rng } from './util.js';

export const TERRAIN_RADIUS = 1.72;
export const RIM_HEIGHT = -0.862;
export const POND = { x: 0.74, z: 0.56, rx: 0.42, rz: 0.29 };

export function smooth(a, b, t) {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
}

function rawHeight(x, z) {
  const r2 = x * x + z * z;
  const r = Math.sqrt(r2);
  let h = -0.66 - 0.045 * r2;
  // Cabin hill (back-left) & gentle mound under the big tree
  h += 0.15 * Math.exp(-((x + 0.7) ** 2 + (z + 0.3) ** 2) / 0.32);
  h += 0.07 * Math.exp(-((x - 0.55) ** 2 + (z + 0.5) ** 2) / 0.25);
  // Back rim rises so the forest sits higher (depth & layering)
  const back = r > 1e-4 ? Math.max(0, -z / r) : 0;
  h += 0.13 * smooth(0.7, 1.45, r) * back;
  // Wind-sculpted drifts
  h += 0.016 * Math.sin(x * 3.1 + 0.7) * Math.cos(z * 2.7 - 0.4);
  h += 0.008 * Math.sin(x * 7.3 + z * 5.1 + 1.3);
  return h;
}

const POND_LEVEL = rawHeight(POND.x, POND.z) - 0.05;
export const POND_ICE_Y = POND_LEVEL + 0.007;

export function pondDist(x, z) {
  const dx = (x - POND.x) / POND.rx;
  const dz = (z - POND.z) / POND.rz;
  return dx * dx + dz * dz;
}

/** Deterministic snow surface height (used by every prop + snow particles) */
export function getSnowHeight(x, z) {
  const r = Math.sqrt(x * x + z * z);
  let h = rawHeight(x, z);
  const d = pondDist(x, z);
  if (d < 2.2) {
    h = POND_LEVEL + (h - POND_LEVEL) * smooth(0.7, 1.45, d);
    h += 0.014 * Math.exp(-((d - 1.05) ** 2) / 0.04);
  }
  const edge = smooth(1.5, TERRAIN_RADIUS, r);
  return h + (RIM_HEIGHT - h) * edge;
}

/** High-res radial snow terrain with soft blue-shadowed hollows */
export function buildTerrain(material) {
  const rings = 64;
  const segs = 192;
  const R = TERRAIN_RADIUS;
  const positions = [0, getSnowHeight(0, 0), 0];
  const indices = [];
  for (let i = 1; i <= rings; i++) {
    const r = (R * i) / rings;
    for (let j = 0; j < segs; j++) {
      const a = (j / segs) * Math.PI * 2;
      const x = Math.sin(a) * r;
      const z = Math.cos(a) * r;
      positions.push(x, getSnowHeight(x, z), z);
    }
  }
  for (let j = 0; j < segs; j++) indices.push(0, 1 + j, 1 + ((j + 1) % segs));
  for (let i = 1; i < rings; i++) {
    const r0 = 1 + (i - 1) * segs;
    const r1 = 1 + i * segs;
    for (let j = 0; j < segs; j++) {
      const jn = (j + 1) % segs;
      indices.push(r0 + j, r1 + j, r0 + jn, r0 + jn, r1 + j, r1 + jn);
    }
  }
  const outer = 1 + (rings - 1) * segs;
  const skirt = positions.length / 3;
  for (let j = 0; j < segs; j++) {
    const a = (j / segs) * Math.PI * 2;
    positions.push(Math.sin(a) * R, -0.9, Math.cos(a) * R);
  }
  for (let j = 0; j < segs; j++) {
    const jn = (j + 1) % segs;
    indices.push(outer + j, skirt + j, outer + jn, outer + jn, skirt + j, skirt + jn);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const normals = geo.attributes.normal;
  const colors = new Float32Array(normals.count * 3);
  const r = rng(11);
  const lit = new THREE.Color(0xdbe6f4);
  const shade = new THREE.Color(0x88a1c6);
  const tmp = new THREE.Color();
  for (let i = 0; i < normals.count; i++) {
    const ny = normals.getY(i);
    const px = positions[i * 3];
    const pz = positions[i * 3 + 2];
    const d = pondDist(px, pz);
    let s = Math.min(1, Math.max(0, (1 - ny) * 6.8));
    if (d < 1.8) s += (1.8 - d) * 0.28;
    s += (r() - 0.5) * 0.06;
    s = Math.min(1, Math.max(0, s));
    tmp.copy(lit).lerp(shade, s);
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const m = new THREE.Mesh(geo, material);
  m.receiveShadow = true;
  return m;
}

/** Frozen pond: deep sapphire water layer + glossy scratched glacial ice */
export function buildPond() {
  const group = new THREE.Group();
  const deep = new THREE.Mesh(
    new THREE.CircleGeometry(1, 72),
    new THREE.MeshStandardMaterial({ color: 0x0e2845, roughness: 0.3, metalness: 0.12 })
  );
  deep.rotation.x = -Math.PI / 2;
  deep.scale.set(POND.rx * 0.92, POND.rz * 0.92, 1);
  deep.position.set(POND.x, POND_LEVEL + 0.003, POND.z);

  const ice = new THREE.Mesh(
    new THREE.CircleGeometry(1, 72),
    new THREE.MeshPhysicalMaterial({
      map: createIceTexture(),
      color: 0x9ac7eb,
      roughness: 0.04,
      metalness: 0.16,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      emissive: 0x0d2238,
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.72
    })
  );
  ice.rotation.x = -Math.PI / 2;
  ice.scale.set(POND.rx * 0.92, POND.rz * 0.92, 1);
  ice.position.set(POND.x, POND_ICE_Y, POND.z);
  ice.receiveShadow = true;
  group.add(deep, ice);
  return group;
}

/** Twinkling diamond-dust glints scattered across the snow surface */
export function buildSnowGlints(count = 520) {
  const r = rng(23);
  const pos = new Float32Array(count * 3);
  const ph = new Float32Array(count);
  let i = 0;
  let guard = 0;
  while (i < count && guard < count * 20) {
    guard++;
    const rad = Math.sqrt(r()) * (TERRAIN_RADIUS - 0.06);
    const a = r() * Math.PI * 2;
    const x = Math.sin(a) * rad;
    const z = Math.cos(a) * rad;
    if (pondDist(x, z) < 1.1) continue;
    pos[i * 3] = x;
    pos[i * 3 + 1] = getSnowHeight(x, z) + 0.008;
    pos[i * 3 + 2] = z;
    ph[i] = r();
    i++;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) }
    },
    vertexShader: `
      attribute float aPhase;
      uniform float uTime;
      uniform float uPixelRatio;
      varying float vT;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        float s = sin(uTime * (0.8 + aPhase * 1.6) + aPhase * 40.0);
        float tw = pow(max(s, 0.0), 12.0);
        vT = tw;
        gl_PointSize = (3.0 + 9.0 * tw) * uPixelRatio * (9.0 / max(-mv.z, 1.0));
      }
    `,
    fragmentShader: `
      varying float vT;
      void main() {
        vec2 p = gl_PointCoord - 0.5;
        float d = length(p);
        float core = smoothstep(0.22, 0.0, d);
        float crossA = smoothstep(0.06, 0.0, abs(p.x)) * smoothstep(0.5, 0.0, abs(p.y));
        float crossB = smoothstep(0.06, 0.0, abs(p.y)) * smoothstep(0.5, 0.0, abs(p.x));
        float a = (core * 0.7 + max(crossA, crossB) * 0.9) * (0.1 + vT);
        if (a < 0.01) discard;
        gl_FragColor = vec4(vec3(0.92, 0.96, 1.0), a);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const points = new THREE.Points(geo, mat);
  points.raycast = () => {};
  return {
    points,
    update(t) {
      mat.uniforms.uTime.value = t;
    }
  };
}
