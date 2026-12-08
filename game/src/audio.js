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
}
