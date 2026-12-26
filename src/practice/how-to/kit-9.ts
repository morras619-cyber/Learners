/** Small helpers for the ninth set of draft lessons. */
import { howTo9For } from "@/i18n/how-to-9";
import type { HowTo9Messages } from "@/i18n/how-to-9-en";
import type { Setting } from "./kit";

export const words9 = (s: Setting): HowTo9Messages => howTo9For(s.m);
