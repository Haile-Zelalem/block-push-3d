import * as THREE from 'three';
import { Player } from './entities/player.js';
import { Enemy } from './entities/enemy.js';
import { buildLevel } from './world/level.js';

export class Game {
  constructor(scene, camera, hud) {
    this.scene = scene;
    this.camera = camera;
    this.hud = hud;

    this.bounds = buildLevel(scene);
    this.player = new Player(camera, this.bounds);
    this.enemies = [];
    this.score = 0;
    this.state = 'playing'; // playing | won | lost
    this.fireCooldown = 0;
    this.raycaster = new THREE.Raycaster();
    this.spawnEnemies();
  }

  spawnEnemies() {
    const positions = [
      [-25, -25], [25, -25], [-25, 25], [25, 25],
      [0, -35], [-35, 0], [35, 0], [0, 35],
    ];
    for (const [x, z] of positions) {
      this.enemies.push(
        new Enemy(this.scene, new THREE.Vector3(x, 0, z), 1.8 + Math.random() * 1.2),
      );
    }
  }

  update(dt, input) {
    if (this.state !== 'playing') return;

    const look = input.consumeLook();
    this.player.rotate(look.dx, look.dy);
    this.player.update(dt, input.state.move);

    // Enemies chase and damage the player when close.
    for (const e of this.enemies) {
      e.update(dt, this.player.position);
      const d = this.player.position.distanceTo(e.group.position);
      if (d < 1.6) {
        this.player.takeDamage(16 * dt);
        if (this.player.health <= 0) {
          this.state = 'lost';
          this.hud.showLose();
          return;
        }
      }
    }

    // Firing.
    if (input.state.firing && this.fireCooldown <= 0) {
      this.fire();
      this.fireCooldown = 0.26;
    }
    this.fireCooldown -= dt;

    this.hud.updateHealth(this.player.health);
    this.hud.updateScore(this.score);
  }

  fire() {
    this.raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);
    const targets = this.enemies.filter((e) => e.alive).map((e) => e.group);
    if (targets.length === 0) return;
    const hits = this.raycaster.intersectObjects(targets, true);
    if (hits.length === 0) return;

    // Walk up parents to find the enemy that owns the hit mesh.
    let obj = hits[0].object;
    while (obj && !obj.userData.enemy) obj = obj.parent;
    if (!obj) return;

    const enemy = obj.userData.enemy;
    const died = enemy.takeDamage(50);
    if (died) {
      this.score++;
      this.hud.updateScore(this.score);
      if (this.score >= this.enemies.length) {
        this.state = 'won';
        this.hud.showWin();
      }
    }
  }

  restart() {
    for (const e of this.enemies) {
      if (e.alive) this.scene.remove(e.group);
    }
    this.enemies = [];
    this.score = 0;
    this.state = 'playing';
    this.fireCooldown = 0;
    this.player.health = 100;
    this.player.position.set(0, 0, 0);
    this.player.yaw = 0;
    this.player.pitch = 0;
    this.player.updateCamera();
    this.hud.reset();
    this.spawnEnemies();
  }
}
