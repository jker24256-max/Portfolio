import { PORTFOLIO_PROFILE } from '../data/portfolioData';

export const SOUNDTRACK_META = {
  title: 'Interstellar Main Theme',
  artist: 'Hans Zimmer',
};

class ExclusiveSoundtrackPlayer {
  private audio: HTMLAudioElement | null = null;
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private sourceConnected = false;
  private isPlayingState = false;
  private volume = 0.55;

  private ensureAudio() {
    if (!this.audio) {
      const el = new Audio(PORTFOLIO_PROFILE.soundtrackUrl);
      el.loop = true;
      el.preload = 'auto';
      el.volume = this.volume;
      el.addEventListener('play', () => {
        this.isPlayingState = true;
      });
      el.addEventListener('pause', () => {
        this.isPlayingState = false;
      });
      this.audio = el;
    }
  }

  private async ensureAnalyzerConnected(): Promise<boolean> {
    if (!this.audio) return false;
    if (this.sourceConnected && this.ctx?.state === 'running') {
      return true;
    }

    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        this.ctx = new AudioCtx();
      }

      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }

      if (this.ctx.state === 'running' && !this.sourceConnected) {
        const analyser = this.ctx.createAnalyser();
        analyser.fftSize = 64;
        analyser.smoothingTimeConstant = 0.85;

        const source = this.ctx.createMediaElementSource(this.audio);
        source.connect(analyser);
        analyser.connect(this.ctx.destination);

        this.analyser = analyser;
        this.sourceConnected = true;
      }

      return this.sourceConnected && this.ctx.state === 'running';
    } catch {
      return false;
    }
  }

  public getIsPlaying() {
    return this.isPlayingState;
  }

  public isVisualizerConnected() {
    return this.sourceConnected && this.ctx?.state === 'running';
  }

  public getVolume() {
    return this.volume;
  }

  public setVolume(nextVol: number) {
    this.volume = Math.max(0.05, Math.min(1, nextVol));
    if (this.audio) {
      this.audio.volume = this.volume;
    }
  }

  public async play(): Promise<boolean> {
    this.ensureAudio();
    if (!this.audio) return false;

    await this.ensureAnalyzerConnected();

    try {
      if (this.audio.paused) {
        await this.audio.play();
      }
      this.isPlayingState = !this.audio.paused;
      return this.isPlayingState;
    } catch {
      this.isPlayingState = false;
      return false;
    }
  }

  public getFrequencyData(target: Uint8Array<ArrayBuffer>): boolean {
    if (!this.analyser || !this.isPlayingState || this.ctx?.state !== 'running') {
      return false;
    }
    this.analyser.getByteFrequencyData(target);
    return true;
  }
}

export const ambientSynth = new ExclusiveSoundtrackPlayer();
