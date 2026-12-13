import { GameStates } from './StateManager.js';

export class DialogueSystem {
  constructor(stateManager, portraits) {
    this.stateManager = stateManager;
    this.portraits = portraits;

    this.boxEl = document.getElementById('dialogue-box');
    this.portraitCanvas = document.getElementById('dialogue-portrait');
    this.portraitCtx = this.portraitCanvas.getContext('2d');
    this.portraitCtx.imageSmoothingEnabled = false;

    this.roleEl = document.getElementById('dialogue-role');
    this.nameEl = document.getElementById('dialogue-name');
    this.descEl = document.getElementById('dialogue-desc');
    this.textEl = document.getElementById('dialogue-text');
    this.stepEl = document.getElementById('dialogue-step');
    this.nextBtn = document.getElementById('btn-next-dialogue');
    this.closeBtn = document.getElementById('btn-close-dialogue');

    this.lines = [];
    this.lineIndex = 0;
    this.charIndex = 0;
    this.charTimer = 0;
    this.onFinishCallback = null;

    this.nextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.advance();
    });

    this.closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.close();
    });

    window.addEventListener('keydown', (e) => {
      if (!this.isOpen()) return;
      if (e.code === 'Escape') {
        e.preventDefault();
        this.close();
      }
    });
  }

  isOpen() {
    return this.stateManager.is(GameStates.DIALOGUE);
  }

  open(npc, lines, onFinish = null) {
    this.lines = Array.isArray(lines) && lines.length > 0 ? lines : ['...'];
    this.lineIndex = 0;
    this.charIndex = 0;
    this.charTimer = 0;
    this.onFinishCallback = onFinish;

    this.stateManager.setState(GameStates.DIALOGUE);
    this.boxEl.classList.remove('hidden');

    this.nameEl.textContent = npc.name;
    this.roleEl.textContent = npc.roleLabel || 'HABITANTE';
    this.descEl.textContent = npc.description || '';

    const portrait = this.portraits[npc.portraitId] || this.portraits.citizen1;
    this.portraitCtx.clearRect(0, 0, this.portraitCanvas.width, this.portraitCanvas.height);
    if (portrait) {
      this.portraitCtx.drawImage(portrait, 0, 0, this.portraitCanvas.width, this.portraitCanvas.height);
    }

    this.updateLineDisplay();
  }

  updateLineDisplay() {
    const fullLine = this.lines[this.lineIndex] || '';
    this.textEl.textContent = fullLine.slice(0, this.charIndex);
    this.stepEl.textContent = `${this.lineIndex + 1}/${this.lines.length}`;
    this.nextBtn.textContent =
      this.lineIndex < this.lines.length - 1 ? 'Continuar [E]' : 'Finalizar [E]';
  }

  update(dt) {
    if (!this.isOpen()) return;
    const fullLine = this.lines[this.lineIndex] || '';
    if (this.charIndex < fullLine.length) {
      this.charTimer += dt;
      const charsPerSecond = 45;
      const advanceChars = Math.floor(this.charTimer * charsPerSecond);
      if (advanceChars > 0) {
        this.charIndex = Math.min(fullLine.length, this.charIndex + advanceChars);
        this.charTimer = 0;
        this.updateLineDisplay();
      }
    }
  }

  advance() {
    if (!this.isOpen()) return;
    const fullLine = this.lines[this.lineIndex] || '';

    if (this.charIndex < fullLine.length) {
      this.charIndex = fullLine.length;
      this.updateLineDisplay();
      return;
    }

    if (this.lineIndex < this.lines.length - 1) {
      this.lineIndex += 1;
      this.charIndex = 0;
      this.charTimer = 0;
      this.updateLineDisplay();
    } else {
      this.close();
    }
  }

  close() {
    if (!this.isOpen() && this.boxEl.classList.contains('hidden')) return;
    this.boxEl.classList.add('hidden');
    this.stateManager.setState(GameStates.EXPLORATION);
    if (typeof this.onFinishCallback === 'function') {
      const cb = this.onFinishCallback;
      this.onFinishCallback = null;
      cb();
    }
  }
}
