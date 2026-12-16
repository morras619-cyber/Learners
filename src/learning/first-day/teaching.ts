/** Node adapter: validate and load the existing lesson content before running FD2. */
import { readIdeaContent } from "@/learning/idea-content";
import type { Scope } from "./diagnostic";
import { createFirstDayTeachingCore } from "./teaching-core";
export { FD2_VERSION } from "./teaching-core";
export function createFirstDayTeaching(input: Scope) {
  return createFirstDayTeachingCore(input, readIdeaContent());
}
