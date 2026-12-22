import * as THREE from 'three';

// The player character — a friendly glowing sphere with eyes.
// It owns its own Object3D and exposes a simple cell-based API.
export class Player {
  constructor(scene) {
    const group = new THREE.Group();

    const body = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 28, 20),
      new THREE.MeshStandardMaterial({
        color: 0x5aa9ff,
        roughness: 0.25,
        metalness: 0.35,
        emissive: 0x0d2a55,
        emissiveIntensity: 0.5,
      }),
    );
    body.position.y = 0.46;
    group.add(body);

    // Two simple eyes so the character reads as a "person".
    const eyeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.2,
    });
    const pupilMat = new THREE.MeshStandardMaterial({ color: 0x1a1a2e });
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), eyeMat);
      eye.position.set(side * 0.18, 0.52, 0.34);
      group.add(eye);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), pupilMat);
      pupil.position.set(side * 0.18, 0.5, 0.43);
      group.add(pupil);
    }

    this.mesh = group;
    this.mesh.position.y = 0;
    scene.add(this.mesh);

    this.col = 0;
    this.row = 0;
  }

  setCell(col, row) {
    this.col = col;
    this.row = row;
    this.mesh.position.x = col;
    this.mesh.position.z = row;
    this.mesh.rotation.y = 0;
  }

  // Small idle bob so the character feels alive.
  idle(time) {
    this.mesh.position.y = Math.abs(Math.sin(time * 3)) * 0.06;
  }
}
