// The Pizza Shop bridge (founder-approved architecture, PS3). The game in the web view sends small
// messages; the app checks each one, adds the child's sign-in itself and asks the server. Nothing
// the game sends can carry a sign-in, reach another address, or name a topic; the server checks
// every call again.
const OPS = new Set(["start", "view", "answer", "help", "served", "check", "skin"]);
const KEYS = new Set(["op", "gameId", "slot", "choiceId", "value", "skin"]);
const MAX_MESSAGE = 2000;

function bridgeRequest(raw, topicId) {
  if (typeof raw !== "string" || raw.length > MAX_MESSAGE) return null;
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) return null;
  if (data.type === "pizza-open") {
    if (data.kind === "check" && typeof data.sessionId === "string" && /^[0-9a-f-]{36}$/i.test(data.sessionId))
      return { open: "check", sessionId: data.sessionId };
    if (data.kind === "practice" && typeof data.topicId === "string" && /^[0-9a-f-]{36}$/i.test(data.topicId))
      return { open: "practice", topicId: data.topicId };
    return null;
  }
  if (data.type !== "pizza" || !Number.isInteger(data.id) || data.id < 1) return null;
  const call = data.call;
  if (!call || typeof call !== "object" || Array.isArray(call) || !OPS.has(call.op)) return null;
  if (Object.keys(call).some((key) => !KEYS.has(key))) return null;
  // The app, not the game, says which topic the game was opened for.
  const body = call.op === "start" ? { op: "start", ...(topicId ? { topicId } : {}) } : { ...call };
  return { id: data.id, body };
}

// Script the app runs inside the web view to hand the reply back to the game.
function bridgeReply(id, status, body) {
  const reply = JSON.stringify({ id, status, body: body && typeof body === "object" ? body : {} });
  return "window.__pizzaReply&&window.__pizzaReply(" + reply.replace(/</g, "\\u003c") + ");true;";
}

module.exports = { bridgeRequest, bridgeReply, MAX_MESSAGE };
