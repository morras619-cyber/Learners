/** Small helpers for the eighth set of draft lessons. */
import { howTo8For } from "@/i18n/how-to-8";
import type { HowTo8Messages } from "@/i18n/how-to-8-en";
import type { Setting } from "./kit";

export const words8 = (s: Setting): HowTo8Messages => howTo8For(s.m);
