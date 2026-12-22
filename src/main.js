import * as THREE from 'three';
import './style.css';
import { Game } from './game.js';
import { createInput } from './input.js';
import { createHUD } from './hud.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0e0f1e);
scene.fog = new THREE.Fog(0x0e0f1e, 18, 42);

const camera = new THREE.PerspectiveCamera(
  55,
  window.innerWidth / window.innerHeight,
  0.1,
  100,
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
// Cap pixel ratio at 2 — raw phone DPR (3x) is ~9x the shading work.
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Lighting: one directional + one ambient is enough for mobile GPUs.
const sun = new THREE.DirectionalLight(0xffffff, 2.2);
sun.position.set(6, 12, 4);
scene.add(sun);
scene.add(new THREE.AmbientLight(0x8a8ab0, 0.9));

// A soft fill light from the opposite side for nicer shading.
const fill = new THREE.DirectionalLight(0x6a7aff, 0.7);
fill.position.set(-6, 4, -6);
scene.add(fill);

const hud = createHUD();
const game = new Game(scene, hud);

const input = createInput();
input.onMove((dir) => game.requestMove(dir));
input.onRestart(() => game.restart());
hud.onNext(() => game.nextLevel());
hud.onReplay(() => game.restart());

function placeCamera() {
  const w = game.width;
  const h = game.height;
  const cx = (w - 1) / 2;
  const cz = (h - 1) / 2;
  const dist = Math.max(w, h) * 1.9;
  camera.position.set(cx, dist * 0.85, cz + dist * 0.85);
  camera.lookAt(cx, 0, cz);
}
placeCamera();

function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}
window.addEventListener('resize', onResize);

let lastTime = performance.now();

function animate(now) {
  const dt = Math.min((now - lastTime) / 1000, 1 / 20);
  lastTime = now;

  game.update(dt);
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);
