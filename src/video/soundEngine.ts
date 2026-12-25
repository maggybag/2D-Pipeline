import { CLIPS } from './storyboard';
import { LofiTrackId, SfxId } from './types';

interface TrackStyle {
  bpm: number;
  chords: number[][];
  bass: number[];
  melodyA: (number | null)[]; // 16-step catchy hook A
  melodyB: (number | null)[]; // 16-step brighter variation B
  arpPattern: number[]; // indices into active chord for twinkling plucks
  wave: OscillatorType;
  swing: number;
  kickPattern: number[];
  snarePattern: number[];
  openHatSteps: number[];
  hatGain: number;
  brightness: number; // lowpass cutoff
  clapLayer: boolean;
}

// 6 VIBRANT, BRIGHT, CATCHY, UPBEAT STORYTIME SOUNDTRACKS!
const TRACK_PATTERNS: Record<LofiTrackId, TrackStyle> = {
  'morning-haze': {
    bpm: 94,
    chords: [
      [60, 64, 67, 71], // Cmaj7
      [57, 60, 64, 67], // Am7
      [53, 57, 60, 64], // Fmaj7
      [55, 59, 62, 67], // Gadd9
    ],
    bass: [36, 33, 29, 31],
    melodyA: [76, null, 72, 74, 76, null, 79, null, 72, null, 76, 79, 81, 79, 74, null],
    melodyB: [79, null, 76, 74, 72, null, 76, null, 81, 79, 76, 74, 79, null, 76, null],
    arpPattern: [0, 2, 1, 3, 2, 1, 3, 2],
    wave: 'triangle',
    swing: 0.03,
    kickPattern: [0, 4, 6],
    snarePattern: [2, 6],
    openHatSteps: [7],
    hatGain: 0.075,
    brightness: 3800,
    clapLayer: true,
  },
  'bet-bounce': {
    bpm: 112,
    chords: [
      [62, 65, 69, 72], // Dm7
      [55, 59, 62, 65], // G7
      [60, 64, 67, 71], // Cmaj7
      [57, 60, 64, 67], // Am7
    ],
    bass: [38, 31, 36, 33],
    melodyA: [74, 77, null, 79, 81, null, 76, 74, 72, 76, null, 79, 84, 81, 79, null],
    melodyB: [81, null, 79, 77, 79, 81, 84, null, 79, 76, 74, 72, 76, null, 79, null],
    arpPattern: [0, 2, 3, 1, 2, 3, 1, 3],
    wave: 'triangle',
    swing: 0.035,
    kickPattern: [0, 3, 4, 6],
    snarePattern: [2, 6],
    openHatSteps: [3, 7],
    hatGain: 0.095,
    brightness: 4400,
    clapLayer: true,
  },
  'kitchen-chill': {
    bpm: 102,
    chords: [
      [53, 57, 60, 64], // Fmaj7
      [55, 59, 62, 67], // G6
      [52, 55, 59, 62], // Em7
      [57, 60, 64, 67], // Am7
    ],
    bass: [29, 31, 28, 33],
    melodyA: [72, 76, 79, null, 74, 76, 79, 81, 76, null, 74, 72, 76, null, 79, null],
    melodyB: [81, null, 79, 76, 79, null, 74, 76, 72, 74, 76, 79, 81, 84, 79, null],
    arpPattern: [0, 1, 2, 3, 2, 1, 3, 2],
    wave: 'triangle',
    swing: 0.025,
    kickPattern: [0, 3, 4],
    snarePattern: [2, 6],
    openHatSteps: [5],
    hatGain: 0.088,
    brightness: 4200,
    clapLayer: true,
  },
  'glow-groove': {
    bpm: 110,
    chords: [
      [65, 68, 72, 75], // Fm7
      [63, 67, 70, 74], // Ebmaj7
      [60, 63, 67, 70], // Cm7
      [58, 62, 65, 70], // Bbadd9
    ],
    bass: [41, 39, 36, 34],
    melodyA: [77, null, 75, 79, 80, null, 75, 77, 74, 75, 79, null, 82, 79, 77, null],
    melodyB: [82, null, 80, 79, 75, 77, 79, null, 80, 79, 75, 74, 79, null, 82, null],
    arpPattern: [0, 3, 1, 2, 0, 3, 2, 3],
    wave: 'triangle',
    swing: 0.03,
    kickPattern: [0, 2, 4, 6],
    snarePattern: [2, 6],
    openHatSteps: [1, 5],
    hatGain: 0.1,
    brightness: 4600,
    clapLayer: true,
  },
  'chaos-comedy': {
    bpm: 128,
    chords: [
      [60, 63, 67, 70], // Cm7
      [58, 62, 65, 69], // Bbmaj7
      [56, 60, 63, 67], // Abmaj7
      [55, 59, 62, 65], // G7
    ],
    bass: [36, 34, 32, 31],
    melodyA: [75, 72, 79, 72, 74, 70, 77, 70, 72, 68, 75, 68, 71, 74, 79, 74],
    melodyB: [79, 75, 84, 75, 77, 74, 82, 74, 75, 72, 80, 72, 74, 79, 83, null],
    arpPattern: [0, 2, 1, 3, 3, 2, 1, 0],
    wave: 'sawtooth',
    swing: 0.01,
    kickPattern: [0, 2, 4, 6],
    snarePattern: [1, 3, 5, 7],
    openHatSteps: [3, 7],
    hatGain: 0.095,
    brightness: 3400,
    clapLayer: true,
  },
  'day30-triumph': {
    bpm: 118,
    chords: [
      [58, 62, 65, 69], // Bbmaj7
      [55, 58, 62, 65], // Gm7
      [60, 63, 67, 70], // Cm7
      [53, 57, 60, 65], // Fadd9
    ],
    bass: [34, 31, 36, 29],
    melodyA: [77, 79, 82, null, 81, 79, 77, null, 74, 77, 81, 82, 86, null, 82, null],
    melodyB: [86, null, 82, 81, 82, 84, 86, null, 84, 82, 79, 77, 81, 82, 86, null],
    arpPattern: [0, 1, 2, 3, 3, 2, 1, 3],
    wave: 'triangle',
    swing: 0.02,
    kickPattern: [0, 2, 4, 6],
    snarePattern: [2, 6],
    openHatSteps: [1, 3, 5, 7],
    hatGain: 0.105,
    brightness: 5000,
    clapLayer: true,
  },
};

function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function parsePcmWav(ctx: AudioContext, ab: ArrayBuffer): AudioBuffer | null {
  try {
    const view = new DataView(ab);
    if (view.byteLength < 44) return null;
    const tag = (off: number) =>
      String.fromCharCode(view.getUint8(off), view.getUint8(off + 1), view.getUint8(off + 2), view.getUint8(off + 3));
    if (tag(0) !== 'RIFF' || tag(8) !== 'WAVE') return null;

    let offset = 12;
    let channels = 1;
    let sampleRate = 24000;
    let bitsPerSample = 16;
    let dataOffset = -1;
    let dataSize = 0;

    while (offset + 8 <= view.byteLength) {
      const id = tag(offset);
      const size = view.getUint32(offset + 4, true);
      if (id === 'fmt ' && size >= 16) {
        if (view.getUint16(offset + 8, true) !== 1) return null;
        channels = view.getUint16(offset + 10, true);
        sampleRate = view.getUint32(offset + 12, true);
        bitsPerSample = view.getUint16(offset + 22, true);
      } else if (id === 'data') {
        dataOffset = offset + 8;
        dataSize = Math.min(size, view.byteLength - dataOffset);
        break;
      }
      offset += 8 + size + (size % 2);
    }

    if (dataOffset < 0 || bitsPerSample !== 16 || channels < 1) return null;
    const frameCount = Math.floor(dataSize / (2 * channels));
    if (frameCount <= 0) return null;

    const buffer = ctx.createBuffer(channels, frameCount, sampleRate);
    for (let ch = 0; ch < channels; ch++) {
      const out = buffer.getChannelData(ch);
      for (let i = 0; i < frameCount; i++) {
        out[i] = view.getInt16(dataOffset + (i * channels + ch) * 2, true) / 32768;
      }
    }
    return buffer;
  } catch {
    return null;
  }
}

export class VideoSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private voiceGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private exportDest: MediaStreamAudioDestinationNode | null = null;
  private freqBuf: Uint8Array<ArrayBuffer> = new Uint8Array(new ArrayBuffer(128));

  private clipBuffers: Map<number, AudioBuffer> = new Map();
  private loadingPromises: Map<number, Promise<AudioBuffer | null>> = new Map();
  private onLoadState?: (loadedIndices: number[]) => void;

  private activeSource: AudioBufferSourceNode | null = null;
  private isPlayingVoice = false;
  private clipStartCtxTime: number | null = null;
  private clipStartOffset = 0;
  private clipDuration = 0;
  private playbackRate = 1;
  private masterVolume = 0.96;
  private musicLevel = 0.44; // VIBRANT, lively, captivating music bed!
  private sfxLevel = 0.82; // Crisp, fun, punchy SFX!
  private muted = false;
  private musicEnabled = true;
  private sfxEnabled = true;

  private currentTrack: LofiTrackId = 'morning-haze';
  private musicTimer: number | null = null;
  private stepIdx = 0;
  private noiseBuffer: AudioBuffer | null = null;
  private smoothedAmp = 0;

  setLoadListener(cb: (loaded: number[]) => void) {
    this.onLoadState = cb;
  }

  ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.voiceGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.55;
      this.freqBuf = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));
      this.exportDest = this.ctx.createMediaStreamDestination();

      this.voiceGain.gain.value = 1.0;
      this.musicGain.gain.value = this.musicEnabled ? this.musicLevel : 0;
      this.sfxGain.gain.value = this.sfxEnabled ? this.sfxLevel : 0;
      this.masterGain.gain.value = this.muted ? 0 : this.masterVolume;

      // Vocal-pocket EQ on music bus: subtle dip in speech presence (2.1kHz) + bright sparkle shelf (5kHz)
      // so music stays exciting, wide, and crisp WITHOUT muddying Momo's voice!
      const musicDip = this.ctx.createBiquadFilter();
      musicDip.type = 'peaking';
      musicDip.frequency.value = 2100;
      musicDip.Q.value = 1.1;
      musicDip.gain.value = -4.2;

      const musicAir = this.ctx.createBiquadFilter();
      musicAir.type = 'highshelf';
      musicAir.frequency.value = 4800;
      musicAir.gain.value = 3.6;

      this.voiceGain.connect(this.analyser);
      this.analyser.connect(this.masterGain);
      this.musicGain.connect(musicDip);
      musicDip.connect(musicAir);
      musicAir.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);

      this.masterGain.connect(this.ctx.destination);
      this.masterGain.connect(this.exportDest);

      this.noiseBuffer = this.createNoiseBuffer(this.ctx);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const len = ctx.sampleRate * 1.2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  getExportAudioTrack(): MediaStreamTrack | null {
    this.ensureContext();
    const tracks = this.exportDest?.stream.getAudioTracks();
    return tracks && tracks.length > 0 ? tracks[0] : null;
  }

  async loadClip(index: number): Promise<AudioBuffer | null> {
    if (index < 0 || index >= CLIPS.length) return null;
    if (this.clipBuffers.has(index)) return this.clipBuffers.get(index)!;
    if (this.loadingPromises.has(index)) return this.loadingPromises.get(index)!;

    const ctx = this.ensureContext();
    const promise = (async () => {
      try {
        const res = await fetch(CLIPS[index].audioUrl);
        if (!res.ok) return null;
        const ab = await res.arrayBuffer();
        let buffer = parsePcmWav(ctx, ab);
        if (!buffer) buffer = await ctx.decodeAudioData(ab.slice(0));
        this.clipBuffers.set(index, buffer);
        this.onLoadState?.(Array.from(this.clipBuffers.keys()));
        return buffer;
      } catch {
        return null;
      } finally {
        this.loadingPromises.delete(index);
      }
    })();

    this.loadingPromises.set(index, promise);
    return promise;
  }

  prefetchAllInBackground() {
    void (async () => {
      for (let i = 0; i < CLIPS.length; i++) await this.loadClip(i);
    })();
  }

  isClipLoaded(index: number): boolean {
    return this.clipBuffers.has(index);
  }

  setVolume(v: number) {
    this.masterVolume = Math.max(0, Math.min(1, v));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.masterVolume, this.ctx.currentTime, 0.04);
    }
  }

  setMusicVolume(v: number) {
    this.musicLevel = Math.max(0, Math.min(0.85, v));
    if (this.musicGain && this.ctx && this.musicEnabled) {
      this.musicGain.gain.setTargetAtTime(
        this.isPlayingVoice ? this.musicLevel * 0.85 : this.musicLevel,
        this.ctx.currentTime,
        0.05
      );
    }
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.masterVolume, this.ctx.currentTime, 0.04);
    }
  }

  setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(enabled ? this.musicLevel : 0, this.ctx.currentTime, 0.1);
    }
  }

  setSfxEnabled(enabled: boolean) {
    this.sfxEnabled = enabled;
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(enabled ? this.sfxLevel : 0, this.ctx.currentTime, 0.05);
    }
  }

  setPlaybackRate(rate: number) {
    if (this.isPlayingVoice && this.ctx && this.clipStartCtxTime !== null) {
      const current = this.clipStartOffset + (this.ctx.currentTime - this.clipStartCtxTime) * this.playbackRate;
      this.clipStartOffset = Math.max(0, Math.min(this.clipDuration, current));
      this.clipStartCtxTime = this.ctx.currentTime;
    }
    this.playbackRate = rate;
    if (this.activeSource) this.activeSource.playbackRate.value = rate;
  }

  getCurrentClipTime(): number | null {
    if (!this.isPlayingVoice || !this.ctx || this.clipStartCtxTime === null) return null;
    const t = this.clipStartOffset + (this.ctx.currentTime - this.clipStartCtxTime) * this.playbackRate;
    return Math.max(0, Math.min(this.clipDuration || t, t));
  }

  async playClipFrom(clipIndex: number, offsetSec: number, onEnded?: () => void): Promise<boolean> {
    const ctx = this.ensureContext();
    this.stopVoice();
    const buf = await this.loadClip(clipIndex);
    if (!buf) return false;

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = this.playbackRate;
    src.connect(this.voiceGain!);

    const safeOffset = Math.max(0, Math.min(buf.duration - 0.05, offsetSec));
    this.isPlayingVoice = true;
    this.activeSource = src;
    this.clipDuration = buf.duration;
    this.clipStartOffset = safeOffset;
    this.clipStartCtxTime = ctx.currentTime;

    src.onended = () => {
      if (this.activeSource === src) {
        this.activeSource = null;
        this.isPlayingVoice = false;
        this.clipStartCtxTime = null;
        onEnded?.();
      }
    };

    src.start(0, safeOffset);
    this.setTrack(CLIPS[clipIndex].trackId);
    this.startMusicLoop();
    this.duckMusic(true);
    return true;
  }

  stopVoice() {
    if (this.activeSource) {
      try {
        this.activeSource.onended = null;
        this.activeSource.stop();
        this.activeSource.disconnect();
      } catch {
        // ignore
      }
      this.activeSource = null;
    }
    this.isPlayingVoice = false;
    this.clipStartCtxTime = null;
    this.duckMusic(false);
  }

  pauseAll() {
    this.stopVoice();
    this.stopMusicLoop();
  }

  getVoiceAmplitude(): number {
    if (!this.analyser || !this.isPlayingVoice) {
      this.smoothedAmp *= 0.8;
      return this.smoothedAmp;
    }
    this.analyser.getByteTimeDomainData(this.freqBuf);
    let sum = 0;
    for (let i = 0; i < this.freqBuf.length; i++) {
      const v = (this.freqBuf[i] - 128) / 128;
      sum += v * v;
    }
    const rms = Math.sqrt(sum / this.freqBuf.length);
    const norm = Math.min(1, Math.max(0, (rms - 0.014) * 10.5));
    this.smoothedAmp = this.smoothedAmp * 0.35 + norm * 0.65;
    return this.smoothedAmp;
  }

  private duckMusic(voiceActive: boolean) {
    if (!this.musicGain || !this.ctx || !this.musicEnabled) return;
    // Keep music clearly audible (85% of musicLevel) even under speech!
    this.musicGain.gain.setTargetAtTime(voiceActive ? this.musicLevel * 0.85 : this.musicLevel, this.ctx.currentTime, 0.2);
  }

  setTrack(trackId: LofiTrackId) {
    if (this.currentTrack === trackId) return;
    this.currentTrack = trackId;
    this.stepIdx = 0;
    if (this.musicTimer !== null) {
      this.stopMusicLoop();
      this.startMusicLoop();
    }
  }

  startMusicLoop() {
    if (this.musicTimer !== null) return;
    const ctx = this.ensureContext();
    const prog = TRACK_PATTERNS[this.currentTrack];
    const stepMs = 60000 / prog.bpm / 2; // 8th-note steps

    const tick = () => {
      if (!this.musicEnabled || !this.musicGain) return;
      const now = ctx.currentTime;
      const phraseStep = this.stepIdx % 64; // 8-bar dynamic A/B musical phrasing!
      const isSectionB = phraseStep >= 32;
      const step = phraseStep % 32;
      const bar = Math.floor(step / 8);
      const beat = step % 8;
      const stepSec = stepMs / 1000;
      const chord = prog.chords[bar % prog.chords.length];

      // 1. Bright Rhodes-style electric piano chords (warm fundamental + sparkling tine harmonic!)
      if (beat === 0 || beat === 3 || (isSectionB && beat === 6)) {
        const hitGain = beat === 0 ? 0.2 : beat === 3 ? 0.11 : 0.085;
        chord.forEach((m) => {
          const osc = ctx.createOscillator();
          const tine = ctx.createOscillator();
          const gain = ctx.createGain();
          const filter = ctx.createBiquadFilter();
          osc.type = 'triangle';
          osc.frequency.value = midiToHz(m);
          tine.type = 'sine';
          tine.frequency.value = midiToHz(m + 12); // bell tine octave shimmer!
          const tg = ctx.createGain();
          tg.gain.value = 0.26;
          filter.type = 'lowpass';
          filter.frequency.value = prog.brightness;
          const pk = hitGain / chord.length;
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(pk, now + 0.014);
          gain.gain.exponentialRampToValueAtTime(0.001, now + stepSec * (beat === 0 ? 3.8 : 2.1));
          osc.connect(filter);
          tine.connect(tg);
          tg.connect(filter);
          filter.connect(gain);
          gain.connect(this.musicGain!);
          osc.start(now);
          tine.start(now);
          osc.stop(now + stepSec * 4.0);
          tine.stop(now + stepSec * 4.0);
        });
      }

      // 2. Sparkling plucked arpeggio keeping momentum alive between beats!
      if (beat % 2 === 1 || (isSectionB && beat === 4)) {
        const arpIdx = prog.arpPattern[beat % prog.arpPattern.length] % chord.length;
        const arpMidi = chord[arpIdx] + 12;
        const ao = ctx.createOscillator();
        const ag = ctx.createGain();
        ao.type = 'sine';
        ao.frequency.value = midiToHz(arpMidi);
        const startT = now + prog.swing * stepSec;
        ag.gain.setValueAtTime(0.001, startT);
        ag.gain.linearRampToValueAtTime(isSectionB ? 0.075 : 0.055, startT + 0.008);
        ag.gain.exponentialRampToValueAtTime(0.001, startT + 0.16);
        ao.connect(ag);
        ag.connect(this.musicGain!);
        ao.start(startT);
        ao.stop(startT + 0.18);
      }

      // 3. Punchy melodic bassline WITH 2nd harmonic so laptop/phone speakers actually groove!
      if (beat === 0 || beat === 3 || beat === 4 || (beat === 6 && this.currentTrack !== 'morning-haze')) {
        const bassOsc = ctx.createOscillator();
        const bassHarm = ctx.createOscillator();
        const bhg = ctx.createGain();
        const bassGain = ctx.createGain();
        const bassRoot = prog.bass[bar % prog.bass.length];
        const bassNote = beat === 6 ? bassRoot + 7 : beat === 3 ? bassRoot + 12 : bassRoot;
        bassOsc.type = 'triangle';
        bassOsc.frequency.value = midiToHz(bassNote);
        bassHarm.type = 'sine';
        bassHarm.frequency.value = midiToHz(bassNote + 12);
        bhg.gain.value = 0.28;
        const bPk = beat === 0 || beat === 4 ? 0.34 : 0.22;
        bassGain.gain.setValueAtTime(0.001, now);
        bassGain.gain.linearRampToValueAtTime(bPk, now + 0.015);
        bassGain.gain.exponentialRampToValueAtTime(0.001, now + stepSec * (beat === 3 ? 1.1 : 2.6));
        bassOsc.connect(bassGain);
        bassHarm.connect(bhg);
        bhg.connect(bassGain);
        bassGain.connect(this.musicGain!);
        bassOsc.start(now);
        bassHarm.start(now);
        bassOsc.stop(now + stepSec * 2.8);
        bassHarm.stop(now + stepSec * 2.8);
      }

      // 4. Catchy dual-oscillator melody hook (switches smoothly between Section A & B!)
      const activeMel = isSectionB ? prog.melodyB : prog.melodyA;
      const mNote = activeMel[step % activeMel.length];
      if (mNote !== null) {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const g = ctx.createGain();
        const f = ctx.createBiquadFilter();
        osc1.type = prog.wave;
        osc2.type = 'triangle';
        osc1.frequency.value = midiToHz(mNote);
        osc2.frequency.value = midiToHz(mNote) * 1.004; // warm chorusing detune!
        f.type = 'lowpass';
        f.frequency.value = prog.brightness;
        const startT = now + (beat % 2 === 1 ? prog.swing * stepSec : 0);
        const pk = prog.wave === 'sawtooth' ? 0.068 : 0.125;
        g.gain.setValueAtTime(0.001, startT);
        g.gain.linearRampToValueAtTime(pk, startT + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, startT + 0.28);
        osc1.connect(f);
        osc2.connect(f);
        f.connect(g);
        g.connect(this.musicGain!);
        osc1.start(startT);
        osc2.start(startT);
        osc1.stop(startT + 0.3);
        osc2.stop(startT + 0.3);

        // Uplifting harmony 3rd on Section B strong beats!
        if (isSectionB && beat % 4 === 0) {
          const ho = ctx.createOscillator();
          const hg = ctx.createGain();
          ho.type = 'sine';
          ho.frequency.value = midiToHz(mNote + 4);
          hg.gain.setValueAtTime(0.001, startT);
          hg.gain.linearRampToValueAtTime(0.055, startT + 0.012);
          hg.gain.exponentialRampToValueAtTime(0.001, startT + 0.26);
          ho.connect(hg);
          hg.connect(this.musicGain!);
          ho.start(startT);
          ho.stop(startT + 0.28);
        }
      }

      // 5. Punchy Kick Drum (with click transient so it pops on small speakers!)
      if (prog.kickPattern.includes(beat)) {
        const kick = ctx.createOscillator();
        const kg = ctx.createGain();
        kick.frequency.setValueAtTime(165, now);
        kick.frequency.exponentialRampToValueAtTime(46, now + 0.11);
        kg.gain.setValueAtTime(0.42, now);
        kg.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        kick.connect(kg);
        kg.connect(this.musicGain!);
        kick.start(now);
        kick.stop(now + 0.17);
      }

      // 6. Crisp layered Clap / Rimshot (+ exciting mini drum fill at end of Bar 4!)
      const isFill = bar === 3 && (beat === 6 || beat === 7);
      if ((prog.snarePattern.includes(beat) || isFill) && this.noiseBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = isFill ? 2600 : 2200;
        bp.Q.value = 1.3;
        const g = ctx.createGain();
        g.gain.setValueAtTime(isFill ? 0.15 : 0.16, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
        src.connect(bp);
        bp.connect(g);
        g.connect(this.musicGain!);
        src.start(now);
        src.stop(now + 0.11);
        if (prog.clapLayer) {
          const clapTone = ctx.createOscillator();
          const cg = ctx.createGain();
          clapTone.type = 'triangle';
          clapTone.frequency.setValueAtTime(340, now);
          clapTone.frequency.exponentialRampToValueAtTime(180, now + 0.04);
          cg.gain.setValueAtTime(0.09, now);
          cg.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
          clapTone.connect(cg);
          cg.connect(this.musicGain!);
          clapTone.start(now);
          clapTone.stop(now + 0.05);
        }
      }

      // 7. Crisp Shaker & Open Hi-Hat Sizzle!
      if (this.noiseBuffer) {
        const isOpen = prog.openHatSteps.includes(beat);
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = isOpen ? 5600 : 6800;
        const g = ctx.createGain();
        const peak = isOpen ? prog.hatGain * 1.15 : beat % 2 === 1 ? prog.hatGain : prog.hatGain * 0.5;
        g.gain.setValueAtTime(peak, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + (isOpen ? 0.14 : 0.048));
        src.connect(hp);
        hp.connect(g);
        g.connect(this.musicGain!);
        src.start(now);
        src.stop(now + (isOpen ? 0.16 : 0.055));
      }

      this.stepIdx++;
    };

    tick();
    this.musicTimer = window.setInterval(tick, stepMs);
  }

  stopMusicLoop() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  playSfx(id: SfxId, volume = 0.65) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!this.sfxGain) return;
    const now = ctx.currentTime;
    const vol = Math.max(0.1, Math.min(1, volume));

    const tone = (freqA: number, freqB: number, dur: number, type: OscillatorType = 'sine', delay = 0, amp = 0.34) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqA, now + delay);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqB), now + delay + dur);
      g.gain.setValueAtTime(0.001, now + delay);
      g.gain.linearRampToValueAtTime(amp * vol, now + delay + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.02);
    };

    const noise = (dur: number, freq: number, q = 1.1, delay = 0, amp = 0.32) => {
      if (!this.noiseBuffer) return;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = freq;
      f.Q.value = q;
      const g = ctx.createGain();
      g.gain.setValueAtTime(amp * vol, now + delay);
      g.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
      src.connect(f);
      f.connect(g);
      g.connect(this.sfxGain!);
      src.start(now + delay);
      src.stop(now + delay + dur + 0.02);
    };

    switch (id) {
      case 'chime':
        tone(587, 587, 0.3, 'triangle', 0, 0.3);
        tone(880, 880, 0.45, 'sine', 0.07, 0.32);
        break;
      case 'notify':
        tone(880, 880, 0.12, 'sine', 0, 0.28);
        tone(1318, 1318, 0.22, 'sine', 0.07, 0.3);
        break;
      case 'sparkle':
        [1046, 1318, 1568, 2093, 2349].forEach((f, i) => tone(f, f * 1.03, 0.24, 'sine', i * 0.045, 0.22));
        break;
      case 'ding-yes':
        tone(784, 784, 0.22, 'triangle', 0, 0.32);
        tone(1046, 1046, 0.38, 'sine', 0.07, 0.36);
        break;
      case 'victory-chord':
        [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.7, 'triangle', i * 0.04, 0.25));
        break;
      case 'buzz-no':
        tone(220, 175, 0.22, 'sawtooth', 0, 0.22);
        tone(185, 130, 0.28, 'sawtooth', 0.12, 0.22);
        break;
      case 'pop':
      case 'bubble-pop':
        tone(320, 860, 0.09, 'sine', 0, 0.34);
        break;
      case 'boing':
        tone(190, 560, 0.18, 'sine', 0, 0.34);
        tone(560, 260, 0.16, 'sine', 0.14, 0.24);
        break;
      case 'record-scratch':
        tone(900, 160, 0.14, 'sawtooth', 0, 0.24);
        noise(0.16, 1800, 2.5, 0, 0.3);
        break;
      case 'door-latch':
        noise(0.08, 950, 1.8, 0, 0.32);
        tone(170, 75, 0.11, 'triangle', 0.05, 0.34);
        break;
      case 'footstep':
        tone(140, 70, 0.06, 'triangle', 0, 0.24);
        noise(0.05, 650, 1.4, 0, 0.16);
        break;
      case 'spoon-clink':
        tone(2640, 2580, 0.24, 'sine', 0, 0.28);
        tone(3520, 3490, 0.2, 'sine', 0.06, 0.24);
        break;
      case 'freezer-chill':
        noise(0.45, 4200, 0.7, 0, 0.22);
        tone(1200, 1860, 0.38, 'sine', 0.04, 0.2);
        break;
      case 'tap-desk':
        tone(230, 90, 0.08, 'triangle', 0, 0.45);
        noise(0.06, 1400, 2.0, 0, 0.32);
        break;
      case 'splat-beet':
        tone(420, 110, 0.22, 'sawtooth', 0, 0.28);
        noise(0.16, 780, 1.5, 0.02, 0.36);
        tone(740, 320, 0.18, 'triangle', 0.1, 0.26);
        break;
      case 'scrub':
        noise(0.18, 2200, 1.2, 0, 0.26);
        noise(0.16, 2600, 1.2, 0.22, 0.24);
        break;
      case 'bell-ring':
        tone(1320, 1320, 0.3, 'sine', 0, 0.3);
        tone(1760, 1760, 0.4, 'sine', 0.12, 0.26);
        break;
      case 'school-bell':
        for (let i = 0; i < 6; i++) tone(1480, 1440, 0.08, 'square', i * 0.08, 0.18);
        break;
      case 'pencil-drop':
        tone(680, 380, 0.08, 'triangle', 0, 0.34);
        tone(520, 340, 0.06, 'triangle', 0.1, 0.26);
        tone(460, 300, 0.05, 'triangle', 0.18, 0.2);
        break;
      case 'camera-shutter':
        noise(0.07, 3200, 1.0, 0, 0.4);
        noise(0.1, 1800, 1.3, 0.07, 0.28);
        break;
      case 'page-flip':
        noise(0.18, 1600, 0.8, 0, 0.28);
        break;
      case 'whoosh':
        noise(0.3, 1250, 0.8, 0, 0.34);
        tone(220, 620, 0.18, 'sine', 0, 0.14);
        break;
      case 'swoosh-soft':
        noise(0.24, 950, 0.7, 0, 0.24);
        break;
    }
  }
}

export const soundEngine = new VideoSoundEngine();
