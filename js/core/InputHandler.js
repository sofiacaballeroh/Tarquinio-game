export class InputHandler {
  constructor(containerEl) {
    this.keys = new Set();
    this.interactPressed = false;
    this.touchVector = { x: 0, y: 0 };

    this.joystickZone = document.getElementById('joystick-zone');
    this.joystickStick = document.getElementById('joystick-stick');
    this.btnInteract = document.getElementById('btn-interact');

    this.activeTouchId = null;
    this.joystickCenter = { x: 0, y: 0 };
    this.maxRadius = 34;

    this.bindEvents(containerEl);
  }

  bindEvents(containerEl) {
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      this.keys.add(e.code);

      if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') {
        if (!e.repeat) {
          this.interactPressed = true;
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    window.addEventListener('blur', () => {
      this.keys.clear();
      this.resetJoystick();
    });

    if (containerEl) {
      containerEl.addEventListener('pointerdown', () => {
        if (document.activeElement !== containerEl) {
          containerEl.focus({ preventScroll: true });
        }
      });
    }

    if (this.btnInteract) {
      this.btnInteract.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.interactPressed = true;
      });
    }

    if (this.joystickZone && this.joystickStick) {
      this.joystickZone.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const rect = this.joystickZone.getBoundingClientRect();
        this.joystickCenter = {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2
        };
        this.activeTouchId = e.pointerId;
        this.joystickZone.setPointerCapture(e.pointerId);
        this.updateJoystick(e.clientX, e.clientY);
      });

      this.joystickZone.addEventListener('pointermove', (e) => {
        if (e.pointerId !== this.activeTouchId) return;
        e.preventDefault();
        this.updateJoystick(e.clientX, e.clientY);
      });

      const endStick = (e) => {
        if (e.pointerId !== this.activeTouchId) return;
        e.preventDefault();
        this.resetJoystick();
      };

      this.joystickZone.addEventListener('pointerup', endStick);
      this.joystickZone.addEventListener('pointercancel', endStick);
    }
  }

  updateJoystick(clientX, clientY) {
    let dx = clientX - this.joystickCenter.x;
    let dy = clientY - this.joystickCenter.y;
    const dist = Math.hypot(dx, dy);

    if (dist > this.maxRadius) {
      dx = (dx / dist) * this.maxRadius;
      dy = (dy / dist) * this.maxRadius;
    }

    this.joystickStick.style.transform = `translate(${dx}px, ${dy}px)`;

    const deadzone = 7;
    if (dist < deadzone) {
      this.touchVector.x = 0;
      this.touchVector.y = 0;
    } else {
      this.touchVector.x = dx / this.maxRadius;
      this.touchVector.y = dy / this.maxRadius;
    }
  }

  resetJoystick() {
    this.activeTouchId = null;
    this.touchVector.x = 0;
    this.touchVector.y = 0;
    if (this.joystickStick) {
      this.joystickStick.style.transform = 'translate(0px, 0px)';
    }
  }

  getMovementVector() {
    let x = 0;
    let y = 0;

    if (this.keys.has('ArrowLeft') || this.keys.has('KeyA')) x -= 1;
    if (this.keys.has('ArrowRight') || this.keys.has('KeyD')) x += 1;
    if (this.keys.has('ArrowUp') || this.keys.has('KeyW')) y -= 1;
    if (this.keys.has('ArrowDown') || this.keys.has('KeyS')) y += 1;

    if (x === 0 && y === 0) {
      x = this.touchVector.x;
      y = this.touchVector.y;
    }

    const len = Math.hypot(x, y);
    if (len > 1) {
      x /= len;
      y /= len;
    }

    return { x, y };
  }

  consumeInteract() {
    const wasPressed = this.interactPressed;
    this.interactPressed = false;
    return wasPressed;
  }
}
