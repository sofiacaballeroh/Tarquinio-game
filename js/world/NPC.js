import { Entity } from './Entity.js';

export class NPC extends Entity {
  constructor(data, spriteSheet) {
    super(data.x, data.y, 12, 10);
    this.id = data.id;
    this.name = data.name;
    this.roleLabel = data.roleLabel || 'HABITANTE';
    this.description = data.description || '';
    this.portraitId = data.portraitId || 'citizen1';
    this.spriteSheet = spriteSheet;

    this.waypoints = data.waypoints || [];
    this.waypointIndex = 0;
    this.speed = 32;
    this.waitTimer = 0;
  }

  faceTowards(other) {
    const dx = other.x - this.x;
    const dy = other.y - this.y;
    if (Math.abs(dx) > Math.abs(dy)) {
      this.dir = dx < 0 ? 2 : 3;
    } else {
      this.dir = dy < 0 ? 1 : 0;
    }
  }

  overlapsAny(nx, ny, entities) {
    for (const ent of entities) {
      if (ent === this) continue;
      if (
        nx < ent.x + ent.width &&
        nx + this.width > ent.x &&
        ny < ent.y + ent.height &&
        ny + this.height > ent.y
      ) {
        return true;
      }
    }
    return false;
  }

  update(dt, tileMap, allEntities) {
    if (this.waitTimer > 0) {
      this.waitTimer -= dt;
      this.isMoving = false;
      super.update(dt);
      return;
    }

    if (this.waypoints.length < 2) {
      this.isMoving = false;
      super.update(dt);
      return;
    }

    const target = this.waypoints[this.waypointIndex];
    const dx = target.x - this.x;
    const dy = target.y - this.y;
    const dist = Math.hypot(dx, dy);

    if (dist < 2) {
      this.waypointIndex = (this.waypointIndex + 1) % this.waypoints.length;
      this.waitTimer = 1.4;
      this.isMoving = false;
      super.update(dt);
      return;
    }

    const vx = (dx / dist) * this.speed * dt;
    const vy = (dy / dist) * this.speed * dt;

    if (Math.abs(dx) > Math.abs(dy)) {
      this.dir = dx < 0 ? 2 : 3;
    } else {
      this.dir = dy < 0 ? 1 : 0;
    }

    let moved = false;
    const nextX = this.x + vx;
    if (!tileMap.checkBoxCollision(nextX, this.y, this.width, this.height) && !this.overlapsAny(nextX, this.y, allEntities)) {
      this.x = nextX;
      moved = true;
    }

    const nextY = this.y + vy;
    if (!tileMap.checkBoxCollision(this.x, nextY, this.width, this.height) && !this.overlapsAny(this.x, nextY, allEntities)) {
      this.y = nextY;
      moved = true;
    }

    this.isMoving = moved;
    if (!moved) {
      this.waypointIndex = (this.waypointIndex + 1) % this.waypoints.length;
      this.waitTimer = 1.0;
    }

    super.update(dt);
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
