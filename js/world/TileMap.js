export class TileMap {
  constructor(mapData, tileset) {
    this.id = mapData.id;
    this.name = mapData.name;
    this.timeOfDay = mapData.timeOfDay || 'Mañana';
    this.ambientOverlay = mapData.ambientOverlay || 'rgba(255, 220, 150, 0.06)';
    this.tileSize = 16;
    this.cols = mapData.cols;
    this.rows = mapData.rows;
    this.groundLayer = mapData.ground;
    this.objectLayer = mapData.objects;
    this.solidTiles = new Set(mapData.solidTiles);
    this.tileset = tileset;
  }

  get pixelWidth() {
    return this.cols * this.tileSize;
  }

  get pixelHeight() {
    return this.rows * this.tileSize;
  }

  isSolidAtPixel(px, py) {
    const col = Math.floor(px / this.tileSize);
    const row = Math.floor(py / this.tileSize);

    if (col < 0 || row < 0 || col >= this.cols || row >= this.rows) {
      return true;
    }

    const idx = row * this.cols + col;
    const groundId = this.groundLayer[idx];
    const objId = this.objectLayer[idx];

    return this.solidTiles.has(groundId) || (objId !== -1 && this.solidTiles.has(objId));
  }

  checkBoxCollision(x, y, width, height) {
    return (
      this.isSolidAtPixel(x, y) ||
      this.isSolidAtPixel(x + width - 1, y) ||
      this.isSolidAtPixel(x, y + height - 1) ||
      this.isSolidAtPixel(x + width - 1, y + height - 1)
    );
  }

  draw(ctx, camera) {
    const startCol = Math.max(0, Math.floor(camera.x / this.tileSize));
    const endCol = Math.min(this.cols - 1, Math.ceil((camera.x + camera.width) / this.tileSize));
    const startRow = Math.max(0, Math.floor(camera.y / this.tileSize));
    const endRow = Math.min(this.rows - 1, Math.ceil((camera.y + camera.height) / this.tileSize));

    for (let r = startRow; r <= endRow; r++) {
      for (let c = startCol; c <= endCol; c++) {
        const idx = r * this.cols + c;
        const drawX = Math.floor(c * this.tileSize - camera.x);
        const drawY = Math.floor(r * this.tileSize - camera.y);

        const groundTile = this.tileset[this.groundLayer[idx]];
        if (groundTile) {
          ctx.drawImage(groundTile, drawX, drawY);
        }

        const objId = this.objectLayer[idx];
        if (objId !== -1 && this.tileset[objId]) {
          ctx.drawImage(this.tileset[objId], drawX, drawY);
        }
      }
    }
  }

  drawAtmosphere(ctx, camera) {
    ctx.fillStyle = this.ambientOverlay;
    ctx.fillRect(0, 0, camera.width, camera.height);

    const startCol = Math.max(0, Math.floor(camera.x / this.tileSize));
    const endCol = Math.min(this.cols - 1, Math.ceil((camera.x + camera.width) / this.tileSize));
    const startRow = Math.max(0, Math.floor(camera.y / this.tileSize));
    const endRow = Math.min(this.rows - 1, Math.ceil((camera.y + camera.height) / this.tileSize));

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let r = startRow; r <= endRow; r++) {
      for (let c = startCol; c <= endCol; c++) {
        const idx = r * this.cols + c;
        if (this.objectLayer[idx] === 12) {
          const cx = Math.floor(c * this.tileSize + 8 - camera.x);
          const cy = Math.floor(r * this.tileSize + 6 - camera.y);
          const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 28);
          grad.addColorStop(0, 'rgba(245, 166, 66, 0.28)');
          grad.addColorStop(1, 'rgba(245, 166, 66, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, 28, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.restore();
  }
}
