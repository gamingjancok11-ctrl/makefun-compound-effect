// Tiny procedural sound effects with WebAudio: no audio files, nothing to load.
// Sounds only ever start from a click or key press, so the browser allows them.

let context = null;

function tone(frequency, seconds, delay = 0, type = 'sine', volume = 0.12) {
  if (!context) context = new AudioContext();
  const start = context.currentTime + delay;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + seconds);
}

/** Play the sound for a game event: right, wrong, bank, timeout or start. */
export function playEventSound(event, streak = 0) {
  try {
    if (event === 'right') {
      const lift = Math.min(streak, 8) * 40;
      tone(520 + lift, 0.12);
      tone(780 + lift, 0.16, 0.07);
    } else if (event === 'wrong' || event === 'timeout') {
      tone(180, 0.22, 0, 'square', 0.06);
      tone(140, 0.26, 0.1, 'square', 0.06);
    } else if (event === 'bank') {
      tone(523, 0.14);
      tone(659, 0.14, 0.1);
      tone(784, 0.22, 0.2);
    } else if (event === 'start') {
      tone(440, 0.12);
      tone(660, 0.18, 0.09);
    }
  } catch {
    // Sound is decoration; a blocked AudioContext must never break a pick.
  }
}
