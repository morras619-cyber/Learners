/**
 * The one daily reminder on a child's phone, and how the parent page describes it. With the
 * intelligent homepage there is no "today's adventure", so the reminder does not promise one
 * (LE5.20, LE1.07). Draft words; a first-language Afrikaans reader should check them.
 */
export const reminderWords = (language: unknown, intelligentHome: boolean): string =>
  intelligentHome
    ? language === "af"
      ? "Wraggies is reg wanneer jy is."
      : "Wraggies is ready when you are."
    : language === "af"
      ? "Tyd vir vandag se avontuur!"
      : "Time for today's adventure!";
