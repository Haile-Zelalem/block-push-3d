import * as THREE from 'three';
import { levels } from './levels.js';
import { Player } from './entities/player.js';
import { buildLevel } from './world/level.js';

const MOVE_SPEED = 7; // cells per second

// Core game logic: grid state, player/box movement, win detection.
export class Game {
  constructor(scene, hud) {
    this.scene = scene;
    this.hud = hud;
    this.player = new Player(scene);
    this.levelIndex = 0;
    this.totalLevels = levels.length;
    this.loadLevel(0);
  }

  loadLevel(index) {
    // Dispose previous level geometry.
    if (this.levelGroup) {
      this.scene.remove(this.levelGroup);
      this.levelGroup.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
    }

    this.levelIndex = index;
    const built = buildLevel(this.scene, levels[index]);
    this.levelGroup = built.group;
    this.walls = built.walls;
    this.boxes = built.boxes;
    this.targets = built.targets;
    this.width = built.width;
    this.height = built.height;

    this.player.setCell(built.playerStart.col, built.playerStart.row);
    this.moving = false;
    this.anim = null;
    this.won = false;
    this.moveQueue = [];

    this.hud.setLevel(index, this.totalLevels);
    this.hud.hideWin();
  }

  restart() {
    this.loadLevel(this.levelIndex);
  }

  nextLevel() {
    if (this.levelIndex + 1 < this.totalLevels) {
      this.loadLevel(this.levelIndex + 1);
    } else {
      // All levels done — restart from level 1.
      this.loadLevel(0);
    }
  }

  isWall(col, row) {
    if (col < 0 || row < 0 || col >= this.width || row >= this.height) return true;
    return this.walls.some((w) => Math.round(w.position.x) === col && Math.round(w.position.z) === row);
  }

  boxAt(col, row) {
    return this.boxes.find((b) => b.col === col && b.row === row) || null;
  }

  requestMove(dir) {
    if (this.won) return;
    if (this.moving) {
      this.moveQueue.push(dir);
      return;
    }
    this.tryMove(dir);
  }

  tryMove(dir) {
    const { dc, dr } = dir;
    const nc = this.player.col + dc;
    const nr = this.player.row + dr;

    if (this.isWall(nc, nr)) return;

    const box = this.boxAt(nc, nr);
    if (box) {
      const bnc = nc + dc;
      const bnr = nr + dr;
      if (this.isWall(bnc, bnr) || this.boxAt(bnc, bnr)) return;
      this.anim = {
        type: 'push',
        box,
        boxFrom: { col: nc, row: nr },
        boxTo: { col: bnc, row: bnr },
        playerFrom: { col: this.player.col, row: this.player.row },
        playerTo: { col: nc, row: nr },
        t: 0,
      };
      this.moving = true;
      return;
    }

    this.anim = {
      type: 'move',
      playerFrom: { col: this.player.col, row: this.player.row },
      playerTo: { col: nc, row: nr },
      t: 0,
    };
    this.moving = true;
  }

  update(dt) {
    this.player.idle(performance.now() / 1000);

    if (this.moving && this.anim) {
      const a = this.anim;
      a.t += dt * MOVE_SPEED;
      const k = Math.min(a.t, 1);

      const pf = a.playerFrom;
      const pt = a.playerTo;
      this.player.mesh.position.x = THREE.MathUtils.lerp(pf.col, pt.col, k);
      this.player.mesh.position.z = THREE.MathUtils.lerp(pf.row, pt.row, k);

      if (a.box) {
        const bf = a.boxFrom;
        const bt = a.boxTo;
        a.box.mesh.position.x = THREE.MathUtils.lerp(bf.col, bt.col, k);
        a.box.mesh.position.z = THREE.MathUtils.lerp(bf.row, bt.row, k);
      }

      if (k >= 1) {
        this.player.col = pt.col;
        this.player.row = pt.row;
        if (a.box) {
          a.box.col = a.boxTo.col;
          a.box.row = a.boxTo.row;
        }
        this.moving = false;
        this.anim = null;

        if (this.checkWin()) {
          this.won = true;
          const isLast = this.levelIndex === this.totalLevels - 1;
          this.hud.showWin(isLast);
        } else if (this.moveQueue.length) {
          this.tryMove(this.moveQueue.shift());
        }
      }
    }
  }

  checkWin() {
    return this.boxes.every((b) =>
      this.targets.some((t) => t.col === b.col && t.row === b.row),
    );
  }
}
