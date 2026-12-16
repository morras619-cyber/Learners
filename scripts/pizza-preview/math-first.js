// Preview-only maths-first overlay. Installed in the original UI script before load().
function mathsFirstChoices(target, n, rotation) {
  if (!Number.isInteger(target) || target < 0 || target > n || n < 2) throw Error("Invalid pizza share");
  const values = [target];
  for (let distance = 1; values.length < 3; distance++) {
    for (const candidate of [target - distance, target + distance]) {
      if (candidate >= 0 && candidate <= n && values.length < 3) values.push(candidate);
    }
  }
  const offset = ((rotation % values.length) + values.length) % values.length;
  return values.slice(offset).concat(values.slice(0, offset));
}
function mathsFirstKey(state) {
  return JSON.stringify([state.day, state.slot, state.pie, state.order.n, state.order.pizzas[state.pie].rows]);
}
if (typeof module === "object") {
  module.exports = { mathsFirstChoices, mathsFirstKey };
} else {
  const originalRender = render, originalPlay = play, originalRun = run;
  const rows = () => s.order.pizzas[s.pie].rows;
  const gate = () => {
    const key = mathsFirstKey(s);
    if (s.mathsFirst?.key !== key) s.mathsFirst = { key, answers: [], feedback: false, acknowledged: false };
    return s.mathsFirst;
  };
  const pending = () => s.phase === "roll" && !gate().acknowledged;
  const stacked = ([a,b]) => '<span class="mf-frac">' + a + '<b>' + b + '</b></span>';
  const left = row => c.notation === "objects" ? circles(Pizza.target(row,s.order.n),s.order.n) : row.parts.map(stacked).join('<span>+</span>');
  const right = answer => c.notation === "objects" ? String(answer) : stacked([answer,s.order.n]);
  const equation = (row, answer) => '<div class="mf-equation">'+left(row)+'<span>=</span>'+(answer === undefined ? '<span class="mf-blank">?</span>' : right(answer))+'</div>';
  const instruction = () => c.notation === "objects"
    ? t("How many highlighted slices do you need?", "Hoeveel ingekleurde skywe het jy nodig?")
    : t("Calculate the answer in "+s.order.n+" equal slices.", "Bereken die antwoord in "+s.order.n+" gelyke skywe.");
  function showMathFirst(message = "", hint = false) {
    if (!pending()) return;
    const g = gate(), n = s.order.n, index = g.feedback ? g.answers.length - 1 : g.answers.length;
    const row = rows()[index], target = Pizza.target(row,n);
    if (!row) throw Error("Missing maths-first topping");
    modal.classList.remove("finalSum");
    delete modal.dataset.example;
    modal.dataset.mathsFirst = "1";
    const feedback = g.feedback;
    const choices = mathsFirstChoices(target,n,s.seed+s.day+s.slot+s.pie+index);
    const explanation = hint ? '<p class="mf-help">'+(c.notation === "objects"
      ? t("Count the filled circles one at a time.", "Tel die ingekleurde sirkels een vir een.")
      : t("Make each fraction have "+n+" as its denominator before combining.", "Skryf elke breuk met "+n+" as noemer voordat jy optel.")+
        (row.parts.length > 1 ? '<div class="mf-equation mf-hint-equation">'+row.parts.map(([a,b])=>stacked([a*n/b,n])).join('<span>+</span>')+'<span>=</span><span>?</span></div>' : ""))+'</p>' : "";
    modal.innerHTML = '<div class="mf-card"><div class="mf-kicker">'+t("MATHS FIRST","WISKUNDE EERSTE")+' · '+(index+1)+' / '+rows().length+'</div>'+
      '<h2>'+t("Solve the pizza order","Los die pizzabestelling op")+'</h2><div class="mf-topping">'+foodIcon(row.id)+item(row.id)+'</div>'+
      '<p>'+instruction()+'</p>'+equation(row,feedback ? g.answers[index] : undefined)+
      (feedback ? '<p class="mf-correct" role="status">✓ '+t("Correct!","Korrek!")+'</p>'+
        btn("mf-next",g.answers.length===rows().length ? t("Start making pizza","Begin pizza maak") : t("Next calculation","Volgende som"),"gold")
      : '<div class="mf-choices">'+choices.map(value=>btn("mf-answer",right(value),"mf-choice",value)).join("")+'</div>'+
        '<p class="mf-status" role="status">'+message+'</p>'+btn("mf-hint",t("I need a hint","Ek het ’n wenk nodig"),"mf-help-button")+explanation)+'</div>';
    if(!modal.open) modal.showModal();
    modal.scrollTop=0;
    modal.querySelector(feedback ? '[data-a=mf-next]' : '[data-a=mf-answer]')?.focus({preventScroll:true});
  }
  function bakingMath() {
    const g = s.mathsFirst;
    if (s.phase !== "oven" || !g?.acknowledged || g.key !== mathsFirstKey(s)) return;
    $("work").querySelector(".mf-baking")?.remove();
    $("work").insertAdjacentHTML("beforeend", '<div class="mf-baking mf-baking-centre" aria-label="'+t("Your correct calculations","Jou korrekte somme")+'">'+
      '<div class="mf-baking-heading">'+t("Your correct answer","Jou korrekte antwoord")+'</div>'+
      rows().map((row,i)=>'<div class="mf-baking-row"><span class="mf-check">✓</span>'+equation(row,g.answers[i])+'</div>').join("")+'</div>');
    $("actions").innerHTML = "";
  }
  render = function() {
    originalRender();
    bakingMath();
    if (pending()) showMathFirst();
  };
  play = function(action,value) {
    if (pending()) { showMathFirst(); return; }
    originalPlay(action,value);
    bakingMath();
  };
  run = function(action,value) {
    if (modal.dataset.mathsFirst === "1" && pending()) {
      const g = gate();
      if(action === "mf-answer" && !g.feedback) {
        const target = Pizza.target(rows()[g.answers.length],s.order.n);
        if (value !== target) { showMathFirst(t("Not quite. Try again!", "Nog nie heeltemal reg nie. Probeer weer!")); return; }
        g.answers.push(value); g.feedback = true; save(); sound(530,true); showMathFirst(); return;
      }
      if(action === "mf-hint" && !g.feedback) { showMathFirst("",true); return; }
      if(action === "mf-next" && g.feedback) {
        g.feedback = false;
        if(g.answers.length === rows().length) {
          g.acknowledged = true; delete modal.dataset.mathsFirst; save(); modal.close(); render();
        } else { save(); showMathFirst(); }
      }
      return;
    }
    originalRun(action,value);
  };
  modal.addEventListener("cancel",event=>{if(modal.dataset.mathsFirst==="1" && pending())event.preventDefault()});
  modal.addEventListener("close",()=>{if(pending())showMathFirst()});
}
