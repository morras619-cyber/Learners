/** Small helpers for the seventh set of draft lessons. */
import { howTo7For } from "@/i18n/how-to-7";
import type { HowTo7Messages } from "@/i18n/how-to-7-en";
import type { Setting } from "./kit";

export const words7 = (s: Setting): HowTo7Messages => howTo7For(s.m);
