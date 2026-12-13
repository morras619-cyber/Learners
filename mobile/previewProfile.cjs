const ids = [
  "lion",
  "rhino",
  "elephant",
  "fox",
  "giraffe",
  "owl",
  "panda",
  "penguin",
  "rabbit",
  "zebra",
];
const labels = [
  "Lion",
  "Rhino",
  "Elephant",
  "Fox",
  "Giraffe",
  "Owl",
  "Panda",
  "Penguin",
  "Rabbit",
  "Zebra",
];
const af = [
  "Leeu",
  "Renoster",
  "Olifant",
  "Jakkals",
  "Kameelperd",
  "Uil",
  "Panda",
  "Pikkewyn",
  "Konyn",
  "Sebra",
];
function mascotId(value) {
  return ids.includes(value) ? value : "rhino";
}
function missionKey(profileId, date) {
  if (typeof profileId !== "string" || !profileId || !/^\d{4}-\d{2}-\d{2}$/.test(date))
    throw new Error("Invalid mission identity");
  return "learners-preview:v2:" + encodeURIComponent(profileId) + ":" + date;
}
module.exports = { ids, labels, af, mascotId, missionKey };
