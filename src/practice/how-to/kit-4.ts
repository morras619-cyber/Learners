/** The words of the fourth set of draft lessons (decimals and fractions, Grades 3 to 7). */
import { howTo4For } from "@/i18n/how-to-4";
import type { HowTo4Messages } from "@/i18n/how-to-4-en";
import type { Setting } from "./kit";

export const words4 = (s: Setting): HowTo4Messages => howTo4For(s.m);
