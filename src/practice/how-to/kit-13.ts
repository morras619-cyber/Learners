/** Small helpers for the thirteenth set of draft lessons (time, primes, triangles, simplest form, tenths). */
import { howTo13For } from "@/i18n/how-to-13";
import type { HowTo13Messages } from "@/i18n/how-to-13-en";
import type { Setting } from "./kit";

export const words13 = (s: Setting): HowTo13Messages => howTo13For(s.m);
