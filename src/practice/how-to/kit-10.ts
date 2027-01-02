/** Small helpers for the tenth set of draft lessons. */
import { howTo10For } from "@/i18n/how-to-10";
import type { HowTo10Messages } from "@/i18n/how-to-10-en";
import type { Setting } from "./kit";

export const words10 = (s: Setting): HowTo10Messages => howTo10For(s.m);
