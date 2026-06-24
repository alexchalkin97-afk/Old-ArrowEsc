/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SoundPackName } from '../types';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export function playSound(
  type: 'tap' | 'slide' | 'hit' | 'score' | 'win' | 'lose' | 'lock' | 'unlock',
  pack: SoundPackName = 'classic'
) {
  try {
    const currentVol = (window as any).gameVolume !== undefined ? (window as any).gameVolume : 0.8;
    if (currentVol <= 0) {
      return; // Sound is muted!
    }

    const originalCtx = getAudioContext();
    const now = originalCtx.currentTime;

    const masterGainNode = originalCtx.createGain();
    masterGainNode.gain.setValueAtTime(currentVol, now);
    masterGainNode.connect(originalCtx.destination);

    const ctx = new Proxy(originalCtx, {
      get(target, prop, receiver) {
        if (prop === 'destination') {
          return masterGainNode;
        }
        const val = Reflect.get(target, prop, receiver);
        if (typeof val === 'function') {
          return val.bind(target);
        }
        return val;
      }
    });

    const playClassicTap = () => {
      // VKontakte modern web notification sound style: light, crisp, high-pitched crystal bell dual-tones
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const oscSub = ctx.createOscillator(); // Add low warmth so the sound feels deep and elaborate

      const gain1 = ctx.createGain();
      const gain2 = ctx.createGain();
      const gainSub = ctx.createGain();

      // Delicate high bell frequencies
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(1318.51, now); // E6
      osc1.frequency.exponentialRampToValueAtTime(1300, now + 0.35);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(987.77, now + 0.008); // B5 (pleasant dual interval, staggered slightly for rich strum feel)
      osc2.frequency.exponentialRampToValueAtTime(975, now + 0.35);

      // Low end cozy resonance body so it feels premium and detailed
      oscSub.type = 'sine';
      oscSub.frequency.setValueAtTime(220, now); // A3
      oscSub.frequency.exponentialRampToValueAtTime(180, now + 0.18);

      gain1.gain.setValueAtTime(0.18, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

      gain2.gain.setValueAtTime(0.12, now + 0.008);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

      gainSub.gain.setValueAtTime(0.06, now);
      gainSub.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

      osc1.connect(gain1);
      gain1.connect(ctx.destination);

      osc2.connect(gain2);
      gain2.connect(ctx.destination);

      oscSub.connect(gainSub);
      gainSub.connect(ctx.destination);

      osc1.start(now);
      osc1.stop(now + 0.35);

      osc2.start(now + 0.008);
      osc2.stop(now + 0.35);

      oscSub.start(now);
      oscSub.stop(now + 0.18);
    };

    const playClassicSlide = () => {
      // Rich dual-oscillator sweep for sliding arrows
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      const gain2 = ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(220, now);
      osc1.frequency.exponentialRampToValueAtTime(880, now + 0.35);

      osc2.type = 'triangle'; // triangle adds a soft brass warmth
      osc2.frequency.setValueAtTime(222, now);
      osc2.frequency.exponentialRampToValueAtTime(885, now + 0.35);

      gain1.gain.setValueAtTime(0.15, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

      gain2.gain.setValueAtTime(0.06, now); // soft blend
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

      osc1.connect(gain1);
      gain1.connect(ctx.destination);

      osc2.connect(gain2);
      gain2.connect(ctx.destination);

      osc1.start(now);
      osc1.stop(now + 0.35);

      osc2.start(now);
      osc2.stop(now + 0.35);
    };

    const playClassicHit = () => {
      // Wood/Hollow timber acoustic hit block
      const oscBody = ctx.createOscillator();
      const oscClick = ctx.createOscillator();
      const gainBody = ctx.createGain();
      const gainClick = ctx.createGain();

      oscBody.type = 'triangle';
      oscBody.frequency.setValueAtTime(140, now);
      oscBody.frequency.exponentialRampToValueAtTime(45, now + 0.22);

      oscClick.type = 'square';
      oscClick.frequency.setValueAtTime(1200, now);
      oscClick.frequency.exponentialRampToValueAtTime(100, now + 0.02);

      gainBody.gain.setValueAtTime(0.35, now);
      gainBody.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

      gainClick.gain.setValueAtTime(0.08, now);
      gainClick.gain.exponentialRampToValueAtTime(0.001, now + 0.025);

      oscBody.connect(gainBody);
      gainBody.connect(ctx.destination);

      oscClick.connect(gainClick);
      gainClick.connect(ctx.destination);

      oscBody.start(now);
      oscBody.stop(now + 0.22);

      oscClick.start(now);
      oscClick.stop(now + 0.025);
    };

    const playClassicScore = () => {
      // Luxurious cascading crystal chime
      const freqs = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      freqs.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.04);
        osc.frequency.exponentialRampToValueAtTime(freq - 10, now + i * 0.04 + 0.35);

        gain.gain.setValueAtTime(0.12, now + i * 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.35);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + i * 0.04);
        osc.stop(now + i * 0.04 + 0.35);
      });
    };

    const playClassicWin = () => {
      // Deeper and highly polished rich fanfare chords
      const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50]; // C Major
      notes.forEach((freq, i) => {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        const gain2 = ctx.createGain();

        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(freq, now + i * 0.07);

        osc2.type = 'triangle'; // rich sub harmony to add warmth
        osc2.frequency.setValueAtTime(freq / 2, now + i * 0.07);

        gain1.gain.setValueAtTime(0.12, now + i * 0.07);
        gain1.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.3);

        gain2.gain.setValueAtTime(0.05, now + i * 0.07);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.3);

        osc1.connect(gain1);
        gain1.connect(ctx.destination);

        osc2.connect(gain2);
        gain2.connect(ctx.destination);

        osc1.start(now + i * 0.07);
        osc1.stop(now + i * 0.07 + 0.3);

        osc2.start(now + i * 0.07);
        osc2.stop(now + i * 0.07 + 0.3);
      });
    };

    const playClassicLose = () => {
      // Dramatically deeper minor key fall with soft detuning to add melancholy
      const notes = [311.13, 293.66, 277.18, 220.00]; 
      notes.forEach((freq, i) => {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        const gain2 = ctx.createGain();

        osc1.type = 'sawtooth';
        osc1.frequency.setValueAtTime(freq, now + i * 0.14);

        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(freq - 3, now + i * 0.14); // detuned sine chorus

        gain1.gain.setValueAtTime(0.14, now + i * 0.14);
        gain1.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.4);

        gain2.gain.setValueAtTime(0.08, now + i * 0.14);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.4);

        osc1.connect(gain1);
        gain1.connect(ctx.destination);

        osc2.connect(gain2);
        gain2.connect(ctx.destination);

        osc1.start(now + i * 0.14);
        osc1.stop(now + i * 0.14 + 0.4);

        osc2.start(now + i * 0.14);
        osc2.stop(now + i * 0.14 + 0.4);
      });
    };

    // Pack implementations
    if (pack === 'classic') {
      if (type === 'tap') playClassicTap();
      else if (type === 'slide') playClassicSlide();
      else if (type === 'hit') playClassicHit();
      else if (type === 'score') playClassicScore();
      else if (type === 'win') playClassicWin();
      else if (type === 'lose') playClassicLose();
      else if (type === 'lock' || type === 'unlock') playClassicTap();
    } else if (pack === 'retro') {
      // Hard/Crispy Retro Square Waves
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      if (type === 'tap') {
        osc.frequency.setValueAtTime(1000, now);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.05);
      } else if (type === 'slide') {
        osc.frequency.setValueAtTime(100, now);
        osc.frequency.linearRampToValueAtTime(400, now + 0.25);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.25);
      } else if (type === 'hit') {
        osc.frequency.setValueAtTime(120, now);
        osc.frequency.setValueAtTime(60, now + 0.05);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.15);
      } else if (type === 'score') {
        // Double-beep
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.setValueAtTime(1200, now + 0.08);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.2);
      } else if (type === 'win') {
        const arpeg = [440, 554.37, 659.25, 880, 1108.73, 1318.51, 1760];
        arpeg.forEach((f, i) => {
          const o = ctx.createOscillator(); o.type = 'square';
          const g = ctx.createGain(); o.frequency.setValueAtTime(f, now + i * 0.06);
          g.gain.setValueAtTime(0.08, now + i * 0.06);
          g.gain.exponentialRampToValueAtTime(0.01, now + i * 0.06 + 0.15);
          o.connect(g); g.connect(ctx.destination);
          o.start(now + i * 0.06); o.stop(now + i * 0.06 + 0.15);
        });
      } else if (type === 'lose') {
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.linearRampToValueAtTime(50, now + 0.4);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.4);
      } else {
        playClassicTap();
      }
    } else if (pack === 'arcade') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      if (type === 'tap') {
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.linearRampToValueAtTime(900, now + 0.08);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.08);
      } else if (type === 'slide') {
        // Fast vibrato slide
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.linearRampToValueAtTime(1600, now + 0.2);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.2);
      } else if (type === 'hit') {
        // Noise-like hit bonk
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.linearRampToValueAtTime(30, now + 0.1);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.1);
      } else if (type === 'score') {
        // Dual freq coin-pop
        const o1 = ctx.createOscillator(); o1.type = 'sine';
        const o2 = ctx.createOscillator(); o2.type = 'sine';
        const g = ctx.createGain();
        o1.frequency.setValueAtTime(987.77, now); // B5
        o2.frequency.setValueAtTime(1318.51, now + 0.08); // E6
        g.gain.setValueAtTime(0.15, now);
        g.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
        o1.connect(g); o2.connect(g); g.connect(ctx.destination);
        o1.start(now); o1.stop(now + 0.25);
        o2.start(now + 0.08); o2.stop(now + 0.25);
      } else if (type === 'win') {
        // Sweet quick victory melody
        const melody = [523.25, 523.25, 523.25, 523.25, 659.25, 587.33, 659.25, 783.99, 1046.50];
        melody.forEach((f, i) => {
          const o = ctx.createOscillator(); o.type = 'triangle';
          const g = ctx.createGain(); o.frequency.setValueAtTime(f, now + i * 0.08);
          g.gain.setValueAtTime(0.12, now + i * 0.08);
          g.gain.exponentialRampToValueAtTime(0.01, now + i * 0.08 + 0.15);
          o.connect(g); g.connect(ctx.destination);
          o.start(now + i * 0.08); o.stop(now + i * 0.08 + 0.15);
        });
      } else if (type === 'lose') {
        const fall = [400, 350, 300, 200];
        fall.forEach((f, i) => {
          const o = ctx.createOscillator(); o.type = 'sawtooth';
          const g = ctx.createGain(); o.frequency.setValueAtTime(f, now + i * 0.12);
          g.gain.setValueAtTime(0.15, now + i * 0.12);
          g.gain.exponentialRampToValueAtTime(0.01, now + i * 0.12 + 0.2);
          o.connect(g); g.connect(ctx.destination);
          o.start(now + i * 0.12); o.stop(now + i * 0.12 + 0.2);
        });
      } else {
        playClassicTap();
      }
    } else if (pack === 'scifi') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      if (type === 'tap') {
        osc.frequency.setValueAtTime(1200, now);
        osc.frequency.exponentialRampToValueAtTime(400, now + 0.06);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.06);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.06);
      } else if (type === 'slide') {
        osc.frequency.setValueAtTime(80, now);
        osc.frequency.exponentialRampToValueAtTime(2400, now + 0.35);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.35);
      } else if (type === 'hit') {
        // Metallic FM-like ping
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.exponentialRampToValueAtTime(200, now + 0.1);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.1);
      } else if (type === 'score') {
        // Portal swoop
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(2000, now + 0.2);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.2);
      } else if (type === 'win') {
        const sci = [440, 880, 1760];
        sci.forEach((f, i) => {
          const o = ctx.createOscillator(); o.type = 'sine';
          const g = ctx.createGain(); o.frequency.setValueAtTime(f, now + i * 0.1);
          g.gain.setValueAtTime(0.12, now + i * 0.1);
          g.gain.exponentialRampToValueAtTime(0.01, now + i * 0.1 + 0.3);
          o.connect(g); g.connect(ctx.destination);
          o.start(now + i * 0.1); o.stop(now + i * 0.1 + 0.3);
        });
      } else if (type === 'lose') {
        // Power-down sweep
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.5);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.5);
      } else {
        playClassicTap();
      }
    } else if (pack === 'synthwave') {
      // Synthwave-inspired cyberpunk synthetic sounds
      if (type === 'tap') {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();
        osc1.type = 'sawtooth';
        osc1.frequency.setValueAtTime(293.66, now); // D4
        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(295.66, now); // Detuned D4
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);
        osc1.start(now); osc1.stop(now + 0.12);
        osc2.start(now); osc2.stop(now + 0.12);
      } else if (type === 'slide') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(146.83, now); // D3
        osc.frequency.exponentialRampToValueAtTime(587.33, now + 0.25); // D5
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.25);
      } else if (type === 'hit') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.exponentialRampToValueAtTime(55, now + 0.15);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.15);
      } else if (type === 'score') {
        const freqs = [329.63, 392.00, 493.88, 587.33]; // Em7 chord glow
        freqs.forEach((f, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(f, now + idx * 0.04);
          gain.gain.setValueAtTime(0.06, now + idx * 0.04);
          gain.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.04 + 0.25);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + idx * 0.04);
          osc.stop(now + idx * 0.04 + 0.25);
        });
      } else if (type === 'win') {
        const notes = [293.66, 349.23, 440.00, 523.25, 587.33, 698.46, 880.00]; // D Minor Synthwave glow
        notes.forEach((f, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = i % 2 === 0 ? 'sawtooth' : 'triangle';
          osc.frequency.setValueAtTime(f, now + i * 0.06);
          gain.gain.setValueAtTime(0.06, now + i * 0.06);
          gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.06 + 0.2);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + i * 0.06);
          osc.stop(now + i * 0.06 + 0.2);
        });
      } else if (type === 'lose') {
        const notes = [146.83, 138.59, 130.81, 110.00];
        notes.forEach((f, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(f, now + idx * 0.12);
          gain.gain.setValueAtTime(0.12, now + idx * 0.12);
          gain.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.12 + 0.35);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + idx * 0.12);
          osc.stop(now + idx * 0.12 + 0.35);
        });
      } else {
        playClassicTap();
      }
    } else if (pack === 'orchestral') {
      // Orchestral pizzicato plucks, brass swells and dramatic timpani
      if (type === 'tap') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, now); // Pizzicato bell string
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.08);
      } else if (type === 'slide') {
        const freqs = [440, 554.37, 659.25, 880, 1108.73];
        freqs.forEach((f, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, now + i * 0.04);
          gain.gain.setValueAtTime(0.1, now + i * 0.04);
          gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.04 + 0.15);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + i * 0.04);
          osc.stop(now + i * 0.04 + 0.15);
        });
      } else if (type === 'hit') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(82.41, now); // Timpani E2
        osc.frequency.linearRampToValueAtTime(55, now + 0.25);
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.25);
      } else if (type === 'score') {
        const chord = [261.63, 311.13, 392.00, 523.25]; // Warm string triad
        chord.forEach((f) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, now);
          gain.gain.setValueAtTime(0.01, now);
          gain.gain.linearRampToValueAtTime(0.1, now + 0.05);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.35);
        });
      } else if (type === 'win') {
        const fanfare = [329.63, 415.30, 493.88, 659.25, 830.61, 987.77]; // E Major Fanfare
        fanfare.forEach((f, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(f, now + i * 0.07);
          gain.gain.setValueAtTime(0.1, now + i * 0.07);
          gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.07 + 0.25);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + i * 0.07);
          osc.stop(now + i * 0.07 + 0.25);
        });
      } else if (type === 'lose') {
        const cello = [110.00, 103.83, 82.41];
        cello.forEach((f, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(f, now + idx * 0.15);
          gain.gain.setValueAtTime(0.12, now + idx * 0.15);
          gain.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.15 + 0.4);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + idx * 0.15);
          osc.stop(now + idx * 0.15 + 0.4);
        });
      } else {
        playClassicTap();
      }
    } else if (pack === 'asmr') {
      // Crisp satisfying paper rubs, crinkles & micro click-clacks
      if (type === 'tap') {
        // High frequency crinkle pop
        const freqs = [3500, 4200];
        freqs.forEach((f, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, now + i * 0.012);
          gain.gain.setValueAtTime(0.1, now + i * 0.012);
          gain.gain.exponentialRampToValueAtTime(0.002, now + i * 0.012 + 0.02);
          osc.connect(gain); gain.connect(ctx.destination);
          osc.start(now + i * 0.012); osc.stop(now + i * 0.012 + 0.02);
        });
      } else if (type === 'slide') {
        // Soft sliding dry touch sequence
        const clicks = 6;
        for (let i = 0; i < clicks; i++) {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(2200 + Math.random() * 800, now + i * 0.035);
          g.gain.setValueAtTime(0.03, now + i * 0.035);
          g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.035 + 0.015);
          osc.connect(g); g.connect(ctx.destination);
          osc.start(now + i * 0.035); osc.stop(now + i * 0.035 + 0.015);
        }
      } else if (type === 'hit') {
        // Broad rustling paper snap
        const clusters = [1200, 2100, 3100, 4800];
        clusters.forEach((f, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(f, now);
          g.gain.setValueAtTime(0.06, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
          osc.connect(g); g.connect(ctx.destination);
          osc.start(now); osc.stop(now + 0.04);
        });
      } else if (type === 'score') {
        // Satisfying soft cascade rubs
        for (let i = 0; i < 4; i++) {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(3000 - i * 400 + Math.random() * 200, now + i * 0.05);
          g.gain.setValueAtTime(0.05, now + i * 0.05);
          g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.04);
          osc.connect(g); g.connect(ctx.destination);
          osc.start(now + i * 0.05); osc.stop(now + i * 0.05 + 0.04);
        }
      } else if (type === 'win') {
        // Happy bubbling wrap popping
        for (let i = 0; i < 9; i++) {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = 'sine';
          o.frequency.setValueAtTime(2500 + i * 150 + Math.random() * 200, now + i * 0.04);
          g.gain.setValueAtTime(0.05, now + i * 0.04);
          g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.03);
          o.connect(g); g.connect(ctx.destination);
          o.start(now + i * 0.04); o.stop(now + i * 0.04 + 0.03);
        }
      } else if (type === 'lose') {
        // Sigh-like soft white noise fade
        for (let i = 0; i < 6; i++) {
          const o = ctx.createOscillator(); const g = ctx.createGain();
          o.type = 'sine'; o.frequency.setValueAtTime(1400 - i * 120, now + i * 0.04);
          g.gain.setValueAtTime(0.06, now + i * 0.04);
          g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.15);
          o.connect(g); g.connect(ctx.destination);
          o.start(now + i * 0.04); o.stop(now + i * 0.04 + 0.15);
        }
      } else {
        playClassicTap();
      }
    } else if (pack === 'glass') {
      // Sparkling pure bell tones & beautiful glass clinks
      if (type === 'tap') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(2800, now);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.06);
      } else if (type === 'slide') {
        const chord = [1200, 1800, 2400, 3000];
        chord.forEach((f, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, now + i * 0.035);
          gain.gain.setValueAtTime(0.08, now + i * 0.035);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.035 + 0.1);
          osc.connect(gain); gain.connect(ctx.destination);
          osc.start(now + i * 0.035); osc.stop(now + i * 0.035 + 0.1);
        });
      } else if (type === 'hit') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1100, now);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.22);
      } else if (type === 'score') {
        const freqs = [1800, 2250, 2700];
        freqs.forEach((f) => {
          const osc = ctx.createOscillator(); const g = ctx.createGain();
          osc.type = 'sine'; osc.frequency.setValueAtTime(f, now);
          g.gain.setValueAtTime(0.08, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
          osc.connect(g); g.connect(ctx.destination);
          osc.start(now); osc.stop(now + 0.3);
        });
      } else if (type === 'win') {
        const notes = [1600, 2000, 2400, 3200, 4000];
        notes.forEach((f, i) => {
          const osc = ctx.createOscillator(); const g = ctx.createGain();
          osc.type = 'sine'; osc.frequency.setValueAtTime(f, now + i * 0.05);
          g.gain.setValueAtTime(0.08, now + i * 0.05);
          g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.2);
          osc.connect(g); g.connect(ctx.destination);
          osc.start(now + i * 0.05); osc.stop(now + i * 0.05 + 0.2);
        });
      } else if (type === 'lose') {
        const dry = [1200, 1000, 750];
        dry.forEach((f, i) => {
          const osc = ctx.createOscillator(); const g = ctx.createGain();
          osc.type = 'sine'; osc.frequency.setValueAtTime(f, now + i * 0.1);
          g.gain.setValueAtTime(0.12, now + i * 0.1);
          g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.18);
          osc.connect(g); g.connect(ctx.destination);
          osc.start(now + i * 0.1); osc.stop(now + i * 0.1 + 0.18);
        });
      } else {
        playClassicTap();
      }
    } else if (pack === 'keyboard') {
      // Tactile satisfying blue switches & clean plastic impacts
      if (type === 'tap') {
        // High clicker + low casing pop
        const oClick = ctx.createOscillator(); const oThud = ctx.createOscillator();
        const gClick = ctx.createGain(); const gThud = ctx.createGain();
        oClick.type = 'triangle'; oClick.frequency.setValueAtTime(3200, now);
        oThud.type = 'triangle'; oThud.frequency.setValueAtTime(85, now);
        gClick.gain.setValueAtTime(0.14, now); gClick.gain.exponentialRampToValueAtTime(0.001, now + 0.015);
        gThud.gain.setValueAtTime(0.18, now); gThud.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
        oClick.connect(gClick); gClick.connect(ctx.destination);
        oThud.connect(gThud); gThud.connect(ctx.destination);
        oClick.start(now); oClick.stop(now + 0.015);
        oThud.start(now); oThud.stop(now + 0.04);
      } else if (type === 'slide') {
        // Consecutive fast keypresses
        for (let i = 0; i < 4; i++) {
          const o = ctx.createOscillator(); const g = ctx.createGain();
          o.type = 'triangle'; o.frequency.setValueAtTime(2400 + i * 150 + Math.random() * 200, now + i * 0.04);
          g.gain.setValueAtTime(0.08, now + i * 0.04);
          g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.018);
          o.connect(g); g.connect(ctx.destination);
          o.start(now + i * 0.04); o.stop(now + i * 0.04 + 0.018);
        }
      } else if (type === 'hit') {
        // Satisfying Spacebar thud
        const oClick = ctx.createOscillator(); const oThud = ctx.createOscillator();
        const gClick = ctx.createGain(); const gThud = ctx.createGain();
        oClick.type = 'sine'; oClick.frequency.setValueAtTime(1400, now);
        oThud.type = 'triangle'; oThud.frequency.setValueAtTime(70, now);
        gClick.gain.setValueAtTime(0.1, now); gClick.gain.exponentialRampToValueAtTime(0.001, now + 0.02);
        gThud.gain.setValueAtTime(0.35, now); gThud.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        oClick.connect(gClick); gClick.connect(ctx.destination);
        oThud.connect(gThud); gThud.connect(ctx.destination);
        oClick.start(now); oClick.stop(now + 0.02);
        oThud.start(now); oThud.stop(now + 0.09);
      } else if (type === 'score') {
        // Quick 3-tap block
        for (let i = 0; i < 3; i++) {
          const o = ctx.createOscillator(); const g = ctx.createGain();
          o.type = 'triangle'; o.frequency.setValueAtTime(2000 - i * 200, now + i * 0.06);
          g.gain.setValueAtTime(0.1, now + i * 0.06);
          g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.02);
          o.connect(g); g.connect(ctx.destination);
          o.start(now + i * 0.06); o.stop(now + i * 0.06 + 0.02);
        }
      } else if (type === 'win') {
        for (let i = 0; i < 8; i++) {
          const o = ctx.createOscillator(); const g = ctx.createGain();
          o.type = 'triangle'; o.frequency.setValueAtTime(600 + i * 180, now + i * 0.045);
          g.gain.setValueAtTime(0.08, now + i * 0.045);
          g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.045 + 0.025);
          o.connect(g); g.connect(ctx.destination);
          o.start(now + i * 0.045); o.stop(now + i * 0.045 + 0.025);
        }
      } else if (type === 'lose') {
        // Sound of a keyboard sliding on desk / error knock
        const o = ctx.createOscillator(); const g = ctx.createGain();
        o.type = 'triangle'; o.frequency.setValueAtTime(45, now);
        g.gain.setValueAtTime(0.3, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        o.connect(g); g.connect(ctx.destination);
        o.start(now); o.stop(now + 0.2);
      } else {
        playClassicTap();
      }
    } else if (pack === 'bubble') {
      // Juicy organic bubble wrap pops that sweep UP rapid-fire
      if (type === 'tap') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(1400, now + 0.04);
        gain.gain.setValueAtTime(0.24, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.045);
      } else if (type === 'slide') {
        for (let i = 0; i < 5; i++) {
          const osc = ctx.createOscillator(); const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(180 + i * 50, now + i * 0.04);
          osc.frequency.exponentialRampToValueAtTime(1100 + i * 100, now + i * 0.04 + 0.035);
          gain.gain.setValueAtTime(0.12, now + i * 0.04);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.04);
          osc.connect(gain); gain.connect(ctx.destination);
          osc.start(now + i * 0.04); osc.stop(now + i * 0.04 + 0.04);
        }
      } else if (type === 'hit') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(750, now + 0.07);
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.075);
      } else if (type === 'score') {
        const notes = [300, 400];
        notes.forEach((b, i) => {
          const osc = ctx.createOscillator(); const g = ctx.createGain();
          osc.type = 'sine'; osc.frequency.setValueAtTime(b, now);
          osc.frequency.exponentialRampToValueAtTime(b * 4, now + 0.06);
          g.gain.setValueAtTime(0.12, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
          osc.connect(g); g.connect(ctx.destination);
          osc.start(now); osc.stop(now + 0.065);
        });
      } else if (type === 'win') {
        for (let i = 0; i < 9; i++) {
          const osc = ctx.createOscillator(); const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(300 + i * 60, now + i * 0.035);
          osc.frequency.exponentialRampToValueAtTime(1500 + i * 100, now + i * 0.035 + 0.035);
          gain.gain.setValueAtTime(0.1, now + i * 0.035);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.035 + 0.04);
          osc.connect(gain); gain.connect(ctx.destination);
          osc.start(now + i * 0.035); osc.stop(now + i * 0.035 + 0.04);
        }
      } else if (type === 'lose') {
        // Gurgling water bubbles going downwards
        for (let i = 0; i < 4; i++) {
          const osc = ctx.createOscillator(); const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(400 - i * 80, now + i * 0.09);
          osc.frequency.exponentialRampToValueAtTime(80, now + i * 0.09 + 0.08);
          gain.gain.setValueAtTime(0.15, now + i * 0.09);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.085);
          osc.connect(gain); gain.connect(ctx.destination);
          osc.start(now + i * 0.09); osc.stop(now + i * 0.09 + 0.085);
        }
      } else {
        playClassicTap();
      }
    } else if (pack === 'bass') {
      // Powerful chest-thumping sub bass & low-frequency drops
      if (type === 'tap') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(85, now);
        osc.frequency.exponentialRampToValueAtTime(45, now + 0.12);
        gain.gain.setValueAtTime(0.28, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.125);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.125);
      } else if (type === 'slide') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(55, now);
        osc.frequency.linearRampToValueAtTime(110, now + 0.25);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.25);
      } else if (type === 'hit') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(110, now);
        osc.frequency.exponentialRampToValueAtTime(32, now + 0.35);
        gain.gain.setValueAtTime(0.42, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.35);
      } else if (type === 'score') {
        const osc1 = ctx.createOscillator(); const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();
        osc1.type = 'sine'; osc2.type = 'sine';
        osc1.frequency.setValueAtTime(55, now);
        osc2.frequency.setValueAtTime(82.4, now); // Perfect fifth bass
        gain.gain.setValueAtTime(0.24, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc1.connect(gain); osc2.connect(gain); gain.connect(ctx.destination);
        osc1.start(now); osc1.stop(now + 0.3);
        osc2.start(now); osc2.stop(now + 0.3);
      } else if (type === 'win') {
        const pattern = [45, 55, 65, 55, 82.4, 110];
        pattern.forEach((f, i) => {
          const osc = ctx.createOscillator(); const g = ctx.createGain();
          osc.type = 'sine'; osc.frequency.setValueAtTime(f, now + i * 0.1);
          g.gain.setValueAtTime(0.16, now + i * 0.1);
          g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.12);
          osc.connect(g); g.connect(ctx.destination);
          osc.start(now + i * 0.1); osc.stop(now + i * 0.1 + 0.12);
        });
      } else if (type === 'lose') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(45, now);
        osc.frequency.linearRampToValueAtTime(25, now + 0.6);
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.6);
      } else {
        playClassicTap();
      }
    } else if (pack === 'portal') {
      // Science fiction space portals & wormhole warp triggers
      if (type === 'tap') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1400, now);
        osc.frequency.exponentialRampToValueAtTime(400, now + 0.08);
        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.08);
      } else if (type === 'slide') {
        const osc = ctx.createOscillator();
        const mod = ctx.createOscillator();
        const gain = ctx.createGain();
        const mGain = ctx.createGain();
        osc.type = 'sine'; mod.type = 'sine';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.linearRampToValueAtTime(1400, now + 0.25);
        mod.frequency.setValueAtTime(35, now);
        mGain.gain.setValueAtTime(200, now);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        mod.connect(mGain); mGain.connect(osc.frequency);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.25);
        mod.start(now); mod.stop(now + 0.25);
      } else if (type === 'hit') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(200, now);
        osc.frequency.exponentialRampToValueAtTime(80, now + 0.22);
        gain.gain.setValueAtTime(0.24, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.22);
      } else if (type === 'score') {
        const steps = [400, 800, 1600];
        steps.forEach((f, i) => {
          const osc = ctx.createOscillator(); const g = ctx.createGain();
          osc.type = 'sine'; osc.frequency.setValueAtTime(f, now + i * 0.04);
          osc.frequency.exponentialRampToValueAtTime(f + 200, now + i * 0.04 + 0.12);
          g.gain.setValueAtTime(0.08, now + i * 0.04);
          g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.12);
          osc.connect(g); g.connect(ctx.destination);
          osc.start(now + i * 0.04); osc.stop(now + i * 0.04 + 0.12);
        });
      } else if (type === 'win') {
        const chords = [523.25, 659.25, 783.99, 1046.50, 1318.51];
        chords.forEach((f, i) => {
          const osc = ctx.createOscillator(); const g = ctx.createGain();
          osc.type = 'sine'; osc.frequency.setValueAtTime(f, now + i * 0.06);
          osc.frequency.linearRampToValueAtTime(f + 300, now + i * 0.06 + 0.2);
          g.gain.setValueAtTime(0.08, now + i * 0.06);
          g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.205);
          osc.connect(g); g.connect(ctx.destination);
          osc.start(now + i * 0.06); osc.stop(now + i * 0.06 + 0.205);
        });
      } else if (type === 'lose') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(50, now + 0.45);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.45);
      } else {
        playClassicTap();
      }
    } else if (pack === 'nature') {
      // Woodblocks, organic whistling wind and lovely fluting bird chirps
      if (type === 'tap') {
        // Quick forest bird chirp
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1200, now);
        osc.frequency.linearRampToValueAtTime(1600, now + 0.035);
        osc.frequency.linearRampToValueAtTime(1100, now + 0.07);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.075);
      } else if (type === 'slide') {
        // Soft rustling bamboo/wind chime
        const breeze = [500, 600, 750, 900];
        breeze.forEach((f, i) => {
          const osc = ctx.createOscillator(); const g = ctx.createGain();
          osc.type = 'sine'; osc.frequency.setValueAtTime(f, now + i * 0.05);
          g.gain.setValueAtTime(0.06, now + i * 0.05);
          g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.12);
          osc.connect(g); g.connect(ctx.destination);
          osc.start(now + i * 0.05); osc.stop(now + i * 0.05 + 0.12);
        });
      } else if (type === 'hit') {
        // Weathered organic wood-block hit
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(450, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.11);
        gain.gain.setValueAtTime(0.32, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.115);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.115);
      } else if (type === 'score') {
        // Happy little chirp chord
        const chirps = [1500, 1800, 2200];
        chirps.forEach((f, idx) => {
          const osc = ctx.createOscillator(); const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, now + idx * 0.03);
          osc.frequency.linearRampToValueAtTime(f + 250, now + idx * 0.03 + 0.06);
          g.gain.setValueAtTime(0.06, now + idx * 0.03);
          g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.03 + 0.09);
          osc.connect(g); g.connect(ctx.destination);
          osc.start(now + idx * 0.03); osc.stop(now + idx * 0.03 + 0.09);
        });
      } else if (type === 'win') {
        // Glorious morning forest chorus
        const notes = [987.77, 1174.66, 1318.51, 1567.98, 1975.53];
        notes.forEach((f, i) => {
          const osc = ctx.createOscillator(); const g = ctx.createGain();
          osc.type = 'sine'; osc.frequency.setValueAtTime(f, now + i * 0.06);
          osc.frequency.linearRampToValueAtTime(f + 150, now + i * 0.06 + 0.1);
          g.gain.setValueAtTime(0.08, now + i * 0.06);
          g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.16);
          osc.connect(g); g.connect(ctx.destination);
          osc.start(now + i * 0.06); osc.stop(now + i * 0.06 + 0.16);
        });
      } else if (type === 'lose') {
        // Descending hollow branch drop
        const drops = [220, 196, 165, 130];
        drops.forEach((f, idx) => {
          const osc = ctx.createOscillator(); const g = ctx.createGain();
          osc.type = 'triangle'; osc.frequency.setValueAtTime(f, now + idx * 0.09);
          g.gain.setValueAtTime(0.14, now + idx * 0.09);
          g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.16);
          osc.connect(g); g.connect(ctx.destination);
          osc.start(now + idx * 0.09); osc.stop(now + idx * 0.09 + 0.16);
        });
      } else {
        playClassicTap();
      }
    } else if (pack === 'metal_chords') {
      // Aggressive distorted heavy metal guitar chords (analog overdrive simulation)
      if (type === 'tap') {
        const o1 = ctx.createOscillator(); const o2 = ctx.createOscillator();
        const g1 = ctx.createGain(); const g2 = ctx.createGain();
        o1.type = 'sawtooth'; o2.type = 'sawtooth';
        o1.frequency.setValueAtTime(146.83, now); // D3
        o2.frequency.setValueAtTime(220.00, now); // A3 power chord fifth
        g1.gain.setValueAtTime(0.12, now); g1.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        g2.gain.setValueAtTime(0.12, now); g2.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        o1.connect(g1); g1.connect(ctx.destination);
        o2.connect(g2); g2.connect(ctx.destination);
        o1.start(now); o1.stop(now + 0.1);
        o2.start(now); o2.stop(now + 0.1);
      } else if (type === 'slide') {
        const chord = [130.81, 146.83, 164.81]; // C3 to E3 power transition
        chord.forEach((f, i) => {
          const o = ctx.createOscillator(); const g = ctx.createGain();
          o.type = 'sawtooth'; o.frequency.setValueAtTime(f, now + i * 0.05);
          g.gain.setValueAtTime(0.08, now + i * 0.05);
          g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.12);
          o.connect(g); g.connect(ctx.destination);
          o.start(now + i * 0.05); o.stop(now + i * 0.05 + 0.12);
        });
      } else if (type === 'hit') {
        const o1 = ctx.createOscillator(); const o2 = ctx.createOscillator();
        const g = ctx.createGain();
        o1.type = 'sawtooth'; o2.type = 'sawtooth';
        o1.frequency.setValueAtTime(82.41, now); // Low E2 crunch
        o2.frequency.setValueAtTime(123.47, now); // B2 Fifth
        g.gain.setValueAtTime(0.22, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        o1.connect(g); o2.connect(g); g.connect(ctx.destination);
        o1.start(now); o1.stop(now + 0.25);
        o2.start(now); o2.stop(now + 0.25);
      } else if (type === 'score') {
        // Solid guitar power chord strike
        const guitar = [146.83, 220.00, 293.66, 440.00]; // Rich D Power Chord
        guitar.forEach((f) => {
          const o = ctx.createOscillator(); const g = ctx.createGain();
          o.type = 'sawtooth'; o.frequency.setValueAtTime(f, now);
          g.gain.setValueAtTime(0.06, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
          o.connect(g); g.connect(ctx.destination);
          o.start(now); o.stop(now + 0.35);
        });
      } else if (type === 'win') {
        // Epic heavy metal solo shred!
        const shred = [146.83, 220.00, 293.66, 329.63, 349.23, 440.00, 587.33];
        shred.forEach((f, i) => {
          const o = ctx.createOscillator(); const g = ctx.createGain();
          o.type = 'sawtooth'; o.frequency.setValueAtTime(f, now + i * 0.06);
          g.gain.setValueAtTime(0.08, now + i * 0.06);
          g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.16);
          o.connect(g); g.connect(ctx.destination);
          o.start(now + i * 0.06); o.stop(now + i * 0.06 + 0.16);
        });
      } else if (type === 'lose') {
        const drone = [110.00, 103.83, 82.41, 73.42]; // descending slow doom
        drone.forEach((f, i) => {
          const o = ctx.createOscillator(); const g = ctx.createGain();
          o.type = 'sawtooth'; o.frequency.setValueAtTime(f, now + i * 0.15);
          g.gain.setValueAtTime(0.15, now + i * 0.15);
          g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.15 + 0.4);
          o.connect(g); g.connect(ctx.destination);
          o.start(now + i * 0.15); o.stop(now + i * 0.15 + 0.4);
        });
      } else {
        playClassicTap();
      }
    } else if (pack === 'beatbox') {
      // Vocalized mouth sounds, high-hat whistles, tongue clicks, and deep vocal thumps
      if (type === 'tap') {
        // High hi-hat crisp sizzle "tsst"
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(8000, now);
        osc.frequency.exponentialRampToValueAtTime(2000, now + 0.035);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.04);
      } else if (type === 'slide') {
        // Vocal scratching effect "wu-wup"
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.linearRampToValueAtTime(450, now + 0.1);
        osc.frequency.linearRampToValueAtTime(220, now + 0.18);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.185);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.185);
      } else if (type === 'hit') {
        // Heavy bass mouth pop "pfhm"
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(130, now);
        osc.frequency.exponentialRampToValueAtTime(45, now + 0.16);
        gain.gain.setValueAtTime(0.38, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.165);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.165);
      } else if (type === 'score') {
        // Vocalized beatbox click-rimshot
        const oKick = ctx.createOscillator(); const oRim = ctx.createOscillator();
        const gKick = ctx.createGain(); const gRim = ctx.createGain();
        oKick.type = 'triangle'; oKick.frequency.setValueAtTime(90, now);
        oRim.type = 'sawtooth'; oRim.frequency.setValueAtTime(1200, now + 0.05);
        gKick.gain.setValueAtTime(0.25, now); gKick.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        gRim.gain.setValueAtTime(0.12, now + 0.05); gRim.gain.exponentialRampToValueAtTime(0.001, now + 0.05 + 0.04);
        oKick.connect(gKick); gKick.connect(ctx.destination);
        oRim.connect(gRim); gRim.connect(ctx.destination);
        oKick.start(now); oKick.stop(now + 0.1);
        oRim.start(now + 0.05); oRim.stop(now + 0.05 + 0.04);
      } else if (type === 'win') {
        const beat = [80, 200, 600, 1000, 1300, 800, 400];
        beat.forEach((f, i) => {
          const o = ctx.createOscillator(); const g = ctx.createGain();
          o.type = i % 2 === 0 ? 'triangle' : 'sawtooth';
          o.frequency.setValueAtTime(f, now + i * 0.065);
          g.gain.setValueAtTime(0.14, now + i * 0.065);
          g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.065 + 0.055);
          o.connect(g); g.connect(ctx.destination);
          o.start(now + i * 0.065); o.stop(now + i * 0.065 + 0.055);
        });
      } else if (type === 'lose') {
        // Vocally simulated fading disappointing groan "awwwww"
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(260, now);
        osc.frequency.linearRampToValueAtTime(130, now + 0.45);
        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.45);
      } else {
        playClassicTap();
      }
    } else {
      // Absolute fallback if somehow an unknown sound pack name gets passed
      if (type === 'tap') playClassicTap();
      else if (type === 'slide') playClassicSlide();
      else if (type === 'hit') playClassicHit();
      else if (type === 'score') playClassicScore();
      else if (type === 'win') playClassicWin();
      else if (type === 'lose') playClassicLose();
      else if (type === 'lock' || type === 'unlock') playClassicTap();
    }
  } catch (error) {
    console.warn('Web Audio Playback blocked or failed:', error);
  }
}
export function triggerHaptic() {
  if (navigator.vibrate) {
    try {
      navigator.vibrate(12);
    } catch (e) {
      // Ignored if browser rejects
    }
  }
}
