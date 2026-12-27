import * as THREE from 'three';

// A simple enemy: a red "soldier" made of a box body + sphere head.
// It walks toward the player and can be killed by shooting it.
export class Enemy {
  constructor(scene, position, speed = 2) {
    this.scene = scene;
    this.speed = speed;
    this.health = 100;
    this.alive = true;

    this.group = new THREE.Group();

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 1.4, 0.6),
      new THREE.MeshStandardMaterial({ color: 0xd33f3f, roughness: 0.6 }),
    );
    body.position.y = 0.7;
    this.group.add(body);

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xe8a06a, roughness: 0.7 }),
    );
    head.position.y = 1.78;
    this.group.add(head);

    // Legs, for a bit more character.
    const legMat = new THREE.MeshStandardMaterial({ color: 0x2b2b3a });
    for (const side of [-0.22, 0.22]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.7, 0.22), legMat);
      leg.position.set(side, 0.35, 0);
      this.group.add(leg);
    }

    this.group.position.copy(position);
    // Store a back-reference so the game can find the Enemy from a hit mesh.
    this.group.userData.enemy = this;
    scene.add(this.group);
  }

  update(dt, playerPos) {
    if (!this.alive) return;
    const dir = new THREE.Vector3().subVectors(playerPos, this.group.position);
    dir.y = 0;
    const dist = dir.length();
    if (dist > 0.01) {
      dir.normalize();
      this.group.position.addScaledVector(dir, this.speed * dt);
    }
    // Face the player.
    this.group.rotation.y = Math.atan2(dir.x, dir.z);
  }

  // Returns true if the enemy died from this hit.
  takeDamage(n) {
    this.health -= n;
    if (this.health <= 0) {
      this.alive = false;
      this.scene.remove(this.group);
      return true;
    }
    return false;
  }
}
