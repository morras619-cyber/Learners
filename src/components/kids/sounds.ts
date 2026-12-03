/**
 * Optional sounds for children's screens: short tones made by the phone itself (Web Audio),
 * no sound files to download. OFF unless switched on; the choice is kept only on this phone.
 */
const KEY = "learners.sounds";

export function soundsOn(): boolean {
  try {
    return localStorage.getItem(KEY) === "on";
  } catch {
    return false;
  }
}

const listeners = new Set<() => void>();

export function setSoundsOn(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // storage blocked: sounds just stay off
  }
  listeners.forEach((l) => l());
}

/** For React's useSyncExternalStore: tells screens when the setting changes. */
export function subscribeSounds(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

let ctx: AudioContext | undefined;

function tones(notes: { f: number; at: number; len: number }[]) {
  if (!soundsOn()) return;
  try {
    ctx ??= new AudioContext();
    const start = ctx.currentTime;
    for (const n of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = n.f;
      gain.gain.setValueAtTime(0.0001, start + n.at);
      gain.gain.exponentialRampToValueAtTime(0.2, start + n.at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + n.at + n.len);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start + n.at);
      osc.stop(start + n.at + n.len + 0.05);
    }
  } catch {
    // no audio on this phone: carry on silently
  }
}

/** A happy rising chime. */
export const playRight = () =>
  tones([
    { f: 523, at: 0, len: 0.15 },
    { f: 659, at: 0.1, len: 0.15 },
    { f: 784, at: 0.2, len: 0.3 },
  ]);

/** A soft, friendly "hmm" (never a harsh buzzer). */
export const playTryAgain = () =>
  tones([
    { f: 392, at: 0, len: 0.18 },
    { f: 349, at: 0.15, len: 0.25 },
  ]);

/** A little fanfare. */
export const playLevelUp = () =>
  tones([
    { f: 523, at: 0, len: 0.12 },
    { f: 659, at: 0.1, len: 0.12 },
    { f: 784, at: 0.2, len: 0.12 },
    { f: 1047, at: 0.3, len: 0.4 },
  ]);
