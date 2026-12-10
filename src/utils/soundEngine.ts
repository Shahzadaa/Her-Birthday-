let sharedAudioCtx: AudioContext | null = null;
let sfxMuted = false;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;

  try {
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      void sharedAudioCtx.resume();
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

export function setSfxMuted(muted: boolean): void {
  sfxMuted = muted;
}

export function isSfxMuted(): boolean {
  return sfxMuted;
}

function playSoftBellNote(
  ctx: AudioContext,
  dest: AudioNode,
  freq: number,
  startTime: number,
  duration: number,
  peakGain: number
): void {
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const gain = ctx.createGain();

  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(freq, startTime);

  osc2.type = 'triangle';
  osc2.frequency.setValueAtTime(freq * 2, startTime);

  const subGain = ctx.createGain();
  subGain.gain.setValueAtTime(0.14, startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc1.connect(gain);
  osc2.connect(subGain);
  subGain.connect(gain);
  gain.connect(dest);

  osc1.start(startTime);
  osc2.start(startTime);
  osc1.stop(startTime + duration + 0.02);
  osc2.stop(startTime + duration + 0.02);
}

function playFilteredNoise(
  ctx: AudioContext,
  dest: AudioNode,
  startTime: number,
  duration: number,
  startFreq: number,
  endFreq: number,
  q: number,
  peakGain: number
): void {
  const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    const env = Math.sin((Math.PI * i) / bufferSize);
    data[i] = (Math.random() * 2 - 1) * env;
  }

  const src = ctx.createBufferSource();
  src.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.setValueAtTime(q, startTime);
  filter.frequency.setValueAtTime(startFreq, startTime);
  filter.frequency.exponentialRampToValueAtTime(
    Math.max(80, endFreq),
    startTime + duration
  );

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(peakGain, startTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(dest);
  src.start(startTime);
}

/**
 * Cute, gentle synthesized balloon pop sound.
 * When isGrand is true (final Love balloon), layers a warm celebratory celesta chord.
 */
export function playBalloonPopSound(isGrand = false): void {
  if (sfxMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(isGrand ? 460 : 540, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.085);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(isGrand ? 0.28 : 0.2, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);

    playFilteredNoise(ctx, ctx.destination, now, 0.045, 1600, 900, 1.4, isGrand ? 0.18 : 0.12);

    if (isGrand) {
      // Emotional celebratory Fmaj7 sparkle chord
      [698.46, 880.0, 1046.5, 1318.51].forEach((freq, i) => {
        playSoftBellNote(ctx, ctx.destination, freq, now + 0.04 + i * 0.06, 1.35, 0.08);
      });
    }
  } catch {
    // Graceful no-op
  }
}

/**
 * Warm paper unfold + ascending harp sparkle when opening the birthday envelope.
 */
export function playEnvelopeOpenSound(): void {
  if (sfxMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    playFilteredNoise(ctx, ctx.destination, now, 0.22, 650, 1800, 1.1, 0.08);
    [349.23, 440.0, 523.25, 659.25, 783.99].forEach((freq, i) => {
      playSoftBellNote(ctx, ctx.destination, freq, now + 0.05 + i * 0.065, 1.1, 0.07);
    });
  } catch {
    // Graceful no-op
  }
}

/**
 * Soft dreamy chime for primary story transitions.
 */
export function playSparkleChimeSound(): void {
  if (sfxMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      playSoftBellNote(ctx, ctx.destination, freq, now + i * 0.055, 0.8, 0.065);
    });
  } catch {
    // Graceful no-op
  }
}

/**
 * Tactile soft card-flip sound for "Reasons I Love You" cards.
 */
export function playCardFlipSound(revealing = true): void {
  if (sfxMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    playFilteredNoise(
      ctx,
      ctx.destination,
      now,
      0.07,
      revealing ? 900 : 1200,
      revealing ? 1600 : 750,
      1.6,
      0.065
    );
    playSoftBellNote(
      ctx,
      ctx.destination,
      revealing ? 587.33 : 493.88,
      now + 0.015,
      0.24,
      0.045
    );
  } catch {
    // Graceful no-op
  }
}

/**
 * Sweet music-box sparkle when unwrapping the gift box.
 */
export function playGiftUnwrapSound(): void {
  if (sfxMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    playFilteredNoise(ctx, ctx.destination, now, 0.14, 1000, 2200, 1.4, 0.06);
    [587.33, 739.99, 880.0, 1174.66].forEach((freq, i) => {
      playSoftBellNote(ctx, ctx.destination, freq, now + 0.03 + i * 0.055, 0.9, 0.07);
    });
  } catch {
    // Graceful no-op
  }
}

/**
 * Soft two-note chime when opening a hidden letter modal or polaroid lightbox.
 */
export function playModalNoteSound(): void {
  if (sfxMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    playSoftBellNote(ctx, ctx.destination, 523.25, now, 0.45, 0.05);
    playSoftBellNote(ctx, ctx.destination, 783.99, now + 0.06, 0.65, 0.055);
  } catch {
    // Graceful no-op
  }
}

/**
 * Gentle breath whoosh followed by a magical wish chord when blowing out birthday candles.
 */
export function playCandleBlowSound(): void {
  if (sfxMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    playFilteredNoise(ctx, ctx.destination, now, 0.42, 950, 240, 0.9, 0.14);
    [523.25, 659.25, 783.99, 987.77, 1046.5].forEach((freq, i) => {
      playSoftBellNote(ctx, ctx.destination, freq, now + 0.24 + i * 0.07, 1.4, 0.065);
    });
  } catch {
    // Graceful no-op
  }
}

/**
 * Subtle warm spark chime when relighting the birthday candles.
 */
export function playCandleLightSound(): void {
  if (sfxMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    [392.0, 493.88, 587.33].forEach((freq, i) => {
      playSoftBellNote(ctx, ctx.destination, freq, now + i * 0.05, 0.55, 0.055);
    });
  } catch {
    // Graceful no-op
  }
}

// ---------------------------------------------------------------------------
// Built-in Dreamy Romantic "Blue ♡" Background Melody Synthesizer
// ---------------------------------------------------------------------------

interface BarPattern {
  bass: number;
  pad: number[];
  arp: number[];
}

// Warm dreamy Fmaj7 -> G6 -> Em7 -> Am9 -> Fmaj7 -> G -> Cmaj7 -> Am7 progression
const BLUE_PROGRESSION: BarPattern[] = [
  {
    bass: 174.61, // F3
    pad: [220.0, 261.63, 329.63], // A3 C4 E4
    arp: [440.0, 523.25, 659.25, 783.99, 659.25, 523.25], // A4 C5 E5 G5 E5 C5
  },
  {
    bass: 196.0, // G3
    pad: [246.94, 293.66, 329.63], // B3 D4 E4
    arp: [493.88, 587.33, 783.99, 659.25, 587.33, 493.88], // B4 D5 G5 E5 D5 B4
  },
  {
    bass: 164.81, // E3
    pad: [196.0, 246.94, 293.66], // G3 B3 D4
    arp: [392.0, 493.88, 587.33, 739.99, 587.33, 493.88], // G4 B4 D5 F#5 D5 B4
  },
  {
    bass: 220.0, // A3
    pad: [261.63, 329.63, 493.88], // C4 E4 B4
    arp: [329.63, 493.88, 523.25, 659.25, 523.25, 493.88], // E4 B4 C5 E5 C5 B4
  },
  {
    bass: 174.61, // F3
    pad: [220.0, 261.63, 329.63], // A3 C4 E4
    arp: [440.0, 523.25, 659.25, 880.0, 783.99, 659.25], // A4 C5 E5 A5 G5 E5
  },
  {
    bass: 196.0, // G3
    pad: [246.94, 293.66, 392.0], // B3 D4 G4
    arp: [493.88, 587.33, 783.99, 739.99, 587.33, 493.88], // B4 D5 G5 F#5 D5 B4
  },
  {
    bass: 130.81, // C3
    pad: [196.0, 246.94, 329.63], // G3 B3 E4
    arp: [659.25, 587.33, 523.25, 392.0, 493.88, 523.25], // E5 D5 C5 G4 B4 C5
  },
  {
    bass: 220.0, // A3
    pad: [261.63, 329.63, 392.0], // C4 E4 G4
    arp: [440.0, 523.25, 659.25, 587.33, 523.25, 440.0], // A4 C5 E5 D5 C5 A4
  },
];

const STEP_DURATION = 0.52; // ~3.12s per 6/8 bar

export class BlueBgmPlayer {
  private playing = false;
  private loopEnabled = true;
  private volume = 0.45;
  private masterGain: GainNode | null = null;
  private toneBus: GainNode | null = null;
  private schedulerId: number | null = null;
  private nextStepTime = 0;
  private stepIndex = 0;
  private onEndedCb?: () => void;

  public isPlaying(): boolean {
    return this.playing;
  }

  public setVolume(vol: number): void {
    this.volume = Math.min(1, Math.max(0.05, vol));
    const ctx = getAudioContext();
    if (this.masterGain && ctx && this.playing) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.34, ctx.currentTime, 0.08);
    }
  }

  public setLoop(loop: boolean): void {
    this.loopEnabled = loop;
  }

  public start(options?: {
    volume?: number;
    loop?: boolean;
    onEnded?: () => void;
  }): boolean {
    const ctx = getAudioContext();
    if (!ctx) return false;

    if (options?.volume !== undefined) {
      this.volume = Math.min(1, Math.max(0.05, options.volume));
    }
    if (options?.loop !== undefined) {
      this.loopEnabled = options.loop;
    }
    this.onEndedCb = options?.onEnded;

    if (this.playing) return true;

    try {
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.linearRampToValueAtTime(this.volume * 0.34, ctx.currentTime + 0.6);
      master.connect(ctx.destination);

      const toneFilter = ctx.createBiquadFilter();
      toneFilter.type = 'lowpass';
      toneFilter.frequency.setValueAtTime(1900, ctx.currentTime);

      const delay = ctx.createDelay(1.0);
      delay.delayTime.setValueAtTime(0.36, ctx.currentTime);

      const echoFilter = ctx.createBiquadFilter();
      echoFilter.type = 'lowpass';
      echoFilter.frequency.setValueAtTime(950, ctx.currentTime);

      const feedback = ctx.createGain();
      feedback.gain.setValueAtTime(0.24, ctx.currentTime);

      const wetGain = ctx.createGain();
      wetGain.gain.setValueAtTime(0.28, ctx.currentTime);

      const bus = ctx.createGain();
      bus.gain.setValueAtTime(1, ctx.currentTime);

      bus.connect(toneFilter);
      toneFilter.connect(master);

      toneFilter.connect(delay);
      delay.connect(echoFilter);
      echoFilter.connect(feedback);
      feedback.connect(delay);
      echoFilter.connect(wetGain);
      wetGain.connect(master);

      this.masterGain = master;
      this.toneBus = bus;
      this.playing = true;
      this.stepIndex = 0;
      this.nextStepTime = ctx.currentTime + 0.08;

      this.scheduleAhead();
      this.schedulerId = window.setInterval(() => this.scheduleAhead(), 200);
      return true;
    } catch {
      this.playing = false;
      return false;
    }
  }

  private scheduleAhead(): void {
    if (!this.playing || !this.toneBus) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    const totalSteps = BLUE_PROGRESSION.length * 6;
    while (this.nextStepTime < ctx.currentTime + 0.45) {
      if (!this.loopEnabled && this.stepIndex >= totalSteps) {
        const remainingMs = Math.max(200, (this.nextStepTime - ctx.currentTime) * 1000);
        this.playing = false;
        if (this.schedulerId !== null) {
          window.clearInterval(this.schedulerId);
          this.schedulerId = null;
        }
        window.setTimeout(() => {
          this.teardownNodes();
          this.onEndedCb?.();
        }, remainingMs);
        return;
      }

      const wrapped = this.stepIndex % totalSteps;
      const barIdx = Math.floor(wrapped / 6);
      const beatInBar = wrapped % 6;
      const bar = BLUE_PROGRESSION[barIdx];

      // Schedule lush warm pad + bass on beat 0 of each bar
      if (beatInBar === 0) {
        this.playWarmPad(ctx, this.toneBus, bar.bass, this.nextStepTime, STEP_DURATION * 5.8, 0.2);
        bar.pad.forEach((pFreq) => {
          this.playWarmPad(
            ctx,
            this.toneBus!,
            pFreq,
            this.nextStepTime,
            STEP_DURATION * 5.8,
            0.09
          );
        });
      }

      // Schedule delicate dreamy Rhodes/music-box bell arpeggio note
      const arpFreq = bar.arp[beatInBar];
      playSoftBellNote(
        ctx,
        this.toneBus,
        arpFreq,
        this.nextStepTime,
        STEP_DURATION * 2.9,
        beatInBar === 0 ? 0.22 : 0.16
      );

      this.nextStepTime += STEP_DURATION;
      this.stepIndex += 1;
    }
  }

  private playWarmPad(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.65);
    gain.gain.setValueAtTime(peakGain * 0.85, startTime + duration - 0.85);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  private teardownNodes(): void {
    try {
      this.masterGain?.disconnect();
      this.toneBus?.disconnect();
    } catch {
      // Ignore disconnect errors
    }
    this.masterGain = null;
    this.toneBus = null;
  }

  public stop(): void {
    this.playing = false;
    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
    const ctx = getAudioContext();
    const master = this.masterGain;
    if (ctx && master) {
      try {
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
        master.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.2);
      } catch {
        // Ignore ramp errors
      }
      window.setTimeout(() => this.teardownNodes(), 240);
    } else {
      this.teardownNodes();
    }
  }
}
