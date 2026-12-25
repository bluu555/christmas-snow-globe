import * as THREE from 'three';
import { createBrassTexture } from './textures.js';
import { createStoneTexture } from './detailTextures.js';

let M = null;

/**
 * Shared material library (created once).
 * Matte organic materials (snow, pine foliage, bark, stone, wood) use low envMapIntensity
 * so they look soft and velvety without plasticky IBL glare, while metals & ice shine crisply!
 */
export function getMats() {
  if (M) return M;
  const std = (o) => new THREE.MeshStandardMaterial(o);
  M = {
    snow: std({ color: 0xdce6f2, roughness: 0.94, metalness: 0, envMapIntensity: 0.2 }),
    bark: std({ color: 0x3b281b, roughness: 0.95, envMapIntensity: 0.15 }),
    pine: std({ color: 0xffffff, roughness: 0.88, metalness: 0.0, envMapIntensity: 0.18 }),
    pineSoftA: std({ color: 0x1b4b33, roughness: 0.9, metalness: 0.0, envMapIntensity: 0.16 }),
    pineSoftB: std({ color: 0x245c3f, roughness: 0.9, metalness: 0.0, envMapIntensity: 0.16 }),
    pineCore: std({ color: 0x0f2d1d, roughness: 0.95, envMapIntensity: 0.1 }),
    iron: std({ color: 0x1c2027, roughness: 0.4, metalness: 0.75, envMapIntensity: 0.85 }),
    brass: std({ map: createBrassTexture(), color: 0xe6c370, roughness: 0.24, metalness: 0.9, envMapIntensity: 1.15 }),
    gold: std({ color: 0xe8bf5a, roughness: 0.22, metalness: 0.95, envMapIntensity: 1.2 }),
    red: std({ color: 0xb0222b, roughness: 0.65, envMapIntensity: 0.35 }),
    redGloss: std({ color: 0xc41e2a, roughness: 0.28, metalness: 0.25, envMapIntensity: 0.9 }),
    holly: std({ color: 0x15462a, roughness: 0.48, metalness: 0.04, flatShading: true, envMapIntensity: 0.25 }),
    berry: std({ color: 0xd0122f, roughness: 0.24, metalness: 0.1, envMapIntensity: 0.7 }),
    cream: std({ color: 0xf0e6d2, roughness: 0.76, envMapIntensity: 0.25 }),
    wood: std({ color: 0x8a5a35, roughness: 0.84, envMapIntensity: 0.2 }),
    woodDark: std({ color: 0x4a2c1a, roughness: 0.88, envMapIntensity: 0.18 }),
    woodLight: std({ color: 0xb98a55, roughness: 0.8, envMapIntensity: 0.22 }),
    coal: std({ color: 0x141518, roughness: 0.52, envMapIntensity: 0.45 }),
    carrot: std({ color: 0xee7424, roughness: 0.6, envMapIntensity: 0.25 }),
    stone: std({ map: createStoneTexture(), roughness: 0.94, envMapIntensity: 0.16 }),
    rock: std({ color: 0x6d7078, roughness: 0.94, flatShading: true, envMapIntensity: 0.16 }),
    ice: new THREE.MeshPhysicalMaterial({
      color: 0xdff2ff,
      roughness: 0.05,
      metalness: 0.0,
      clearcoat: 1,
      transparent: true,
      opacity: 0.78,
      emissive: 0x1a2c3c,
      emissiveIntensity: 0.4
    })
  };
  return M;
}

export function glowMat(color, intensity = 2) {
  return new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: 0.3 });
}
