/** The PIN screen's words, [English, Afrikaans]: the website's own (src/i18n/pin-words.test.ts). */
const time = [
  (m) => (m >= 60 ? "1 hour" : m === 1 ? "1 minute" : `${m} minutes`),
  (m) => (m >= 60 ? "1 uur" : m === 1 ? "1 minuut" : `${m} minute`),
];
const PIN = [
  {
    hi: (name) => `Hi ${name}!`,
    type: "Type your PIN",
    wrong: "Not quite. Try again.",
    lastTry: "Not quite. One more try, then a break.",
    closed: (m) => `Closed for now. Ask a grown-up, or try again in ${time[0](m)}.`,
    deviceBusy: "Lots of tries on this phone. Please wait 15 minutes, or ask a grown-up.",
  },
  {
    hi: (name) => `Hallo ${name}!`,
    type: "Tik jou PIN",
    wrong: "Nie heeltemal nie. Probeer weer.",
    lastTry: "Nie heeltemal nie. Nog een probeerslag, dan 'n ruskans.",
    closed: (m) => `Nou eers toe. Vra 'n grootmens, of probeer weer oor ${time[1](m)}.`,
    deviceBusy: "Baie probeerslae op hierdie foon. Wag asseblief 15 minute, of vra 'n grootmens.",
  },
];

/**
 * What the child reads after a PIN the server did not take; null for any other error. The minutes
 * come from the server, so changing the phone's clock changes nothing.
 */
function pinMessage(error, lang) {
  const w = PIN[lang];
  const [code, n] = String(error).split(":");
  if (code === "wrong_pin") return n === "1" ? w.lastTry : w.wrong;
  if (code === "locked") return w.closed(Number(n) || 15);
  if (code === "device_busy") return w.deviceBusy;
  return null;
}
module.exports = { PIN, pinMessage };
