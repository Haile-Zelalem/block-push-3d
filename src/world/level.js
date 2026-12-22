import * as THREE from 'three';

const WALL_COLOR = 0x3a3f5c;
const WALL_EDGE = 0x565d82;
const BOX_COLOR = 0xffb02e;
const BOX_EDGE = 0x8a5a10;
const TARGET_COLOR = 0x35e0a0;
const FLOOR_COLOR = 0x1c1f33;
const FLOOR_TILE = 0x262a45;

// Builds the static + dynamic geometry for one level from its string grid.
// Returns everything the game needs to run the level.
export function buildLevel(scene, grid) {
  const height = grid.length;
  const width = grid[0].length;

  const group = new THREE.Group();
  scene.add(group);

  // Ground plane.
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(width + 6, height + 6),
    new THREE.MeshStandardMaterial({ color: FLOOR_COLOR, roughness: 0.9 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.set((width - 1) / 2, -0.02, (height - 1) / 2);
  group.add(ground);

  // Subtle floor tiles.
  const tileMat = new THREE.MeshStandardMaterial({ color: FLOOR_TILE, roughness: 0.9 });
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      const ch = grid[r][c];
      if (ch === ' ' || ch === '.' || ch === '$' || ch === '@') {
        const tile = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.92), tileMat);
        tile.rotation.x = -Math.PI / 2;
        tile.position.set(c, 0.001, r);
        group.add(tile);
      }
    }
  }

  const wallMat = new THREE.MeshStandardMaterial({
    color: WALL_COLOR,
    roughness: 0.6,
    metalness: 0.1,
  });
  const wallEdgeMat = new THREE.MeshStandardMaterial({ color: WALL_EDGE, roughness: 0.5 });

  const walls = [];
  const boxes = [];
  const targets = [];
  let playerStart = { col: 0, row: 0 };

  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      const ch = grid[r][c];
      if (ch === '#') {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(1, 1.1, 1), wallMat);
        wall.position.set(c, 0.55, r);
        group.add(wall);
        // Thin bright top edge for readability.
        const edge = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.08, 1.02), wallEdgeMat);
        edge.position.set(c, 1.1, r);
        group.add(edge);
        walls.push(wall);
      } else if (ch === '.') {
        targets.push(createTarget(group, c, r));
      } else if (ch === '$') {
        boxes.push(createBox(group, c, r));
      } else if (ch === '@') {
        playerStart = { col: c, row: r };
      }
    }
  }

  return { group, walls, boxes, targets, playerStart, width, height };
}

function createTarget(group, c, r) {
  const pad = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.4, 0.08, 24),
    new THREE.MeshStandardMaterial({
      color: TARGET_COLOR,
      roughness: 0.3,
      metalness: 0.2,
      emissive: 0x0f6b4c,
      emissiveIntensity: 0.8,
    }),
  );
  pad.position.set(c, 0.04, r);
  group.add(pad);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.3, 0.05, 10, 28),
    new THREE.MeshStandardMaterial({
      color: 0x7dffd0,
      emissive: 0x0f6b4c,
      emissiveIntensity: 1.2,
    }),
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.set(c, 0.1, r);
  group.add(ring);

  return { col: c, row: r, mesh: pad, ring };
}

function createBox(group, c, r) {
  const box = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 0.8, 0.8),
    new THREE.MeshStandardMaterial({
      color: BOX_COLOR,
      roughness: 0.35,
      metalness: 0.25,
      emissive: 0x4a2f00,
      emissiveIntensity: 0.3,
    }),
  );
  box.position.set(c, 0.4, r);
  group.add(box);

  const edge = new THREE.Mesh(
    new THREE.BoxGeometry(0.84, 0.06, 0.84),
    new THREE.MeshStandardMaterial({ color: BOX_EDGE, roughness: 0.5 }),
  );
  edge.position.set(c, 0.8, r);
  group.add(edge);

  return { col: c, row: r, mesh: box };
}
