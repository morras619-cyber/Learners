// The missions (with their answers) exist only in preview builds; a store build has none (A-SAF-2).
const { missions } =
  process.env.EXPO_PUBLIC_PREVIEW_TOOLS === "1" ? require("./sampleMissions.cjs") : { missions: [] };
function daily(date = new Date()) {
  if (missions.length === 0) return null;
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  return missions[((day % missions.length) + missions.length) % missions.length];
}
function dayKey(d = new Date()) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
module.exports = { daily, missions, dayKey };
