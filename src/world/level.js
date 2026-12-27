import * as THREE from 'three';

// Builds the static world: ground, buildings (cover), trees, and distant
// mountains. Returns the playable bounds for the player.
export function buildLevel(scene) {
  const bounds = { minX: -40, maxX: 40, minZ: -40, maxZ: 40 };

  // ---- Ground with a subtle grid texture ----
  const groundTex = makeGroundTexture();
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(220, 220),
    new THREE.MeshStandardMaterial({ map: groundTex, roughness: 1 }),
  );
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  // ---- Buildings (cover) ----
  const buildingMat = new THREE.MeshStandardMaterial({ color: 0x7a8aa8, roughness: 0.9 });
  const buildings = [
    [-18, -14, 8, 6, 6],
    [14, -20, 7, 5, 8],
    [-22, 16, 6, 7, 6],
    [20, 12, 9, 6, 5],
    [0, -28, 6, 6, 6],
    [28, -4, 5, 8, 5],
    [-30, 2, 6, 6, 6],
    [6, 22, 8, 5, 7],
    [-8, 8, 5, 5, 5],
    [34, 26, 6, 6, 6],
  ];
  for (const [x, z, w, h, d] of buildings) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), buildingMat);
    b.position.set(x, h / 2, z);
    scene.add(b);
  }

  // ---- Trees ----
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4a2f, roughness: 1 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2f7a3a, roughness: 0.9 });
  const trees = [
    [-10, -10], [10, 10], [-24, -6], [24, -26],
    [-6, 30], [34, 18], [-34, -30], [16, -34],
    [-28, -22], [8, -8], [-14, 26], [30, -16],
  ];
  for (const [x, z] of trees) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 1.5, 8), trunkMat);
    trunk.position.set(x, 0.75, z);
    scene.add(trunk);
    const leaves = new THREE.Mesh(new THREE.ConeGeometry(1.6, 3.5, 8), leafMat);
    leaves.position.set(x, 3.2, z);
    scene.add(leaves);
  }

  // ---- Distant mountains ----
  const mountainMat = new THREE.MeshStandardMaterial({ color: 0x4a5568, flatShading: true });
  for (let i = 0; i < 14; i++) {
    const angle = (i / 14) * Math.PI * 2;
    const r = 100;
    const m = new THREE.Mesh(
      new THREE.ConeGeometry(12 + (i % 3) * 5, 26 + (i % 4) * 9, 6),
      mountainMat,
    );
    m.position.set(Math.cos(angle) * r, 13, Math.sin(angle) * r);
    m.rotation.y = (i * 1.7) % Math.PI;
    scene.add(m);
  }

  return bounds;
}

function makeGroundTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#3a5a3a';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#4a6a4a';
  ctx.lineWidth = 5;
  for (let i = 0; i <= 256; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(24, 24);
  return tex;
}
