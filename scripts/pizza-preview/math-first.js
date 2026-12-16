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
// Use the actual order; never generate a second independent customer or topping.
function mathsFirstMode(row, notation) {
  return notation === "objects" ? "visual" : row.parts.length > 1 ? "sum" : "portion";
}
function mathsFirstSliceLabel(count, af) {
  return count + (af ? (count === 1 ? " skyf" : " skywe") : (count === 1 ? " slice" : " slices"));
}
function mathsFirstShare([a,b], af) {
  if (a === b) return af ? "die hele pizza" : "the whole pizza";
  if (a === 1 && b === 2) return af ? "die helfte van die pizza" : "half of the pizza";
  if (a === 1 && b === 4) return af ? "’n kwart van die pizza" : "a quarter of the pizza";
  return a + "/" + b + (af ? " van die pizza" : " of the pizza");
}
function mathsFirstContext(row, n, name, topping, notation, af) {
  const mode = mathsFirstMode(row, notation);
  const count = af ? "Die pizza het " + n + " ewe groot skywe." : "The pizza has " + n + " equal slices.";
  const request = mode === "visual"
    ? (af ? name + " wil " + topping.toLowerCase() + " op die ingekleurde skywe hê." : name + " wants " + topping.toLowerCase() + " on the highlighted slices.")
    : mode === "portion"
      ? (af ? name + " wil " + topping.toLowerCase() + " op " + mathsFirstShare(row.parts[0], true) + " hê." : name + " wants " + topping.toLowerCase() + " on " + mathsFirstShare(row.parts[0], false) + ".")
      : (af ? name + " wil " + topping.toLowerCase() + " op twee dele van die pizza hê." : name + " wants " + topping.toLowerCase() + " on two portions of the pizza.");
  const prompt = mode === "sum"
    ? (af ? "Watter breuk van die pizza kry " + topping.toLowerCase() + "?" : "What fraction of the pizza gets " + topping.toLowerCase() + "?")
    : (af ? "Hoeveel skywe moet " + topping.toLowerCase() + " kry?" : "How many slices need " + topping.toLowerCase() + "?");
  return {request, count, prompt};
}
if (typeof module === "object") {
  module.exports = { mathsFirstChoices, mathsFirstKey, mathsFirstMode, mathsFirstSliceLabel, mathsFirstShare, mathsFirstContext };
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
  const mode = row => mathsFirstMode(row,c.notation);
  const left = row => mode(row) === "visual" ? circles(Pizza.target(row,s.order.n),s.order.n) : row.parts.map(stacked).join('<span>+</span>');
  const right = (row,answer) => mode(row) === "sum" ? stacked([answer,s.order.n]) : String(answer);
  const equation = (row, answer) => {
    const kind = mode(row);
    const of = kind === "portion" ? '<span class="mf-of">'+t("of","van")+' '+s.order.n+'</span>' : "";
    return '<div class="mf-equation">'+left(row)+of+'<span>=</span>'+(answer === undefined ? '<span class="mf-blank">?</span>' : right(row,answer))+'</div>';
  };
  const application = (row,answer) => '<div class="mf-application">'+mathsFirstSliceLabel(answer,opts.af)+t(" of "," van ")+s.order.n+' · '+item(row.id)+'</div>';

  function showMathFirst(message = "", hint = false) {
    if (!pending()) return;
    const g = gate(), n = s.order.n, index = g.feedback ? g.answers.length - 1 : g.answers.length;
    const row = rows()[index], target = Pizza.target(row,n);
    if (!row) throw Error("Missing maths-first topping");
    modal.classList.remove("finalSum");
    delete modal.dataset.example;
    modal.dataset.mathsFirst = "1";
    const feedback = g.feedback;
    const context = mathsFirstContext(row,n,names[s.order.customer],item(row.id),c.notation,opts.af);
    const choices = mathsFirstChoices(target,n,s.seed+s.day+s.slot+s.pie+index);
    const explanation = hint ? '<p class="mf-help">'+(c.notation === "objects"
      ? t("Count the filled circles one at a time.", "Tel die ingekleurde sirkels een vir een.")
      : mode(row) === "portion"
        ? t("Divide the "+n+" slices by the denominator, then multiply by the numerator.","Deel die "+n+" skywe deur die noemer en vermenigvuldig dan met die teller.")
        : t("Make each fraction have "+n+" as its denominator before combining.", "Skryf elke breuk met "+n+" as noemer voordat jy optel.")+
        '<div class="mf-equation mf-hint-equation">'+row.parts.map(([a,b])=>stacked([a*n/b,n])).join('<span>+</span>')+'<span>=</span><span>?</span></div>')+'</p>' : "";
    modal.innerHTML = '<div class="mf-card"><div class="mf-kicker">'+t("MATHS FIRST","WISKUNDE EERSTE")+' · '+(index+1)+' / '+rows().length+'</div>'+
      '<div class="mf-customer">'+kid(s.order.customer)+'<h2>'+t(names[s.order.customer]+"’s order",names[s.order.customer]+" se bestelling")+'</h2></div>'+
      '<div class="mf-topping">'+foodIcon(row.id)+item(row.id)+'</div>'+
      '<p class="mf-context">'+context.request+' '+context.count+'</p><p class="mf-prompt">'+context.prompt+'</p>'+equation(row,feedback ? g.answers[index] : undefined)+
      (feedback ? application(row,g.answers[index])+'<p class="mf-correct" role="status">✓ '+t("Correct!","Korrek!")+'</p>'+
        btn("mf-next",g.answers.length===rows().length ? t("Start making pizza","Begin pizza maak") : t("Next calculation","Volgende som"),"gold")
      : '<div class="mf-choices">'+choices.map(value=>btn("mf-answer",right(row,value)+(mode(row)==="sum"?"":'<small>'+t(value===1?"slice":"slices",value===1?"skyf":"skywe")+'</small>'),"mf-choice",value)).join("")+'</div>'+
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
      rows().map((row,i)=>'<div class="mf-baking-result"><div class="mf-baking-row"><span class="mf-check">✓</span>'+equation(row,g.answers[i])+'</div>'+application(row,g.answers[i])+'</div>').join("")+'</div>');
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
