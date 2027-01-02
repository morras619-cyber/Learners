// Connected Pizza Shop overlay. Installed in the original UI script before load().
// The server chooses each order's question, marks the answer and keeps the stars. The game only
// passes small messages to the app around it (phone web view or website frame); it never holds a
// sign-in, an answer it has not earned, or a way to give itself stars.
const LINK_TIMEOUT_MS = 15000;
function linkMessage(id, call) {
  return JSON.stringify({ type: "pizza", id, call });
}
// The server order this kitchen order belongs to: the first one not yet served.
function linkSlot(view) {
  const next = view.orders.find(order => !order.served);
  return next ? next.slot : -1;
}
// Stars the next served order can still add today (the daily cap never stops play).
function linkExpectedStars(view) {
  return Math.max(0, Math.min(2, view.stars.dailyCap - view.stars.today));
}
function linkText(word, af) {
  return word && typeof word === "object" ? String(af ? word.af : word.en) : "";
}
function linkEscape(text) {
  return String(text).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
}
// The kitchen order made from the server's own numbers for the question, so the ticket, the
// pizza and the till tell the same story. `game` is the grade's profile, `before` the order the
// game made (its customer, and its price when the question has no money in it).
function linkKitchen(k, game, before, quote, reduce) {
  const n = k.n === null ? game.slices[0] : k.n;
  const take = k.take === null ? n : k.take;
  const price = k.price === null ? before.price : k.price * 100;
  const { gross, due } = quote(price, k.quantity, take, n, k.discount);
  // The customer pays with a note and the child works out the change (founder, 18 December
  // 2026), in grades whose profile has change; otherwise the child counts out the price.
  const note = game.payments.filter(x => x > due).sort((a, b) => a - b)[0] || (Math.floor(due / 10000) + 1) * 10000;
  const paid = k.paid !== null ? k.paid * 100 : game.change ? note : due;
  const part = (row) => {
    const filled = row.filled === null ? n : row.filled;
    if (row.part) return row.part; // the fraction exactly as the question wrote it
    return game.fractions === "simple" ? [filled, n] : reduce(filled, n);
  };
  const pizzas = k.pizzas.map(rows => ({ n, rows: rows.map(row => ({ id: row.topping, parts: [part(row)] })) }));
  const slices = [...new Set([...game.slices, n])].sort((a, b) => a - b);
  return {
    slices,
    order: { customer: before.customer, n, take, quantity: k.quantity, price, discount: k.discount, gross, due, paid, pizzas,
      special: false, seconds: game.timer.seconds + 40 * (k.quantity - 1) + 4 * n },
  };
}
if (typeof module === "object") {
  module.exports = { linkMessage, linkSlot, linkExpectedStars, linkText, linkEscape, linkKitchen, LINK_TIMEOUT_MS };
} else {
  let view = null, seq = 0, notice = "";
  const waiting = new Map();
  const native = Boolean(window.ReactNativeWebView);
  window.__pizzaReply = reply => {
    const done = reply && waiting.get(reply.id);
    if (!done) return;
    waiting.delete(reply.id);
    done({ status: Number(reply.status) || 0, body: reply.body || {} });
  };
  if (!native) addEventListener("message", event => {
    if (event.source !== window.parent || typeof event.data !== "string") return;
    let data;
    try { data = JSON.parse(event.data); } catch { return; }
    if (data && data.type === "pizza-reply") window.__pizzaReply(data);
  });
  function call(op, extra = {}) {
    const id = ++seq;
    const body = op === "start" ? { op } : { op, gameId: view.gameId, ...extra };
    return new Promise(resolve => {
      waiting.set(id, resolve);
      setTimeout(() => window.__pizzaReply({ id, status: 0, body: {} }), LINK_TIMEOUT_MS);
      const message = linkMessage(id, body);
      if (native) window.ReactNativeWebView.postMessage(message);
      else window.parent.postMessage(message, "*");
    });
  }
  function tell(kind, extra = {}) {
    const message = JSON.stringify({ type: "pizza-open", kind, ...extra });
    if (native) window.ReactNativeWebView.postMessage(message);
    else window.parent.postMessage(message, "*");
  }
  const word = w => linkEscape(linkText(w, opts.af));
  // Keep the kitchen's star counter and decor in step with the server.
  function sync(next) {
    if (!next || !next.gameId) return;
    view = next;
    if (!s) return;
    s.stars = view.stars.total;
    s.owned = view.skins.filter(k => k.unlocked).map(k => k.key);
    s.skin = view.skin;
  }
  function plain(heading, body, actions) {
    modal.classList.remove("finalSum");
    delete modal.dataset.example;
    modal.innerHTML = '<div class="mf-card"><h2>' + heading + "</h2>" + body + (actions || "") + "</div>";
    if (!modal.open) modal.showModal();
    modal.querySelector("button")?.focus({ preventScroll: true });
  }
  const orderKey = () => JSON.stringify([s.seed, s.day, s.slot]);
  const current = () => (s && s.link && s.link.key === orderKey() ? s.link : null);
  const card = () => view.orders[s.link.slot];
  const step = () => (current() && card() && card().kitchen && card().kitchen.step) || null;
  function gate() {
    if (!s || !view || s.phase !== "roll") return false;
    if (!current()) {
      const slot = linkSlot(view);
      if (slot < 0) return false;
      s.link = { key: orderKey(), slot, ready: false, served: false, award: null };
    }
    // Maths in the kitchen: no question card, the order itself is the question.
    if (!s.link.ready && step()) { kitchen(); s.link.ready = true; save(); }
    return !s.link.ready;
  }
  // The kitchen step's answers go to the server, which marks them. The game still checks the
  // pizza and the till itself, as it always has; it never decides stars or evidence.
  let pending = null, tip = "";
  function kitchenAnswer(key, answer, outcome) {
    const kind = step(), link = current();
    if (!kind || key !== kind || s.pie !== 0 || card().solved) return;
    if (outcome === "help") {
      pending = call("help", { slot: link.slot }).then(reply => {
        if (reply.status === 200) { sync(reply.body); showTip(reply.body); }
      });
      return;
    }
    let value = answer;
    if (kind === "topping") {
      const row = card().kitchen.pizzas[0][0];
      value = answer.filter(x => x === row.topping).length;
      // Right number of slices but the pizza is wrong in another way: not a maths answer.
      if (outcome !== "ok" && value === (row.filled === null ? s.order.n : row.filled)) return;
    }
    if (!Number.isInteger(value)) return;
    if (outcome === "ok") link.value = value;
    pending = call("answer", { slot: link.slot, value }).then(reply => {
      if (reply.status !== 200) return;
      sync(reply.body);
      if (!(reply.body.result || {}).correct) showTip(reply.body);
      else tip = "";
      save();
    });
  }
  function showTip(body) {
    const r = body.result || {};
    tip = r.solution ? word(r.solution) : r.hint ? word(r.hint) : tip;
    render();
  }
  let baseSlices = null;
  // Once the question is solved, the order becomes the one made from its numbers.
  function kitchen() {
    const order = card();
    if (!order || !order.kitchen || s.link.kitchen || s.phase !== "roll") return;
    baseSlices = baseSlices || c.slices.slice();
    const made = linkKitchen(order.kitchen, { ...c, slices: baseSlices }, s.order, Rules.quote, Pizza.reduce);
    s.order = made.order;
    Object.assign(s, { pie: 0, wait: 0, roll: 0, coats: [], food: Array(made.order.n).fill(null), tool: null, undo: [], placed: [],
      bake: 0, partition: c.slices[0], cuts: [], box: [], coins: [], negative: false });
    s.link.kitchen = true;
    keepSlices();
    save();
  }
  // The cutting board offers the order's slices too (also after a reload, which rebuilds c).
  function keepSlices() {
    baseSlices = baseSlices || c.slices.slice();
    const own = s && current() && s.link.kitchen ? [s.order.n] : [];
    c.slices = [...new Set([...baseSlices, ...own])].sort((x, y) => x - y);
  }
  function visual(order) {
    if (order.pizza) return '<div class="mf-equation">' + circles(order.pizza.filled, order.pizza.n) + "</div>";
    if (order.dots) return '<div class="mf-equation">' + circles(order.dots, order.dots) + "</div>";
    return "";
  }
  function showCard(message = "", help = null) {
    const order = card();
    const solved = order.solved;
    const shown = help && help.answerId ? help.answerId : solved ? order.answerId : null;
    const helpText = help && help.hint ? '<p class="mf-help">' + word(help.hint) + "</p>" : "";
    const solution = (help && help.solution) || (solved && order.solution);
    if (solved) kitchen();
    modal.classList.remove("finalSum");
    delete modal.dataset.example;
    modal.innerHTML = '<div class="mf-card"><div class="mf-kicker">' + t("MATHS FIRST", "WISKUNDE EERSTE") + " · " + (order.slot + 1) + " / " + view.total + "</div>" +
      '<div class="mf-customer">' + kid(s.order.customer) + "<h2>" + t(names[s.order.customer] + "’s order", names[s.order.customer] + " se bestelling") + "</h2></div>" +
      '<p class="mf-prompt">' + word(order.prompt) + "</p>" + visual(order) +
      (solved
        ? '<p class="mf-correct" role="status">✓ ' + word(order.choices.find(x => x.id === order.answerId)?.label) + "</p>" +
          (solution ? '<p class="mf-help">' + word(solution) + "</p>" : "") +
          btn("pz-next", t("Start making pizza", "Begin pizza maak"), "gold")
        : '<div class="mf-choices">' + order.choices.map(choice =>
            btn("pz-answer", word(choice.label), "mf-choice" + (shown === choice.id ? " mf-shown" : ""), choice.id)).join("") + "</div>" +
          '<p class="mf-status" role="status">' + message + "</p>" + helpText +
          (solution ? '<p class="mf-help">' + word(solution) + "</p><p class=\"mf-status\">" + t("Now tap the answer.", "Tik nou op die antwoord.") + "</p>" : "") +
          (solution ? "" : btn("pz-help", t("I need a hint", "Ek het ’n wenk nodig"), "mf-help-button"))) + "</div>";
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
    modal.querySelector(solved ? "[data-a=pz-next]" : "[data-a=pz-answer]")?.focus({ preventScroll: true });
  }
  function problem() {
    plain(t("The shop is not open yet", "Die winkel is nog nie oop nie"),
      "<p>" + t("We could not reach Learners. Check the connection and try again.", "Ons kon nie by Wraggies uitkom nie. Kyk of die internet werk en probeer weer.") + "</p>",
      btn("pz-retry", t("Try again", "Probeer weer"), "gold"));
  }
  function finish() {
    const check = view.check || { kind: "none" };
    const done = t("You served all " + view.total + " customers!", "Jy het al " + view.total + " klante bedien!");
    if (check.kind === "offered" || check.kind === "started")
      return plain(t("Great cooking!", "Lekker gebak!"), "<p>" + done + "</p><p>" +
        t("Ready for a quick check? Five questions, on your own. Do well and your order stars are doubled.",
          "Gereed vir ’n vinnige toets? Vyf vrae, op jou eie. As dit goed gaan, kry jy dubbel soveel bestelsterre.") + "</p>",
        btn("pz-check", t("Start the check", "Begin die toets"), "gold") + btn("pz-again", t("Play again", "Speel weer")));
    if (check.kind === "practice")
      return plain(t("Well done!", "Mooi so!"), "<p>" + done + "</p><p>" +
        t("Some orders were tricky. Let’s practise this together, then come back to the shop.",
          "Party bestellings was moeilik. Kom ons oefen dit saam en kom dan terug winkel toe.") + "</p>",
        btn("pz-practice", t("Practise with help", "Oefen met hulp"), "gold") + btn("pz-again", t("Play again", "Speel weer")));
    if (check.kind === "done")
      return plain(t("Check finished", "Toets klaar"), "<p>" + t("You got ", "Jy het ") + check.correct + t(" out of 5.", " uit 5 gekry.") + "</p>" +
        (check.bonus ? "<p>" + icon(5) + " +" + check.bonus + t(" bonus stars!", " bonussterre!") + "</p>" : "<p>" + t("Keep practising. You are getting there!", "Hou aan oefen. Jy kom daar!") + "</p>"),
        btn("pz-again", t("Play again", "Speel weer"), "gold"));
    return plain(t("Well done!", "Mooi so!"), "<p>" + done + "</p>", btn("pz-again", t("Play again", "Speel weer"), "gold"));
  }
  function serve() {
    const link = current();
    if (!link || link.served || s.phase !== "success") return;
    link.served = true;
    link.award = linkExpectedStars(view);
    tip = "";
    save();
    // A kitchen step's last answer reaches the server before the order is served.
    const answered = () => (step() && !card().solved && Number.isInteger(link.value)
      ? call("answer", { slot: link.slot, value: link.value }).then(reply => { if (reply.status === 200) sync(reply.body); })
      : null);
    Promise.resolve(pending).then(answered).then(() => call("served", { slot: link.slot })).then(reply => {
      if (reply.status !== 200) {
        link.served = false;
        $("work").querySelector(".panel")?.insertAdjacentHTML("beforeend", '<p class="grad">' + t("Stars will be added when the connection is back.", "Jou sterre kom by wanneer die verbinding terug is.") + "</p>");
        return;
      }
      link.award = reply.body.result ? reply.body.result.stars : 0;
      notice = reply.body.result && reply.body.result.reachedDailyCap
        ? t("That’s today’s stars! Keep playing and learning.", "Dis vandag se sterre! Speel en leer gerus verder.") : "";
      sync(reply.body);
      save();
      render();
    });
  }
  const originalRecord = Evidence.record;
  Evidence.record = function(...args) {
    const out = originalRecord.apply(this, args);
    try { if (view && s) kitchenAnswer(args[2], args[3], args[4]); } catch { /* the game carries on */ }
    return out;
  };
  const originalLoad = load, originalRender = render, originalPlay = play, originalRun = run;
  const originalUpdate = update, originalHead = head, originalPause = pause, originalStep = Game.step;
  Game.reward = () => (current() && current().award !== null ? current().award : view ? linkExpectedStars(view) : 0);
  // Decor unlocks by total stars and is never paid for: stars are not spent.
  Game.step = function(state, compiled, act, value) {
    if (act !== "buy") return originalStep(state, compiled, act, value);
    const skin = view && view.skins.find(k => k.key === value);
    if (!skin) return;
    if (!skin.unlocked) return { issue: "stars" };
    state.skin = value;
    call("skin", { skin: value }).then(reply => { if (reply.status === 200) { sync(reply.body); save(); render(); } });
  };
  load = function() {
    baseSlices = null;
    plain(t("Opening the shop…", "Die winkel gaan oop…"), "<p>" + icon(5) + "</p>");
    call("start").then(reply => {
      if (reply.status !== 200 || !reply.body.gameId) return problem();
      view = reply.body;
      opts.grade = view.profile.grade;
      opts.term = view.profile.term;
      opts.af = Boolean(view.profile.af);
      if (modal.open) modal.close();
      originalLoad();
      sync(view);
      save();
      render();
      const before = view.previous;
      if (before) plain(t("Your check", "Jou toets"), "<p>" + t("You got ", "Jy het ") + before.correct + t(" out of 5 on your own.", " uit 5 op jou eie gekry.") + "</p>" +
        (before.bonus ? "<p>" + icon(5) + " +" + before.bonus + t(" bonus stars!", " bonussterre!") + "</p>" : "<p>" + t("Keep practising. You are getting there!", "Hou aan oefen. Jy kom daar!") + "</p>"),
        btn("pz-ok", t("Back to the shop", "Terug na die winkel"), "gold"));
    });
  };
  update = function() { if (s && c) originalUpdate(); };
  head = function() {
    originalHead();
    $("bar").querySelectorAll("[data-a=profile],[data-a=lang]").forEach(b => b.remove());
  };
  pause = function() {
    originalPause();
    modal.querySelectorAll("[data-a=profile],[data-a=lang]").forEach(b => b.remove());
  };
  shop = function() {
    const label = t(["Classic", "Lavender café", "Coral kitchen", "Winter lights", "Spring garden"], ["Klassiek", "Laventelkafee", "Koraalkombuis", "Winterliggies", "Lentetuin"]);
    show(t("Decorate", "Versier") + " " + icon(5) + starNumber(s.stars), "<p>" +
      t("Your stars unlock new styles. Stars are never spent.", "Jou sterre sluit nuwe style oop. Jy gee nooit sterre weg nie.") + "</p>" +
      view.skins.map((k, i) => btn("buy", '<b class="sample ' + k.key + '"></b>' + label[i] + (s.skin === k.key ? svg("yes") : k.unlocked ? t("Use", "Kies") : icon(5) + k.needs), "skin", k.key)).join(""));
  };
  render = function() {
    if (!s || !c) return;
    if (view) sync(view);
    gate();
    keepSlices();
    // The price is on the ticket already: go straight to the change from the customer's note
    // (unless working out the price is this order's maths).
    if (s.phase === "price" && current() && s.link.kitchen && s.order.paid > s.order.due && step() !== "price") { s.phase = "change"; s.coins = []; s.negative = false; }
    originalRender();
    if (s.phase === "success") {
      serve();
      if (notice) $("work").querySelector(".panel")?.insertAdjacentHTML("beforeend", '<p class="grad">' + notice + "</p>");
    }
    if (tip && step() && !card().solved && s.phase !== "success")
      $("work").insertAdjacentHTML("beforeend", '<p class="mf-help mf-tip" role="status">' + tip + "</p>");
    if (s.phase === "oven" && current() && current().ready && !step()) {
      const order = card();
      $("work").querySelector(".mf-baking")?.remove();
      $("work").insertAdjacentHTML("beforeend", '<div class="mf-baking mf-baking-centre"><div class="mf-baking-heading">' +
        t("Your correct answer", "Jou regte antwoord") + '</div><div class="mf-baking-row"><span class="mf-check">✓</span><span class="mf-equation">' +
        word(order.choices.find(x => x.id === order.answerId)?.label) + "</span></div></div>");
    }
    if (gate()) showCard();
    else if (view && view.finished && s.phase === "roll") finish();
  };
  play = function(action, value) {
    if (gate()) { showCard(); return; }
    if (view && view.finished && s.phase === "roll") { finish(); return; }
    originalPlay(action, value);
    if (s.phase === "success" || s.phase === "oven") render();
  };
  let busy = false;
  run = function(action, value) {
    if (["profile", "lang", "apply", "special"].includes(action)) return;
    if (typeof action === "string" && action.startsWith("pz-")) {
      if (busy) return;
      const done = () => { busy = false; };
      if (action === "pz-ok") { modal.close(); render(); return; }
      if (action === "pz-retry") { busy = true; done(); return load(); }
      if (action === "pz-next" && current()) {
        s.link.ready = true; save(); modal.close(); render(); return;
      }
      if (action === "pz-answer" && current()) {
        busy = true;
        return call("answer", { slot: s.link.slot, choiceId: value }).then(reply => {
          done();
          if (reply.status !== 200) return showCard(t("Connection lost. Try again.", "Die verbinding is weg. Probeer weer."));
          sync(reply.body);
          const r = reply.body.result || {};
          if (r.correct) { sound(530, true); return showCard(); }
          showCard(t("Not quite. Try again!", "Nie heeltemal nie. Probeer weer!"), r);
        });
      }
      if (action === "pz-help" && current()) {
        busy = true;
        return call("help", { slot: s.link.slot }).then(reply => {
          done();
          if (reply.status !== 200) return showCard(t("Connection lost. Try again.", "Die verbinding is weg. Probeer weer."));
          sync(reply.body);
          showCard("", reply.body.result || null);
        });
      }
      if (action === "pz-check") {
        busy = true;
        return call("check").then(reply => {
          done();
          if (reply.status === 200 && reply.body.sessionId) tell("check", { sessionId: reply.body.sessionId });
          else finish();
        });
      }
      if (action === "pz-practice" && view.check && view.check.topicId) return tell("practice", { topicId: view.check.topicId });
      if (action === "pz-again") {
        busy = true;
        return call("start").then(reply => {
          done();
          if (reply.status !== 200 || !reply.body.gameId) return problem();
          s.link = null; notice = ""; tip = ""; sync(reply.body); modal.close(); save(); render();
        });
      }
      return;
    }
    if (action === "advance" && s && s.phase === "success" && view && view.finished) { originalRun(action, value); return finish(); }
    originalRun(action, value);
  };
  // A finished check comes back here: look again so the bonus and the result show.
  window.__pizzaRefresh = () => {
    if (!view) return;
    call("view").then(reply => { if (reply.status === 200) { sync(reply.body); save(); if (view.finished) finish(); else render(); } });
  };
  // The order question and the end-of-game screen stay until the child answers them.
  modal.addEventListener("cancel", event => { if (modal.querySelector("[data-a^=pz-]")) event.preventDefault(); });
  modal.addEventListener("close", () => {
    if (gate()) showCard();
    else if (view && view.finished && s && s.phase === "roll") finish();
  });
}
