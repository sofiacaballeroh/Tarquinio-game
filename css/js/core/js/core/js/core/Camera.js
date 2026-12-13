export class Camera {
  constructor(viewWidth, viewHeight) {
    this.x = 0;
    this.y = 0;
    this.width = viewWidth;
    this.height = viewHeight;
  }

  follow(target, mapWidth, mapHeight, dt) {
    const targetX = target.x + target.width / 2 - this.width / 2;
    const targetY = target.y + target.height / 2 - this.height / 2;

    const clampedX = Math.max(0, Math.min(targetX, Math.max(0, mapWidth - this.width)));
    const clampedY = Math.max(0, Math.min(targetY, Math.max(0, mapHeight - this.height)));

    const lerp = 1 - Math.exp(-8 * dt);
    this.x += (clampedX - this.x) * lerp;
    this.y += (clampedY - this.y) * lerp;
  }
}
