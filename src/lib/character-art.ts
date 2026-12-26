/**
 * Stage 37: the list of finished character pictures (public/characters). A test checks that
 * the list and the folder match, and each file's name, size and see-through background.
 */
import art from "./character-art.json";

export const CHARACTER_ART: readonly string[] = art.files;
export const ART_MAX_BYTES = 30 * 1024;
/** <animal>-<mood> for the whole body, <animal>-face-<mood> for the round buddy (head and shoulders). */
export const ART_NAME = /^[a-z]+-(face-)?(idle|happy|thinking|cheering)\.(webp|png)$/;

/** Does this PNG or WebP file have a see-through (alpha) channel? Reads the file header. */
export function hasAlpha(bytes: Uint8Array): boolean {
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.slice(from, to));
  if (bytes[0] === 0x89 && ascii(1, 4) === "PNG") {
    const colourType = bytes[25];
    return colourType === 4 || colourType === 6 || hasChunk(bytes, "tRNS");
  }
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") {
    const chunk = ascii(12, 16);
    if (chunk === "VP8L") return (bytes[24] & 0x10) !== 0; // alpha_is_used bit
    if (chunk === "VP8X") return (bytes[20] & 0x10) !== 0; // alpha flag
    return false; // plain VP8: no alpha
  }
  return false;
}

function hasChunk(bytes: Uint8Array, name: string) {
  const want = [...name].map((c) => c.charCodeAt(0));
  for (let i = 8; i + 4 <= bytes.length; i++) {
    if (want.every((c, k) => bytes[i + k] === c)) return true;
  }
  return false;
}
