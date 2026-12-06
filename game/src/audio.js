// Tiny sounds, made with the Web Audio oscillator — no audio files, no
// network. A soft chime for a puzzle step, a bright pair for a take, a
// little arpeggio for the win, and a low thud for a wrong idea.
let audioContext = null;

function context() {
  if (!audioContext) {
    try {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return null;
    }
  }
  if (audioContext && audioContext.state === 'suspended') {
    audioContext.resume().catch(() => {});
  }
  return audioContext;
}

function note(ctx, frequency, startAt, duration, volume) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.value = frequency;
  gain.gain.setValueAtTime(0, startAt);
  gain.gain.linearRampToValueAtTime(volume, startAt + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, startAt + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startAt);
  osc.stop(startAt + duration + 0.05);
}

/** Play the named sound: 'use' | 'pickup' | 'talk' | 'thud' | 'win' | 'none'. */
export function playSound(name) {
  if (!name || name === 'none') return;
  const ctx = context();
  if (!ctx) return;
  const now = ctx.currentTime;
  switch (name) {
    case 'use':
      note(ctx, 523, now, 0.18, 0.12);
      note(ctx, 784, now + 0.09, 0.22, 0.1);
      break;
    case 'pickup':
      note(ctx, 659, now, 0.16, 0.12);
      note(ctx, 880, now + 0.08, 0.2, 0.1);
      break;
    case 'talk':
      note(ctx, 440, now, 0.12, 0.07);
      break;
    case 'thud':
      note(ctx, 140, now, 0.2, 0.14);
      break;
    case 'win':
      [523, 659, 784, 1047].forEach((freq, i) => note(ctx, freq, now + i * 0.12, 0.3, 0.12));
      break;
    default:
      break;
  }
}
