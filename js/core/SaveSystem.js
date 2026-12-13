const STORAGE_KEY = 'tarquinio_rpg_save_v1';
const AUDIO_KEY = 'tarquinio_rpg_audio_v1';

export class SaveSystem {
  static load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return null;

      const currentChapter = Number.isInteger(parsed.currentChapter)
        ? Math.min(8, Math.max(1, parsed.currentChapter))
        : 1;

      const maxUnlockedChapter = Number.isInteger(parsed.maxUnlockedChapter)
        ? Math.min(8, Math.max(currentChapter, parsed.maxUnlockedChapter))
        : currentChapter;

      return {
        currentChapter,
        maxUnlockedChapter,
        completedChapters: Array.isArray(parsed.completedChapters)
          ? parsed.completedChapters.filter((n) => Number.isInteger(n) && n >= 1 && n <= 8)
          : [],
        completedMinigames: Array.isArray(parsed.completedMinigames)
          ? parsed.completedMinigames.filter((n) => Number.isInteger(n) && n >= 1 && n <= 8)
          : [],
        foundRelics: Array.isArray(parsed.foundRelics)
          ? parsed.foundRelics.filter((s) => typeof s === 'string')
          : [],
        interviewedWitnesses: Array.isArray(parsed.interviewedWitnesses)
          ? parsed.interviewedWitnesses.filter((s) => typeof s === 'string')
          : [],
        rewards: Array.isArray(parsed.rewards)
          ? parsed.rewards.filter((s) => typeof s === 'string')
          : [],
        badges: Array.isArray(parsed.badges)
          ? parsed.badges.filter((s) => typeof s === 'string')
          : [],
        endingSeen: Boolean(parsed.endingSeen),
        playerX: typeof parsed.playerX === 'number' && Number.isFinite(parsed.playerX) ? parsed.playerX : 256,
        playerY: typeof parsed.playerY === 'number' && Number.isFinite(parsed.playerY) ? parsed.playerY : 176
      };
    } catch {
      return null;
    }
  }

  static save(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  }

  static clear() {
    try {
      localStorage.removeItem(STORAGE_KEY);
      return true;
    } catch {
      return false;
    }
  }

  static loadAudioEnabled() {
    try {
      const val = localStorage.getItem(AUDIO_KEY);
      return val === null ? true : val === 'true';
    } catch {
      return true;
    }
  }

  static saveAudioEnabled(enabled) {
    try {
      localStorage.setItem(AUDIO_KEY, String(Boolean(enabled)));
    } catch {
      // Ignora error
    }
  }
}
