/** Small helpers for the fourteenth set of draft lessons (growing patterns, pie charts, scale, days, names). */
import { howTo14For } from "@/i18n/how-to-14";
import type { HowTo14Messages } from "@/i18n/how-to-14-en";
import type { Setting } from "./kit";

export const words14 = (s: Setting): HowTo14Messages => howTo14For(s.m);
