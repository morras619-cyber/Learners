/**
 * The one player behind every "Read to me" button (#109). One recording at a time: starting one
 * stops the other. Nothing is fetched until a child taps, and hearing it again uses the same
 * download, so it costs no mobile data to have the button on the screen.
 *
 * It only plays. It stores, sends and counts nothing, so listening is never part of a child's own
 * work or of any evidence. When a recording cannot be played, its button goes away and the words
 * stay: a child never has a button that does nothing.
 */
export type Reading = { url: string; state: "loading" | "playing" } | null;

let audio: HTMLAudioElement | null = null;
let now: Reading = null;
const broken = new Set<string>();
const listeners = new Set<() => void>();

function change(next: Reading) {
  now = next;
  listeners.forEach((l) => l());
}

export const reading = (): Reading => now;
/** This recording did not play here: no button for it until the page is opened again. */
export const isBroken = (url: string) => broken.has(url);
export function subscribeReading(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** Stops what is read now, or only this recording. */
export function stopReading(url?: string) {
  if (!now || (url && now.url !== url)) return;
  audio?.pause();
  change(null);
}

/** Reads from the beginning; also when it is read again. */
export function startReading(url: string) {
  audio?.pause();
  if (!audio || audio.getAttribute("src") !== url) {
    const next = new Audio(url);
    const mine = () => audio === next;
    next.addEventListener("ended", () => mine() && change(null));
    next.addEventListener("error", () => fail(next, url));
    audio = next;
  }
  const player = audio;
  player.currentTime = 0;
  change({ url, state: "loading" });
  Promise.resolve(player.play()).then(
    () => {
      if (audio === player && now?.url === url) change({ url, state: "playing" });
    },
    // Stopped before it began is not a broken recording.
    (e: unknown) => (e as { name?: string })?.name !== "AbortError" && fail(player, url),
  );
}

function fail(player: HTMLAudioElement, url: string) {
  broken.add(url);
  if (audio === player) audio = null;
  if (now?.url === url) now = null;
  change(now);
}
