import type { Track } from "../types/music";

/**
 * Dual-mode audio engine:
 * - Uses HTML5 <audio> for real user-uploaded local audio files.
 * - Uses a warm Web Audio API analog-rhodes ambient synthesizer for catalog preview tracks
 *   so every track plays rich, responsive audio without external streaming dependencies.
 */
class SonaAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private htmlAudio: HTMLAudioElement | null = null;
  private stepTimer: number | null = null;
  private isPlaying = false;
  private volume = 0.72;
  private stepIndex = 0;

  private ensureContext() {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume * 0.28;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private midiToFreq(midi: number) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  private triggerWarmNote(midi: number, durationSec: number, gainScale = 1) {
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const subOsc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const noteGain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(this.midiToFreq(midi), now);

    subOsc.type = "sine";
    subOsc.frequency.setValueAtTime(this.midiToFreq(midi - 12), now);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(920, now);
    filter.frequency.exponentialRampToValueAtTime(340, now + durationSec);

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(0.24 * gainScale, now + 0.04);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(filter);
    subOsc.connect(filter);
    filter.connect(noteGain);
    noteGain.connect(master);

    osc.start(now);
    subOsc.start(now);
    osc.stop(now + durationSec + 0.05);
    subOsc.stop(now + durationSec + 0.05);
  }

  public startTrack(track: Track, startAtSeconds = 0, crossfade = false) {
    this.stopAll();
    this.isPlaying = true;
    this.stepIndex = 0;

    if (track.localUrl) {
      const audio = new Audio(track.localUrl);
      audio.volume = crossfade ? 0.1 : this.volume;
      audio.currentTime = Math.max(0, startAtSeconds);
      this.htmlAudio = audio;
      void audio.play().catch(() => {
        // Browser autoplay guard handled gracefully
      });
      if (crossfade) {
        let step = 0;
        const fadeTimer = window.setInterval(() => {
          step += 1;
          if (!this.htmlAudio) {
            window.clearInterval(fadeTimer);
            return;
          }
          this.htmlAudio.volume = Math.min(this.volume, (step / 10) * this.volume);
          if (step >= 10) window.clearInterval(fadeTimer);
        }, 120);
      }
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    if (crossfade) {
      this.masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
      this.masterGain.gain.linearRampToValueAtTime(this.volume * 0.28, ctx.currentTime + 1.4);
    } else {
      this.masterGain.gain.setValueAtTime(this.volume * 0.28, ctx.currentTime);
    }

    // Minor 9th / warm analog progression intervals
    const chordVoicing = [0, 3, 7, 10, 14];
    const intervalMs = Math.max(360, Math.round((60 / track.bpm) * 1000));

    const playStep = () => {
      if (!this.isPlaying) return;
      const root = track.rootMidi + (Math.floor(this.stepIndex / 8) % 2 === 1 ? -2 : 0);
      const offset = chordVoicing[this.stepIndex % chordVoicing.length];
      this.triggerWarmNote(root + offset + 12, (intervalMs / 1000) * 1.85, 0.75);
      if (this.stepIndex % 4 === 0) {
        this.triggerWarmNote(root, (intervalMs / 1000) * 3.4, 0.9);
      }
      this.stepIndex += 1;
    };

    playStep();
    this.stepTimer = window.setInterval(playStep, intervalMs);
  }

  public pause() {
    this.isPlaying = false;
    if (this.stepTimer !== null) {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
    if (this.htmlAudio) {
      this.htmlAudio.pause();
    }
  }

  public seekLocal(seconds: number) {
    if (this.htmlAudio) {
      this.htmlAudio.currentTime = Math.max(0, seconds);
    }
  }

  public setVolume(nextVolume: number) {
    this.volume = Math.max(0, Math.min(1, nextVolume));
    if (this.htmlAudio) {
      this.htmlAudio.volume = this.volume;
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.28, this.ctx.currentTime, 0.05);
    }
  }

  public stopAll() {
    this.isPlaying = false;
    if (this.stepTimer !== null) {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
    if (this.htmlAudio) {
      this.htmlAudio.pause();
      this.htmlAudio.src = "";
      this.htmlAudio = null;
    }
  }
}

export const sonaAudio = new SonaAudioEngine();
