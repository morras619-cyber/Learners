// Presentation only: every leaf retains its original server subject code.
const { subjectArtKey } = require("./subjectCarousel.cjs");
const centres = {"languages":0.766,"math":0.761,"science":0.763,"social":0.774,"creative":0.745,"life":0.756,"english":0.765,"afrikaans":0.773,"geography":0.769,"ems":0.776,"technology":0.779,"history":0.777};
const labels = {
  ENGHL: ["English", "Home Language"], ENGFAL: ["English", "First Additional Language"],
  AFRHL: ["Afrikaans", "Huistaal"], AFRFAL: ["Afrikaans", "Eerste Addisionele Taal"],
  english: ["English", "Home Language"], afrikaans: ["Afrikaans", "Eerste Addisionele Taal"],
};
const localized = {
  MATH: ["Mathematics", "Wiskunde"], math: ["Mathematics", "Wiskunde"],
  NST: ["Natural Sciences\n& Technology", "Natuurwetenskappe\n& Tegnologie"], science: ["Natural Sciences\n& Technology", "Natuurwetenskappe\n& Tegnologie"],
  NS: ["Natural Sciences", "Natuurwetenskappe"], LS: ["Life Skills", "Lewensvaardighede"], life: ["Life Skills", "Lewensvaardighede"],
  LO: ["Life Orientation", "Lewensoriëntering"], SSG: ["Geography", "Geografie"], geography: ["Geography", "Geografie"],
  SSH: ["History", "Geskiedenis"], history: ["History", "Geskiedenis"], TECH: ["Technology", "Tegnologie"],
  EMS: ["EMS", "EBW"], CADANCE: ["Dance", "Dans"], CADRAMA: ["Drama", "Drama"], CAMUSIC: ["Music", "Musiek"], CAVISUAL: ["Visual Arts", "Visuele Kunste"],
};
function tileFor(item, lang) {
  const code = item.code;
  const key = code === "EMS" ? "ems" : subjectArtKey(code);
  return { item, id: code, art: Object.hasOwn(centres,key) ? key : "languages",
    label: labels[code] ? labels[code].join("\n") : localized[code]?.[lang] || item.names[lang],
    fullLabel: item.names[lang] };
}
function subjectTiles(subjects, lang) {
  const groups = [
    { id: "social", art: "social", codes: ["SSG","SSH","geography","history"], names: ["Social Sciences","Sosiale Wetenskappe"] },
    { id: "creative", art: "creative", codes: ["CADANCE","CADRAMA","CAMUSIC","CAVISUAL"], names: ["Creative Arts","Skeppende Kunste"] }
  ];
  const emitted = new Set();
  return subjects.flatMap(item => {
    const group = groups.find(g => g.codes.includes(item.code));
    if (!group) return [tileFor(item,lang)];
    const members = subjects.filter(x => group.codes.includes(x.code));
    if (members.length < 2) return [tileFor(item,lang)];
    if (emitted.has(group.id)) return [];
    emitted.add(group.id);
    return [{id: "group-"+group.id, art: group.art, label: group.names[lang], fullLabel: group.names[lang], children: members.map(x=>tileFor(x,lang))}];
  });
}
// Keep the final two words together if a language level wraps on a narrow phone.
function captionParts(label) {
  const [title, ...lines] = label.split("\n");
  const detail = lines.join(" ").replace(/ (Taal|Language)$/, "\u00a0$1");
  return { title, detail };
}
function gridGeometry(width,fontScale,compact=false) {
  const gap = compact ? 6 : 14;
  const columns = compact && fontScale <= 1.2 && width >= 360 ? (width >= 560 ? 4 : 3) : fontScale > 1.25 || width < 322 ? 1 : width >= 550 ? 3 : 2;
  const available = Math.max(1, Math.floor((width - (columns - 1) * gap) / columns));
  const size = Math.min(available, columns === 1 ? 314 : 180);
  const padding = Math.floor((width - size * columns - (columns - 1) * gap) / 2);
  const iconWidth = Math.min(compact ? 70 : 112, Math.round(size * 0.67));
  return { padding, gap, columns, size, iconWidth };
}
module.exports = { captionParts, centres, tileFor, subjectTiles, gridGeometry };
