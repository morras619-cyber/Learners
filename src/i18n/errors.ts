/**
 * Words for the children's error screens (page not found, something went wrong): calm, never
 * blaming the child, very little to read. English and Afrikaans with the same shape.
 */
export type ErrorWords = {
  notFoundTitle: string;
  notFoundText: string;
  errorTitle: string;
  errorText: string;
  goHome: string;
  tryAgain: string;
  codeForParent: string;
};

export const errorWords: Record<"en" | "af", ErrorWords> = {
  en: {
    notFoundTitle: "We can't find that page",
    notFoundText: "Let's go back home and pick something fun.",
    errorTitle: "Oops! Something went wrong on our side",
    errorText: "It's not your fault. Let's try again.",
    goHome: "Go home",
    tryAgain: "Try again",
    codeForParent: "Code for your parent",
  },
  af: {
    notFoundTitle: "Ons kan nie daardie bladsy kry nie",
    notFoundText: "Kom ons gaan terug huis toe en kies iets lekkers.",
    errorTitle: "Oeps! Iets het aan ons kant verkeerd geloop",
    errorText: "Dit is nie jou skuld nie. Kom ons probeer weer.",
    goHome: "Gaan huis toe",
    tryAgain: "Probeer weer",
    codeForParent: "Kode vir jou ouer",
  },
};
