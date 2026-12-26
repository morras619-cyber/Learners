/**
 * What a child sees while an answer is on its way, and when the connection drops. Calm, and never
 * the child's fault. Draft words: a teacher and a first-language Afrikaans reader should check them.
 */
import { toLanguage } from "./languages";

const en = {
  wait: "One moment...",
  lost: "The internet stopped for a moment. That's okay. Please try again.",
};
const af: typeof en = {
  wait: "Net 'n oomblik...",
  lost: "Die internet het 'n oomblik gestop. Dis reg so. Probeer asseblief weer.",
};

export const answerWaitFor = (language: string) => (toLanguage(language) === "af" ? af : en);
