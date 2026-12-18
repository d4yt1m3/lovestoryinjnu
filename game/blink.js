// WebGAL normally starts blinking only during a voiced line. Use its texture
// swap for silent scenes as well, without tying the timer to text advances.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let current, next;
  window.JnuBlink = (stage, animations, active) => {
    const pair = animations?.find(item => item.targetId === 'fig-center');
    const figure = active && !document.hidden && !reduced.matches &&
      pair?.blinkAnimation.close.endsWith('-blink.webp') && stage?.getStageObjByKey(pair.targetId);
    const now = performance.now();
    if (figure !== current) {
      current = figure;
      next = now + 1400 + Math.random() * 2100;
    }
    if (!figure || figure.isExiting || figure.isDiffBlending || now < next) return;
    next = now + 2600 + Math.random() * 3400;
    stage.performBlinkAnimation(pair.targetId, pair, 'closed');
    setTimeout(() => {
      if (stage.getStageObjByKey(pair.targetId) === figure)
        stage.performBlinkAnimation(pair.targetId, pair, 'open');
    }, 145);
  };
})();
