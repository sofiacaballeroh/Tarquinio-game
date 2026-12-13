export class AudioSystem {
  constructor(enabled = true) {
    this.enabled = enabled;
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.ambienceGain = null;

    this.currentMood = null;
    this.musicTimer = null;
    this.noteStep = 0;
    this.stepSoundTimer = 0;
    this.ambienceNode = null;
  }

  ensureContext() {
    if (!this.enabled) return false;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.45;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.22;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.35;
      this.sfxGain.connect(this.masterGain);

      this.ambienceGain = this.ctx.createGain();
      this.ambienceGain.gain.value = 0.08;
      this.ambienceGain.connect(this.masterGain);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return true;
  }

  setEnabled(value) {
    this.enabled = Boolean(value);
    if (!this.enabled) {
      this.stopMusicLoop();
      this.stopAmbience();
      if (this.ctx && this.masterGain) {
        this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04);
      }
    } else {
      if (this.ensureContext()) {
        this.masterGain.gain.setTargetAtTime(0.45, this.ctx.currentTime, 0.05);
        const mood = this.currentMood || 'roman_calm';
        this.currentMood = null;
        this.setMusicMood(mood);
      }
    }
  }

  setMusicMood(mood) {
    if (this.currentMood === mood && this.musicTimer) return;
    this.currentMood = mood;
    this.noteStep = 0;
    this.stopMusicLoop();

    if (!this.enabled || !this.ensureContext()) return;

    const scales = {
      title: [164.81, 196.0, 220.0, 246.94, 293.66, 246.94, 220.0, 174.61],
      roman_calm: [146.83, 174.61, 196.0, 220.0, 261.63, 220.0, 196.0, 164.81],
      dramatic: [130.81, 138.59, 164.81, 196.0, 174.61, 164.81, 146.83, 130.81],
      minigame: [196.0, 220.0, 261.63, 293.66, 329.63, 293.66, 261.63, 220.0],
      republic: [196.0, 246.94, 293.66, 329.63, 392.0, 329.63, 293.66, 246.94]
    };

    const intervals = {
      title: 520,
      roman_calm: 580,
      dramatic: 460,
      minigame: 360,
      republic: 440
    };

    const notes = scales[mood] || scales.roman_calm;
    const tempo = intervals[mood] || 550;

    this.musicTimer = setInterval(() => {
      if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
      const freq = notes[this.noteStep % notes.length];
      this.playWarmNote(freq, (tempo / 1000) * 0.85, mood === 'dramatic' ? 'sawtooth' : 'triangle');
      this.noteStep += 1;
    }, tempo);
  }

  playWarmNote(freq, duration, waveType = 'triangle') {
    if (!this.ctx || !this.musicGain) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = waveType;
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(waveType === 'sawtooth' ? 680 : 920, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  stopMusicLoop() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  setStreetAmbience(active, isBustlingMarket = false) {
    if (!active || !this.enabled || !this.ensureContext()) {
      this.stopAmbience();
      return;
    }

    if (this.ambienceNode) {
      this.stopAmbience();
    }

    const bufferSize = this.ctx.sampleRate * 2;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let lastOut = 0;

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.04 * white) / 1.04;
      lastOut = data[i];
      data[i] *= 2.5;
    }

    const source = this.ctx.createBufferSource();
    source.buffer = noiseBuffer;
    source.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(isBustlingMarket ? 420 : 260, this.ctx.currentTime);
    filter.Q.setValueAtTime(isBustlingMarket ? 1.1 : 0.7, this.ctx.currentTime);

    this.ambienceGain.gain.setValueAtTime(isBustlingMarket ? 0.11 : 0.06, this.ctx.currentTime);

    source.connect(filter);
    filter.connect(this.ambienceGain);
    source.start();

    this.ambienceNode = source;
  }

  stopAmbience() {
    if (this.ambienceNode) {
      try {
        this.ambienceNode.stop();
        this.ambienceNode.disconnect();
      } catch {
        // Ignorar
      }
      this.ambienceNode = null;
    }
  }

  updateFootsteps(dt, isMoving) {
    if (!isMoving || !this.enabled) {
      this.stepSoundTimer = 0;
      return;
    }

    this.stepSoundTimer += dt;
    if (this.stepSoundTimer >= 0.30) {
      this.stepSoundTimer = 0;
      this.playFootstep();
    }
  }

  playFootstep() {
    if (!this.enabled || !this.ensureContext()) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    const baseFreq = 95 + Math.random() * 25;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.055);

    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.065);
  }

  playInteract(kind = 'talk') {
    if (!this.enabled || !this.ensureContext()) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    if (kind === 'relic') {
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.setValueAtTime(587.33, now + 0.07);
    } else if (kind === 'advance') {
      osc.frequency.setValueAtTime(360, now);
      osc.frequency.setValueAtTime(420, now + 0.04);
    } else {
      osc.frequency.setValueAtTime(310, now);
      osc.frequency.setValueAtTime(392, now + 0.06);
    }

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.15);
  }

  playMinigameOutcome(success) {
    if (!this.enabled || !this.ensureContext()) return;
    const now = this.ctx.currentTime;

    const notes = success
      ? [261.63, 329.63, 392.0, 523.25]
      : [220.0, 185.0, 155.56];

    notes.forEach((freq, idx) => {
      const start = now + idx * 0.09;
      const dur = success ? 0.18 : 0.16;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.22, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(start);
      osc.stop(start + dur + 0.02);
    });
  }
}
