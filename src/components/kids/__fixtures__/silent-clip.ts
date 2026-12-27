/**
 * For tests only: a recording of silence, made by code, and a way to register it for one text. It
 * holds no voice, is not in public/ and is never imported by the app (read-to-me.test.ts checks).
 */
import { RECORDED, type ReadLanguage, type RecordedClip } from "@/questions/read-aloud";
import { clipIdFor, fileSha256, textHash } from "@/questions/read-aloud-ids";

/** About `seconds` of silent MP3: empty frames of 417 bytes (MPEG-1 Layer III, 128 kbit/s). */
export function silentClip(seconds = 1): Uint8Array {
  const frames = Math.ceil((seconds * 44_100) / 1152);
  const out = new Uint8Array(frames * 417);
  for (let i = 0; i < frames; i++) out.set([0xff, 0xfb, 0x90, 0x64], i * 417);
  return out;
}

/** Registers the silence as the approved recording of this text. Returns how to undo it. */
export function withSilentClip(lang: ReadLanguage, text: string, more: Partial<RecordedClip> = {}) {
  const map = RECORDED[lang] as Map<string, RecordedClip>;
  const clip = clipIdFor(lang, text)!;
  map.set(text, {
    clip,
    textHash: textHash(text),
    approved: true,
    approvedTextHash: textHash(text),
    fileSha256: fileSha256(silentClip()),
    ...more,
  });
  return { url: `/audio/${lang}/${clip}.mp3`, undo: () => void map.delete(text) };
}
