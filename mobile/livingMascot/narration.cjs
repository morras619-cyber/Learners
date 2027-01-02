// A1: what the device voice is actually doing, so the teacher's mouth follows real narration
// timing and never pretends to speak. Fed by the speech engine's own events (start, each word
// boundary, end). Many voices send no word boundaries: then the mouth stays still, rather than
// moving as if speaking (A1 brief: no simulated continuous speech).
//
// A1.1 (founder, 21 December 2026: "a bit more smoothness"): each real word boundary opens the
// mouth for about as long as that word takes to say (from its letters), with one small beat per
// syllable, and the opening is eased in and out. A new word no longer snaps the mouth shut, the
// mouth no longer slams closed between words, and when the line ends it closes over a short
// moment instead of in one frame. It still moves only after a real word boundary of this cue's
// line, and never once the line has ended (beyond that closing moment) or was stopped.
const WORD_MS = 230; // shortest a word keeps the mouth moving (Astra's A1.12 review pulse)
const MS_PER_LETTER = 62; // about the device voice at rate 0.9
const LONGEST_WORD_MS = 560;
const OPEN_MS = 35; // easing time constant while opening
const CLOSE_MS = 70; // easing time constant while closing
const TAIL_MS = 160; // closing moment after the line ends

/** Beats in a word: groups of vowels (English and Afrikaans), at least one, at most four. */
function syllables(word) {
  const groups = String(word || "")
    .toLowerCase()
    .match(/[aeiouyáéèêëíîïóôöúûü]+/g);
  return Math.min(4, Math.max(1, groups ? groups.length : 1));
}

/** How long a word keeps the mouth moving, from its number of letters. */
function wordMs(word) {
  const letters = String(word || "").replace(/[^\p{L}\p{N}]/gu, "").length;
  return Math.min(LONGEST_WORD_MS, Math.max(WORD_MS, letters * MS_PER_LETTER));
}

/** The opening the voice asks for, `age` ms into a word of `dur` ms with `beats` syllables. */
function shape(age, dur, beats) {
  if (!(age >= 0 && age < dur)) return 0;
  const p = age / dur;
  const whole = Math.pow(Math.sin(Math.PI * p), 0.6); // 0 at both ends, wide in the middle
  const beat = beats > 1 ? 0.72 + 0.28 * Math.abs(Math.cos(Math.PI * p * beats)) : 1;
  return whole * beat;
}

function createNarration() {
  let cur = null; // { id, playing, endedAt, word, dur, beats, value, last }
  const listeners = new Set();
  return {
    /** Call `fn(id)` whenever a line starts playing; returns a function that stops listening.
     * A1.2: lets a resting teacher wake for later words of the same frame (counting aloud). */
    listen(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    /** The line for cue `id` started playing. */
    start(id) {
      cur = {
        id,
        playing: true,
        endedAt: null,
        word: -Infinity,
        dur: WORD_MS,
        beats: 1,
        value: 0,
        last: null,
      };
      listeners.forEach((fn) => fn(id));
    },
    /** A word boundary at time `t` (performance.now()); `text` is the word, when known. */
    word(id, t, text) {
      if (!cur || cur.id !== id || !cur.playing || !Number.isFinite(t)) return;
      cur.word = t;
      cur.dur = wordMs(text);
      cur.beats = syllables(text);
    },
    /** The line for cue `id` ended (or failed) at time `t` (defaults to now). */
    end(id, t) {
      if (!cur || cur.id !== id || !cur.playing) return;
      cur.playing = false;
      cur.endedAt = Number.isFinite(t)
        ? t
        : typeof performance !== "undefined"
          ? performance.now()
          : 0;
    },
    /** All speech was cancelled. */
    stop() {
      cur = null;
    },
    /** True while the line for cue `id` is playing. */
    playing(id) {
      return Boolean(cur && cur.id === id && cur.playing);
    },
    /** The controller's audio argument for cue `id` at time `t`, carrying the cue's ticket. */
    audio(id, t, ticket) {
      const closed = { ticket, playing: false, openness: 0 };
      if (!cur || cur.id !== id) return closed;
      const ending = !cur.playing;
      if (ending && (cur.endedAt === null || t - cur.endedAt >= TAIL_MS)) return closed;
      const target = ending ? 0 : shape(t - cur.word, cur.dur, cur.beats);
      // Ease towards the target (time-based, so it looks the same at any frame rate).
      const dt = cur.last === null ? 100 : Math.min(1000, Math.max(0, t - cur.last));
      cur.last = t;
      const tau = target > cur.value ? OPEN_MS : CLOSE_MS;
      cur.value += (target - cur.value) * (1 - Math.exp(-dt / tau));
      if (cur.value < 0.01) cur.value = 0;
      if (ending && cur.value === 0) return closed;
      return { ticket, playing: true, openness: Math.min(1, cur.value) };
    },
  };
}

module.exports = { WORD_MS, TAIL_MS, createNarration, syllables, wordMs };
