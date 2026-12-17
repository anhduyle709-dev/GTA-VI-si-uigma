
import * as THREE from 'three';
import { buildIsland } from './world.js';
import { Player } from './player.js';

// ======================================
// 1. SCENE
// ======================================

const scene = new THREE.Scene();

scene.background = new THREE.Color(0x9bc9d4);
scene.fog = new THREE.FogExp2(0x9bc9d4, 0.0018);

// ======================================
// 2. CAMERA
// ======================================

const camera = new THREE.PerspectiveCamera(
  65,
  innerWidth / innerHeight,
  0.1,
  1800
);

// ======================================
// 3. RENDERER
// ======================================

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance'
});

renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

document.body.appendChild(renderer.domElement);

// ======================================
// 4. LIGHTING
// ======================================

const hemi = new THREE.HemisphereLight(
  0xc5e9ff,
  0x526044,
  1.5
);

scene.add(hemi);

const sun = new THREE.DirectionalLight(
  0xffe0bd,
  3.0
);

sun.position.set(-180, 260, 120);
sun.castShadow = true;

sun.shadow.mapSize.set(2048, 2048);

sun.shadow.camera.left = -260;
sun.shadow.camera.right = 260;
sun.shadow.camera.top = 260;
sun.shadow.camera.bottom = -260;

sun.shadow.bias = -0.00015;

scene.add(sun);
scene.add(sun.target);

// ======================================
// 5. WORLD
// ======================================

buildIsland(scene);

// ======================================
// 6. PLAYER
// ======================================

const player = new Player(scene);

// ======================================
// 7. INPUT SYSTEM
// ======================================

const keys = {};

addEventListener('keydown', e => {
  keys[e.code] = true;

  if (
    ['Space', 'ArrowUp', 'ArrowDown',
     'ArrowLeft', 'ArrowRight'].includes(e.code)
  ) {
    e.preventDefault();
  }
});

addEventListener('keyup', e => {
  keys[e.code] = false;
});

// Prevent stuck movement when browser loses focus
addEventListener('blur', () => {
  for (const key in keys) {
    keys[key] = false;
  }
});

// ======================================
// 8. CAMERA CONTROL
// ======================================

let yaw = 0;
let pitch = 0.18;

let pointerLocked = false;

renderer.domElement.addEventListener('click', () => {
  renderer.domElement.requestPointerLock?.();
});

document.addEventListener('pointerlockchange', () => {
  pointerLocked =
    document.pointerLockElement === renderer.domElement;

  const toast = document.getElementById('toast');

  if (toast) {
    toast.style.opacity = pointerLocked ? '0' : '1';
  }
});

document.addEventListener('mousemove', e => {
  if (!pointerLocked) return;

  yaw -= e.movementX * 0.0022;

  pitch = THREE.MathUtils.clamp(
    pitch - e.movementY * 0.0018,
    -0.12,
    0.72
  );
});

// ======================================
// 9. THIRD PERSON CAMERA
// ======================================

const cameraTarget = new THREE.Vector3();
const cameraOffset = new THREE.Vector3();

const CAMERA_DISTANCE = 7.2;
const CAMERA_HEIGHT = 1.55;

camera.position.set(0, 5, 50);

// ======================================
// 10. GAME LOOP
// ======================================

const clock = new THREE.Clock();

function animate() {

  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.04);

  // Movement input
  const forward =
    (keys.KeyW || keys.ArrowUp ? 1 : 0) -
    (keys.KeyS || keys.ArrowDown ? 1 : 0);

  const side =
    (keys.KeyD || keys.ArrowRight ? 1 : 0) -
    (keys.KeyA || keys.ArrowLeft ? 1 : 0);

  // Action input
  const sprint = !!keys.ShiftLeft || !!keys.ShiftRight;
  const jump = !!keys.Space;
  const crouch = !!keys.ControlLeft || !!keys.KeyC;

  // Update character and animations
  player.update(
    dt,
    forward,
    side,
    yaw,
    sprint,
    jump,
    crouch
  );

  // Camera follows player
  cameraTarget.copy(player.position);

  cameraTarget.y += CAMERA_HEIGHT;

  cameraOffset.set(
    Math.sin(yaw) * Math.cos(pitch),
    Math.sin(pitch),
    Math.cos(yaw) * Math.cos(pitch)
  );

  cameraOffset.multiplyScalar(CAMERA_DISTANCE);

  const desiredPosition = cameraTarget.clone().add(cameraOffset);

  // Smooth camera movement
  const smoothness = 1 - Math.exp(-5 * dt);

  camera.position.lerp(
    desiredPosition,
    smoothness
  );

  camera.lookAt(cameraTarget);

  renderer.render(scene, camera);
}

animate();

// ======================================
// 11. RESIZE
// ======================================

addEventListener('resize', () => {

  camera.aspect = innerWidth / innerHeight;

  camera.updateProjectionMatrix();

  renderer.setSize(
    innerWidth,
    innerHeight
  );

  renderer.setPixelRatio(
    Math.min(devicePixelRatio, 1.7)
  );
});

// ======================================
// 12. LOADING SCREEN
// ======================================

setTimeout(() => {

  const loading = document.getElementById('loading');

  if (loading) {
    loading.style.opacity = '0';

    setTimeout(() => {
      loading.remove();
    }, 900);
  }

}, 900);

console.log('VICE CITY WORLD - GAME STARTED');
