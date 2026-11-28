// Gobble Escape — all sound is synthesised with WebAudio: short oscillator
// blips for jumps, corn, hits and jingles. No audio files, no network.

export function createSoundBank() {
  let context = null;
  let muted = false;

  function ensureContext() {
    if (context === null) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    }
    if (context.state === 'suspended') void context.resume();
    return context;
  }

  function tone(freqStart, freqEnd, duration, type, volume, when = 0) {
    if (muted) return;
    const ctx = ensureContext();
    if (ctx === null) return;
    const start = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqEnd), start + duration);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  function gobble() {
    // Two quick descending clucks, like a turkey's gobble-gobble.
    tone(420, 180, 0.09, 'square', 0.12);
    tone(380, 160, 0.09, 'square', 0.12, 0.11);
  }

  return {
    unlock() {
      ensureContext();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    jump() {
      tone(280, 620, 0.16, 'sine', 0.14);
    },
    slide() {
      tone(500, 220, 0.12, 'triangle', 0.08);
    },
    corn() {
      tone(880, 880, 0.07, 'sine', 0.12);
      tone(1320, 1320, 0.09, 'sine', 0.1, 0.07);
    },
    golden() {
      tone(660, 660, 0.08, 'sine', 0.12);
      tone(880, 880, 0.08, 'sine', 0.12, 0.08);
      tone(1320, 1320, 0.14, 'sine', 0.12, 0.16);
    },
    hit() {
      tone(160, 60, 0.25, 'sawtooth', 0.18);
      tone(90, 50, 0.3, 'square', 0.1, 0.02);
    },
    spotted() {
      tone(700, 700, 0.09, 'square', 0.1);
      tone(700, 700, 0.09, 'square', 0.1, 0.12);
    },
    caught() {
      gobble();
      tone(392, 392, 0.18, 'triangle', 0.12, 0.25);
      tone(330, 330, 0.18, 'triangle', 0.12, 0.45);
      tone(262, 220, 0.4, 'triangle', 0.12, 0.65);
    },
    escaped() {
      const notes = [523, 659, 784, 1047];
      notes.forEach((freq, index) => tone(freq, freq, 0.22, 'triangle', 0.13, index * 0.16));
      gobble();
    },
    click() {
      tone(600, 600, 0.05, 'sine', 0.08);
    },
  };
}
