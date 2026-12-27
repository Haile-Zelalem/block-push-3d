import * as THREE from 'three';
import './style.css';
import { Game } from './game.js';
import { createInput } from './input.js';
import { createHUD } from './hud.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87b5e8);
scene.fog = new THREE.Fog(0x87b5e8, 60, 170);

const camera = new THREE.PerspectiveCamera(
  70,
  window.innerWidth / window.innerHeight,
  0.1,
  400,
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
// Cap pixel ratio at 2 — raw phone DPR (3x) is ~9x the shading work.
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Lighting: one directional + one ambient is enough for mobile GPUs.
const sun = new THREE.DirectionalLight(0xfff4d6, 1.6);
sun.position.set(40, 60, 30);
scene.add(sun);
scene.add(new THREE.AmbientLight(0xb0c4de, 0.7));

const hud = createHUD();
const input = createInput();
const game = new Game(scene, camera, hud);
hud.onRestart(() => game.restart());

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

  game.update(dt, input);
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);
