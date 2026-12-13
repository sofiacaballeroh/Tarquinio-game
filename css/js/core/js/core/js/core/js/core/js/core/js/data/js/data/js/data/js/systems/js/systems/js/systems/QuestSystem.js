export const CHAPTERS_DATA = [
  {
    number: 1,
    title: 'ROMA MONÁRQUICA',
    intro: 'Roma crece junto al Tíber bajo una monarquía donde el rey convive con el Senado y las asambleas.',
    objectiveText: 'Habla con Publio Valerio y reúne las 4 reliquias cívicas en las calles.',
    minigameTitle: 'Reliquias de la Roma Arcaica',
    rewardText: 'Sello Cívico de la Roma Arcaica',
    badgeId: 'badge_ch1',
    badgeTitle: 'Custodio de la Roma Arcaica',
    badgeDesc: 'Reuniste los símbolos de las instituciones cívicas y religiosas de la monarquía temprana.'
  },
  {
    number: 2,
    title: 'EL ASCENSO AL PODER',
    intro: 'Tarquinio reclama el trono rompiendo las normas tradicionales de sucesión y legitimidad.',
    objectiveText: 'Consulta a Lucio Junio Bruto en el Palacio Real y supera el desafío del ascenso.',
    minigameTitle: 'La Ruta al Trono',
    rewardText: 'Crónica de la Sucesión Real',
    badgeId: 'badge_ch2',
    badgeTitle: 'Ruptura de la Legitimidad',
    badgeDesc: 'Reconstruiste cómo Tarquinio el Soberbio accedió al trono al margen del cauce tradicional.'
  },
  {
    number: 3,
    title: 'EL REINADO',
    intro: 'Ya en el poder, Tarquinio gobierna sin contar con el Senado y refuerza su autoridad.',
    objectiveText: 'Habla con el comerciante Marco Aurelio y resuelve la audiencia en la Curia.',
    minigameTitle: 'Audiencia en la Curia',
    rewardText: 'Registro de Gobierno sin Senado',
    badgeId: 'badge_ch3',
    badgeTitle: 'Equilibrio en la Curia',
    badgeDesc: 'Analizaste la concentración del poder real y su impacto sobre el equilibrio institucional.'
  },
  {
    number: 4,
    title: 'LAS GRANDES CONSTRUCCIONES',
    intro: 'Se levanta el monumental Templo de Júpiter Capitolino con mano de obra y recursos de toda la ciudad.',
    objectiveText: 'Conversa con el cantero Tito Flavio y ensambla el Templo Capitolino.',
    minigameTitle: 'El Templo de Júpiter Capitolino',
    rewardText: 'Plano del Santuario Capitolino',
    badgeId: 'badge_ch4',
    badgeTitle: 'Arquitecto del Capitolio',
    badgeDesc: 'Levantaste la estructura del gran templo capitolino en la Roma del siglo VI a. C.'
  },
  {
    number: 5,
    title: 'EL DESCONTENTO',
    intro: 'El autoritarismo y las cargas alimentan la oposición de patricios y ciudadanos.',
    objectiveText: 'Habla con los 3 testigos del barrio y presenta el informe del descontento.',
    minigameTitle: 'Investigación del Descontento',
    rewardText: 'Informe de los Barrios de Roma',
    badgeId: 'badge_ch5',
    badgeTitle: 'Voz del Descontento',
    badgeDesc: 'Documentaste el malestar social y aristocrático generado por las cargas del reinado.'
  },
  {
    number: 6,
    title: 'LUCRECIA',
    intro: 'Un grave episodio en el entorno de la familia real conmociona a Roma y quiebra la lealtad al rey.',
    objectiveText: 'Habla con Colatino o Claudia y ordena cronológicamente los testimonios.',
    minigameTitle: 'Archivo Cronológico de Colatia',
    rewardText: 'Relato de Colatia y Juramento',
    badgeId: 'badge_ch6',
    badgeTitle: 'Testigo de Colatia',
    badgeDesc: 'Ordenaste la secuencia tradicional del episodio de Lucrecia como detonante de la crisis.'
  },
  {
    number: 7,
    title: 'LA REBELIÓN',
    intro: 'Lucio Junio Bruto encabeza la respuesta cívica y aristocrática para cerrar Roma al monarca.',
    objectiveText: 'Coordina con Bruto el bloqueo de los puntos clave de la ciudad.',
    minigameTitle: 'Las Puertas de Roma',
    rewardText: 'Acta del Levantamiento Cívico',
    badgeId: 'badge_ch7',
    badgeTitle: 'Guardianes de las Murallas',
    badgeDesc: 'Coordinaste los frentes clave de la rebelión que cerró el paso a Tarquinio.'
  },
  {
    number: 8,
    title: 'EL FIN DE LA MONARQUÍA',
    intro: 'Tarquinio es expulsado y nace la República romana (509 a. C.).',
    objectiveText: 'Completa la actividad final sobre la transición de la monarquía a la República.',
    minigameTitle: 'El Juramento del 509 a. C.',
    rewardText: 'Códice Completo de la Transición (509 a. C.)',
    badgeId: 'badge_ch8',
    badgeTitle: 'Fundador de la Memoria Republicana',
    badgeDesc: 'Completaste el recorrido de la caída de la monarquía y el nacimiento de la República.'
  }
];

export const BONUS_BADGES = [
  {
    id: 'badge_relics',
    title: 'Coleccionista Cívico',
    desc: 'Encontraste las 4 reliquias repartidas por las calles de Roma.'
  },
  {
    id: 'badge_witnesses',
    title: 'Cronista de Testimonios',
    desc: 'Recogiste los 3 testimonios ciudadanos y aristocráticos sobre el descontento.'
  }
];

export function getAllBadges() {
  return [
    ...CHAPTERS_DATA.map((c) => ({
      id: c.badgeId,
      title: c.badgeTitle,
      desc: c.badgeDesc,
      chapter: c.number
    })),
    ...BONUS_BADGES
  ];
}

export class QuestSystem {
  constructor(savedState = null) {
    this.currentChapter = savedState?.currentChapter || 1;
    this.maxUnlockedChapter = savedState?.maxUnlockedChapter || this.currentChapter;
    this.completedChapters = new Set(savedState?.completedChapters || []);
    this.completedMinigames = new Set(savedState?.completedMinigames || []);
    this.foundRelics = new Set(savedState?.foundRelics || []);
    this.interviewedWitnesses = new Set(savedState?.interviewedWitnesses || []);
    this.rewards = new Set(savedState?.rewards || []);
    this.badges = new Set(savedState?.badges || []);
    this.endingSeen = Boolean(savedState?.endingSeen);
    this.onChange = null;
    this.syncBonusBadges();
  }

  syncBonusBadges() {
    if (this.foundRelics.size >= 4) {
      this.badges.add('badge_relics');
    }
    if (this.interviewedWitnesses.size >= 3) {
      this.badges.add('badge_witnesses');
    }
  }

  getChapterData(num = this.currentChapter) {
    return CHAPTERS_DATA.find((c) => c.number === num) || CHAPTERS_DATA[0];
  }

  isChapterUnlocked(num) {
    return num <= this.maxUnlockedChapter || this.completedChapters.has(num);
  }

  selectChapter(num) {
    if (!this.isChapterUnlocked(num)) return false;
    this.currentChapter = num;
    this.notify();
    return true;
  }

  recordRelic(relicId) {
    if (!this.foundRelics.has(relicId)) {
      this.foundRelics.add(relicId);
      this.syncBonusBadges();
      this.notify();
      return true;
    }
    return false;
  }

  recordWitness(npcId) {
    const validWitnesses = ['merchant_npc', 'craftsman_npc', 'collatinus_npc'];
    if (validWitnesses.includes(npcId) && !this.interviewedWitnesses.has(npcId)) {
      this.interviewedWitnesses.add(npcId);
      this.syncBonusBadges();
      this.notify();
      return true;
    }
    return false;
  }

  completeChapter(chapterNum) {
    const chData = this.getChapterData(chapterNum);
    this.completedChapters.add(chapterNum);
    this.completedMinigames.add(chapterNum);

    if (chData?.rewardText) {
      this.rewards.add(chData.rewardText);
    }
    if (chData?.badgeId) {
      this.badges.add(chData.badgeId);
    }
    if (chapterNum === 8) {
      this.endingSeen = true;
    }

    if (chapterNum < 8) {
      const next = chapterNum + 1;
      if (next > this.maxUnlockedChapter) {
        this.maxUnlockedChapter = next;
      }
      if (chapterNum === this.currentChapter) {
        this.currentChapter = next;
      }
    }
    this.syncBonusBadges();
    this.notify();
  }

  isChapterCompleted(chapterNum) {
    return this.completedChapters.has(chapterNum);
  }

  isMinigameCompleted(chapterNum) {
    return this.completedMinigames.has(chapterNum);
  }

  getProgressPercent() {
    return Math.round((this.completedChapters.size / CHAPTERS_DATA.length) * 100);
  }

  serialize() {
    return {
      currentChapter: this.currentChapter,
      maxUnlockedChapter: this.maxUnlockedChapter,
      completedChapters: Array.from(this.completedChapters),
      completedMinigames: Array.from(this.completedMinigames),
      foundRelics: Array.from(this.foundRelics),
      interviewedWitnesses: Array.from(this.interviewedWitnesses),
      rewards: Array.from(this.rewards),
      badges: Array.from(this.badges),
      endingSeen: this.endingSeen
    };
  }

  notify() {
    if (typeof this.onChange === 'function') {
      this.onChange(this);
    }
  }
}
