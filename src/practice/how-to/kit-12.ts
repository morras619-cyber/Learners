/** Small helpers for the twelfth set of draft lessons (rates, ratio, interest, powers, letters). */
import { howTo12For } from "@/i18n/how-to-12";
import type { HowTo12Messages } from "@/i18n/how-to-12-en";
import type { Setting } from "./kit";

export const words12 = (s: Setting): HowTo12Messages => howTo12For(s.m);
