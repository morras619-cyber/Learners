// Decorative term icons are ordinal, not claims about curriculum coverage.
const art = [
  { icon: "clipboard-outline", color: "#8B80E8", tint: "#E9DDF9" },
  { icon: "trending-up-outline", color: "#D97662", tint: "#FBE0D3" },
  { icon: "shapes-outline", color: "#438F83", tint: "#DCECE5" },
  { icon: "compass-outline", color: "#8B80E8", tint: "#E9DDF9" },
];
function termArt(number) {
  return art[number - 1] || art[0];
}
function resumeForSubject(rounds, subjectCode) {
  return (
    rounds.find(
      (round) =>
        typeof round?.sessionId === "string" &&
        round.sessionId.length > 0 &&
        typeof round.topic?.title === "string" &&
        round.topic?.subject?.code === subjectCode,
    ) || null
  );
}
module.exports = { termArt, resumeForSubject };
