export class Entity {
  constructor(x, y, width, height) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.dir = 0; // 0: abajo, 1: arriba, 2: izquierda, 3: derecha
    this.animTime = 0;
    this.animFrame = 0;
    this.isMoving = false;
  }

  get sortY() {
    return this.y + this.height;
  }

  update(dt) {
    if (this.isMoving) {
      this.animTime += dt;
      if (this.animTime >= 0.16) {
        this.animTime = 0;
        this.animFrame = (this.animFrame + 1) % 3;
      }
    } else {
      this.animFrame = 0;
      this.animTime = 0;
    }
  }
}
