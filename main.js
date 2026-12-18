
import * as THREE from 'three';
import { buildIsland } from './world.js';
import { Player } from './player.js';

// SCENE
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bc9d4);
scene.fog = new THREE.FogExp2(0x9bc9d4, 0.0018);

// CAMERA
const camera = new THREE.PerspectiveCamera(
  65,
  window.innerWidth / window.innerHeight,
  0.1,
  1800
);

// RENDERER
const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance'
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

document.body.appendChild(renderer.domElement);

// LIGHTING
scene.add(new THREE.HemisphereLight(0xc5e9ff, 0x526044, 1.5));

const sun = new THREE.DirectionalLight(0xffe0bd, 3);
sun.position.set(-180, 260, 120);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -260;
sun.shadow.camera.right = 260;
sun.shadow.camera.top = 260;
sun.shadow.camera.bottom = -260;
scene.add(sun);

// WORLD
buildIsland(scene);

// PLAYER
const player = new Player(scene);
import { getTerrainHeight } from './world.js';
player.group.position.set(0, 0, 0);
player.group.position.set(
  0,
  getTerrainHeight(0, 0) + 0.2,
  0
);
// INPUT
const keys = {};

window.addEventListener('keydown', e => {
  keys[e.code] = true;

  if (e.code === 'Space') e.preventDefault();
});

window.addEventListener('keyup', e => {
  keys[e.code] = false;
});

window.addEventListener('blur', () => {
  for (const key in keys) keys[key] = false;
});

// MOUSE
let yaw = 0;
let pitch = 0.18;
let pointerLocked = false;

renderer.domElement.addEventListener('click', () => {
  renderer.domElement.requestPointerLock();
});

document.addEventListener('pointerlockchange', () => {
  pointerLocked =
    document.pointerLockElement === renderer.domElement;

  const toast = document.getElementById('toast');
  if (toast) toast.style.opacity = pointerLocked ? '0' : '1';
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

// CAMERA FOLLOW
const cameraTarget = new THREE.Vector3();
const cameraOffset = new THREE.Vector3();

const CAMERA_DISTANCE = 7.2;
const CAMERA_HEIGHT = 1.55;

camera.position.set(0, 5, 10);

// GAME LOOP
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.04);

  const forward =
    (keys.KeyW || keys.ArrowUp ? 1 : 0) -
    (keys.KeyS || keys.ArrowDown ? 1 : 0);

  const side =
    (keys.KeyD || keys.ArrowRight ? 1 : 0) -
    (keys.KeyA || keys.ArrowLeft ? 1 : 0);

  const sprint = !!keys.ShiftLeft || !!keys.ShiftRight;
  const jump = !!keys.Space;
  const crouch = !!keys.ControlLeft || !!keys.KeyC;

  player.update(
    dt,
    forward,
    side,
    yaw,
    sprint,
    jump,
    crouch
  );

  cameraTarget.copy(player.group.position);
  cameraTarget.y += CAMERA_HEIGHT;

  cameraOffset.set(
    Math.sin(yaw) * Math.cos(pitch),
    Math.sin(pitch),
    Math.cos(yaw) * Math.cos(pitch)
  );

  cameraOffset.multiplyScalar(CAMERA_DISTANCE);

  const desiredPosition = cameraTarget.clone().add(cameraOffset);

  camera.position.lerp(
    desiredPosition,
    1 - Math.exp(-5 * dt)
  );

  camera.lookAt(cameraTarget);

  renderer.render(scene, camera);
}

animate();

// RESIZE
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
});

// LOADING
setTimeout(() => {
  const loading = document.getElementById('loading');

  if (loading) {
    loading.style.opacity = '0';
    setTimeout(() => loading.remove(), 900);
  }
}, 900);

console.log('VICE CITY WORLD STARTED');
