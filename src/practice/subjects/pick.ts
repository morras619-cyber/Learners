import type { Option } from "./types";

/** The right one in a chosen place: never "always the first one". */
export const pick = (right: string, wrong: Option[], turn: number) => {
  const at = turn % (wrong.length + 1);
  return {
    kind: "pick" as const,
    options: [...wrong.slice(0, at), { text: right, reply: "" }, ...wrong.slice(at)],
    right: at,
  };
};
