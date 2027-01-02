const { screenFor, checkMove, checkSplit } = require("./contract.cjs");
function advance(frames, index, expected) {
  const current = frames[index],
    next = frames[index + 1];
  if (!current || current.frameRef !== expected || !screenFor(current)) return index;
  if (current.action?.kind === "moveOne" && !checkMove(current, next)) return index;
  if (current.action?.kind === "split" && !checkSplit(current, next)) return index;
  return index + 1;
}
module.exports = { advance };
