import { VariableSlotId } from '@/types/learning';

/**
 * Procedural Web Audio API Sound Engine for RPL Playground.
 * Zero external audio files (zero 404s) — synthesizes warm, tactile wooden toy,
 * marimba, kalimba, and soft mechanical click sounds matching the low-poly park theme.
 */
class PlaygroundSoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private lastTickTime = 0;

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

    if (!AudioCtx) return null;

    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {
        // Ignore autoplay restriction until user interacts
      });
    }

    return this.ctx;
  }

  /**
   * Plays a warm marimba / wooden chime note with smooth exponential envelope.
   */
  private playTone(
    freq: number,
    options: {
      type?: OscillatorType;
      duration?: number;
      volume?: number;
      delay?: number;
      endFreq?: number;
      attack?: number;
    } = {}
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const {
      type = 'sine',
      duration = 0.16,
      volume = 0.14,
      delay = 0,
      endFreq,
      attack = 0.008,
    } = options;

    const startTime = ctx.currentTime + delay;
    const stopTime = startTime + duration;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), stopTime);
    }

    // Soft low-pass filter keeps sound warm and tactile (never harsh or piercing)
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2600, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, stopTime);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(stopTime + 0.02);
  }

  /**
   * Crisp wooden block click for UI buttons, tabs, and navbar navigation.
   */
  public playWoodClick(): void {
    this.playTone(520, {
      type: 'triangle',
      duration: 0.055,
      volume: 0.12,
      endFreq: 260,
      attack: 0.003,
    });
    this.playTone(1040, {
      type: 'sine',
      duration: 0.035,
      volume: 0.05,
      endFreq: 720,
      attack: 0.002,
    });
  }

  /**
   * Gentle soft pop when toggling sound ON so the user gets immediate confirmation.
   */
  public playSoundEnabledChime(): void {
    this.playTone(523.25, { type: 'sine', duration: 0.12, volume: 0.11, delay: 0 });
    this.playTone(659.25, { type: 'sine', duration: 0.16, volume: 0.12, delay: 0.06 });
  }

  /**
   * Warm ascending marimba arpeggio when entering Variable Lab or switching zones.
   */
  public playPortalEnter(enteringLab = true): void {
    const notes = enteringLab
      ? [392.0, 523.25, 659.25, 783.99] // G4 -> C5 -> E5 -> G5 (cheerful park welcome)
      : [659.25, 523.25, 392.0]; // E5 -> C5 -> G4 (returning to main park)

    notes.forEach((freq, i) => {
      this.playTone(freq, {
        type: 'triangle',
        duration: 0.18,
        volume: 0.11,
        delay: i * 0.055,
      });
    });
  }

  /**
   * Distinct pitch-tuned xylophone plink for selecting each of the 4 variable stations.
   */
  public playStationSelect(slotId: VariableSlotId): void {
    const pitchMap: Record<VariableSlotId, number> = {
      score: 523.25, // C5
      speed: 587.33, // D5
      playerName: 659.25, // E5
      isPortalReady: 783.99, // G5
    };
    const base = pitchMap[slotId] ?? 523.25;
    this.playTone(base, { type: 'triangle', duration: 0.11, volume: 0.12 });
    this.playTone(base * 1.5, {
      type: 'sine',
      duration: 0.14,
      volume: 0.06,
      delay: 0.025,
    });
  }

  /**
   * Throttled musical kalimba/marimba tick scaled to a 0..1 slider ratio.
   * Dragging a slider feels like running a finger across wooden chime bars!
   */
  public playValueTick(normalizedRatio: number): void {
    const now = performance.now();
    if (now - this.lastTickTime < 45) return;
    this.lastTickTime = now;

    // C-major pentatonic frequencies across two octaves
    const pentatonic = [
      261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0, 1046.5,
    ];
    const clamped = Math.max(0, Math.min(1, normalizedRatio));
    const idx = Math.round(clamped * (pentatonic.length - 1));
    const freq = pentatonic[idx];

    this.playTone(freq, {
      type: 'triangle',
      duration: 0.09,
      volume: 0.1,
      attack: 0.004,
    });
  }

  /**
   * Playful wooden block double-tap when updating a string variable.
   */
  public playStringPop(): void {
    this.playTone(440, {
      type: 'triangle',
      duration: 0.07,
      volume: 0.11,
      endFreq: 520,
    });
    this.playTone(659.25, {
      type: 'sine',
      duration: 0.12,
      volume: 0.09,
      delay: 0.055,
    });
  }

  /**
   * Mechanical wooden gate latch + tone when toggling a boolean variable.
   */
  public playSwitchToggle(isTrue: boolean): void {
    if (isTrue) {
      // Rising open latch chime
      this.playTone(440, { type: 'triangle', duration: 0.09, volume: 0.12, delay: 0 });
      this.playTone(659.25, { type: 'sine', duration: 0.18, volume: 0.13, delay: 0.06 });
      this.playTone(880, { type: 'sine', duration: 0.16, volume: 0.08, delay: 0.11 });
    } else {
      // Soft descending close click
      this.playTone(440, { type: 'triangle', duration: 0.08, volume: 0.11, delay: 0 });
      this.playTone(329.63, { type: 'triangle', duration: 0.12, volume: 0.1, delay: 0.055 });
    }
  }

  /**
   * Celebratory warm marimba/bell fanfare when completing a challenge or learning step.
   */
  public playChallengeSuccess(): void {
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((freq, idx) => {
      this.playTone(freq, {
        type: 'triangle',
        duration: idx === chord.length - 1 ? 0.42 : 0.18,
        volume: 0.13,
        delay: idx * 0.075,
      });
      this.playTone(freq * 2, {
        type: 'sine',
        duration: 0.2,
        volume: 0.04,
        delay: idx * 0.075 + 0.01,
      });
    });
  }

  /**
   * Gentle, encouraging two-note wooden "try again" nudge (never a harsh buzzer).
   */
  public playChallengeFail(): void {
    this.playTone(349.23, { type: 'triangle', duration: 0.13, volume: 0.11, delay: 0 });
    this.playTone(293.66, {
      type: 'triangle',
      duration: 0.2,
      volume: 0.1,
      delay: 0.11,
      endFreq: 261.63,
    });
  }

  /**
   * Soft hollow wooden knock when tapping a locked roadmap attraction.
   */
  public playLockedTap(): void {
    this.playTone(220, {
      type: 'triangle',
      duration: 0.06,
      volume: 0.12,
      endFreq: 160,
    });
    this.playTone(196, {
      type: 'triangle',
      duration: 0.07,
      volume: 0.09,
      delay: 0.07,
      endFreq: 145,
    });
  }

  /**
   * Soft descending sweep when resetting simulator values or progress.
   */
  public playResetWhoosh(): void {
    const notes = [659.25, 587.33, 523.25, 392.0];
    notes.forEach((freq, i) => {
      this.playTone(freq, {
        type: 'sine',
        duration: 0.12,
        volume: 0.08,
        delay: i * 0.038,
      });
    });
  }
}

export const playgroundSound = new PlaygroundSoundEngine();
