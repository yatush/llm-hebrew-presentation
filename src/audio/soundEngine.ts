/**
 * 100% Procedural Web Audio API Music & SFX Synthesizer (zero external MP3s, works offline!)
 * Provides mood-based subtle classroom background music + crisp interactive sound effects.
 */

export type MusicMood = 'mystery' | 'discovery' | 'finale';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private isMusicOn = false;
  private isSfxOn = true;
  private currentMood: MusicMood = 'mystery';
  private loopTimer: number | null = null;
  private stepIdx = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.85;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.16;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.28;
      this.sfxGain.connect(this.masterGain);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMood(mood: MusicMood) {
    if (this.currentMood === mood) return;
    this.currentMood = mood;
    if (this.isMusicOn) {
      this.stopLoop();
      this.startLoop();
    }
  }

  toggleMusic(): boolean {
    this.isMusicOn = !this.isMusicOn;
    if (this.isMusicOn) {
      this.ensureContext();
      this.startLoop();
    } else {
      this.stopLoop();
    }
    return this.isMusicOn;
  }

  getMusicEnabled(): boolean {
    return this.isMusicOn;
  }

  toggleSfx(): boolean {
    this.isSfxOn = !this.isSfxOn;
    return this.isSfxOn;
  }

  private startLoop() {
    this.stopLoop();
    const tempoMs = this.currentMood === 'finale' ? 420 : this.currentMood === 'mystery' ? 680 : 580;

    // Frequencies for atmospheric ambient arpeggios
    const scales: Record<MusicMood, number[]> = {
      // D minor 9 mysterious detective vibe
      mystery: [146.83, 220.0, 261.63, 329.63, 293.66, 220.0, 174.61, 261.63],
      // C major 9 / F major 7 warm wonder vibe
      discovery: [261.63, 329.63, 392.0, 493.88, 349.23, 440.0, 523.25, 392.0],
      // Energetic bright electronic finale
      finale: [293.66, 369.99, 440.0, 587.33, 493.88, 440.0, 369.99, 554.37],
    };

    const playStep = () => {
      if (!this.isMusicOn) return;
      const ctx = this.ensureContext();
      if (!ctx || !this.musicGain) return;

      const notes = scales[this.currentMood];
      const freq = notes[this.stepIdx % notes.length];
      this.stepIdx++;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const env = ctx.createGain();

      osc.type = this.currentMood === 'mystery' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(this.currentMood === 'mystery' ? 750 : 1200, now);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(0.28, now + 0.08);
      env.gain.exponentialRampToValueAtTime(0.0001, now + (tempoMs / 1000) * 1.8);

      osc.connect(filter);
      filter.connect(env);
      env.connect(this.musicGain);

      osc.start(now);
      osc.stop(now + (tempoMs / 1000) * 2.0);

      // Soft bass pad every 4 notes
      if (this.stepIdx % 4 === 1) {
        const bass = ctx.createOscillator();
        const bEnv = ctx.createGain();
        bass.type = 'sine';
        bass.frequency.setValueAtTime(freq / 2, now);
        bEnv.gain.setValueAtTime(0.0001, now);
        bEnv.gain.exponentialRampToValueAtTime(0.22, now + 0.25);
        bEnv.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
        bass.connect(bEnv);
        bEnv.connect(this.musicGain);
        bass.start(now);
        bass.stop(now + 2.3);
      }
    };

    playStep();
    this.loopTimer = window.setInterval(playStep, tempoMs);
  }

  private stopLoop() {
    if (this.loopTimer !== null) {
      clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
  }

  playPop() {
    if (!this.isSfxOn) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.06);
    env.gain.setValueAtTime(0.2, now);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  playTransition() {
    if (!this.isSfxOn) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    [392, 523.25].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.05);
      env.gain.setValueAtTime(0.001, now + idx * 0.05);
      env.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.05 + 0.03);
      env.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.05 + 0.22);
      osc.connect(env);
      env.connect(this.sfxGain!);
      osc.start(now + idx * 0.05);
      osc.stop(now + idx * 0.05 + 0.25);
    });
  }

  playCheckIn() {
    if (!this.isSfxOn) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    // Mysterious detective radar chime
    [329.63, 440, 659.25].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.09);
      env.gain.setValueAtTime(0.001, now + i * 0.09);
      env.gain.exponentialRampToValueAtTime(0.22, now + i * 0.09 + 0.03);
      env.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.45);
      osc.connect(env);
      env.connect(this.sfxGain!);
      osc.start(now + i * 0.09);
      osc.stop(now + i * 0.09 + 0.48);
    });
  }

  playRevealFanfare() {
    if (!this.isSfxOn) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    // Dramatic magical shimmer + triumphant major 9th chord!
    const chord = [261.63, 329.63, 392.0, 493.88, 587.33, 783.99, 1046.5];
    chord.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = i < 3 ? 'triangle' : 'sine';
      const start = now + i * 0.07;
      osc.frequency.setValueAtTime(freq, start);
      env.gain.setValueAtTime(0.001, start);
      env.gain.exponentialRampToValueAtTime(0.22, start + 0.08);
      env.gain.exponentialRampToValueAtTime(0.001, start + 1.8);
      osc.connect(env);
      env.connect(this.sfxGain!);
      osc.start(start);
      osc.stop(start + 1.85);
    });
  }
}

export const soundEngine = new SoundEngine();
