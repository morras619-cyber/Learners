// One learner action completes both existing base-preparation stages.
function completePizzaBase(state, config, step) {
  if (!['sauce', 'cheese'].includes(state.phase)) return;
  for (const phase of ['sauce', 'cheese']) {
    if (state.phase !== phase) continue;
    for (let sector = 0; sector < 4 && state.phase === phase; sector++) {
      if (!state.coats.includes(sector)) {
        const result = step(state, config, phase, sector);
        if (result) return result;
      }
    }
  }
}
if (typeof module === 'object') {
  module.exports = { completePizzaBase };
} else {
  const originalStep = Game.step;
  Game.step = function(state, config, action, value) {
    if (['sauce', 'cheese'].includes(state.phase) && ['sauce', 'cheese'].includes(action)) {
      return completePizzaBase(state, config, originalStep);
    }
    return originalStep(state, config, action, value);
  };
  const originalLesson = lesson;
  lesson = function() {
    if (['sauce', 'cheese'].includes(s.phase)) return {
      line: t('Add sauce and cheese', 'Voeg sous en kaas by'),
      steps: [t('Tap the yellow button once to add both sauce and cheese.', 'Tik een keer op die geel knoppie om sous én kaas by te voeg.')],
      target: 'footer .gold', sector: null
    };
    return originalLesson();
  };
  const originalGuide = guide, originalActions = actions, originalRack = rack;
  guide = function() {
    originalGuide();
    if (['sauce', 'cheese'].includes(s.phase)) {
      $('caption').innerHTML = btn('tutorial', '<span>'+lesson().line+'</span><b>?</b>', 'dark coach');
    }
  };
  actions = function() {
    originalActions();
    if (['sauce', 'cheese'].includes(s.phase)) {
      $('actions').innerHTML = btn(s.phase, foodIcon('sauce')+foodIcon('cheese')+t('Sauce and cheese', 'Sous en kaas'), 'gold')+btn('tutorial','?', 'round', '', t('Explain','Verduidelik'));
    }
  };
  rack = function() {
    originalRack();
    if (['sauce', 'cheese'].includes(s.phase)) {
      for (const ingredient of ['sauce', 'cheese']) $('rack').querySelector('[data-a='+ingredient+']')?.classList.add('on');
    }
  };
}
