import * as THREE from 'three';

// First-person controller. Moves the camera on the ground plane and
// rotates it via yaw/pitch. Movement input is the joystick vector.
export class Player {
  constructor(camera, bounds) {
    this.camera = camera;
    this.bounds = bounds; // { minX, maxX, minZ, maxZ }
    this.position = new THREE.Vector3(0, 0, 0);
    this.yaw = 0;
    this.pitch = 0;
    this.speed = 8;
    this.eyeHeight = 1.7;
    this.health = 100;
    this.updateCamera();
  }

  // dx/dy are pixel deltas from the look zone.
  rotate(dx, dy) {
    this.yaw -= dx * 0.0032;
    this.pitch -= dy * 0.0032;
    this.pitch = Math.max(-1.45, Math.min(1.45, this.pitch));
    this.updateCamera();
  }

  update(dt, move) {
    // Forward is -Z when yaw = 0; rotate by yaw.
    const forward = new THREE.Vector3(
      -Math.sin(this.yaw),
      0,
      -Math.cos(this.yaw),
    );
    const right = new THREE.Vector3(
      Math.cos(this.yaw),
      0,
      -Math.sin(this.yaw),
    );
    const vel = new THREE.Vector3();
    vel.addScaledVector(forward, -move.z);
    vel.addScaledVector(right, move.x);
    if (vel.lengthSq() > 0) {
      vel.normalize().multiplyScalar(this.speed * dt);
    }
    this.position.add(vel);
    // Clamp to world bounds.
    this.position.x = Math.max(this.bounds.minX, Math.min(this.bounds.maxX, this.position.x));
    this.position.z = Math.max(this.bounds.minZ, Math.min(this.bounds.maxZ, this.position.z));
    this.updateCamera();
  }

  updateCamera() {
    this.camera.position.copy(this.position);
    this.camera.position.y += this.eyeHeight;
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;
  }

  takeDamage(n) {
    this.health = Math.max(0, this.health - n);
  }
}
