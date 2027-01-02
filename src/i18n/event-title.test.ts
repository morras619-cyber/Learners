import { expect, it } from "vitest";
import { eventTitle } from "./event-title";

it("a title that only says the subject and the kind is in the reader's language", () => {
  for (const [en, af] of [
    ["Maths test", "Wiskundetoets"],
    ["Maths exam", "Wiskunde-eksamen"],
    ["English test", "Engelstoets"],
    ["Afrikaans test", "Afrikaanstoets"],
    ["Natural Sciences and Technology test", "Toets: Natuurwetenskappe en Tegnologie"],
  ]) {
    expect(eventTitle(en, "af")).toBe(af);
    expect(eventTitle(af, "en")).toBe(en);
  }
  expect(eventTitle("Mathematics exam", "af")).toBe("Wiskunde-eksamen");
});

it("a title already in the reader's language stays exactly as it was typed", () => {
  for (const title of ["Mathematics Test", "maths  test", "MATHS EXAM"])
    expect(eventTitle(title, "en")).toBe(title);
  for (const title of ["wiskunde toets", "Wiskunde-toets", "Afrikaans toets"])
    expect(eventTitle(title, "af")).toBe(title);
});

it("half in each language reads right in both", () => {
  expect(eventTitle("Maths toets", "af")).toBe("Wiskundetoets");
  expect(eventTitle("Maths toets", "en")).toBe("Maths test");
  expect(eventTitle("Wiskunde test", "af")).toBe("Wiskundetoets");
});

it("the made-up examples", () => {
  expect(eventTitle("Plant worksheet", "af")).toBe("Werkkaart oor plante");
  expect(eventTitle("Netball", "af")).toBe("Netbal");
  expect(eventTitle("School concert", "af")).toBe("Skoolkonsert");
  expect(eventTitle("Poster: what plants need", "af")).toBe("Plakkaat: wat plante nodig het");
});

it("anything else a parent typed is shown as typed", () => {
  for (const title of ["Ouma's test", "Maths test 2", "Maths", "Test", "Rugby", "Projek A", ""])
    for (const language of ["en", "af"] as const) expect(eventTitle(title, language)).toBe(title);
});
