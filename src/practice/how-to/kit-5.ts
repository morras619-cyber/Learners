/** The words of the fifth set of draft lessons (measuring shapes, and numbers in Grades 6 and 7). */
import { howTo5For } from "@/i18n/how-to-5";
import type { HowTo5Messages } from "@/i18n/how-to-5-en";
import type { Setting } from "./kit";

export const words5 = (s: Setting): HowTo5Messages => howTo5For(s.m);
