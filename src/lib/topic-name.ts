/**
 * Topic names on a child's own screens, for the website and the phone alike: the friendly draft
 * names of src/i18n/young-topics.ts with the intelligent homepage switch, else as before.
 */
import { displayTitle } from "@/components/kids/title";
import { topicNameFor } from "@/i18n/young-topics";
import { getConfig } from "./config";

/** The same for one line of the study plan: a book's own title is never changed. */
export const planTopicName =
  (learner: Parameters<typeof topicNameFor>[0]) =>
  (t: { title: string; work?: unknown }): string =>
    t.work ? t.title : childTopicName(learner)(t.title);

export const childTopicName = (learner: Parameters<typeof topicNameFor>[0]) =>
  getConfig().intelligentHome ? topicNameFor(learner) : displayTitle;
