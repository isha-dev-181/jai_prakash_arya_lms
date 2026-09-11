// Web Audio API Sound Synthesizer for Lead Dynamic Reminders

export type NotificationToneType =
  | 'Chime'
  | 'Bell Ding'
  | 'Digital Ping'
  | 'Gentle Alert'
  | 'Urgent Double Tone';

export const NOTIFICATION_TONES: { id: NotificationToneType; label: string; desc: string }[] = [
  { id: 'Chime', label: 'Chime', desc: 'Harmonic two-tone chime' },
  { id: 'Bell Ding', label: 'Bell Ding', desc: 'Crisp crystal bell resonance' },
  { id: 'Digital Ping', label: 'Digital Ping', desc: 'Modern electronic soft ping' },
  { id: 'Gentle Alert', label: 'Gentle Alert', desc: 'Warm ambient chord alert' },
  { id: 'Urgent Double Tone', label: 'Urgent Double Tone', desc: 'Attention-grabbing double pulse' },
];

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx || audioCtx.state === 'closed') {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Plays a synthesized custom audio tone using Web Audio API
 * @param tone Name of the tone
 * @param volume Volume between 0 and 100
 */
export function playReminderTone(tone: string = 'Chime', volume: number = 80) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const masterGain = ctx.createGain();
    const normVol = Math.max(0, Math.min(1, (volume / 100) * 0.5)); // Safety scale
    masterGain.gain.setValueAtTime(normVol, now);
    masterGain.connect(ctx.destination);

    switch (tone) {
      case 'Bell Ding': {
        // High crystal bell ping with metallic harmonic
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        const gain2 = ctx.createGain();

        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(880, now); // A5

        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(1760, now); // A6 overtone

        gain1.gain.setValueAtTime(1, now);
        gain1.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

        gain2.gain.setValueAtTime(0.4, now);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

        osc1.connect(gain1);
        gain1.connect(masterGain);
        osc2.connect(gain2);
        gain2.connect(masterGain);

        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 1.25);
        osc2.stop(now + 0.85);
        break;
      }

      case 'Digital Ping': {
        // Futuristic clean ping
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(1250, now);
        osc.frequency.exponentialRampToValueAtTime(1400, now + 0.08);

        gain.gain.setValueAtTime(0.9, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

        osc.connect(gain);
        gain.connect(masterGain);

        osc.start(now);
        osc.stop(now + 0.4);
        break;
      }

      case 'Gentle Alert': {
        // Soothing 3-note triad chord (C5, E5, G5)
        const notes = [523.25, 659.25, 783.99];
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const startTime = now + idx * 0.08;

          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, startTime);

          gain.gain.setValueAtTime(0.01, startTime);
          gain.gain.linearRampToValueAtTime(0.4, startTime + 0.05);
          gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.9);

          osc.connect(gain);
          gain.connect(masterGain);

          osc.start(startTime);
          osc.stop(startTime + 0.95);
        });
        break;
      }

      case 'Urgent Double Tone': {
        // Attention-grabbing double high-low pulse
        const pulses = [
          { freq: 950, time: now },
          { freq: 1100, time: now + 0.18 },
        ];

        pulses.forEach(({ freq, time }) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();

          osc.type = 'square';
          osc.frequency.setValueAtTime(freq, time);

          gain.gain.setValueAtTime(0.35, time);
          gain.gain.exponentialRampToValueAtTime(0.001, time + 0.14);

          osc.connect(gain);
          gain.connect(masterGain);

          osc.start(time);
          osc.stop(time + 0.15);
        });
        break;
      }

      case 'Chime':
      default: {
        // Dual gentle bell chime (587Hz -> 880Hz)
        const notes = [587.33, 880];
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const startTime = now + idx * 0.12;

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, startTime);

          gain.gain.setValueAtTime(0.7, startTime);
          gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.8);

          osc.connect(gain);
          gain.connect(masterGain);

          osc.start(startTime);
          osc.stop(startTime + 0.85);
        });
        break;
      }
    }
  } catch (err) {
    console.warn('AudioContext playback error:', err);
  }
}
