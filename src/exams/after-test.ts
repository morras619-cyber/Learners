/**
 * What one finished practice test says about its own topics (LE4.16), for the child's result page:
 * facts from the marks as given, never a level, a cause or a number of our own. An answer still
 * waiting for a grown-up counts neither way. What to do next is the planner's (planner/home.ts).
 */
export type MarkedAnswer = {
  topicId: string | null;
  marks: number;
  marksAwarded: number | null;
  markedBy: string;
};

export function topicsAfterTest(answers: readonly MarkedAnswer[]) {
  const ids = [...new Set(answers.flatMap((a) => (a.topicId ? [a.topicId] : [])))];
  const of = (id: string) => answers.filter((a) => a.topicId === id);
  const marked = (id: string) => of(id).filter((a) => a.markedBy !== "waiting");
  const full = (a: MarkedAnswer) => (a.marksAwarded ?? 0) >= a.marks;
  return {
    /** Full marks for every question on the topic, with nothing still to be checked. */
    allRight: ids.filter((id) => of(id).every((a) => a.markedBy !== "waiting" && full(a))),
    /** At least one mark. */
    someRight: ids.filter((id) => marked(id).some((a) => (a.marksAwarded ?? 0) > 0)),
    /** At least one marked answer without full marks. */
    notYet: ids.filter((id) => marked(id).some((a) => !full(a))),
  };
}
