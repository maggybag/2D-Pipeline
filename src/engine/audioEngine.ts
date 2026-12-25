import type { SfxType } from '../types/story';

/**
 * Unified Web Audio engine for procedural SFX, upbeat storytime music bed,
 * decoded Gemini TTS WAV voiceover playback, live lip-sync amplitude metering,
 * and MediaStream export routing (for baking real audio into exported .webm videos).
 */
class StoryAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private voiceGain: GainNode | null = null;
  private voiceAnalyser: AnalyserNode | null = null;
  private exportDest: MediaStreamAudioDestinationNode | null = null;
  private musicInterval: number | null = null;
  private musicStep = 0;
  private currentVoiceSource: AudioBufferSourceNode | null = null;
  private decodedCache = new Map<string, AudioBuffer>();
  private analyserData = new Uint8Array(64);

  public sfxEnabled = true;
  public musicEnabled = true;
  public voiceEnabled = true;
  public muted = false;

  public ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.85;

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.14;

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.42;

      this.voiceGain = this.ctx.createGain();
      this.voiceGain.gain.value = 0.95;

      this.voiceAnalyser = this.ctx.createAnalyser();
      this.voiceAnalyser.fftSize = 128;
      this.analyserData = new Uint8Array(this.voiceAnalyser.frequencyBinCount);

      this.exportDest = this.ctx.createMediaStreamDestination();

      this.musicGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.voiceGain.connect(this.voiceAnalyser);
      this.voiceAnalyser.connect(this.masterGain);

      this.masterGain.connect(this.ctx.destination);
      this.masterGain.connect(this.exportDest);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public getExportAudioTrack(): MediaStreamTrack | null {
    this.ensureContext();
    const tracks = this.exportDest?.stream.getAudioTracks();
    return tracks && tracks.length > 0 ? tracks[0] : null;
  }

  public setMuted(m: boolean) {
    this.muted = m;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(m ? 0 : 0.85, this.ctx.currentTime, 0.04);
    }
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(enabled ? 0.14 : 0, this.ctx.currentTime, 0.08);
    }
  }

  public getVoiceAmplitude(): number {
    if (!this.voiceAnalyser || !this.currentVoiceSource) return 0;
    this.voiceAnalyser.getByteTimeDomainData(this.analyserData);
    let sum = 0;
    for (let i = 0; i < this.analyserData.length; i++) {
      const v = (this.analyserData[i] - 128) / 128;
      sum += v * v;
    }
    return Math.min(1, Math.sqrt(sum / this.analyserData.length) * 4.5);
  }

  /** Starts a light, bouncy marimba/pluck storytime music loop */
  public startMusic() {
    this.ensureContext();
    if (this.musicInterval !== null) return;
    const notes = [
      // Bright pop-storytime progression (C - G - Am - F pentatonic feel)
      523.25, 659.25, 783.99, 659.25,
      493.88, 587.33, 783.99, 587.33,
      440.0, 523.25, 659.25, 523.25,
      349.23, 440.0, 523.25, 659.25,
    ];
    const bass = [130.81, 130.81, 123.47, 123.47, 110.0, 110.0, 87.31, 87.31];

    this.musicStep = 0;
    this.musicInterval = window.setInterval(() => {
      if (!this.ctx || !this.musicGain || !this.musicEnabled || this.muted) return;
      const now = this.ctx.currentTime;
      const idx = this.musicStep % notes.length;

      // Soft marimba pluck
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(notes[idx], now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.28, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(gain);
      gain.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + 0.26);

      // Warm bass pulse on every even step
      if (this.musicStep % 2 === 0) {
        const bOsc = this.ctx.createOscillator();
        const bGain = this.ctx.createGain();
        bOsc.type = 'sine';
        bOsc.frequency.setValueAtTime(bass[(this.musicStep / 2) % bass.length], now);
        bGain.gain.setValueAtTime(0.001, now);
        bGain.gain.linearRampToValueAtTime(0.24, now + 0.02);
        bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
        bOsc.connect(bGain);
        bGain.connect(this.musicGain);
        bOsc.start(now);
        bOsc.stop(now + 0.38);
      }

      // Gentle shaker hi-hat tick
      if (this.musicStep % 2 === 1) {
        const noiseLen = Math.floor(this.ctx.sampleRate * 0.03);
        const buf = this.ctx.createBuffer(1, noiseLen, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < noiseLen; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / noiseLen);
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const filt = this.ctx.createBiquadFilter();
        filt.type = 'highpass';
        filt.frequency.value = 6000;
        const hGain = this.ctx.createGain();
        hGain.gain.value = 0.08;
        src.connect(filt);
        filt.connect(hGain);
        hGain.connect(this.musicGain);
        src.start(now);
      }

      this.musicStep++;
    }, 240);
  }

  public stopMusic() {
    if (this.musicInterval !== null) {
      window.clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }

  public playSfx(type: SfxType) {
    if (!this.sfxEnabled || this.muted || type === 'none') return;
    const ctx = this.ensureContext();
    if (!this.sfxGain) return;
    const now = ctx.currentTime;

    switch (type) {
      case 'pop': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(780, now + 0.08);
        g.gain.setValueAtTime(0.45, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.15);
        break;
      }
      case 'ding': {
        [1046.5, 1318.5].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + i * 0.06);
          g.gain.setValueAtTime(0.28, now + i * 0.06);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.65 + i * 0.06);
          osc.connect(g);
          g.connect(this.sfxGain!);
          osc.start(now + i * 0.06);
          osc.stop(now + 0.7 + i * 0.06);
        });
        break;
      }
      case 'knock': {
        [0, 0.14, 0.28].forEach((offset) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(165, now + offset);
          osc.frequency.exponentialRampToValueAtTime(55, now + offset + 0.07);
          g.gain.setValueAtTime(0.7, now + offset);
          g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.09);
          osc.connect(g);
          g.connect(this.sfxGain!);
          osc.start(now + offset);
          osc.stop(now + offset + 0.1);
        });
        break;
      }
      case 'alarm': {
        [0, 0.12, 0.24, 0.48, 0.6, 0.72].forEach((offset) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(980, now + offset);
          g.gain.setValueAtTime(0.18, now + offset);
          g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.09);
          osc.connect(g);
          g.connect(this.sfxGain!);
          osc.start(now + offset);
          osc.stop(now + offset + 0.1);
        });
        break;
      }
      case 'whoosh':
      case 'screech':
      case 'flash': {
        const len = Math.floor(ctx.sampleRate * (type === 'screech' ? 0.42 : 0.26));
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const filter = ctx.createBiquadFilter();
        filter.type = type === 'screech' ? 'bandpass' : 'lowpass';
        filter.frequency.setValueAtTime(type === 'screech' ? 1800 : 2800, now);
        filter.frequency.exponentialRampToValueAtTime(type === 'screech' ? 600 : 280, now + len / ctx.sampleRate);
        const g = ctx.createGain();
        g.gain.setValueAtTime(type === 'flash' ? 0.35 : 0.25, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + len / ctx.sampleRate);
        src.connect(filter);
        filter.connect(g);
        g.connect(this.sfxGain);
        src.start(now);
        break;
      }
      case 'scratch': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(620, now);
        osc.frequency.linearRampToValueAtTime(110, now + 0.2);
        g.gain.setValueAtTime(0.24, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.24);
        break;
      }
      case 'laugh': {
        [0, 0.13, 0.26].forEach((offset, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(480 + i * 55, now + offset);
          osc.frequency.exponentialRampToValueAtTime(640 + i * 40, now + offset + 0.08);
          g.gain.setValueAtTime(0.2, now + offset);
          g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.1);
          osc.connect(g);
          g.connect(this.sfxGain!);
          osc.start(now + offset);
          osc.stop(now + offset + 0.11);
        });
        break;
      }
    }
  }

  public async decodeBase64Audio(cacheKey: string, base64: string): Promise<AudioBuffer> {
    const cached = this.decodedCache.get(cacheKey);
    if (cached) return cached;
    const ctx = this.ensureContext();
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const audioBuffer = await ctx.decodeAudioData(bytes.buffer.slice(0));
    this.decodedCache.set(cacheKey, audioBuffer);
    return audioBuffer;
  }

  public async playVoiceBase64(cacheKey: string, base64: string): Promise<number | null> {
    this.stopVoice();
    if (!this.voiceEnabled || this.muted) return null;
    try {
      const ctx = this.ensureContext();
      const buffer = await this.decodeBase64Audio(cacheKey, base64);
      if (!this.voiceGain) return null;

      // Gently duck music while character speaks
      if (this.musicGain && this.musicEnabled) {
        this.musicGain.gain.setTargetAtTime(0.075, ctx.currentTime, 0.08);
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(this.voiceGain);
      source.onended = () => {
        if (this.currentVoiceSource === source) {
          this.currentVoiceSource = null;
          if (this.musicGain && this.musicEnabled && this.ctx) {
            this.musicGain.gain.setTargetAtTime(0.14, this.ctx.currentTime, 0.2);
          }
        }
      };
      this.currentVoiceSource = source;
      source.start(0);
      return buffer.duration;
    } catch (e) {
      console.warn('Could not play voice audio:', e);
      return null;
    }
  }

  public stopVoice() {
    if (this.currentVoiceSource) {
      try {
        this.currentVoiceSource.stop();
      } catch {
        // already stopped
      }
      this.currentVoiceSource = null;
    }
    if (this.musicGain && this.musicEnabled && this.ctx) {
      this.musicGain.gain.setTargetAtTime(0.14, this.ctx.currentTime, 0.15);
    }
  }

  public stopAll() {
    this.stopVoice();
    this.stopMusic();
  }
}

export const audioEngine = new StoryAudioEngine();
