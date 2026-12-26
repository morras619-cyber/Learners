// Visual fixtures only. Never use these to determine curriculum eligibility.
const fixtures = [
  {
    code: "math",
    names: ["Mathematics", "Wiskunde"],
    icon: "calculator-outline",
    color: "#DCECE5",
  },
  {
    code: "english",
    names: ["English Home Language", "Engels Huistaal"],
    icon: "book-outline",
    color: "#DCEAF9",
  },
  {
    code: "afrikaans",
    names: ["Afrikaans First Additional Language", "Afrikaans Eerste Addisionele Taal"],
    icon: "chatbubbles-outline",
    color: "#E8DFFA",
  },
  {
    code: "life",
    names: ["Life Skills", "Lewensvaardigheid"],
    icon: "leaf-outline",
    color: "#E1EFD5",
  },
  {
    code: "science",
    names: ["Natural Sciences and Technology", "Natuurwetenskappe en Tegnologie"],
    icon: "flask-outline",
    color: "#DCECE5",
  },
  {
    code: "geography",
    names: ["Social Sciences (Geography)", "Sosiale Wetenskappe (Geografie)"],
    icon: "earth-outline",
    color: "#DDECF9",
  },
  {
    code: "history",
    names: ["Social Sciences (History)", "Sosiale Wetenskappe (Geskiedenis)"],
    icon: "hourglass-outline",
    color: "#FFE6BB",
  },
];
function previewSubjects(grade) {
  return grade === 6 ? fixtures : [];
}
// Navigation fixture only: term placement is illustrative, not CAPS data.
function previewTopics(grade, code, term) {
  return grade === 6 && code === "math" && term === 1
    ? [
        {
          id: "sample-fractions",
          names: ["Common fractions (sample)", "Gewone breuke (voorbeeld)"],
        },
      ]
    : [];
}
module.exports = { previewSubjects, previewTopics };
