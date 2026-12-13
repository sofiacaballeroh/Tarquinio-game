export const NPC_CONVERSATIONS = {
  scribe_npc: {
    getLines(quests) {
      const count = quests.foundRelics.size;
      if (count < 4) {
        return [
          'Publio Valerio: Saludos, viajero. En la Roma arcaica, el rey gobernaba junto al Senado y las asambleas cívicas.',
          `Has reunido ${count} de 4 objetos clave por las calles. Examina los objetos brillantes pulsando [E] y abre Misiones cuando estés listo.`
        ];
      }
      return [
        'Publio Valerio: ¡Has reunido los 4 objetos de la tradición cívica romana!',
        'Abre el menú de Misiones o el desafío del Capítulo 1 para completar esta etapa.'
      ];
    }
  },

  citizen_npc: {
    getLines(quests) {
      const ch = quests.currentChapter;
      if (ch === 6) {
        return [
          'Claudia: En casa de Lucrecia el ambiente está cargado de tristeza e indignación.',
          'Revisa la actividad del Capítulo 6 para ordenar cronológicamente lo ocurrido.'
        ];
      }
      return [
        'Claudia: Las calles y el mercado muestran cómo vive la gente común bajo la monarquía.',
        'Recuerda que puedes examinar fuentes, puestos y detalles de cada zona pulsando [E].'
      ];
    }
  },

  brutus_npc: {
    getLines(quests) {
      const ch = quests.currentChapter;
      if (ch === 2) {
        return [
          'Lucio Junio Bruto: Tarquinio busca el trono apartándose de las normas habituales de legitimidad.',
          'Prepara tu análisis en el desafío del Capítulo 2 sobre cómo se produce el ascenso al poder.'
        ];
      }
      if (ch === 7) {
        return [
          'Lucio Junio Bruto: Ha llegado el momento de coordinar la respuesta en el Foro, el ejército y las murallas.',
          'Completa el desafío del Capítulo 7 para cerrar el paso a Tarquinio.'
        ];
      }
      if (ch === 8) {
        return [
          'Lucio Junio Bruto: Con la expulsión de Tarquinio, Roma inicia una etapa de magistraturas compartidas y control mutuo.',
          'Completa el Capítulo 8 para cerrar la crónica del tránsito hacia la República.'
        ];
      }
      return [
        'Lucio Junio Bruto: Observo con atención cómo evoluciona el poder en Roma.'
      ];
    }
  },

  guard_npc: {
    getLines() {
      return [
        'Centurión Quinto: Mantengo el orden en este sector de la ciudad.',
        'El poder real y la disciplina militar marcan el día a día en estos momentos.'
      ];
    }
  },

  merchant_npc: {
    getLines(quests) {
      quests.recordWitness('merchant_npc');
      return [
        'Marco Aurelio Celsio: Los tributos y el control sobre los intercambios pesan cada vez más sobre quienes trabajamos en el Foro y los barrios.',
        'He añadido mi testimonio sobre el impacto económico al informe de la ciudad.'
      ];
    }
  },

  craftsman_npc: {
    getLines(quests) {
      quests.recordWitness('craftsman_npc');
      return [
        'Tito Flavio: Las obras del Capitolio y del templo muestran la ambición constructora de Roma, pero exigen un esfuerzo enorme a los trabajadores.',
        'He registrado mi testimonio sobre las jornadas de obra.'
      ];
    }
  },

  sibyl_npc: {
    getLines(quests) {
      const ch = quests.currentChapter;
      if (ch === 4) {
        return [
          'Sibila de Cumas: Los grandes santuarios como el Templo de Júpiter Capitolino marcan el horizonte religioso y cívico de Roma.',
          'En la tradición romana, los libros sibilinos acompañan los momentos decisivos de la ciudad.'
        ];
      }
      return [
        'Sibila de Cumas: La historia de Roma avanza entre la tradición transmitida y las pruebas que confirman los restos del pasado.'
      ];
    }
  },

  collatinus_npc: {
    getLines(quests) {
      quests.recordWitness('collatinus_npc');
      const ch = quests.currentChapter;
      if (ch === 6) {
        return [
          'Lucio Tarquinio Colatino: Lo ocurrido en mi hogar en Colatia ha quebrado cualquier lealtad posible hacia la familia real.',
          'Ordena los hechos en la actividad del Capítulo 6 para reconstruir el relato.'
        ];
      }
      return [
        'Lucio Tarquinio Colatino: Entre los nobles y los ciudadanos crece el rechazo frente a los abusos del poder real.',
        'Mi testimonio ha quedado sumado al registro de la oposición.'
      ];
    }
  }
};
