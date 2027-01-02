const start = { phase: "split", half: null, eighths: 0, tip: null };
function update(state, action) {
  if (action === "restart") return start;
  const { phase, half, eighths } = state;
  if (phase === "split") {
    if (action === "gold" || action === "cream") {
      if (half === action) return state;
      if (!half) return { ...state, half: action };
    } else if (action !== "next") return state;
    return { ...state, phase: "explain", half: null };
  }
  if (phase === "explain" && action === "next") return { ...state, phase: "match" };
  if (phase !== "match") return state;
  if (action === "more" || action === "less")
    return {
      ...state,
      eighths: Math.max(0, Math.min(8, eighths + (action === "more" ? 1 : -1))),
      tip: null,
    };
  if (action !== "next") return state;
  if (eighths === 6) return { ...state, phase: "complete", tip: null };
  return { ...state, tip: eighths < 6 ? "short" : "long" };
}
module.exports = { start, update };
