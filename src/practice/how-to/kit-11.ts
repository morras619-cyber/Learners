/** Small helpers for the choices in the oldest lessons. */
import { howTo11For } from "@/i18n/how-to-11";
import type { HowTo11Messages } from "@/i18n/how-to-11-en";
import type { Setting } from "./kit";

export const words11 = (s: Setting): HowTo11Messages => howTo11For(s.m);
