/**
 * The one player behind every "Read to me" button on the phone (#109), with the rules of the website's
 * (src/components/kids/read-player.ts): one recording at a time, nothing fetched before a tap, always
 * from the beginning, and a recording that does not play takes its button away. It stores, sends and
 * counts nothing: listening is never the child's own work.
 *
 * THE BOUNDARY: this app has no package that can play sound. `open` is where one goes in:
 *   open(url, { onEnd, onError }) -> { play(): Promise, stop() }
 * where `play` starts at the beginning, also the second time. Without it `ready()` is false and no
 * button is shown anywhere, whatever the server sends. Never a phone voice.
 */
function createReadPlayer(open = null) {
  let sound = null; // { url, player }
  let now = null; // { url, state: "loading" | "playing" }
  const broken = new Set();
  const listeners = new Set();
  const change = (next) => {
    now = next;
    listeners.forEach((f) => f());
  };
  const fail = (mine) => {
    broken.add(mine.url);
    if (sound === mine) sound = null;
    change(now?.url === mine.url ? null : now);
  };
  const stop = (url) => {
    if (!now || (url && now.url !== url)) return;
    sound?.player.stop();
    change(null);
  };
  const start = (url) => {
    if (!open) return;
    sound?.player.stop();
    if (sound?.url !== url) {
      const mine = { url, player: null };
      sound = mine;
      try {
        mine.player = open(url, {
          onEnd: () => sound === mine && change(null),
          onError: () => fail(mine),
        });
      } catch {
        return fail(mine);
      }
    }
    const mine = sound;
    const turn = { url, state: "loading" };
    change(turn);
    Promise.resolve()
      .then(() => (now === turn ? mine.player.play() : undefined)) // stopped in between: nothing begins
      .then(
        () => now === turn && change({ url, state: "playing" }),
        // Stopped before it began is not a broken recording.
        () => now === turn && fail(mine),
      );
  };
  return {
    ready: () => !!open,
    now: () => now,
    isBroken: (url) => broken.has(url),
    subscribe: (f) => {
      listeners.add(f);
      return () => void listeners.delete(f);
    },
    start,
    stop,
    /** The one line a sound package needs at the app's start; a test uses it with a made-up sound. */
    use: (next) => {
      stop();
      sound = null;
      broken.clear();
      open = next;
      change(null);
    },
  };
}

/** The recording of these exact words in what the server sent, or undefined. */
const readOf = (reads, text) =>
  text && reads && Object.hasOwn(reads, text.normalize("NFC").trim())
    ? reads[text.normalize("NFC").trim()]
    : undefined;

module.exports = { createReadPlayer, readOf, player: createReadPlayer() };
