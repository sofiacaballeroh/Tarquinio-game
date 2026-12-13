import { GameStates } from './StateManager.js';
import { CODEX_ENTRIES } from '../data/codex.js';

export class MinigameManager {
  constructor(stateManager, questSystem, onProgressSaved, audioSystem = null, onChapterCompleted = null) {
    this.stateManager = stateManager;
    this.quests = questSystem;
    this.onProgressSaved = onProgressSaved;
    this.audio = audioSystem;
    this.onChapterCompleted = onChapterCompleted;

    this.modalEl = document.getElementById('minigame-modal');
    this.tagEl = document.getElementById('mg-chapter-tag');
    this.titleEl = document.getElementById('mg-title');
    this.objectiveEl = document.getElementById('mg-objective');
    this.instructionsEl = document.getElementById('mg-instructions');
    this.stageEl = document.getElementById('mg-stage');
    this.feedbackEl = document.getElementById('mg-feedback');
    this.closeBtn = document.getElementById('btn-close-minigame');

    this.pendingEndingChapter = null;
    this.closeBtn.addEventListener('click', () => this.close());
  }

  isOpen() {
    return this.stateManager.is(GameStates.MINIGAME);
  }

  openForChapter(chapterNum = this.quests.currentChapter) {
    this.pendingEndingChapter = null;
    this.stateManager.setState(GameStates.MINIGAME);
    this.audio?.setMusicMood('minigame');
    this.modalEl.classList.remove('hidden');
    this.feedbackEl.classList.add('hidden');
    this.stageEl.innerHTML = '';

    const ch = this.quests.getChapterData(chapterNum);
    this.tagEl.textContent = `CAPÍTULO ${ch.number} · ${ch.title}`;
    this.titleEl.textContent = ch.minigameTitle;

    const builders = {
      1: () => this.buildMinigame1(),
      2: () => this.buildMinigame2(),
      3: () => this.buildMinigame3(),
      4: () => this.buildMinigame4(),
      5: () => this.buildMinigame5(),
      6: () => this.buildMinigame6(),
      7: () => this.buildMinigame7(),
      8: () => this.buildMinigame8()
    };

    (builders[chapterNum] || builders[1])();
  }

  close() {
    const endingCh = this.pendingEndingChapter;
    this.pendingEndingChapter = null;
    this.modalEl.classList.add('hidden');
    this.stateManager.setState(GameStates.EXPLORATION);

    if (endingCh === 8 && typeof this.onChapterCompleted === 'function') {
      this.onChapterCompleted(endingCh);
    }
  }

  showResult(success, chapterNum, customMessage, onRetry = null) {
    const codex = CODEX_ENTRIES.find((e) => e.chapter === chapterNum);
    const chData = this.quests.getChapterData(chapterNum);
    this.audio?.playMinigameOutcome(success);
    this.feedbackEl.classList.remove('hidden', 'success', 'error');
    this.feedbackEl.classList.add(success ? 'success' : 'error');

    if (success) {
      this.quests.completeChapter(chapterNum);
      if (this.onProgressSaved) this.onProgressSaved();
      if (chapterNum === 8) {
        this.pendingEndingChapter = 8;
      }

      this.feedbackEl.innerHTML = `
        <p><strong>¡Actividad superada!</strong> ${customMessage}</p>
        <p style="margin-top:6px;"><strong>Recompensa:</strong> ${chData?.rewardText || ''} · <strong>Insignia:</strong> ${chData?.badgeTitle || ''}</p>
        <p style="margin-top:6px;"><strong>Códice desbloqueado:</strong> <em>"${codex.title}"</em> — ${codex.research}</p>
        <div class="mg-action-row" style="margin-top:8px;">
          <button class="mg-primary-btn" id="mg-continue-btn" type="button">${chapterNum === 8 ? 'Ver conclusión histórica' : 'Continuar aventura'}</button>
        </div>
      `;
      document.getElementById('mg-continue-btn').onclick = () => this.close();
    } else {
      this.feedbackEl.innerHTML = `
        <p><strong>Intento fallido:</strong> ${customMessage}</p>
        <div class="mg-action-row" style="margin-top:8px;">
          <button class="mg-primary-btn" id="mg-retry-btn" type="button">Intentar de nuevo</button>
        </div>
      `;
      if (onRetry) {
        document.getElementById('mg-retry-btn').onclick = () => {
          this.feedbackEl.classList.add('hidden');
          onRetry();
        };
      }
    }
  }

  buildMinigame1() {
    this.objectiveEl.textContent = 'Localiza en el escenario de Roma los 4 objetos clave de la sociedad monárquica y verifícalos aquí.';
    this.instructionsEl.textContent = 'Camina por Roma y pulsa [E] frente a los cofres/objetos brillantes (4/4). Cuando los tengas, pulsa "Catalogar hallazgos".';

    const items = [
      { id: 'relic_curul', label: 'Silla Curul (Magistratura y autoridad)', zone: 'Calles del barrio' },
      { id: 'relic_senado', label: 'Tablilla del Senado (Consejo de ancianos)', zone: 'Calles del barrio' },
      { id: 'relic_augur', label: 'Báculo de Augur (Religión pública)', zone: 'Calles del barrio' },
      { id: 'relic_balanza', label: 'Balanza de Bronce (Comercio de la ciudad)', zone: 'Calles del barrio' }
    ];

    const foundCount = items.filter((i) => this.quests.foundRelics.has(i.id)).length;

    const listHtml = items.map((item) => {
      const ok = this.quests.foundRelics.has(item.id);
      return `
        <div class="mg-tile-btn ${ok ? 'ok' : ''}">
          <strong>${ok ? '✔ Encontrado' : '○ Pendiente'}</strong><br/>
          ${item.label}<br/>
          <small style="color:#cbb99b;">Zona: ${item.zone}</small>
        </div>
      `;
    }).join('');

    this.stageEl.innerHTML = `
      <div class="mg-grid">${listHtml}</div>
      <div class="mg-action-row">
        <button class="mg-primary-btn" id="mg1-verify" type="button">Catalogar hallazgos (${foundCount}/4)</button>
        <button class="hud-btn secondary" id="mg1-explore" type="button">Volver al mapa a buscar</button>
      </div>
    `;

    document.getElementById('mg1-explore').onclick = () => this.close();
    document.getElementById('mg1-verify').onclick = () => {
      if (foundCount >= 4) {
        this.showResult(true, 1, 'Has reunido los símbolos de las instituciones religiosas, senatoriales y comerciales de la Roma arcaica.');
      } else {
        this.showResult(false, 1, `Aún te faltan ${4 - foundCount} objetos en el escenario. Cierra esta ventana, explora la zona y pulsa E junto a cada objeto.`, () => this.buildMinigame1());
      }
    };
  }

  buildMinigame2() {
    this.objectiveEl.textContent = 'Traza en 3 pasos cómo Tarquinio llegó al trono rompiendo la tradición institucional.';
    this.instructionsEl.textContent = 'Selecciona en cada fila la vía que utilizó Tarquinio según las fuentes históricas.';

    const steps = [
      {
        step: 'Paso 1 · Alianza dinástica',
        options: [
          { text: 'Unión con Tulia frente a Servio Tulio', valid: true },
          { text: 'Esperar una elección pacífica en el Comicio', valid: false }
        ]
      },
      {
        step: 'Paso 2 · Toma de la Curia',
        options: [
          { text: 'Presentarse por la fuerza en el Senado', valid: true },
          { text: 'Solicitar el permiso de un interrex', valid: false }
        ]
      },
      {
        step: 'Paso 3 · Legitimación del mando',
        options: [
          { text: 'Gobernar sin ratificación ni voto popular', valid: true },
          { text: 'Someter su cargo a la ley curiada', valid: false }
        ]
      }
    ];

    const chosen = [null, null, null];

    const render = () => {
      this.stageEl.innerHTML = steps.map((s, rIdx) => `
        <div>
          <div style="font-size:11.5px;color:#e6b85c;margin-bottom:4px;">${s.step}</div>
          <div class="mg-grid">
            ${s.options.map((opt, oIdx) => `
              <button type="button" class="mg-tile-btn ${chosen[rIdx] === oIdx ? 'selected' : ''}" data-r="${rIdx}" data-o="${oIdx}">${opt.text}</button>
            `).join('')}
          </div>
        </div>
      `).join('') + `<div class="mg-action-row"><button type="button" class="mg-primary-btn" id="mg2-check">Confirmar secuencia</button></div>`;

      this.stageEl.querySelectorAll('.mg-tile-btn').forEach((btn) => {
        btn.onclick = () => {
          chosen[Number(btn.dataset.r)] = Number(btn.dataset.o);
          render();
        };
      });

      document.getElementById('mg2-check').onclick = () => {
        if (chosen.includes(null)) {
          this.showResult(false, 2, 'Debes seleccionar una acción en cada uno de los tres pasos.', () => render());
          return;
        }
        const allValid = steps.every((s, idx) => s.options[chosen[idx]].valid);
        if (allValid) {
          this.showResult(true, 2, 'Has reconstruido cómo Tarquinio prescindió del Senado y de las asambleas para hacerse con el trono.');
        } else {
          this.showResult(false, 2, 'Alguna de las elecciones corresponde al procedimiento legal tradicional.', () => { chosen.fill(null); render(); });
        }
      };
    };

    render();
  }

  buildMinigame3() {
    this.objectiveEl.textContent = 'Supera 3 situaciones de gobierno manteniendo la Autoridad y la Estabilidad por encima de 20%.';
    this.instructionsEl.textContent = 'Elige cómo responde el gobierno en cada escenario.';

    const scenarios = [
      {
        situation: '1. El Senado pide deliberar sobre los nuevos impuestos de guerra.',
        choices: [
          { label: 'Ignorar al Senado y decidir solo con consejeros cercanos', auth: +15, stab: -25 },
          { label: 'Escuchar a los senadores antes de fijar las cargas', auth: -5, stab: +15 }
        ]
      },
      {
        situation: '2. Surgen críticas entre familias patricias por juicios sin apelación.',
        choices: [
          { label: 'Reforzar la guardia personal e imponer castigos severos', auth: +15, stab: -30 },
          { label: 'Permitir garantías procesales mínimas en el Foro', auth: -10, stab: +15 }
        ]
      },
      {
        situation: '3. Las ciudades vecinas del Lacio negocian tratados con Roma.',
        choices: [
          { label: 'Combinar diplomacia y liderazgo militar en el Lacio', auth: +10, stab: +10 },
          { label: 'Exigir sumisión inmediata sin acuerdo previo', auth: +10, stab: -25 }
        ]
      }
    ];

    let turn = 0;
    let authority = 65;
    let stability = 65;

    const render = () => {
      if (authority <= 20 || stability <= 20) {
        this.showResult(false, 3, 'El desequilibrio político ha provocado una crisis en Roma.', () => { turn = 0; authority = 65; stability = 65; render(); });
        return;
      }
      if (turn >= scenarios.length) {
        this.showResult(true, 3, 'Has comprobado cómo el equilibrio entre autoridad y consenso determina la estabilidad de Roma.');
        return;
      }
      const sc = scenarios[turn];
      this.stageEl.innerHTML = `
        <div class="mg-meters">
          <div><small>Autoridad: ${authority}%</small><div class="meter-bar"><div class="meter-fill" style="width:${Math.min(100, authority)}%"></div></div></div>
          <div><small>Estabilidad: ${stability}%</small><div class="meter-bar"><div class="meter-fill" style="width:${Math.min(100, stability)}%;background:#7da856;"></div></div></div>
        </div>
        <div style="font-size:13px;padding:6px 0;"><strong>${sc.situation}</strong></div>
        <div class="mg-grid">${sc.choices.map((c, idx) => `<button type="button" class="mg-tile-btn" data-idx="${idx}">${c.label}</button>`).join('')}</div>
      `;
      this.stageEl.querySelectorAll('.mg-tile-btn').forEach((btn) => {
        btn.onclick = () => {
          const c = sc.choices[Number(btn.dataset.idx)];
          authority = Math.max(0, Math.min(100, authority + c.auth));
          stability = Math.max(0, Math.min(100, stability + c.stab));
          turn += 1;
          render();
        };
      });
    };

    render();
  }

  buildMinigame4() {
    this.objectiveEl.textContent = 'Ensambla el Templo de Júpiter Óptimo Máximo colocando sus 4 niveles desde los cimientos hasta la cubierta.';
    this.instructionsEl.textContent = 'Pulsa los elementos arquitectónicos en el orden estructural correcto (de abajo hacia arriba).';

    const pieces = [
      { order: 1, name: 'Podio elevado de piedra toba (basamento)', css: '' },
      { order: 2, name: 'Columnata frontal de estilo toscano', css: '' },
      { order: 3, name: 'Entablamento y frontón triangular de madera y terracota', css: 'roof' },
      { order: 4, name: 'Cuadriga de terracota coronando el tejado', css: 'quadriga' }
    ];

    let placed = [];
    let mistakes = 0;

    const render = () => {
      const shuffled = [...pieces].sort((a, b) => ((a.order * 7) % 5) - ((b.order * 7) % 5));
      this.stageEl.innerHTML = `
        <div class="temple-blueprint">
          ${placed.length === 0
            ? '<div style="text-align:center;color:#9c8b73;font-size:11px;">Cimientos vacíos en la Colina Capitolina</div>'
            : placed.map((p) => `<div class="temple-layer ${p.css}">${p.order}. ${p.name}</div>`).join('')}
        </div>
        <div style="font-size:11px;color:#cbb99b;">Errores estructurales: ${mistakes}/2</div>
        <div class="mg-grid">
          ${shuffled.map((p) => {
            const done = placed.some((x) => x.order === p.order);
            return `<button type="button" class="mg-tile-btn ${done ? 'ok' : ''}" ${done ? 'disabled' : ''} data-order="${p.order}">${p.name}</button>`;
          }).join('')}
        </div>
      `;

      this.stageEl.querySelectorAll('.mg-tile-btn').forEach((btn) => {
        btn.onclick = () => {
          const chosenOrder = Number(btn.dataset.order);
          if (chosenOrder === placed.length + 1) {
            placed.push(pieces.find((p) => p.order === chosenOrder));
            if (placed.length === 4) {
              render();
              this.showResult(true, 4, 'Has levantado el Templo de Júpiter Capitolino siguiendo la arquitectura monumental etrusco-romana del siglo VI a. C.');
              return;
            }
          } else {
            mistakes += 1;
            if (mistakes >= 2) {
              this.showResult(false, 4, 'No puedes colocar elementos superiores antes de completar el podio y los soportes.', () => { placed = []; mistakes = 0; render(); });
              return;
            }
          }
          render();
        };
      });
    };

    render();
  }

  buildMinigame5() {
    this.objectiveEl.textContent = 'Recoge los testimonios de 3 habitantes hablando con ellos en las calles del descontento.';
    this.instructionsEl.textContent = 'Habla con Marco Aurelio, Tito Flavio y Colatino en el escenario y valida tu informe.';

    const witnesses = [
      { id: 'merchant_npc', name: 'Marco Aurelio Celsio (Comerciante)', clue: 'Cargas y tributos sobre el abastecimiento' },
      { id: 'craftsman_npc', name: 'Tito Flavio (Cantero)', clue: 'Duras jornadas forzadas en obras públicas' },
      { id: 'collatinus_npc', name: 'Lucio Tarquinio Colatino (Noble)', clue: 'Arbitrariedad real y rechazo aristocrático' }
    ];

    const gathered = witnesses.filter((w) => this.quests.interviewedWitnesses.has(w.id)).length;

    this.stageEl.innerHTML = `
      <div class="mg-grid">
        ${witnesses.map((w) => {
          const ok = this.quests.interviewedWitnesses.has(w.id);
          return `<div class="mg-tile-btn ${ok ? 'ok' : ''}"><strong>${ok ? '✔ Entrevistado' : '○ Pendiente'}</strong><br/>${w.name}<br/><small style="color:#cbb99b;">${ok ? w.clue : 'Búscalo en el escenario'}</small></div>`;
        }).join('')}
      </div>
      <div class="mg-action-row">
        <button type="button" class="mg-primary-btn" id="mg5-verify">Presentar informe (${gathered}/3)</button>
        <button type="button" class="hud-btn secondary" id="mg5-back">Volver al escenario</button>
      </div>
    `;

    document.getElementById('mg5-back').onclick = () => this.close();
    document.getElementById('mg5-verify').onclick = () => {
      if (gathered >= 3) {
        this.showResult(true, 5, 'Has documentado cómo el descontento unió tanto a trabajadores como a familias aristocráticas.');
      } else {
        this.showResult(false, 5, `Te faltan ${3 - gathered} testimonios por recoger en el escenario.`, () => this.buildMinigame5());
      }
    };
  }

  buildMinigame6() {
    this.objectiveEl.textContent = 'Ordena cronológicamente los cuatro momentos del episodio de Lucrecia según la tradición romana.';
    this.instructionsEl.textContent = 'Pulsa los documentos en orden cronológico (1 a 4).';

    const events = [
      { id: 1, text: 'Durante el asedio de Árdea, los nobles elogian la virtud de Lucrecia en Colatia.' },
      { id: 2, text: 'Sexto Tarquinio abusa de la hospitalidad en casa de Colatino y ultraja a Lucrecia.' },
      { id: 3, text: 'Lucrecia convoca a su familia, denuncia el agravio y se quita la vida.' },
      { id: 4, text: 'Bruto y Colatino juran poner fin al poder de los Tarquinios ante Roma.' }
    ];

    let sequence = [];

    const render = () => {
      const displayOrder = [events[2], events[0], events[3], events[1]];
      this.stageEl.innerHTML = `
        <div style="font-size:11.5px;color:#e6b85c;">Secuencia seleccionada: ${sequence.length}/4</div>
        <div class="mg-grid">
          ${displayOrder.map((ev) => {
            const pos = sequence.indexOf(ev.id);
            return `<button type="button" class="mg-tile-btn ${pos !== -1 ? 'selected' : ''}" data-id="${ev.id}"><strong>${pos !== -1 ? `[#${pos + 1}] ` : ''}</strong>${ev.text}</button>`;
          }).join('')}
        </div>
        <div class="mg-action-row">
          <button type="button" class="mg-primary-btn" id="mg6-check">Verificar cronología</button>
          <button type="button" class="hud-btn secondary" id="mg6-reset">Limpiar orden</button>
        </div>
      `;

      this.stageEl.querySelectorAll('.mg-tile-btn').forEach((btn) => {
        btn.onclick = () => {
          const id = Number(btn.dataset.id);
          if (!sequence.includes(id)) {
            sequence.push(id);
            render();
          }
        };
      });

      document.getElementById('mg6-reset').onclick = () => { sequence = []; render(); };
      document.getElementById('mg6-check').onclick = () => {
        if (sequence.length < 4) {
          this.showResult(false, 6, 'Selecciona los 4 documentos antes de comprobar.', () => render());
          return;
        }
        if (sequence.every((val, idx) => val === idx + 1)) {
          this.showResult(true, 6, 'Has reconstruido la secuencia tradicional que convirtió este suceso en el detonante político de la revuelta.');
        } else {
          this.showResult(false, 6, 'El orden cronológico no es correcto.', () => { sequence = []; render(); });
        }
      };
    };

    render();
  }

  buildMinigame7() {
    this.objectiveEl.textContent = 'Asigna cada acción estratégica al frente adecuado para asegurar el éxito de la rebelión.';
    this.instructionsEl.textContent = 'Elige el papel clave en cada punto de la sublevación.';

    const roles = [
      {
        target: 'Foro y Comicio de Roma',
        options: ['Lucio Junio Bruto (convoca al pueblo y promueve el destierro)', 'Centurión Quinto (mantiene la guardia real)'],
        correct: 0
      },
      {
        target: 'Campamento militar de Árdea',
        options: ['Sibila de Cumas (quema los libros proféticos)', 'Emisarios rebeldes (ganan el apoyo del ejército)'],
        correct: 1
      },
      {
        target: 'Puertas de la ciudad de Roma',
        options: ['Guardia cívica (cierra el acceso a Tarquinio)', 'Mercaderes (abren las murallas al rey)'],
        correct: 0
      }
    ];

    const selected = [null, null, null];

    const render = () => {
      this.stageEl.innerHTML = roles.map((r, rIdx) => `
        <div>
          <div style="font-size:11.5px;color:#e6b85c;margin-bottom:4px;">Frente: ${r.target}</div>
          <div class="mg-grid">
            ${r.options.map((opt, oIdx) => `<button type="button" class="mg-tile-btn ${selected[rIdx] === oIdx ? 'selected' : ''}" data-r="${rIdx}" data-o="${oIdx}">${opt}</button>`).join('')}
          </div>
        </div>
      `).join('') + `<div class="mg-action-row"><button type="button" class="mg-primary-btn" id="mg7-check">Ejecutar plan</button></div>`;

      this.stageEl.querySelectorAll('.mg-tile-btn').forEach((btn) => {
        btn.onclick = () => {
          selected[Number(btn.dataset.r)] = Number(btn.dataset.o);
          render();
        };
      });

      document.getElementById('mg7-check').onclick = () => {
        if (selected.includes(null)) {
          this.showResult(false, 7, 'Completa los tres frentes antes de ejecutar el plan.', () => render());
          return;
        }
        if (roles.every((r, idx) => selected[idx] === r.correct)) {
          this.showResult(true, 7, 'La coordinación entre el Foro, el ejército y las murallas cerró el paso a Tarquinio.');
        } else {
          this.showResult(false, 7, 'Algún frente ha quedado mal asignado.', () => { selected.fill(null); render(); });
        }
      };
    };

    render();
  }

  buildMinigame8() {
    this.objectiveEl.textContent = 'Selecciona las 4 medidas institucionales que definen el nacimiento de la República romana (509 a. C.).';
    this.instructionsEl.textContent = 'Elige 4 principios republicanos frente al poder vitalicio de la monarquía.';

    const proposals = [
      { text: 'Dos cónsules con poder colegiado', republic: true },
      { text: 'Magistratura anual en lugar de cargo vitalicio', republic: true },
      { text: 'Todo el poder concentrado en un solo monarca', republic: false },
      { text: 'Mayor peso del Senado y las asambleas cívicas', republic: true },
      { text: 'Sucesión hereditaria en la familia real', republic: false },
      { text: 'Juramento de no volver a admitir un rey en Roma', republic: true }
    ];

    const picked = new Set();

    const render = () => {
      this.stageEl.innerHTML = `
        <div class="mg-grid">
          ${proposals.map((p, idx) => `<button type="button" class="mg-tile-btn ${picked.has(idx) ? 'selected' : ''}" data-idx="${idx}">${picked.has(idx) ? '✔ ' : ''}${p.text}</button>`).join('')}
        </div>
        <div class="mg-action-row">
          <button type="button" class="mg-primary-btn" id="mg8-check">Proclamar la República (${picked.size}/4)</button>
        </div>
      `;

      this.stageEl.querySelectorAll('.mg-tile-btn').forEach((btn) => {
        btn.onclick = () => {
          const idx = Number(btn.dataset.idx);
          if (picked.has(idx)) picked.delete(idx);
          else if (picked.size < 4) picked.add(idx);
          render();
        };
      });

      document.getElementById('mg8-check').onclick = () => {
        if (picked.size !== 4) {
          this.showResult(false, 8, 'Selecciona exactamente 4 medidas.', () => render());
          return;
        }
        if (Array.from(picked).every((idx) => proposals[idx].republic)) {
          this.showResult(true, 8, '¡Has completado la historia de Tarquinio el Soberbio y el inicio de la República romana en el 509 a. C.!');
        } else {
          this.showResult(false, 8, 'Has incluido rasgos propios de la monarquía.', () => { picked.clear(); render(); });
        }
      };
    };

    render();
  }
}
