import { Entity } from './Entity.js';

export class Player extends Entity {
  constructor(x, y, spriteSheet) {
    super(x, y, 12, 10);
    this.spriteSheet = spriteSheet;
    this.speed = 68;
  }

  collidesWithNPC(nx, ny, npcs) {
    for (const npc of npcs) {
      if (
        nx < npc.x + npc.width &&
        nx + this.width > npc.x &&
        ny < npc.y + npc.height &&
        ny + this.height > npc.y
      ) {
        return true;
      }
    }
    return false;
  }

  update(dt, input, tileMap, npcs) {
    const vec = input.getMovementVector();
    this.isMoving = Math.hypot(vec.x, vec.y) > 0.05;

    if (this.isMoving) {
      if (Math.abs(vec.x) > Math.abs(vec.y)) {
        this.dir = vec.x < 0 ? 2 : 3;
      } else {
        this.dir = vec.y < 0 ? 1 : 0;
      }

      const stepX = vec.x * this.speed * dt;
      const nextX = this.x + stepX;
      if (!tileMap.checkBoxCollision(nextX, this.y, this.width, this.height) && !this.collidesWithNPC(nextX, this.y, npcs)) {
        this.x = nextX;
      }

      const stepY = vec.y * this.speed * dt;
      const nextY = this.y + stepY;
      if (!tileMap.checkBoxCollision(this.x, nextY, this.width, this.height) && !this.collidesWithNPC(this.x, nextY, npcs)) {
        this.y = nextY;
      }
    }

    super.update(dt);
  }

  getInteractionTarget(npcs) {
    const px = this.x + this.width / 2;
    const py = this.y + this.height / 2;

    let closest = null;
    let minDist = 24;

    for (const npc of npcs) {
      const nx = npc.x + npc.width / 2;
      const ny = npc.y + npc.height / 2;
      const d = Math.hypot(px - nx, py - ny);
      if (d < minDist) {
        minDist = d;
        closest = npc;
      }
    }

    return closest;
  }

  draw(ctx, camera) {
    if (!this.spriteSheet) return;
    const frameW = 16;
    const frameH = 20;
    const sx = this.animFrame * frameW;
    const sy = this.dir * frameH;
    const dx = Math.floor(this.x - 2 - camera.x);
    const dy = Math.floor(this.y - 10 - camera.y);
    ctx.drawImage(this.spriteSheet, sx, sy, frameW, frameH, dx, dy, frameW, frameH);
  }
}
