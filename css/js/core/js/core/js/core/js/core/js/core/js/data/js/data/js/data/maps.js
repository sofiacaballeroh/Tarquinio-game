function createBaseGrid(cols, rows, defaultGround, borderObj = 7) {
  const ground = new Array(cols * rows).fill(defaultGround);
  const objects = new Array(cols * rows).fill(-1);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (r === 0 || r === rows - 1 || c === 0 || c === cols - 1) {
        objects[r * cols + c] = borderObj;
      }
    }
  }
  return { ground, objects };
}

function paintRect(grid, cols, c0, r0, c1, r1, groundId, objId = null) {
  for (let r = r0; r <= r1; r++) {
    for (let c = c0; c <= c1; c++) {
      const idx = r * cols + c;
      if (groundId !== null) grid.ground[idx] = groundId;
      if (objId !== null) grid.objects[idx] = objId;
    }
  }
}

function setObj(grid, cols, c, r, objId) {
  grid.objects[r * cols + c] = objId;
}

function buildAllMaps() {
  const cols = 34;
  const rows = 24;
  const maps = {};

  // 1. CALLES DE LA ANTIGUA ROMA
  {
    const g = createBaseGrid(cols, rows, 0, 7);
    paintRect(g, cols, 3, 10, 30, 13, 1);
    paintRect(g, cols, 15, 3, 18, 20, 1);
    paintRect(g, cols, 5, 4, 11, 5, 0, 4);
    paintRect(g, cols, 5, 6, 11, 7, 0, 3);
    paintRect(g, cols, 22, 4, 28, 5, 0, 4);
    paintRect(g, cols, 22, 6, 28, 7, 0, 3);
    setObj(g, cols, 7, 14, 6);
    setObj(g, cols, 10, 14, 6);
    setObj(g, cols, 21, 15, 8);
    setObj(g, cols, 13, 9, 9);
    setObj(g, cols, 20, 9, 9);
    setObj(g, cols, 8, 18, 7);
    setObj(g, cols, 26, 18, 7);

    maps[1] = {
      id: 1,
      name: 'CALLES DE LA ANTIGUA ROMA',
      timeOfDay: 'Mañana dorada',
      ambientOverlay: 'rgba(255, 224, 158, 0.08)',
      cols, rows,
      solidTiles: [3, 4, 5, 6, 7, 8, 9, 11, 12, 13],
      spawn: { x: 16 * 16, y: 11 * 16 },
      ground: g.ground,
      objects: g.objects,
      relics: [
        { id: 'relic_curul', name: 'Silla Curul', x: 6 * 16, y: 8 * 16 },
        { id: 'relic_senado', name: 'Tablilla del Senado', x: 23 * 16, y: 8 * 16 },
        { id: 'relic_balanza', name: 'Balanza de Bronce', x: 8 * 16, y: 15 * 16 },
        { id: 'relic_augur', name: 'Báculo de Augur', x: 26 * 16, y: 15 * 16 }
      ],
      inspectables: [
        { id: 'insp_1a', name: 'Fuente del barrio', x: 21 * 16, y: 15 * 16, text: 'Fuente de piedra que abastece a los vecinos. En la Roma arcaica, el agua pública era un espacio cotidiano de encuentro y noticias.' },
        { id: 'insp_1b', name: 'Puestos del mercado', x: 7 * 16, y: 14 * 16, text: 'Puestos donde se intercambian grano, aceite y cerámica. Las asambleas cívicas y la vida económica marcaban el pulso de la ciudad.' }
      ],
      npcs: [
        { id: 'scribe_npc', name: 'Publio Valerio', roleLabel: 'Ciudadano romano', description: 'Conoce el equilibrio de la monarquía arcaica.', portraitId: 'citizen1', sprite: 'citizen1', x: 14 * 16, y: 10 * 16, waypoints: [{ x: 14 * 16, y: 10 * 16 }, { x: 18 * 16, y: 10 * 16 }] },
        { id: 'citizen_npc', name: 'Claudia', roleLabel: 'Ciudadana romana', description: 'Vecina atenta a la vida cotidiana de las calles.', portraitId: 'citizen2', sprite: 'citizen2', x: 20 * 16, y: 14 * 16, waypoints: [{ x: 20 * 16, y: 14 * 16 }, { x: 24 * 16, y: 14 * 16 }] }
      ]
    };
  }

  // 2. PALACIO REAL
  {
    const g = createBaseGrid(cols, rows, 10, 5);
    paintRect(g, cols, 6, 4, 27, 19, 10);
    paintRect(g, cols, 14, 12, 19, 21, 1);
    paintRect(g, cols, 10, 4, 23, 5, 10, 4);
    setObj(g, cols, 10, 6, 5);
    setObj(g, cols, 14, 6, 5);
    setObj(g, cols, 19, 6, 5);
    setObj(g, cols, 23, 6, 5);
    setObj(g, cols, 8, 9, 12);
    setObj(g, cols, 25, 9, 12);
    setObj(g, cols, 8, 16, 9);
    setObj(g, cols, 25, 16, 9);

    maps[2] = {
      id: 2,
      name: 'PALACIO REAL',
      timeOfDay: 'Tarde ámbar',
      ambientOverlay: 'rgba(235, 155, 78, 0.16)',
      cols, rows,
      solidTiles: [3, 4, 5, 6, 7, 8, 9, 11, 12, 13],
      spawn: { x: 16 * 16, y: 17 * 16 },
      ground: g.ground,
      objects: g.objects,
      relics: [],
      inspectables: [
        { id: 'insp_2a', name: 'Estrado real', x: 16 * 16, y: 7 * 16, text: 'Zona ceremonial donde se ostentaba el poder real. Según la tradición, Tarquinio el Soberbio ocupó el trono sin ratificación senatorial ni voto popular.' },
        { id: 'insp_2b', name: 'Pebetero de bronce', x: 8 * 16, y: 9 * 16, text: 'Brilla con luz cálida en la sala. La historiografía señala tensiones dinásticas y rupturas de legitimidad en el paso hacia el último rey.' }
      ],
      npcs: [
        { id: 'brutus_npc', name: 'Lucio Junio Bruto', roleLabel: 'Personaje histórico', description: 'Pariente cercano que observa con cautela el palacio.', portraitId: 'brutus', sprite: 'brutus', x: 13 * 16, y: 11 * 16, waypoints: [{ x: 13 * 16, y: 11 * 16 }, { x: 20 * 16, y: 11 * 16 }] },
        { id: 'guard_npc', name: 'Centurión Quinto', roleLabel: 'Soldado', description: 'Custodia los accesos principales del recinto.', portraitId: 'soldier', sprite: 'soldier', x: 18 * 16, y: 15 * 16, waypoints: [] }
      ]
    };
  }

  // 3. FORO ROMANO
  {
    const g = createBaseGrid(cols, rows, 2, 5);
    paintRect(g, cols, 5, 5, 28, 18, 2);
    paintRect(g, cols, 15, 3, 18, 21, 1);
    setObj(g, cols, 8, 6, 5);
    setObj(g, cols, 12, 6, 5);
    setObj(g, cols, 21, 6, 5);
    setObj(g, cols, 25, 6, 5);
    setObj(g, cols, 10, 12, 13);
    setObj(g, cols, 23, 12, 13);
    setObj(g, cols, 7, 16, 6);
    setObj(g, cols, 26, 16, 8);
    setObj(g, cols, 4, 8, 7);
    setObj(g, cols, 29, 8, 7);

    maps[3] = {
      id: 3,
      name: 'FORO ROMANO',
      timeOfDay: 'Mediodía luminoso',
      ambientOverlay: 'rgba(255, 245, 210, 0.05)',
      cols, rows,
      solidTiles: [3, 4, 5, 6, 7, 8, 9, 11, 12, 13],
      spawn: { x: 16 * 16, y: 15 * 16 },
      ground: g.ground,
      objects: g.objects,
      relics: [],
      inspectables: [
        { id: 'insp_3a', name: 'Tribuna cívica del Foro', x: 10 * 16, y: 12 * 16, text: 'Espacio público central de Roma. Bajo Tarquinio el Soberbio, el Senado perdió peso deliberativo frente a decisiones unilaterales del rey.' },
        { id: 'insp_3b', name: 'Puesto de abastecimiento', x: 7 * 16, y: 16 * 16, text: 'El Foro unía política, religión y comercio. La investigación histórica destaca el desarrollo urbano del siglo VI a. C. junto al endurecimiento del poder real.' }
      ],
      npcs: [
        { id: 'merchant_npc', name: 'Marco Aurelio Celsio', roleLabel: 'Comerciante', description: 'Comerciante afectado por los tributos y cargas.', portraitId: 'merchant', sprite: 'merchant', x: 9 * 16, y: 16 * 16, waypoints: [{ x: 9 * 16, y: 16 * 16 }, { x: 13 * 16, y: 16 * 16 }] },
        { id: 'scribe_npc', name: 'Publio Valerio', roleLabel: 'Ciudadano romano', description: 'Observa los cambios en la vida pública del Foro.', portraitId: 'citizen1', sprite: 'citizen1', x: 21 * 16, y: 10 * 16, waypoints: [] }
      ]
    };
  }

  // 4. CAPITOLIO Y TEMPLO DE JÚPITER
  {
    const g = createBaseGrid(cols, rows, 0, 7);
    paintRect(g, cols, 8, 4, 25, 19, 2);
    paintRect(g, cols, 11, 5, 22, 6, 2, 4);
    paintRect(g, cols, 11, 7, 22, 7, 2, 3);
    setObj(g, cols, 11, 8, 5);
    setObj(g, cols, 14, 8, 5);
    setObj(g, cols, 19, 8, 5);
    setObj(g, cols, 22, 8, 5);
    setObj(g, cols, 10, 12, 11);
    setObj(g, cols, 11, 12, 11);
    setObj(g, cols, 22, 12, 11);
    setObj(g, cols, 23, 12, 11);
    setObj(g, cols, 6, 10, 7);
    setObj(g, cols, 27, 10, 7);
    setObj(g, cols, 9, 17, 9);
    setObj(g, cols, 24, 17, 9);

    maps[4] = {
      id: 4,
      name: 'CAPITOLIO Y TEMPLO DE JÚPITER',
      timeOfDay: 'Media tarde',
      ambientOverlay: 'rgba(242, 178, 102, 0.14)',
      cols, rows,
      solidTiles: [3, 4, 5, 6, 7, 8, 9, 11, 12, 13],
      spawn: { x: 16 * 16, y: 15 * 16 },
      ground: g.ground,
      objects: g.objects,
      relics: [],
      inspectables: [
        { id: 'insp_4a', name: 'Sillares de toba en el Capitolio', x: 10 * 16, y: 12 * 16, text: 'Bloques dispuestos para la gran obra capitolina. La tradición vincula a Tarquinio con el impulso del templo de Júpiter Óptimo Máximo y grandes obras públicas.' },
        { id: 'insp_4b', name: 'Columnata del santuario', x: 14 * 16, y: 8 * 16, text: 'La arqueología respalda la monumentalidad del templo arcaico en el Capitolio, consagrado ya en los inicios de la República.' }
      ],
      npcs: [
        { id: 'craftsman_npc', name: 'Tito Flavio', roleLabel: 'Cantero', description: 'Maestro de obra en las construcciones de la colina.', portraitId: 'citizen1', sprite: 'citizen1', x: 13 * 16, y: 13 * 16, waypoints: [{ x: 13 * 16, y: 13 * 16 }, { x: 19 * 16, y: 13 * 16 }] },
        { id: 'sibyl_npc', name: 'Sibila de Cumas', roleLabel: 'Personaje histórico', description: 'Vinculada a la tradición de los libros proféticos.', portraitId: 'sibyl', sprite: 'sibyl', x: 24 * 16, y: 10 * 16, waypoints: [] }
      ]
    };
  }

  // 5. CALLES CON CIUDADANOS DESCONTENTOS
  {
    const g = createBaseGrid(cols, rows, 0, 7);
    paintRect(g, cols, 4, 9, 29, 14, 1);
    paintRect(g, cols, 15, 4, 18, 19, 1);
    paintRect(g, cols, 6, 4, 12, 5, 0, 4);
    paintRect(g, cols, 6, 6, 12, 7, 0, 3);
    paintRect(g, cols, 21, 4, 27, 5, 0, 4);
    paintRect(g, cols, 21, 6, 27, 7, 0, 3);
    setObj(g, cols, 8, 16, 6);
    setObj(g, cols, 25, 16, 6);
    setObj(g, cols, 12, 15, 13);
    setObj(g, cols, 21, 15, 9);

    maps[5] = {
      id: 5,
      name: 'CALLES CON CIUDADANOS DESCONTENTOS',
      timeOfDay: 'Atardecer cobrizo',
      ambientOverlay: 'rgba(198, 96, 62, 0.22)',
      cols, rows,
      solidTiles: [3, 4, 5, 6, 7, 8, 9, 11, 12, 13],
      spawn: { x: 16 * 16, y: 12 * 16 },
      ground: g.ground,
      objects: g.objects,
      relics: [],
      inspectables: [
        { id: 'insp_5a', name: 'Muro de esquina con quejas', x: 12 * 16, y: 15 * 16, text: 'En los barrios se comenta el cansancio por las cargas de trabajo, las levas y la falta de participación cívica.' }
      ],
      npcs: [
        { id: 'merchant_npc', name: 'Marco Aurelio Celsio', roleLabel: 'Comerciante', description: 'Testigo del impacto económico sobre los vecinos.', portraitId: 'merchant', sprite: 'merchant', x: 9 * 16, y: 11 * 16, waypoints: [] },
        { id: 'craftsman_npc', name: 'Tito Flavio', roleLabel: 'Cantero', description: 'Testigo de las duras jornadas en las obras.', portraitId: 'citizen1', sprite: 'citizen1', x: 23 * 16, y: 11 * 16, waypoints: [] },
        { id: 'collatinus_npc', name: 'Lucio Tarquinio Colatino', roleLabel: 'Personaje histórico', description: 'Noble que comparte el malestar aristocrático.', portraitId: 'collatinus', sprite: 'collatinus', x: 16 * 16, y: 8 * 16, waypoints: [] },
        { id: 'guard_npc', name: 'Centurión Quinto', roleLabel: 'Soldado', description: 'Vigila los corrillos al caer la tarde.', portraitId: 'soldier', sprite: 'soldier', x: 20 * 16, y: 13 * 16, waypoints: [] }
      ]
    };
  }

  // 6. CASA DE LUCRECIA
  {
    const g = createBaseGrid(cols, rows, 0, 7);
    paintRect(g, cols, 9, 5, 24, 18, 10);
    paintRect(g, cols, 15, 16, 18, 21, 1);
    paintRect(g, cols, 11, 5, 22, 6, 10, 4);
    paintRect(g, cols, 11, 7, 22, 7, 10, 3);
    setObj(g, cols, 16, 11, 8);
    setObj(g, cols, 11, 10, 9);
    setObj(g, cols, 22, 10, 9);
    setObj(g, cols, 11, 15, 12);
    setObj(g, cols, 22, 15, 12);
    setObj(g, cols, 5, 8, 7);
    setObj(g, cols, 28, 8, 7);

    maps[6] = {
      id: 6,
      name: 'CASA DE LUCRECIA',
      timeOfDay: 'Crepúsculo suave',
      ambientOverlay: 'rgba(92, 68, 118, 0.24)',
      cols, rows,
      solidTiles: [3, 4, 5, 6, 7, 8, 9, 11, 12, 13],
      spawn: { x: 16 * 16, y: 15 * 16 },
      ground: g.ground,
      objects: g.objects,
      relics: [],
      inspectables: [
        { id: 'insp_6a', name: 'Impluvium del atrio', x: 16 * 16, y: 11 * 16, text: 'El atrio doméstico en silencio. En la tradición romana, el episodio de Lucrecia actuó como detonante moral y político contra la familia real.' },
        { id: 'insp_6b', name: 'Lámpara del crepúsculo', x: 11 * 16, y: 15 * 16, text: 'Los historiadores interpretan el relato de Lucrecia como una narración tradicional posterior que simbolizó el rechazo a la arbitrariedad real.' }
      ],
      npcs: [
        { id: 'collatinus_npc', name: 'Lucio Tarquinio Colatino', roleLabel: 'Personaje histórico', description: 'Exige justicia tras el agravio en su hogar.', portraitId: 'collatinus', sprite: 'collatinus', x: 14 * 16, y: 12 * 16, waypoints: [] },
        { id: 'citizen_npc', name: 'Claudia', roleLabel: 'Ciudadana romana', description: 'Recoge el impacto del suceso en la ciudad.', portraitId: 'citizen2', sprite: 'citizen2', x: 19 * 16, y: 12 * 16, waypoints: [] }
      ]
    };
  }

  // 7. ESPACIO DE REUNIÓN DE LOS REBELDES
  {
    const g = createBaseGrid(cols, rows, 0, 7);
    paintRect(g, cols, 8, 6, 25, 17, 1);
    paintRect(g, cols, 15, 16, 18, 21, 1);
    setObj(g, cols, 9, 7, 12);
    setObj(g, cols, 24, 7, 12);
    setObj(g, cols, 9, 16, 12);
    setObj(g, cols, 24, 16, 12);
    setObj(g, cols, 16, 11, 13);
    setObj(g, cols, 6, 9, 7);
    setObj(g, cols, 27, 9, 7);
    setObj(g, cols, 6, 15, 7);
    setObj(g, cols, 27, 15, 7);

    maps[7] = {
      id: 7,
      name: 'REUNIÓN DE LOS REBELDES',
      timeOfDay: 'Noche serena',
      ambientOverlay: 'rgba(24, 28, 56, 0.42)',
      cols, rows,
      solidTiles: [3, 4, 5, 6, 7, 8, 9, 11, 12, 13],
      spawn: { x: 16 * 16, y: 14 * 16 },
      ground: g.ground,
      objects: g.objects,
      relics: [],
      inspectables: [
        { id: 'insp_7a', name: 'Piedra de juramento', x: 16 * 16, y: 11 * 16, text: 'Punto de encuentro discreto. La tradición sitúa a Lucio Junio Bruto impulsando la sublevación y cerrando las puertas de Roma a Tarquinio.' }
      ],
      npcs: [
        { id: 'brutus_npc', name: 'Lucio Junio Bruto', roleLabel: 'Personaje histórico', description: 'Coordina el levantamiento contra el rey.', portraitId: 'brutus', sprite: 'brutus', x: 14 * 16, y: 11 * 16, waypoints: [] },
        { id: 'collatinus_npc', name: 'Lucio Tarquinio Colatino', roleLabel: 'Personaje histórico', description: 'Aliado en la conjura contra los Tarquinios.', portraitId: 'collatinus', sprite: 'collatinus', x: 19 * 16, y: 11 * 16, waypoints: [] },
        { id: 'scribe_npc', name: 'Publio Valerio', roleLabel: 'Ciudadano romano', description: 'Aporta respaldo cívico al plan.', portraitId: 'citizen1', sprite: 'citizen1', x: 16 * 16, y: 9 * 16, waypoints: [] }
      ]
    };
  }

  // 8. ROMA TRAS EL ESTABLECIMIENTO DE LA REPÚBLICA
  {
    const g = createBaseGrid(cols, rows, 2, 7);
    paintRect(g, cols, 5, 5, 28, 18, 2);
    paintRect(g, cols, 15, 3, 18, 21, 1);
    setObj(g, cols, 9, 6, 5);
    setObj(g, cols, 13, 6, 5);
    setObj(g, cols, 20, 6, 5);
    setObj(g, cols, 24, 6, 5);
    setObj(g, cols, 16, 10, 13);
    setObj(g, cols, 8, 14, 9);
    setObj(g, cols, 25, 14, 9);
    setObj(g, cols, 12, 16, 8);
    setObj(g, cols, 4, 7, 7);
    setObj(g, cols, 29, 7, 7);

    maps[8] = {
      id: 8,
      name: 'ROMA · INICIO DE LA REPÚBLICA',
      timeOfDay: 'Amanecer claro',
      ambientOverlay: 'rgba(255, 232, 185, 0.09)',
      cols, rows,
      solidTiles: [3, 4, 5, 6, 7, 8, 9, 11, 12, 13],
      spawn: { x: 16 * 16, y: 14 * 16 },
      ground: g.ground,
      objects: g.objects,
      relics: [],
      inspectables: [
        { id: 'insp_8a', name: 'Inscripción cívica del 509 a. C.', x: 16 * 16, y: 10 * 16, text: 'Con la expulsión de Tarquinio el Soberbio, fechada tradicionalmente en el 509 a. C., Roma sustituye la monarquía por magistraturas compartidas como el consulado.' }
      ],
      npcs: [
        { id: 'brutus_npc', name: 'Lucio Junio Bruto', roleLabel: 'Personaje histórico', description: 'Uno de los primeros cónsules en la tradición.', portraitId: 'brutus', sprite: 'brutus', x: 14 * 16, y: 11 * 16, waypoints: [] },
        { id: 'collatinus_npc', name: 'Lucio Tarquinio Colatino', roleLabel: 'Personaje histórico', description: 'Compañero de magistratura en el inicio republicano.', portraitId: 'collatinus', sprite: 'collatinus', x: 19 * 16, y: 11 * 16, waypoints: [] },
        { id: 'sibyl_npc', name: 'Sibila de Cumas', roleLabel: 'Personaje histórico', description: 'Observa el nuevo rumbo institucional de Roma.', portraitId: 'sibyl', sprite: 'sibyl', x: 24 * 16, y: 11 * 16, waypoints: [] },
        { id: 'merchant_npc', name: 'Marco Aurelio Celsio', roleLabel: 'Comerciante', description: 'Confía en un marco de mayor equilibrio cívico.', portraitId: 'merchant', sprite: 'merchant', x: 10 * 16, y: 14 * 16, waypoints: [] }
      ]
    };
  }

  return maps;
}

export const CHAPTER_MAPS = buildAllMaps();
