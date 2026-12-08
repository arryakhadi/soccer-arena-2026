// SPDX-License-Identifier: MIT
export class AudioManager {
  constructor() {
    this.ctx = null;
  }
  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
    }
  }
  playBeep(freq = 440, typeOrDuration = 'sine', durationArg = 0.1) {
    if (!this.ctx) return;
    try {
      let type = 'sine';
      let duration = durationArg;
      if (typeof typeOrDuration === 'number') {
        duration = typeOrDuration;
      } else if (typeof typeOrDuration === 'string') {
        type = typeOrDuration;
      }

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch(e) {}
  }
  playKick() { this.playBeep(180, 'triangle', 0.15); }
  playGoal() { 
    this.playBeep(300, 'square', 0.1);
    setTimeout(() => this.playBeep(450, 'square', 0.2), 120);
    setTimeout(() => this.playBeep(600, 'square', 0.3), 240);
  }
  playWhistle() { this.playBeep(800, 'sawtooth', 0.4); }

  playCrowd(duration = 1.5) {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const sampleRate = this.ctx.sampleRate;
      const buffer = this.ctx.createBuffer(1, sampleRate * duration, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1000;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      source.start(now);
      source.stop(now + duration);
    } catch (e) {}
  }
}
