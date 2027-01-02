/** The approved dashboard's icon and colour for each kind of subject, for every parent page. */
import type { IconName } from "@/app/account/dashboard/[childId]/Icon";

type Tone = "mint" | "blue" | "purple" | "orange" | "rose";
const LOOKS: [RegExp, IconName, Tone][] = [
  [/^MATH/, "calculator", "mint"],
  [/^ENG/, "book-open", "blue"],
  [/^AFR/, "languages", "purple"],
  [/^N/, "flask-conical", "orange"],
  [/^(SS|HIST|GEO)/, "globe", "blue"],
  [/^L/, "heart-pulse", "rose"],
  [/^EMS/, "chart-column", "mint"],
  [/^TECH/, "compass", "orange"],
];
/** The same colours as dashboard.css, for pages outside it. */
const COLOURS: Record<Tone, { background: string; color: string }> = {
  mint: { background: "#e3f3eb", color: "#197564" },
  purple: { background: "#f0ebfd", color: "#7753bd" },
  blue: { background: "#e6f1fc", color: "#376ea2" },
  orange: { background: "#fff0df", color: "#a35d18" },
  rose: { background: "#fce8ec", color: "#ab4965" },
};
export function subjectLook(code: string) {
  const [, icon, tone] = LOOKS.find(([is]) => is.test(code)) ?? [/./, "notebook-text", "rose"];
  return { icon, tone, colours: COLOURS[tone as Tone] } as {
    icon: IconName;
    tone: Tone;
    colours: { background: string; color: string };
  };
}
