import { AssetLoader } from './core/AssetLoader.js';
import { InputHandler } from './core/InputHandler.js';
import { Camera } from './core/Camera.js';
import { SaveSystem } from './core/SaveSystem.js';
import { AudioSystem } from './core/AudioSystem.js';
import { StateManager, GameStates } from './systems/StateManager.js';
import { DialogueSystem } from './systems/DialogueSystem.js';
import { QuestSystem, CHAPTERS_DATA, getAllBadges } from './systems/QuestSystem.js';
import { MinigameManager } from './systems/MinigameManager.js';
import { TileMap } from './world/TileMap.js';
import { Player } from './world/Player.js';
import { NPC } from './world/NPC.js';
import { CHAPTER_MAPS } from './data/maps.js';
import { NPC_CONVERSATIONS } from './data/dialogues.js';
import { CODEX_ENTRIES } from './data/codex.js';

const RELIC_LABELS = {
  relic_curul: 'Silla Curul',
  relic_senado: 'Tablilla del Senado',
  relic_balanza: 'Balanza de Bronce',
  relic_augur: 'Báculo de Augur'
};

const WITNESS_LABELS = {
  merchant_npc: 'Testimonio comercial (Marco Aurelio)',
  craftsman_npc: 'Testimonio de obra (Tito Flavio)',
  collatinus_npc: 'Testimonio aristocrático (Colatino)'
};

class Game {
  constructor() {
    this.container = document.getElementById('game-container');
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;

    this.titleScreenEl = document.getElementById('title-screen');
    this.btnNewGame = document.getElementById('btn-new-game');
    this.btnContinueGame = document.getElementById('btn-continue-game');
    this.btnMenuChapters = document.getElementById('btn-menu-chapters');
    this.btnMenuInfo = document.getElementById('btn-menu-info');
    this.btnMenuCredits = document.getElementById('btn-menu-credits');
    this.btnTitleAudio = document.getElementById('btn-title-audio');
    this.titleAudioLabel = document.getElementById('title-audio-label');

    this.hudOverlayEl = document.getElementById('hud-overlay');
    this.objectiveBarEl = document.getElementById('objective-bar');
    this.locationNameEl = document.getElementById('location-name');
    this.progressTextEl = document.getElementById('progress-text');
    this.objectiveTextEl = document.getElementById('objective-text');
    this.btnHudInventory = document.getElementById('btn-hud-inventory');
    this.btnHudQuests = document.getElementById('btn-hud-quests');
    this.btnHudAudio = document.getElementById('btn-hud-audio');
    this.hudAudioLabel = document.getElementById('hud-audio-label');
    this.btnHudPause = document.getElementById('btn-hud-pause');
    this.toastEl = document.getElementById('interaction-toast');

    this.chaptersModalEl = document.getElementById('chapters-modal');
    this.chaptersGridEl = document.getElementById('chapters-grid');
    this.btnCloseChapters = document.getElementById('btn-close-chapters');

    this.inventoryModalEl = document.getElementById('inventory-modal');
    this.inventoryContentEl = document.getElementById('inventory-content');
    this.btnCloseInventory = document.getElementById('btn-close-inventory');

    this.questsModalEl = document.getElementById('quests-modal');
    this.questsContentEl = document.getElementById('quests-content');
    this.btnCloseQuests = document.getElementById('btn-close-quests');

    this.pauseModalEl = document.getElementById('pause-modal');
    this.btnClosePause = document.getElementById('btn-close-pause');
    this.btnResumeGame = document.getElementById('btn-resume-game');
    this.btnPauseSave = document.getElementById('btn-pause-save');
    this.btnPauseChapters = document.getElementById('btn-pause-chapters');
    this.btnPauseInfo = document.getElementById('btn-pause-info');
    this.btnPauseReset = document.getElementById('btn-pause-reset');
    this.btnPauseTitle = document.getElementById('btn-pause-title');

    this.infoModalEl = document.getElementById('info-modal');
    this.infoContentEl = document.getElementById('info-content');
    this.btnCloseInfo = document.getElementById('btn-close-info');

    this.creditsModalEl = document.getElementById('credits-modal');
    this.btnCloseCredits = document.getElementById('btn-close-credits');

    this.endingModalEl = document.getElementById('ending-modal');
    this.endingContentEl = document.getElementById('ending-content');
    this.btnCloseEnding = document.getElementById('btn-close-ending');

    const saved = SaveSystem.load();
    const audioEnabled = SaveSystem.loadAudioEnabled();

    this.audio = new AudioSystem(audioEnabled);
    this.assets = new AssetLoader();
    this.input = new InputHandler(this.container);
    this.camera = new Camera(this.canvas.width, this.canvas.height);
    this.state = new StateManager(GameStates.TITLE);
    this.quests = new QuestSystem(saved);
    this.dialogue = null;
    this.minigames = new MinigameManager(
      this.state,
      this.quests,
      () => this.persist(),
      this.audio,
      (chNum) => {
        if (chNum === 8) this.openEndingScreen();
      }
    );

    this.activeMapData = null;
    this.tileMap = null;
    this.player = null;
    this.npcs = [];
    this.relics = [];
    this.inspectables = [];
    this.lastTime = 0;
    this.toastTimeout = null;
    this.returnToPauseAfterSubmodal = false;

    this.renderPixelIcons();
    this.updateAudioLabels();
    this.bindUIEvents();
    this.refreshHUD();
    this.updateContinueButton();
  }

  toggleAudio() {
    const next = !this.audio.enabled;
    this.audio.setEnabled(next);
    SaveSystem.saveAudioEnabled(next);
    this.updateAudioLabels();
    if (next) {
      this.syncSoundscapeForCurrentContext();
      this.audio.playInteract('advance');
    }
  }

  updateAudioLabels() {
    const on = this.audio.enabled;
    if (this.titleAudioLabel) {
      this.titleAudioLabel.textContent = on ? 'Sonido: Activado' : 'Sonido: Desactivado';
    }
    if (this.hudAudioLabel) {
      this.hudAudioLabel.textContent = on ? 'Audio: ON' : 'Audio: OFF';
    }
  }

  syncSoundscapeForCurrentContext() {
    if (!this.audio.enabled) return;

    if (this.state.is(GameStates.TITLE)) {
      this.audio.setMusicMood('title');
      this.audio.setStreetAmbience(false);
      return;
    }

    const ch = this.quests.currentChapter;
    const isStreetOrMarket = [1, 3, 4, 5].includes(ch);
    const isBusyMarket = [1, 3].includes(ch);
    this.audio.setStreetAmbience(this.state.is(GameStates.EXPLORATION) && isStreetOrMarket, isBusyMarket);

    if (ch === 8) {
      this.audio.setMusicMood('republic');
    } else if ([2, 6, 7].includes(ch)) {
      this.audio.setMusicMood('dramatic');
    } else {
      this.audio.setMusicMood('roman_calm');
    }
  }

  renderPixelIcons() {
    const emblem = document.getElementById('title-emblem');
    if (emblem) {
      const ctx = emblem.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = '#e6b85c';
      ctx.fillRect(6, 6, 20, 22);
      ctx.fillStyle = '#b54635';
      ctx.fillRect(9, 9, 14, 16);
      ctx.fillStyle = '#f4ebd9';
      ctx.fillRect(14, 4, 4, 4);
      ctx.fillRect(12, 12, 8, 2);
      ctx.fillRect(15, 12, 2, 11);
    }

    document.querySelectorAll('canvas[data-icon]').forEach((c) => {
      const ctx = c.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, c.width, c.height);
      const type = c.dataset.icon;

      if (type === 'sword') {
        ctx.fillStyle = '#f4ebd9';
        ctx.fillRect(8, 2, 2, 6);
        ctx.fillStyle = '#e6b85c';
        ctx.fillRect(6, 7, 6, 2);
        ctx.fillStyle = '#b54635';
        ctx.fillRect(8, 9, 2, 2);
      } else if (type === 'scroll') {
        ctx.fillStyle = '#f4ebd9';
        ctx.fillRect(3, 2, 6, 8);
        ctx.fillStyle = '#e6b85c';
        ctx.fillRect(2, 2, 8, 2);
        ctx.fillRect(2, 8, 8, 2);
      } else if (type === 'map') {
        ctx.fillStyle = '#8d9e57';
        ctx.fillRect(2, 2, 8, 8);
        ctx.fillStyle = '#e6b85c';
        ctx.fillRect(4, 4, 4, 4);
      } else if (type === 'book') {
        ctx.fillStyle = '#b54635';
        ctx.fillRect(2, 2, 8, 8);
        ctx.fillStyle = '#f4ebd9';
        ctx.fillRect(4, 3, 4, 6);
      } else if (type === 'laurel') {
        ctx.fillStyle = '#e6b85c';
        ctx.fillRect(3, 3, 2, 6);
        ctx.fillRect(7, 3, 2, 6);
        ctx.fillRect(4, 9, 4, 2);
      } else if (type === 'bag') {
        ctx.fillStyle = '#c98a4b';
        ctx.fillRect(3, 4, 6, 6);
        ctx.fillStyle = '#e6b85c';
        ctx.fillRect(4, 2, 4, 2);
      } else if (type === 'pause') {
        ctx.fillStyle = '#e6b85c';
        ctx.fillRect(3, 2, 2, 8);
        ctx.fillRect(7, 2, 2, 8);
      }
    });
  }

  updateContinueButton() {
    const saved = SaveSystem.load();
    this.btnContinueGame.disabled = !saved;
  }

  bindUIEvents() {
    this.btnTitleAudio.addEventListener('click', () => this.toggleAudio());
    this.btnHudAudio.addEventListener('click', () => this.toggleAudio());

    this.btnNewGame.addEventListener('click', () => this.startNewGame());
    this.btnContinueGame.addEventListener('click', () => this.continueSavedGame());
    this.btnMenuChapters.addEventListener('click', () => this.openChaptersMenu(false));
    this.btnMenuInfo.addEventListener('click', () => this.openInfoModal(false));
    this.btnMenuCredits.addEventListener('click', () => {
      this.creditsModalEl.classList.remove('hidden');
    });

    this.btnCloseCredits.addEventListener('click', () => {
      this.creditsModalEl.classList.add('hidden');
    });

    this.btnCloseEnding.addEventListener('click', () => {
      this.endingModalEl.classList.add('hidden');
      this.state.setState(GameStates.EXPLORATION);
      this.syncSoundscapeForCurrentContext();
    });

    this.btnHudInventory.addEventListener('click', () => this.openInventory());
    this.btnHudQuests.addEventListener('click', () => this.openQuestsModal());
    this.btnHudPause.addEventListener('click', () => this.openPauseMenu());

    this.btnCloseChapters.addEventListener('click', () => {
      this.chaptersModalEl.classList.add('hidden');
      if (this.returnToPauseAfterSubmodal) {
        this.returnToPauseAfterSubmodal = false;
        this.pauseModalEl.classList.remove('hidden');
      } else if (this.titleScreenEl.classList.contains('hidden')) {
        this.state.setState(GameStates.EXPLORATION);
        this.syncSoundscapeForCurrentContext();
      }
    });

    this.btnCloseInventory.addEventListener('click', () => {
      this.inventoryModalEl.classList.add('hidden');
      this.state.setState(GameStates.EXPLORATION);
      this.syncSoundscapeForCurrentContext();
    });

    this.btnCloseQuests.addEventListener('click', () => {
      this.questsModalEl.classList.add('hidden');
      this.state.setState(GameStates.EXPLORATION);
      this.syncSoundscapeForCurrentContext();
    });

    this.btnCloseInfo.addEventListener('click', () => {
      this.infoModalEl.classList.add('hidden');
      if (this.returnToPauseAfterSubmodal) {
        this.returnToPauseAfterSubmodal = false;
        this.pauseModalEl.classList.remove('hidden');
      } else if (this.titleScreenEl.classList.contains('hidden')) {
        this.state.setState(GameStates.EXPLORATION);
        this.syncSoundscapeForCurrentContext();
      }
    });

    this.btnClosePause.addEventListener('click', () => this.resumeFromPause());
    this.btnResumeGame.addEventListener('click', () => this.resumeFromPause());
    this.btnPauseSave.addEventListener('click', () => {
      this.persist();
      this.updateContinueButton();
      this.audio.playInteract('advance');
      this.showToast('Partida guardada en el navegador.');
    });
    this.btnPauseChapters.addEventListener('click', () => {
      this.pauseModalEl.classList.add('hidden');
      this.openChaptersMenu(true);
    });
    this.btnPauseInfo.addEventListener('click', () => {
      this.pauseModalEl.classList.add('hidden');
      this.openInfoModal(true);
    });
    this.btnPauseReset.addEventListener('click', () => {
      SaveSystem.clear();
      this.quests = new QuestSystem(null);
      this.quests.onChange = () => this.handleQuestChange();
      this.minigames.quests = this.quests;
      this.pauseModalEl.classList.add('hidden');
      this.loadChapterScene(1, true);
      this.refreshHUD();
      this.updateContinueButton();
      this.state.setState(GameStates.EXPLORATION);
      this.syncSoundscapeForCurrentContext();
      this.showToast('Progreso reiniciado en el Capítulo 1.');
    });
    this.btnPauseTitle.addEventListener('click', () => {
      this.persist();
      this.pauseModalEl.classList.add('hidden');
      this.enterTitleScreen();
    });

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape') {
        if (!this.endingModalEl.classList.contains('hidden')) {
          this.btnCloseEnding.click();
        } else if (!this.chaptersModalEl.classList.contains('hidden')) {
          this.btnCloseChapters.click();
        } else if (!this.inventoryModalEl.classList.contains('hidden')) {
          this.btnCloseInventory.click();
        } else if (!this.questsModalEl.classList.contains('hidden')) {
          this.btnCloseQuests.click();
        } else if (!this.infoModalEl.classList.contains('hidden')) {
          this.btnCloseInfo.click();
        } else if (!this.creditsModalEl.classList.contains('hidden')) {
          this.btnCloseCredits.click();
        } else if (this.state.is(GameStates.PAUSED)) {
          this.resumeFromPause();
        } else if (this.state.is(GameStates.EXPLORATION)) {
          this.openPauseMenu();
        }
      }
    });

    this.quests.onChange = () => this.handleQuestChange();
  }

  handleQuestChange() {
    const targetChapter = this.quests.currentChapter;
    if (this.activeMapData && this.activeMapData.id !== targetChapter) {
      this.loadChapterScene(targetChapter, true);
    }
    this.refreshHUD();
    this.persist();
    this.updateContinueButton();
    this.syncSoundscapeForCurrentContext();
  }

  enterTitleScreen() {
    this.state.setState(GameStates.TITLE);
    this.hudOverlayEl.classList.add('hidden');
    this.objectiveBarEl.classList.add('hidden');
    this.dialogue?.close();
    this.titleScreenEl.classList.remove('hidden');
    this.updateContinueButton();
    this.syncSoundscapeForCurrentContext();
  }

  enterGameplay() {
    this.titleScreenEl.classList.add('hidden');
    this.hudOverlayEl.classList.remove('hidden');
    this.objectiveBarEl.classList.remove('hidden');
    this.state.setState(GameStates.EXPLORATION);
    this.refreshHUD();
    this.syncSoundscapeForCurrentContext();
    this.container.focus();
  }

  startNewGame() {
    SaveSystem.clear();
    this.quests = new QuestSystem(null);
    this.quests.onChange = () => this.handleQuestChange();
    this.minigames.quests = this.quests;
    this.loadChapterScene(1, true);
    this.persist();
    this.enterGameplay();
    this.audio.playInteract('advance');
  }

  continueSavedGame() {
    const saved = SaveSystem.load();
    if (!saved) return;
    this.quests = new QuestSystem(saved);
    this.quests.onChange = () => this.handleQuestChange();
    this.minigames.quests = this.quests;
    this.loadChapterScene(this.quests.currentChapter, false);
    if (typeof saved.playerX === 'number' && typeof saved.playerY === 'number') {
      this.player.x = saved.playerX;
      this.player.y = saved.playerY;
    }
    this.enterGameplay();
    this.audio.playInteract('advance');
  }

  openPauseMenu() {
    if (!this.state.is(GameStates.EXPLORATION)) return;
    this.state.setState(GameStates.PAUSED);
    this.audio.setStreetAmbience(false);
    this.pauseModalEl.classList.remove('hidden');
  }

  resumeFromPause() {
    this.pauseModalEl.classList.add('hidden');
    this.state.setState(GameStates.EXPLORATION);
    this.syncSoundscapeForCurrentContext();
    this.container.focus();
  }

  openChaptersMenu(fromPause) {
    this.returnToPauseAfterSubmodal = fromPause;
    this.chaptersGridEl.innerHTML = '';

    for (const ch of CHAPTERS_DATA) {
      const unlocked = this.quests.isChapterUnlocked(ch.number);
      const completed = this.quests.isChapterCompleted(ch.number);
      const scene = CHAPTER_MAPS[ch.number];

      const card = document.createElement('div');
      card.className = `chapter-card ${completed ? 'completed' : unlocked ? 'unlocked' : 'locked'}`;

      const statusLabel = completed
        ? 'Completado'
        : unlocked
        ? 'Desbloqueado'
        : 'Bloqueado';

      card.innerHTML = `
        <div class="chapter-card-top">
          <span>CAPÍTULO ${ch.number}</span>
          <span>${statusLabel}</span>
        </div>
        <h3>${ch.title}</h3>
        <p><strong>Escenario:</strong> ${scene?.name || ''}</p>
        <p>${ch.intro}</p>
        <button class="chapter-select-btn" type="button" ${unlocked ? '' : 'disabled'} data-ch="${ch.number}">
          ${unlocked ? `Jugar Capítulo ${ch.number}` : 'Completa el anterior'}
        </button>
      `;

      const btn = card.querySelector('.chapter-select-btn');
      if (btn && unlocked) {
        btn.addEventListener('click', () => {
          this.quests.selectChapter(ch.number);
          this.loadChapterScene(ch.number, true);
          this.chaptersModalEl.classList.add('hidden');
          this.returnToPauseAfterSubmodal = false;
          this.enterGameplay();
        });
      }

      this.chaptersGridEl.appendChild(card);
    }

    this.chaptersModalEl.classList.remove('hidden');
  }

  openInventory() {
    if (!this.state.is(GameStates.EXPLORATION)) return;
    this.state.setState(GameStates.MODAL);
    this.audio.setStreetAmbience(false);

    const allBadges = getAllBadges();
    const badgesHtml = `
      <div class="info-box">
        <h3>Insignias Históricas (${this.quests.badges.size}/${allBadges.length})</h3>
        <div class="badges-grid" style="margin-top:8px;">
          ${allBadges.map((b) => {
            const has = this.quests.badges.has(b.id);
            return `
              <div class="badge-card ${has ? 'earned' : 'locked'}">
                <strong>${has ? '★ ' : '☆ '}${b.title}</strong>
                <p>${has ? b.desc : 'Aún no desbloqueada.'}</p>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    const rewardsList = Array.from(this.quests.rewards);
    const rewardsHtml = `
      <div class="info-box">
        <h3>Recompensas Recibidas (${rewardsList.length})</h3>
        ${rewardsList.length > 0
          ? `<ul style="padding-left:18px;margin-top:4px;">${rewardsList.map((r) => `<li>${r}</li>`).join('')}</ul>`
          : '<p style="margin-top:4px;">Completa capítulos y minijuegos para recibir recompensas históricas.</p>'
        }
      </div>
    `;

    const relicsHtml = Array.from(this.quests.foundRelics).map((id) =>
      `<div class="info-box"><strong>Reliquia cívica:</strong> ${RELIC_LABELS[id] || id}</div>`
    ).join('');

    const witnessesHtml = Array.from(this.quests.interviewedWitnesses).map((id) =>
      `<div class="info-box"><strong>Testimonio reunido:</strong> ${WITNESS_LABELS[id] || id}</div>`
    ).join('');

    this.inventoryContentEl.innerHTML = badgesHtml + rewardsHtml + relicsHtml + witnessesHtml;
    this.inventoryModalEl.classList.remove('hidden');
  }

  openQuestsModal() {
    if (!this.state.is(GameStates.EXPLORATION)) return;
    this.state.setState(GameStates.MODAL);
    this.audio.setStreetAmbience(false);
    this.questsContentEl.innerHTML = `
      <div class="info-box">
        <strong>Resumen:</strong> ${this.quests.completedChapters.size}/8 capítulos completados · ${this.quests.completedMinigames.size}/8 minijuegos superados · ${this.quests.getProgressPercent()}% completado.
      </div>
    `;

    for (const ch of CHAPTERS_DATA) {
      const unlocked = this.quests.isChapterUnlocked(ch.number);
      const completed = this.quests.isChapterCompleted(ch.number);
      const mgDone = this.quests.isMinigameCompleted(ch.number);
      const isCurrent = ch.number === this.quests.currentChapter;

      const row = document.createElement('div');
      row.className = 'quest-row-card';
      row.innerHTML = `
        <h3>Cap. ${ch.number} · ${ch.title} — ${completed ? 'Capítulo Completado' : isCurrent ? 'Capítulo Actual' : unlocked ? 'Disponible' : 'Bloqueado'}</h3>
        <p>${ch.objectiveText}</p>
        <p style="margin-top:4px;color:#cbb99b;"><strong>Minijuego (${ch.minigameTitle}):</strong> ${mgDone ? '✔ Superado' : '○ Pendiente'} · <strong>Recompensa:</strong> ${ch.rewardText}</p>
        ${unlocked ? `<button class="chapter-select-btn" style="margin-top:7px;" type="button" data-mg="${ch.number}">${mgDone ? 'Repetir actividad' : `Abrir actividad del Cap. ${ch.number}`}</button>` : ''}
      `;

      const mgBtn = row.querySelector('[data-mg]');
      if (mgBtn) {
        mgBtn.addEventListener('click', () => {
          this.questsModalEl.classList.add('hidden');
          this.minigames.openForChapter(ch.number);
        });
      }

      this.questsContentEl.appendChild(row);
    }

    this.questsModalEl.classList.remove('hidden');
  }

  openInfoModal(fromPause) {
    this.returnToPauseAfterSubmodal = fromPause;
    this.infoContentEl.innerHTML = `
      <div class="info-box">
        <h3>Cómo leer la historia en este juego</h3>
        <p><span class="codex-tag">Tradición romana</span> Relatos transmitidos por autores clásicos sobre los reyes de Roma y el paso al 509 a. C.</p>
        <p style="margin-top:6px;"><span class="codex-tag">Investigación</span> Aportes de la arqueología y la historiografía moderna sobre el siglo VI a. C. y la formación de la República.</p>
      </div>
      ${CODEX_ENTRIES.map((entry) => {
        const unlocked = this.quests.isChapterCompleted(entry.chapter);
        return `
          <div class="info-box" style="${unlocked ? '' : 'opacity:0.55;'}">
            <h3>${entry.title} ${unlocked ? '(Desbloqueada)' : '(Pendiente de completar capítulo)'}</h3>
            ${unlocked
              ? `<p><span class="codex-tag">Tradición</span> ${entry.tradition}</p><p style="margin-top:5px;"><span class="codex-tag">Investigación</span> ${entry.research}</p>`
              : '<p>Completa este capítulo para consultar su ficha histórica detallada.</p>'
            }
          </div>
        `;
      }).join('')}
    `;
    this.infoModalEl.classList.remove('hidden');
  }

  openEndingScreen() {
    this.state.setState(GameStates.MODAL);
    this.audio.setStreetAmbience(false);
    this.audio.setMusicMood('republic');

    const allBadges = getAllBadges();
    this.endingContentEl.innerHTML = `
      <div class="info-box">
        <h3>Trayectoria de Tarquinio el Soberbio</h3>
        <p>Presentado por la tradición clásica como el séptimo y último rey de Roma, Tarquinio el Soberbio accedió al poder al margen de los cauces tradicionales y gobernó con un estilo autoritario que prescindió del consejo del Senado. Al mismo tiempo, su reinado se asocia a grandes obras públicas y religiosas, como el impulso del Templo de Júpiter Óptimo Máximo en el Capitolio y el fortalecimiento de la presencia de Roma en el Lacio.</p>
      </div>
      <div class="info-box">
        <h3>El tránsito hacia la República romana (509 a. C.)</h3>
        <p>El descontento acumulado por las cargas de trabajo, los tributos y el abuso de autoridad —culminando en la tradición en el episodio de Lucrecia y el liderazgo de Lucio Junio Bruto— desencadenó la expulsión de los Tarquinios. Con ello se abrió paso a la República: un sistema basado en magistraturas anuales y colegiadas como el consulado, mayor peso deliberativo del Senado y las asambleas cívicas, y el rechazo institucional a la monarquía.</p>
      </div>
      <div class="info-box">
        <h3>Balance de tu aventura</h3>
        <p>Capítulos completados: <strong>${this.quests.completedChapters.size}/8</strong> · Minijuegos superados: <strong>${this.quests.completedMinigames.size}/8</strong> · Insignias desbloqueadas: <strong>${this.quests.badges.size}/${allBadges.length}</strong></p>
      </div>
      <div class="mg-action-row">
        <button class="mg-primary-btn" id="ending-open-info" type="button">Consultar información histórica</button>
        <button class="hud-btn secondary" id="ending-open-chapters" type="button">Ver capítulos</button>
        <button class="hud-btn secondary" id="ending-to-title" type="button">Volver a la pantalla inicial</button>
      </div>
    `;

    document.getElementById('ending-open-info').onclick = () => {
      this.endingModalEl.classList.add('hidden');
      this.openInfoModal(false);
    };
    document.getElementById('ending-open-chapters').onclick = () => {
      this.endingModalEl.classList.add('hidden');
      this.openChaptersMenu(false);
    };
    document.getElementById('ending-to-title').onclick = () => {
      this.endingModalEl.classList.add('hidden');
      this.enterTitleScreen();
    };

    this.endingModalEl.classList.remove('hidden');
  }

  loadChapterScene(chapterNum, resetPos = true) {
    const mapData = CHAPTER_MAPS[chapterNum] || CHAPTER_MAPS[1];
    this.activeMapData = mapData;
    this.tileMap = new TileMap(mapData, this.assets.tiles);
    this.relics = mapData.relics || [];
    this.inspectables = mapData.inspectables || [];

    if (!this.player) {
      this.player = new Player(mapData.spawn.x, mapData.spawn.y, this.assets.sprites.player);
    } else if (resetPos) {
      this.player.x = mapData.spawn.x;
      this.player.y = mapData.spawn.y;
    }

    this.npcs = (mapData.npcs || []).map((npcData) => {
      const sprite = this.assets.sprites[npcData.sprite] || this.assets.sprites.citizen1;
      return new NPC(npcData, sprite);
    });

    this.camera.x = Math.max(0, Math.min(this.player.x - this.canvas.width / 2, this.tileMap.pixelWidth - this.camera.width));
    this.camera.y = Math.max(0, Math.min(this.player.y - this.canvas.height / 2, this.tileMap.pixelHeight - this.camera.height));
  }

  persist() {
    SaveSystem.save({
      ...this.quests.serialize(),
      playerX: this.player ? Math.round(this.player.x) : 256,
      playerY: this.player ? Math.round(this.player.y) : 176
    });
  }

  refreshHUD() {
    const ch = this.quests.getChapterData();
    const scene = CHAPTER_MAPS[ch.number] || CHAPTER_MAPS[1];
    const done = this.quests.completedChapters.size;
    const pct = this.quests.getProgressPercent();

    this.locationNameEl.textContent = `${scene.name} · ${scene.timeOfDay}`;
    this.progressTextEl.textContent = `Cap. ${ch.number}/8 · Completados: ${done}/8 (${pct}%)`;
    this.objectiveTextEl.textContent = ch.objectiveText;
  }

  showToast(text) {
    this.toastEl.textContent = text;
    this.toastEl.classList.remove('hidden');
    clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(() => {
      this.toastEl.classList.add('hidden');
    }, 3400);
  }

  async init() {
    await this.assets.loadAll();
    this.dialogue = new DialogueSystem(this.state, this.assets.portraits);
    this.loadChapterScene(this.quests.currentChapter, false);
    this.refreshHUD();
    this.syncSoundscapeForCurrentContext();
    requestAnimationFrame((ts) => this.loop(ts));
  }

  getNearbyRelic() {
    const px = this.player.x + this.player.width / 2;
    const py = this.player.y + this.player.height / 2;
    for (const relic of this.relics) {
      if (this.quests.foundRelics.has(relic.id)) continue;
      if (Math.hypot(px - (relic.x + 8), py - (relic.y + 8)) < 22) return relic;
    }
    return null;
  }

  getNearbyInspectable() {
    const px = this.player.x + this.player.width / 2;
    const py = this.player.y + this.player.height / 2;
    for (const item of this.inspectables) {
      if (Math.hypot(px - (item.x + 8), py - (item.y + 8)) < 24) return item;
    }
    return null;
  }

  startNPCInteraction(npc) {
    npc.faceTowards(this.player);
    npc.waitTimer = 3.0;
    this.audio.playInteract('talk');

    const conv = NPC_CONVERSATIONS[npc.id];
    const lines = conv
      ? conv.getLines(this.quests)
      : [`${npc.name}: Saludos desde Roma.`];

    this.dialogue.open(npc, lines, () => this.persist());
  }

  update(dt) {
    if (this.state.is(GameStates.TITLE) || this.state.is(GameStates.PAUSED) || this.state.is(GameStates.MODAL) || this.state.is(GameStates.MINIGAME)) {
      this.audio.updateFootsteps(dt, false);
      return;
    }

    if (this.dialogue && this.dialogue.isOpen()) {
      this.audio.updateFootsteps(dt, false);
      this.dialogue.update(dt);
      if (this.input.consumeInteract()) {
        this.audio.playInteract('advance');
        this.dialogue.advance();
      }
      return;
    }

    if (!this.state.is(GameStates.EXPLORATION)) return;

    const allEntities = [this.player, ...this.npcs];
    this.player.update(dt, this.input, this.tileMap, this.npcs);
    this.audio.updateFootsteps(dt, this.player.isMoving);

    for (const npc of this.npcs) {
      npc.update(dt, this.tileMap, allEntities);
    }

    if (this.input.consumeInteract()) {
      const relic = this.getNearbyRelic();
      if (relic) {
        this.quests.recordRelic(relic.id);
        this.audio.playInteract('relic');
        this.showToast(`Reliquia hallada: ${relic.name} (${this.quests.foundRelics.size}/4)`);
        return;
      }

      const target = this.player.getInteractionTarget(this.npcs);
      if (target) {
        this.startNPCInteraction(target);
        return;
      }

      const insp = this.getNearbyInspectable();
      if (insp) {
        this.audio.playInteract('talk');
        this.dialogue.open(
          { name: insp.name, roleLabel: 'Elemento examinado', description: this.tileMap.name, portraitId: 'scribe' },
          [insp.text]
        );
      }
    }

    this.camera.follow(
      this.player,
      this.tileMap.pixelWidth,
      this.tileMap.pixelHeight,
      dt
    );
  }

  draw() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    if (!this.tileMap || !this.player) return;

    this.tileMap.draw(this.ctx, this.camera);

    for (const relic of this.relics) {
      if (this.quests.foundRelics.has(relic.id)) continue;
      const rx = Math.floor(relic.x - this.camera.x);
      const ry = Math.floor(relic.y - this.camera.y);
      this.ctx.fillStyle = '#6e4526';
      this.ctx.fillRect(rx + 3, ry + 6, 10, 8);
      this.ctx.fillStyle = '#e6b85c';
      this.ctx.fillRect(rx + 3, ry + 5, 10, 2);
    }

    const renderList = [this.player, ...this.npcs].sort((a, b) => a.sortY - b.sortY);
    for (const entity of renderList) {
      entity.draw(this.ctx, this.camera);
    }

    this.tileMap.drawAtmosphere(this.ctx, this.camera);

    if (this.state.is(GameStates.EXPLORATION)) {
      const nearTarget =
        this.getNearbyRelic() ||
        this.player.getInteractionTarget(this.npcs) ||
        this.getNearbyInspectable();

      if (nearTarget) {
        const ix = Math.floor(nearTarget.x + 8 - this.camera.x);
        const iy = Math.floor(nearTarget.y - 5 - this.camera.y);
        this.ctx.fillStyle = '#e6b85c';
        this.ctx.fillRect(ix - 1, iy - 4, 2, 3);
        this.ctx.fillRect(ix - 1, iy, 2, 1);
      }
    }
  }

  loop(timestamp) {
    const dt = Math.min((timestamp - this.lastTime) / 1000, 0.05);
    this.lastTime = timestamp;

    this.update(dt);
    this.draw();

    requestAnimationFrame((ts) => this.loop(ts));
  }
}

window.addEventListener('DOMContentLoaded', () => {
  const game = new Game();
  game.init();
});
