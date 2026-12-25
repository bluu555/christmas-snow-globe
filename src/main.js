import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

import './style.css';
import { buildSnowGlobe, GLOBE_CENTER_Y } from './scene/globeBuilder.js';
import { createSnowSystem, createAmbientStars } from './scene/snowSystem.js';
import { createEnvironmentAndLights, MOODS } from './scene/moods.js';
import { SoundEngine } from './audio/soundEngine.js';
import { CHRISTMAS_BLESSINGS, FIGURINE_SECRETS } from './ui/blessings.js';
import { readShareState, buildShareUrl, DEFAULT_PLAQUE } from './ui/shareState.js';

// =========================================================
// 1. INITIALIZE SHARE STATE & SCENE
// =========================================================
const state = readShareState();
let customPlaque = state.plaque;
let customWish = state.wish;
let currentMoodId = state.mood;

const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 80);
camera.position.set(0.55, 0.9, 9.95);

const isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
const getOptimalPixelRatio = () => Math.min(window.devicePixelRatio || 1, isMobile ? 1.65 : 2.0);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'default' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(getOptimalPixelRatio());
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.94;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
// On-demand shadows: 0ms shadow cost while viewing calmly, updates smoothly when spinning/animating!
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
container.appendChild(renderer.domElement);

// Soft studio environment map (IBL) so brass, baubles & frozen pond shimmer naturally
const pmremGenerator = new THREE.PMREMGenerator(renderer);
const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
scene.environment = envRT.texture;
scene.environmentIntensity = 0.24;
pmremGenerator.dispose();

// Post-processing: full-res sharp main scene + half-res UnrealBloomPass (75% less bloom GPU bandwidth!)
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(Math.max(1, Math.floor(window.innerWidth * 0.5)), Math.max(1, Math.floor(window.innerHeight * 0.5))),
  0.36, // strength
  0.44, // radius
  1.05  // threshold > 1.0 so ONLY true emissive lights & star bloom, never snow
);
const origBloomSetSize = bloomPass.setSize.bind(bloomPass);
bloomPass.setSize = (w, h) => origBloomSetSize(Math.max(1, Math.floor(w * 0.5)), Math.max(1, Math.floor(h * 0.5)));
composer.addPass(bloomPass);
composer.setPixelRatio(getOptimalPixelRatio());
composer.setSize(window.innerWidth, window.innerHeight);

// Smooth OrbitControls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.055;
controls.target.set(0, -0.18, 0);
controls.minDistance = 4.6;
controls.maxDistance = 13.8;
controls.maxPolarAngle = Math.PI * 0.58;
controls.minPolarAngle = Math.PI * 0.14;
controls.enablePan = false;

// Build 3D Snow Globe, Snow System, Environment & Audio
const env = createEnvironmentAndLights(scene);
env.setMood(currentMoodId);

const globe = buildSnowGlobe(customPlaque);
scene.add(globe.root);

const snowSystem = createSnowSystem(1400);
globe.root.add(snowSystem.points);

const ambientStars = createAmbientStars(260);
scene.add(ambientStars.points);

const sound = new SoundEngine();

// =========================================================
// 2. INTERACTION & ANIMATION STATE
// =========================================================
let lightMode = 1; // 0: steady, 1: soft breathing, 2: spiral chase
const LIGHT_MODE_LABELS = ['常亮暖光', '温柔呼吸', '星光追逐'];
let cabinLit = true;
let windUpSpinEnergy = 0; // spins turntable smoothly when wound or music plays
let keyWindingAnim = 0;
let globeShakeAnim = 0;
let snowmanBounceAnim = 0;
let giftsBounceAnim = 0;
let figurineWaveAnim = 0;
let reindeerNodAnim = 0;
let blessingIdx = Math.floor(Math.random() * CHRISTMAS_BLESSINGS.length);
let figurineSecretIdx = 0;
let customWishShownOnce = false;

// =========================================================
// 3. UI ELEMENTS & HELPERS
// =========================================================
const btnShake = document.getElementById('btn-shake');
const btnMusic = document.getElementById('btn-music');
const musicLabel = document.getElementById('music-label');
const btnTrack = document.getElementById('btn-track');
const trackNameEl = document.getElementById('track-name');
const btnFire = document.getElementById('btn-fire');
const snowDensityInput = document.getElementById('snow-density');
const moodChips = document.querySelectorAll('.mood-chip');

const btnZen = document.getElementById('btn-zen');
const btnZenRestore = document.getElementById('btn-zen-restore');

const blessingToast = document.getElementById('blessing-toast');
const blessingTag = document.getElementById('blessing-tag');
const blessingBody = document.getElementById('blessing-body');
const blessingClose = document.getElementById('blessing-close');
const miniStatus = document.getElementById('mini-status');

const btnCustomize = document.getElementById('btn-customize');
const modalBackdrop = document.getElementById('modal-backdrop');
const modalClose = document.getElementById('modal-close');
const inputPlaque = document.getElementById('input-plaque');
const inputWish = document.getElementById('input-wish');
const btnApplyCustom = document.getElementById('btn-apply-custom');
const btnCopyShare = document.getElementById('btn-copy-share');
const shareFeedback = document.getElementById('share-feedback');

let statusTimer = null;
function showMiniStatus(msg) {
  miniStatus.textContent = msg;
  miniStatus.classList.add('visible');
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => {
    miniStatus.classList.remove('visible');
  }, 2400);
}

let blessingTimer = null;
function showBlessingCard(tag, text, duration = 7200) {
  blessingTag.textContent = tag;
  blessingBody.textContent = text;
  blessingToast.classList.add('visible');
  clearTimeout(blessingTimer);
  blessingTimer = setTimeout(() => {
    blessingToast.classList.remove('visible');
  }, duration);
}

blessingClose.addEventListener('click', () => {
  blessingToast.classList.remove('visible');
});

function updateMusicUI() {
  btnMusic.classList.toggle('is-active', sound.isPlayingMusic);
  musicLabel.textContent = sound.isPlayingMusic ? '播放中' : '八音盒';
  trackNameEl.textContent = sound.getCurrentTrack().name;
}

function setMoodUI(moodId) {
  currentMoodId = moodId;
  env.setMood(moodId);
  moodChips.forEach((chip) => {
    chip.classList.toggle('active', chip.dataset.mood === moodId);
  });
}
setMoodUI(currentMoodId);

// =========================================================
// 4. CORE ACTIONS (Shake, Wind-Up, Easter Eggs)
// =========================================================
let lastShakeTime = 0;
function triggerShake(strength = 1.0) {
  const now = performance.now();
  if (now - lastShakeTime < 260) return;
  lastShakeTime = now;

  snowSystem.shake(strength);
  globeShakeAnim = 1.0;
  sound.playShakeChime();
  showMiniStatus('❄ 摇晃起雪啦');
}

function triggerWindUp() {
  keyWindingAnim = 1.0;
  windUpSpinEnergy = Math.min(windUpSpinEnergy + 1.0, 2.0);
  sound.playWindUp();

  if (!sound.isPlayingMusic) {
    sound.startMusic();
    updateMusicUI();
    showMiniStatus(`♪ 发条已上弦 · 正在播放《${sound.getCurrentTrack().name}》`);
  } else {
    showMiniStatus('♪ 发条上弦完成 · 场景继续旋转');
  }
}

function handleEasterEggClick(id) {
  if (id === 'windup') {
    triggerWindUp();
    return;
  }

  sound.playEggChime(id);

  if (id === 'tree') {
    lightMode = (lightMode + 1) % 3;
    showMiniStatus(`🎄 圣诞树彩灯切换为：${LIGHT_MODE_LABELS[lightMode]}`);
  } else if (id === 'cabin') {
    cabinLit = !cabinLit;
    showMiniStatus(cabinLit ? '🏠 小木屋壁炉暖灯与炊烟已点亮' : '🏠 小木屋暂时熄灯休息啦');
  } else if (id === 'snowman') {
    snowmanBounceAnim = 1.0;
    showMiniStatus('☃ 小雪人向你挥手打招呼！');
  } else if (id === 'gifts') {
    giftsBounceAnim = 1.0;
    if (customWish && !customWishShownOnce) {
      customWishShownOnce = true;
      showBlessingCard('✦ 专属圣诞祝福', customWish, 9000);
    } else {
      const msg = CHRISTMAS_BLESSINGS[blessingIdx % CHRISTMAS_BLESSINGS.length];
      blessingIdx++;
      showBlessingCard('✦ 圣诞祝福签', msg, 7500);
    }
  } else if (id === 'figurine') {
    figurineWaveAnim = 1.0;
    const secretMsg = FIGURINE_SECRETS[figurineSecretIdx % FIGURINE_SECRETS.length];
    figurineSecretIdx++;
    showBlessingCard('✦ 发现秘密小彩蛋', secretMsg, 8000);
  } else if (id === 'reindeer') {
    reindeerNodAnim = 1.0;
    showMiniStatus('🦌 小驯鹿抬头向你点头，红鼻子闪闪发亮！');
  }
}

// =========================================================
// 5. RAYCASTING (Hover cursor + Click detection without Orbit conflict)
// =========================================================
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let pointerDownPos = { x: 0, y: 0 };

function getHitInteractive(clientX, clientY) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);
  // Only tests 7 lightweight proxy bounding volumes (non-recursive -> 1000x faster than triangle raycast!)
  const hits = raycaster.intersectObjects(globe.interactiveTargets, false);
  if (hits.length > 0) {
    const id = hits[0].object.userData.interactiveId;
    if (id) return id;
  }
  return null;
}

renderer.domElement.addEventListener('pointerdown', (e) => {
  pointerDownPos = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener('pointerup', (e) => {
  const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
  if (dist < 6) {
    const hitId = getHitInteractive(e.clientX, e.clientY);
    if (hitId) {
      handleEasterEggClick(hitId);
    }
  }
});

// Rapid mouse wiggle shake detection + pointer hover feedback
let lastMouseX = 0;
let lastMouseTime = 0;
let wiggleCount = 0;
let lastDir = 0;

renderer.domElement.addEventListener('pointermove', (e) => {
  // Hover cursor feedback (skip while dragging)
  if (e.buttons === 0) {
    const hitId = getHitInteractive(e.clientX, e.clientY);
    container.classList.toggle('pointer-hover', Boolean(hitId));

    // Gentle rapid horizontal mouse shake triggers snow!
    const now = performance.now();
    const dx = e.clientX - lastMouseX;
    const dtMs = now - lastMouseTime;
    if (dtMs > 12 && dtMs < 110 && Math.abs(dx) > 42) {
      const dir = Math.sign(dx);
      if (lastDir !== 0 && dir !== lastDir) {
        wiggleCount++;
        if (wiggleCount >= 3) {
          wiggleCount = 0;
          triggerShake(0.95);
        }
      }
      lastDir = dir;
      lastMouseX = e.clientX;
      lastMouseTime = now;
    } else if (dtMs > 280) {
      wiggleCount = 0;
      lastDir = 0;
      lastMouseX = e.clientX;
      lastMouseTime = now;
    }
  }
});

// Mobile accelerometer shake support (including iOS 13+ permission prompt on first interaction)
if (typeof window !== 'undefined' && 'DeviceMotionEvent' in window) {
  let motionListening = false;
  const attachMotion = () => {
    if (motionListening) return;
    motionListening = true;
    window.addEventListener('devicemotion', (e) => {
      const acc = e.accelerationIncludingGravity;
      if (!acc) return;
      const mag = Math.hypot(acc.x || 0, acc.y || 0, acc.z || 0);
      if (mag > 22) {
        triggerShake(1.1);
      }
    });
  };

  if (typeof DeviceMotionEvent.requestPermission === 'function') {
    const requestIOSMotion = () => {
      DeviceMotionEvent.requestPermission()
        .then((res) => {
          if (res === 'granted') attachMotion();
        })
        .catch(() => {});
      window.removeEventListener('touchend', requestIOSMotion);
      btnShake.removeEventListener('click', requestIOSMotion);
    };
    window.addEventListener('touchend', requestIOSMotion, { once: true });
    btnShake.addEventListener('click', requestIOSMotion, { once: true });
  } else {
    attachMotion();
  }
}

// =========================================================
// 6. UI EVENT LISTENERS & MODAL
// =========================================================
btnShake.addEventListener('click', () => triggerShake(1.15));

btnMusic.addEventListener('click', () => {
  const playing = sound.toggleMusic();
  updateMusicUI();
  if (playing) {
    windUpSpinEnergy = Math.max(windUpSpinEnergy, 0.8);
    showMiniStatus(`♪ 正在播放《${sound.getCurrentTrack().name}》`);
  } else {
    showMiniStatus('♪ 八音盒已暂停');
  }
});

btnTrack.addEventListener('click', () => {
  const next = sound.nextTrack();
  updateMusicUI();
  if (!sound.isPlayingMusic) {
    sound.startMusic();
    updateMusicUI();
  }
  showMiniStatus(`♪ 已切换曲目：《${next.name}》`);
});

btnFire.addEventListener('click', () => {
  const on = sound.toggleFireplace();
  btnFire.classList.toggle('is-active', on);
  showMiniStatus(on ? '🔥 壁炉白噪音已开启' : '🔥 壁炉白噪音已关闭');
});

moodChips.forEach((chip) => {
  chip.addEventListener('click', () => {
    const id = chip.dataset.mood;
    setMoodUI(id);
    showMiniStatus(`✦ 氛围已切换为：${MOODS[id].label}`);
  });
});

snowDensityInput.addEventListener('input', (e) => {
  snowSystem.setDensity(parseFloat(e.target.value));
});

function setZenMode(enabled) {
  document.body.classList.toggle('zen-mode', enabled);
}

btnZen.addEventListener('click', () => setZenMode(true));
btnZenRestore.addEventListener('click', () => setZenMode(false));

// Customization & Sharing Modal
function openModal() {
  inputPlaque.value = customPlaque;
  inputWish.value = customWish;
  shareFeedback.textContent = '';
  modalBackdrop.classList.add('open');
  modalBackdrop.setAttribute('aria-hidden', 'false');
}

function closeModal() {
  modalBackdrop.classList.remove('open');
  modalBackdrop.setAttribute('aria-hidden', 'true');
}

btnCustomize.addEventListener('click', openModal);
modalClose.addEventListener('click', closeModal);
modalBackdrop.addEventListener('click', (e) => {
  if (e.target === modalBackdrop) closeModal();
});

function applyCustomization() {
  customPlaque = inputPlaque.value.trim() || DEFAULT_PLAQUE;
  customWish = inputWish.value.trim();
  customWishShownOnce = false;
  globe.updatePlaque(customPlaque);
  const newUrl = buildShareUrl({ plaque: customPlaque, wish: customWish, mood: currentMoodId });
  window.history.replaceState(null, '', newUrl);
  return newUrl;
}

btnApplyCustom.addEventListener('click', () => {
  applyCustomization();
  shareFeedback.textContent = '✓ 底座铭牌刻字与隐藏祝福已更新！';
  showMiniStatus('✎ 底座黄铜铭牌刻字已更新');
});

btnCopyShare.addEventListener('click', async () => {
  const shareUrl = applyCustomization();
  try {
    await navigator.clipboard.writeText(shareUrl);
    shareFeedback.textContent = '✓ 专属水晶球链接已复制，快发给朋友吧！';
  } catch {
    shareFeedback.textContent = '已更新地址栏链接，请直接复制浏览器网址分享 ✨';
  }
});

// Keyboard shortcuts
window.addEventListener('keydown', (e) => {
  if (modalBackdrop.classList.contains('open')) {
    if (e.key === 'Escape') closeModal();
    return;
  }
  if (e.code === 'Space') {
    e.preventDefault();
    triggerShake(1.1);
  } else if (e.key.toLowerCase() === 'h') {
    setZenMode(!document.body.classList.contains('zen-mode'));
  } else if (e.key === 'Escape' && document.body.classList.contains('zen-mode')) {
    setZenMode(false);
  } else if (e.key.toLowerCase() === 'm') {
    btnMusic.click();
  }
});

// Handle resize
window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const pr = getOptimalPixelRatio();
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  renderer.setPixelRatio(pr);
  composer.setPixelRatio(pr);
  composer.setSize(w, h);
  snowSystem.setPixelRatio(pr);
  globe.parts.fairyLights.setPixelRatio(pr);
  globe.parts.eaveLights.setPixelRatio(pr);
});

// Gentle welcome swirl on first load so the snow globe immediately comes alive!
setTimeout(() => {
  snowSystem.shake(0.55);
}, 350);

// =========================================================
// 7. MAIN ANIMATION LOOP (Smooth 60fps pacing + Auto-Pause when tab hidden!)
// =========================================================
let elapsed = 0;
let lastFrameTs = 0;
let lastShadowRefreshTs = 0;
let rafId = null;
const TARGET_FRAME_MS = 1000 / 60 - 1.5; // Caps 120Hz/144Hz/165Hz displays cleanly at silky 60fps

// Non-intrusive live render stats for verification
window.__SNOW_GLOBE_STATS__ = () => ({
  drawCalls: renderer.info.render.calls,
  triangles: renderer.info.render.triangles,
  geometries: renderer.info.memory.geometries,
  batchStats: globe.batchStats,
  shadowAutoUpdate: renderer.shadowMap.autoUpdate,
  pixelRatio: renderer.getPixelRatio()
});

function animate(nowTs) {
  if (document.hidden) {
    rafId = null;
    return;
  }
  rafId = requestAnimationFrame(animate);

  if (lastFrameTs && nowTs - lastFrameTs < TARGET_FRAME_MS) {
    return;
  }
  const dt = lastFrameTs ? Math.min((nowTs - lastFrameTs) * 0.001, 0.05) : 0.016;
  lastFrameTs = nowTs;
  elapsed += dt;

  controls.update();

  // Environment & Mood smooth transition
  env.update(dt, elapsed, bloomPass, globe, snowSystem, ambientStars);
  ambientStars.update(elapsed);

  // Swirling snow particle physics
  snowSystem.update(dt, elapsed);

  let shadowCasterMoved = false;

  // Globe physical micro-tilt animation when shaken
  if (globeShakeAnim > 0) {
    globeShakeAnim = Math.max(0, globeShakeAnim - dt * 1.65);
    const decay = globeShakeAnim * globeShakeAnim;
    globe.root.rotation.z = Math.sin(elapsed * 34) * 0.085 * decay;
    globe.root.rotation.x = Math.cos(elapsed * 29) * 0.045 * decay;
    shadowCasterMoved = true;
  } else {
    globe.root.rotation.z = THREE.MathUtils.lerp(globe.root.rotation.z, 0, dt * 6);
    globe.root.rotation.x = THREE.MathUtils.lerp(globe.root.rotation.x, 0, dt * 6);
  }

  // Brass wind-up key rotation & gentle turntable spin
  if (keyWindingAnim > 0) {
    keyWindingAnim = Math.max(0, keyWindingAnim - dt * 1.4);
    globe.windUpKey.rotation.z += dt * 7.8;
  } else if (sound.isPlayingMusic || windUpSpinEnergy > 0.01) {
    globe.windUpKey.rotation.z -= dt * 0.55;
  }

  if (sound.isPlayingMusic) {
    globe.turntable.rotation.y += dt * 0.16;
    shadowCasterMoved = true;
  } else if (windUpSpinEnergy > 0) {
    windUpSpinEnergy = Math.max(0, windUpSpinEnergy - dt * 0.12);
    globe.turntable.rotation.y += dt * 0.16 * Math.min(1, windUpSpinEnergy);
    shadowCasterMoved = true;
  }

  // Snow diamond-dust glints
  if (globe.parts.glints) {
    globe.parts.glints.update(elapsed);
  }

  // 100% GPU-driven Christmas Tree fairy light animation (zero CPU per-bulb loop!)
  const { fairyLights, topperMat, topperGlow, treeGlowLight } = globe.parts;
  fairyLights.update(elapsed, lightMode, 1.0);
  topperMat.emissiveIntensity = 1.85 + 0.42 * Math.sin(elapsed * 2.6);
  if (topperGlow) {
    topperGlow.material.opacity = 0.52 + 0.16 * Math.sin(elapsed * 2.6);
  }
  treeGlowLight.intensity = 0.62 + 0.14 * Math.sin(elapsed * 2.4);

  // Cozy Cabin hearth glow flicker, GPU C9 eave string lights, lanterns & wispy chimney smoke
  const {
    windowGlassMat,
    cabinLight,
    cabinBackLight,
    smokePuffs,
    chimneyTop,
    eaveLights,
    lanterns,
    lampLight,
    lampCoreMat
  } = globe.parts;
  const targetWindowEmissive = cabinLit
    ? 1.35 + Math.sin(elapsed * 6.5) * 0.08 + Math.sin(elapsed * 13.0) * 0.04
    : 0.06;
  windowGlassMat.emissiveIntensity = THREE.MathUtils.lerp(
    windowGlassMat.emissiveIntensity,
    targetWindowEmissive,
    dt * 6
  );
  cabinLight.intensity = THREE.MathUtils.lerp(
    cabinLight.intensity,
    cabinLit ? 0.62 + Math.sin(elapsed * 7.0) * 0.06 : 0.0,
    dt * 6
  );
  cabinBackLight.intensity = THREE.MathUtils.lerp(cabinBackLight.intensity, cabinLit ? 0.52 : 0.1, dt * 6);
  lampLight.intensity = 0.54 + 0.06 * Math.sin(elapsed * 3.8);
  if (lampCoreMat) {
    lampCoreMat.emissiveIntensity = 2.1 + 0.25 * Math.sin(elapsed * 4.2);
  }

  // GPU-driven festive C9 eave string lights on the cabin gables
  if (eaveLights) {
    eaveLights.update(elapsed * 1.3, cabinLit ? 1 : 3, cabinLit ? 0.95 : 1.0);
  }

  // Soft candle flicker on all miniature iron lanterns
  if (lanterns) {
    lanterns.forEach((ln, idx) => {
      const fl = 0.85 + 0.18 * Math.sin(elapsed * 8.3 + idx * 2.1) + 0.08 * Math.sin(elapsed * 17.5 + idx);
      ln.flameMat.emissiveIntensity = 2.6 * fl;
      ln.glow.material.opacity = (ln.glow.userData.baseOpacity || 0.55) * fl;
    });
  }

  // Chimney smoke rising directly from the terracotta pot
  const smokeOriginX = chimneyTop ? chimneyTop.x : -0.17;
  const smokeOriginY = chimneyTop ? chimneyTop.y + 0.03 : 1.07;
  const smokeOriginZ = chimneyTop ? chimneyTop.z : -0.1;
  for (const puff of smokePuffs) {
    const t = (elapsed * 0.21 + puff.phase) % 1;
    puff.mesh.position.set(
      smokeOriginX + Math.sin(elapsed * 1.2 + puff.phase * 10) * 0.055 + t * puff.driftX * 3.0,
      smokeOriginY + t * 0.72,
      smokeOriginZ + t * puff.driftZ * 3.0
    );
    const s = 0.11 + t * 0.26;
    puff.mesh.scale.set(s, s, 1);
    const targetOp = cabinLit ? Math.sin(t * Math.PI) * 0.36 : 0;
    puff.mat.opacity = THREE.MathUtils.lerp(puff.mat.opacity, targetOp, dt * 4);
  }

  // Reindeer gentle idle drinking/looking + joyful head nod & Rudolph glow when clicked
  const deer = globe.parts.reindeer;
  if (deer) {
    if (reindeerNodAnim > 0) {
      reindeerNodAnim = Math.max(0, reindeerNodAnim - dt * 0.9);
      const nod = Math.sin((1 - reindeerNodAnim) * Math.PI * 4) * 0.16 * reindeerNodAnim;
      deer.head.rotation.x = -0.22 + nod;
      deer.head.rotation.y = Math.sin((1 - reindeerNodAnim) * Math.PI * 2) * 0.25 * reindeerNodAnim;
      deer.noseMat.emissiveIntensity = 1.6 + 1.8 * Math.sin(reindeerNodAnim * Math.PI);
      deer.noseGlow.material.opacity = 0.5 + 0.45 * Math.sin(reindeerNodAnim * Math.PI);
      shadowCasterMoved = true;
    } else {
      deer.head.rotation.x = 0.12 + Math.sin(elapsed * 0.9) * 0.06;
      deer.head.rotation.y = Math.sin(elapsed * 0.55) * 0.1;
      deer.noseMat.emissiveIntensity = THREE.MathUtils.lerp(
        deer.noseMat.emissiveIntensity,
        1.35 + 0.25 * Math.sin(elapsed * 2.5),
        dt * 5
      );
      deer.noseGlow.material.opacity = THREE.MathUtils.lerp(deer.noseGlow.material.opacity, 0.46, dt * 5);
    }
  }

  // Snowman joyful wobble bounce
  if (snowmanBounceAnim > 0) {
    snowmanBounceAnim = Math.max(0, snowmanBounceAnim - dt * 1.25);
    const s = Math.sin((1 - snowmanBounceAnim) * Math.PI * 3);
    globe.parts.snowmanGroup.rotation.z = s * 0.16 * snowmanBounceAnim;
    globe.parts.snowmanGroup.scale.y = 1 + Math.abs(s) * 0.12 * snowmanBounceAnim;
    shadowCasterMoved = true;
  } else {
    globe.parts.snowmanGroup.rotation.z = Math.sin(elapsed * 1.4) * 0.02;
    globe.parts.snowmanGroup.scale.y = THREE.MathUtils.lerp(globe.parts.snowmanGroup.scale.y, 1, dt * 8);
  }

  // Gift boxes festive pop
  if (giftsBounceAnim > 0) {
    giftsBounceAnim = Math.max(0, giftsBounceAnim - dt * 1.5);
    globe.parts.giftMeshes.forEach((item, idx) => {
      const hop = Math.max(0, Math.sin((1 - giftsBounceAnim) * Math.PI * 2 - idx * 0.35));
      item.group.position.y = item.baseY + hop * 0.09 * giftsBounceAnim;
    });
    shadowCasterMoved = true;
  } else {
    globe.parts.giftMeshes.forEach((item) => {
      item.group.position.y = THREE.MathUtils.lerp(item.group.position.y, item.baseY, dt * 8);
    });
  }

  // Secret Hidden Chibi Figurine gentle idle breathing + shy joyful wave & floating sparkles!
  const fig = globe.parts.figurine;
  if (figurineWaveAnim > 0) {
    figurineWaveAnim = Math.max(0, figurineWaveAnim - dt * 0.75);
    const wave = Math.sin(elapsed * 16);
    const bounce = Math.abs(Math.sin(elapsed * 8)) * 0.045 * figurineWaveAnim;
    fig.group.position.y = fig.baseY + bounce;
    fig.head.rotation.z = Math.sin(elapsed * 7) * 0.16 * figurineWaveAnim;
    fig.head.rotation.x = -0.08 * figurineWaveAnim;
    fig.armLeft.rotation.x = -0.35 + wave * 0.45 * figurineWaveAnim;
    fig.armRight.rotation.x = -0.35 - wave * 0.45 * figurineWaveAnim;
    shadowCasterMoved = true;

    // Floating warm celebration sparkles rising above her
    fig.sparkles.forEach((sp, i) => {
      const progress = 1 - figurineWaveAnim;
      const angle = sp.angle + elapsed * 2.2;
      const rad = 0.14 + progress * 0.16;
      sp.sprite.position.set(
        Math.cos(angle) * rad,
        0.46 + progress * 0.42 + (i % 3) * 0.06,
        Math.sin(angle) * rad
      );
      sp.sprite.material.opacity = Math.sin(figurineWaveAnim * Math.PI) * 0.9;
    });
  } else {
    fig.group.position.y = THREE.MathUtils.lerp(fig.group.position.y, fig.baseY, dt * 6);
    fig.head.rotation.z = Math.sin(elapsed * 1.1) * 0.04;
    fig.head.rotation.x = -0.08 + Math.sin(elapsed * 0.7) * 0.03;
    fig.armLeft.rotation.x = THREE.MathUtils.lerp(fig.armLeft.rotation.x, 0, dt * 6);
    fig.armRight.rotation.x = THREE.MathUtils.lerp(fig.armRight.rotation.x, 0, dt * 6);
    fig.sparkles.forEach((sp) => {
      sp.sprite.material.opacity = THREE.MathUtils.lerp(sp.sprite.material.opacity, 0, dt * 6);
    });
  }

  // Refresh shadow map smoothly (~30Hz) ONLY while something shadow-casting actually moves!
  if (shadowCasterMoved && nowTs - lastShadowRefreshTs > 32) {
    renderer.shadowMap.needsUpdate = true;
    lastShadowRefreshTs = nowTs;
  }

  composer.render();
}

document.addEventListener('visibilitychange', () => {
  if (!document.hidden && !rafId) {
    lastFrameTs = 0;
    rafId = requestAnimationFrame(animate);
  }
});

rafId = requestAnimationFrame(animate);
