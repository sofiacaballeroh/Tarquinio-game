export class AssetLoader {
  constructor() {
    this.tiles = {};
    this.sprites = {};
    this.portraits = {};
  }

  async loadAll() {
    this.generateTiles();

    const profiles = {
      player: { tunic: '#f2eadc', stripe: '#a8322d', hair: '#3b2618', skin: '#e0ac84', role: 'Viajero' },
      citizen1: { tunic: '#c98a4b', stripe: '#6e4726', hair: '#241911', skin: '#d49b72', role: 'Ciudadano' },
      citizen2: { tunic: '#5c7a67', stripe: '#d9c8a9', hair: '#5c534c', skin: '#e3b48f', role: 'Ciudadana' },
      merchant: { tunic: '#8f3d38', stripe: '#e6b85c', hair: '#1f1814', skin: '#c98e63', role: 'Comerciante' },
      soldier: { tunic: '#9e352b', stripe: '#c9a65b', hair: '#2a1d15', skin: '#d9a179', helmet: '#c4a464', role: 'Soldado real' },
      brutus: { tunic: '#ede3d1', stripe: '#7d2e28', hair: '#2b211a', skin: '#dfb088', role: 'Personaje histórico' },
      sibyl: { tunic: '#4f3a5c', stripe: '#d9a441', hair: '#b8b2a6', skin: '#d6a582', hood: '#3d2c47', role: 'Personaje histórico' },
      collatinus: { tunic: '#d6c7ad', stripe: '#8f382e', hair: '#4a3525', skin: '#e0b28b', role: 'Personaje histórico' }
    };

    for (const [key, cfg] of Object.entries(profiles)) {
      this.sprites[key] = this.generateCharacterSheet(cfg);
      this.portraits[key] = this.generatePortrait(cfg);
    }
  }

  createOffscreenCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  generateTiles() {
    this.tiles[0] = this.makeTile((ctx) => {
      ctx.fillStyle = '#798a49';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#8d9e57';
      ctx.fillRect(2, 3, 2, 2);
      ctx.fillRect(11, 9, 2, 2);
      ctx.fillStyle = '#627337';
      ctx.fillRect(7, 12, 2, 2);
      ctx.fillRect(13, 3, 1, 2);
    });

    this.tiles[1] = this.makeTile((ctx) => {
      ctx.fillStyle = '#857768';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#b3a38f';
      ctx.fillRect(1, 1, 6, 6);
      ctx.fillRect(8, 1, 7, 5);
      ctx.fillRect(1, 8, 5, 7);
      ctx.fillRect(7, 7, 8, 8);
      ctx.fillStyle = '#c9baa5';
      ctx.fillRect(2, 2, 3, 1);
      ctx.fillRect(8, 8, 4, 1);
    });

    this.tiles[2] = this.makeTile((ctx) => {
      ctx.fillStyle = '#d9cbb3';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#ece2cf';
      ctx.fillRect(1, 1, 14, 14);
      ctx.strokeStyle = '#b8a88e';
      ctx.lineWidth = 1;
      ctx.strokeRect(0.5, 0.5, 15, 15);
      ctx.fillStyle = '#cfc0a5';
      ctx.fillRect(4, 11, 8, 2);
    });

    this.tiles[3] = this.makeTile((ctx) => {
      ctx.fillStyle = '#d6a265';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#964233';
      ctx.fillRect(0, 11, 16, 5);
      ctx.fillStyle = '#e3b882';
      ctx.fillRect(0, 0, 16, 2);
      ctx.fillStyle = '#2b2019';
      ctx.fillRect(5, 4, 6, 4);
      ctx.fillStyle = '#b88b58';
      ctx.fillRect(5, 8, 6, 1);
    });

    this.tiles[4] = this.makeTile((ctx) => {
      ctx.fillStyle = '#b04534';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#872f21';
      for (let y = 3; y < 16; y += 4) ctx.fillRect(0, y, 16, 1);
      ctx.fillStyle = '#d15c47';
      for (let x = 1; x < 16; x += 4) ctx.fillRect(x, 0, 2, 16);
    });

    this.tiles[5] = this.makeTile((ctx) => {
      ctx.fillStyle = '#dfd3be';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#a8987e';
      ctx.fillRect(2, 13, 12, 3);
      ctx.fillRect(2, 0, 12, 3);
      ctx.fillStyle = '#f5efe4';
      ctx.fillRect(4, 3, 8, 10);
      ctx.fillStyle = '#cfc2ac';
      ctx.fillRect(6, 3, 1, 10);
      ctx.fillRect(9, 3, 1, 10);
    });

    this.tiles[6] = this.makeTile((ctx) => {
      ctx.fillStyle = '#8f8273';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#694123';
      ctx.fillRect(1, 9, 14, 6);
      ctx.fillStyle = '#d96b27';
      ctx.fillRect(3, 8, 3, 2);
      ctx.fillStyle = '#a33229';
      ctx.fillRect(8, 7, 3, 3);
      ctx.fillStyle = '#e6b85c';
      ctx.fillRect(0, 0, 16, 6);
      ctx.fillStyle = '#b84a39';
      ctx.fillRect(0, 0, 4, 6);
      ctx.fillRect(8, 0, 4, 6);
    });

    this.tiles[7] = this.makeTile((ctx) => {
      ctx.fillStyle = '#798a49';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = 'rgba(0,0,0,0.24)';
      ctx.fillRect(3, 13, 10, 2);
      ctx.fillStyle = '#573720';
      ctx.fillRect(6, 10, 4, 4);
      ctx.fillStyle = '#3f572b';
      ctx.fillRect(3, 2, 10, 9);
      ctx.fillStyle = '#59753e';
      ctx.fillRect(4, 1, 8, 7);
    });

    this.tiles[8] = this.makeTile((ctx) => {
      ctx.fillStyle = '#dfd3be';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#8a7c6b';
      ctx.fillRect(1, 2, 14, 12);
      ctx.fillStyle = '#438399';
      ctx.fillRect(3, 4, 10, 8);
      ctx.fillStyle = '#7fc6de';
      ctx.fillRect(5, 6, 5, 2);
    });

    this.tiles[9] = this.makeTile((ctx) => {
      ctx.fillStyle = '#8f8273';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#b85335';
      ctx.fillRect(5, 9, 6, 6);
      ctx.fillStyle = '#496931';
      ctx.fillRect(3, 4, 10, 6);
      ctx.fillStyle = '#de5b4b';
      ctx.fillRect(5, 5, 2, 2);
      ctx.fillRect(9, 6, 2, 2);
    });

    this.tiles[10] = this.makeTile((ctx) => {
      ctx.fillStyle = '#c99b63';
      ctx.fillRect(0, 0, 16, 16);
      ctx.strokeStyle = '#7d2e28';
      ctx.lineWidth = 1;
      ctx.strokeRect(2.5, 2.5, 11, 11);
      ctx.fillStyle = '#e6b85c';
      ctx.fillRect(7, 7, 2, 2);
    });

    this.tiles[11] = this.makeTile((ctx) => {
      ctx.fillStyle = '#9e8e76';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#c7b599';
      ctx.fillRect(2, 3, 12, 5);
      ctx.fillStyle = '#b09d80';
      ctx.fillRect(1, 9, 6, 5);
      ctx.fillRect(8, 9, 7, 5);
    });

    this.tiles[12] = this.makeTile((ctx) => {
      ctx.fillStyle = '#8f8273';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#5e5246';
      ctx.fillRect(6, 9, 4, 6);
      ctx.fillStyle = '#e6b85c';
      ctx.fillRect(5, 7, 6, 2);
      ctx.fillStyle = '#f28c28';
      ctx.fillRect(6, 3, 4, 4);
      ctx.fillStyle = '#ffe17d';
      ctx.fillRect(7, 4, 2, 2);
    });

    this.tiles[13] = this.makeTile((ctx) => {
      ctx.fillStyle = '#8f8273';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#b5a68e';
      ctx.fillRect(4, 5, 8, 9);
      ctx.fillStyle = '#d9cbb3';
      ctx.fillRect(3, 3, 10, 3);
    });
  }

  makeTile(drawFn) {
    const c = this.createOffscreenCanvas(16, 16);
    drawFn(c.getContext('2d'));
    return c;
  }

  generateCharacterSheet(palette) {
    const frameW = 16;
    const frameH = 20;
    const sheet = this.createOffscreenCanvas(frameW * 3, frameH * 4);
    const ctx = sheet.getContext('2d');

    for (let dir = 0; dir < 4; dir++) {
      for (let frame = 0; frame < 3; frame++) {
        const ox = frame * frameW;
        const oy = dir * frameH;
        const bob = frame === 1 ? -1 : 0;

        ctx.fillStyle = 'rgba(0, 0, 0, 0.30)';
        ctx.fillRect(ox + 4, oy + 17, 8, 2);

        ctx.fillStyle = palette.skin;
        if (frame === 0) {
          ctx.fillRect(ox + 5, oy + 15, 2, 3);
          ctx.fillRect(ox + 9, oy + 15, 2, 3);
        } else if (frame === 1) {
          ctx.fillRect(ox + 5, oy + 14, 2, 3);
          ctx.fillRect(ox + 9, oy + 16, 2, 2);
        } else {
          ctx.fillRect(ox + 5, oy + 16, 2, 2);
          ctx.fillRect(ox + 9, oy + 14, 2, 3);
        }

        ctx.fillStyle = palette.tunic;
        ctx.fillRect(ox + 4, oy + 8 + bob, 8, 7);
        ctx.fillStyle = palette.stripe;
        ctx.fillRect(ox + 5, oy + 8 + bob, 2, 7);

        if (palette.hood && dir !== 1) {
          ctx.fillStyle = palette.hood;
          ctx.fillRect(ox + 4, oy + 2 + bob, 8, 6);
        }

        ctx.fillStyle = palette.skin;
        ctx.fillRect(ox + 5, oy + 3 + bob, 6, 5);
        ctx.fillStyle = palette.hair;
        ctx.fillRect(ox + 5, oy + 2 + bob, 6, 2);
        if (dir === 1) ctx.fillRect(ox + 5, oy + 3 + bob, 6, 4);

        if (palette.helmet) {
          ctx.fillStyle = palette.helmet;
          ctx.fillRect(ox + 4, oy + 1 + bob, 8, 3);
          ctx.fillStyle = '#b83b2d';
          ctx.fillRect(ox + 7, oy + bob, 2, 2);
        }

        ctx.fillStyle = '#1c1613';
        if (dir === 0) {
          ctx.fillRect(ox + 6, oy + 5 + bob, 1, 1);
          ctx.fillRect(ox + 9, oy + 5 + bob, 1, 1);
        } else if (dir === 2) {
          ctx.fillRect(ox + 5, oy + 5 + bob, 1, 1);
        } else if (dir === 3) {
          ctx.fillRect(ox + 10, oy + 5 + bob, 1, 1);
        }
      }
    }
    return sheet;
  }

  generatePortrait(palette) {
    const c = this.createOffscreenCanvas(16, 16);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#38291f';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = palette.tunic;
    ctx.fillRect(3, 11, 10, 5);
    ctx.fillStyle = palette.stripe;
    ctx.fillRect(5, 11, 2, 5);
    if (palette.hood) {
      ctx.fillStyle = palette.hood;
      ctx.fillRect(3, 2, 10, 11);
    }
    ctx.fillStyle = palette.skin;
    ctx.fillRect(5, 4, 6, 7);
    ctx.fillStyle = palette.hair;
    ctx.fillRect(5, 3, 6, 2);
    ctx.fillRect(4, 4, 1, 4);
    ctx.fillRect(11, 4, 1, 4);
    if (palette.helmet) {
      ctx.fillStyle = palette.helmet;
      ctx.fillRect(4, 2, 8, 3);
      ctx.fillStyle = '#b83b2d';
      ctx.fillRect(7, 0, 2, 2);
    }
    ctx.fillStyle = '#1c1613';
    ctx.fillRect(6, 6, 1, 2);
    ctx.fillRect(9, 6, 1, 2);
    return c;
  }
}
